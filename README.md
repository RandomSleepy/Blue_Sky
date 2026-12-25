# Blue Sky

เว็บร้านเยลลี่ Blue Sky: ดูสินค้า ใส่ตะกร้า และสั่งซื้อ โดยบันทึกคำสั่งซื้อลง MongoDB

- เว็บไซต์ (GitHub Pages): https://randomsleepy.github.io/Blue_Sky/
- GitHub Pages แสดงได้เฉพาะหน้าเว็บ การสั่งซื้อต้องรันเซิร์ฟเวอร์ตามขั้นตอนด้านล่าง

## Members

| ชื่อ | รหัสนักศึกษา | หน้าที่ |
|---|---|---|
| ศิรวิชญ์ เสริมศิลปกุล | 6840080340 | Founder & Front-End Developer |
| ชบาแก้ว เปรมใจ | 6840010031 | Product Designer |
| ธรรมธัช บุญน้อย | 6840061523 | Back-End Developer |
| นภัสรพี แอลิ | 6840066762 | Marketing Lead |

## เทคโนโลยี

HTML, CSS, JavaScript, Bootstrap 5, Node.js, Express, Mongoose, Multer, MongoDB

## โครงสร้างโปรเจกต์

```
Blue_Sky/
├─ index.html      พาไปหน้าเว็บใน pubilc/
├─ README.md
└─ pubilc/         หน้าเว็บ รูปภาพ server.js และ package.json
```

## วิธีติดตั้งและรันระบบ

สิ่งที่ต้องมี: Node.js 18 ขึ้นไป, Git และ MongoDB (เช่น MongoDB Atlas)

1. ดาวน์โหลดโปรเจกต์

   ```bash
   git clone https://github.com/randomsleepy/Blue_Sky.git
   cd Blue_Sky/pubilc
   ```

2. ติดตั้งแพ็กเกจ

   ```bash
   npm install
   ```

3. สร้างไฟล์ `.env` ในโฟลเดอร์ `pubilc` (ห้าม commit ขึ้น GitHub)

   ```
   Mongo_Url=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/bluesky
   PORT=3000
   ```

4. รันเซิร์ฟเวอร์

   ```bash
   npm start
   ```

5. เปิด http://localhost:3000

ข้อมูลคำสั่งซื้ออยู่ที่ database `bluesky` collection `Orders`

## REST API

| Method | Endpoint | หน้าที่ |
|---|---|---|
| POST | `/api/orders` | สร้างคำสั่งซื้อใหม่ |

### POST /api/orders

Content-Type: `multipart/form-data`

| Field | ชนิด | รายละเอียด |
|---|---|---|
| `fullname` | string | ชื่อ-นามสกุล |
| `phone` | string | ขึ้นต้นด้วย 0 รวม 9–10 หลัก |
| `email` | string | อีเมล |
| `address` | string | ที่อยู่ |
| `province` | string | จังหวัด |
| `zip` | string | รหัสไปรษณีย์ 5 หลัก |
| `basic` | number | จำนวน Blue Sky Original (0–99) ฿59 |
| `standard` | number | จำนวน Sky Share Box (0–99) ฿159 |
| `premium` | number | จำนวน Sky Gift Set (0–99) ฿359 |
| `payMethod` | string | `promptpay`, `bank` หรือ `card` |
| `slip` | file | รูปภาพหรือ PDF ไม่เกิน 5 MB (ไม่ต้องส่งเมื่อเป็น `card`) |

ต้องมีสินค้าอย่างน้อย 1 ชิ้น เซิร์ฟเวอร์คำนวณยอดรวมเอง (ค่าส่ง ฿40 ฟรีเมื่อค่าสินค้าตั้งแต่ ฿159)

ตัวอย่างเมื่อสำเร็จ (`201`)

```json
{ "orderNo": "BS12345678", "total": 359 }
```

| Status | ความหมาย |
|---|---|
| `400` | ข้อมูลไม่ครบหรือไม่ถูกต้อง หรือไฟล์ใหญ่เกินไป |
| `500` | บันทึกคำสั่งซื้อไม่สำเร็จ |

ตัวอย่างข้อความผิดพลาด: `{ "error": "ยังไม่มีสินค้าในตะกร้า" }`

> หมายเหตุ: การชำระด้วยบัตรเป็นเดโม ไม่มีการตัดเงินจริง
