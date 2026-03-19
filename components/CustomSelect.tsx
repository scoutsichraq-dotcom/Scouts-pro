
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  subLabel?: string;
  variant?: 'default' | 'minimal';
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'اختر...',
  required = false,
  disabled = false,
  className = '',
  subLabel,
  variant = 'default'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option: string) => {
    if (!disabled) {
      onChange(option);
      setIsOpen(false);
    }
  };

  const baseButtonStyles = "w-full flex items-center justify-between outline-none transition-all duration-300 text-right";
  
  const variantStyles = variant === 'minimal' 
    ? `bg-transparent hover:bg-white/5 text-xs font-black rounded-xl px-3 py-2 ${isOpen ? 'text-violet-400' : 'text-zinc-400'}`
    : `glass-input rounded-2xl p-4 ${isOpen ? 'border-violet-500 ring-4 ring-violet-500/10 shadow-2xl' : 'hover:border-zinc-500'}`;

  return (
    <div className={`flex flex-col gap-2.5 group relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-black text-zinc-500 uppercase tracking-widest group-focus-within:text-violet-400 transition-colors flex items-center gap-1.5 px-1">
          {label} {required && <span className="text-rose-500 text-lg leading-none">*</span>}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            ${baseButtonStyles}
            ${variantStyles}
            ${disabled ? 'opacity-50 cursor-not-allowed bg-zinc-900/50' : 'cursor-pointer'}
            ${!value && variant !== 'minimal' ? 'text-zinc-500' : ''}
            ${value && variant !== 'minimal' ? 'text-white font-black' : ''}
          `}
        >
          <span className="truncate block">{value || placeholder}</span>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronDown 
              size={variant === 'minimal' ? 14 : 18} 
              className={isOpen ? 'text-violet-500' : 'text-zinc-500'} 
            />
          </motion.div>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute z-[100] w-full min-w-[160px] mt-3 bg-zinc-900/95 backdrop-blur-3xl border border-white/5 rounded-2xl shadow-2xl max-h-72 overflow-y-auto scrollbar-thin ring-1 ring-white/10 p-2"
            >
              {options.length > 0 ? (
                options.map((option) => (
                  <motion.div
                    key={option}
                    whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                    onClick={() => handleSelect(option)}
                    className={`
                      px-4 py-3 rounded-xl cursor-pointer text-sm flex items-center justify-between transition-all mb-1 last:mb-0
                      ${option === value ? 'bg-violet-500/10 text-violet-400 font-black' : 'text-zinc-400 hover:text-white'}
                    `}
                  >
                    <span className="truncate">{option}</span>
                    {option === value && <Check size={16} className="text-violet-500 shrink-0 ml-2" />}
                  </motion.div>
                ))
              ) : (
                <div className="p-4 text-center text-zinc-600 font-bold text-xs">لا توجد خيارات</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {subLabel && <span className="text-[10px] text-zinc-600 font-bold px-1">{subLabel}</span>}
    </div>
  );
};
