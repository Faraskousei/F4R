import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import masterData from './masterData.json';



// DARI mapper.ts
export function mapAliasToEmployee(nameInput) {
  const cleanName = nameInput.trim().toUpperCase();
  const employee = masterData.find(emp =>
    emp.alias.map(a => a.toUpperCase()).includes(cleanName) ||
    emp.nama.toUpperCase() === cleanName
  );

  if (!employee) {
    throw new Error(`Pegawai dengan nama/alias "${nameInput}" tidak ditemukan di master data.`);
  }

  return employee;
}

export function mapAliasesToEmployees(names) {
  const uniqueNames = Array.from(new Set(names.map(n => n.trim().toUpperCase())));
  if (uniqueNames.length !== names.length) {
    throw new Error('Terdapat duplikasi nama pegawai dalam satu baris.');
  }

  return names.map(mapAliasToEmployee);
}

export function getGroupedPersonnelOptions(userSeksi) {
  const kppi = [];
  const sarpras = [];
  const lainnya = [];

  masterData.forEach(emp => {
    const opt = {
      value: emp.alias[0],
      label: `${emp.nama} (${emp.alias.join(', ')})`,
    };
    
    const jabatan = emp.jabatan.toLowerCase();
    if (jabatan.includes('kerjasama') || jabatan.includes('pengawasan') || jabatan.includes('promosi investasi')) {
      kppi.push(opt);
    } else if (jabatan.includes('sarana prasarana')) {
      sarpras.push(opt);
    } else {
      lainnya.push(opt);
    }
  });

  const groups = [
    { id: 'kppi', label: 'TIM KPPI', options: kppi },
    { id: 'sarpras-industri', label: 'TIM SARPRAS', options: sarpras },
    { id: 'lainnya', label: 'PEGAWAI LAINNYA', options: lainnya }
  ];

  // Sort based on user's section
  const sortedGroups = [...groups].sort((a, b) => {
    if (userSeksi === a.id) return -1;
    if (userSeksi === b.id) return 1;
    return 0;
  });

  return sortedGroups;
}

// DARI docx.ts
export const terbilang = (angka) => {
  const bilangan = [
    '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
  ];

  if (angka < 12) {
    return bilangan[angka];
  } else if (angka < 20) {
    return terbilang(angka - 10) + ' Belas';
  } else if (angka < 100) {
    return terbilang(Math.floor(angka / 10)) + ' Puluh ' + terbilang(angka % 10);
  } else if (angka < 200) {
    return 'Seratus ' + terbilang(angka - 100);
  } else if (angka < 1000) {
    return terbilang(Math.floor(angka / 100)) + ' Ratus ' + terbilang(angka % 100);
  } else if (angka < 2000) {
    return 'Seribu ' + terbilang(angka - 1000);
  } else if (angka < 1000000) {
    return terbilang(Math.floor(angka / 1000)) + ' Ribu ' + terbilang(angka % 1000);
  } else if (angka < 1000000000) {
    return terbilang(Math.floor(angka / 1000000)) + ' Juta ' + terbilang(angka % 1000000);
  } else {
    return 'Angka terlalu besar';
  }
};

export const replaceAcrossTags = (xml, searchStr, replaceStr, limit = 0) => {
  if (!xml || !searchStr) return xml;

  const safeReplaceStr = (replaceStr || '').toString().replace(/\$/g, '$$$$');

  // Create regex that allows XML tags between characters and handles spaces flexibly
  let regexStr = searchStr.split('').map(c => {
    if ('.*+?^${}()|[]\\'.includes(c)) return '\\' + c;
    if (c === ' ') return '\\s*';
    return c;
  }).join('(?:<[^>]*>)*');

  try {
    let re = new RegExp(regexStr, 'g');
    if (limit > 0) {
      let count = 0;
      return xml.replace(re, (match) => {
        if (count < limit) {
          count++;
          return safeReplaceStr;
        }
        return match;
      });
    }
    return xml.replace(re, safeReplaceStr);
  } catch (e) {
    return xml.split(searchStr).join(safeReplaceStr);
  }
};

