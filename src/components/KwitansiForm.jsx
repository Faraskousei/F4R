import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, MapPin, Calendar, Users, Info, Layout } from 'lucide-react';

import { cn } from '../utils/cn';
import { saveAs } from 'file-saver';
import { mapAliasToEmployee, generateDocxLegacy, generateXlsxKwitansi, toTitleCase, getGroupedPersonnelOptions } from '../utils/docGenLegacy';
import useSuratStore from '../store/suratStore';
import masterData from '../utils/masterData.json';
import { FormCard, FormSection, FieldWrapper, Input, Select, Textarea, Button } from './FormComponents';

import toast from 'react-hot-toast';


export default function KwitansiForm() {
  const { addLog, user } = useSuratStore();
  const [kecamatan, setKecamatan] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [nama1, setNama1] = useState('');
  const [nama2, setNama2] = useState('');
  const [nama3, setNama3] = useState('');
  const [dalamRangka, setDalamRangka] = useState('Koordinasi dan Persiapan peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis pada Sub Kegiatan Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)');
  const [isGenerating, setIsGenerating] = useState(false);

  // Collectible history for 'Dalam Rangka'
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('kppi_dalam_rangka_history');
    return saved ? JSON.parse(saved) : [];
  });


  // Build alias options from masterData
  const aliasOptions = [
    { value: '', label: '-- Pilih Pegawai --' },
    ...getGroupedPersonnelOptions(user?.seksi)
  ];

  const loadFile = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Template gagal dimuat: ${url}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsArrayBuffer(blob);
    });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!kecamatan.trim() || !tanggal.trim() || !nama1 || !nama2 || !nama3) {
      return toast.error('Silakan lengkapi semua field penerima dan lokasi.');
    }

    setIsGenerating(true);
    try {
      const employees = [
        mapAliasToEmployee(nama1),
        mapAliasToEmployee(nama2),
        mapAliasToEmployee(nama3),
      ];

      const record = {
        anggota: employees,
        tujuan: toTitleCase(kecamatan.trim()),
        tanggal: toTitleCase(tanggal.trim()),
        dalam_rangka: dalamRangka.trim()
      };

      // Save to collectible history
      if (dalamRangka.trim() && !history.includes(dalamRangka.trim())) {
        const newHistory = [dalamRangka.trim(), ...history].slice(0, 15);
        setHistory(newHistory);
        localStorage.setItem('kppi_dalam_rangka_history', JSON.stringify(newHistory));
      }


      if (user?.seksi === 'kppi') {
        const fileContent = await loadFile('/KWITANSI-KPPI.xlsx');
        
        // Generate ONE XLSX containing all recipients (merged into one file with 3 sheets)
        const outBlob = await generateXlsxKwitansi(fileContent, record);
        
        const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
        const safeTgl = record.tanggal.replace(/[^a-zA-Z0-9]/g, '_');
        const fileName = `KWITANSI_KPPI_${safeKec}_${safeTgl}.xlsx`;
        saveAs(outBlob, fileName);
        
        addLog('GENERATOR', `Generate Kwitansi XLSX (Merged): Kec. ${record.tujuan}, ${record.tanggal}`, user?.name);
      } else {

        const fileContent = await loadFile('/kwitansi-legacy.docx');
        const outBlob = await generateDocxLegacy(fileContent, 'kwitansi', record);
        const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
        const safeTgl = record.tanggal.replace(/[^a-zA-Z0-9]/g, '_');
        const fileName = `KWITANSI_${safeKec}_${safeTgl}.docx`;
        saveAs(outBlob, fileName);
        addLog('GENERATOR', `Generate Kwitansi DOCX: Kec. ${record.tujuan}, ${record.tanggal}`, user?.name);
      }

      toast.success(`Berhasil generate file!`, { icon: '✨' });
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleGenerate}>
      <FormCard className="space-y-12">
        {/* Section 1: Lokasi & Waktu */}
        <FormSection title="Informasi Kwitansi" description="Detail lokasi dan waktu penugasan.">
          <FieldWrapper label="Kecamatan Tujuan" icon={MapPin} required helper="Nama wilayah penugasan">
            <Input
              type="text"
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
              placeholder="Contoh: Caringin"
            />
          </FieldWrapper>

          <FieldWrapper label="Tanggal" icon={Calendar} required helper="Format: 1 April 2026">
            <Input
              type="text"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              placeholder="Contoh: 1 April 2026"
            />
          </FieldWrapper>

          <FieldWrapper label="Keterangan (Dalam Rangka)" icon={Layout} required fullWidth helper="Tujuan kegiatan dalam kwitansi">
            <Textarea
              value={dalamRangka}
              onChange={(e) => setDalamRangka(e.target.value)}
              rows={3}
              placeholder="Tulis tujuan kegiatan di sini..."
              className="text-[11px]"
            />
            {history.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-[9px] font-black text-primary/50 uppercase tracking-widest w-full mb-1">Riwayat Cepat:</span>
                {history.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDalamRangka(item)}
                    className="px-3 py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10 border border-primary/10 text-[9px] font-bold text-muted hover:text-primary transition-all text-left max-w-xs truncate"
                    title={item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </FieldWrapper>
        </FormSection>


        <div className="h-px bg-border-color my-10" />

        {/* Section 2: Daftar Penerima */}
        <FormSection title="Daftar Penerima" description="Data pegawai penerima dana.">
          <FieldWrapper label="Penerima 1" icon={Users} required>
            <Select 
              value={nama1}
              onChange={e => setNama1(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Penerima 2" icon={Users} required>
            <Select 
              value={nama2}
              onChange={e => setNama2(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Penerima 3" icon={Users} required fullWidth>
            <Select 
              value={nama3}
              onChange={e => setNama3(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>
        </FormSection>

        {/* Aksi */}
        <div className="pt-10 border-t border-border-color flex flex-col items-center gap-6">
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 flex gap-4 text-left max-w-2xl">
            <Info size={18} className="text-primary shrink-0 mt-0.5" />
            <p className="text-[11px] text-muted leading-relaxed font-medium">
              {user?.seksi === 'kppi' 
                ? <><span className="text-primary font-bold">1 file Excel (.xlsx)</span> yang dihasilkan akan berisi 3 sheet kwitansi (satu untuk setiap penerima).</>
                : <><span className="text-primary font-bold">1 file Word (.docx)</span> yang dihasilkan akan berisi 3 lembar kwitansi sesuai data di atas.</>
              }

            </p>
          </div>

          <Button 
            type="submit"
            loading={isGenerating}
            icon={FileText}
            className="w-full max-w-md mx-auto"
          >
            Generate Kwitansi Sekarang
          </Button>
        </div>
      </FormCard>
    </form>
  );
}
