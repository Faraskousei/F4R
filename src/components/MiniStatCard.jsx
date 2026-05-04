import { BarChart, Bar, ResponsiveContainer, LineChart, Line } from 'recharts'
import { motion } from 'framer-motion'

const barData = [
  { v: 10 }, { v: 15 }, { v: 8 }, { v: 20 }, { v: 12 }, { v: 18 }, { v: 14 }
]

const lineData = [
  { v: 5 }, { v: 12 }, { v: 8 }, { v: 15 }, { v: 10 }, { v: 22 }, { v: 15 }
]

export default function MiniStatCard({ label, value, type = 'bar', color = '#7367f0' }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="card-ref p-5 flex flex-col justify-between min-h-[120px]"
    >
      <div>
        <h4 className="text-sm font-bold text-[#5e5873]">{label}</h4>
        <p className="text-xl font-extrabold text-[#5e5873] mt-1">{value}</p>
      </div>

      <div className="h-10 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={barData}>
              <Bar dataKey="v" fill={color} radius={[2, 2, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={lineData}>
              <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
