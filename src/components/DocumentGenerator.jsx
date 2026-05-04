import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { saveAs } from 'file-saver';
import mammoth from 'mammoth';
import { FileText, FileArchive, UploadCloud, Eye, Settings2, Info, CheckCircle2, AlertCircle, ClipboardList, Users } from 'lucide-react';
import { cn } from '../utils/cn';
import { mapAliasesToEmployees, generateDocxLegacy, generateXlsxKwitansi, generateXlsxDOP, toTitleCase } from '../utils/docGenLegacy';

import useSuratStore from '../store/suratStore';
import { FormCard, FormSection, FieldWrapper, Input, Textarea, Button } from './FormComponents';
import toast from 'react-hot-toast';

export default function DocumentGenerator() {
  const { addLog, user } = useSuratStore();
  const [inputText, setInputText] = useState('');
  const [parsedData, setParsedData] = useState([]);
  const [errorText, setErrorText] = useState(null);
  
  // ST Settings
  const [stKegiatan, setStKegiatan] = useState('');
  const [stSubKegiatan, setStSubKegiatan] = useState('');

  // Set default values based on user section
  useEffect(() => {
    if (user?.seksi === 'kppi') {
      setStKegiatan('Koordinasi dan Persiapan Peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis');
      setStSubKegiatan('Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)');
    } else {
      setStKegiatan('Koordinasi Terkait Pelaksanaan Kegiatan Bimtek Penerapan Industri Hijau');
      setStSubKegiatan('Koordinasi, Sinkronisasi dan Pelaksanaan Pembangunan Sarana dan Prasarana Industri');
    }
  }, [user]);

  const [isGeneratingKwitansi, setIsGeneratingKwitansi] = useState(false);
  const [isGeneratingDOP, setIsGeneratingDOP] = useState(false);
  const [isGeneratingST, setIsGeneratingST] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  
  const [successLogs, setSuccessLogs] = useState([]);
  const fileInputRef = useRef(null);


  // Re-parse when ST settings change to update preview
  useEffect(() => {
    if (inputText) handleParse(inputText);
  }, [stKegiatan, stSubKegiatan]);

  const createRecord = (kec, tgl, names, ket) => {
    const aliases = names.split(',').map(n => n.trim()).filter(n => n);
    let employees = [];
    try {
      employees = mapAliasesToEmployees(aliases);
    } catch (e) {
      employees = aliases.map(a => ({ nama: a, nip: 'NIP TIDAK DITEMUKAN', jabatan: 'Pegawai' }));
    }

    return {
      tujuan: toTitleCase(kec.trim()),
      tanggal: toTitleCase(tgl.trim()),
      anggota: employees,
      nomor_sppd: ket?.trim() || '',
      nomor_surat: `500.9.1/${ket?.trim() || ''}`,
      dalam_rangka: stKegiatan,
      sub_kegiatan: stSubKegiatan,
      waktu_pelaksanaan: toTitleCase(tgl.trim()),
      hari_pelaksanaan: 'Senin',
    };
  };

  const handleParse = (text) => {
    setInputText(text);
    setErrorText(null);
    if (!text.trim()) {
      setParsedData([]);
      return;
    }

    try {
      const lines = text.split('\n').map(l => l.trim()).filter(l => l);
      const hasPipes = lines.some(l => l.includes('|'));
      let finalData = [];

      if (hasPipes) {
        lines.forEach((line) => {
          if (line.toUpperCase().includes('KECAMATAN') && line.toUpperCase().includes('NAMA')) return;
          const parts = line.split('|').map(p => p.trim());
          if (parts.length >= 3) {
            finalData.push(createRecord(parts[0], parts[1], parts[2], parts[3]));
          }
        });
      } else {
        const isDate = (s) => /jan|feb|mar|apr|mei|jun|jul|ags|sep|okt|nov|des|202\d/i.test(s);
        let i = 0;
        while (i < lines.length) {
          if (/^\d+$/.test(lines[i]) && lines[i].length < 3) { i++; continue; }
          let kec = lines[i];
          let names = lines[i+1];
          let tgl = lines[i+2];
          let ket = lines[i+3];
          if (names && isDate(names)) { i++; continue; }
          if (kec && names && tgl && isDate(tgl)) {
             finalData.push(createRecord(kec, tgl, names, ket || ''));
             if (ket && /^\d+$/.test(ket) && ket.length < 3) i += 3;
             else i += 4;
          } else i++;
        }
      }

      if (finalData.length === 0) throw new Error('Gagal mengenali data. Pastikan format tabel di Word: NO, KECAMATAN, NAMA, TANGGAL, KETERANGAN.');
      setParsedData(finalData);
    } catch (err) {
      setErrorText(err.message);
      setParsedData([]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsGeneratingAll(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const rawLines = result.value.split('\n');
      const filteredLines = rawLines.filter(line => {
        const up = line.trim().toUpperCase();
        const headers = ['NO', 'KECAMATAN', 'NAMA', 'TANGGAL', 'KETERANGAN'];
        return !headers.includes(up) && line.trim() !== '';
      });
      handleParse(filteredLines.join('\n'));
      toast.success(`File "${file.name}" berhasil dibaca.`);
    } catch (err) {
      toast.error(`Gagal membaca file: ${err.message}`);
    } finally {
      setIsGeneratingAll(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const loadFile = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Template gagal dimuat: ${url}`);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsArrayBuffer(blob);
    });
  };

  const generateDocument = async (type, records) => {
    try {
      const isKppi = user?.seksi === 'kppi';
      let templatePath, templateName;

      // KHUSUS KPPI: Generate XLSX
      if (isKppi) {
        if (type === 'KWITANSI') {
          const fileContent = await loadFile('/KWITANSI-KPPI.xlsx');
          for (const record of records) {
            const outBlob = await generateXlsxKwitansi(fileContent, record);
            const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
            saveAs(outBlob, `KWITANSI_KPPI_${safeKec}_${new Date().getTime()}.xlsx`);
          }
          return;
        }
        if (type === 'DOP') {
          const fileContent = await loadFile('/DOP-KPPI.xlsx');
          for (const record of records) {
            const outBlob = await generateXlsxDOP(fileContent, record);
            const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
            saveAs(outBlob, `DOP_KPPI_${safeKec}_${new Date().getTime()}.xlsx`);
          }
          return;
        }
      }

      switch(type) {
        case 'KWITANSI': templatePath = '/kwitansi-legacy.docx'; templateName = 'kwitansi'; break;
        case 'DOP': templatePath = '/dop-legacy.docx'; templateName = 'dop'; break;
        case 'ST': templatePath = '/ST.docx'; templateName = 'surat-tugas'; break;
        default: return;
      }

      const { generateBulkDocxLegacy } = await import('../utils/docGenLegacy');
      const fileContent = await loadFile(templatePath);

      if (type === 'KWITANSI' || type === 'DOP') {
        const outBlob = await generateBulkDocxLegacy(fileContent, templateName, records);
        saveAs(outBlob, `${type}_BULK_${new Date().getTime()}.docx`);
      } else {
        for (const record of records) {
          const outBlob = await generateDocxLegacy(fileContent, templateName, record);
          const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
          const safeNo = (record.nomor_surat || '').replace(/[^a-zA-Z0-9]/g, '-');
          saveAs(outBlob, `${type}_${safeKec}_${safeNo}.docx`);
        }
      }
    } catch (err) {
      throw new Error(`Gagal generate ${type}: ${err.message}`);
    }
  };


  const handleGenerate = async (type) => {
    if (parsedData.length === 0) return;
    if (type === 'KWITANSI' || type === 'ALL') setIsGeneratingKwitansi(true);
    if (type === 'DOP' || type === 'ALL') setIsGeneratingDOP(true);
    if (type === 'ST' || type === 'ALL') setIsGeneratingST(true);
    if (type === 'ALL') setIsGeneratingAll(true);
    setErrorText(null);
    try {
      if (type === 'KWITANSI' || type === 'ALL') await generateDocument('KWITANSI', parsedData);
      if (type === 'DOP' || type === 'ALL') await generateDocument('DOP', parsedData);
      if (type === 'ST' || type === 'ALL') await generateDocument('ST', parsedData);
      addLog('GENERATOR', `Bulk Generate ${type} untuk ${parsedData.length} data`, user?.name);
      toast.success(`Berhasil memproses dokumen!`, { icon: '✅' });
    } catch (err) {
      setErrorText(err.message);
    } finally {
      setIsGeneratingKwitansi(false); setIsGeneratingDOP(false); setIsGeneratingST(false); setIsGeneratingAll(false);
    }
  };

  const isWorking = isGeneratingKwitansi || isGeneratingDOP || isGeneratingST || isGeneratingAll;

  return (
    <div className="max-w-6xl mx-auto px-6 space-y-10 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <FileArchive size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Bulk Generator</h2>
            <p className="text-slate-500 text-xs font-medium mt-0.5">Automasi dokumen massal dari data REKAP.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => fileInputRef.current?.click()} 
            loading={isWorking} 
            variant="outline" 
            icon={UploadCloud} 
            className="w-auto px-5 h-10 border-blue-100 text-blue-600 hover:bg-blue-50"
          >
            Upload REKAP.docx
          </Button>
          <input type="file" accept=".docx" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Input & Settings */}
        <div className="lg:col-span-7 space-y-8">
          <FormCard className="space-y-10">
            <FormSection title="KONFIGURASI SURAT TUGAS" description="Tujuan kegiatan untuk template Surat Tugas.">
              <FieldWrapper label="Dalam Rangka (Kegiatan)" icon={Settings2} fullWidth helper="Tujuan kegiatan utama">
                <Textarea 
                  value={stKegiatan} 
                  onChange={(e) => setStKegiatan(e.target.value)}
                  rows={2}
                  placeholder="Isi kegiatan..."
                />
              </FieldWrapper>
              <FieldWrapper label="Sub Kegiatan" icon={Settings2} fullWidth helper="Detail sub-kegiatan">
                <Textarea 
                  value={stSubKegiatan} 
                  onChange={(e) => setStSubKegiatan(e.target.value)}
                  rows={2}
                  placeholder="Isi sub kegiatan..."
                />
              </FieldWrapper>
            </FormSection>

            <FormSection title="DATA REKAP" description="Input data mentah untuk diproses.">
              <FieldWrapper label="Input Data Mentah" icon={FileText} fullWidth helper="Tempel data atau gunakan pipe (|) untuk kolom">
                <Textarea
                  className="h-48 font-mono text-[11px] leading-relaxed"
                  placeholder="Kecamatan | Tanggal | Nama1, Nama2 | Keterangan"
                  value={inputText}
                  onChange={(e) => handleParse(e.target.value)}
                />
              </FieldWrapper>
            </FormSection>

            <div className="pt-8 border-t border-slate-100 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button onClick={() => handleGenerate('KWITANSI')} loading={isGeneratingKwitansi} disabled={parsedData.length === 0} variant="outline" className="text-[9px] border-blue-100 text-blue-600 hover:bg-blue-50">Kwitansi</Button>
                <Button onClick={() => handleGenerate('DOP')} loading={isGeneratingDOP} disabled={parsedData.length === 0} variant="outline" className="text-[9px] border-emerald-100 text-emerald-600 hover:bg-emerald-50">DOP</Button>
                <Button onClick={() => handleGenerate('ST')} loading={isGeneratingST} disabled={parsedData.length === 0} variant="outline" className="text-[9px] border-amber-100 text-amber-600 hover:bg-amber-50">Surat Tugas</Button>
                <Button onClick={() => handleGenerate('ALL')} loading={isGeneratingAll} disabled={parsedData.length === 0} className="text-[9px]">Generate Semua</Button>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex gap-4">
                <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                  Sistem akan memproses seluruh data dan menggabungkannya ke dalam file ZIP atau dokumen massal. Periksa panel preview sebelum memproses.
                </p>
              </div>
            </div>
          </FormCard>
        </div>

        {/* Right: Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Eye size={14} className="text-blue-500" />
                Live Preview
              </h3>
              <div className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                {parsedData.length} Records
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden shadow-inner h-[600px] flex flex-col relative">
              {errorText && (
                <div className="absolute inset-x-4 top-4 z-20 p-4 bg-rose-50 border border-rose-100 rounded-xl flex gap-3 text-rose-500 text-[10px] font-bold animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}
              
              <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-3">
                {parsedData.length === 0 && !errorText && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300 space-y-3">
                    <ClipboardList size={40} strokeWidth={1} />
                    <p className="text-[10px] font-bold uppercase tracking-widest">No Data Detected</p>
                  </div>
                )}
                {parsedData.map((d, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                      <span className="text-[11px] font-black text-slate-900 tracking-tight">{d.tujuan}</span>
                      <span className="text-[9px] font-bold text-slate-400">{d.tanggal}</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Users size={10} className="text-blue-500" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Tim:</span>
                      </div>
                      <div className="grid grid-cols-1 gap-1 pl-3">
                        {d.anggota.map((emp, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-blue-400" />
                            <span className="text-[10px] font-medium text-slate-600">{emp?.nama}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
