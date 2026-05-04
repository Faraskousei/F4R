const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Konfigurasi Transporter SMTP
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verifikasi koneksi saat startup
transporter.verify((error, success) => {
  if (error) {
    console.error('KESALAHAN KONFIGURASI SMTP:', error);
  } else {
    console.log('Server siap mengirim email!');
  }
});

// Endpoint untuk mengirim email
app.post('/api/send-email', async (req, res) => {
  const { to, subject, text, html } = req.body;

  const mailOptions = {
    from: `"Sistem Surat Dinas" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email terkirim: ' + info.response);
    res.status(200).json({ success: true, message: 'Email berhasil dikirim' });
  } catch (error) {
    console.error('Gagal mengirim email:', error);
    res.status(500).json({ success: false, message: 'Gagal mengirim email', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server notifikasi berjalan di port ${PORT}`);
});