export const toTitleCase = (str) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// Helper to get processed XML body for a single record
function getProcessedXmlBody(templateXml, templateName, data) {
  let xml = templateXml;
  const p = data;
  const anggota = p.anggota || [];
  const nama1 = anggota[0]?.nama || '';
  const nama2 = anggota[1]?.nama || '';
  const nama3 = anggota[2]?.nama || '';
  const nip1 = (anggota[0]?.nip && anggota[0].nip !== '-') ? anggota[0].nip : '';
  const nip2 = (anggota[1]?.nip && anggota[1].nip !== '-') ? anggota[1].nip : '';
  const nip3 = (anggota[2]?.nip && anggota[2].nip !== '-') ? anggota[2].nip : '';
  
  const getCleanGolongan = (emp) => {
    if (!emp || !emp.golongan || emp.golongan === '-') return '';
    return emp.golongan;
  };

  const pangkat1 = getCleanGolongan(anggota[0]);
  const pangkat2 = getCleanGolongan(anggota[1]);
  const pangkat3 = getCleanGolongan(anggota[2]);
  const jabatan1 = anggota[0]?.jabatan || '';
  const jabatan2 = anggota[1]?.jabatan || '';
  const jabatan3 = anggota[2]?.jabatan || '';

  const nominal = 170000;
  const totalNominal = nominal * anggota.length;
  const nominalStr = nominal.toLocaleString('id-ID');
  const totalNominalStr = totalNominal.toLocaleString('id-ID');
  const terbilangStr = terbilang(nominal) + ' Rupiah';
  const terbilangTotal = terbilang(totalNominal);
  const dateStrRaw = p.tanggal || p.tanggal_surat || '';
  const dateStrKegiatanRaw = p.tanggal_kegiatan || p.waktu_pelaksanaan || dateStrRaw;
  const tujuanStrRaw = p.tujuan || p.tujuan_perjalanan || '';
  
  const dateStr = toTitleCase(dateStrRaw);
  const dateStrKegiatan = toTitleCase(dateStrKegiatanRaw);
  const tujuanStr = toTitleCase(tujuanStrRaw);

  if (templateName === 'dop') {
    xml = replaceAcrossTags(xml, 'Kec. Pamijahan', `Kec. ${tujuanStr}`);
    xml = replaceAcrossTags(xml, '04 Februari 2026, 1 (Satu) hari', `${dateStr}, 1 (Satu) hari`);
    xml = replaceAcrossTags(xml, 'Cibinong, 04 Februari 2026', `Cibinong, ${dateStr}`);
    xml = replaceAcrossTags(xml, 'Heri Hepriadi, S.Kom., MM', '{{NAMA1_TEMP}}');
    xml = replaceAcrossTags(xml, 'Alvi Nurfuadi', '{{NAMA2_TEMP}}');
    xml = replaceAcrossTags(xml, 'Siti Mufarihah, S.Kom', '{{NAMA3_TEMP}}');
    xml = replaceAcrossTags(xml, '{{NAMA1_TEMP}}', nama1);
    xml = replaceAcrossTags(xml, '{{NAMA2_TEMP}}', nama2);
    xml = replaceAcrossTags(xml, '{{NAMA3_TEMP}}', nama3);
    xml = replaceAcrossTags(xml, '510.000', totalNominalStr);
    xml = replaceAcrossTags(xml, '# Lima Ratus Sepuluh Ribu Rupiah #', `# ${terbilangTotal} Rupiah #`);
    xml = replaceAcrossTags(xml, '170.000', nominalStr);
    if (p.nomor_sppd) {
      xml = replaceAcrossTags(xml, '500.9.1/ 765 - Perindustrian', `500.9.1/ ${p.nomor_sppd} - Perindustrian`);
    }
  } else if (templateName === 'kwitansi') {
    xml = replaceAcrossTags(xml, 'Seratus Tujuh Puluh Ribu Rupiah', terbilangStr);
    xml = replaceAcrossTags(xml, '170.000', nominalStr);
    xml = replaceAcrossTags(xml, 'Perjalanan Dinas ke Kecamatan Babakan Madang', p.untuk_pembayaran || `Perjalanan Dinas ke Kecamatan ${tujuanStr}`);
    xml = replaceAcrossTags(xml, '1 org x 1 HOK x 170.000', p.rincian || `1 org x 1 HOK x ${nominalStr}`);
    xml = replaceAcrossTags(xml, 'Oemmy Ramadhany, ST', '{{NAMA1_TEMP}}');
    xml = replaceAcrossTags(xml, 'Ricky Samuel. ST', '{{NAMA2_TEMP}}');
    xml = replaceAcrossTags(xml, 'Alvi Nurfuadi', '{{NAMA3_TEMP}}');
    xml = replaceAcrossTags(xml, '198705172020122005', '{{NIP1_TEMP}}');
    xml = replaceAcrossTags(xml, '199704162025041002', '{{NIP2_TEMP}}');
    xml = replaceAcrossTags(xml, '199604222025212006', '{{NIP3_TEMP}}');
    xml = replaceAcrossTags(xml, '{{NAMA1_TEMP}}', nama1);
    xml = replaceAcrossTags(xml, '{{NAMA2_TEMP}}', nama2);
    xml = replaceAcrossTags(xml, '{{NAMA3_TEMP}}', nama3);
    xml = replaceAcrossTags(xml, '{{NIP1_TEMP}}', nip1);
    xml = replaceAcrossTags(xml, '{{NIP2_TEMP}}', nip2);
    xml = replaceAcrossTags(xml, '{{NIP3_TEMP}}', nip3);
    xml = replaceAcrossTags(xml, '09 Februari 2026', dateStr);
    xml = replaceAcrossTags(xml, 'Cibinong, 09 Februari 2026', `Cibinong, ${dateStr}`);
  } else if (templateName === 'surat-tugas') {
    let cleanNomor = p.nomor_surat || '';
    if (cleanNomor.startsWith('500.9.1/')) {
      cleanNomor = cleanNomor.replace('500.9.1/', '');
    }

    // 1. Nomor Surat
    xml = replaceAcrossTags(xml, 'No : 500.9.1/    - Perindustrian', `No : 500.9.1/${cleanNomor} - Perindustrian`);
    xml = replaceAcrossTags(xml, 'No : 500.9.1/   - Perindustrian', `No : 500.9.1/${cleanNomor} - Perindustrian`);
    xml = replaceAcrossTags(xml, 'No : 500.9.1/  - Perindustrian', `No : 500.9.1/${cleanNomor} - Perindustrian`);
    xml = replaceAcrossTags(xml, '500.9.1/1936', `500.9.1/${cleanNomor}`);
    xml = replaceAcrossTags(xml, '500.9.1/1234', `500.9.1/${cleanNomor}`);

    // 2. MARK POSITIONS SEQUENTIALLY
    xml = replaceAcrossTags(xml, 'Erny Indrayanti, S.ST, MM', '{{N1}}', 1);
    xml = replaceAcrossTags(xml, 'Erny Indrayanti, S.ST, ', '{{N1}}', 1);
    xml = replaceAcrossTags(xml, '197611022006042006', '{{NIP1}}', 1);
    xml = replaceAcrossTags(xml, 'Pembina, IV/a', '{{G1}}', 1);
    xml = replaceAcrossTags(xml, 'Alvi Nurfuadi', '{{N2}}', 1);
    xml = replaceAcrossTags(xml, '199604222025212006', '{{NIP2}}', 1);
    xml = replaceAcrossTags(xml, 'V ( Lima )', '{{G2}}', 1);
    xml = replaceAcrossTags(xml, 'Muhammad Faras Azzikri', '{{N3}}', 1);
    xml = replaceAcrossTags(xml, '200205202025211016', '{{NIP3}}', 1);
    xml = replaceAcrossTags(xml, 'PPPK Paruh Waktu', '{{G3}}', 1);

    // 3. INJECT DATA
    xml = replaceAcrossTags(xml, '{{N1}}', nama1);
    xml = replaceAcrossTags(xml, '{{N2}}', nama2);
    xml = replaceAcrossTags(xml, '{{N3}}', nama3);
    xml = replaceAcrossTags(xml, '{{NIP1}}', (nip1 && nip1 !== '-') ? nip1 : '-');
    xml = replaceAcrossTags(xml, '{{NIP2}}', (nip2 && nip2 !== '-') ? nip2 : '-');
    xml = replaceAcrossTags(xml, '{{NIP3}}', (nip3 && nip3 !== '-') ? nip3 : '-');
    xml = replaceAcrossTags(xml, '{{G1}}', pangkat1);
    xml = replaceAcrossTags(xml, '{{G2}}', pangkat2);
    xml = replaceAcrossTags(xml, '{{G3}}', pangkat3);
    
    let finalJabatan1 = jabatan1;
    if (nama1.toUpperCase().includes('HERI')) {
      finalJabatan1 = 'Ketua Tim Sarana Prasarana dan Pemberdayaan Industri';
    }
    
    xml = replaceAcrossTags(xml, 'Ketua Tim Sarana Prasarana dan Pemberdayaan Industri', finalJabatan1);
    xml = replaceAcrossTags(xml, 'Anggota Tim Sarana Prasarana dan Pemberdayaan Industri', jabatan2, 1);
    xml = replaceAcrossTags(xml, 'Anggota Tim Sarana Prasarana dan Pemberdayaan Industri', jabatan3, 1);

    xml = replaceAcrossTags(xml, 'Koordinasi Terkait Pelaksanaan Kegiatan Bimtek Penerapan Industri Hijau', p.dalam_rangka || '');
    xml = replaceAcrossTags(xml, 'Koordinasi, Sinkronisasi dan Pelaksanaan Pembangunan Sarana dan Prasarana Industri', p.sub_kegiatan || '');
    xml = replaceAcrossTags(xml, 'Selasa, Tanggal 28 April 2026', `${p.hari_pelaksanaan || ''}, Tanggal ${dateStrKegiatan}`);
    xml = replaceAcrossTags(xml, 'Senin, Tanggal 23 April 2026', `${p.hari_pelaksanaan || ''}, Tanggal ${dateStrKegiatan}`);
    xml = replaceAcrossTags(xml, 'Kecamatan Babakan Madang', `Kecamatan ${tujuanStr}`);
    xml = replaceAcrossTags(xml, 'Kecamatan Sukamakmur', `Kecamatan ${tujuanStr}`);
    xml = replaceAcrossTags(xml, 'Kecamatan Sukajaya', `Kecamatan ${tujuanStr}`);
    xml = replaceAcrossTags(xml, 'Cibinong, 28 April 2026', `Cibinong, ${dateStr}`);
    xml = replaceAcrossTags(xml, 'CIBINONG, 28 April 2026', `CIBINONG, ${dateStr}`);
  }

  // Extract only the body content
  const bodyMatch = xml.match(/<w:body>(.*?)<\/w:body>/s);
  return bodyMatch ? bodyMatch[1] : '';
}

