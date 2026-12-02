<div align="center">

<p><a href="README.md">ภาษาไทย</a> · <b>English</b></p>

<img src="docs/logo-rounded.png" width="104" alt="INKCOMPRESS" />

# INKCOMPRESS

**The official audio converter for [INKREALM](https://inkrealm.co) audio uploads**
<br />Developed by INKREALM CO., LTD. and provided to writers free of charge

<p>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-portable-win64.zip"><img alt="Download for Windows" src="https://img.shields.io/badge/Windows-Download-EA580C?style=for-the-badge&logo=windows&logoColor=white&labelColor=1F2937" height="40" /></a>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-arm64.dmg"><img alt="Download for macOS Apple Silicon" src="https://img.shields.io/badge/macOS%20(Apple%20Silicon)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-x64.dmg"><img alt="Download for macOS Intel" src="https://img.shields.io/badge/macOS%20(Intel)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a>
</p>

<p>
<img alt="License MIT" src="https://img.shields.io/badge/License-MIT-16A34A?style=for-the-badge&labelColor=1F2937&logo=opensourceinitiative&logoColor=white" height="22" /> 
<img alt="Built%20with Rust%20%2B%20Tauri" src="https://img.shields.io/badge/Built%20with-Rust%20%2B%20Tauri-B7410E?style=for-the-badge&labelColor=1F2937&logo=rust&logoColor=white" height="22" />
</p>

<img src="docs/screenshot.png" width="720" alt="INKCOMPRESS screenshot" />

<table>
<tr>
<td align="center"><img src="docs/screenshot-empty.png" width="260" alt="Start" /><br /><sub>1. Drop files</sub></td>
<td align="center"><img src="docs/screenshot-light.png" width="260" alt="Done, light theme" /><br /><sub>2. Done (light)</sub></td>
<td align="center"><img src="docs/screenshot-dark.png" width="260" alt="Done, dark theme" /><br /><sub>3. Done (dark)</sub></td>
</tr>
</table>

<p>
<a href="#download">Download</a> ·
<a href="#how-to-use">How to use</a> ·
<a href="#inkrealm-audio-requirements">Audio requirements</a> ·
<a href="#faq">FAQ</a> ·
<a href="#for-developers">For developers</a>
</p>

</div>

---

## Overview

INKREALM accepts audio for novel chapters only when the file meets its format and quality requirements (see [Audio requirements](#inkrealm-audio-requirements)), so that listeners can start playback quickly and use less mobile data.

INKCOMPRESS checks audio files on your computer and converts any file that does not yet meet the requirements, ready to upload. Nothing else needs to be installed, and no file ever leaves your computer.

## Download

<div align="center">

<table>
<tr>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-portable-win64.zip"><img alt="Download Windows" src="https://img.shields.io/badge/Windows-Download-EA580C?style=for-the-badge&logo=windows&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>Portable, no installation</sub></td>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-arm64.dmg"><img alt="Download macOS%20(Apple%20Silicon)" src="https://img.shields.io/badge/macOS%20(Apple%20Silicon)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>M1 · M2 · M3 · M4</sub></td>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-x64.dmg"><img alt="Download macOS%20(Intel)" src="https://img.shields.io/badge/macOS%20(Intel)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>Macs from before 2020</sub></td>
</tr>
</table>

All versions and release notes: [Releases](https://github.com/INKREALM-CO-LTD/inkcompress/releases)

</div>

## How to use

1. **Open the app**
   - Windows: extract the zip file and run `INKCOMPRESS.exe`
   - macOS: open the dmg file and drag INKCOMPRESS into the Applications folder
2. **Add files** by dragging audio files or whole folders into the window, or click to choose files
3. **Press Compress.** Converted files are saved in an output folder next to the originals (or in the folder you chose)

> Files that already meet the requirements are marked as ready and are not converted again. The app is available in Thai and English (switch in the top bar).

### Command line (CLI)

The Windows portable package includes `inkcompress-cli.exe` in the same folder (macOS: `/Applications/INKCOMPRESS.app/Contents/MacOS/inkcompress-cli`). It uses the same engine as the app and suits scripts and automation.

```bash
inkcompress-cli "D:\Audiobook"                        # check and convert every file in the folder and its subfolders
inkcompress-cli "D:\Audiobook" --out "D:\Upload"      # save all new files in one folder
inkcompress-cli "D:\Audiobook" --check                # check only
inkcompress-cli "D:\Audiobook" --json                 # one JSON object per line
inkcompress-cli --help                                # all options
```

Exit codes: `0` every file is ready to upload · `1` some files failed (or, with `--check`, still need converting) · `2` invalid arguments, no audio files found, or ffmpeg not found

## Features

| Feature | Details |
|---|---|
| Many files and whole folders | MP3 · M4A · WAV · FLAC · OGG · OPUS · AAC · WMA · AMR and video files (audio track only) |
| Checks before converting | Shows why a file does not meet the requirements, e.g. bitrate too high or stereo audio |
| Parallel processing | 70 minutes of audio (10 files) in about 3–4 seconds on a 12-core PC |
| Verifies every result | Each converted file is checked against the requirements before it is marked done |
| Originals are never modified | New files are always written to a separate folder |
| Runs entirely offline | Nothing is uploaded or sent anywhere |
| Light, dark and system themes | Same look and feel as the INKREALM website |

## INKREALM audio requirements

| Item | Website requirement | What INKCOMPRESS produces |
|---|---|---|
| File format | M4A (MP4) with AAC-LC | M4A · AAC-LC |
| Average bitrate (file size × 8 ÷ duration) | 64 kbps or less | 48 kbps |
| Sample rate | 32,000 Hz or less | 24,000 Hz |
| Channels | Mono (1 channel) | Mono |
| Fast Start | moov atom at the start of the file | Enabled |

To convert a file yourself, this ffmpeg command gives the same result:

```bash
ffmpeg -i input -vn -ac 1 -ar 24000 -c:a aac -b:a 48k -movflags +faststart output.m4a
```

## FAQ

<details>
<summary><b>Windows shows “Windows protected your PC”</b></summary>

Click **More info**, then **Run anyway**. The warning appears because the app is not yet signed with a code-signing certificate. All source code is public in this repository.
</details>

<details>
<summary><b>macOS says the app cannot be opened because the developer is unknown</b></summary>

Right-click INKCOMPRESS, choose **Open**, then click **Open** again (first launch only).
</details>

<details>
<summary><b>Does it work on phones?</b></summary>

Not yet. When you upload from a phone, the chapter upload page on the INKREALM website converts the file in your browser automatically.
</details>

<details>
<summary><b>Will the audio quality drop?</b></summary>

For speech and narrated novels, 48 kbps mono AAC sounds close to the original while the file is about half the size, so listeners load faster and use less data.
</details>

---

## For developers

Built with [Tauri 2](https://tauri.app). All processing runs in **Rust**; the interface is React.

```
.app/shell/
├── src-tauri/src/compress/mod.rs          core: spec check (ffprobe + MP4 box reader) · ffmpeg command · parallel queue
├── src-tauri/src/commands/compress.rs     commands called by the window · progress · cancel
├── src-tauri/src/bin/inkcompress-cli.rs   command line program (CLI)
└── src/App.tsx · i18n.ts · theme.css     screen · Thai/English text · colours
```

On Windows, double-click `start.bat`: it checks the required tools (Node.js · Rust · ffmpeg), installs packages on first run and starts the app.

```bash
pnpm install
pnpm dev                                    # run the app (needs ffmpeg on PATH or INKCOMPRESS_FFMPEG)
cd .app/shell/src-tauri && cargo test --lib                  # tests, including a real conversion
cargo run --release --bin inkcompress-cli -- <folder>           # CLI from source
node scripts/build-portable.mjs --ffmpeg <ffmpeg bin folder>   # Windows portable build
node scripts/e2e-portable.mjs --in <audio folder>               # end-to-end test of the portable build
```

Windows and macOS packages are built by GitHub Actions when a `v*` tag is pushed. The full procedure is in [RELEASING.md](RELEASING.md).

## License

INKCOMPRESS source code is released under the [MIT License](LICENSE), which allows use, modification and redistribution, including commercial use, as long as the copyright notice is kept.

The FFmpeg binaries included in the release packages are separate programs under their own licenses (Windows: LGPL · macOS: GPL). See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

"INKREALM", "INKCOMPRESS" and the INKREALM logo are trademarks of INKREALM CO., LTD. The MIT License covers the source code only; it does not grant rights to use these names or the logo for other products.

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md)

<div align="center"><sub>© 2026 INKREALM CO., LTD. · <a href="https://inkrealm.co">inkrealm.co</a></sub></div>
