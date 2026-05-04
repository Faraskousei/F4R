import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import { motion } from 'framer-motion'

const data = [
  { v: 30 }, { v: 45 }, { v: 35 }, { v: 60 }, { v: 40 }, { v: 75 }, { v: 60 }
]

export default function PerformanceCard({ stats, setActivePage }) {
  return (
    <div className="card-ref p-6 flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-[#5e5873] mb-4">Performa Bulan Ini</h3>
          <div className="flex items-baseline gap-2">
            <h4 className="text-3xl font-extrabold text-[#7367f0]">{stats.processed}</h4>
            <span className="text-[11px] font-medium text-[#b9b9c3]">Surat Selesai</span>
          </div>
          <p className="text-[11px] font-bold text-[#b9b9c3] mt-1">Target: 60 surat</p>
        </div>

        <div className="h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line type="monotone" dataKey="v" stroke="#7367f0" strokeWidth={3} dot={false} />
              <Tooltip 
                contentStyle={{ border: 'none', borderRadius: '8px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', fontSize: '10px' }}
                labelStyle={{ display: 'none' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-3 pt-6">
        <button 
          onClick={() => setActivePage('pengajuan')}
          className="w-full py-2.5 bg-[#7367f0] text-white text-[11px] font-bold rounded-lg shadow-[0_8px_25px_-8px_#7367f0] hover:shadow-[0_12px_25px_-8px_#7367f0] transition-all uppercase tracking-wider"
        >
          Buat Pengajuan
        </button>
        <button 
          onClick={() => setActivePage('rekap')}
          className="w-full py-2.5 bg-white border border-[#7367f0] text-[#7367f0] text-[11px] font-bold rounded-lg hover:bg-[#7367f01a] transition-all uppercase tracking-wider"
        >
          Lihat Detail
        </button>
      </div>
    </div>
  )
}
