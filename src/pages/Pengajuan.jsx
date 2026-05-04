import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FilePlus, 
  User, 
  Calendar, 
  MapPin, 
  FileText, 
  Layers, 
  CheckCircle2, 
  Info,
  ChevronRight,
  Layout
} from 'lucide-react'
import useSuratStore from '../store/suratStore'
import { 
  FormCard, 
  FormSection, 
  FieldWrapper, 
  Input, 
  Select, 
  Textarea, 
  Button 
} from '../components/FormComponents'
import { SEKSI_LIST, BIDANG_LIST } from '../utils/constants'
import masterData from '../utils/masterData.json'
import toast from 'react-hot-toast'

export default function Pengajuan({ setActivePage }) {
  const { user, tambahSurat } = useSuratStore()
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    perihal: '',
    seksi: user?.seksi || 'sarpras-industri',
    bidang: user?.bidang || 'PERINDUSTRIAN',
    tanggal: new Date().toISOString().split('T')[0],
    lokasi: '',
    petugas: [''],
  })

  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}
    if (!formData.perihal) newErrors.perihal = 'Perihal wajib diisi'
    if (!formData.lokasi) newErrors.lokasi = 'Lokasi tujuan wajib diisi'
    if (formData.petugas.some(p => !p)) newErrors.petugas = 'Nama petugas wajib diisi'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    
    const newRequest = {
      ...formData,
      id: 'req-' + Date.now(),
      status: 'pending',
      userEmail: user?.email,
      createdAt: new Date().toISOString()
    }

    tambahSurat(newRequest)
    toast.success('Pengajuan berhasil dikirim!')
    setActivePage('dashboard')
  }

  const addPetugas = () => setFormData(prev => ({ ...prev, petugas: [...prev.petugas, ''] }))
  const removePetugas = (index) => {
    if (formData.petugas.length > 1) {
      setFormData(prev => ({ ...prev, petugas: prev.petugas.filter((_, i) => i !== index) }))
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-main tracking-tight flex items-center gap-3">
             <FilePlus className="text-primary" size={24} />
             Buat <span className="text-primary">Pengajuan Baru</span>
          </h2>
          <p className="text-muted text-sm font-medium mt-1">Isi detail di bawah untuk mengajukan nomor surat dinas baru.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <FormCard>
            <FormSection 
              title="Informasi Dasar" 
              description="Detail klasifikasi surat"
            >
              <FieldWrapper label="Bidang" icon={Layout} required>
                <Select
                  value={formData.bidang}
                  onChange={e => setFormData({ ...formData, bidang: e.target.value })}
                  options={BIDANG_LIST}
                />
              </FieldWrapper>

              <FieldWrapper label="Seksi / Sub-Bagian" icon={Layers} required>
                <Select
                  value={formData.seksi}
                  onChange={e => setFormData({ ...formData, seksi: e.target.value })}
                  options={SEKSI_LIST}
                />
              </FieldWrapper>

              <FieldWrapper label="Perihal Surat" icon={FileText} error={errors.perihal} fullWidth required>
                <Input
                  placeholder="Contoh: Permohonan Peminjaman Aula"
                  value={formData.perihal}
                  onChange={e => setFormData({ ...formData, perihal: e.target.value })}
                />
              </FieldWrapper>
            </FormSection>

            <div className="h-px bg-border-color my-10" />

            <FormSection 
              title="Detail Kegiatan" 
              description="Waktu dan lokasi pelaksanaan"
            >
              <FieldWrapper label="Tanggal Pelaksanaan" icon={Calendar} required>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={e => setFormData({ ...formData, tanggal: e.target.value })}
                />
              </FieldWrapper>

              <FieldWrapper label="Lokasi Tujuan" icon={MapPin} error={errors.lokasi} required>
                <Input
                  placeholder="Contoh: Gedung A Lt. 3"
                  value={formData.lokasi}
                  onChange={e => setFormData({ ...formData, lokasi: e.target.value })}
                />
              </FieldWrapper>
            </FormSection>

            <div className="h-px bg-border-color my-10" />

            <FormSection 
              title="Petugas Pelaksana" 
              description="Nama-nama yang bertugas (Maks. 3)"
              className="md:col-span-2"
            >
              <div className="space-y-4 md:col-span-2">
                {formData.petugas.map((p, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex-1">
                      <Select
                        value={p}
                        onChange={e => {
                          const newPetugas = [...formData.petugas]
                          newPetugas[i] = e.target.value
                          setFormData({ ...formData, petugas: newPetugas })
                        }}
                        options={[
                          { value: '', label: 'Pilih Nama Petugas...' },
                          ...masterData.map(m => ({ value: m.nama, label: m.nama }))
                        ]}
                      />
                    </div>
                    {formData.petugas.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePetugas(i)}
                        className="w-10 h-10 flex items-center justify-center text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
                {formData.petugas.length < 3 && (
                  <button
                    type="button"
                    onClick={addPetugas}
                    className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline px-1"
                  >
                    + Tambah Petugas
                  </button>
                )}
              </div>
            </FormSection>

            <div className="mt-10 pt-10 border-t border-border-color flex flex-col items-center gap-6">
               <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 flex gap-4 items-start max-w-2xl">
                  <Info size={18} className="text-primary shrink-0 mt-0.5" />
                  <p className="text-[11px] text-muted leading-relaxed font-medium">
                    Mohon pastikan data yang diinput sudah benar. Setiap pengajuan akan melalui tahap verifikasi oleh Super Admin sebelum nomor surat diterbitkan.
                  </p>
               </div>
               
               <Button 
                 type="submit"
                 loading={loading}
                 icon={CheckCircle2}
                 className="w-full max-w-md"
               >
                 Kirim Pengajuan
               </Button>
            </div>
          </FormCard>
        </div>
      </form>
    </div>
  )
}
