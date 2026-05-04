import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, MapPin, Calendar, Users, Info, Hash, Layout } from 'lucide-react';
import { cn } from '../utils/cn';
import { saveAs } from 'file-saver';
import { mapAliasToEmployee, generateDocxLegacy, toTitleCase, getGroupedPersonnelOptions } from '../utils/docGenLegacy';
import useSuratStore from '../store/suratStore';
import masterData from '../utils/masterData.json';
import { FormCard, FormSection, FieldWrapper, Input, Select, Textarea, Button } from './FormComponents';
import toast from 'react-hot-toast';

const INDO_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function SuratTugasForm() {
  const { addLog, user } = useSuratStore();
  const [nomorSurat, setNomorSurat] = useState('500.9.1/');
  const [kegiatan, setKegiatan] = useState('');
  const [subKegiatan, setSubKegiatan] = useState('');
  const [tanggalKegiatan, setTanggalKegiatan] = useState(new Date().toISOString().split('T')[0]);
  const [kecamatan, setKecamatan] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(new Date().toISOString().split('T')[0]);
  const [nama1, setNama1] = useState('');
  const [nama2, setNama2] = useState('');
  const [nama3, setNama3] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);

  // Set default values based on user section
  React.useEffect(() => {
    if (user?.seksi === 'kppi') {
      setKegiatan('Koordinasi dan Persiapan Peserta Kegiatan Bimtek Tata Cara Verifikasi Teknis');
      setSubKegiatan('Fasilitasi verifikasi pemenuhan persyaratan/standar kegiatan usaha sektor perindustrian dalam rangka penerbitan perizinan berusaha berbasis risiko melalui Sistem Informasi Industri Nasional (SIINas) yang terintegrasi dengan Sistem Online Single Submission Risk Base Approach (OSS RBA)');
    } else {
      setKegiatan('Koordinasi Terkait Pelaksanaan Kegiatan Bimtek Penerapan Industri Hijau');
      setSubKegiatan('Koordinasi, Sinkronisasi dan Pelaksanaan Pembangunan Sarana dan Prasarana Industri');
    }
  }, [user]);


  const aliasOptions = [
    { value: '', label: '-- Pilih --' },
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

  const formatIndonesianDate = (dateVal) => {
    if (!dateVal) return '';
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return dateVal;
    const day = date.getDate();
    const month = INDO_MONTHS[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const getHari = (dateVal) => {
    if (!dateVal) return '';
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return '';
    return INDO_DAYS[date.getDay()];
  };

  // Sync tanggal surat with tanggal kegiatan
  React.useEffect(() => {
    if (tanggalKegiatan) {
      setTanggalSurat(tanggalKegiatan);
    }
  }, [tanggalKegiatan]);

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!nomorSurat || !tanggalKegiatan || !kecamatan || !nama1) {
      return toast.error('Nomor Surat, Tanggal, Kecamatan, dan Minimal 1 Personel wajib diisi.');
    }

    setIsGenerating(true);
    try {
      const formattedTglKegiatan = formatIndonesianDate(tanggalKegiatan);
      const formattedTglSurat = formatIndonesianDate(tanggalSurat);
      const dayName = getHari(tanggalKegiatan);

      const employees = [];
      if (nama1) employees.push(mapAliasToEmployee(nama1));
      if (nama2) employees.push(mapAliasToEmployee(nama2));
      if (nama3) employees.push(mapAliasToEmployee(nama3));

      const record = {
        anggota: employees,
        nomor_surat: nomorSurat,
        dalam_rangka: kegiatan,
        sub_kegiatan: subKegiatan,
        waktu_pelaksanaan: formattedTglKegiatan,
        hari_pelaksanaan: dayName,
        tujuan: kecamatan,
        tanggal: formattedTglSurat,
        employees
      };

      const fileContent = await loadFile('/ST.docx');
      const outBlob = await generateDocxLegacy(fileContent, 'surat-tugas', record);
      
      const fileName = `ST_${toTitleCase(kecamatan).replace(/ /g, '_')}_${record.nomor_surat.replace(/\//g, '-')}.docx`;
      saveAs(outBlob, fileName);

      addLog('GENERATOR', `Generate Surat Tugas: ${record.nomor_surat}, Kec. ${record.tujuan}`, user?.name);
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
        {/* Section 1: Informasi Dasar */}
        <FormSection title="Informasi Dasar" description="Nomor surat dan wilayah penugasan.">
          <FieldWrapper label="Nomor Surat" icon={Hash} required helper="Sesuai dengan agenda surat">
            <Input
              type="text"
              value={nomorSurat}
              onChange={(e) => setNomorSurat(e.target.value)}
              placeholder="Contoh: 500.9.1/..."
            />
          </FieldWrapper>

          <FieldWrapper label="Kecamatan Tujuan" icon={MapPin} required helper="Wilayah lokasi penugasan">
            <Input
              type="text"
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
              placeholder="Contoh: Babakan Madang"
            />
          </FieldWrapper>
        </FormSection>

        <div className="h-px bg-border-color my-10" />

        {/* Section 2: Detail Penugasan */}
        <FormSection title="Detail Penugasan" description="Tujuan utama dikeluarkannya surat tugas.">
          <FieldWrapper label="Kegiatan (Dalam Rangka)" icon={Layout} required fullWidth helper="Tujuan utama kegiatan">
            <Textarea
              value={kegiatan}
              onChange={(e) => setKegiatan(e.target.value)}
              rows={2}
              placeholder="Tulis kegiatan utama di sini..."
            />
          </FieldWrapper>

          <FieldWrapper label="Sub Kegiatan" icon={Layout} fullWidth helper="Detail program atau sub-kegiatan">
            <Textarea
              value={subKegiatan}
              onChange={(e) => setSubKegiatan(e.target.value)}
              rows={2}
              placeholder="Tulis sub kegiatan di sini..."
            />
          </FieldWrapper>

          <FieldWrapper label="Tanggal Pelaksanaan" icon={Calendar} required helper="Waktu dilaksanakannya tugas">
            <Input
              type="date"
              value={tanggalKegiatan}
              onChange={(e) => setTanggalKegiatan(e.target.value)}
            />
          </FieldWrapper>

          <FieldWrapper label="Tanggal Surat (Bawah)" icon={Calendar} required helper="Tanggal penandatanganan surat">
            <Input
              type="date"
              value={tanggalSurat}
              onChange={(e) => setTanggalSurat(e.target.value)}
            />
          </FieldWrapper>
        </FormSection>

        <div className="h-px bg-border-color my-10" />

        {/* Section 3: Daftar Personel */}
        <FormSection title="Daftar Personel" description="Personel yang ditugaskan dalam surat ini.">
          <FieldWrapper label="Personel 1" icon={Users} required>
            <Select 
              value={nama1}
              onChange={e => setNama1(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Personel 2" icon={Users}>
            <Select 
              value={nama2}
              onChange={e => setNama2(e.target.value)}
              options={aliasOptions}
            />
          </FieldWrapper>

          <FieldWrapper label="Personel 3" icon={Users}>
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
              Surat Tugas akan digenerate menggunakan template <span className="text-primary font-bold">ST.docx</span> dengan format penulisan resmi kedinasan.
            </p>
          </div>

          <Button 
            type="submit"
            loading={isGenerating}
            icon={FileText}
            className="w-full max-w-md mx-auto"
          >
            Generate Surat Tugas Sekarang
          </Button>
        </div>
      </FormCard>
    </form>
  );
}
