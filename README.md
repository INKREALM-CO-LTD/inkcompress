<div align="center">

<p><b>ภาษาไทย</b> · <a href="README.en.md">English</a></p>

<img src="docs/logo-rounded.png" width="104" alt="INKCOMPRESS" />

# INKCOMPRESS

**โปรแกรมแปลงไฟล์เสียงให้เป็นไปตามข้อกำหนดการอัปโหลดตอนเสียงของ [INKREALM](https://inkrealm.co)**
<br />พัฒนาโดย บริษัท อิงก์เรล์ม จำกัด เผยแพร่ให้นักเขียนใช้งานโดยไม่มีค่าใช้จ่าย

<p>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-portable-win64.zip"><img alt="Download for Windows" src="https://img.shields.io/badge/Windows-Download-EA580C?style=for-the-badge&logo=windows&logoColor=white&labelColor=1F2937" height="40" /></a>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-arm64.dmg"><img alt="Download for macOS Apple Silicon" src="https://img.shields.io/badge/macOS%20(Apple%20Silicon)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-x64.dmg"><img alt="Download for macOS Intel" src="https://img.shields.io/badge/macOS%20(Intel)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a>
</p>

<p>
<img alt="License MIT" src="https://img.shields.io/badge/License-MIT-16A34A?style=for-the-badge&labelColor=1F2937&logo=opensourceinitiative&logoColor=white" height="22" /> 
<img alt="Built%20with Rust%20%2B%20Tauri" src="https://img.shields.io/badge/Built%20with-Rust%20%2B%20Tauri-B7410E?style=for-the-badge&labelColor=1F2937&logo=rust&logoColor=white" height="22" />
</p>

<img src="docs/screenshot.png" width="720" alt="หน้าจอ INKCOMPRESS" />

<table>
<tr>
<td align="center"><img src="docs/screenshot-empty.png" width="260" alt="Start" /><br /><sub>1. วางไฟล์</sub></td>
<td align="center"><img src="docs/screenshot-light.png" width="260" alt="Done, light theme" /><br /><sub>2. ย่อเสร็จ (สว่าง)</sub></td>
<td align="center"><img src="docs/screenshot-dark.png" width="260" alt="Done, dark theme" /><br /><sub>3. ย่อเสร็จ (มืด)</sub></td>
</tr>
</table>

<p>
<a href="#ดาวน์โหลด">ดาวน์โหลด</a> ·
<a href="#วิธีใช้งาน">วิธีใช้งาน</a> ·
<a href="#ข้อกำหนดไฟล์เสียงของ-inkrealm">ข้อกำหนดไฟล์เสียง</a> ·
<a href="#คำถามที่พบบ่อย">คำถามที่พบบ่อย</a> ·
<a href="#สำหรับนักพัฒนา">สำหรับนักพัฒนา</a>
</p>

</div>

---

## ภาพรวม

INKREALM รับไฟล์เสียงประกอบตอนนิยายเฉพาะไฟล์ที่เป็นไปตามข้อกำหนดด้านรูปแบบและคุณภาพ (ดูหัวข้อ [ข้อกำหนดไฟล์เสียง](#ข้อกำหนดไฟล์เสียงของ-inkrealm)) เพื่อให้ผู้ฟังเปิดฟังได้รวดเร็วและประหยัดปริมาณอินเทอร์เน็ต

INKCOMPRESS ตรวจสอบไฟล์เสียงในเครื่องของผู้ใช้ และแปลงไฟล์ที่ยังไม่เป็นไปตามข้อกำหนดให้พร้อมอัปโหลดโดยอัตโนมัติ ไม่ต้องติดตั้งโปรแกรมเพิ่มเติม และไม่มีการส่งไฟล์ออกจากเครื่องของผู้ใช้

## ดาวน์โหลด

<div align="center">

<table>
<tr>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-portable-win64.zip"><img alt="Download Windows" src="https://img.shields.io/badge/Windows-Download-EA580C?style=for-the-badge&logo=windows&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>รุ่นพกพา ไม่ต้องติดตั้ง</sub></td>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-arm64.dmg"><img alt="Download macOS%20(Apple%20Silicon)" src="https://img.shields.io/badge/macOS%20(Apple%20Silicon)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>M1 · M2 · M3 · M4</sub></td>
<td align="center"><a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-x64.dmg"><img alt="Download macOS%20(Intel)" src="https://img.shields.io/badge/macOS%20(Intel)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="40" /></a><br /><sub>Mac รุ่นก่อนปี 2020</sub></td>
</tr>
</table>

ทุกรุ่นและบันทึกการเปลี่ยนแปลง: [Releases](https://github.com/INKREALM-CO-LTD/inkcompress/releases)

</div>

## วิธีใช้งาน

1. **เปิดโปรแกรม**
   - Windows: แตกไฟล์ zip แล้วเปิด `INKCOMPRESS.exe`
   - macOS: เปิดไฟล์ dmg แล้วลาก INKCOMPRESS ไปไว้ในโฟลเดอร์ Applications
2. **เพิ่มไฟล์** โดยลากไฟล์เสียงหรือโฟลเดอร์มาวางในหน้าต่างโปรแกรม หรือกดเพื่อเลือกไฟล์
3. **กดปุ่ม “ย่อ”** ไฟล์ที่แปลงแล้วจะถูกบันทึกในโฟลเดอร์ “ย่อแล้ว” ข้างไฟล์ต้นฉบับ (หรือโฟลเดอร์ที่เลือกไว้)

> ไฟล์ที่เป็นไปตามข้อกำหนดอยู่แล้ว โปรแกรมจะแสดงสถานะ “อัปได้เลย” และไม่แปลงซ้ำ

### ใช้งานผ่านคำสั่ง (CLI)

รุ่นพกพา Windows มี `inkcompress-cli.exe` อยู่ในโฟลเดอร์เดียวกัน (macOS: `/Applications/INKCOMPRESS.app/Contents/MacOS/inkcompress-cli`) ใช้แกนประมวลผลเดียวกับโปรแกรม เหมาะสำหรับสคริปต์หรืองานอัตโนมัติ

```bash
inkcompress-cli "D:\Audiobook"                        # ตรวจและแปลงทุกไฟล์ในโฟลเดอร์ (รวมโฟลเดอร์ย่อย)
inkcompress-cli "D:\Audiobook" --out "D:\Upload"      # บันทึกไฟล์ใหม่ทั้งหมดในโฟลเดอร์ที่กำหนด
inkcompress-cli "D:\Audiobook" --check                # ตรวจอย่างเดียว ไม่แปลง
inkcompress-cli "D:\Audiobook" --json                 # ผลลัพธ์แบบ JSON บรรทัดละไฟล์
inkcompress-cli --help                                # ตัวเลือกทั้งหมด
```

รหัสสิ้นสุด: `0` ทุกไฟล์พร้อมอัปโหลด · `1` มีไฟล์ที่แปลงไม่สำเร็จ (หรือยังต้องแปลง เมื่อใช้ `--check`) · `2` คำสั่งไม่ถูกต้อง ไม่พบไฟล์เสียง หรือไม่พบ ffmpeg

## คุณสมบัติ

| รายการ | รายละเอียด |
|---|---|
| รองรับหลายไฟล์และทั้งโฟลเดอร์ | MP3 · M4A · WAV · FLAC · OGG · OPUS · AAC · WMA · AMR รวมถึงไฟล์วิดีโอ (ใช้เฉพาะเสียง) |
| ตรวจสอบก่อนแปลง | แสดงเหตุที่ไฟล์ยังไม่เป็นไปตามข้อกำหนด เช่น บิตเรตเกิน หรือเป็นเสียงสเตอริโอ |
| ประมวลผลพร้อมกันหลายไฟล์ | ไฟล์เสียงรวม 70 นาที (10 ไฟล์) ใช้เวลาประมาณ 3–4 วินาที บนคอมพิวเตอร์ 12 แกน |
| ตรวจสอบผลลัพธ์ทุกไฟล์ | ไฟล์ที่แปลงแล้วถูกตรวจซ้ำกับข้อกำหนดก่อนแสดงสถานะ “เสร็จ” |
| ไม่แก้ไขไฟล์ต้นฉบับ | ไฟล์ใหม่ถูกบันทึกแยกโฟลเดอร์เสมอ |
| ทำงานในเครื่องทั้งหมด | ไม่มีการอัปโหลดหรือส่งข้อมูลออกนอกเครื่อง |
| ธีมสว่าง มืด และตามระบบ | หน้าตาสอดคล้องกับเว็บไซต์ INKREALM |

## ข้อกำหนดไฟล์เสียงของ INKREALM

| หัวข้อ | ข้อกำหนดของเว็บไซต์ | ค่าที่ INKCOMPRESS ใช้ |
|---|---|---|
| รูปแบบไฟล์ | M4A (MP4) เข้ารหัส AAC-LC | M4A · AAC-LC |
| บิตเรตเฉลี่ย (ขนาดไฟล์ × 8 ÷ ความยาว) | ไม่เกิน 64 kbps | 48 kbps |
| Sample rate | ไม่เกิน 32,000 Hz | 24,000 Hz |
| จำนวนช่องเสียง | โมโน (1 ช่อง) | โมโน |
| Fast Start | ข้อมูลกำกับ (moov) อยู่ต้นไฟล์ | เปิดใช้งาน |

ผู้ที่ต้องการแปลงไฟล์ด้วยตนเองสามารถใช้คำสั่ง ffmpeg ต่อไปนี้ ซึ่งให้ผลลัพธ์เทียบเท่ากัน

```bash
ffmpeg -i input -vn -ac 1 -ar 24000 -c:a aac -b:a 48k -movflags +faststart output.m4a
```

## คำถามที่พบบ่อย

<details>
<summary><b>Windows แสดงข้อความ “Windows protected your PC”</b></summary>

เลือก **More info** แล้วกด **Run anyway** ข้อความนี้แสดงเนื่องจากโปรแกรมยังไม่ได้ลงนามด้วยใบรับรองดิจิทัล ซอร์สโค้ดทั้งหมดเปิดเผยใน repository นี้
</details>

<details>
<summary><b>macOS แจ้งว่าไม่สามารถเปิดโปรแกรมจากผู้พัฒนาที่ไม่รู้จักได้</b></summary>

คลิกขวาที่ INKCOMPRESS เลือก **Open** แล้วกด **Open** อีกครั้ง (ทำเพียงครั้งแรก)
</details>

<details>
<summary><b>ใช้งานบนโทรศัพท์มือถือได้หรือไม่</b></summary>

ยังไม่รองรับ สำหรับการอัปโหลดจากโทรศัพท์มือถือ หน้าลงตอนบนเว็บไซต์ INKREALM จะแปลงไฟล์ให้ในเบราว์เซอร์โดยอัตโนมัติ
</details>

<details>
<summary><b>คุณภาพเสียงจะลดลงหรือไม่</b></summary>

สำหรับเสียงพูดและเสียงอ่านนิยาย การเข้ารหัส 48 kbps โมโนให้คุณภาพใกล้เคียงต้นฉบับ ขณะที่ขนาดไฟล์ลดลงประมาณครึ่งหนึ่ง ช่วยให้ผู้ฟังโหลดได้เร็วขึ้นและใช้อินเทอร์เน็ตน้อยลง
</details>

---

## สำหรับนักพัฒนา

พัฒนาด้วย [Tauri 2](https://tauri.app) โดยการประมวลผลทั้งหมดอยู่ฝั่ง **Rust** และส่วนติดต่อผู้ใช้เป็น React

```
.app/shell/
├── src-tauri/src/compress/mod.rs          แกนหลัก: ตรวจสเปก (ffprobe + อ่านกล่อง MP4) · คำสั่ง ffmpeg · คิวประมวลผลพร้อมกัน
├── src-tauri/src/commands/compress.rs     คำสั่งที่หน้าจอเรียกใช้ · ความคืบหน้า · การยกเลิก
├── src-tauri/src/bin/inkcompress-cli.rs   โปรแกรมแบบคำสั่ง (CLI)
└── src/App.tsx · i18n.ts · theme.css     หน้าจอ · ภาษาไทย/อังกฤษ · สี
```

Windows: ดับเบิลคลิก `start.bat` โปรแกรมจะตรวจเครื่องมือที่ต้องมี (Node.js · Rust · ffmpeg) ติดตั้งแพ็กเกจครั้งแรก แล้วเปิดแอปให้เอง

```bash
pnpm install
pnpm dev                                    # เปิดโปรแกรม (ต้องมี ffmpeg ใน PATH หรือกำหนด INKCOMPRESS_FFMPEG)
cd .app/shell/src-tauri && cargo test --lib                   # ชุดทดสอบ รวมการแปลงไฟล์จริง
cargo run --release --bin inkcompress-cli -- <โฟลเดอร์>          # CLI จากซอร์สโค้ด
node scripts/build-portable.mjs --ffmpeg <โฟลเดอร์ bin ของ ffmpeg>   # สร้างรุ่นพกพา Windows
node scripts/e2e-portable.mjs --in <โฟลเดอร์ไฟล์เสียง>                # ทดสอบรุ่นพกพาตั้งแต่ต้นจนจบ
```

ไฟล์เผยแพร่สำหรับ Windows และ macOS สร้างโดยอัตโนมัติด้วย GitHub Actions เมื่อมีการ push tag รูปแบบ `v*` ดูขั้นตอนทั้งหมดที่ [RELEASING.md](RELEASING.md)

## สัญญาอนุญาต

ซอร์สโค้ดของ INKCOMPRESS เผยแพร่ภายใต้สัญญาอนุญาต [MIT](LICENSE) ซึ่งอนุญาตให้ใช้ แก้ไข และเผยแพร่ต่อได้ รวมถึงเชิงพาณิชย์ โดยต้องคงข้อความลิขสิทธิ์ไว้

FFmpeg ที่รวมอยู่ในไฟล์เผยแพร่เป็นโปรแกรมแยกภายใต้สัญญาอนุญาตของตนเอง (Windows: LGPL · macOS: GPL) ดูรายละเอียดที่ [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)

ชื่อ “INKREALM” “INKCOMPRESS” และโลโก้ INKREALM เป็นเครื่องหมายการค้าของบริษัท อิงก์เรล์ม จำกัด สัญญาอนุญาต MIT ครอบคลุมเฉพาะซอร์สโค้ด ไม่รวมสิทธิ์ใช้ชื่อหรือโลโก้กับผลิตภัณฑ์อื่น

[บันทึกการเปลี่ยนแปลง](CHANGELOG.md) · [การมีส่วนร่วม](CONTRIBUTING.md) · [ความปลอดภัย](SECURITY.md) · [จรรยาบรรณ](CODE_OF_CONDUCT.md)

<div align="center"><sub>© 2026 บริษัท อิงก์เรล์ม จำกัด · <a href="https://inkrealm.co">inkrealm.co</a></sub></div>
