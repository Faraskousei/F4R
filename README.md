# Sistem Penomoran Surat & Generator Dokumen

Aplikasi berbasis React + Vite untuk otomatisasi penomoran surat dinas dan generator dokumen (Kwitansi, DOP, Surat Tugas).

## Fitur Utama
- **Penomoran Otomatis**: Manajemen nomor surat per seksi (Sarpras, KPPI, PSDI).
- **Generator Dokumen**: Output otomatis ke .docx (Word) dan .xlsx (Excel) untuk seksi KPPI.
- **Bulk Generator**: Memproses data rekap secara massal.
- **Notifikasi Email**: Pengiriman notifikasi penomoran melalui SMTP.

## Struktur Proyek
- `/src`: Kode sumber aplikasi React.
- `/public`: Template dokumen (.docx, .xlsx) dan aset statis.
- `/api`: Vercel Serverless Functions (untuk pengiriman email).
- `/server`: Server Node.js lokal (opsional, untuk penggunaan offline).

## Cara Menjalankan Lokal
1. Install dependensi: `npm install`
2. Jalankan aplikasi: `npm run dev`
3. (Opsional) Jalankan server email lokal: `npm run server`

## Deploy ke Vercel
Proyek ini sudah dikonfigurasi untuk Vercel. 
1. Hubungkan repository ke Vercel.
2. Tambahkan **Environment Variables** di dashboard Vercel:
   - `EMAIL_USER`: Email pengirim (Gmail).
   - `EMAIL_PASS`: App Password Gmail.
3. Deploy!

## Catatan
- Gunakan `PizZip` untuk manipulasi template Excel guna menjaga format KOP/Logo.
- Pastikan template di folder `public/` tetap tersedia untuk proses generator.
