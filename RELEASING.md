# ขั้นตอนการออกรุ่น (Release guide)

เอกสารสำหรับผู้ดูแลโครงการ ใช้ทุกครั้งที่ออกรุ่นใหม่

## 1. เตรียมรุ่น

1. แก้เลขรุ่นใน `.app/shell/package.json` และ `.app/shell/src-tauri/Cargo.toml` (`version` ให้ตรงกัน) ตามหลัก [SemVer](https://semver.org): แก้บั๊ก = `0.1.x` · เพิ่มความสามารถ = `0.x.0`
2. แก้ข้อความใน `.github/RELEASE_NOTES.md` หัวข้อ “สิ่งที่มีในรุ่นนี้”
3. ถ้าข้อกำหนดไฟล์เสียงของ INKREALM เปลี่ยน แก้ค่าคงที่ใน `.app/shell/src-tauri/src/compress/mod.rs` (`MAX_KBPS` · `MAX_SAMPLE_RATE` · `TARGET_*`) และตารางใน README ให้ตรงกัน

## 2. ทดสอบในเครื่อง (Windows)

```bash
pnpm install
cd .app/shell/src-tauri && cargo test --lib                # ต้องผ่านทุกข้อ (มีการแปลงไฟล์จริง)
cd ../../.. && node scripts/build-portable.mjs --ffmpeg vendor/ffmpeg-win64
node scripts/e2e-portable.mjs --in <โฟลเดอร์ไฟล์เสียงตัวอย่าง>   # ต้องผ่านทุกข้อ · ได้ภาพ docs/screenshot.png
```

`vendor/ffmpeg-win64` = โฟลเดอร์ `bin` ของ FFmpeg รุ่น **win64-lgpl-shared** จาก <https://github.com/BtbN/FFmpeg-Builds/releases> (ไม่เก็บใน git)

## 3. ออกรุ่น

```bash
git commit -am "release: v0.x.y"
git tag -a v0.x.y -m "INKCOMPRESS 0.x.y"
git push origin main v0.x.y
```

GitHub Actions (`.github/workflows/release.yml`) จะสร้างไฟล์ทั้ง 3 ชุดและแนบในหน้า Releases เอง:

| ไฟล์ | สร้างบน |
|---|---|
| `INKCOMPRESS-portable-win64.zip` | windows-latest |
| `INKCOMPRESS-macos-arm64.dmg` | macos-latest (Apple Silicon) |
| `INKCOMPRESS-macos-x64.dmg` | macos-latest (cross-compiled for Intel) |
| `SHA256SUMS.txt` | ubuntu-latest (after all builds) |

Every file also gets a build provenance attestation (`gh attestation verify <file> -R INKREALM-CO-LTD/inkcompress`).

ชื่อไฟล์ไม่มีเลขรุ่น เพื่อให้ลิงก์ `releases/latest/download/<ชื่อไฟล์>` ใน README ชี้รุ่นล่าสุดเสมอ

## 4. ตรวจหลังออกรุ่น

- หน้า Releases มีไฟล์ครบ 3 ชุด `SHA256SUMS.txt` และข้อความจาก `RELEASE_NOTES.md`
- ดาวน์โหลดรุ่น Windows แตกไฟล์ แล้วลองแปลงไฟล์จริง 1 ไฟล์ ทั้งในโปรแกรมและด้วย `inkcompress-cli`

## สัญญาอนุญาตที่ต้องคงไว้ในทุกรุ่น

- `LICENSE` (MIT) ของ INKCOMPRESS
- `THIRD-PARTY-NOTICES.md` และ `FFMPEG-LICENSE.txt` ในโฟลเดอร์รุ่นพกพา (FFmpeg เป็นโปรแกรมแยก เรียกใช้ผ่าน process ไม่ได้ลิงก์เข้ากับโค้ด)
