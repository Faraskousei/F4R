import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Plus } from 'lucide-react'
import { cn } from '../utils/cn'

export default function PetugasInput({ value = [], onChange }) {
  const [inputVal, setInputVal] = useState('')
  const inputRef = useRef(null)

  const handleAdd = () => {
    const trimmed = inputVal.trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
      setInputVal('')
    } else {
      setInputVal('')
    }
  }

  const handleRemove = (name) => onChange(value.filter((v) => v !== name))

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); handleAdd() }
    if (e.key === 'Backspace' && !inputVal && value.length > 0) handleRemove(value[value.length - 1])
  }

  return (
    <div className="space-y-3">
      <div 
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "min-h-[120px] rounded-2xl p-4 flex flex-wrap gap-3 items-start cursor-text transition-all",
          "bg-white border border-slate-200 shadow-sm focus-within:ring-4 focus-within:ring-emerald-500/5 focus-within:border-emerald-500/50"
        )}
      >
        <AnimatePresence>
          {value.map((name) => (
            <motion.span
              key={name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="inline-flex items-center gap-2 text-[11px] font-black px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm group"
            >
              <User size={12} className="text-emerald-500" />
              {name}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleRemove(name) }}
                className="ml-1 text-emerald-300 hover:text-rose-500 transition-colors"
              >
                <X size={14} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <div className="flex-1 min-w-[150px] relative">
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleAdd}
            placeholder={value.length === 0 ? 'Ketik nama petugas...' : 'Tambah nama...'}
            className="w-full bg-transparent text-sm text-slate-900 border-none outline-none placeholder:text-slate-400 h-9 font-medium"
          />
        </div>
      </div>
      <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em] ml-1">
        <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg text-slate-500">
           <Plus size={12} strokeWidth={3} />
           <span>Tekan</span>
           <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-900 shadow-sm font-black">Enter</kbd>
        </div>
        <span>untuk menambah ke daftar</span>
      </div>
    </div>
  )
}
