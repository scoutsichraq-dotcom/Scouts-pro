
import React, { useMemo } from 'react';
import { Member, Role, ViewState, Equipment, Uniform } from '../types';
import { DEFAULT_UNITS_DATA } from '../constants';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, XAxis, Tooltip, AreaChart, Area, BarChart, Bar, CartesianGrid 
} from 'recharts';
import { 
  Users, Activity, Wallet, ShieldCheck, FileSpreadsheet, 
  Calendar, Star, Award, Zap, UserPlus, Cake, Package, Shirt, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import { MemberName } from './MemberName';
import { StatCard } from './StatCard';

interface StatsViewProps {
  members: Member[];
  equipment?: Equipment[];
  uniforms?: Uniform[];
  onNavigate?: (view: ViewState) => void;
}



const getAge = (dobString: string) => {
  if (!dobString) return 0;
  const today = new Date();
  const dob = new Date(dobString);
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const unit = DEFAULT_UNITS_DATA.find(u => u.name === data.name);
    return (
      <div className="glass-panel p-4 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl bg-black/40">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-3 h-3 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ backgroundColor: unit?.color || '#fff' }}></div>
          <p className="font-black text-white text-lg">{label}</p>
        </div>
        <div className="flex items-end gap-2">
          <p className="text-3xl font-black" style={{ color: unit?.color || '#fff' }}>{payload[0].value}</p>
          <p className="text-zinc-400 text-sm mb-1 font-bold">عضو</p>
        </div>
      </div>
    );
  }
  return null;
};

const FantasyInventoryCard = ({ title, total, available, icon: Icon, color }: { title: string; total: number; available: number; icon: any; color: string }) => {
  const percentage = total > 0 ? (available / total) * 100 : 0;
  
  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -5 }}
      className="glass-panel p-8 rounded-[2.5rem] relative overflow-hidden group bg-zinc-900/40 backdrop-blur-xl border border-white/10"
    >
      {/* Magical Glow */}
      <div className={`absolute -top-20 -right-20 w-64 h-64 bg-${color}-500/10 rounded-full blur-[100px] transition-all duration-1000 group-hover:bg-${color}-500/20 group-hover:scale-125`}></div>
      
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div className="text-right">
          <div className="text-4xl font-black text-white tabular-nums tracking-tighter">
            {available} <span className="text-zinc-600 text-lg">/ {total}</span>
          </div>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">وحدة متوفرة</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-left">
            <h3 className="text-2xl font-black text-white">{title}</h3>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">نظرة عامة على المخزون</p>
          </div>
          <div className={`p-4 rounded-2xl bg-${color}-500/10 border border-${color}-500/20 text-${color}-400 shadow-lg shadow-${color}-500/5`}>
            <Icon size={32} />
          </div>
        </div>
      </div>

      {/* Magical Progress Bar */}
      <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`absolute inset-y-0 left-0 bg-${color}-500 rounded-full shadow-[0_0_20px_rgba(var(--${color}-rgb),0.5)]`}
        >
          {/* Animated Shine */}
          <motion.div 
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
          />
        </motion.div>
      </div>

      <div className="flex justify-between mt-4 text-[10px] font-black uppercase tracking-widest text-zinc-500">
        <span>المتوفر: {percentage.toFixed(1)}%</span>
        <span>الإجمالي: {total}</span>
      </div>
    </motion.div>
  );
};

