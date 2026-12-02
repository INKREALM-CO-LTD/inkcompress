// No console window behind the app in release builds — do not remove.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    inkcompress_lib::run()
}
