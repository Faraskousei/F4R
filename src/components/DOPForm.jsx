import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, MapPin, Calendar, Users, Info, Hash, Layout } from 'lucide-react';

import { cn } from '../utils/cn';
import { saveAs } from 'file-saver';
import { mapAliasToEmployee, generateDocxLegacy, generateXlsxDOP, toTitleCase, getGroupedPersonnelOptions } from '../utils/docGenLegacy';
import useSuratStore from '../store/suratStore';
import masterData from '../utils/masterData.json';
import { FormCard, FormSection, FieldWrapper, Input, Select, Textarea, Button } from './FormComponents';

import toast from 'react-hot-toast';

export default function DOPForm() {
  const { addLog, user } = useSuratStore();
  const isKppi = user?.seksi === 'kppi';
  const [kecamatan, setKecamatan] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [nomorSPPD, setNomorSPPD] = useState('');
  const [nama1, setNama1] = useState('');
  const [nama2, setNama2] = useState('');
  const [nama3, setNama3] = useState('');
  const [maksudPerjalanan, setMaksudPerjalanan] = useState('Dalam rangka Koordinasi dan Persiapan Peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis');
  const [subKegiatan, setSubKegiatan] = useState('Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)');
  const [isGenerating, setIsGenerating] = useState(false);

  // Collectible history
  const [maksudHistory, setMaksudHistory] = useState(() => {
    const saved = localStorage.getItem('dop_maksud_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [subHistory, setSubHistory] = useState(() => {
    const saved = localStorage.getItem('dop_sub_history');
    return saved ? JSON.parse(saved) : [];
  });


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
      return toast.error('Silakan lengkapi semua field wajib.');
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
        nomor_sppd: nomorSPPD.trim() || undefined,
        maksud_perjalanan: maksudPerjalanan.trim(),
        sub_kegiatan: subKegiatan.trim()
      };

      // Save to collectible history
      if (maksudPerjalanan.trim() && !maksudHistory.includes(maksudPerjalanan.trim())) {
        const newM = [maksudPerjalanan.trim(), ...maksudHistory].slice(0, 10);
        setMaksudHistory(newM);
        localStorage.setItem('dop_maksud_history', JSON.stringify(newM));
      }
      if (subKegiatan.trim() && !subHistory.includes(subKegiatan.trim())) {
        const newS = [subKegiatan.trim(), ...subHistory].slice(0, 10);
        setSubHistory(newS);
        localStorage.setItem('dop_sub_history', JSON.stringify(newS));
      }


      const safeKec = record.tujuan.replace(/[^a-zA-Z0-9]/g, '_');
      const safeTgl = record.tanggal.replace(/[^a-zA-Z0-9]/g, '_');

      let outBlob, fileName;

      if (isKppi) {
        // KPPI: Generate XLSX using DOP-KPPI.xlsx template
        const fileContent = await loadFile('/DOP-KPPI.xlsx');
        outBlob = await generateXlsxDOP(fileContent, record);
        fileName = `DOP_KPPI_${safeKec}_${safeTgl}.xlsx`;
      } else {
        // SARPRAS / ADMIN: Generate DOCX using dop-legacy.docx template
        const fileContent = await loadFile('/dop-legacy.docx');
        outBlob = await generateDocxLegacy(fileContent, 'dop', record);
        fileName = `DOP_${safeKec}_${safeTgl}.docx`;
      }

      saveAs(outBlob, fileName);
      addLog('GENERATOR', `Generate DOP${isKppi ? ' (KPPI)' : ''}: Kec. ${record.tujuan}, ${record.tanggal}`, user?.name);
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
        {/* Section 1: Data Perjalanan */}
        <FormSection title="Data Perjalanan" description="Detail lokasi dan waktu penugasan.">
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

          <FieldWrapper label="Nomor SPPD" icon={Hash} fullWidth helper="(Opsional) Masukkan nomor SPPD jika ada">
            <Input
              type="text"
              value={nomorSPPD}
              onChange={(e) => setNomorSPPD(e.target.value)}
              placeholder="Contoh: 1936"
            />
          </FieldWrapper>

          <FieldWrapper label="Maksud Perjalanan Dinas" icon={Layout} required fullWidth>
            <Textarea
              value={maksudPerjalanan}
              onChange={(e) => setMaksudPerjalanan(e.target.value)}
              rows={2}
              className="text-[11px]"
            />
            {maksudHistory.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {maksudHistory.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMaksudPerjalanan(item)}
                    className="px-2 py-1 rounded bg-primary/5 hover:bg-primary/10 text-[9px] font-bold text-muted transition-all truncate max-w-[200px]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </FieldWrapper>

          <FieldWrapper label="Sub Kegiatan" icon={Layout} required fullWidth>
            <Textarea
              value={subKegiatan}
              onChange={(e) => setSubKegiatan(e.target.value)}
              rows={3}
              className="text-[11px]"
            />
            {subHistory.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {subHistory.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSubKegiatan(item)}
                    className="px-2 py-1 rounded bg-primary/5 hover:bg-primary/10 text-[9px] font-bold text-muted transition-all truncate max-w-[200px]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </FieldWrapper>
        </FormSection>


        <div className="h-px bg-border-color my-10" />

        {/* Section 2: Daftar Anggota */}
        <FormSection title="Daftar Anggota" description="Anggota tim yang ditugaskan.">
          <FieldWrapper label="Anggota 1" icon={Users} required>
            <Select 
              value={nama1}
              onChange={e => setNama1(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Anggota 2" icon={Users} required>
            <Select 
              value={nama2}
              onChange={e => setNama2(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Anggota 3" icon={Users} required fullWidth>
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
              File {isKppi ? 'Excel' : 'Word'} <span className="text-primary font-bold">Daftar Orang/Pihak (DOP)</span> akan digenerate dengan lampiran yang berisi data 3 anggota di atas.
              {isKppi && <span className="block mt-1 text-amber-600">Format: XLSX (Template KPPI)</span>}
            </p>
          </div>

          <Button 
            type="submit"
            loading={isGenerating}
            icon={FileText}
            className="w-full max-w-md mx-auto"
          >
            Generate DOP {isKppi ? '(KPPI)' : ''} Sekarang
          </Button>
        </div>
      </FormCard>
    </form>
  );
}
