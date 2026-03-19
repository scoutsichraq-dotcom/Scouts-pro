
import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Unit, Member, Role, SubUnit, Meeting } from '../types';
import { getSubUnitType } from '../constants';
import { 
  X, Save, Shield, Users, Flag, LayoutGrid, Plus, Trash2, Camera, 
  Palette, Edit2, Calendar, CheckSquare, Clock, Search, List, 
  Type, MessageSquare, FileText, MapPin, UserCheck, ArrowUpDown, 
  ArrowUp, ArrowDown, Briefcase, Hash as HashIcon, CheckCircle, 
  Image as ImageIcon, Settings2, Crown, Info, Target, 
  Sparkles, Mail, Phone, CalendarDays
} from 'lucide-react';
import { CustomSelect } from './CustomSelect';

interface UnitDetailModalProps {
  unit: Unit;
  members: Member[];
  onClose: () => void;
  onSave: (updatedUnit: Unit) => void;
}

const ElegantSection = ({ title, icon: Icon, children, color = "violet" }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-panel p-6 md:p-8 rounded-[2rem] relative overflow-hidden group"
  >
    <div className={`absolute top-0 right-0 w-1 h-full bg-${color}-500/50`} />
    <div className="flex items-center gap-3 mb-6">
      <div className={`p-2.5 rounded-xl bg-${color}-500/10 text-${color}-400`}>
        <Icon size={20} />
      </div>
      <h3 className="text-xl font-black text-white tracking-tight">{title}</h3>
    </div>
    {children}
  </motion.div>
);

const MemberSelector = React.memo(({ label, value, options, onChange, placeholder, disabledIds = [], icon: Icon }: any) => {
    const displayOptions = useMemo(() => 
        options
            .filter((m: Member) => !disabledIds.includes(m.id) || m.id === value)
            .map((m: Member) => m.fullName)
    , [options, disabledIds, value]);
    
    const currentDisplayValue = useMemo(() => 
        options.find((m: Member) => m.id === value)?.fullName || ''
    , [options, value]);

    const handleSelectChange = useCallback((selectedName: string) => {
        const member = options.find((m: Member) => m.fullName === selectedName);
        if (member) onChange(member.id);
    }, [options, onChange]);

    return (
      <div className="space-y-2 text-right w-full" dir="rtl">
          <label className="text-sm font-black text-zinc-400 flex items-center gap-2 mr-1">
              {Icon && <Icon size={14} className="text-violet-400" />} {label}
          </label>
          <CustomSelect
              value={currentDisplayValue}
              options={displayOptions}
              placeholder={placeholder}
              onChange={handleSelectChange}
          />
      </div>
    );
});

