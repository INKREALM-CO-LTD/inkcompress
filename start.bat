@echo off
chcp 65001 >nul
rem INKCOMPRESS - run from source (developers). Users: download the portable zip from Releases and open INKCOMPRESS.exe
cd /d "%~dp0"

where node >nul 2>&1 || (echo [x] Node.js not found - install from https://nodejs.org & pause & exit /b 1)
where cargo >nul 2>&1 || (echo [x] Rust not found - install from https://rustup.rs & pause & exit /b 1)
where pnpm >nul 2>&1 || (echo [..] installing pnpm & call npm install -g pnpm)
if exist "vendor\ffmpeg-win64\ffmpeg.exe" set "INKCOMPRESS_FFMPEG=%~dp0vendor\ffmpeg-win64"
if not defined INKCOMPRESS_FFMPEG (
  where ffmpeg >nul 2>&1 || (echo [x] ffmpeg not found - put ffmpeg.exe and ffprobe.exe in vendor\ffmpeg-win64 or add ffmpeg to PATH & pause & exit /b 1)
)

if not exist "node_modules" (
  echo [..] first run: installing packages
  call pnpm install || (pause & exit /b 1)
)

echo [..] starting INKCOMPRESS (first start compiles Rust, a few minutes)
call pnpm dev
