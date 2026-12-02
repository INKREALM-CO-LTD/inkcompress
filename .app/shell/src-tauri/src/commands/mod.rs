//! Commands the window calls with `invoke('<name>', {...})`.
//! JavaScript arguments arrive in camelCase and map to snake_case here (outputDir -> output_dir).

pub mod compress;
pub mod shell;
