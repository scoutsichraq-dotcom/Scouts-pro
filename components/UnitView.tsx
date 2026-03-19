
import React, { useState, useEffect, useCallback } from 'react';
import { Unit, Member } from '../types';
import { DEFAULT_UNITS_DATA, getSubUnitType } from '../constants';
import { UnitDetailModal } from './UnitDetailModal';
import { Flag, Sparkles, Plus, Crown, FileSpreadsheet, Tent, Quote, CalendarClock } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel } from '../services/exportService';

interface UnitViewProps {
  members: Member[];
}

export const UnitView: React.FC<UnitViewProps> = ({ members }) => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  // Load Units - only run once on mount
  useEffect(() => {
    const storedUnits = localStorage.getItem('scouts-pro-units-v4'); // Increment version to force refresh
    if (storedUnits) {
      setUnits(JSON.parse(storedUnits));
    } else {
      setUnits(DEFAULT_UNITS_DATA);
      localStorage.setItem('scouts-pro-units-v4', JSON.stringify(DEFAULT_UNITS_DATA));
    }
  }, []);

  const handleSaveUnit = useCallback((updatedUnit: Unit) => {
    setUnits(prevUnits => {
        let newUnits;
        const exists = prevUnits.find(u => u.id === updatedUnit.id);
        
        if (exists) {
            newUnits = prevUnits.map(u => u.id === updatedUnit.id ? updatedUnit : u);
        } else {
            newUnits = [...prevUnits, updatedUnit];
        }
        
        // Use a timeout to push to localStorage to avoid blocking the main thread during render
        setTimeout(() => {
             localStorage.setItem('scouts-pro-units-v4', JSON.stringify(newUnits));
        }, 0);
        return newUnits;
    });
    setSelectedUnit(null);
  }, []);

  const handleAddUnit = useCallback(() => {
      const newUnit: Unit = {
          id: `u_custom_${Date.now()}`,
          name: '',
          ageGroup: '',
          color: '#10b981', // Default Emerald
          status: 'active',
          motto: '',
          cry: '',
          subUnits: [],
          meetings: [],
          description: '',
          meetingTime: '',
          meetingLocation: '',
          minAge: 0,
          maxAge: 0,
          gender: 'mixed',
          openedDate: new Date().toISOString().split('T')[0],
          email: '',
          phone: ''
      };
      setSelectedUnit(newUnit);
  }, []);

  // Using simple lookup for performance
  const getLeaderName = useCallback((id?: string) => {
      if (!id) return 'منصب شاغر';
      return members.find(m => m.id === id)?.fullName || 'غير معروف';
  }, [members]);

  return (
    <div className="flex flex-col min-h-full gap-8 animate-fade-in pb-10 relative font-sans">
      
      {/* Dynamic Ambient Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04] pointer-events-none mix-blend-overlay"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-64 bg-violet-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 relative z-10 px-2">
          <div className="text-right space-y-2">
              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4 mb-2"
              >
                  <div className="relative group">
                    <div className="absolute inset-0 bg-violet-500/20 blur-xl rounded-full group-hover:bg-violet-500/40 transition-all duration-700 animate-pulse"></div>
                    <div className="relative p-3.5 bg-zinc-900/80 backdrop-blur-xl rounded-2xl text-violet-400 border border-white/10 shadow-2xl transform group-hover:rotate-12 transition-transform duration-500">
                        <Tent size={32} strokeWidth={2.5} />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] flex items-center gap-3">
                        الوحدات الكشفية
                        <motion.span
                          animate={{ rotate: [0, 15, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Sparkles size={24} className="text-amber-400" />
                        </motion.span>
                    </h1>
                    <div className="h-1 w-24 bg-gradient-to-l from-violet-500 to-transparent rounded-full mt-1"></div>
                  </div>
              </motion.div>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-zinc-400 font-bold flex items-center gap-3 pr-1 text-sm md:text-base"
              >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  إدارة الهيكل التنظيمي والفرق • <span className="text-violet-400 font-black bg-violet-500/10 px-3 py-0.5 rounded-lg border border-violet-500/20">{units.length} وحدات</span>
              </motion.p>
          </div>

          <div className="flex flex-col sm:flex-row gap-8 w-full md:w-auto mt-12 md:mt-0">
              {/* Export Units Button - The "Stealth Luxury" Masterpiece */}
              <motion.button 
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const data = units.map(u => ({
                    'اسم الوحدة': u.name,
                    'الفئة العمرية': u.ageGroup,
                    'الحالة': u.status === 'active' ? 'نشطة' : 'مجمدة',
                    'شعار الوحدة': u.motto,
                    'عدد الأعضاء': members.filter(m => m.unit === u.name).length,
                    'عدد الفروع': u.subUnits?.length || 0
                  }));
                  exportToExcel(data, 'قائمة_الوحدات_الكشفية', 'قائمة الوحدات الكشفية');
                }}
                className="group relative px-10 py-5 rounded-[2.5rem] font-bold text-sm overflow-hidden transition-all duration-700 w-full sm:w-auto min-h-[72px] flex items-center justify-center"
              >
                {/* Deep Cosmic Background */}
                <div className="absolute inset-0 bg-[#050505]" />
                
                {/* Subtle Animated Gradient Core */}
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 180, 360],
                    opacity: [0.2, 0.4, 0.2]
                  }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0deg,#4c1d95_90deg,transparent_180deg,#7c3aed_270deg,transparent_360deg)] opacity-30 blur-3xl"
                />

                {/* Glass Rim Highlight */}
                <div className="absolute inset-0 rounded-[2.5rem] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] group-hover:border-violet-500/30 transition-colors duration-500" />
                
                {/* Shimmer Beam */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer" />
                </div>

                <div className="relative flex items-center justify-center gap-6 text-zinc-400 group-hover:text-white transition-colors duration-700">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-violet-500/20 blur-2xl rounded-full scale-0 group-hover:scale-150 transition-transform duration-700 opacity-0 group-hover:opacity-100"></div>
                    <div className="p-3 bg-white/5 rounded-2xl border border-white/5 group-hover:border-violet-500/30 transition-all duration-500 shadow-inner">
                      <FileSpreadsheet size={26} strokeWidth={1} className="group-hover:rotate-12 transition-transform duration-500" />
                    </div>
                  </div>
                  <div className="flex flex-col items-start text-right">
                    <span className="text-base font-black tracking-[0.15em] uppercase bg-clip-text text-transparent bg-gradient-to-l from-zinc-200 to-zinc-500 group-hover:from-white group-hover:to-violet-200 transition-all duration-700">تصدير البيانات</span>
                    <span className="text-[10px] opacity-40 font-bold tracking-[0.3em] -mt-1 uppercase">System Archive</span>
                  </div>
                </div>
              </motion.button>

              {/* Add Unit Button - The "Ethereal Core" Masterpiece */}
              <motion.button 
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAddUnit}
                className="group relative px-12 py-5 rounded-[2.5rem] font-black overflow-hidden transition-all duration-700 w-full sm:w-auto min-h-[72px] shadow-[0_25px_60px_rgba(139,92,246,0.25)] hover:shadow-[0_35px_80px_rgba(139,92,246,0.45)]"
              >
                {/* Deep Cosmic Background */}
                <div className="absolute inset-0 bg-[#0c0c0e]"></div>
                
                {/* Rotating Conic Gradient Beam */}
                <motion.div 
                  animate={{ 
                    rotate: [0, 360]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0deg,#8b5cf6_90deg,transparent_180deg,#d946ef_270deg,transparent_360deg)] opacity-60 group-hover:opacity-100 blur-2xl"
                />

                {/* Liquid Mesh Overlay */}
                <div className="absolute inset-0 opacity-40 mix-blend-soft-light bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)] animate-pulse-slow"></div>
                
                {/* Floating Light Particles */}
                <motion.div 
                  animate={{ 
                    scale: [1, 1.4, 1],
                    opacity: [0.2, 0.5, 0.2],
                    x: [0, 10, 0],
                    y: [0, -10, 0]
                  }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"
                />

                <div className="relative flex items-center justify-center gap-6 text-white">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white/40 blur-3xl rounded-full animate-pulse"></div>
                    <div className="relative bg-white/10 p-3.5 rounded-2xl backdrop-blur-md border border-white/30 group-hover:rotate-180 transition-transform duration-1000 shadow-[inset_0_0_20px_rgba(255,255,255,0.2)]">
                      <Plus size={28} className="text-white" strokeWidth={3} />
                    </div>
                  </div>
                  <div className="flex flex-col items-start leading-none text-right">
                    <span className="text-2xl tracking-tighter font-black drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)]">إضافة وحدة</span>
                    <span className="text-[11px] opacity-80 font-black uppercase tracking-[0.5em] mt-2 text-violet-100">Create New</span>
                  </div>
                </div>

                {/* Glass Rim Highlight */}
                <div className="absolute inset-0 border border-white/20 rounded-[2.5rem] pointer-events-none group-hover:border-white/40 transition-colors duration-700 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"></div>
                
                {/* Internal Shimmer Beam */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 animate-shimmer" />
                </div>
              </motion.button>
          </div>
      </div>

      {/* Masterpiece Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 2xl:gap-6 relative z-10">
          {units.map((unit) => {
              // Quick calc for card display - lightweight
              const memberCount = members.filter(m => m.unit === unit.name).length;
              const subUnitCount = unit.subUnits?.length || 0;
              const leaderName = getLeaderName(unit.leaderId);
              const subUnitTypeName = getSubUnitType(unit.name || '');
              
              return (
                <div 
                    key={unit.id} 
                    onClick={() => setSelectedUnit(unit)}
                    className="group relative min-h-[340px] cursor-pointer"
                >
                    {/* Card Container with Glassmorphism & Fantasy Effects */}
                    <div className="relative h-full bg-zinc-900/40 backdrop-blur-xl rounded-[2rem] overflow-hidden border border-white/5 transition-all duration-500 group-hover:border-white/20 group-hover:-translate-y-2 group-hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)]">
                        
                        {/* 0. Imaginative Background Pattern & Noise */}
                        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none mix-blend-overlay"></div>
                        {unit.bgPattern && (
                            <div 
                                className="absolute inset-0 opacity-[0.1] group-hover:opacity-20 transition-opacity duration-700 pointer-events-none mix-blend-screen"
                                style={{ background: unit.bgPattern }}
                            ></div>
                        )}

                        {/* Watermark Logo Text - Fantasy Style */}
                        {unit.logoText && (
                            <div className="absolute -bottom-8 -left-8 text-[5rem] md:text-[6rem] font-black text-white/[0.02] pointer-events-none select-none whitespace-nowrap rotate-12 z-0 font-serif tracking-tighter transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6 origin-bottom-left mix-blend-overlay">
                                {unit.logoText}
                            </div>
                        )}

                        {/* 1. Dynamic Atmosphere (The Glow) - Enhanced */}
                        <div 
                            className="absolute -right-20 -top-20 w-96 h-96 rounded-full blur-[120px] opacity-20 group-hover:opacity-30 transition-all duration-700 mix-blend-screen animate-pulse-slow"
                            style={{ backgroundColor: unit.color }}
                        ></div>
                         <div 
                            className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full blur-[100px] opacity-10 group-hover:opacity-20 transition-all duration-700 mix-blend-screen"
                            style={{ backgroundColor: unit.color }}
                        ></div>

                        {/* 2. Content Layout - Compact & Elegant */}
                        <div className="relative h-full flex flex-col p-6 z-10">
                            
                            {/* Top: Header & Status */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 relative overflow-hidden border border-white/5 group-hover:border-white/20">
                                    <div className="absolute inset-0 opacity-30" style={{ backgroundColor: unit.color }}></div>
                                    {unit.logoUrl && unit.logoUrl.trim() !== "" ? (
                                        <img src={unit.logoUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    ) : (
                                        <Flag size={28} style={{ color: unit.color }} className="drop-shadow-lg relative z-10" />
                                    )}
                                </div>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black backdrop-blur-md border border-white/5 ${
                                    unit.status === 'active' 
                                    ? 'bg-emerald-500/10 text-emerald-400' 
                                    : 'bg-red-500/10 text-red-400'
                                }`}>
                                    {unit.status === 'active' ? 'نشطة' : 'مجمدة'}
                                </span>
                            </div>

                            {/* Middle: Title & Identity */}
                            <div className="mb-auto space-y-3">
                                <div>
                                    <h3 className="text-2xl md:text-3xl font-black text-white leading-tight mb-1 group-hover:translate-x-1 transition-transform truncate drop-shadow-lg">{unit.name || 'وحدة جديدة'}</h3>
                                    <p className="text-xs font-bold text-zinc-400 flex items-center gap-2 opacity-80 truncate">
                                        <span className="w-1.5 h-1.5 rounded-full shrink-0 shadow-[0_0_10px]" style={{backgroundColor: unit.color, boxShadow: `0 0 10px ${unit.color}`}}></span>
                                        {unit.ageGroup || 'غير محدد'}
                                    </p>
                                </div>

                                {/* Motto Section - Glass Pill */}
                                <div className="relative py-2.5 px-3 rounded-xl bg-white/5 border border-white/5 overflow-hidden group-hover:bg-white/10 transition-colors">
                                    <div className="flex items-start gap-2">
                                        <Quote size={14} className="text-white/40 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-white/90 italic leading-relaxed">"{unit.motto}"</p>
                                            <p className="text-[9px] text-zinc-400 mt-0.5 font-medium opacity-70">{unit.cry}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Leader & Time - Compact Row */}
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="bg-white/5 rounded-xl p-1.5 pr-2 pl-3 flex items-center gap-2 border border-white/5 flex-1 min-w-0">
                                        <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center shrink-0 border border-white/10">
                                            <Crown size={10} className="text-amber-400" />
                                        </div>
                                        <div className="overflow-hidden">
                                            <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider">القائد</p>
                                            <p className="text-[10px] font-bold text-white truncate">{leaderName}</p>
                                        </div>
                                    </div>
                                    
                                    {unit.meetingTime && (
                                        <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/5 text-zinc-400 group-hover:text-white transition-colors" title={unit.meetingTime}>
                                            <CalendarClock size={14} />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Bottom: Stats - Minimalist */}
                            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/5">
                                <div className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-white/5 transition-colors">
                                    <span className="text-xl font-black text-white leading-none">{memberCount}</span>
                                    <span className="text-[9px] text-zinc-500 font-bold mt-1">عضو</span>
                                </div>
                                <div className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-white/5 transition-colors">
                                    <span className="text-xl font-black text-white leading-none">{subUnitCount}</span>
                                    <span className="text-[9px] text-zinc-500 font-bold mt-1">{subUnitTypeName}</span>
                                </div>
                            </div>
                        </div>

                        {/* 3. Decorative Border Glow on Hover */}
                        <div 
                            className="absolute inset-0 border-2 border-transparent rounded-[2.5rem] transition-colors duration-500 pointer-events-none"
                        ></div>
                        <div 
                            className="absolute bottom-0 left-0 w-full h-1.5 transition-all duration-500 transform scale-x-0 group-hover:scale-x-100 origin-left"
                            style={{ backgroundColor: unit.color }}
                        ></div>
                    </div>
                </div>
              );
          })}
      </div>

      {selectedUnit && (
          <UnitDetailModal 
              unit={selectedUnit} 
              members={members} 
              onClose={() => setSelectedUnit(null)} 
              onSave={handleSaveUnit} 
          />
      )}
    </div>
  );
};
