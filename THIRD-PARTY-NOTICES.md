# Third-party notices

INKCOMPRESS itself is released under the [MIT License](LICENSE). The release packages
also contain the following third-party software, each under its own license.

## FFmpeg

INKCOMPRESS runs FFmpeg (`ffmpeg`, `ffprobe`) as separate programs. It does not link to
FFmpeg libraries, so the FFmpeg license does not apply to the INKCOMPRESS source code.

| Package | Build | License |
|---|---|---|
| Windows portable | <https://github.com/BtbN/FFmpeg-Builds> `win64-lgpl-shared` (unmodified) | LGPL 2.1 or later |
| macOS (arm64 / x64) | <https://ffmpeg.martin-riedl.de> static release build (unmodified) | GPL 3 (includes GPL components) |

- FFmpeg source code: <https://ffmpeg.org/download.html> · build scripts: <https://github.com/BtbN/FFmpeg-Builds> · <https://ffmpeg.martin-riedl.de>
- License texts: <https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html> · <https://www.gnu.org/licenses/gpl-3.0.html> · `FFMPEG-LICENSE.txt` in the Windows package
- You may replace the FFmpeg files shipped with INKCOMPRESS with any other compatible build.

## Sarabun font

SIL Open Font License 1.1 · bundled through `@fontsource/sarabun` · <https://fonts.google.com/specimen/Sarabun>

## Tauri, React and other libraries

MIT and/or Apache-2.0 · see `.app/shell/package.json` and `.app/shell/src-tauri/Cargo.toml` for the full list.
