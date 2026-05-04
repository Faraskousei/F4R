import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function ActivityChart({ data }) {
  return (
    <div className="card-ref p-8 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-[#5e5873]">Aktivitas Surat</h3>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-[#7367f0]" />
             <span className="text-[11px] font-medium text-[#b9b9c3]">Pengajuan</span>
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-[#ff9f43]" />
             <span className="text-[11px] font-medium text-[#b9b9c3]">Disetujui</span>
           </div>
        </div>
      </div>
      
      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#b9b9c3', fontSize: 11 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#b9b9c3', fontSize: 11 }}
            />
            <Tooltip 
              cursor={{ fill: '#f5f6f8' }}
              contentStyle={{ border: 'none', borderRadius: '8px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', fontSize: '12px' }}
            />
            <Bar dataKey="Pengajuan" fill="#7367f0" radius={[3, 3, 0, 0]} barSize={12} />
            <Bar dataKey="Disetujui" fill="#ff9f43" radius={[3, 3, 0, 0]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
