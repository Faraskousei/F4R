import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

export default function DistributionDonut({ data }) {
  const COLORS = ['#7367f0', '#28c76f', '#00cfe8', '#ff9f43', '#ea5455']

  return (
    <div className="card-ref p-6 flex flex-col h-full min-h-[300px]">
      <h3 className="text-sm font-bold text-[#5e5873] mb-2">Distribusi Surat</h3>
      <p className="text-[11px] font-medium text-[#b9b9c3] mb-6">Distribusi bulan ini</p>
      
      <div className="flex-1 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={70}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', fontSize: '11px' }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-10">
          <p className="text-2xl font-extrabold text-[#5e5873]">100%</p>
          <p className="text-[10px] font-bold text-[#b9b9c3] uppercase">Seksi</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4">
        {data.slice(0, 4).map((item, idx) => (
          <div key={item.name} className="flex items-center gap-2 truncate">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
            <span className="text-[10px] font-bold text-[#b9b9c3] uppercase truncate">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
