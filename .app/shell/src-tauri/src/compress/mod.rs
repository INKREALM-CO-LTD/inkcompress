//! Audio compression core, independent of Tauri. Used by both the desktop app and the CLI.
//!
//! INKREALM upload requirements:
//!   M4A (MP4) container, AAC-LC, bitrate <= 64 kbps (file size x 8 / duration),
//!   sample rate <= 32000 Hz, mono, Fast Start (moov before mdat).
//! Output: AAC-LC 48 kbps, 24000 Hz, mono, +faststart.
//!
//! ffmpeg / ffprobe are looked up next to the executable, then in INKCOMPRESS_FFMPEG, then on PATH.

use serde::Serialize;
use std::collections::{HashSet, VecDeque};
use std::io::{BufRead, BufReader, Read};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};

pub const MAX_KBPS: f64 = 64.0;
pub const MAX_SAMPLE_RATE: u32 = 32_000;
pub const TARGET_KBPS: u32 = 48;
pub const TARGET_SAMPLE_RATE: u32 = 24_000;
pub const MIN_KBPS: u32 = 24;
/// 60 rather than 64: the M4A header adds a little, so size / duration stays under 64.
pub const SAFE_MAX_KBPS: u32 = 60;
/// Default output folder, created next to each source file.
pub const OUTPUT_DIR_NAME: &str = "ย่อแล้ว";
/// Output folder names in every UI language. Skipped when scanning folders so results are never compressed twice.
pub const OUTPUT_FOLDER_NAMES: &[&str] = &["ย่อแล้ว", "Compressed"];
/// Deepest subfolder level scanned (guards against dropping a whole drive).
pub const MAX_DEPTH: usize = 8;

pub const AUDIO_EXTENSIONS: &[&str] = &["m4a", "mp4", "aac", "mp3", "wav", "flac", "ogg", "opus", "wma", "amr", "3gp", "webm", "mkv", "mov"];

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

fn hidden(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd
}

/// Locate ffmpeg / ffprobe: next to the executable, INKCOMPRESS_FFMPEG (folder or file), then PATH.
pub fn tool_path(name: &str) -> PathBuf {
    let exe_name = if cfg!(windows) { format!("{name}.exe") } else { name.to_string() };
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            // Windows portable: next to the exe. macOS: Contents/MacOS or Contents/Resources.
            for candidate in [dir.join(&exe_name), dir.join("ffmpeg").join(&exe_name), dir.join("resources").join(&exe_name), dir.join("..").join("Resources").join(&exe_name)] {
                if candidate.is_file() {
                    return candidate;
                }
            }
        }
    }
    if let Ok(custom) = std::env::var("INKCOMPRESS_FFMPEG") {
        let p = PathBuf::from(custom);
        let dir = if p.is_dir() { p } else { p.parent().map(Path::to_path_buf).unwrap_or_default() };
        let candidate = dir.join(&exe_name);
        if candidate.is_file() {
            return candidate;
        }
    }
    PathBuf::from(exe_name)
}

/// First line of `ffmpeg -version`, or an error when ffmpeg cannot be started.
pub fn tool_version() -> Result<String, String> {
    let out = hidden(&mut Command::new(tool_path("ffmpeg")))
        .arg("-version")
        .output()
        .map_err(|e| format!("E_TOOL:{e}"))?;
    let text = String::from_utf8_lossy(&out.stdout);
    Ok(text.lines().next().unwrap_or("ffmpeg").to_string())
}

