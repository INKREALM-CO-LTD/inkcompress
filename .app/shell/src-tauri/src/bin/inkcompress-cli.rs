//! INKCOMPRESS command line: the same compression core as the desktop app, without a window.
//! Run `inkcompress-cli --help` for usage.

use inkcompress_lib::compress::{self, AudioInfo, Job, JobEvent};
use serde_json::json;
use std::path::{Path, PathBuf};
use std::process::ExitCode;
use std::time::Instant;

const HELP: &str = "\
INKCOMPRESS CLI — compress audio files to the INKREALM upload requirements
(AAC-LC M4A, 48 kbps, 24 kHz, mono, Fast Start)

Usage:
  inkcompress-cli <file or folder>... [options]

Folders are scanned with their subfolders. Files that already meet the
requirements are skipped. Original files are never changed.

Options:
  -o, --out <folder>   Save every new file in this folder
                       (default: a folder named \"ย่อแล้ว\" next to each file)
  -c, --check          Check only, do not compress
  -a, --all            Also compress files that already meet the requirements
  -j, --jobs <n>       Files compressed at the same time (default: half the CPU threads, max 6)
      --json           Print one JSON object per line instead of text
  -h, --help           Show this help
  -V, --version        Show the version

Examples:
  inkcompress-cli \"D:\\Audiobook\\Chapter 01.mp3\"
  inkcompress-cli \"D:\\Audiobook\" --out \"D:\\Upload\"
  inkcompress-cli \"D:\\Audiobook\" --check

Exit codes:
  0  every file is ready to upload
  1  some files failed, or (with --check) some files need compressing
  2  invalid arguments, no audio files found, or ffmpeg not found
";

struct Options {
    inputs: Vec<PathBuf>,
    out: Option<PathBuf>,
    check: bool,
    all: bool,
    jobs: usize,
    json: bool,
}

fn parse_args() -> Result<Option<Options>, String> {
    let mut o = Options { inputs: Vec::new(), out: None, check: false, all: false, jobs: compress::default_workers(), json: false };
    let mut args = std::env::args_os().skip(1);
    while let Some(arg) = args.next() {
        match arg.to_str().unwrap_or("") {
            "-h" | "--help" => {
                print!("{HELP}");
                return Ok(None);
            }
            "-V" | "--version" => {
                println!("inkcompress-cli {}", env!("CARGO_PKG_VERSION"));
                return Ok(None);
            }
            "-o" | "--out" => o.out = Some(args.next().map(PathBuf::from).ok_or("--out needs a folder")?),
            "-c" | "--check" => o.check = true,
            "-a" | "--all" => o.all = true,
            "--json" => o.json = true,
            "-j" | "--jobs" => {
                let n = args.next().and_then(|v| v.to_str().and_then(|s| s.parse::<usize>().ok())).ok_or("--jobs needs a number")?;
                o.jobs = n.clamp(1, 16);
            }
            s if s.starts_with('-') && s.len() > 1 => return Err(format!("unknown option {s}")),
            _ => o.inputs.push(PathBuf::from(arg)),
        }
    }
    if o.inputs.is_empty() {
        return Err("no files or folders given".into());
    }
    Ok(Some(o))
}

fn problem_text(code: &str) -> String {
    let (kind, value) = code.split_once(':').unwrap_or((code, ""));
    match kind {
        "container" => format!("not M4A (.{value})"),
        "codec" => format!("not AAC-LC ({})", value.trim()),
        "bitrate" => format!("bitrate {value} kbps > 64"),
        "sample_rate" => format!("sample rate {value} Hz > 32000"),
        "stereo" => format!("{value} channels, needs mono"),
        "faststart" => "no Fast Start".into(),
        _ => code.to_string(),
    }
}

fn error_text(raw: &str) -> String {
    let (code, detail) = raw.split_once(':').unwrap_or((raw, ""));
    let label = match code {
        "E_OPEN" => "cannot open file",
        "E_READ" => "not a readable audio file",
        "E_NOAUDIO" => "no audio track",
        "E_TOOL" => "ffmpeg not found",
        "E_DIR" => "cannot create output folder",
        "E_FAIL" => "compression failed",
        "E_SAVE" => "cannot save output file",
        "E_CANCEL" => "stopped",
        _ => return raw.to_string(),
    };
    if detail.trim().is_empty() { label.to_string() } else { format!("{label}: {}", detail.trim()) }
}

fn spec(i: &AudioInfo) -> String {
    let rate = if i.sample_rate % 1000 == 0 { format!("{} kHz", i.sample_rate / 1000) } else { format!("{:.1} kHz", i.sample_rate as f64 / 1000.0) };
    format!("{:.0} kbps  {rate}  {}", i.kbps, if i.channels <= 1 { "mono" } else { "stereo" })
}

fn mb(bytes: u64) -> String {
    format!("{:.1} MB", bytes as f64 / 1_048_576.0)
}

fn display(path: &Path, base: Option<&Path>) -> String {
    base.and_then(|b| path.strip_prefix(b).ok()).unwrap_or(path).display().to_string()
}

fn main() -> ExitCode {
    let o = match parse_args() {
        Ok(Some(o)) => o,
        Ok(None) => return ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("error: {e}\nRun inkcompress-cli --help for usage.");
            return ExitCode::from(2);
        }
    };
    if let Err(e) = compress::tool_version() {
        eprintln!("error: {}. Put ffmpeg and ffprobe next to inkcompress-cli, set INKCOMPRESS_FFMPEG, or add ffmpeg to PATH.", error_text(&e));
        return ExitCode::from(2);
    }

    let started = Instant::now();
    let files = compress::collect_audio_files(o.inputs.clone());
    if files.is_empty() {
        eprintln!("error: no audio files found");
        return ExitCode::from(2);
    }
    // Shorter names in text output when a single folder is given.
    let base = (o.inputs.len() == 1 && o.inputs[0].is_dir()).then(|| o.inputs[0].as_path());

    if !o.json {
        println!("Checking {} file(s)...", files.len());
    }
    let mut todo = Vec::new();
    let (mut ready, mut failed) = (0usize, 0usize);
    for f in &files {
        match compress::probe(f) {
            Ok(info) => {
                let needs = !info.passes();
                if o.json {
                    println!("{}", json!({ "type": "check", "path": info.path, "ready": !needs, "info": info }));
                } else if needs {
                    let why: Vec<String> = info.problems.iter().map(|p| problem_text(p)).collect();
                    println!("  needs    {}  ({})  {}", display(f, base), spec(&info), why.join(", "));
                } else {
                    println!("  ready    {}  ({})", display(f, base), spec(&info));
                }
                if needs || o.all {
                    todo.push(Job { path: f.clone(), duration_seconds: info.duration_seconds });
                } else {
                    ready += 1;
                }
            }
            Err(e) => {
                failed += 1;
                if o.json {
                    println!("{}", json!({ "type": "check", "path": f, "ready": false, "error": e }));
                } else {
                    println!("  failed   {}  {}", display(f, base), error_text(&e));
                }
            }
        }
    }

    if o.check {
        if !o.json {
            println!("\n{} ready, {} need compressing, {} failed", ready, todo.len(), failed);
        } else {
            println!("{}", json!({ "type": "summary", "ready": ready, "needs": todo.len(), "failed": failed }));
        }
        return if todo.is_empty() && failed == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) };
    }

    let total = todo.len();
    let done = std::sync::Mutex::new((0usize, 0usize, 0u64, 0u64)); // compressed, failed, bytes in, bytes out
    if total > 0 {
        let jobs = o.jobs.min(total);
        if !o.json {
            println!("\nCompressing {total} file(s), {jobs} at a time...");
        }
        let sizes: std::collections::HashMap<PathBuf, u64> = todo.iter().map(|j| (j.path.clone(), std::fs::metadata(&j.path).map(|m| m.len()).unwrap_or(0))).collect();
        let job_start = std::sync::Mutex::new(std::collections::HashMap::<PathBuf, Instant>::new());
        compress::run_queue(
            todo,
            jobs,
            o.out.as_deref(),
            compress::OUTPUT_DIR_NAME,
            compress::TARGET_KBPS,
            |event| match event {
                JobEvent::Started(job) => {
                    job_start.lock().unwrap().insert(job.path.clone(), Instant::now());
                }
                JobEvent::Progress(..) => {}
                JobEvent::Finished(job, result) => {
                    let secs = job_start.lock().unwrap().get(&job.path).map(|t| t.elapsed().as_secs_f64()).unwrap_or(0.0);
                    let size_in = sizes.get(&job.path).copied().unwrap_or(0);
                    let mut d = done.lock().unwrap();
                    let n = d.0 + d.1 + 1;
                    match result {
                        Ok(info) if info.passes() => {
                            d.0 += 1;
                            d.2 += size_in;
                            d.3 += info.size_bytes;
                            if o.json {
                                println!("{}", json!({ "type": "compressed", "path": job.path, "output": info, "seconds": secs }));
                            } else {
                                println!("  [{n}/{total}] done     {}  ->  {}  {} -> {}  ({:.1} s)", display(&job.path, base), display(Path::new(&info.path), base), mb(size_in), mb(info.size_bytes), secs);
                            }
                        }
                        Ok(info) => {
                            d.1 += 1;
                            let why: Vec<String> = info.problems.iter().map(|p| problem_text(p)).collect();
                            if o.json {
                                println!("{}", json!({ "type": "compressed", "path": job.path, "output": info, "seconds": secs, "error": "output still fails" }));
                            } else {
                                println!("  [{n}/{total}] failed   {}  output still fails: {}", display(&job.path, base), why.join(", "));
                            }
                        }
                        Err(e) => {
                            d.1 += 1;
                            if o.json {
                                println!("{}", json!({ "type": "compressed", "path": job.path, "error": e, "seconds": secs }));
                            } else {
                                println!("  [{n}/{total}] failed   {}  {}", display(&job.path, base), error_text(&e));
                            }
                        }
                    }
                }
            },
            |_| {},
            || false,
        );
    }

    let (compressed, compress_failed, bytes_in, bytes_out) = *done.lock().unwrap();
    let failed = failed + compress_failed;
    let secs = started.elapsed().as_secs_f64();
    if o.json {
        println!("{}", json!({ "type": "summary", "compressed": compressed, "ready": ready, "failed": failed, "bytes_in": bytes_in, "bytes_out": bytes_out, "seconds": secs }));
    } else {
        let saved = if compressed > 0 && bytes_in > 0 { format!(", {} -> {}", mb(bytes_in), mb(bytes_out)) } else { String::new() };
        println!("\nDone in {secs:.1} s: {compressed} compressed{saved}, {ready} already ready, {failed} failed");
    }
    if failed == 0 { ExitCode::SUCCESS } else { ExitCode::from(1) }
}
