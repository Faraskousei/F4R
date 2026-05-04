import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, User, LogIn, ShieldCheck, Info } from 'lucide-react'
import useSuratStore from '../store/suratStore'
import toast from 'react-hot-toast'
import { FormCard, Input, Button } from '../components/FormComponents'

export default function Login() {
  const { login, darkMode } = useSuratStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) return toast.error('Lengkapi username & password')

    setLoading(true)
    // Simulate database lookup & authentication
    await new Promise(r => setTimeout(r, 1500))

    const success = login(username, password)
    if (success) {
      toast.success(`Sinkronisasi Berhasil. Selamat datang kembali!`, { 
        icon: '🔐',
        duration: 3000
      })
    } else {
      toast.error('Kredensial tidak ditemukan di database')
    }
    setLoading(false)

  }

  return (
    <div className="w-full max-w-md relative z-10">
      <div className="flex flex-col items-center mb-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-6 shadow-2xl shadow-primary/30">
          <ShieldCheck size={32} className="text-white" />
        </div>
        <h2 className="text-3xl font-black text-main tracking-tight">E-SURAT Dashboard</h2>
        <p className="text-muted text-[11px] font-black uppercase tracking-[0.2em] mt-2">Smart Management System</p>
      </div>

      <FormCard className="p-10 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Username</label>
            <div className="relative group">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors z-10" />
              <Input
                type="text"
                placeholder="admin / sarpras"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="!pl-12 h-12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Password</label>
            <div className="relative group">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors z-10" />
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="!pl-12 h-12"
              />
            </div>
          </div>

          <Button
            type="submit"
            loading={loading}
            icon={LogIn}
            className="w-full h-12 mt-4"
          >
            Masuk Sekarang
          </Button>
        </form>

      </FormCard>

      <p className="text-center mt-10 text-[10px] font-black text-muted/30 uppercase tracking-[0.4em]">
        F4R
      </p>
    </div>
  )
}