/// Number of files compressed at once: half the CPU threads, between 1 and 6.
pub fn default_workers() -> usize {
    std::thread::available_parallelism().map(|n| (n.get() / 2).clamp(1, 6)).unwrap_or(2)
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioInfo {
    pub path: String,
    pub name: String,
    pub size_bytes: u64,
    pub duration_seconds: f64,
    /// File size x 8 / duration, the same formula the INKREALM upload check uses.
    pub kbps: f64,
    pub sample_rate: u32,
    pub channels: u32,
    pub codec: String,
    pub container_m4a: bool,
    pub fast_start: bool,
    /// Failed requirements as "kind:value" codes (container, codec, bitrate, sample_rate, stereo, faststart).
    /// Empty means the file can be uploaded as is. Callers translate the codes.
    pub problems: Vec<String>,
}

impl AudioInfo {
    pub fn passes(&self) -> bool {
        self.problems.is_empty()
    }
}

fn is_audio(p: &Path) -> bool {
    p.extension().and_then(|e| e.to_str()).map(|e| AUDIO_EXTENSIONS.contains(&e.to_lowercase().as_str())).unwrap_or(false)
}

fn collect_dir(dir: &Path, depth: usize, out: &mut Vec<PathBuf>) {
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    let mut entries: Vec<PathBuf> = rd.filter_map(|e| e.ok().map(|e| e.path())).collect();
    entries.sort();
    for p in entries {
        let name = p.file_name().and_then(|n| n.to_str()).unwrap_or("");
        if name.starts_with('.') {
            continue;
        }
        if p.is_dir() {
            if depth < MAX_DEPTH && !OUTPUT_FOLDER_NAMES.contains(&name) {
                collect_dir(&p, depth + 1, out);
            }
        } else if p.is_file() && is_audio(&p) {
            out.push(p);
        }
    }
}

/// Files as given, plus every audio file inside the given folders and their subfolders.
/// Output folders and hidden entries are skipped; duplicates are removed, order is kept.
pub fn collect_audio_files<I, P>(paths: I) -> Vec<PathBuf>
where
    I: IntoIterator<Item = P>,
    P: Into<PathBuf>,
{
    let mut out = Vec::new();
    for p in paths.into_iter().map(Into::into) {
        if p.is_dir() {
            collect_dir(&p, 0, &mut out);
        } else if p.is_file() {
            out.push(p);
        }
    }
    let mut seen = HashSet::new();
    out.retain(|p| seen.insert(p.clone()));
    out
}

/// Read the audio spec with ffprobe and check the moov position directly.
pub fn probe(path: &Path) -> Result<AudioInfo, String> {
    let meta = std::fs::metadata(path).map_err(|e| format!("E_OPEN:{e}"))?;
    let out = hidden(&mut Command::new(tool_path("ffprobe")))
        .args(["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name,sample_rate,channels,profile:format=duration,format_name", "-of", "json"])
        .arg(path)
        .output()
        .map_err(|e| format!("E_TOOL:{e}"))?;
    if !out.status.success() {
        return Err(format!("E_READ:{}", String::from_utf8_lossy(&out.stderr).trim()));
    }
    let json: serde_json::Value = serde_json::from_slice(&out.stdout).map_err(|e| format!("E_READ:{e}"))?;
    let stream = json["streams"].get(0).ok_or("E_NOAUDIO:")?;
    let duration: f64 = json["format"]["duration"].as_str().and_then(|s| s.parse().ok()).unwrap_or(0.0);
    let sample_rate: u32 = stream["sample_rate"].as_str().and_then(|s| s.parse().ok()).unwrap_or(0);
    let channels = stream["channels"].as_u64().unwrap_or(0) as u32;
    let codec = stream["codec_name"].as_str().unwrap_or("").to_string();
    let profile = stream["profile"].as_str().unwrap_or("").to_string();
    let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
    let container_m4a = ext == "m4a" && json["format"]["format_name"].as_str().unwrap_or("").contains("mp4");
    let kbps = if duration > 0.0 { meta.len() as f64 * 8.0 / duration / 1000.0 } else { 0.0 };
    let fast_start = container_m4a && moov_before_mdat(path).unwrap_or(false);

    let mut problems = Vec::new();
    if !container_m4a {
        problems.push(format!("container:{ext}"));
    } else if codec != "aac" || (!profile.is_empty() && profile != "LC") {
        problems.push(format!("codec:{codec} {profile}"));
    }
    if kbps > MAX_KBPS {
        problems.push(format!("bitrate:{:.0}", kbps));
    }
    if sample_rate > MAX_SAMPLE_RATE {
        problems.push(format!("sample_rate:{sample_rate}"));
    }
    if channels > 1 {
        problems.push(format!("stereo:{channels}"));
    }
    if container_m4a && !fast_start {
        problems.push("faststart:".into());
    }

    Ok(AudioInfo {
        path: path.to_string_lossy().into_owned(),
        name: path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default(),
        size_bytes: meta.len(),
        duration_seconds: duration,
        kbps,
        sample_rate,
        channels,
        codec,
        container_m4a,
        fast_start,
        problems,
    })
}

/// Walk the top-level MP4 boxes: moov before mdat means Fast Start.
fn moov_before_mdat(path: &Path) -> std::io::Result<bool> {
    use std::io::{Seek, SeekFrom};
    let mut f = std::fs::File::open(path)?;
    let len = f.metadata()?.len();
    let mut pos = 0u64;
    let mut head = [0u8; 16];
    while pos + 8 <= len {
        f.seek(SeekFrom::Start(pos))?;
        f.read_exact(&mut head[..8])?;
        let mut size = u32::from_be_bytes([head[0], head[1], head[2], head[3]]) as u64;
        let kind: [u8; 4] = [head[4], head[5], head[6], head[7]];
        if size == 1 {
            f.read_exact(&mut head[8..16])?;
            size = u64::from_be_bytes([head[8], head[9], head[10], head[11], head[12], head[13], head[14], head[15]]);
        } else if size == 0 {
            size = len - pos;
        }
        match &kind {
            b"moov" => return Ok(true),
            b"mdat" => return Ok(false),
            _ => {}
        }
        if size < 8 {
            return Ok(false);
        }
        pos += size;
    }
    Ok(false)
}

/// Output file: `<out_dir>/<name>.m4a`, or `<source folder>/ย่อแล้ว/<name>.m4a`. Existing names get " (2)", " (3)", ...
pub fn output_path(source: &Path, out_dir: Option<&Path>) -> PathBuf {
    output_path_named(source, out_dir, OUTPUT_DIR_NAME)
}

/// Same as [`output_path`] with the output folder name of the current UI language ("ย่อแล้ว" or "Compressed").
pub fn output_path_named(source: &Path, out_dir: Option<&Path>, folder_name: &str) -> PathBuf {
    let folder = if folder_name.trim().is_empty() || folder_name.contains(['/', '\\']) { OUTPUT_DIR_NAME } else { folder_name };
    let dir = match out_dir {
        Some(d) => d.to_path_buf(),
        None => source.parent().unwrap_or(Path::new(".")).join(folder),
    };
    let stem = source.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_else(|| "audio".into());
    let mut candidate = dir.join(format!("{stem}.m4a"));
    let mut n = 2;
    while candidate.exists() {
        candidate = dir.join(format!("{stem} ({n}).m4a"));
        n += 1;
    }
    candidate
}

/// ffmpeg arguments for one file. `kbps` is clamped to MIN_KBPS..=SAFE_MAX_KBPS.
pub fn ffmpeg_args(input: &Path, output: &Path, kbps: u32) -> Vec<String> {
    let kbps = kbps.clamp(MIN_KBPS, SAFE_MAX_KBPS);
    vec![
        "-hide_banner".into(),
        "-nostdin".into(),
        "-y".into(),
        "-i".into(),
        input.to_string_lossy().into_owned(),
        "-vn".into(),
        "-ac".into(),
        "1".into(),
        "-ar".into(),
        TARGET_SAMPLE_RATE.to_string(),
        "-c:a".into(),
        "aac".into(),
        "-b:a".into(),
        format!("{kbps}k"),
        "-movflags".into(),
        "+faststart".into(),
        "-progress".into(),
        "pipe:1".into(),
        "-nostats".into(),
        output.to_string_lossy().into_owned(),
    ]
}

/// Compress one file. Reports progress (0..=100) through `on_progress` and returns the spec of the new file.
/// `register` receives the ffmpeg process so the caller can cancel it.
pub fn compress_one(
    input: &Path,
    out_dir: Option<&Path>,
    folder_name: &str,
    kbps: u32,
    duration_seconds: f64,
    mut on_progress: impl FnMut(f64),
    register: impl FnOnce(&Child),
) -> Result<AudioInfo, String> {
    let output = output_path_named(input, out_dir, folder_name);
    std::fs::create_dir_all(output.parent().unwrap()).map_err(|e| format!("E_DIR:{e}"))?;
    // Write to "<name>.m4a.part" and rename at the end, so a stopped run never leaves a broken .m4a.
    let partial = output.with_extension("m4a.part");
    let mut args = ffmpeg_args(input, &partial, kbps);
    let last = args.len() - 1;
    args.insert(last, "-f".into());
    args.insert(last + 1, "mp4".into());

    let mut child = hidden(&mut Command::new(tool_path("ffmpeg")))
        .args(&args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("E_TOOL:{e}"))?;
    register(&child);

    let stderr = child.stderr.take();
    let err_reader = std::thread::spawn(move || {
        let mut text = String::new();
        if let Some(mut s) = stderr {
            let _ = s.read_to_string(&mut text);
        }
        text
    });
    if let Some(stdout) = child.stdout.take() {
        for line in BufReader::new(stdout).lines().map_while(Result::ok) {
            if let Some(us) = line.strip_prefix("out_time_us=").or_else(|| line.strip_prefix("out_time_ms=")) {
                if let Ok(v) = us.trim().parse::<f64>() {
                    if duration_seconds > 0.0 {
                        on_progress((v / 1_000_000.0 / duration_seconds * 100.0).clamp(0.0, 99.0));
                    }
                }
            }
        }
    }
    let status = child.wait().map_err(|e| e.to_string())?;
    let stderr_text = err_reader.join().unwrap_or_default();
    if !status.success() {
        let _ = std::fs::remove_file(&partial);
        let tail: String = stderr_text.lines().rev().take(3).collect::<Vec<_>>().into_iter().rev().collect::<Vec<_>>().join(" ");
        return Err(if tail.is_empty() { "E_CANCEL:".into() } else { format!("E_FAIL:{tail}") });
    }
    std::fs::rename(&partial, &output).map_err(|e| format!("E_SAVE:{e}"))?;
    on_progress(100.0);
    probe(&output)
}

/// A file waiting in a [`run_queue`].
pub struct Job {
    pub path: PathBuf,
    pub duration_seconds: f64,
}

/// What a [`run_queue`] worker reports for each file.
pub enum JobEvent<'a> {
    Started(&'a Job),
    Progress(&'a Job, f64),
    Finished(&'a Job, Result<AudioInfo, String>),
}

/// Compress `jobs` with `workers` threads and block until all are done or `cancelled()` returns true.
/// `on_event` is called from the worker threads; `register` receives each ffmpeg process.
pub fn run_queue<E, R, C>(jobs: Vec<Job>, workers: usize, out_dir: Option<&Path>, folder_name: &str, kbps: u32, on_event: E, register: R, cancelled: C)
where
    E: Fn(JobEvent) + Sync,
    R: Fn(&Child) + Sync,
    C: Fn() -> bool + Sync,
{
    let queue = std::sync::Mutex::new(jobs.into_iter().collect::<VecDeque<_>>());
    std::thread::scope(|s| {
        for _ in 0..workers.max(1) {
            s.spawn(|| loop {
                if cancelled() {
                    break;
                }
                let Some(job) = queue.lock().unwrap().pop_front() else { break };
                on_event(JobEvent::Started(&job));
                let mut last_sent = -1.0;
                let result = compress_one(
                    &job.path,
                    out_dir,
                    folder_name,
                    kbps,
                    job.duration_seconds,
                    |pct| {
                        if pct - last_sent >= 1.0 {
                            last_sent = pct;
                            on_event(JobEvent::Progress(&job, pct));
                        }
                    },
                    &register,
                );
                on_event(JobEvent::Finished(&job, result));
            });
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn output_goes_into_folder_next_to_source() {
        let p = output_path(Path::new("C:/novel/ep 01.mp3"), None);
        assert!(p.ends_with(Path::new(OUTPUT_DIR_NAME).join("ep 01.m4a")));
        let chosen = output_path(Path::new("C:/novel/ep 01.mp3"), Some(Path::new("D:/out")));
        assert!(chosen.starts_with("D:/out") && chosen.ends_with("ep 01.m4a"));
    }

    #[test]
    fn collects_many_folders_recursively_and_skips_output_folders() {
        let root = std::env::temp_dir().join(format!("inkcompress-collect-{}", std::process::id()));
        for d in ["a/sub/deeper", "b", "a/ย่อแล้ว", "b/Compressed"] {
            std::fs::create_dir_all(root.join(d)).unwrap();
        }
        for f in ["a/1.mp3", "a/sub/2.m4a", "a/sub/deeper/3.wav", "b/4.mp3", "b/notes.txt", "a/ย่อแล้ว/1.m4a", "b/Compressed/4.m4a"] {
            std::fs::write(root.join(f), b"x").unwrap();
        }
        let got = collect_audio_files([root.join("a"), root.join("b"), root.join("a")]);
        let names: Vec<String> = got.iter().map(|p| p.file_name().unwrap().to_string_lossy().into_owned()).collect();
        assert_eq!(names, vec!["1.mp3", "2.m4a", "3.wav", "4.mp3"]);
        let _ = std::fs::remove_dir_all(&root);
    }

    /// Real file: generate 128 kbps stereo 44.1 kHz audio, check it fails, compress, check the result passes.
    /// Skipped when ffmpeg is not installed.
    #[test]
    fn heavy_file_compresses_to_spec() {
        if tool_version().is_err() {
            eprintln!("skip: no ffmpeg");
            return;
        }
        let dir = std::env::temp_dir().join(format!("inkcompress-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let src = dir.join("heavy.m4a");
        let ok = hidden(&mut Command::new(tool_path("ffmpeg")))
            .args(["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=d=8:c=pink:a=0.3", "-ac", "2", "-ar", "44100", "-c:a", "aac", "-b:a", "128k"])
            .arg(&src)
            .status()
            .unwrap();
        assert!(ok.success());
        let before = probe(&src).unwrap();
        assert!(!before.passes(), "heavy file should fail: {:?}", before.problems);
        let after = compress_one(&src, None, OUTPUT_DIR_NAME, TARGET_KBPS, before.duration_seconds, |_| {}, |_| {}).unwrap();
        assert!(after.passes(), "compressed file still fails: {:?}", after.problems);
        assert_eq!(after.channels, 1);
        assert_eq!(after.sample_rate, TARGET_SAMPLE_RATE);
        assert!(after.path.contains(OUTPUT_DIR_NAME));
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn ffmpeg_args_match_upload_requirements() {
        let a = ffmpeg_args(Path::new("in.mp3"), Path::new("out.m4a"), TARGET_KBPS).join(" ");
        assert!(ffmpeg_args(Path::new("a"), Path::new("b"), 128).join(" ").contains("-b:a 60k"), "clamped to safe max");
        for part in ["-ac 1", "-ar 24000", "-c:a aac", "-b:a 48k", "-movflags +faststart"] {
            assert!(a.contains(part), "{part} missing in {a}");
        }
    }
}
