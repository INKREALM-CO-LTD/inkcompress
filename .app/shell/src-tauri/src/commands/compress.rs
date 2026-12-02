//! Commands called by the window.
//!   compress_tool     ffmpeg version, or an error when it is missing
//!   compress_probe    read the spec of files; folders are expanded to the audio files inside
//!   compress_start    compress in the background; progress arrives as "compress://progress" events
//!   compress_cancel   stop every running file

use crate::compress::{self, AudioInfo, Job, JobEvent};
use serde::Serialize;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter};

static CANCELLED: AtomicBool = AtomicBool::new(false);
static RUNNING_PIDS: Mutex<Vec<u32>> = Mutex::new(Vec::new());

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProbeRow {
    pub path: String,
    pub info: Option<AudioInfo>,
    pub error: Option<String>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Progress {
    pub path: String,
    /// queued, running, done or failed
    pub status: &'static str,
    pub percent: f64,
    pub output: Option<AudioInfo>,
    pub error: Option<String>,
}

impl Progress {
    fn new(path: &str, status: &'static str, percent: f64) -> Self {
        Self { path: path.to_string(), status, percent, output: None, error: None }
    }
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JobInput {
    pub path: String,
    pub duration_seconds: f64,
}

#[tauri::command]
pub fn compress_tool() -> Result<String, String> {
    compress::tool_version()
}

#[tauri::command]
pub async fn compress_probe(paths: Vec<String>) -> Vec<ProbeRow> {
    tauri::async_runtime::spawn_blocking(move || {
        compress::collect_audio_files(paths)
            .into_iter()
            .map(|p| match compress::probe(&p) {
                Ok(info) => ProbeRow { path: info.path.clone(), info: Some(info), error: None },
                Err(e) => ProbeRow { path: p.to_string_lossy().into_owned(), info: None, error: Some(e) },
            })
            .collect()
    })
    .await
    .unwrap_or_default()
}

/// `output_dir` empty = an output folder next to each source file, named `folder_name`.
#[tauri::command]
pub fn compress_start(app: AppHandle, jobs: Vec<JobInput>, output_dir: Option<String>, kbps: Option<u32>, folder_name: Option<String>) -> Result<(), String> {
    if jobs.is_empty() {
        return Err("E_EMPTY:".into());
    }
    let folder_name = folder_name.unwrap_or_else(|| compress::OUTPUT_DIR_NAME.to_string());
    let kbps = kbps.unwrap_or(compress::TARGET_KBPS);
    let out_dir: Option<PathBuf> = output_dir.filter(|d| !d.trim().is_empty()).map(PathBuf::from);
    CANCELLED.store(false, Ordering::SeqCst);
    for job in &jobs {
        let _ = app.emit("compress://progress", Progress::new(&job.path, "queued", 0.0));
    }
    let jobs: Vec<Job> = jobs.into_iter().map(|j| Job { path: PathBuf::from(j.path), duration_seconds: j.duration_seconds }).collect();

    std::thread::spawn(move || {
        let emit = |p: Progress| {
            let _ = app.emit("compress://progress", p);
        };
        compress::run_queue(
            jobs,
            compress::default_workers(),
            out_dir.as_deref(),
            &folder_name,
            kbps,
            |event| match event {
                JobEvent::Started(job) => emit(Progress::new(&job.path.to_string_lossy(), "running", 0.0)),
                JobEvent::Progress(job, pct) => emit(Progress::new(&job.path.to_string_lossy(), "running", pct)),
                JobEvent::Finished(job, Ok(info)) => emit(Progress { output: Some(info), ..Progress::new(&job.path.to_string_lossy(), "done", 100.0) }),
                JobEvent::Finished(job, Err(e)) => emit(Progress { error: Some(e), ..Progress::new(&job.path.to_string_lossy(), "failed", 0.0) }),
            },
            |child| RUNNING_PIDS.lock().unwrap().push(child.id()),
            || CANCELLED.load(Ordering::SeqCst),
        );
        RUNNING_PIDS.lock().unwrap().clear();
        let _ = app.emit("compress://finished", CANCELLED.load(Ordering::SeqCst));
    });
    Ok(())
}

#[tauri::command]
pub fn compress_cancel() {
    CANCELLED.store(true, Ordering::SeqCst);
    for pid in RUNNING_PIDS.lock().unwrap().drain(..) {
        kill_process_tree(pid);
    }
}

fn kill_process_tree(pid: u32) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = std::process::Command::new("taskkill").args(["/PID", &pid.to_string(), "/T", "/F"]).creation_flags(0x0800_0000).status();
    }
    #[cfg(not(windows))]
    {
        let _ = std::process::Command::new("kill").arg(pid.to_string()).status();
    }
}
