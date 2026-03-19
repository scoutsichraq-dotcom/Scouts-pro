import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, Sparkles } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  colorClass?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  colorClass = "from-emerald-500 to-teal-500",
  trend
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="relative group cursor-default"
    >
      {/* Glass Panel */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] transition-all duration-500 group-hover:bg-white/10 group-hover:border-white/20 shadow-xl" />
      
      {/* Dynamic Glow - Left Side */}
      <div className={`absolute -left-10 -bottom-10 w-48 h-48 bg-gradient-to-br ${colorClass} opacity-10 blur-[60px] group-hover:opacity-30 group-hover:scale-150 transition-all duration-1000 rounded-full`} />
      
      {/* Large Background Icon */}
      {Icon && (
        <div className={`absolute -bottom-6 -right-6 opacity-[0.03] group-hover:opacity-[0.1] transition-all duration-700 pointer-events-none transform rotate-12 group-hover:rotate-0 group-hover:scale-125 text-white`}>
          <Icon size={140} strokeWidth={1} />
        </div>
      )}

      {/* Magical Glow Orb - Right Side */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${colorClass} opacity-0 group-hover:opacity-20 blur-[40px] transition-all duration-700 rounded-full`} />
      
      {/* Animated Sparkles */}
      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Sparkles size={16} className="text-white/40" />
        </motion.div>
      </div>

      <div className="relative p-7 flex items-center justify-between z-10">
        <div className="space-y-2">
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">{label}</p>
          <div className="flex items-baseline gap-3">
            <motion.h4 
              key={value}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-black text-white tabular-nums tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]"
            >
              {value}
            </motion.h4>
            {trend && (
              <motion.span 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`text-[10px] font-black px-2.5 py-1 rounded-xl border ${
                  trend.isPositive 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}
              >
                {trend.isPositive ? '+' : ''}{trend.value}
              </motion.span>
            )}
          </div>
        </div>

        {Icon && (
          <div className={`relative group/icon p-4 rounded-2xl bg-white/5 border border-white/10 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] overflow-hidden`}>
            {/* Icon Background Glow */}
            <div className={`absolute inset-0 bg-gradient-to-br ${colorClass} opacity-20 group-hover:opacity-40 transition-opacity duration-500`} />
            
            {/* Shimmer Effect */}
            <motion.div 
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none"
            />

            <Icon size={28} strokeWidth={2} className="relative z-10 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
          </div>
        )}
      </div>

      {/* Decorative accent */}
      <div className={`absolute left-6 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b ${colorClass} rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500`} />
    </motion.div>
  );
};
