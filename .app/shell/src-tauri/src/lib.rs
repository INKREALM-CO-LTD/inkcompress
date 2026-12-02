//! INKCOMPRESS desktop app. The compression core lives in `compress` and is shared with the CLI
//! (`src/bin/inkcompress-cli.rs`).

mod commands;
pub mod compress;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_window_state::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // The main window is built here ("create": false in tauri.conf.json) so automated tests can
            // attach to WebView2 through INKCOMPRESS_E2E_PORT (scripts/e2e-portable.mjs).
            let mut win_cfg = app.config().app.windows[0].clone();
            if let Ok(port) = std::env::var("INKCOMPRESS_E2E_PORT") {
                if port.chars().all(|c| c.is_ascii_digit()) {
                    win_cfg.additional_browser_args = Some(format!(
                        "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --remote-debugging-port={port}"
                    ));
                    // A separate WebView2 profile: browser arguments cannot differ within one profile.
                    win_cfg.data_directory = Some(std::env::temp_dir().join(format!("inkcompress-e2e-webview-{port}")));
                }
            }
            tauri::WebviewWindowBuilder::from_config(app.handle(), &win_cfg)?.build()?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::compress::compress_tool,
            commands::compress::compress_probe,
            commands::compress::compress_start,
            commands::compress::compress_cancel,
            commands::shell::open_folder,
        ])
        .run(tauri::generate_context!())
        .expect("error while running INKCOMPRESS");
}
