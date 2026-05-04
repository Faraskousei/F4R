import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const STORAGE_KEY = 'surat-perindustrian'

import importedData from './imported_data.json'

// Normalize imported data to have status: 'approved'
const INITIAL_DATA = importedData.map(s => ({ ...s, status: 'approved' }))

// Generate nomor surat based on all existing letters and bidang
const generateNomor = (daftarSurat, bidang = 'PERINDUSTRIAN') => {
  // Hanya hitung dari surat yang sudah approved dan bidangnya sama
  const approved = (daftarSurat || []).filter(s => 
    s.status === 'approved' && 
    (s.bidang === bidang || (!s.bidang && s.nomorSurat?.endsWith(`- ${bidang}`)))
  )
  
  if (approved.length === 0) {
    return `500.9.1/1 - ${bidang}`
  }

  const regex = /500\.9\.1\/(\d+)/
  let maxNomor = 0

  approved.forEach((surat) => {
    const match = surat.nomorSurat && surat.nomorSurat.match(regex)
    if (match) {
      const angka = parseInt(match[1], 10)
      if (angka > maxNomor) {
        maxNomor = angka
      }
    }
  })

  const nomorBaru = maxNomor + 1
  return `500.9.1/${nomorBaru} - ${bidang}`
}

const useSuratStore = create(
  persist(
    (set, get) => ({
      daftarSurat: INITIAL_DATA,
      systemLogs: [],
      notifications: [],
      customPasswords: {}, // { username: newPassword }
      userProfiles: {}, // { username: { name, email, bidang, seksi } }
      savedBidangOptions: [], // dropdown options collected from profiles
      savedSeksiOptions: [], // dropdown options collected from profiles
      darkMode: false,
      reduceAnimation: false,
      user: null, // { username, role, seksi, name }

      // Default user data
      _defaultUsers: {
        'admin':       { password: '123', role: 'ADMIN', name: 'Super Admin', seksi: 'semua', bidang: 'semua', email: 'frxadz@gmail.com' },
        'sarpras':     { password: '123', role: 'USER',  name: 'Seksi Sarpras', seksi: 'sarpras-industri', bidang: 'PERINDUSTRIAN', email: 'sarpras-email@gmail.com' },
        'kppi':        { password: '123', role: 'USER',  name: 'Seksi KPPI',    seksi: 'kppi', bidang: 'PERINDUSTRIAN', email: 'kppi-email@gmail.com' },
        'psdi':        { password: '123', role: 'USER',  name: 'Seksi PSDI',    seksi: 'psdi', bidang: 'PERINDUSTRIAN', email: 'psdi-email@gmail.com' },
        'perdagangan': { password: '123', role: 'USER',  name: 'Seksi Perdagangan', seksi: 'perdagangan', bidang: 'PERDAGANGAN', email: 'perdagangan-email@gmail.com' },
        'tertibniaga': { password: '123', role: 'USER',  name: 'Seksi Tertib Niaga', seksi: 'tertibniaga', bidang: 'TERTIB NIAGA', email: 'tertibniaga-email@gmail.com' },
      },

      // Auth actions
      login: (username, password) => {
        const { _defaultUsers, customPasswords, userProfiles } = get()
        const defaultUser = _defaultUsers[username]
        if (!defaultUser) return false

        const actualPassword = customPasswords[username] || defaultUser.password
        if (password !== actualPassword) return false

        const profile = userProfiles[username] || {}
        const { password: _, ...userData } = defaultUser
        set({ user: { ...userData, ...profile, username } })
        return true
      },
      logout: () => set({ user: null }),

      // Change password
      changePassword: (username, oldPassword, newPassword) => {
        const { _defaultUsers, customPasswords, addLog, user: currentUser } = get()
        const defaultUser = _defaultUsers[username]
        if (!defaultUser) return { success: false, error: 'User tidak ditemukan.' }

        const actualPassword = customPasswords[username] || defaultUser.password
        if (oldPassword !== actualPassword) return { success: false, error: 'Password lama salah.' }

        set((state) => ({
          customPasswords: { ...state.customPasswords, [username]: newPassword }
        }))

        addLog('SISTEM', `${currentUser?.name || username} mengganti password`, currentUser?.name)
        return { success: true }
      },

      // Update profile
      updateProfile: (username, profileData) => {
        const { addLog, user: currentUser } = get()

        set((state) => {
          const newProfiles = { ...state.userProfiles, [username]: { ...state.userProfiles[username], ...profileData } }

          // Collect unique bidang & seksi from all profiles for dropdown
          const allBidang = new Set(state.savedBidangOptions || [])
          const allSeksi = new Set(state.savedSeksiOptions || [])
          if (profileData.bidang) allBidang.add(profileData.bidang)
          if (profileData.seksi) allSeksi.add(profileData.seksi)

          // Also update current logged-in user
          const updatedUser = state.user?.username === username 
            ? { ...state.user, ...profileData }
            : state.user

          return {
            userProfiles: newProfiles,
            savedBidangOptions: [...allBidang],
            savedSeksiOptions: [...allSeksi],
            user: updatedUser,
          }
        })

        addLog('PROFIL', `${currentUser?.name || username} memperbarui data diri`, currentUser?.name)
        return { success: true }
      },

      // Action: Tambah Log Aktivitas
      addLog: (action, description, userName = null) => {
        const newLog = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
          timestamp: new Date().toISOString(),
          action,
          description,
          user: userName || get().user?.name || 'Sistem'
        };
        
        set((state) => ({
          systemLogs: [newLog, ...(state.systemLogs || [])],
          notifications: [newLog, ...(state.notifications || [])].slice(0, 20) // Keep last 20 notifications
        }))
      },

      // Initialize with imported data if empty
      importHistoricalData: () => {
        const current = get().daftarSurat
        
        // Map current data to ensure imported records have 'approved' status
        const updatedCurrent = current.map(s => 
          s.id.startsWith('imported-') ? { ...s, status: 'approved' } : s
        )

        const newIds = new Set(updatedCurrent.map(s => s.id))
        const toAdd = INITIAL_DATA.filter(s => !newIds.has(s.id))
        
        if (toAdd.length > 0 || JSON.stringify(current) !== JSON.stringify(updatedCurrent)) {
          set({ daftarSurat: [...updatedCurrent, ...toAdd] })
        }
      },

      // Toggle dark mode
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      // Toggle reduce animation
      toggleReduceAnimation: () => set((state) => ({ reduceAnimation: !state.reduceAnimation })),

      // Helper: Kirim notifikasi email via backend (Vercel API)
      sendNotification: async (to, subject, html, smtpId) => {
        try {
          const res = await fetch('/api/send-email', { // Relative path for Vercel
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'x-api-key': 'SURAT_SECRET_123_FIXME' // SECURITY: API Key
            },
            body: JSON.stringify({ to, subject, html, smtpId }),
          });
          const result = await res.json();
          if (!result.success) {
            toast.error(`Gagal kirim email: ${result.error || 'Server error'}`);
          }
          return result;
        } catch (err) {
          console.error('Gagal memanggil API email:', err);
          toast.error('Gagal menghubungkan ke server notifikasi. Pastikan "npm run server" sudah dijalankan.');
        }
      },

      // Action: ACC / Approve Request
      accSurat: async (id, smtpId) => {
        const { daftarSurat, sendNotification, addLog, user } = get()
        const target = daftarSurat.find(s => s.id === id)
        if (!target || target.status === 'approved') return

        const newNomor = generateNomor(daftarSurat, target.bidang || 'PERINDUSTRIAN')
        
        set((state) => ({
          daftarSurat: state.daftarSurat.map(s => 
            s.id === id ? { ...s, status: 'approved', nomorSurat: newNomor } : s
          )
        }))

        addLog('APPROVAL', `Menyetujui surat (Perihal: ${target.perihal}) dengan Nomor: ${newNomor}`, user?.name)

        // Notifikasi ke user yang mengajukan
        if (target.userEmail) {
          sendNotification(target.userEmail, 'Pengajuan Surat Disetujui (ACC)', `
            <h3>Kabar Baik!</h3>
            <p>Pengajuan nomor surat Anda telah <b>DISETUJUI</b>.</p>
            <p><b>Nomor Surat:</b> <span style="color: #10b981; font-weight: bold;">${newNomor}</span></p>
            <p><b>Perihal:</b> ${target.perihal}</p>
            <br/><p>Terima kasih.</p>
          `, smtpId);
        }
        
        return newNomor
      },

      // Action: Tolak Request
      tolakSurat: async (id, smtpId) => {
        const { daftarSurat, sendNotification, addLog, user } = get()
        const target = daftarSurat.find(s => s.id === id)
        if (!target) return

        set((state) => ({
          daftarSurat: state.daftarSurat.map(s => 
            s.id === id ? { ...s, status: 'rejected' } : s
          )
        }))

        addLog('PENOLAKAN', `Menolak surat (Perihal: ${target.perihal}) dari seksi ${target.seksi}`, user?.name)

        // Notifikasi ke user yang mengajukan
        if (target.userEmail) {
          sendNotification(target.userEmail, 'Pengajuan Surat Ditolak', `
            <h3>Pemberitahuan</h3>
            <p>Mohon maaf, pengajuan nomor surat Anda telah <b>DITOLAK</b>.</p>
            <p><b>Perihal:</b> ${target.perihal}</p>
            <p>Silakan hubungi Super Admin untuk informasi lebih lanjut.</p>
          `, smtpId);
        }
      },

      // Generate nomor surat baru (for preview/admin)
      generateNomor: (bidang) => {
        const { daftarSurat } = get()
        return generateNomor(daftarSurat, bidang)
      },

      // Tambah surat baru (as pending request)
      tambahSurat: (dataSurat) => {
        const { addLog, user } = get()
        set((state) => ({
          daftarSurat: [
            { ...dataSurat, status: dataSurat.status || 'pending' }, 
            ...state.daftarSurat
          ],
        }))
        addLog('PENGAJUAN', `Mengajukan surat baru: ${dataSurat.perihal}`, user?.name)
      },

      // Hapus surat
      hapusSurat: (id) => {
        set((state) => ({
          daftarSurat: state.daftarSurat.filter((s) => s.id !== id),
        }))
      },

      // Reset semua
      resetSemua: () => {
        set({ daftarSurat: [] })
      },

      // Hapus semua log
      clearLogs: () => {
        set({ systemLogs: [] })
      },

      // Hapus notifikasi saja
      clearNotifications: () => {
        set({ notifications: [] })
      },
    }),
    {
      name: STORAGE_KEY,
    }
  )
)

export default useSuratStore
