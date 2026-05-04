import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../utils/cn'

function StatCard({ label, value, icon: Icon, color = 'primary' }) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10 border-primary/10',
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/10',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/10',
    purple: 'text-purple-500 bg-purple-500/10 border-purple-500/10',
  }

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="card-base p-6 flex items-center justify-between group"
    >
      <div className="min-w-0 flex-1 pr-4">
        <p className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1">{label}</p>
        <h3 className={cn(
          "font-bold text-main tracking-tight leading-tight break-all",
          value.toString().length > 14 ? "text-base" : value.toString().length > 7 ? "text-lg" : "text-2xl"
        )}>
          {value}
        </h3>
      </div>
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300", colorClasses[color])}>
        <Icon size={24} />
      </div>
    </motion.div>
  )
}

export default React.memo(StatCard)
