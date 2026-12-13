# AKINA YUUNA · Yuunawa Studio Hub

> *"LET'S MAKE TODAY AN AMAZING ADVENTURE!"*

เว็บหน้ารวมลิงก์โซเชียลมีเดีย พาร์ทเนอร์ และกิจกรรม Discord พร้อม **หน้าหลังบ้านแยกต่างหาก (`admin.html`)** ที่โฮสต์ได้ฟรี 100% บน **GitHub Pages**

---

## ฟีเจอร์หลัก

- **แยกหน้าบ้านกับหลังบ้านชัดเจน**:
  - `index.html` — หน้าเว็บสาธารณะ (Storefront) สะอาดตา โหลดไว
  - `admin.html` — แดชบอร์ดหลังบ้านแบบเต็มหน้าสำหรับจัดการทุกอย่าง
- **เลือกรูปโปรไฟล์และภาพพื้นหลังจาก `assets/` ได้เอง**:
  - มีคลังภาพในหน้าหลังบ้าน กดเลือกตั้งเป็น **โปรไฟล์** หรือ **พื้นหลัง** ได้ในคลิกเดียว
  - รองรับการอัปโหลดรูปใหม่จากเครื่อง (หากเชื่อมต่อ GitHub Token ระบบจะอัปโหลดไฟล์เข้าโฟลเดอร์ `assets/` บน Repo ให้อัตโนมัติ)
- **พื้นหลังเบลอ (Blurred Background)**:
  - แสดงภาพพื้นหลังแบบเบลอนุ่มนวลพร้อมฟิล์มสีทับเพื่อให้อ่านการ์ดได้ง่าย ปรับระดับความเบลอ (`0px–32px`) และความเข้มฟิล์มสีได้จากหน้าหลังบ้าน
- **ซิงค์สีธีมอัตโนมัติจากรูปโปรไฟล์ (Auto Color Sync)**:
  - ระบบดูดสีหลักจากรูปโปรไฟล์ที่เลือกด้วย `<canvas>` แล้วสร้างชุดสีพาสเทลให้ทั้งหน้าเว็บเข้ากันอัตโนมัติ (สามารถสลับมาเลือกสีเองได้ทุกเมื่อ)
- **Discord Activity (`@akinachan.iv`)**:
  - แสดงการ์ดสถานะและกิจกรรม Discord (Online/Idle/DND, เพลง Spotify ที่ฟังอยู่, เกมที่กำลังเล่น หรือ Custom Status) แบบ Real-time ผ่าน **Lanyard API** ฟรี
- **เผยแพร่ขึ้น GitHub โดยตรง**:
  - แก้ไขเสร็จดูตัวอย่างทันที (Draft Mode) แล้วกด **บันทึกและเผยแพร่ขึ้น GitHub** เพื่ออัปเดต `data/site-data.json` บน Repo อัตโนมัติ

---

## โครงสร้างไฟล์

```text
yuunawa-hub/
├── index.html                 # หน้าบ้าน (Storefront สาธารณะ)
├── admin.html                 # หน้าหลังบ้าน (Admin Dashboard แยกต่างหาก)
├── assets/                    # คลังรูปภาพ (โปรไฟล์ & พื้นหลัง)
│   ├── akina-package.jpg
│   ├── avatar-akina-ribbon.svg
│   ├── bg-ribbon-sky.svg
│   └── bg-sakura-mist.svg
├── css/
│   └── styles.css             # สไตล์หลัก + พื้นหลังเบลอ + ตัวแปรสีแบบไดนามิก
├── js/
│   ├── app.js                 # สคริปต์หน้าบ้าน (index.html)
│   ├── admin.js               # สคริปต์หน้าหลังบ้าน (admin.html)
│   ├── color-sync.js          # ดูดสีจากรูปโปรไฟล์และปรับธีมอัตโนมัติ
│   ├── discord.js             # การ์ด Discord Activity (Lanyard API)
│   ├── github-api.js          # อัปโหลดรูปและบันทึก site-data.json ขึ้น GitHub
│   ├── store.js               # จัดการ State / Local Draft ร่วมกัน
│   └── icons.js               # ไอคอน SVG โซเชียลและลายโบว์
├── data/
│   └── site-data.json         # ข้อมูลโปรไฟล์, ธีม, Discord, ลิงก์ และพาร์ทเนอร์
└── README.md
```

---

## วิธีเปิดใช้งาน Discord Activity แบบสด (Live) สำหรับ `akinachan.iv`

Discord ไม่เปิดให้เว็บภายนอกดึงกิจกรรมสดจากชื่อผู้ใช้ตรงๆ แต่สามารถดึงได้ฟรีผ่าน **Lanyard API** ด้วย 2 ขั้นตอน:

1. เข้าร่วมเซิร์ฟเวอร์ Discord ของ Lanyard ครั้งเดียวที่ **[discord.gg/lanyard](https://discord.gg/lanyard)** (เพื่อให้บอท Lanyard มองเห็นสถานะ/เกม/Spotify ของบัญชีคุณ)
2. คัดลอก **Discord User ID** (ตัวเลข 17–20 หลัก):
   - ใน Discord ไปที่ **Settings → Advanced → เปิด Developer Mode**
   - คลิกขวาที่ชื่อโปรไฟล์ `akinachan.iv` → กด **Copy User ID**
3. เปิดหน้า **`admin.html` → แท็บ Discord Activity** → วาง User ID ลงช่องแล้วกดบันทึก (และกดเผยแพร่ขึ้น GitHub)

> *หมายเหตุ: หากยังไม่ได้ใส่ User ID หน้าเว็บจะแสดงการ์ด Discord โปรไฟล์ `@akinachan.iv` พร้อมปุ่มคัดลอกชื่อและข้อความสถานะสำรองให้อย่างสวยงามครับ*

---

## วิธีนำขึ้น GitHub Pages (ฟรี 100%)

1. สร้าง Repository ใหม่บน GitHub (ตั้งเป็น **Public**) แล้วอัปโหลดไฟล์ทั้งหมดขึ้น Branch `main`
2. ไปที่ **Settings → Pages**
3. เลือก Source เป็น **Deploy from a branch** → Branch `main` / `/ (root)` → กด **Save**
4. รอ 1–2 นาที เว็บจะเปิดได้ที่:
   - หน้าบ้าน: `https://<username>.github.io/<repo>/`
   - หน้าหลังบ้าน: `https://<username>.github.io/<repo>/admin.html`

---

## วิธีตั้งค่า GitHub Token เพื่อบันทึกจากหน้าหลังบ้าน

1. ไปที่ GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. เลือก **Only select repositories** → เลือกเฉพาะ Repo ของเว็บนี้
3. เปิดสิทธิ์ **Repository permissions → Contents: Read and write** *(ไม่ต้องเปิดสิทธิ์อื่น)*
4. นำ Token (`github_pat_...`) ไปใส่ในหน้า **`admin.html` → แท็บ เชื่อมต่อ GitHub & บันทึก**

> Token จะเก็บเฉพาะใน `sessionStorage` ของเบราว์เซอร์คุณ (ไม่ถูกบันทึกลงโค้ดหรือ Repo)
