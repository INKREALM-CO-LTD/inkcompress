## ดาวน์โหลด

| ระบบ | ไฟล์ | วิธีติดตั้ง |
|---|---|---|
| **Windows 10/11 (64-bit)** | `INKCOMPRESS-portable-win64.zip` | แตกไฟล์ แล้วเปิด `INKCOMPRESS.exe` ไม่ต้องติดตั้ง |
| **macOS (Apple Silicon M1–M4)** | `INKCOMPRESS-macos-arm64.dmg` | เปิดไฟล์ แล้วลาก INKCOMPRESS ไปไว้ใน Applications |
| **macOS (Intel)** | `INKCOMPRESS-macos-x64.dmg` | เปิดไฟล์ แล้วลาก INKCOMPRESS ไปไว้ใน Applications |

## สิ่งที่มีในรุ่นนี้

- ตรวจสอบและแปลงไฟล์เสียงให้เป็นไปตามข้อกำหนดการอัปโหลดตอนเสียงของ INKREALM (M4A AAC-LC · ไม่เกิน 64 kbps · ไม่เกิน 32 kHz · โมโน · Fast Start)
- รองรับการลากวางหลายไฟล์และทั้งโฟลเดอร์ · ประมวลผลพร้อมกันหลายไฟล์ · ตรวจผลลัพธ์ทุกไฟล์
- บันทึกไฟล์ใหม่ในโฟลเดอร์ “ย่อแล้ว” ข้างไฟล์ต้นฉบับ หรือโฟลเดอร์ที่เลือก · ไม่แก้ไขไฟล์ต้นฉบับ
- โปรแกรมแบบคำสั่ง `inkcompress-cli` สำหรับสคริปต์และงานอัตโนมัติ (`inkcompress-cli --help`)
- หน้าจอภาษาไทยและภาษาอังกฤษ ธีมสว่าง มืด และตามระบบ

## หมายเหตุ

- โปรแกรมยังไม่ได้ลงนามด้วยใบรับรองดิจิทัล ระบบปฏิบัติการอาจแสดงคำเตือนในการเปิดครั้งแรก ดูวิธีเปิดในหัวข้อ “คำถามที่พบบ่อย” ของ [README](https://github.com/INKREALM-CO-LTD/inkcompress#คำถามที่พบบ่อย)
- รุ่นพกพารวม FFmpeg ไว้แล้ว ไม่ต้องติดตั้งเพิ่ม ดูสัญญาอนุญาตที่ [THIRD-PARTY-NOTICES.md](https://github.com/INKREALM-CO-LTD/inkcompress/blob/main/THIRD-PARTY-NOTICES.md)

## ตรวจสอบไฟล์

- **ลายนิ้วมือไฟล์ (SHA-256):** อยู่ในไฟล์ `SHA256SUMS.txt` ด้านล่าง เทียบกับไฟล์ที่ดาวน์โหลด
  - Windows: `certutil -hashfile INKCOMPRESS-portable-win64.zip SHA256`
  - macOS: `shasum -a 256 INKCOMPRESS-macos-arm64.dmg`
- **ใบรับรองที่มาของไฟล์:** ทุกไฟล์ build บนเครื่องของ GitHub จากโค้ดใน repository นี้ ตรวจด้วย
  `gh attestation verify <ไฟล์> -R INKREALM-CO-LTD/inkcompress`
