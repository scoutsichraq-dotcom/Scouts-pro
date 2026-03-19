import React, { useEffect, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CategoryCardProps {
  title: string;
  icon: LucideIcon;
  totalCount: number;
  availableCount: number;
  borrowedCount?: number;
  damagedCount?: number;
  lowStockThreshold?: number;
  onClick: () => void;
  colorClass: string;
}

const AnimatedNumber = ({ value, color }: { value: number; color: string }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDisplayValue(value);
    }, 100);
    return () => clearTimeout(timeout);
  }, [value]);

  return (
    <motion.span
      key={value}
      initial={{ y: 10, opacity: 0, filter: 'blur(10px)' }}
      animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
      className={`text-3xl font-black ${color} tabular-nums drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]`}
    >
      {displayValue}
    </motion.span>
  );
};

export const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  icon: Icon,
  totalCount,
  availableCount,
  borrowedCount = 0,
  damagedCount = 0,
  lowStockThreshold = 5,
  onClick,
  colorClass
}) => {
  const isLowStock = availableCount > 0 && availableCount <= lowStockThreshold;
  const isOutOfStock = availableCount === 0 && totalCount > 0;

  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 hover:bg-white/10 transition-all cursor-pointer group relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
    >
      {/* Magical Background Glows */}
      <div className={`absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br ${colorClass} opacity-20 rounded-full blur-[100px] transition-all duration-1000 group-hover:opacity-40 group-hover:scale-125`}></div>
      <div className={`absolute -bottom-20 -left-20 w-64 h-64 bg-gradient-to-tr ${colorClass} opacity-10 rounded-full blur-[100px] transition-all duration-1000 group-hover:opacity-30 group-hover:scale-125`}></div>

      {/* Large subtle background icon */}
      <div className="absolute -bottom-10 -left-10 opacity-[0.04] group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none transform -rotate-12 group-hover:rotate-0 group-hover:scale-110">
        <Icon size={200} strokeWidth={1} />
      </div>

      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-white transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]`}>
          <Icon size={36} strokeWidth={1.5} />
        </div>
        
        <AnimatePresence>
          {(isLowStock || isOutOfStock) && (
            <motion.span 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`text-[11px] uppercase tracking-[0.2em] font-black px-4 py-2 rounded-xl shadow-lg ${isOutOfStock ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-rose-500/10' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-amber-500/10'}`}
            >
              {isOutOfStock ? 'نفد المخزون' : 'مخزون منخفض'}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <h3 className="text-3xl font-black text-white mb-8 relative z-10 tracking-tight group-hover:translate-x-2 transition-transform duration-500">
        {title}
      </h3>

      <div className="grid grid-cols-2 gap-5 relative z-10">
        <div className="bg-white/5 rounded-[1.5rem] p-5 border border-white/5 backdrop-blur-md group-hover:bg-white/10 transition-all duration-500 group-hover:border-white/20">
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-2 font-black">المتوفر</p>
          <div className="flex items-baseline gap-1">
            <AnimatedNumber value={availableCount} color="text-emerald-400" />
            <span className="text-zinc-600 text-xs font-bold">وحدة</span>
          </div>
        </div>
        <div className="bg-white/5 rounded-[1.5rem] p-5 border border-white/5 backdrop-blur-md group-hover:bg-white/10 transition-all duration-500 group-hover:border-white/20">
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-2 font-black">الإجمالي</p>
          <div className="flex items-baseline gap-1">
            <AnimatedNumber value={totalCount} color="text-white" />
            <span className="text-zinc-600 text-xs font-bold">وحدة</span>
          </div>
        </div>
        
        {(borrowedCount > 0 || damagedCount > 0) && (
          <div className="col-span-2 grid grid-cols-2 gap-5 mt-2">
            {borrowedCount > 0 && (
              <div className="bg-blue-500/5 rounded-[1.5rem] p-5 border border-blue-500/10 backdrop-blur-md group-hover:bg-blue-500/10 transition-all duration-500">
                <p className="text-[11px] uppercase tracking-[0.2em] text-blue-400/60 mb-2 font-black">معار/موزع</p>
                <div className="flex items-baseline gap-1">
                  <AnimatedNumber value={borrowedCount} color="text-blue-400" />
                </div>
              </div>
            )}
            {damagedCount > 0 && (
              <div className="bg-rose-500/5 rounded-[1.5rem] p-5 border border-rose-500/10 backdrop-blur-md group-hover:bg-rose-500/10 transition-all duration-500">
                <p className="text-[11px] uppercase tracking-[0.2em] text-rose-400/60 mb-2 font-black">تالف</p>
                <div className="flex items-baseline gap-1">
                  <AnimatedNumber value={damagedCount} color="text-rose-400" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom decorative line */}
      <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${colorClass} w-0 group-hover:w-full transition-all duration-700`}></div>
    </motion.div>
  );
};