export const StatsView: React.FC<StatsViewProps> = ({ members, equipment = [], uniforms = [], onNavigate }) => {
  // --- Core Statistics ---
  const totalMembers = members.length;
  const totalActivities = members.reduce((acc, curr) => acc + (curr.activities?.length || 0), 0);
  
  // Inventory Stats
  const equipmentStats = useMemo(() => {
    const total = equipment.reduce((sum, e) => sum + e.quantity, 0);
    const available = equipment.reduce((sum, e) => sum + e.availableQuantity, 0);
    return { total, available };
  }, [equipment]);

  const uniformStats = useMemo(() => {
    const total = uniforms.reduce((sum, u) => sum + u.quantity, 0);
    // For uniforms, we need to check distribution if available
    // For now, let's just use the total as available if we don't have distribution data here
    // But we should have it if we pass it from App.tsx
    return { total, available: total }; // Placeholder
  }, [uniforms]);
  // Financials
  const treasuryIncome = useMemo(() => 
    members.filter(m => m.isSubscriptionPaid).reduce((acc, m) => acc + m.subscriptionAmount, 0)
  , [members]);

  const transferredInsurance = useMemo(() => 
    members.filter(m => m.isInsurancePaid).reduce((acc, m) => acc + m.insuranceAmount, 0)
  , [members]);

  // --- Derived Data for Charts ---

  // 1. Role Distribution
  const roleData = useMemo(() => Object.values(Role).map(role => ({
    name: role,
    value: members.filter(m => m.role === role).length
  })).filter(d => d.value > 0), [members]);

  // 2. Age Distribution
  const ageData = useMemo(() => {
    const ageGroups = { 'أقل من 12': 0, '12-17': 0, '18-25': 0, '25+': 0 };
    members.forEach(m => {
      if(m.role === Role.Honorary) return;
      const age = getAge(m.dob);
      if (age < 12) ageGroups['أقل من 12']++;
      else if (age <= 17) ageGroups['12-17']++;
      else if (age <= 25) ageGroups['18-25']++;
      else ageGroups['25+']++;
    });
    
    return Object.keys(ageGroups).map(key => ({
      name: key,
      value: ageGroups[key as keyof typeof ageGroups]
    }));
  }, [members]);

  // 3. Unit Distribution
  const unitData = useMemo(() => {
    const units: Record<string, number> = {};
    members.forEach(m => {
      if (m.unit) {
        units[m.unit] = (units[m.unit] || 0) + 1;
      }
    });
    return Object.entries(units)
      .map(([name, value]) => {
        const unitInfo = DEFAULT_UNITS_DATA.find(u => u.name === name);
        return { name, value, color: unitInfo?.color || '#8b5cf6' };
      })
      .sort((a, b) => b.value - a.value);
  }, [members]);

  // 4. Gender Distribution
  const genderData = useMemo(() => {
    const genders = { 'ذكر': 0, 'أنثى': 0 };
    members.forEach(m => {
      if (m.gender === 'ذكر') genders['ذكر']++;
      else if (m.gender === 'أنثى') genders['أنثى']++;
    });
    return Object.entries(genders).map(([name, value]) => ({ name, value }));
  }, [members]);

  // 5. Upcoming Birthdays (Next 30 Days)
  const upcomingBirthdays = useMemo(() => {
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setDate(today.getDate() + 30);
    
    return members.filter(m => {
      if (!m.dob) return false;
      const dob = new Date(m.dob);
      const birthdayThisYear = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
      const birthdayNextYear = new Date(today.getFullYear() + 1, dob.getMonth(), dob.getDate());
      return (birthdayThisYear >= today && birthdayThisYear <= nextMonth) || 
             (birthdayNextYear >= today && birthdayNextYear <= nextMonth);
    }).sort((a, b) => {
       const dateA = new Date(a.dob);
       const dateB = new Date(b.dob);
       // Simple sort by month/day
       return (dateA.getMonth() * 100 + dateA.getDate()) - (dateB.getMonth() * 100 + dateB.getDate());
    }).slice(0, 5);
  }, [members]);

  // 6. Recent Joiners (Last 5)
  const recentJoiners = useMemo(() => {
    return [...members]
      .sort((a, b) => new Date(b.joinDate || '').getTime() - new Date(a.joinDate || '').getTime())
      .slice(0, 5);
  }, [members]);

  // --- Helper for Greetings ---
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    if (hour < 18) return 'مساء الخير';
    return 'ليلة سعيدة';
  };

  const currentDate = new Date().toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', numberingSystem: 'latn' });

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-12"
    >
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
         <div className="space-y-2">
            <motion.div variants={itemVariants} className="flex items-center gap-2 text-violet-400 font-bold text-xs bg-violet-500/10 px-3 py-1 rounded-full w-fit border border-violet-500/10">
                <Calendar size={14} />
                <span>{currentDate}</span>
            </motion.div>
            <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight">
              {getGreeting()}، <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500">أيها القائد</span>
            </motion.h1>
         </div>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="إجمالي الأعضاء" value={totalMembers.toLocaleString('en-US')} icon={Users} colorClass="from-violet-500 to-fuchsia-500" />
        <StatCard label="نشاطات الفوج" value={totalActivities.toLocaleString('en-US')} icon={Activity} colorClass="from-fuchsia-500 to-rose-500" />
        <StatCard label="خزينة الفوج" value={treasuryIncome.toLocaleString('en-US')} icon={Wallet} colorClass="from-amber-500 to-orange-500" />
        <StatCard label="التأمينات" value={transferredInsurance.toLocaleString('en-US')} icon={ShieldCheck} colorClass="from-indigo-500 to-blue-500" />
      </div>

      {/* Quick Actions - Fantastical Redesign */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
          <h2 className="text-xl font-black text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-3">
            <Sparkles size={20} className="text-violet-400" />
            الوصول السريع
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
        </div>
        
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Zap, label: 'تسجيل سريع', color: 'violet', action: () => onNavigate?.(ViewState.QuickAdd), isSpecial: true },
            { icon: Wallet, label: 'المالية', color: 'amber', action: () => onNavigate?.(ViewState.Finance) },
            { icon: Activity, label: 'النشاطات', color: 'fuchsia', action: () => onNavigate?.(ViewState.Activities) },
            { icon: FileSpreadsheet, label: 'تصدير البيانات', color: 'violet', action: () => alert('سيتم تصدير البيانات قريباً') },
          ].map((action, i) => (
            <motion.button
              key={i}
              onClick={action.action}
              whileHover={{ scale: 1.05, y: -10 }}
              whileTap={{ scale: 0.95 }}
              className={`relative group h-40 rounded-[2.5rem] overflow-hidden border transition-all duration-500 shadow-2xl ${
                action.isSpecial 
                ? "bg-black border-white/20 hover:border-violet-500/50" 
                : "border-white/10 bg-white/5 backdrop-blur-xl"
              }`}
            >
              {/* Rotating Border for Special Button */}
              {action.isSpecial && (
                <div className="absolute inset-0 p-[1px] pointer-events-none">
                  <div className="absolute inset-[-200%] animate-[spin_5s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,rgba(139,92,246,0.5)_25%,transparent_50%,rgba(217,70,239,0.5)_75%,transparent_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
              )}

              {/* Special Shimmer for Quick Registration */}
              {action.isSpecial && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/10 via-transparent to-fuchsia-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="absolute -inset-[100%] group-hover:animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent rotate-45 pointer-events-none" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.1),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </>
              )}
              {/* Large Background Icon */}
              <div className={`absolute -bottom-6 -right-6 opacity-[0.03] group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none transform rotate-12 group-hover:rotate-0 group-hover:scale-125 text-${action.color}-400`}>
                <action.icon size={180} strokeWidth={1} />
              </div>

              {/* Magical Glow */}
              <div className={`absolute -top-20 -left-20 w-40 h-40 bg-${action.color}-500/20 rounded-full blur-[80px] transition-all duration-1000 group-hover:opacity-40 group-hover:scale-150`}></div>

              <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 space-y-4">
                <div className={`p-4 rounded-2xl bg-${action.color}-500/10 border border-${action.color}-500/20 text-${action.color}-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg shadow-${action.color}-500/10`}>
                  <action.icon size={32} strokeWidth={1.5} />
                </div>
                <span className="text-lg font-black text-white tracking-tight group-hover:tracking-widest transition-all duration-500">
                  {action.label}
                </span>
              </div>

              {/* Bottom Accent */}
              <div className={`absolute bottom-0 left-0 w-0 h-1.5 bg-gradient-to-r from-${action.color}-500 to-${action.color}-300 group-hover:w-full transition-all duration-700`}></div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Inventory Overview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FantasyInventoryCard 
          title="مخزون العتاد" 
          total={equipmentStats.total} 
          available={equipmentStats.available} 
          icon={Package} 
          color="emerald" 
        />
        <FantasyInventoryCard 
          title="مخزون اللباس" 
          total={uniformStats.total} 
          available={uniformStats.available} 
          icon={Shirt} 
          color="blue" 
        />
      </div>

      {/* Main Charts Section - Bento Grid Style */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-8 glass-panel p-8 rounded-[2.5rem] relative overflow-hidden bg-zinc-900/40 backdrop-blur-xl border border-white/10">
            <h3 className="text-2xl font-black text-white mb-8">توزيع الأعضاء حسب الوحدات</h3>
            <div className="h-[300px] w-full outline-none">
                <ResponsiveContainer width="100%" height="100%" className="outline-none">
                    <BarChart data={unitData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }} className="outline-none">
                        <defs>
                            {unitData.map((entry, index) => (
                                <linearGradient key={`grad-${index}`} id={`colorU-${index}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={entry.color} stopOpacity={1}/>
                                    <stop offset="100%" stopColor={entry.color} stopOpacity={0.2}/>
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" opacity={0.05} vertical={false} />
                        <XAxis dataKey="name" stroke="#ffffff" opacity={0.5} tick={{fill: '#a1a1aa', fontSize: 12, fontWeight: 600}} tickLine={false} axisLine={false} dy={12} />
                        <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                        <Bar dataKey="value" radius={[12, 12, 4, 4]} barSize={40} stroke="none">
                            {unitData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={`url(#colorU-${index})`} stroke="none" style={{ filter: `drop-shadow(0px -5px 15px ${entry.color}40)` }} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-4 glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 backdrop-blur-xl border border-white/10 flex flex-col">
            <h3 className="text-2xl font-black text-white mb-8">التوزيع حسب الجنس</h3>
            <div className="flex-1 flex items-center justify-center outline-none">
              <div className="h-64 w-full relative outline-none">
                  <ResponsiveContainer width="100%" height="100%" className="outline-none">
                      <PieChart className="outline-none">
                          <defs>
                              <linearGradient id="colorMale" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#60a5fa" stopOpacity={1}/>
                                  <stop offset="100%" stopColor="#2563eb" stopOpacity={1}/>
                              </linearGradient>
                              <linearGradient id="colorFemale" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#f472b6" stopOpacity={1}/>
                                  <stop offset="100%" stopColor="#db2777" stopOpacity={1}/>
                              </linearGradient>
                          </defs>
                          <Pie data={genderData} cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" paddingAngle={10} dataKey="value" stroke="none" strokeWidth={0}>
                              {genderData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.name === 'ذكر' ? 'url(#colorMale)' : 'url(#colorFemale)'} stroke="none" style={{ filter: `drop-shadow(0px 0px 15px ${entry.name === 'ذكر' ? 'rgba(59,130,246,0.4)' : 'rgba(236,72,153,0.4)'})` }} />
                              ))}
                          </Pie>
                      </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-5xl font-black text-white">{totalMembers.toLocaleString('en-US')}</span>
                      <span className="text-xs text-zinc-500 font-black uppercase mt-1">عضو</span>
                  </div>
              </div>
            </div>
        </motion.div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 2xl:gap-8">
          {/* Age Groups */}
          <motion.div variants={itemVariants} className="glass-panel p-6 md:p-8 rounded-[2rem] relative overflow-hidden group">
             {/* Background glowing orbs */}
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                 <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50"></div>
                 <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/10 blur-[80px] rounded-full mix-blend-screen transition-all duration-700 group-hover:bg-emerald-500/20"></div>
             </div>
             
             <div className="relative z-10 flex items-center gap-3 mb-8">
                 <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                     <Zap className="text-emerald-400" size={20} />
                 </div>
                 <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-white/70">الفئات العمرية</h3>
             </div>

             <div className="h-64 w-full relative z-10 outline-none">
                <ResponsiveContainer width="100%" height="100%" className="outline-none">
                    <AreaChart data={ageData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} className="outline-none">
                        <defs>
                            <linearGradient id="colorAge" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" opacity={0.05} vertical={false} />
                        <XAxis dataKey="name" stroke="#ffffff" opacity={0.5} tick={{fill: '#a1a1aa', fontSize: 12, fontWeight: 600}} tickLine={false} axisLine={false} dy={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', color: '#fff' }} />
                        <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAge)" animationDuration={1500} animationEasing="ease-out" />
                    </AreaChart>
                </ResponsiveContainer>
             </div>
          </motion.div>

          {/* Roles */}
          <motion.div variants={itemVariants} className="glass-panel p-6 md:p-8 rounded-[2rem] relative overflow-hidden group">
             {/* Background glowing orbs */}
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                 <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50"></div>
                 <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-teal-500/10 blur-[80px] rounded-full mix-blend-screen transition-all duration-700 group-hover:bg-teal-500/20"></div>
             </div>

             <div className="relative z-10 flex items-center gap-3 mb-8">
                 <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                     <Star className="text-teal-400" size={20} />
                 </div>
                 <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-white/70">الهيكل القيادي</h3>
             </div>

             <div className="h-64 w-full flex items-center justify-center relative z-10 outline-none">
                <ResponsiveContainer width="100%" height="100%" className="outline-none">
                    <PieChart className="outline-none">
                        <Pie 
                            data={roleData} 
                            cx="50%" 
                            cy="50%" 
                            outerRadius="85%" 
                            dataKey="value" 
                            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                            labelLine={false}
                            stroke="none"
                            strokeWidth={0}
                        >
                            {roleData.map((entry, index) => {
                                let color = '#94a3b8';
                                if (entry.name === Role.Leader) color = '#14b8a6'; // Turquoise
                                else if (entry.name === Role.Scout) color = '#8b5cf6'; // Purple
                                else if (entry.name === Role.Member) color = '#3b82f6'; // Blue
                                else if (entry.name === Role.Honorary) color = '#f59e0b'; // Amber
                                
                                return (
                                    <Cell key={`cell-${index}`} fill={color} stroke="none" />
                                );
                            })}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', color: '#fff' }} />
                    </PieChart>
                </ResponsiveContainer>
             </div>
          </motion.div>
      </div>

      {/* Bottom Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 2xl:gap-8">
          {/* Upcoming Birthdays */}
          <motion.div variants={itemVariants} className="glass-panel p-6 md:p-8 rounded-[2rem] relative overflow-hidden group">
              {/* Background glowing orbs */}
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50"></div>
                  <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-rose-500/10 blur-[80px] rounded-full mix-blend-screen transition-all duration-700 group-hover:bg-rose-500/20"></div>
              </div>

              <div className="relative z-10 flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                          <Cake className="text-rose-400" size={20} />
                      </div>
                      <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-white/70">أعياد الميلاد القادمة</h3>
                  </div>
                  <span className="text-[10px] bg-rose-500/10 text-rose-400 px-3 py-1 rounded-full font-black border border-rose-500/10 uppercase tracking-wider">30 يوم</span>
              </div>
              <div className="relative z-10 space-y-3">
                  {upcomingBirthdays.length > 0 ? (
                      upcomingBirthdays.map(member => (
                          <div key={member.id} className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all group">
                              <div className="w-11 h-11 rounded-xl bg-rose-500/10 flex flex-col items-center justify-center text-rose-400 shrink-0 border border-rose-500/10 shadow-inner group-hover:scale-110 transition-transform">
                                  <span className="text-lg font-black leading-none">{new Date(member.dob).getDate()}</span>
                                  <span className="text-[8px] font-black uppercase mt-0.5">{new Date(member.dob).toLocaleDateString('ar-DZ', {month: 'short'})}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                  <MemberName 
                                      name={member.fullName} 
                                      nameForeign={member.fullNameForeign} 
                                      size="sm" 
                                  />
                                  <p className="text-zinc-500 text-xs font-medium mt-0.5">{member.unit || 'بدون وحدة'}</p>
                              </div>
                              <div className="text-[10px] font-black text-zinc-400 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                                  {getAge(member.dob)} سنة
                              </div>
                          </div>
                      ))
                  ) : (
                      <div className="text-center py-12 text-zinc-600 font-bold text-sm">لا توجد أعياد ميلاد قريبة</div>
                  )}
              </div>
          </motion.div>

          {/* Recent Joiners */}
          <motion.div variants={itemVariants} className="glass-panel p-6 md:p-8 rounded-[2rem] relative overflow-hidden group">
              {/* Background glowing orbs */}
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50"></div>
                  <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-violet-500/10 blur-[80px] rounded-full mix-blend-screen transition-all duration-700 group-hover:bg-violet-500/20"></div>
              </div>

              <div className="relative z-10 flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                          <UserPlus className="text-violet-400" size={20} />
                      </div>
                      <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-white/70">المنضمون حديثاً</h3>
                  </div>
                  <span className="text-[10px] bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full font-black border border-violet-500/10 uppercase tracking-wider">آخر 5</span>
              </div>
              <div className="relative z-10 space-y-3">
                  {recentJoiners.map(member => (
                      <div key={member.id} className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all group">
                          <div className="w-11 h-11 rounded-xl bg-zinc-800 overflow-hidden shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                            <img 
                                src={member.photoUrl || `https://picsum.photos/seed/${member.id}/100`} 
                                alt={member.fullName} 
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                              <MemberName 
                                  name={member.fullName} 
                                  nameForeign={member.fullNameForeign} 
                                  size="sm" 
                              />
                              <p className="text-zinc-500 text-xs font-medium mt-0.5">{member.role} • {member.unit || 'جديد'}</p>
                          </div>
                          <div className="text-[10px] font-black text-violet-400 flex items-center gap-1.5 bg-violet-500/5 px-3 py-1.5 rounded-lg border border-violet-500/10">
                              <Award size={12} />
                              <span>عضو جديد</span>
                          </div>
                      </div>
                  ))}
              </div>
          </motion.div>
      </div>

    </motion.div>
  );
};

// --- Modern Stat Card Component ---
