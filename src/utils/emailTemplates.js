export const generateCfdEmail = (data, settings) => {
  const { 
    nama = 'Pelaku Usaha', 
    kodeId = 'belum tersedia', 
    jenisDagangan = '-', 
    email = '',
    driveLink = '-'
  } = data;

  const { 
    themeColor = '#facc15', 
    customText = '', 
    senderName = 'PANPEL CFD PKL 2026' 
  } = settings;

  // Replace placeholders in customText
  const processedText = customText
    .replace(/{{nama}}/g, nama)
    .replace(/{{kodeId}}/g, kodeId)
    .replace(/{{jenisDagangan}}/g, jenisDagangan)
    .replace(/{{driveLink}}/g, driveLink)
    .replace(/\n/g, '<br/>');

  return `
    <div style="background-color: #f3f4f6; padding: 40px 10px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; overflow: hidden; border-radius: 12px; shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="background-color: ${themeColor}; padding: 30px; text-align: left;">
          <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.025em;">Informasi Dokumen – ${nama}</h2>
        </div>
        
        <!-- Body -->
        <div style="padding: 40px 30px; color: #374151; font-size: 15px; line-height: 1.7;">
          <p style="margin-bottom: 20px;">Halo <strong>${nama}</strong>,</p>
          
          <div style="margin-bottom: 30px;">
            ${processedText || 'Sehubungan dengan Program dari Pemerintah Kabupaten Bogor...'}
          </div>
          
          <!-- Table -->
          <table style="width: 100%; border-collapse: separate; border-spacing: 0; margin: 30px 0; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: bold; width: 35%; color: #4b5563;">Nama Penerima</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb;">${nama}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: bold; color: #4b5563;">KODE-ID</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb; font-family: monospace; font-weight: bold; color: #059669;">${kodeId}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: bold; color: #4b5563;">Jenis Dagangan</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb;">${jenisDagangan}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: bold; color: #4b5563;">Alamat Email</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #e5e7eb;"><a href="mailto:${email}" style="color: #2563eb; text-decoration: none; font-weight: 500;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-right: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: bold; color: #4b5563;">Link Drive</td>
              <td style="padding: 12px 15px;"><a href="${driveLink}" style="color: #2563eb; text-decoration: none; font-weight: 500;">${driveLink}</a></td>
            </tr>
          </table>
          
          <p style="margin-top: 30px; font-size: 13px; color: #6b7280;">Demikian informasi ini kami sampaikan. Apabila ada pertanyaan, silakan balas email ini.</p>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f3f4f6;">
            <p style="margin: 0; font-size: 14px; color: #9ca3af;">Terima kasih,</p>
            <p style="margin: 5px 0 0 0; font-size: 16px; font-weight: 800; color: #111827;">${senderName}</p>
          </div>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
        <p style="margin: 0 0 5px 0;">Email ini dikirim secara otomatis oleh sistem.</p>
        <p style="margin: 0;">Mohon abaikan jika Anda merasa tidak pernah meminta informasi ini.</p>
      </div>
    </div>
  `;
};
