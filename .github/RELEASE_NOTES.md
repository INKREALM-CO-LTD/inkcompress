## กดดาวน์โหลดตามเครื่องของคุณ

<p>
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-portable-win64.zip"><img alt="ดาวน์โหลดสำหรับ Windows" src="https://img.shields.io/badge/Windows-Download-EA580C?style=for-the-badge&logo=windows&logoColor=white&labelColor=1F2937" height="48" /></a>
&nbsp;
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-arm64.dmg"><img alt="ดาวน์โหลดสำหรับ Mac ชิป Apple" src="https://img.shields.io/badge/macOS%20(Apple%20Silicon)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="48" /></a>
&nbsp;
<a href="https://github.com/INKREALM-CO-LTD/inkcompress/releases/latest/download/INKCOMPRESS-macos-x64.dmg"><img alt="ดาวน์โหลดสำหรับ Mac Intel" src="https://img.shields.io/badge/macOS%20(Intel)-Download-EA580C?style=for-the-badge&logo=apple&logoColor=white&labelColor=1F2937" height="48" /></a>
</p>

ใช้ Mac แต่ไม่แน่ใจรุ่น: กดโลโก้ Apple มุมซ้ายบน แล้วเลือก About This Mac ถ้าเขียนว่า Apple M1–M4 ให้โหลดปุ่ม **macOS (Apple Silicon)** ถ้าเขียนว่า Intel ให้โหลดปุ่ม **macOS (Intel)**

## เริ่มใช้ 3 ขั้น

1. **Windows** แตกไฟล์ zip แล้วเปิด `INKCOMPRESS.exe` (ไม่ต้องติดตั้ง)
   **Mac** เปิดไฟล์ dmg แล้วลาก INKCOMPRESS ไปไว้ใน Applications
2. ลากไฟล์เสียงหรือทั้งโฟลเดอร์มาวางในโปรแกรม
3. กดปุ่ม **“ย่อ”** ไฟล์ใหม่อยู่ในโฟลเดอร์ **“ย่อแล้ว”** ข้างไฟล์เดิม อัปขึ้น INKREALM ได้ทันที

<details>
<summary><b>เปิดครั้งแรกแล้วมีคำเตือน</b></summary>

- **Windows** ขึ้น “Windows protected your PC” ให้กด **More info** แล้วกด **Run anyway**
- **Mac** แจ้งว่าเปิดไม่ได้ ให้คลิกขวาที่ INKCOMPRESS เลือก **Open** แล้วกด **Open** อีกครั้ง

ทำเฉพาะครั้งแรก คำเตือนนี้ขึ้นเพราะโปรแกรมยังไม่ได้ลงนามด้วยใบรับรองดิจิทัล ซอร์สโค้ดทั้งหมดเปิดเผยใน repository นี้
</details>

<details>
<summary><b>มีอะไรในรุ่นนี้</b></summary>

- ตรวจและแปลงไฟล์เสียงให้ตรงข้อกำหนดของ INKREALM: M4A AAC-LC ไม่เกิน 64 kbps ไม่เกิน 32 kHz โมโน และ Fast Start
- ลากวางได้หลายไฟล์และหลายโฟลเดอร์ รวมโฟลเดอร์ย่อย แปลงพร้อมกันหลายไฟล์ และตรวจผลทุกไฟล์
- ไม่แก้ไขไฟล์ต้นฉบับ และไม่ส่งไฟล์ออกจากเครื่อง
- โปรแกรมแบบคำสั่ง `inkcompress-cli` สำหรับสคริปต์และงานอัตโนมัติ (`inkcompress-cli --help`)
- หน้าจอภาษาไทยและภาษาอังกฤษ ธีมสว่าง มืด และตามระบบ
- รุ่น Windows รวม FFmpeg ไว้แล้ว ดูสัญญาอนุญาตที่ [THIRD-PARTY-NOTICES.md](https://github.com/INKREALM-CO-LTD/inkcompress/blob/main/THIRD-PARTY-NOTICES.md)
</details>

<details>
<summary><b>ตรวจสอบไฟล์ (สำหรับผู้ที่ต้องการ)</b></summary>

- ลายนิ้วมือไฟล์ SHA-256 อยู่ใน `SHA256SUMS.txt` ด้านล่าง
  Windows: `certutil -hashfile INKCOMPRESS-portable-win64.zip SHA256`
  Mac: `shasum -a 256 INKCOMPRESS-macos-arm64.dmg`
- ทุกไฟล์สร้างบนเครื่องของ GitHub จากโค้ดใน repository นี้ ตรวจที่มาได้ด้วย
  `gh attestation verify <ไฟล์> -R INKREALM-CO-LTD/inkcompress`
</details>
