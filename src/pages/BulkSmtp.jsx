import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Send, 
  Users, 
  Settings, 
  Eye, 
  Mail, 
  AlertCircle, 
  Plus,
  Trash2,
  Palette,
  Type,
  Layout,
  Info,
  Inbox,
  Download,
  FileSpreadsheet,
  Upload
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { cn } from '../utils/cn'
import { SMTP_LIST } from '../utils/constants'
import { generateCfdEmail } from '../utils/emailTemplates'
import toast from 'react-hot-toast'
import { FormCard, FormSection, FieldWrapper, Input, Select, Textarea, Button } from '../components/FormComponents'

const INITIAL_RECIPIENTS = [
  { id: '1', nama: 'Siti Nurul khotimah', kodeId: 'PKL-001', jenisDagangan: 'Cake & kue basah', email: 'hidayatullahhavid@gmail.com', driveLink: 'https://drive.google.com/...' },
]

export default function BulkSmtp({ setActivePage }) {
  const [settings, setSettings] = useState({
    subject: 'Undangan Fasilitasi Pembuatan QRIS - Bank BJB',
    senderName: 'PANPEL CFD PKL 2026',
    themeColor: '#2563eb',
    customText: `Sehubungan dengan Program dari Pemerintah Kabupaten Bogor dalam implementasi Smart City berbasis teknologi, bersama ini kami mengundang Bapak/Ibu untuk hadir pada :

Hari / Tanggal: Rabu, 29 April 2026
Waktu : 10.00 WIB - Selesai
Tempat : Ruang Rapat Dinas Perdagangan dan Perindustrian Kabupaten Bogor
Acara : Fasilitasi Pembuatan QRIS Oleh Bank BJB`,
    smtpId: 'smtp-2'
  })

  const [recipients, setRecipients] = useState(INITIAL_RECIPIENTS)
  const [isSending, setIsSending] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const [previewIdx, setPreviewIdx] = useState(0)

  const currentPreviewData = recipients[previewIdx] || recipients[0]
  const previewHtml = useMemo(() => 
    generateCfdEmail(currentPreviewData, settings), 
  [currentPreviewData, settings])

  const handleAddRecipient = () => {
    setRecipients([...recipients, { 
      id: Math.random().toString(36).substr(2, 9), 
      nama: '', kodeId: '', jenisDagangan: '', email: '', driveLink: '' 
    }])
  }

  const handleDownloadTemplate = () => {
    const templateData = [
      { 
        'nama': 'Siti Nurul khotimah', 
        'kode_id': 'PKL-001', 
        'jenis dagangan': 'Cake & kue basah', 
        'email': 'hidayatullahhavid@gmail.com', 
        'link drive': 'https://drive.google.com/file/d/...' 
      }
    ]
    const worksheet = XLSX.utils.json_to_sheet(templateData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template")
    XLSX.writeFile(workbook, "Template_Recipient_Bulk.xlsx")
    toast.success('Template berhasil didownload')
  }

  const handleImportExcel = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      const bstr = evt.target.result
      const wb = XLSX.read(bstr, { type: 'binary' })
      const wsname = wb.SheetNames[0]
      const ws = wb.Sheets[wsname]
      const data = XLSX.utils.sheet_to_json(ws)

      const formattedData = data.map((item, idx) => ({
        id: Math.random().toString(36).substr(2, 9),
        nama: item.nama || item.Nama || item['Nama Lengkap'] || '',
        kodeId: item.kode_id || item.KodeID || item['Kode ID'] || item.kodeId || '',
        jenisDagangan: item['jenis dagangan'] || item.jenis_dagangan || item.Kategori || item['Jenis Dagangan'] || '',
        email: item.email || item.Email || item['Alamat Email'] || '',
        driveLink: item['link drive'] || item.link_drive || item['Link Drive'] || item.driveLink || ''
      }))

      if (formattedData.length > 0) {
        setRecipients(formattedData)
        toast.success(`Berhasil mengimpor ${formattedData.length} penerima!`)
      } else {
        toast.error('Gagal mengimpor: Data tidak ditemukan atau format salah')
      }
    }
    reader.readAsBinaryString(file)
  }

  const handleRemoveRecipient = (id) => {
    if (recipients.length > 1) {
      setRecipients(recipients.filter(r => r.id !== id))
    }
  }

  const updateRecipient = (id, field, value) => {
    setRecipients(recipients.map(r => r.id === id ? { ...r, [field]: value } : r))
  }

  const handleSendBulk = async () => {
    if (!settings.subject) return toast.error('Subject email wajib diisi')
    if (recipients.some(r => !r.email)) return toast.error('Semua email penerima wajib diisi')

    setIsSending(true)
    setProgress({ current: 0, total: recipients.length })

    let successCount = 0
    let failCount = 0

    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i]
      const html = generateCfdEmail(recipient, settings)
      
      try {
        const res = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'x-api-key': 'SURAT_SECRET_123_FIXME'
          },
          body: JSON.stringify({ 
            to: recipient.email, 
            subject: settings.subject, 
            html, 
            smtpId: settings.smtpId 
          }),
        })
        const result = await res.json()
        if (result.success) successCount++
        else failCount++
      } catch (err) {
        failCount++
      }
      
      setProgress(prev => ({ ...prev, current: i + 1 }))
    }

    setIsSending(false)
    if (failCount === 0) {
      toast.success(`Berhasil mengirim ${successCount} email!`)
    } else {
      toast.error(`${successCount} terkirim, ${failCount} gagal.`)
    }
  }

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-main tracking-tight flex items-center gap-3">
             <Send className="text-primary" size={28} />
             Email <span className="text-primary">Blast System</span>
          </h2>
          <p className="text-muted text-sm font-medium mt-1">Broadcast pengumuman massal ke pelaku usaha CFD.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <input 
              type="file" 
              id="import-excel" 
              className="hidden" 
              accept=".xlsx, .xls, .csv" 
              onChange={handleImportExcel}
            />
            <label 
              htmlFor="import-excel"
              className="flex items-center gap-2 h-10 px-6 rounded-xl font-bold text-[10px] uppercase tracking-wider bg-primary/5 text-primary border border-primary/20 hover:bg-primary/10 transition-all cursor-pointer shadow-sm"
            >
              <Upload size={14} /> Import Excel
            </label>
          </div>
          <Button 
            onClick={handleDownloadTemplate}
            variant="outline"
            icon={Download}
            className="w-auto px-6 h-10 border-border-color"
          >
            Template
          </Button>
          <Button 
            onClick={handleSendBulk}
            loading={isSending}
            icon={Send}
            className="w-auto px-8"
          >
            {isSending ? `Mengirim ${progress.current}/${progress.total}...` : 'Mulai Blast'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Settings & Recipients */}
        <div className="lg:col-span-7 space-y-8">
          <FormCard className="space-y-12">
            <FormSection title="Konfigurasi Kampanye" description="Pengaturan dasar email blast.">
              <FieldWrapper label="Subject Email" icon={Type} required helper="Judul email yang akan muncul di inbox">
                <Input 
                  value={settings.subject}
                  onChange={e => setSettings({...settings, subject: e.target.value})}
                  placeholder="Masukkan subject email..."
                />
              </FieldWrapper>

              <FieldWrapper label="Nama Pengirim" icon={Users} required helper="Nama instansi atau panitia">
                <Input 
                  value={settings.senderName}
                  onChange={e => setSettings({...settings, senderName: e.target.value})}
                  placeholder="Contoh: Panitia CFD 2026"
                />
              </FieldWrapper>

              <FieldWrapper label="Warna Tema" icon={Palette} helper="Warna aksen pada template email">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 shrink-0 rounded-lg border border-border-color overflow-hidden shadow-sm">
                    <input 
                      type="color"
                      value={settings.themeColor}
                      onChange={e => setSettings({...settings, themeColor: e.target.value})}
                      className="absolute inset-0 w-[150%] h-[150%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                    />
                  </div>
                  <Input 
                    value={settings.themeColor}
                    onChange={e => setSettings({...settings, themeColor: e.target.value})}
                    className="font-mono text-[10px] h-10"
                  />
                </div>
              </FieldWrapper>

              <FieldWrapper label="Akun SMTP" icon={Mail} required helper="Pilih email pengirim yang aktif">
                <Select 
                  value={settings.smtpId}
                  onChange={e => setSettings({...settings, smtpId: e.target.value})}
                  options={SMTP_LIST}
                />
              </FieldWrapper>

              <FieldWrapper label="Pesan Kustom" icon={Layout} required fullWidth helper="Mendukung placeholders: {{nama}}, {{kodeId}}">
                <Textarea 
                  value={settings.customText}
                  onChange={e => setSettings({...settings, customText: e.target.value})}
                  rows={6}
                  placeholder="Tulis detail pengumuman di sini..."
                />
              </FieldWrapper>
            </FormSection>

            <div className="h-px bg-border-color my-10" />

            <FormSection title="Daftar Penerima" description="Kelola daftar email pelaku usaha.">
              <div className="md:col-span-2 space-y-5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] font-black text-muted uppercase tracking-widest">{recipients.length} Penerima</span>
                  <button 
                    onClick={handleAddRecipient}
                    className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                  >
                    <Plus size={14} /> Tambah Baris
                  </button>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                  <AnimatePresence initial={false}>
                    {recipients.map((r, idx) => (
                      <motion.div 
                        key={r.id}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className={cn(
                          "flex gap-4 p-5 rounded-2xl border transition-all group",
                          previewIdx === idx 
                            ? "bg-primary/10 border-primary shadow-md shadow-primary/5" 
                            : "bg-white dark:bg-slate-900 border-border-color hover:border-primary/30"
                        )}
                      >
                        <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-muted uppercase tracking-tighter">Nama</label>
                            <Input 
                              placeholder="Nama Lengkap"
                              value={r.nama}
                              onChange={e => updateRecipient(r.id, 'nama', e.target.value)}
                              className="h-9 text-[11px]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-muted uppercase tracking-tighter">Email</label>
                            <Input 
                              placeholder="email@penerima.com"
                              value={r.email}
                              onChange={e => updateRecipient(r.id, 'email', e.target.value)}
                              className="h-9 text-[11px]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-muted uppercase tracking-tighter">Kode ID</label>
                            <Input 
                              placeholder="PKL-XXXX"
                              value={r.kodeId}
                              onChange={e => updateRecipient(r.id, 'kodeId', e.target.value)}
                              className="h-9 text-[11px]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-muted uppercase tracking-tighter">Kategori</label>
                            <Input 
                              placeholder="Jenis Dagangan"
                              value={r.jenisDagangan}
                              onChange={e => updateRecipient(r.id, 'jenisDagangan', e.target.value)}
                              className="h-9 text-[11px]"
                            />
                          </div>
                          <div className="space-y-1 col-span-2">
                            <label className="text-[9px] font-black text-muted uppercase tracking-tighter">Link Drive</label>
                            <Input 
                              placeholder="https://drive.google.com/..."
                              value={r.driveLink}
                              onChange={e => updateRecipient(r.id, 'driveLink', e.target.value)}
                              className="h-9 text-[11px] bg-bg-muted/50"
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 pt-4">
                          <button 
                            onClick={() => setPreviewIdx(idx)}
                            className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center transition-all border",
                              previewIdx === idx ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" : "bg-white dark:bg-slate-800 text-muted border-border-color hover:text-primary hover:border-primary/20"
                            )}
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleRemoveRecipient(r.id)}
                            className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-muted border border-border-color hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:border-rose-500/20 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </FormSection>
          </FormCard>
        </div>

        {/* Right: Live Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div className="px-1 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-muted uppercase tracking-[0.2em] flex items-center gap-2">
                <Eye size={14} className="text-primary" />
                Live Preview
              </h3>
              <span className="text-[9px] font-black text-muted uppercase tracking-widest">Data: {currentPreviewData?.nama || 'N/A'}</span>
            </div>
            
            <div className="bg-white rounded-[2rem] overflow-hidden border border-border-color shadow-2xl relative">
              <div className="h-1 bg-primary" />
              <div className="h-[650px] overflow-y-auto custom-scrollbar bg-gray-50 p-1">
                <div className="rounded-2xl overflow-hidden shadow-inner" dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </div>
            </div>

            <div className="bg-amber-500/5 p-6 rounded-2xl border border-amber-500/10 flex gap-4">
              <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-[11px] font-black text-amber-600 uppercase tracking-tight">Perhatian</h4>
                <p className="text-[10px] text-amber-700/80 leading-relaxed font-medium">
                  Lakukan pengiriman tes ke email pribadi Anda terlebih dahulu sebelum memulai blast massal untuk memastikan template sesuai.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
