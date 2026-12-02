# Changelog

All notable changes to INKCOMPRESS are listed here. Format: [Keep a Changelog](https://keepachangelog.com) · versions: [SemVer](https://semver.org).

## [0.1.0] - 2026-12-02

### Added
- Check audio files against the INKREALM audio upload requirements (M4A AAC-LC · ≤ 64 kbps · ≤ 32 kHz · mono · Fast Start)
- Convert to AAC-LC 48 kbps 24 kHz mono with Fast Start, several files in parallel, and verify every result
- Drag and drop many files or whole folders · output to a “ย่อแล้ว” folder next to the originals or a chosen folder
- Command line program `inkcompress-cli` (check only, output folder, JSON output, exit codes)
- Thai and English user interface
- Light, dark and system themes
- Windows portable package (FFmpeg included) · macOS packages for Apple Silicon and Intel
