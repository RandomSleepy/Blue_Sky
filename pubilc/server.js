require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');

const PRICES = { basic: 59, standard: 159, premium: 359 };
const text = match => ({ type: String, required: true, trim: true, maxlength: 500, ...(match && { match }) });
const qty = { type: Number, default: 0, min: 0, max: 99, validate: Number.isInteger };

const Order = mongoose.model('Order', new mongoose.Schema({
  orderNo: String,
  fullname: text(), phone: text(/^0\d{8,9}$/), email: text(/^\S+@\S+\.\S+$/),
  address: text(), province: text(), zip: text(/^\d{5}$/),
  qtyOriginal: qty,   // Blue Sky Original
  qtyShareBox: qty,   // Sky Share Box
  qtyGiftSet: qty,    // Sky Gift Set
  total: { type: Number, required: true },
  payMethod: { type: String, required: true, enum: ['promptpay', 'bank', 'card'] },
  slip: { data: Buffer, contentType: String, filename: String }
}, { timestamps: true }), 'Orders');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 20 },
  fileFilter: (req, file, cb) => cb(null, /^image\/|^application\/pdf$/.test(file.mimetype))
}).single('slip');

const app = express();

app.post('/api/orders', (req, res) => upload(req, res, async err => {
  const fail = (code, error) => res.status(code).json({ error });
  if (err) return fail(400, 'อัปโหลดไม่สำเร็จ ไฟล์สลิปต้องไม่เกิน 5 MB');
  try {
    const b = req.body || {};
    const n = id => Number(b[id] || 0);
    const sub = Object.keys(PRICES).reduce((s, id) => s + PRICES[id] * n(id), 0);
    const card = b.payMethod === 'card';
    if (!(sub > 0)) return fail(400, 'ยังไม่มีสินค้าในตะกร้า');
    if (!card && !req.file) return fail(400, 'กรุณาอัปโหลดสลิปเป็นรูปภาพหรือ PDF');
    const order = await Order.create({
      orderNo: 'BS' + Date.now().toString().slice(-8),
      fullname: b.fullname, phone: b.phone, email: b.email,
      address: b.address, province: b.province, zip: b.zip,
      qtyOriginal: n('basic'), qtyShareBox: n('standard'), qtyGiftSet: n('premium'),
      total: sub + (sub >= 159 ? 0 : 40),   // คำนวณที่เซิร์ฟเวอร์
      payMethod: b.payMethod,
      slip: card ? undefined : { data: req.file.buffer, contentType: req.file.mimetype, filename: req.file.originalname }
    });
    res.status(201).json({ orderNo: order.orderNo, total: order.total });
  } catch (e) {
    if (e.name === 'ValidationError') return fail(400, 'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    console.error(e);
    fail(500, 'บันทึกคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่');
  }
}));

// เปิดให้เข้าถึงเฉพาะไฟล์หน้าเว็บ (ไม่เปิด server.js, node_modules ฯลฯ)
app.use((req, res, next) =>
  /^\/($|[\w-]+\.(html|png|jpe?g)$|style\.css$|script\.js$)/i.test(req.path) ? next() : res.sendStatus(404));
app.use(express.static(__dirname));

const { Mongo_Url, PORT = 3000 } = process.env;
if (!Mongo_Url) { console.error('ไม่พบ Mongo_Url ในไฟล์ .env'); process.exit(1); }
mongoose.connect(Mongo_Url)
  .then(() => app.listen(PORT, () => console.log(`MongoDB connected: http://localhost:${PORT}`)))
  .catch(e => { console.error('เชื่อมต่อ MongoDB ไม่สำเร็จ:', e.message); process.exit(1); });
