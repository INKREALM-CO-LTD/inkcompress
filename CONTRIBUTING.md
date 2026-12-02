# Contributing / การมีส่วนร่วม

Thank you for helping improve INKCOMPRESS. · ขอบคุณที่ช่วยพัฒนา INKCOMPRESS

## Report a problem / แจ้งปัญหา

Open an [issue](https://github.com/INKREALM-CO-LTD/inkcompress/issues/new/choose) and include:
- Windows or macOS version · INKCOMPRESS version
- What you did, what you expected, what happened
- The audio file type (e.g. MP3, WAV) and, if possible, a short sample

แจ้งผ่าน [Issues](https://github.com/INKREALM-CO-LTD/inkcompress/issues/new/choose) พร้อมระบุ ระบบปฏิบัติการ · รุ่นโปรแกรม · ขั้นตอนที่ทำ · สิ่งที่เกิดขึ้น · ชนิดไฟล์เสียง

## Change the code / ส่งโค้ด

1. Fork the repository and create a branch from `main`
2. Set up: `pnpm install` · run with `pnpm dev` (needs `ffmpeg` on PATH)
3. Keep the audio requirements in one place: `.app/shell/src-tauri/src/compress/mod.rs`
4. Run the tests before opening a pull request:
   ```bash
   cd .app/shell/src-tauri && cargo test --lib
   cd .. && npx tsc -p tsconfig.json --noEmit
   ```
5. Open a pull request that explains what changed and why

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