export const UnitDetailModal: React.FC<UnitDetailModalProps> = ({ unit, members, onClose, onSave }) => {
  const subUnitType = useMemo(() => getSubUnitType(unit.name || 'وحدة'), [unit.name]);
  const subUnitLabel = subUnitType === 'سداسية' ? 'السداسيات' : subUnitType === 'رهط' ? 'الأرهاط' : 'الطلائع';
  const leaderLabel = subUnitType === 'سداسية' ? 'السادوس' : subUnitType === 'رهط' ? 'رئيس الرهط' : 'عريف الطليعة';
  const viceLeaderLabel = subUnitType === 'سداسية' ? 'نائب السادوس' : subUnitType === 'رهط' ? 'نائب رئيس الرهط' : 'نائب عريف الطليعة';

  const TABS = useMemo(() => [
    { id: 'members', label: 'الأعضاء', icon: Users },
    { id: 'leadership', label: 'القيادة والهيكلة', icon: Shield },
    { id: 'subunits', label: subUnitLabel, icon: LayoutGrid },
    { id: 'meetings', label: 'الاجتماعات والتقارير', icon: Calendar },
    { id: 'overview', label: 'هوية الوحدة', icon: Flag },
  ], [subUnitLabel]);

  const [activeTab, setActiveTab] = useState('members');
  const [formData, setFormData] = useState<Unit>({ ...unit, meetings: unit.meetings || [], subUnits: unit.subUnits || [], leaders: unit.leaders || [] });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  
  const [editingSubUnit, setEditingSubUnit] = useState<SubUnit | null>(null);
  const [isSubUnitModalOpen, setIsSubUnitModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [isMemberSelectorOpen, setIsMemberSelectorOpen] = useState(false);

  // Members View State
  const [memberViewMode, setMemberViewMode] = useState<'grid' | 'list'>('list');
  const [memberSearch, setMemberSearch] = useState('');
  const [patrolFilter] = useState('الكل');
  const [taskFilter] = useState('الكل');
  const [memberSort, setMemberSort] = useState<{key: string, dir: 'asc'|'desc'|null}>({key: 'fullName', dir: null});

  const unitMembers = useMemo(() => members.filter(m => m.unit === unit.name), [members, unit.name]);
  const availableLeaders = useMemo(() => members.filter(m => m.role === Role.Leader), [members]);
  const availableScouts = useMemo(() => unitMembers.filter(m => m.role !== Role.Leader), [unitMembers]);

  const handleMemberSort = (key: string) => {
    let dir: 'asc' | 'desc' | null = 'asc';
    if (memberSort.key === key && memberSort.dir === 'asc') dir = 'desc';
    else if (memberSort.key === key && memberSort.dir === 'desc') dir = null;
    setMemberSort({key, dir});
  };

  const filteredAndSortedMembers = useMemo(() => {
    let result = unitMembers.filter(m => {
        const matchesSearch = m.fullName.includes(memberSearch) || m.membershipId.includes(memberSearch);
        const matchesPatrol = patrolFilter === 'الكل' || m.patrol === patrolFilter;
        let matchesTask = true;
        if (taskFilter !== 'الكل') {
            const isLeader = formData.subUnits.some(su => su.leaderId === m.id && taskFilter === leaderLabel);
            const isVice = formData.subUnits.some(su => su.viceLeaderId === m.id && taskFilter === viceLeaderLabel);
            const hasSpecialRole = formData.subUnits.some(su => su.roles.some(r => r.memberId === m.id && r.roleName === taskFilter));
            matchesTask = isLeader || isVice || hasSpecialRole;
        }
        return matchesSearch && matchesPatrol && matchesTask;
    });
    if (memberSort.dir) {
        result.sort((a: any, b: any) => {
            if (a[memberSort.key] < b[memberSort.key]) return memberSort.dir === 'asc' ? -1 : 1;
            if (a[memberSort.key] > b[memberSort.key]) return memberSort.dir === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return result;
  }, [unitMembers, memberSearch, patrolFilter, taskFilter, memberSort, formData.subUnits, leaderLabel, viceLeaderLabel]);

  const handleSave = useCallback(() => {
    onSave(formData);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  }, [formData, onSave]);

  const saveSubUnit = useCallback(() => {
    if (!editingSubUnit || !editingSubUnit.name) { alert(`يرجى إدخال اسم ال${subUnitType}`); return; }
    setFormData(prev => {
      const subUnits = prev.subUnits || [];
      const exists = subUnits.find(s => s.id === editingSubUnit.id);
      return { ...prev, subUnits: exists ? subUnits.map(s => s.id === editingSubUnit.id ? editingSubUnit : s) : [...subUnits, editingSubUnit] };
    });
    setIsSubUnitModalOpen(false); setEditingSubUnit(null);
  }, [editingSubUnit, subUnitType]);

  const addNewRole = () => {
    if (!editingSubUnit) return;
    setEditingSubUnit({ ...editingSubUnit, roles: [...(editingSubUnit.roles || []), { roleName: 'مهمة جديدة', memberId: '' }] });
  };

  const removeRole = (index: number) => {
    if (!editingSubUnit) return;
    const roles = [...editingSubUnit.roles]; roles.splice(index, 1);
    setEditingSubUnit({ ...editingSubUnit, roles });
  };

  const updateRoleName = (index: number, name: string) => {
    if (!editingSubUnit) return;
    const roles = [...editingSubUnit.roles];
    roles[index] = { ...roles[index], roleName: name };
    setEditingSubUnit({ ...editingSubUnit, roles });
  };

  const updateRoleMember = (index: number, memberId: string) => {
    if (!editingSubUnit) return;
    const roles = [...editingSubUnit.roles];
    roles[index] = { ...roles[index], memberId };
    setEditingSubUnit({ ...editingSubUnit, roles });
  };

  const toggleAttendance = (memberId: string) => {
      if (!editingMeeting) return;
      const attendees = [...editingMeeting.attendees];
      const index = attendees.indexOf(memberId);
      if (index > -1) attendees.splice(index, 1); else attendees.push(memberId);
      setEditingMeeting({ ...editingMeeting, attendees });
  };

  const SortIndicator = ({col}: {col: string}) => {
      if (memberSort.key !== col) return <ArrowUpDown size={12} className="opacity-20" />;
      return memberSort.dir === 'asc' ? <ArrowUp size={12} className="text-violet-400" /> : <ArrowDown size={12} className="text-violet-400" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/95 backdrop-blur-xl p-0 md:p-4 font-sans" 
      dir="rtl"
    >
       <motion.div 
         initial={{ y: "100%" }}
         animate={{ y: 0 }}
         exit={{ y: "100%" }}
         transition={{ type: "spring", damping: 25, stiffness: 200 }}
         className="glass-panel w-full max-w-6xl h-[95vh] md:h-[92vh] rounded-t-[2.5rem] md:rounded-[3rem] overflow-hidden flex flex-col relative shadow-[0_0_100px_rgba(0,0,0,0.8)]"
       >
           
           {/* Modal Header */}
           <div className="relative p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-0 bg-zinc-900/40 shrink-0 border-b border-white/5">
               <div className="absolute top-0 right-0 w-full h-1.5" style={{ background: `linear-gradient(270deg, transparent, ${formData.color}, transparent)` }}></div>
               <div className="flex items-center gap-4 md:gap-6 relative z-10 w-full md:w-auto">
                   <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-[2rem] flex items-center justify-center shadow-2xl border border-white/10 relative overflow-hidden group shrink-0">
                       <div className="absolute inset-0 opacity-20" style={{ backgroundColor: formData.color }}></div>
                       {formData.logoUrl ? (
                         <img src={formData.logoUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                       ) : (
                         <Shield size={32} className="md:w-10 md:h-10" style={{ color: formData.color }} />
                       )}
                   </div>
                   <div className="space-y-1 text-right flex-1 min-w-0">
                       <div className="flex items-center gap-3 md:gap-4 flex-wrap">
                           <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight truncate">{formData.name || 'وحدة جديدة'}</h2>
                           <span className="text-[10px] md:text-xs font-black px-3 py-1 rounded-full bg-white/5 text-zinc-400 whitespace-nowrap shrink-0 border border-white/5">{formData.ageGroup}</span>
                       </div>
                       <p className="text-xs md:text-sm font-bold text-zinc-500 truncate opacity-80">{formData.motto || 'لا يوجد شعار محدد'}</p>
                   </div>
                   <button onClick={onClose} className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-800/50 text-zinc-400 hover:text-white transition active:rotate-90 duration-300 shrink-0"><X size={24} /></button>
               </div>
               <div className="flex gap-3 relative z-10 w-full md:w-auto">
                   <AnimatePresence>
                     {saveStatus === 'saved' && (
                       <motion.span 
                         initial={{ opacity: 0, scale: 0.9 }}
                         animate={{ opacity: 1, scale: 1 }}
                         exit={{ opacity: 0, scale: 0.9 }}
                         className="flex items-center justify-center gap-2 text-emerald-400 bg-emerald-500/10 px-4 py-2 md:px-5 md:py-2.5 rounded-xl md:rounded-2xl text-xs md:text-sm font-black border border-emerald-500/20 w-full md:w-auto"
                       >
                         <CheckCircle size={16} className="md:w-[18px] md:h-[18px]" /> تم الحفظ
                       </motion.span>
                     )}
                   </AnimatePresence>
                   <motion.button 
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave} 
                    className="group relative flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black transition-all duration-500 overflow-hidden shadow-[0_10px_30px_rgba(139,92,246,0.3)] hover:shadow-[0_15px_45px_rgba(139,92,246,0.5)] min-h-[56px]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-600 group-hover:from-violet-500 group-hover:via-indigo-500 group-hover:to-violet-500 transition-all duration-500"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    
                    <div className="relative flex items-center gap-2 text-white">
                      <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-md border border-white/20 group-hover:rotate-12 transition-transform">
                        <Save size={20} className="text-white" />
                      </div>
                      <span className="text-base tracking-tight drop-shadow-lg">حفظ التغييرات</span>
                    </div>
                  </motion.button>
                   <button onClick={onClose} className="hidden md:flex w-12 h-12 items-center justify-center rounded-2xl bg-zinc-800/50 text-zinc-400 hover:text-white transition active:rotate-90 duration-300"><X size={28} /></button>
               </div>
           </div>

           {/* Tab Navigation */}
           <div className="flex bg-black/40 px-4 md:px-8 pt-2 overflow-x-auto scrollbar-hide shrink-0 border-b border-white/5">
               {TABS.map(tab => {
                   const Icon = tab.icon;
                   const isActive = activeTab === tab.id;
                   return (
                       <button 
                         key={tab.id} 
                         onClick={() => setActiveTab(tab.id)} 
                         className={`flex items-center gap-3 px-6 md:px-8 py-5 text-sm font-black whitespace-nowrap transition-all relative group ${isActive ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                       >
                           <Icon size={20} className={isActive ? 'text-violet-400' : 'group-hover:text-zinc-400'} /> 
                           {tab.label}
                           {isActive && (
                             <motion.div 
                               layoutId="activeUnitTab"
                               className="absolute bottom-0 left-0 right-0 h-1 bg-violet-500 rounded-t-full shadow-[0_0_15px_rgba(139,92,246,0.5)]"
                             />
                           )}
                       </button>
                   )
               })}
           </div>

           {/* Content Area */}
           <div className={`flex-1 bg-zinc-950/50 scrollbar-thin text-right ${activeTab === 'members' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto p-4 md:p-10'}`} dir="rtl">
               <AnimatePresence mode="wait">
                 <motion.div
                   key={activeTab}
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   transition={{ duration: 0.2 }}
                   className="h-full"
                 >
               
               {activeTab === 'overview' && (
                   <div className="max-w-5xl mx-auto space-y-8 animate-fade-in-up pb-12">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left Column: Identity & Organization */}
                            <div className="lg:col-span-2 space-y-8">
                                <ElegantSection title="الهوية والتميز" icon={Flag} color="fuchsia">
                                    <div className="space-y-8">
                                        {/* Logo & Name Row */}
                                        <div className="flex flex-col md:flex-row gap-8 items-start">
                                            <div className="relative group shrink-0">
                                                <div className="w-32 h-32 rounded-[2.5rem] bg-black/40 flex items-center justify-center overflow-hidden shadow-2xl border border-white/10 relative">
                                                    {formData.logoUrl ? (
                                                        <img src={formData.logoUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                                    ) : (
                                                        <Flag size={40} style={{ color: formData.color }} className="opacity-50" />
                                                    )}
                                                    <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm">
                                                        <Camera size={24} className="text-white mb-1" />
                                                        <span className="text-[10px] font-black text-white uppercase">تغيير</span>
                                                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) {
                                                                const reader = new FileReader();
                                                                reader.onload = (ev) => { if (ev.target?.result) setFormData({...formData, logoUrl: ev.target.result as string}); };
                                                                reader.readAsDataURL(file);
                                                            }
                                                        }} />
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="flex-1 space-y-4 w-full">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-zinc-500 mr-1">اسم الوحدة</label>
                                                    <input 
                                                        type="text" 
                                                        value={formData.name} 
                                                        onChange={e => setFormData({...formData, name: e.target.value})} 
                                                        className="w-full bg-white/5 rounded-2xl p-4 text-xl font-black text-white outline-none border border-white/5 focus:border-fuchsia-500/50 transition-all" 
                                                        placeholder="اسم الوحدة..." 
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-black text-zinc-500 mr-1">اللون المميز</label>
                                                        <div className="flex gap-2">
                                                            <input 
                                                                type="color" 
                                                                value={formData.color} 
                                                                onChange={e => setFormData({...formData, color: e.target.value})} 
                                                                className="w-12 h-12 rounded-xl bg-white/5 p-1 cursor-pointer border border-white/5" 
                                                            />
                                                            <div className="flex-1 bg-white/5 rounded-xl flex items-center justify-center font-mono text-[10px] text-zinc-400 font-black border border-white/5 uppercase">
                                                                {formData.color}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-black text-zinc-500 mr-1">الفئة العمرية</label>
                                                        <input 
                                                            type="text" 
                                                            value={formData.ageGroup} 
                                                            onChange={e => setFormData({...formData, ageGroup: e.target.value})} 
                                                            className="w-full bg-white/5 rounded-xl p-3 text-sm font-bold text-white outline-none border border-white/5 focus:border-fuchsia-500/50 transition-all" 
                                                            placeholder="مثال: 11-14 سنة" 
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">وصف الوحدة</label>
                                            <textarea 
                                                value={formData.description || ''} 
                                                onChange={e => setFormData({...formData, description: e.target.value})} 
                                                className="w-full h-24 bg-white/5 rounded-2xl p-4 font-bold text-white outline-none border border-white/5 focus:border-fuchsia-500/50 transition-all resize-none text-sm" 
                                                placeholder="نبذة مختصرة عن الوحدة وأهدافها..." 
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-zinc-500 mr-1">الشعار (Motto)</label>
                                                <div className="relative">
                                                    <Target className="absolute right-4 top-1/2 -translate-y-1/2 text-fuchsia-500/50" size={18} />
                                                    <input 
                                                        type="text" 
                                                        value={formData.motto} 
                                                        onChange={e => setFormData({...formData, motto: e.target.value})} 
                                                        className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-fuchsia-500/50 transition-all text-sm" 
                                                        placeholder="شعار الوحدة..." 
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-zinc-500 mr-1">الصيحة (Cry)</label>
                                                <div className="relative">
                                                    <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 text-fuchsia-500/50" size={18} />
                                                    <input 
                                                        type="text" 
                                                        value={formData.cry} 
                                                        onChange={e => setFormData({...formData, cry: e.target.value})} 
                                                        className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-fuchsia-500/50 transition-all text-sm" 
                                                        placeholder="صيحة الوحدة..." 
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </ElegantSection>

                                <ElegantSection title="التنظيم والإدارة" icon={Settings2} color="violet">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <label className="text-xs font-black text-zinc-500 mr-1">نوع الوحدة</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[
                                                    { id: 'male', label: 'ذكور', icon: ArrowUp },
                                                    { id: 'female', label: 'إناث', icon: ArrowDown },
                                                    { id: 'mixed', label: 'مختلط', icon: ArrowUpDown }
                                                ].map((g) => (
                                                    <button
                                                        key={g.id}
                                                        onClick={() => setFormData({...formData, gender: g.id as any})}
                                                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl font-black text-[10px] transition-all border ${formData.gender === g.id ? 'bg-violet-600 text-white border-violet-500 shadow-lg shadow-violet-500/20' : 'bg-white/5 text-zinc-500 border-white/5 hover:bg-white/10'}`}
                                                    >
                                                        <g.icon size={16} />
                                                        {g.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">تاريخ التأسيس</label>
                                            <div className="relative">
                                                <CalendarDays className="absolute right-4 top-1/2 -translate-y-1/2 text-violet-500/50" size={18} />
                                                <input 
                                                    type="date" 
                                                    value={formData.openedDate || ''} 
                                                    onChange={e => setFormData({...formData, openedDate: e.target.value})} 
                                                    className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-violet-500/50 transition-all text-sm" 
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 col-span-full">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-zinc-500 mr-1">السن الأدنى</label>
                                                <input 
                                                    type="number" 
                                                    value={formData.minAge || ''} 
                                                    onChange={e => setFormData({...formData, minAge: parseInt(e.target.value) || 0})} 
                                                    className="w-full bg-white/5 rounded-2xl p-4 font-bold text-white outline-none border border-white/5 focus:border-violet-500/50 transition-all text-sm" 
                                                    placeholder="0" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black text-zinc-500 mr-1">السن الأقصى</label>
                                                <input 
                                                    type="number" 
                                                    value={formData.maxAge || ''} 
                                                    onChange={e => setFormData({...formData, maxAge: parseInt(e.target.value) || 0})} 
                                                    className="w-full bg-white/5 rounded-2xl p-4 font-bold text-white outline-none border border-white/5 focus:border-violet-500/50 transition-all text-sm" 
                                                    placeholder="0" 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </ElegantSection>
                            </div>

                            {/* Right Column: Meetings & Contact */}
                            <div className="space-y-8">
                                <ElegantSection title="الاجتماعات والتواصل" icon={MapPin} color="emerald">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">توقيت الاجتماع</label>
                                            <div className="relative">
                                                <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500/50" size={18} />
                                                <input 
                                                    type="text" 
                                                    value={formData.meetingTime || ''} 
                                                    onChange={e => setFormData({...formData, meetingTime: e.target.value})} 
                                                    className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-emerald-500/50 transition-all text-sm" 
                                                    placeholder="مثال: الجمعة 14:00" 
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">مكان الاجتماع</label>
                                            <div className="relative">
                                                <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500/50" size={18} />
                                                <input 
                                                    type="text" 
                                                    value={formData.meetingLocation || ''} 
                                                    onChange={e => setFormData({...formData, meetingLocation: e.target.value})} 
                                                    className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-emerald-500/50 transition-all text-sm" 
                                                    placeholder="مثال: القاعة الكبرى" 
                                                />
                                            </div>
                                        </div>

                                        <div className="h-px bg-white/5 my-2" />

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">البريد الإلكتروني</label>
                                            <div className="relative">
                                                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500/50" size={18} />
                                                <input 
                                                    type="email" 
                                                    value={formData.email || ''} 
                                                    onChange={e => setFormData({...formData, email: e.target.value})} 
                                                    className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-emerald-500/50 transition-all text-sm" 
                                                    placeholder="unit@scouts.com" 
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-zinc-500 mr-1">رقم الهاتف</label>
                                            <div className="relative">
                                                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500/50" size={18} />
                                                <input 
                                                    type="tel" 
                                                    value={formData.phone || ''} 
                                                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                                                    className="w-full bg-white/5 rounded-2xl py-4 pr-12 pl-4 font-bold text-white outline-none border border-white/5 focus:border-emerald-500/50 transition-all text-sm" 
                                                    placeholder="05..." 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </ElegantSection>

                                {/* Quick Stats Card */}
                                <div className="glass-panel p-8 rounded-[2.5rem] bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 border border-white/10">
                                    <h4 className="text-sm font-black text-white mb-6 flex items-center gap-2">
                                        <Info size={16} className="text-violet-400" /> ملخص الوحدة
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-2xl bg-black/40 border border-white/5 text-center">
                                            <div className="text-2xl font-black text-white">{unitMembers.length}</div>
                                            <div className="text-[10px] font-bold text-zinc-500 uppercase">عضو</div>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-black/40 border border-white/5 text-center">
                                            <div className="text-2xl font-black text-white">{formData.subUnits?.length || 0}</div>
                                            <div className="text-[10px] font-bold text-zinc-500 uppercase">{subUnitType}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                   </div>
               )}

               {activeTab === 'leadership' && (
                   <div className="max-w-5xl mx-auto animate-fade-in-up space-y-10 pb-12">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-8">
                                <ElegantSection title="تعيين الهيكل القيادي" icon={Shield} color="violet">
                                    <div className="space-y-6">
                                        <div className="p-8 rounded-[2.5rem] bg-violet-500/5 border border-violet-500/10">
                                            <MemberSelector 
                                                label="قائد الوحدة" 
                                                value={formData.leaderId} 
                                                options={availableLeaders} 
                                                onChange={(val:string) => setFormData({...formData, leaderId: val})} 
                                                placeholder="-- اختر القائد المسؤول --" 
                                                icon={Shield} 
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-6 rounded-[2rem] bg-fuchsia-500/5 border border-fuchsia-500/10">
                                                <MemberSelector 
                                                    label="نائب القائد" 
                                                    value={formData.viceLeaderId} 
                                                    options={availableLeaders} 
                                                    onChange={(val:string) => setFormData({...formData, viceLeaderId: val})} 
                                                    placeholder="-- اختر النائب --" 
                                                    icon={Users} 
                                                />
                                            </div>
                                            <div className="p-6 rounded-[2rem] bg-purple-500/5 border border-purple-500/10">
                                                <MemberSelector 
                                                    label="مساعد القائد" 
                                                    value={formData.assistantLeaderId} 
                                                    options={availableLeaders} 
                                                    onChange={(val:string) => setFormData({...formData, assistantLeaderId: val})} 
                                                    placeholder="-- اختر المساعد --" 
                                                    icon={UserCheck} 
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="pt-6 border-t border-white/5">
                                            <MemberSelector 
                                                label="تعيين العريف الأكبر" 
                                                value={formData.chiefPatrolLeaderId} 
                                                options={availableScouts} 
                                                onChange={(val:string) => setFormData({...formData, chiefPatrolLeaderId: val})} 
                                                placeholder="-- اختر العريف الأكبر من الكشافين --" 
                                                icon={Crown} 
                                            />
                                        </div>
                                    </div>
                                </ElegantSection>

                                <ElegantSection title="قائمة القادة الإضافيين" icon={Plus} color="emerald">
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <p className="text-xs font-bold text-zinc-500">يمكنك إضافة قادة إضافيين أو مساعدين للفريق القيادي</p>
                                            <button onClick={() => setIsMemberSelectorOpen(true)} className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all"><Plus size={20} /></button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            { (formData.leaders || []).map((leaderId) => {
                                                const member = members.find(m => m.id === leaderId);
                                                return member ? (
                                                    <div key={leaderId} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group">
                                                        <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden shrink-0">
                                                            {member.photoUrl ? <img src={member.photoUrl} className="w-full h-full object-cover" /> : <Users size={20} className="text-zinc-600 m-auto h-full" />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="text-sm font-black text-white truncate">{member.fullName}</h5>
                                                            <p className="text-[10px] font-bold text-zinc-500">{member.scoutMission || 'قائد'}</p>
                                                        </div>
                                                        <button onClick={() => setFormData({...formData, leaders: (formData.leaders || []).filter(id => id !== leaderId)})} className="p-2 rounded-lg text-zinc-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                                    </div>
                                                ) : null;
                                            })}
                                        </div>
                                    </div>
                                </ElegantSection>

                                {/* Member Selector Modal for Additional Leaders */}
                                <AnimatePresence>
                                    {isMemberSelectorOpen && (
                                        <motion.div 
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                                        >
                                            <motion.div 
                                                initial={{ scale: 0.9, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                exit={{ scale: 0.9, opacity: 0 }}
                                                className="glass-panel w-full max-w-md p-8 rounded-[2.5rem] space-y-6"
                                            >
                                                <div className="flex justify-between items-center">
                                                    <h3 className="text-xl font-black text-white">إضافة قائد</h3>
                                                    <button onClick={() => setIsMemberSelectorOpen(false)} className="text-zinc-500 hover:text-white"><X size={24} /></button>
                                                </div>
                                                <div className="space-y-4">
                                                    <MemberSelector 
                                                        label="اختر القائد" 
                                                        value="" 
                                                        options={availableLeaders.filter(l => !(formData.leaders || []).includes(l.id))} 
                                                        onChange={(id: string) => {
                                                            setFormData({ ...formData, leaders: [...(formData.leaders || []), id] });
                                                            setIsMemberSelectorOpen(false);
                                                        }} 
                                                        placeholder="-- اختر من القائمة --" 
                                                        icon={Users} 
                                                    />
                                                </div>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="space-y-8">
                                <div className="glass-panel p-8 rounded-[3rem] bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 border border-white/10 relative overflow-hidden group">
                                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl group-hover:bg-violet-600/30 transition-all"></div>
                                    <div className="relative z-10">
                                        <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-6">
                                            <Shield size={32} />
                                        </div>
                                        <h4 className="text-2xl font-black text-white mb-2">فريق القيادة</h4>
                                        <p className="text-xs font-bold text-zinc-400 leading-relaxed">يتكون فريق القيادة من القائد المسؤول ومساعديه، وهم المسؤولون عن سير النشاط التربوي والإداري للوحدة.</p>
                                        
                                        <div className="mt-8 space-y-4">
                                            <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/5">
                                                <span className="text-xs font-bold text-zinc-500">إجمالي القادة</span>
                                                <span className="text-xl font-black text-white">{(formData.leaders?.length || 0) + (formData.leaderId ? 1 : 0) + (formData.viceLeaderId ? 1 : 0) + (formData.assistantLeaderId ? 1 : 0)}</span>
                                            </div>
                                            <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/5">
                                                <span className="text-xs font-bold text-zinc-500">العريف الأكبر</span>
                                                <span className="text-xs font-black text-amber-400">{members.find(m => m.id === formData.chiefPatrolLeaderId)?.fullName || 'غير معين'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 rounded-[3rem] bg-zinc-900/40 border border-white/5">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                                            <Crown size={20} />
                                        </div>
                                        <h5 className="text-lg font-black text-white">نظام العرفاء</h5>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-zinc-500 font-bold">نسبة تعيين العرفاء</span>
                                            <span className="text-white font-black">{Math.round(((formData.subUnits?.filter(su => su.leaderId).length || 0) / (formData.subUnits?.length || 1)) * 100)}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-amber-500 transition-all duration-1000" 
                                                style={{ width: `${((formData.subUnits?.filter(su => su.leaderId).length || 0) / (formData.subUnits?.length || 1)) * 100}%` }}
                                            />
                                        </div>
                                        <p className="text-[10px] text-zinc-500 font-bold leading-relaxed mt-2">يتم تعيين عريف لكل {subUnitType} من خلال إعدادات {subUnitLabel} الفرعية.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                   </div>
               )}

               {activeTab === 'subunits' && (
                   <div className="max-w-5xl mx-auto animate-fade-in-up space-y-10 pb-12">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900/40 p-8 rounded-[3rem] gap-6">
                           <div className="flex items-center gap-4">
                               <div className="p-4 rounded-2xl bg-violet-500/10 text-violet-400">
                                   <LayoutGrid size={32} />
                               </div>
                               <div>
                                   <h3 className="text-3xl font-black text-white">{subUnitLabel}</h3>
                                   <p className="text-xs font-bold text-zinc-500 mt-1">إدارة وتنظيم {subUnitLabel} التابعة للوحدة</p>
                               </div>
                           </div>
                           <motion.button 
                             whileHover={{ scale: 1.05, y: -4 }}
                             whileTap={{ scale: 0.95 }}
                             onClick={() => { setEditingSubUnit({ id: `su_${Date.now()}`, name: '', type: subUnitType, status: 'active', creationDate: new Date().toISOString().split('T')[0], motto: '', chant: '', color: unit.color, roles: [] }); setIsSubUnitModalOpen(true); }} 
                             className="group relative w-full md:w-auto px-12 py-5 rounded-[2.5rem] font-black overflow-hidden transition-all duration-700 shadow-[0_25px_60px_rgba(139,92,246,0.25)] hover:shadow-[0_35px_80px_rgba(139,92,246,0.45)]"
                           >
                             {/* Deep Cosmic Background */}
                             <div className="absolute inset-0 bg-[#0c0c0e]"></div>
                             
                             {/* Animated Gradient Core */}
                             <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-600 opacity-90 group-hover:opacity-100 transition-opacity duration-700"></div>
                             
                             {/* Internal Shimmer */}
                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                             
                             <div className="relative flex items-center justify-center gap-5 text-white">
                               <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/30 group-hover:rotate-180 transition-transform duration-1000 shadow-[inset_0_0_20px_rgba(255,255,255,0.2)]">
                                 <Plus size={28} className="text-white" strokeWidth={3} />
                               </div>
                               <div className="flex flex-col items-start leading-none text-right">
                                 <span className="text-2xl tracking-tighter font-black drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)]">إضافة {subUnitType}</span>
                                 <span className="text-[11px] opacity-80 font-black uppercase tracking-[0.4em] mt-2 text-violet-100">عضوية جديدة</span>
                               </div>
                             </div>

                             {/* Glass Rim */}
                             <div className="absolute inset-0 border border-white/20 rounded-[2.5rem] pointer-events-none group-hover:border-white/40 transition-colors duration-700"></div>
                           </motion.button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                           {(formData.subUnits || []).map((subUnit) => (
                               <div key={subUnit.id} onClick={() => { setEditingSubUnit({...subUnit}); setIsSubUnitModalOpen(true); }} className="group relative rounded-[2.5rem] overflow-hidden bg-zinc-900/60 hover:shadow-2xl transition-all duration-300 cursor-pointer border border-white/5 hover:border-violet-500/30">
                                   <div className="h-44 relative bg-black/40 flex items-center justify-center overflow-hidden">
                                       <div className="absolute inset-0 opacity-10" style={{ backgroundColor: subUnit.color }}></div>
                                       {subUnit.logoUrl ? (
                                           <img src={subUnit.logoUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                       ) : (
                                           <Flag size={64} style={{color: subUnit.color}} className="opacity-20 group-hover:scale-110 transition-transform duration-500" />
                                       )}
                                       <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                            <button onClick={(e) => { e.stopPropagation(); setEditingSubUnit({...subUnit}); setIsSubUnitModalOpen(true); }} className="p-3 rounded-xl bg-black/80 text-white hover:bg-violet-600 backdrop-blur-md border border-white/10"><Edit2 size={16} /></button>
                                            <button onClick={(e) => { e.stopPropagation(); if(window.confirm('هل أنت متأكد من حذف هذه الوحدة الفرعية؟ لا يمكن التراجع عن هذا الإجراء.')) setFormData({...formData, subUnits: formData.subUnits.filter(su=>su.id!==subUnit.id)}); }} className="p-3 rounded-xl bg-black/80 text-red-400 hover:bg-red-600 hover:text-white backdrop-blur-md border border-white/10" title="حذف"><Trash2 size={16} /></button>
                                       </div>
                                       <div className="absolute bottom-0 left-0 right-0 h-1" style={{ backgroundColor: subUnit.color }}></div>
                                   </div>
                                   <div className="p-8 text-right">
                                       <div className="flex justify-between items-start mb-2">
                                           <h4 className="text-2xl font-black text-white truncate flex-1">{subUnit.name}</h4>
                                           <span className="text-[10px] font-black px-2 py-1 rounded-md bg-white/5 text-zinc-500 border border-white/5 uppercase">{subUnit.type}</span>
                                       </div>
                                       <p className="text-zinc-500 text-xs italic font-bold truncate opacity-60">"{subUnit.motto || 'لا يوجد شعار'}"</p>
                                       <div className="mt-6 flex items-center justify-between">
                                           <div className="flex -space-x-2 rtl:space-x-reverse">
                                               {/* Sample member avatars or count */}
                                               <div className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-zinc-900 flex items-center justify-center text-[10px] font-black text-zinc-500">
                                                   {members.filter(m => m.patrol === subUnit.name).length}
                                               </div>
                                           </div>
                                           <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest">عرض التفاصيل</span>
                                       </div>
                                   </div>
                               </div>
                           ))}
                        </div>
                   </div>
               )}

               {activeTab === 'meetings' && (
                   <div className="max-w-5xl mx-auto animate-fade-in-up space-y-10 pb-12">
                       <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900/40 p-8 rounded-[3rem] gap-6">
                           <div className="flex items-center gap-4">
                               <div className="p-4 rounded-2xl bg-fuchsia-500/10 text-fuchsia-400">
                                   <Calendar size={32} />
                               </div>
                               <div>
                                   <h3 className="text-3xl font-black text-white">سجل الاجتماعات</h3>
                                   <p className="text-xs font-bold text-zinc-500 mt-1">أرشيف المحاضر والتقارير الدورية للوحدة</p>
                               </div>
                           </div>
                           <button onClick={() => { setEditingMeeting({ id: `meet_${Date.now()}`, meetingNumber: '', title: '', date: new Date().toISOString().split('T')[0], startTime: '14:00', endTime: '16:00', location: 'مقر الفوج', nextMeetingDate: '', type: 'unit', agenda: '', report: '', attendees: [], writerId: '', chairId: '' }); setIsMeetingModalOpen(true); }} className="w-full md:w-auto bg-fuchsia-600 hover:bg-fuchsia-500 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition shadow-lg shadow-fuchsia-600/20 transform hover:-translate-y-1 active:scale-95"><Plus size={24} /> تسجيل محضر جديد</button>
                       </div>
                       <div className="space-y-4">
                           {(formData.meetings || []).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(meeting => (
                               <div key={meeting.id} onClick={() => { setEditingMeeting({...meeting}); setIsMeetingModalOpen(true); }} className="glass-panel p-6 md:p-8 rounded-[2.5rem] bg-zinc-900/40 flex flex-col md:flex-row items-center justify-between gap-6 group cursor-pointer border border-white/5 hover:border-fuchsia-500/30 transition-all">
                                   <div className="flex items-center gap-6 w-full md:w-auto">
                                       <div className="w-20 h-20 rounded-[1.8rem] bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 flex flex-col items-center justify-center font-black shrink-0 group-hover:scale-105 transition-transform">
                                           <span className="text-2xl">{new Date(meeting.date).getDate()}</span>
                                           <span className="text-[10px] uppercase">{new Date(meeting.date).toLocaleString('ar-EG', {month: 'short'})}</span>
                                       </div>
                                       <div className="text-right flex-1 min-w-0">
                                           <div className="flex items-center gap-2 mb-1">
                                               <span className="text-[10px] font-black px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/20">
                                                   {meeting.meetingNumber ? `#${meeting.meetingNumber}` : 'بدون رقم'}
                                               </span>
                                               <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                                                   {meeting.type === 'unit' ? 'اجتماع وحدة' : meeting.type === 'patrol' ? 'اجتماع طليعة' : 'اجتماع قادة'}
                                               </span>
                                           </div>
                                           <h4 className="text-xl md:text-2xl font-black text-white group-hover:text-fuchsia-400 transition-colors truncate">{meeting.title}</h4>
                                           <div className="flex flex-wrap gap-4 text-[10px] md:text-xs text-zinc-500 mt-3 font-bold">
                                               <span className="flex items-center gap-1.5"><MapPin size={14} className="text-emerald-500"/> {meeting.location}</span>
                                               <span className="flex items-center gap-1.5"><Clock size={14} className="text-violet-500"/> {meeting.startTime} - {meeting.endTime}</span>
                                               <span className="flex items-center gap-1.5 bg-white/5 text-zinc-300 px-3 py-1 rounded-full border border-white/5"><UserCheck size={14} className="text-fuchsia-400"/> {meeting.attendees.length} حاضر</span>
                                           </div>
                                       </div>
                                   </div>
                                   <div className="flex items-center gap-3 w-full md:w-auto">
                                       <button className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-white/5 text-zinc-300 hover:bg-fuchsia-600 hover:text-white font-black transition text-sm">عرض المحضر</button>
                                       <button onClick={(e) => { e.stopPropagation(); if(window.confirm('هل أنت متأكد من حذف هذا المحضر؟')) setFormData({...formData, meetings: formData.meetings.filter(m=>m.id!==meeting.id)}); }} className="p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-600 hover:text-white transition-all"><Trash2 size={18} /></button>
                                   </div>
                               </div>
                           ))}
                           {(!formData.meetings || formData.meetings.length === 0) && (
                               <div className="p-20 text-center glass-panel rounded-[3rem] border-dashed border-2 border-white/5">
                                   <Calendar size={48} className="mx-auto text-zinc-700 mb-4 opacity-20" />
                                   <p className="text-zinc-500 font-bold">لا توجد اجتماعات مسجلة حالياً</p>
                               </div>
                           )}
                       </div>
                   </div>
               )}

               {activeTab === 'members' && (
                   <div className="max-w-6xl mx-auto animate-fade-in-up space-y-8 pb-12">
                       <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900/40 p-8 rounded-[3rem] gap-6">
                           <div className="flex items-center gap-4">
                               <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400">
                                   <Users size={32} />
                               </div>
                               <div>
                                   <h3 className="text-3xl font-black text-white">أعضاء الوحدة</h3>
                                   <p className="text-xs font-bold text-zinc-500 mt-1">إدارة قائمة الأعضاء وتوزيعهم على {subUnitLabel}</p>
                               </div>
                           </div>
                           <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                               <div className="relative flex-1 md:w-72">
                                   <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                   <input
                                       type="text"
                                       placeholder="بحث عن عضو..."
                                       value={memberSearch}
                                       onChange={(e) => setMemberSearch(e.target.value)}
                                       className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pr-12 pl-4 text-white font-bold focus:border-emerald-500/50 outline-none transition-all"
                                   />
                               </div>
                               <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5 shrink-0">
                                   <button onClick={() => setMemberViewMode('list')} className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 font-black text-xs ${memberViewMode === 'list' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}><List size={16} /> قائمة</button>
                                   <button onClick={() => setMemberViewMode('grid')} className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 font-black text-xs ${memberViewMode === 'grid' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}><LayoutGrid size={16} /> شبكة</button>
                               </div>
                           </div>
                       </div>

                       {memberViewMode === 'grid' ? (
                           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                               {filteredAndSortedMembers.map(member => (
                                   <div key={member.id} className="glass-panel p-6 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 hover:border-emerald-500/30 transition-all group relative overflow-hidden">
                                       <div className="flex items-center gap-5">
                                           <div className="relative">
                                               <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-white/10 overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform">
                                                   {member.photoUrl ? (
                                                       <img src={member.photoUrl} className="w-full h-full object-cover" />
                                                   ) : (
                                                       <span className="text-2xl font-black text-zinc-600">{member.fullName[0]}</span>
                                                   )}
                                               </div>
                                               <div className={`absolute -bottom-1 -left-1 w-5 h-5 rounded-full border-4 border-zinc-900 ${member.status === 'نشط' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                           </div>
                                           <div className="text-right flex-1 min-w-0">
                                               <h4 className="text-lg font-black text-white truncate group-hover:text-emerald-400 transition-colors">{member.fullName}</h4>
                                               <div className="flex items-center gap-2 mt-1">
                                                   <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
                                                       {member.scoutMission || 'كشاف'}
                                                   </span>
                                                   <span className="text-[10px] font-bold text-zinc-500">
                                                       {member.status}
                                                   </span>
                                               </div>
                                           </div>
                                       </div>
                                       <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                                           <div className="flex gap-2">
                                               <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:bg-emerald-600 hover:text-white transition-all"><Mail size={14} /></button>
                                               <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:bg-emerald-600 hover:text-white transition-all"><Phone size={14} /></button>
                                           </div>
                                           <button className="text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:underline">الملف الشخصي</button>
                                       </div>
                                   </div>
                               ))}
                           </div>
                       ) : (
                           <div className="glass-panel rounded-[2.5rem] overflow-hidden border border-white/5 bg-zinc-900/20">
                               <div className="overflow-x-auto">
                                   <table className="w-full text-right">
                                       <thead className="bg-zinc-900/60 text-zinc-500 text-[10px] font-black uppercase">
                                           <tr>
                                               <th onClick={()=>handleMemberSort('fullName')} className="px-6 py-4 cursor-pointer hover:text-white transition-colors"><div className="flex items-center gap-2">الاسم الكامل <SortIndicator col="fullName"/></div></th>
                                               <th className="px-6 py-4">المهمة الكشفية</th>
                                               <th className="px-6 py-4">الحالة</th>
                                               <th className="px-6 py-4 text-left">الإجراءات</th>
                                           </tr>
                                       </thead>
                                       <tbody className="divide-y divide-white/5">
                                           {filteredAndSortedMembers.map(member => (
                                               <tr key={member.id} className="hover:bg-white/[0.02] transition-colors group">
                                                   <td className="px-6 py-3">
                                                       <div className="flex items-center gap-4">
                                                           <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center overflow-hidden border border-white/5">
                                                               {member.photoUrl ? (
                                                                   <img src={member.photoUrl} className="w-full h-full object-cover" />
                                                               ) : (
                                                                   <span className="text-xs font-black text-zinc-600">{member.fullName[0]}</span>
                                                               )}
                                                           </div>
                                                           <span className="font-black text-white text-sm group-hover:text-emerald-400 transition-colors">{member.fullName}</span>
                                                       </div>
                                                   </td>
                                                   <td className="px-6 py-3">
                                                       <span className="text-xs font-bold text-zinc-400">{member.scoutMission || 'كشاف'}</span>
                                                   </td>
                                                   <td className="px-6 py-3">
                                                       <div className="flex items-center gap-2">
                                                           <div className={`w-2 h-2 rounded-full ${member.status === 'نشط' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                                           <span className="text-xs font-bold text-zinc-300">{member.status}</span>
                                                       </div>
                                                   </td>
                                                   <td className="px-6 py-3 text-left">
                                                       <button className="text-[10px] font-black text-zinc-500 hover:text-emerald-400 uppercase tracking-widest transition-colors">عرض</button>
                                                   </td>
                                               </tr>
                                           ))}
                                       </tbody>
                                   </table>
                               </div>
                           </div>
                       )}

                       {filteredAndSortedMembers.length === 0 && (
                           <div className="p-20 text-center glass-panel rounded-[3rem] border-dashed border-2 border-white/5">
                               <Users size={48} className="mx-auto text-zinc-700 mb-4 opacity-20" />
                               <p className="text-zinc-500 font-bold">لا يوجد أعضاء يطابقون بحثك</p>
                           </div>
                       )}
                   </div>
               )}
                 </motion.div>
               </AnimatePresence>
           </div>
       </motion.div>

       {/* SUB-UNIT MODAL */}
       {isSubUnitModalOpen && editingSubUnit && (
           <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/98 backdrop-blur-3xl p-0 md:p-4 animate-fade-in font-sans" dir="rtl">
                <div className="glass-panel w-full max-w-5xl rounded-t-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-[0_0_120px_rgba(0,0,0,1)] flex flex-col h-[90vh] animate-slide-up md:animate-none">
                    <div className="p-6 md:p-8 bg-zinc-900/60 flex justify-between items-center relative shrink-0">
                        <div className="absolute top-0 right-0 w-full h-1.5" style={{ backgroundColor: editingSubUnit.color }}></div>
                        <h3 className="text-xl md:text-3xl font-black text-white">إعدادات ال{subUnitType}</h3>
                        <button onClick={() => {setIsSubUnitModalOpen(false); setEditingSubUnit(null);}} className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-xl md:rounded-[1.5rem] bg-white/5 text-zinc-400 hover:text-white transition duration-300 active:rotate-90"><X size={24} className="md:w-8 md:h-8" /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 md:space-y-10 bg-black/20 text-right scrollbar-thin">
                        <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40">
                            <h4 className="text-xl font-black text-white mb-8 flex items-center gap-4"><Palette size={20} className="text-violet-400"/> الهوية والاسم</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="md:col-span-2">
                                    <label className="text-xs font-black text-zinc-500 mb-3 block">اسم ال{subUnitType}</label>
                                    <input type="text" value={editingSubUnit.name} onChange={e => setEditingSubUnit({...editingSubUnit, name: e.target.value})} className="w-full bg-black/40 rounded-2xl p-5 text-xl font-black text-white outline-none" placeholder={`اسم ال${subUnitType}...`} />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-zinc-500 mb-3 block">اللون المفضل</label>
                                    <div className="flex gap-3">
                                        <input type="color" value={editingSubUnit.color} onChange={e => setEditingSubUnit({...editingSubUnit, color: e.target.value})} className="w-20 h-[68px] rounded-2xl bg-black/40 p-2 cursor-pointer transition-transform hover:scale-105" />
                                        <div className="flex-1 bg-black/40 rounded-2xl flex items-center justify-center font-mono text-zinc-400 text-xs font-black">{editingSubUnit.color}</div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-zinc-500 mb-1 block">شعار نصي (Motto)</label>
                                    <input type="text" value={editingSubUnit.motto} onChange={e => setEditingSubUnit({...editingSubUnit, motto: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-bold outline-none" placeholder="شعار الابتداء..." />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-zinc-500 mb-1 block">صيحة (Saiha)</label>
                                    <input type="text" value={editingSubUnit.chant} onChange={e => setEditingSubUnit({...editingSubUnit, chant: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-bold outline-none" placeholder={`صيحة ال${subUnitType}...`} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-zinc-500 mb-1 block">صورة ال{subUnitType}</label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-xl bg-black/40 flex items-center justify-center overflow-hidden shrink-0">
                                            {editingSubUnit.logoUrl ? <img src={editingSubUnit.logoUrl} className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-zinc-600" />}
                                        </div>
                                        <label className="flex-1 bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-2xl cursor-pointer transition-all text-center text-xs font-black flex items-center justify-center gap-2">
                                            <Camera size={16} /> رفع الصورة
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onload = (ev) => { if (ev.target?.result) setEditingSubUnit({...editingSubUnit, logoUrl: ev.target.result as string}); };
                                                    reader.readAsDataURL(file);
                                                }
                                            }} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="glass-panel p-8 rounded-[2.5rem] border border-amber-500/20 bg-amber-500/5">
                                <MemberSelector label={leaderLabel} value={editingSubUnit.leaderId} options={availableScouts} onChange={(val:string) => setEditingSubUnit({...editingSubUnit, leaderId: val})} placeholder={`-- اختر ${leaderLabel} --`} icon={Shield} />
                            </div>
                            <div className="glass-panel p-8 rounded-[2.5rem] border border-fuchsia-500/20 bg-fuchsia-500/5">
                                <MemberSelector label={viceLeaderLabel} value={editingSubUnit.viceLeaderId} options={availableScouts} onChange={(val:string) => setEditingSubUnit({...editingSubUnit, viceLeaderId: val})} placeholder={`-- اختر ${viceLeaderLabel} --`} icon={Users} />
                            </div>
                        </div>

                        <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40">
                            <div className="flex justify-between items-center mb-8">
                                <h4 className="text-xl font-black text-white flex items-center gap-4"><Briefcase size={20} className="text-purple-400"/> المهام والتكليفات</h4>
                                <button onClick={addNewRole} className="px-5 py-2.5 bg-white/5 hover:bg-violet-600/20 text-violet-400 rounded-xl flex items-center gap-2 font-black transition text-sm"><Plus size={16} /> إضافة مهمة</button>
                            </div>
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                                {editingSubUnit.roles.map((role, index) => (
                                    <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-black/30 p-5 rounded-2xl group">
                                        <div className="flex-1 w-full space-y-2">
                                            <label className="text-[10px] font-black text-zinc-500 mr-1 uppercase">عنوان المهمة</label>
                                            <input type="text" value={role.roleName} onChange={(e) => updateRoleName(index, e.target.value)} className="w-full bg-zinc-900 rounded-xl p-3 text-sm font-black text-white outline-none" placeholder="مثال: أمين السر" />
                                        </div>
                                        <div className="flex-[1.5] w-full space-y-2">
                                            <label className="text-[10px] font-black text-zinc-500 mr-1 uppercase">العضو المكلف</label>
                                            <MemberSelector value={role.memberId} options={availableScouts} onChange={(val:string) => updateRoleMember(index, val)} placeholder="-- اختر العضو --" disabledIds={editingSubUnit.roles.map(r=>r.memberId).filter(id => id !== role.memberId)} />
                                        </div>
                                        <button onClick={() => { if (window.confirm('هل أنت متأكد من حذف هذه المهمة؟')) removeRole(index); }} className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"><Trash2 size={20} /></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="p-6 md:p-8 bg-zinc-900/60 flex flex-col sm:flex-row justify-end gap-3 md:gap-4 shrink-0">
                        <button onClick={() => {setIsSubUnitModalOpen(false); setEditingSubUnit(null);}} className="w-full sm:w-auto px-6 py-3 md:px-8 md:py-4 rounded-xl md:rounded-2xl border border-zinc-700 text-zinc-400 font-black hover:bg-white/5 transition min-h-[44px]">إلغاء</button>
                        <button onClick={saveSubUnit} className="w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 rounded-xl md:rounded-2xl bg-gradient-to-r from-violet-600 to-violet-400 text-white font-black shadow-xl transform hover:-translate-y-1 transition flex items-center justify-center gap-2 min-h-[44px]"><Save size={18} className="md:w-5 md:h-5" /> تثبيت ال{subUnitType}</button>
                    </div>
                </div>
           </div>
       )}

       {/* MEETING MODAL (MAINTAINED) */}
       {isMeetingModalOpen && editingMeeting && (
           <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center bg-black/98 backdrop-blur-3xl p-0 md:p-4 animate-fade-in font-sans" dir="rtl">
                <div className="glass-panel w-full max-w-6xl rounded-t-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-[0_0_150px_rgba(0,0,0,1)] flex flex-col h-[90vh] animate-slide-up md:animate-none">
                    <div className="p-6 md:p-8 bg-zinc-900/60 flex justify-between items-center relative shrink-0">
                        <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r from-fuchsia-600 to-fuchsia-400"></div>
                        <h3 className="text-xl md:text-3xl font-black text-white">{editingMeeting.id.startsWith('meet_') && editingMeeting.title ? 'محضر الاجتماع' : 'تسجيل محضر جديد'}</h3>
                        <button onClick={() => {setIsMeetingModalOpen(false); setEditingMeeting(null);}} className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-xl md:rounded-[1.5rem] bg-white/5 text-zinc-400 hover:text-white transition active:rotate-90 duration-300"><X size={24} className="md:w-8 md:h-8" /></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 md:space-y-12 bg-black/20 text-right scrollbar-thin">
                        <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><HashIcon size={12}/> رقم الاجتماع</label>
                                <input type="text" value={editingMeeting.meetingNumber} onChange={e => setEditingMeeting({...editingMeeting, meetingNumber: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-mono outline-none" placeholder="2024/..." />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><Type size={12}/> عنوان الاجتماع</label>
                                <input type="text" value={editingMeeting.title} onChange={e => setEditingMeeting({...editingMeeting, title: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-black outline-none" placeholder="الموضوع..." />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><Settings2 size={12}/> النوع</label>
                                <CustomSelect value={editingMeeting.type === 'unit' ? 'اجتماع وحدة' : editingMeeting.type === 'patrol' ? 'اجتماع طليعة' : 'اجتماع قادة'} options={['اجتماع وحدة', 'اجتماع طليعة', 'اجتماع قادة']} onChange={(v) => setEditingMeeting({...editingMeeting, type: v === 'اجتماع وحدة' ? 'unit' : v === 'اجتماع طليعة' ? 'patrol' : 'leader' as any})} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><Calendar size={12}/> التاريخ</label>
                                <input type="date" value={editingMeeting.date} onChange={e => setEditingMeeting({...editingMeeting, date: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-bold outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><Clock size={12}/> التوقيت</label>
                                <div className="flex gap-2">
                                    <input type="time" value={editingMeeting.startTime} onChange={e => setEditingMeeting({...editingMeeting, startTime: e.target.value})} className="flex-1 bg-black/40 rounded-2xl p-4 text-white font-mono text-center outline-none" />
                                    <input type="time" value={editingMeeting.endTime} onChange={e => setEditingMeeting({...editingMeeting, endTime: e.target.value})} className="flex-1 bg-black/40 rounded-2xl p-4 text-white font-mono text-center outline-none" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-zinc-500 flex items-center gap-2"><MapPin size={12}/> المكان</label>
                                <input type="text" value={editingMeeting.location} onChange={e => setEditingMeeting({...editingMeeting, location: e.target.value})} className="w-full bg-black/40 rounded-2xl p-4 text-white font-bold outline-none" placeholder="مكان الانعقاد..." />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 space-y-6">
                                <MemberSelector label="رئيس الاجتماع" value={editingMeeting.chairId} options={availableLeaders} onChange={(val:string) => setEditingMeeting({...editingMeeting, chairId: val})} placeholder="-- اختر --" icon={Shield} />
                                <MemberSelector label="كاتب المحضر" value={editingMeeting.writerId} options={unitMembers} onChange={(val:string) => setEditingMeeting({...editingMeeting, writerId: val})} placeholder="-- اختر --" icon={Edit2} />
                             </div>
                             <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 space-y-2">
                                <label className="text-xs font-black text-zinc-500">الاجتماع القادم</label>
                                <input type="date" value={editingMeeting.nextMeetingDate} onChange={e => setEditingMeeting({...editingMeeting, nextMeetingDate: e.target.value})} className="w-full bg-black/40 rounded-2xl p-5 text-white font-bold outline-none" />
                             </div>
                        </div>

                        <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40">
                            <h4 className="text-xl font-black text-white mb-8 flex items-center gap-4"><Users size={20} className="text-violet-400"/> سجل الحضور</h4>
                            <div className="overflow-hidden rounded-2xl">
                                <table className="w-full text-right">
                                    <thead className="bg-black/40 text-[10px] font-black uppercase text-zinc-500">
                                        <tr>
                                            <th className="px-6 py-4">العضو</th>
                                            <th className="px-6 py-4">المهمة الكشفية</th>
                                            <th className="px-6 py-4 text-center w-24">الحالة</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-800/50">
                                        {unitMembers.map(member => (
                                            <tr key={member.id} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => toggleAttendance(member.id)}>
                                                <td className="px-6 py-4 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-black text-zinc-400 overflow-hidden">
                                                        {member.photoUrl ? <img src={member.photoUrl} className="w-full h-full object-cover" /> : member.fullName[0]}
                                                    </div>
                                                    <span className={`font-bold text-sm ${editingMeeting.attendees.includes(member.id) ? 'text-white' : 'text-zinc-500'}`}>{member.fullName}</span>
                                                </td>
                                                <td className="px-6 py-4 text-zinc-400 text-xs font-bold">{member.scoutMission || 'كشاف'}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className={`w-6 h-6 rounded-lg mx-auto border transition-all flex items-center justify-center ${editingMeeting.attendees.includes(member.id) ? 'bg-violet-600 border-violet-400 text-white' : 'bg-zinc-900 border-zinc-700 text-transparent'}`}><CheckSquare size={14} /></div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 space-y-4">
                                <h4 className="text-xl font-black text-white flex items-center gap-4"><FileText size={20} className="text-purple-400"/> جدول الأعمال</h4>
                                <textarea value={editingMeeting.agenda} onChange={e => setEditingMeeting({...editingMeeting, agenda: e.target.value})} className="w-full h-32 bg-black/40 rounded-[2rem] p-6 text-white outline-none" placeholder="اكتب النقاط..." />
                            </div>
                            <div className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 space-y-4">
                                <h4 className="text-xl font-black text-white flex items-center gap-4"><MessageSquare size={20} className="text-amber-400"/> التقرير والقرارات</h4>
                                <textarea value={editingMeeting.report} onChange={e => setEditingMeeting({...editingMeeting, report: e.target.value})} className="w-full h-48 bg-black/40 rounded-[2rem] p-6 text-white outline-none" placeholder="ملخص الاجتماع..." />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-8 bg-zinc-900/60 flex flex-col sm:flex-row justify-end gap-3 md:gap-4 shrink-0">
                        <button onClick={() => {setIsMeetingModalOpen(false); setEditingMeeting(null);}} className="w-full sm:w-auto px-6 py-3 md:px-8 md:py-4 rounded-xl md:rounded-2xl border border-zinc-700 text-zinc-400 font-black hover:bg-white/5 transition duration-300 min-h-[44px]">إلغاء</button>
                        <button onClick={() => {
                            if (!editingMeeting.title) { alert("يرجى إدخال العنوان"); return; }
                            setFormData(prev => {
                                const meetings = prev.meetings || [];
                                const exists = meetings.find(m => m.id === editingMeeting.id);
                                return { ...prev, meetings: exists ? meetings.map(m => m.id === editingMeeting.id ? editingMeeting : m) : [...meetings, editingMeeting] };
                            });
                            setIsMeetingModalOpen(false); setEditingMeeting(null);
                        }} className="w-full sm:w-auto px-6 py-3 md:px-12 md:py-4 rounded-xl md:rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black shadow-xl transform hover:-translate-y-1 transition flex items-center justify-center gap-2 min-h-[44px]"><Save size={18} className="md:w-5 md:h-5" /> تثبيت المحضر</button>
                    </div>
                </div>
           </div>
       )}
    </motion.div>
  );
};
