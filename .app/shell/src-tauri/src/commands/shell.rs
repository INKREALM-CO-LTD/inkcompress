//! Open a folder in Explorer / Finder. Done in Rust so the opener plugin needs no file-system scope.

use std::path::Path;

#[tauri::command]
pub fn open_folder(path: String) -> Result<(), String> {
    if path.is_empty() || !Path::new(&path).is_dir() {
        return Err("folder not found".into());
    }
    tauri_plugin_opener::open_path(&path, None::<&str>).map_err(|e| e.to_string())
}
