import { motion } from 'framer-motion'

export default function StatMiniCard({ label, value, icon: Icon, color = "emerald" }) {
  const colorMap = {
    emerald: "bg-emerald-50 text-emerald-500",
    blue: "bg-blue-50 text-blue-500",
    amber: "bg-amber-50 text-amber-500",
    violet: "bg-violet-50 text-violet-500",
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="card-light p-5 rounded-2xl flex items-center gap-4"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xl font-bold text-slate-800 leading-none">{value}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">{label}</p>
      </div>
    </motion.div>
  )
}
