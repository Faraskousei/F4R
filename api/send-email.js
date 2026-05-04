import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { to, subject, text, html } = req.body;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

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
    return res.status(200).json({ success: true, message: 'Email berhasil dikirim' });
  } catch (error) {
    console.error('Gagal mengirim email:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengirim email', error: error.message });
  }
}
