import { motion } from 'framer-motion'

const config = {
  'sarpras-industri': {
    label: 'Sarpras Industri',
    bg: '#d1fae5', text: '#065f46', border: '#a7f3d0',
    bgDark: 'rgba(16,185,129,0.15)', textDark: '#6ee7b7', borderDark: 'rgba(16,185,129,0.3)',
  },
  'kppi': {
    label: 'KPPI',
    bg: '#dbeafe', text: '#1e40af', border: '#bfdbfe',
    bgDark: 'rgba(59,130,246,0.15)', textDark: '#93c5fd', borderDark: 'rgba(59,130,246,0.3)',
  },
  'psdi': {
    label: 'PSDI',
    bg: '#ede9fe', text: '#5b21b6', border: '#ddd6fe',
    bgDark: 'rgba(139,92,246,0.15)', textDark: '#c4b5fd', borderDark: 'rgba(139,92,246,0.3)',
  },
}

export default function Badge({ seksi, dark = false }) {
  const c = config[seksi]
  if (!c) return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>
      {seksi}
    </span>
  )

  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{
        background: dark ? c.bgDark : c.bg,
        color: dark ? c.textDark : c.text,
        border: `1px solid ${dark ? c.borderDark : c.border}`,
      }}
    >
      {c.label}
    </motion.span>
  )
}