// DARI docx.ts - Browser Compatible
export async function generateDocxLegacy(fileContent, templateName, data) {
  const zip = new PizZip(fileContent);

  if (templateName === 'dop' || templateName === 'kwitansi' || templateName === 'surat-tugas') {
    const documentFile = zip.file('word/document.xml');
    if (!documentFile) throw new Error('Could not find word/document.xml in template');
    const originalXml = documentFile.asText();
    
    const bodyContent = getProcessedXmlBody(originalXml, templateName, data);
    const finalXml = originalXml.replace(/<w:body>(.*?)<\/w:body>/s, `<w:body>${bodyContent}</w:body>`);

    zip.file('word/document.xml', finalXml);
    return zip.generate({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
  }

  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
  doc.render(data);
  return doc.getZip().generate({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
}

// NEW: Bulk generation that merges multiple records into one file
export async function generateBulkDocxLegacy(fileContent, templateName, records) {
  const zip = new PizZip(fileContent);
  const documentFile = zip.file('word/document.xml');
  if (!documentFile) throw new Error('Could not find word/document.xml in template');
  const originalXml = documentFile.asText();

  // Page break XML
  const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';

  const mergedBodies = records.map(record => 
    getProcessedXmlBody(originalXml, templateName, record)
  ).join(pageBreak);

  const finalXml = originalXml.replace(/<w:body>(.*?)<\/w:body>/s, `<w:body>${mergedBodies}</w:body>`);

  zip.file('word/document.xml', finalXml);
  return zip.generate({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
}

// ===== XLSX DOP Generation for KPPI (Robust XML Surgery) =====
export async function generateXlsxDOP(fileContent, data) {
  const zip = new PizZip(fileContent);

  // 1. Ambil konten asli Sheet 1 (sebagai template) dan relasinya
  const sheet1File = zip.file('xl/worksheets/sheet1.xml');
  const sheet1RelsFile = zip.file('xl/worksheets/_rels/sheet1.xml.rels');
  
  if (!sheet1File) throw new Error('Sheet template tidak ditemukan.');
  const originalSheetXml = sheet1File.asText();
  const originalRelsXml = sheet1RelsFile ? sheet1RelsFile.asText() : null;

  const anggota = data.anggota || [];
  const tujuan = toTitleCase(data.tujuan || '');
  const tanggal = data.tanggal || '';
  const maksud = data.maksud_perjalanan || 'Dalam rangka Koordinasi dan Persiapan Peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis';
  const sub = data.sub_kegiatan || 'Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)';

  const nominal = 170000;
  const totalNominal = nominal * anggota.length;
  const terbilangTotal = terbilang(totalNominal);

  // Helper untuk mengisi data ke XML sheet menggunakan inline strings
  const fillSheet = (xml) => {
    let processed = xml;
    
    const replaceCell = (cellRef, text) => {
      // Cari cell tipe shared string (t="s")
      const regex = new RegExp(`(<c[^>]*r="${cellRef}"[^>]*t=")s("[^>]*><v>\\d+<\\/v><\\/c>)`, 'g');
      if (regex.test(processed)) {
        processed = processed.replace(regex, (match, p1, p2) => {
          return `${p1}inlineStr${p2.replace(/<v>\d+<\/v>/, `<is><t>${text}</t></is>`)}`;
        });
      } else {
        // Jika bukan shared string, coba cari cell biasa dan masukkan inlineStr
        const regexLiteral = new RegExp(`(<c[^>]*r="${cellRef}"[^>]*>)(<v>.*?<\\/v>)?(<\\/c>)`, 'g');
        processed = processed.replace(regexLiteral, (match, p1, p2, p3) => {
           return `${p1.replace('><', ' t="inlineStr"><')}<is><t>${text}</t></is>${p3}`;
        });
      }
    };

    // Injection Points for DOP-KPPI (Berdasarkan analisis file asli)
    replaceCell('K3', tujuan);
    replaceCell('J4', ''); // Kosongkan angka tanggal lama (misal "3")
    replaceCell('K4', tanggal); // Isi dengan tanggal baru lengkap (misal "20 Maret 2026")
    replaceCell('D5', sub);
    replaceCell('D6', maksud);
    replaceCell('B13', anggota[0]?.nama || '');
    replaceCell('B18', anggota[1]?.nama || '');
    replaceCell('B23', anggota[2]?.nama || '');
    replaceCell('B29', `  // ${terbilangTotal} Rupiah //`);
    
    return processed;
  };

  // 2. Proses data ke XML
  const processedXml = fillSheet(originalSheetXml);
  zip.file('xl/worksheets/sheet1.xml', processedXml);
  
  // Hapus sheet lain agar tidak membingungkan
  zip.remove('xl/worksheets/sheet2.xml');
  zip.remove('xl/worksheets/sheet3.xml');
  if (zip.file('xl/worksheets/_rels/sheet2.xml.rels')) zip.remove('xl/worksheets/_rels/sheet2.xml.rels');
  if (zip.file('xl/worksheets/_rels/sheet3.xml.rels')) zip.remove('xl/worksheets/_rels/sheet3.xml.rels');

  // 3. Update xl/workbook.xml
  let workbookXml = zip.file('xl/workbook.xml').asText();
  const safeName = tujuan.substring(0, 30).replace(/[\\/?*[\]]/g, '') || 'DOP';
  workbookXml = workbookXml.replace(/<sheets>.*?<\/sheets>/, `<sheets><sheet name="${safeName}" sheetId="1" r:id="rIdSheet1"/></sheets>`);
  zip.file('xl/workbook.xml', workbookXml);

  // 4. Update xl/_rels/workbook.xml.rels
  let wRelsXml = zip.file('xl/_rels/workbook.xml.rels').asText();
  const relsLines = wRelsXml.split('<Relationship ');
  let baseWRels = relsLines[0];
  for (let i = 1; i < relsLines.length; i++) {
    if (!relsLines[i].includes('worksheets/sheet')) {
      baseWRels += '<Relationship ' + relsLines[i];
    }
  }
  let finalWRels = baseWRels.replace('</Relationships>', '');
  finalWRels += `<Relationship Id="rIdSheet1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>`;
  finalWRels += '</Relationships>';
  zip.file('xl/_rels/workbook.xml.rels', finalWRels);

  // 5. Update [Content_Types].xml
  let ctXml = zip.file('[Content_Types].xml').asText();
  const ctLines = ctXml.split('<Override ');
  let baseCt = ctLines[0];
  for (let i = 1; i < ctLines.length; i++) {
    if (!ctLines[i].includes('worksheets/sheet')) {
      baseCt += '<Override ' + ctLines[i];
    }
  }
  let finalCt = baseCt.replace('</Types>', '');
  finalCt += `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`;
  finalCt += '</Types>';
  zip.file('[Content_Types].xml', finalCt);

  return zip.generate({ 
    type: 'blob', 
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
    compression: 'DEFLATE' 
  });
}

// ===== XLSX Kwitansi Generation for KPPI (Robust XML Cloning) =====
export async function generateXlsxKwitansi(fileContent, data) {
  const zip = new PizZip(fileContent);

  // 1. Ambil konten asli Sheet 1 dan relasinya (untuk menjaga KOP/Logo)
  const sheet1File = zip.file('xl/worksheets/sheet1.xml');
  const sheet1RelsFile = zip.file('xl/worksheets/_rels/sheet1.xml.rels');
  
  if (!sheet1File) throw new Error('Sheet template tidak ditemukan.');
  const originalSheetXml = sheet1File.asText();
  const originalRelsXml = sheet1RelsFile ? sheet1RelsFile.asText() : null;

  const anggota = data.anggota || [];
  if (anggota.length === 0) throw new Error('Daftar penerima kosong.');

  const tujuan = toTitleCase(data.tujuan || '');
  const tanggal = data.tanggal || '';
  const dalamRangka = data.dalam_rangka || 'Koordinasi dan Persiapan peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis pada Sub Kegiatan Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)';
  
  const nominal = 170000;
  const nominalStr = nominal.toLocaleString('id-ID');
  const terbilangStr = terbilang(nominal) + ' Rupiah';

  const desc = `Perjalanan Dinas ke Kecamatan ${tujuan}, Kabupaten Bogor Dalam Rangka ${dalamRangka}`;

  const dateLine1 = `Tanggal ${tanggal}, Uang Harian (1 Orang x 1 Hk x Rp. 170.000) `;
  const dateLine2 = `Cibinong, ${tanggal}`;
  const amountStr = `Jumlah Rp.  // ${nominalStr},- //`;

  // Helper untuk mengisi data ke XML sheet menggunakan inline strings (menjaga format)
  const fillSheet = (xml, emp) => {
    const nama = emp.nama || '';
    const nip = (emp.nip && emp.nip !== '-') ? emp.nip : '';
    
    let processed = xml;
    const replaceCell = (cellRef, text) => {
      // Regex untuk mencari cell dengan ref tertentu dan tipe shared string (t="s")
      const regex = new RegExp(`(<c[^>]*r="${cellRef}"[^>]*t=")s("[^>]*><v>\\d+<\\/v><\\/c>)`, 'g');
      processed = processed.replace(regex, (match, p1, p2) => {
        // Ganti tipe menjadi inlineStr dan masukkan teks baru
        return `${p1}inlineStr${p2.replace(/<v>\d+<\/v>/, `<is><t>${text}</t></is>`)}`;
      });
    };

    replaceCell('D7', terbilangStr);
    replaceCell('D9', desc);
    replaceCell('D12', dateLine1);
    replaceCell('D15', amountStr);
    replaceCell('H20', dateLine2);
    replaceCell('H26', nama);
    replaceCell('H27', nip ? `NIP. ${nip}` : '-');
    return processed;
  };

  // 2. Buat file sheet baru (cloning sempurna dari sheet 1)
  for (let i = 0; i < anggota.length; i++) {
    const sheetId = i + 1;
    const sheetPath = `xl/worksheets/sheet${sheetId}.xml`;
    const relsPath = `xl/worksheets/_rels/sheet${sheetId}.xml.rels`;
    
    const processedXml = fillSheet(originalSheetXml, anggota[i]);
    zip.file(sheetPath, processedXml);
    
    // Copy rels (ini yang menjaga Logo/Kop tetap ada di setiap sheet)
    if (originalRelsXml) {
      zip.file(relsPath, originalRelsXml);
    }
  }

  // 3. Update xl/workbook.xml (Daftar sheet)
  let workbookXml = zip.file('xl/workbook.xml').asText();
  let newSheetsXml = '<sheets>';
  for (let i = 0; i < anggota.length; i++) {
    const safeName = anggota[i].nama.substring(0, 30).replace(/[\\/?*[\]]/g, '');
    newSheetsXml += `<sheet name="${safeName}" sheetId="${i + 1}" r:id="rIdSheet${i + 1}"/>`;
  }
  newSheetsXml += '</sheets>';
  workbookXml = workbookXml.replace(/<sheets>.*?<\/sheets>/, newSheetsXml);
  zip.file('xl/workbook.xml', workbookXml);

  // 4. Update xl/_rels/workbook.xml.rels (Relasi file sheet)
  let wRelsXml = zip.file('xl/_rels/workbook.xml.rels').asText();
  // Hapus relasi worksheet lama agar bersih
  const wRelsLines = wRelsXml.split('<Relationship ');
  let baseWRels = wRelsLines[0];
  for (let i = 1; i < wRelsLines.length; i++) {
    if (!wRelsLines[i].includes('worksheets/sheet')) {
      baseWRels += '<Relationship ' + wRelsLines[i];
    }
  }
  let finalWRels = baseWRels.replace('</Relationships>', '');
  for (let i = 0; i < anggota.length; i++) {
    finalWRels += `<Relationship Id="rIdSheet${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`;
  }
  finalWRels += '</Relationships>';
  zip.file('xl/_rels/workbook.xml.rels', finalWRels);

  // 5. Update [Content_Types].xml
  let ctXml = zip.file('[Content_Types].xml').asText();
  const ctLines = ctXml.split('<Override ');
  let baseCt = ctLines[0];
  for (let i = 1; i < ctLines.length; i++) {
    if (!ctLines[i].includes('worksheets/sheet')) {
      baseCt += '<Override ' + ctLines[i];
    }
  }
  let finalCt = baseCt.replace('</Types>', '');
  for (let i = 0; i < anggota.length; i++) {
    finalCt += `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`;
  }
  finalCt += '</Types>';
  zip.file('[Content_Types].xml', finalCt);

  console.log(`[LOG] Sukses generate ${anggota.length} sheet dengan KOP utuh.`);

  return zip.generate({ 
    type: 'blob', 
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
    compression: 'DEFLATE' 
  });
}

