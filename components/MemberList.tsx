
import React, { useState, useMemo } from 'react';
import { Member, Role, AppSettings } from '../types';
import { UNITS } from '../constants';
import { 
  Edit2, Trash2, Eye, Search, UserPlus, Users, UserCheck, 
  LayoutGrid, List, ArrowUpDown, 
  ArrowUp, ArrowDown, Info, FileSpreadsheet, FileText, Loader2,
  Filter, X, Zap
} from 'lucide-react';
import { CustomSelect } from './CustomSelect';
import { MemberName } from './MemberName';
import { exportMembersToExcel, exportMembersToPDF } from '../services/exportService';
import { motion, AnimatePresence } from 'framer-motion';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { QuickMemberRegistrationModal } from './QuickMemberRegistrationModal';

interface MemberListProps {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
  onView: (member: Member) => void;
  onAdd: () => void;
  generatedId: string;
  settings: AppSettings;
  onQuickSave: (member: Member) => void;
}

type SortConfig = {
    key: keyof Member | 'age';
    direction: 'asc' | 'desc' | null;
};

export const MemberList: React.FC<MemberListProps> = ({ 
    members, onEdit, onDelete, onView, onAdd, generatedId, settings, onQuickSave 
}) => {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'fullName', direction: null });
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [genderFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<string | null>(null);

  const confirmDelete = (id: string) => {
      setMemberToDelete(id);
      setDeleteModalOpen(true);
  };

  const handleDelete = () => {
      if (memberToDelete) {
          onDelete(memberToDelete);
          setMemberToDelete(null);
      }
  };

  const handleExportPDF = async () => {
      setIsExportingPDF(true);
      try {
          await exportMembersToPDF(sortedAndFilteredMembers);
      } finally {
          setIsExportingPDF(false);
      }
  };

  const handleSort = (key: SortConfig['key']) => {
      let direction: SortConfig['direction'] = 'asc';
      if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
      else if (sortConfig.key === key && sortConfig.direction === 'desc') direction = null;
      setSortConfig({ key, direction });
  };

  const getAge = (dob: string) => {
      if (!dob) return 0;
      return new Date().getFullYear() - new Date(dob).getFullYear();
  };

  const sortedAndFilteredMembers = useMemo(() => {
    let result = members.filter(member => {
      const matchesSearch = member.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            member.membershipId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'all' || member.role === roleFilter;
      const matchesUnit = unitFilter === 'all' || member.unit === unitFilter;
      const matchesGender = genderFilter === 'all' || member.gender === genderFilter;
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      return matchesSearch && matchesRole && matchesUnit && matchesGender && matchesStatus;
    });

    if (sortConfig.direction) {
        result.sort((a, b) => {
            let aVal: any = sortConfig.key === 'age' ? getAge(a.dob) : a[sortConfig.key as keyof Member];
            let bVal: any = sortConfig.key === 'age' ? getAge(b.dob) : b[sortConfig.key as keyof Member];
            
            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return result;
  }, [members, searchTerm, roleFilter, unitFilter, genderFilter, statusFilter, sortConfig]);

  const SortIcon = ({ column }: { column: SortConfig['key'] }) => {
      if (sortConfig.key !== column) return <ArrowUpDown size={14} className="opacity-20 group-hover:opacity-100" />;
      if (sortConfig.direction === 'asc') return <ArrowUp size={14} className="text-violet-400" />;
      if (sortConfig.direction === 'desc') return <ArrowDown size={14} className="text-violet-400" />;
      return <ArrowUpDown size={14} className="opacity-20" />;
  };

  return (
    <div className="flex flex-col flex-1 gap-8 animate-fade-in relative z-10 min-h-full pb-8">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-2">
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-violet-400 font-bold text-xs bg-violet-500/10 px-3 py-1.5 rounded-full w-fit border border-violet-500/10"
                >
                    <Users size={14} />
                    <span>إدارة الموارد البشرية</span>
                </motion.div>
                <motion.h1 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight"
                >
                    إدارة <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500">الأعضاء</span>
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-zinc-500 text-base md:text-lg max-w-2xl"
                >
                    قاعدة البيانات المركزية للفوج، تتبع المسار الكشفي والبيانات الإدارية.
                </motion.p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 w-full sm:w-auto">
                    <button 
                        onClick={() => exportMembersToExcel(sortedAndFilteredMembers)}
                        className="flex-1 sm:flex-none px-4 py-2.5 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-bold"
                        title="تصدير Excel"
                    >
                        <FileSpreadsheet size={16} />
                        <span>Excel</span>
                    </button>
                    <div className="w-px h-5 bg-white/5 self-center mx-1"></div>
                    <button 
                        onClick={handleExportPDF}
                        disabled={isExportingPDF}
                        className={`flex-1 sm:flex-none px-4 py-2.5 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-bold ${isExportingPDF ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="تصدير PDF"
                    >
                        {isExportingPDF ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
                        <span>{isExportingPDF ? 'جاري...' : 'PDF'}</span>
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <button 
                        onClick={() => setIsQuickAddOpen(true)} 
                        className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white px-8 py-3.5 rounded-2xl flex items-center justify-center gap-3 font-black shadow-xl hover:shadow-violet-500/20 transition-all active:scale-95 group"
                    >
                        <Zap size={20} className="group-hover:animate-pulse" />
                        <span>تسجيل سريع</span>
                    </button>
                    <button 
                        onClick={onAdd} 
                        className="relative group w-full sm:w-auto px-10 py-4 rounded-[2rem] font-black transition-all active:scale-95 overflow-hidden bg-zinc-950 border border-white/10 shadow-2xl"
                    >
                        {/* The "Legendary Flash" - Rotating Conic Gradient */}
                        <div className="absolute inset-[-200%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_150deg,rgba(167,139,250,0.3)_180deg,transparent_210deg,transparent_360deg)] animate-spin-slow opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        
                        {/* Deep Black Inner Surface */}
                        <div className="absolute inset-[2px] bg-zinc-950 rounded-[calc(2rem-2px)] z-10 group-hover:bg-zinc-900/90 transition-colors duration-500"></div>

                        {/* Liquid Glow Pulse */}
                        <div className="absolute inset-0 z-20 bg-gradient-to-br from-violet-600/0 via-violet-600/5 to-fuchsia-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse"></div>

                        {/* High-Contrast Shimmer Beam */}
                        <div className="absolute inset-0 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none">
                            <div className="absolute top-0 left-[-150%] w-[100%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-35deg] animate-shimmer"></div>
                        </div>

                        {/* Content with Masterpiece Styling */}
                        <div className="relative z-40 flex items-center justify-center gap-4">
                            <motion.div
                                animate={{ 
                                    y: [0, -3, 0],
                                    filter: ["drop-shadow(0 0 0px rgba(167,139,250,0))", "drop-shadow(0 0 10px rgba(167,139,250,0.5))", "drop-shadow(0 0 0px rgba(167,139,250,0))"]
                                }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <div className="p-2 bg-white/5 rounded-xl border border-white/10 group-hover:border-violet-500/50 transition-colors">
                                    <UserPlus size={20} className="text-violet-400" />
                                </div>
                            </motion.div>
                            <div className="flex flex-col items-start">
                                <span className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] group-hover:text-violet-400 transition-colors">عضوية كاملة</span>
                                <span className="text-sm font-black text-white tracking-wider">إضافة عضو جديد</span>
                            </div>
                        </div>

                        {/* Outer Atmospheric Glow */}
                        <div className="absolute inset-0 rounded-[2rem] shadow-[0_0_40px_-10px_rgba(139,92,246,0.4)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    </button>
                </div>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="glass-panel rounded-[2.5rem] overflow-hidden flex flex-col flex-1 shadow-2xl relative min-h-[600px] border border-white/5">
            {/* Controls Header - Consolidated for Mobile */}
            <div className="p-3 md:p-6 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 sticky top-0 z-30">
                <div className="flex items-center gap-2 md:gap-6">
                    {/* Search - Flexible */}
                    <div className="relative flex-1 group">
                        <Search className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" size={16} />
                        <input 
                            type="text" 
                            placeholder="بحث..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="w-full bg-black/20 hover:bg-black/40 focus:bg-black/40 border border-white/5 focus:border-violet-500/50 rounded-xl md:rounded-2xl py-2 md:py-3 pr-9 md:pr-11 pl-3 md:pl-4 text-white outline-none transition-all text-xs md:text-sm font-medium" 
                        />
                    </div>

                    {/* Actions Group - Compact on Mobile */}
                    <div className="flex items-center gap-1.5 md:gap-4 shrink-0">
                        {/* Filter Toggle */}
                        <button 
                            onClick={() => setShowFilters(!showFilters)}
                            className={`p-2 md:p-3 rounded-xl md:rounded-2xl border transition-all flex items-center gap-2 ${showFilters ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20' : 'bg-black/20 border-white/5 text-zinc-400 hover:text-white hover:bg-black/40'}`}
                            title="تصفية"
                        >
                            {showFilters ? <X size={16} /> : <Filter size={16} />}
                            <span className="hidden lg:inline text-xs font-bold">تصفية</span>
                        </button>

                        {/* View Switcher - Mini on Mobile */}
                        <div className="flex bg-black/20 p-1 rounded-xl md:rounded-2xl border border-white/5">
                            <button 
                                onClick={() => setViewMode('table')} 
                                className={`p-1.5 md:p-2 rounded-lg md:rounded-xl transition-all ${viewMode === 'table' ? 'bg-white/10 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <List size={16} />
                            </button>
                            <button 
                                onClick={() => setViewMode('grid')} 
                                className={`p-1.5 md:p-2 rounded-lg md:rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <LayoutGrid size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Collapsible Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0, marginTop: 0 }}
                            animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                            exit={{ height: 0, opacity: 0, marginTop: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden"
                        >
                            <div className="flex flex-wrap items-center gap-3 p-4 bg-black/40 rounded-[2rem] border border-white/5">
                                <div className="flex-1 min-w-[140px]">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5 block mr-2">الصفة</label>
                                    <CustomSelect 
                                        value={roleFilter === 'all' ? 'كل الصفات' : roleFilter} 
                                        options={['كل الصفات', ...Object.values(Role)]} 
                                        onChange={(val) => setRoleFilter(val === 'كل الصفات' ? 'all' : val)} 
                                        variant="minimal"
                                    />
                                </div>
                                <div className="w-px h-8 bg-white/5 hidden md:block"></div>
                                <div className="flex-1 min-w-[140px]">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5 block mr-2">الوحدة</label>
                                    <CustomSelect 
                                        value={unitFilter === 'all' ? 'كل الوحدات' : unitFilter} 
                                        options={['كل الوحدات', ...UNITS]} 
                                        onChange={(val) => setUnitFilter(val === 'كل الوحدات' ? 'all' : val)} 
                                        variant="minimal"
                                    />
                                </div>
                                <div className="w-px h-8 bg-white/5 hidden md:block"></div>
                                <div className="flex-1 min-w-[140px]">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5 block mr-2">الحالة</label>
                                    <CustomSelect 
                                        value={statusFilter === 'all' ? 'كل الحالات' : statusFilter} 
                                        options={['كل الحالات', 'نشط', 'معلق', 'غير نشط']} 
                                        onChange={(val) => setStatusFilter(val === 'كل الحالات' ? 'all' : val)} 
                                        variant="minimal"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* List/Grid Container */}
            <div className="flex-1 overflow-auto bg-black/5 scrollbar-thin min-h-0 w-full relative">
                {viewMode === 'table' ? (
                    <div className="min-w-full inline-block align-middle">
                        <table className="w-full text-right whitespace-nowrap border-collapse">
                            <thead className="bg-zinc-900/80 text-zinc-500 text-[10px] font-black uppercase sticky top-0 z-20 backdrop-blur-3xl border-b border-white/5">
                                <tr>
                                    <th onClick={() => handleSort('fullName')} className="px-6 py-4 cursor-pointer hover:text-white group transition-colors">
                                        <div className="flex items-center gap-2">الاسم الكامل <SortIcon column="fullName" /></div>
                                    </th>
                                    <th onClick={() => handleSort('membershipId')} className="px-6 py-4 cursor-pointer hover:text-white group transition-colors">
                                        <div className="flex items-center gap-2">رقم العضوية <SortIcon column="membershipId" /></div>
                                    </th>
                                    <th onClick={() => handleSort('age')} className="px-6 py-4 cursor-pointer hover:text-white group transition-colors">
                                        <div className="flex items-center gap-2">السن <SortIcon column="age" /></div>
                                    </th>
                                    <th className="px-6 py-4">الوحدة</th>
                                    <th className="px-6 py-4">الصفة</th>
                                    <th className="px-6 py-4">الحالة</th>
                                    <th className="px-6 py-4 text-center">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.02]">
                                {sortedAndFilteredMembers.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-32 text-center">
                                            <div className="flex flex-col items-center gap-4 opacity-20">
                                                <Search size={48} />
                                                <p className="text-xl font-black">لا توجد نتائج مطابقة</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    sortedAndFilteredMembers.map(member => (
                                        <tr key={member.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 border border-white/5 group-hover:scale-105 transition-transform">
                                                        {member.photoUrl && member.photoUrl.trim() !== "" ? (
                                                            <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                                        ) : (
                                                            <span className="text-lg font-black text-zinc-600">{member.fullName[0]}</span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <MemberName 
                                                            name={member.fullName} 
                                                            nameForeign={member.fullNameForeign} 
                                                            size="sm" 
                                                        />
                                                        <span className="text-zinc-500 text-[10px] font-bold mt-0.5">{member.gender}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-400 font-mono text-xs tracking-wider">{member.membershipId}</td>
                                            <td className="px-6 py-4 text-zinc-400 font-bold">{getAge(member.dob)} سنة</td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-black bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg text-zinc-300">
                                                    {member.unit}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-black bg-violet-500/10 border border-violet-500/10 px-3 py-1.5 rounded-lg text-violet-400">
                                                    {member.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${member.status === 'نشط' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`}></div>
                                                    <span className={`text-[10px] font-black ${member.status === 'نشط' ? 'text-emerald-400' : 'text-rose-400'}`}>{member.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => onView(member)} className="p-2.5 bg-white/5 text-zinc-400 rounded-xl hover:bg-fuchsia-500 hover:text-white transition-all active:scale-90" title="عرض"><Eye size={16}/></button>
                                                    <button onClick={() => onEdit(member)} className="p-2.5 bg-white/5 text-zinc-400 rounded-xl hover:bg-violet-500 hover:text-white transition-all active:scale-90" title="تعديل"><Edit2 size={16}/></button>
                                                    <button onClick={() => confirmDelete(member.id)} className="p-2.5 bg-white/5 text-zinc-400 rounded-xl hover:bg-rose-500 hover:text-white transition-all active:scale-90" title="حذف"><Trash2 size={16}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4 2xl:gap-6 p-4 md:p-6">
                        {sortedAndFilteredMembers.map(member => (
                            <motion.div 
                                layout
                                key={member.id} 
                                className="glass-panel p-6 rounded-[2.5rem] hover:shadow-2xl hover:shadow-violet-500/10 transition-all group relative border border-white/5 flex flex-col items-center"
                            >
                                <div className="absolute top-4 left-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => onView(member)} className="p-2 bg-black/40 text-zinc-400 hover:text-fuchsia-400 rounded-lg transition"><Eye size={14}/></button>
                                    <button onClick={() => onEdit(member)} className="p-2 bg-black/40 text-zinc-400 hover:text-violet-400 rounded-lg transition"><Edit2 size={14}/></button>
                                    <button onClick={() => confirmDelete(member.id)} className="p-2 bg-black/40 text-zinc-400 hover:text-rose-400 rounded-lg transition"><Trash2 size={14}/></button>
                                </div>
                                
                                <div className="w-24 h-24 rounded-[2rem] bg-zinc-800 mb-6 flex items-center justify-center text-zinc-600 text-4xl font-black border-4 border-white/5 shadow-xl group-hover:scale-110 transition-transform overflow-hidden">
                                    {member.photoUrl ? <img src={member.photoUrl} className="w-full h-full object-cover" /> : member.fullName[0]}
                                </div>
                                
                                <MemberName 
                                    name={member.fullName} 
                                    nameForeign={member.fullNameForeign} 
                                    size="md" 
                                    className="text-center w-full px-2"
                                />
                                <p className="text-center text-[10px] text-zinc-500 font-mono mt-1 tracking-widest">{member.membershipId}</p>
                                
                                <div className="mt-6 w-full space-y-3">
                                    <div className="flex justify-between items-center text-[10px] font-bold">
                                        <span className="text-zinc-500 uppercase tracking-wider">الوحدة</span>
                                        <span className="text-white">{member.unit}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-bold">
                                        <span className="text-zinc-500 uppercase tracking-wider">الصفة</span>
                                        <span className="text-violet-400">{member.role}</span>
                                    </div>
                                    <div className="pt-3 border-t border-white/5 flex justify-center">
                                        <div className={`flex items-center gap-1.5 text-[10px] font-black px-3 py-1 rounded-full ${member.status === 'نشط' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                            <div className={`w-1 h-1 rounded-full ${member.status === 'نشط' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                                            {member.status}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* List Footer */}
            <div className="p-6 bg-white/[0.02] backdrop-blur-3xl flex flex-col md:flex-row justify-between items-center gap-6 shrink-0 border-t border-white/5">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-400">
                            <Users size={20} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-black text-lg leading-none">{sortedAndFilteredMembers.length}</span>
                            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">إجمالي النتائج</span>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-white/5 hidden sm:block"></div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                            <UserCheck size={20} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-emerald-400 font-black text-lg leading-none">{sortedAndFilteredMembers.filter(m => m.status === 'نشط').length}</span>
                            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">أعضاء نشطون</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 bg-white/5 px-5 py-2.5 rounded-2xl border border-white/5">
                    <Info size={14} className="text-violet-400" />
                    <span>نصيحة: استخدم الفلاتر لتضييق نطاق البحث والوصول السريع للبيانات</span>
                </div>
            </div>
        </div>

        <DeleteConfirmModal 
            isOpen={deleteModalOpen}
            onClose={() => setDeleteModalOpen(false)}
            onConfirm={handleDelete}
            title="حذف عضو"
            message="هل أنت متأكد من حذف هذا العضو؟ سيتم حذف كافة بياناته وسجله الكشفي نهائياً."
        />

        <QuickMemberRegistrationModal 
            isOpen={isQuickAddOpen}
            onClose={() => setIsQuickAddOpen(false)}
            onSave={onQuickSave}
            generatedId={generatedId}
            settings={settings}
        />
    </div>
  );
};
