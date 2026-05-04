// Master data constants
export const BIDANG_LIST = [
  { value: 'PERINDUSTRIAN', label: 'Perindustrian' },
  { value: 'PERDAGANGAN', label: 'Perdagangan' },
  { value: 'TERTIB NIAGA', label: 'Tertib Niaga' },
]

export const SEKSI_LIST = [
  { value: 'sarpras-industri', label: 'Sarpras Industri', bidang: 'PERINDUSTRIAN', color: 'emerald' },
  { value: 'kppi', label: 'KPPI', bidang: 'PERINDUSTRIAN', color: 'blue' },
  { value: 'psdi', label: 'PSDI', bidang: 'PERINDUSTRIAN', color: 'violet' },
  { value: 'perdagangan', label: 'Bidang Perdagangan', bidang: 'PERDAGANGAN', color: 'orange' },
  { value: 'tertibniaga', label: 'Bidang Tertib Niaga', bidang: 'TERTIB NIAGA', color: 'rose' },
]

export const JENIS_SURAT_LIST = [
  { value: 'surat-tugas', label: 'Surat Tugas', kode: '500.9.1' },
]

export const BADGE_COLORS = {
  'sarpras-industri': {
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-700',
  },
  'kppi': {
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-700',
  },
  'psdi': {
    bg: 'bg-violet-100 dark:bg-violet-900/30',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-700',
  },
  'perdagangan': {
    bg: 'bg-orange-100 dark:bg-orange-900/30',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-200 dark:border-orange-700',
  },
  'tertibniaga': {
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-700',
  },
}

export const getSeksiLabel = (value) => {
  const s = SEKSI_LIST.find((s) => s.value === value)
  return s ? s.label : value
}

export const getSeksiBadge = (value) => {
  return BADGE_COLORS[value] || {
    bg: 'bg-gray-100 dark:bg-gray-800',
    text: 'text-gray-700 dark:text-gray-300',
    border: 'border-gray-200 dark:border-gray-600',
  }
}

export const SMTP_LIST = [
  { value: 'smtp-1', label: 'Dinas Perindustrian', email: 'email1@domain.com' },
  { value: 'smtp-2', label: 'Notifikasi Sistem', email: 'email2@domain.com' },
  { value: 'smtp-3', label: 'Admin', email: 'email3@domain.com' },
]

export const formatTanggal = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}
