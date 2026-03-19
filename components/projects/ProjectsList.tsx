import React, { useState } from 'react';
import { Project } from '../../types';
import { Plus, Search, FolderKanban, CheckCircle2, Clock, DollarSign, Activity, Users, Scale } from 'lucide-react';
import { motion } from 'framer-motion';
import { StatCard } from '../StatCard';

interface Props {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onCreateClick: () => void;
  onEditClick: (project: Project) => void;
  onDeleteClick: (projectId: string) => void;
}

export const ProjectsList: React.FC<Props> = ({ projects, onSelectProject, onCreateClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.projectNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesType = filterType === 'all' || p.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const activeProjects = projects.filter(p => p.status === 'قيد التنفيذ').length;
  const completedProjects = projects.filter(p => p.status === 'مكتمل').length;
  const delayedProjects = projects.filter(p => p.status === 'متوقف').length;
  
  const totalBudget = projects.reduce((acc, p) => {
    return acc + p.finances.filter(f => f.type === 'مدخول').reduce((sum, f) => sum + f.amount, 0);
  }, 0);
  
  const totalExpenses = projects.reduce((acc, p) => {
    return acc + p.finances.filter(f => f.type === 'مصروف').reduce((sum, f) => sum + f.amount, 0);
  }, 0);

  const financialBalance = totalBudget - totalExpenses;

  return (
    <div className="relative space-y-8">
      {/* Decorative Background Elements */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white flex items-center gap-3 tracking-tight">
            <div className="p-2.5 bg-indigo-500/20 rounded-2xl border border-indigo-500/30 shadow-inner shadow-indigo-500/10">
              <FolderKanban className="text-indigo-400" size={28} />
            </div>
            إدارة المشاريع
          </h2>
          <p className="text-zinc-500 text-sm font-medium mr-14">تتبع وإدارة المشاريع الكشفية باحترافية</p>
        </div>

        {/* Masterpiece "New Project" Button */}
        <motion.button 
          onClick={onCreateClick}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="group relative px-8 py-3.5 rounded-2xl font-bold text-white overflow-hidden shadow-2xl transition-all duration-500"
        >
          {/* Deep Cosmic Background */}
          <div className="absolute inset-0 bg-[#050505]" />
          
          {/* Animated Gradient Core */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 180, 270, 360],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0deg,#6366f1_90deg,transparent_180deg,#a855f7_270deg,transparent_360deg)] opacity-50 blur-2xl"
          />

          {/* Liquid Mesh Animation */}
          <div className="absolute inset-0 opacity-30 mix-blend-overlay">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#818cf8,transparent_70%)] animate-pulse" />
          </div>

          {/* Glass Rim Highlight */}
          <div className="absolute inset-0 rounded-2xl border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]" />
          
          {/* Shimmer Beam */}
          <motion.div 
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
          />

          <div className="relative flex items-center gap-3">
            <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-md border border-white/20 group-hover:rotate-90 transition-transform duration-500">
              <Plus size={20} className="text-white" />
            </div>
            <span className="tracking-wide">مشروع جديد</span>
          </div>
        </motion.button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 relative z-10">
        <StatCard label="مشاريع نشطة" value={activeProjects} icon={Activity} colorClass="from-blue-500 via-indigo-500 to-violet-600" />
        <StatCard label="مشاريع مكتملة" value={completedProjects} icon={CheckCircle2} colorClass="from-emerald-400 via-teal-500 to-cyan-600" />
        <StatCard label="مشاريع متوقفة" value={delayedProjects} icon={Clock} colorClass="from-rose-500 via-pink-500 to-purple-600" />
        <StatCard label="إجمالي الميزانية" value={`${totalBudget.toLocaleString()} د.ج`} icon={DollarSign} colorClass="from-amber-400 via-orange-500 to-yellow-600" />
        <StatCard label="إجمالي المصاريف" value={`${totalExpenses.toLocaleString()} د.ج`} icon={DollarSign} colorClass="from-red-500 via-rose-500 to-orange-600" />
        <StatCard label="التوازن و التنسيق" value={`${financialBalance.toLocaleString()} د.ج`} icon={Scale} colorClass="from-indigo-400 via-purple-500 to-pink-600" />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 relative z-10">
        <div className="relative flex-1 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="بحث عن مشروع..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl py-4 pr-12 pl-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all shadow-inner"
          />
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 appearance-none cursor-pointer min-w-[140px] font-medium"
            >
              <option value="all">جميع الحالات</option>
              <option value="قيد التخطيط">قيد التخطيط</option>
              <option value="قيد التنفيذ">قيد التنفيذ</option>
              <option value="متوقف">متوقف</option>
              <option value="مكتمل">مكتمل</option>
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
              <Clock size={16} />
            </div>
          </div>
          <div className="relative">
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 appearance-none cursor-pointer min-w-[140px] font-medium"
            >
              <option value="all">جميع الأنواع</option>
              <option value="تربوي">تربوي</option>
              <option value="تنموي">تنموي</option>
              <option value="استثماري">استثماري</option>
              <option value="اجتماعي">اجتماعي</option>
              <option value="بيئي">بيئي</option>
              <option value="داخلي">داخلي</option>
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
              <Activity size={16} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
        {filteredProjects.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-20 text-center text-zinc-500 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl"
          >
            <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
              <FolderKanban size={48} className="text-indigo-400 opacity-50" />
            </div>
            <p className="text-xl font-bold text-white mb-2">لا توجد مشاريع مطابقة</p>
            <p className="text-zinc-500">جرب تغيير معايير البحث أو الفلترة</p>
          </motion.div>
        ) : (
          filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
              onClick={() => onSelectProject(project)}
              className="group relative bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] overflow-hidden hover:border-indigo-500/50 transition-all duration-500 cursor-pointer shadow-2xl"
            >
              {/* Card Glow Effect */}
              <div className="absolute -inset-px bg-gradient-to-br from-indigo-500/20 via-transparent to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Cover Image or Gradient */}
              <div className="h-44 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 to-purple-900/60 z-10" />
                {project.coverImage && project.coverImage.trim() !== "" ? (
                  <img 
                    src={project.coverImage} 
                    alt={project.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center opacity-30 group-hover:scale-110 transition-transform duration-700">
                    <FolderKanban size={80} className="text-white" />
                  </div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-5 right-5 z-20">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider uppercase backdrop-blur-xl border shadow-2xl ${
                    project.status === 'مكتمل' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                    project.status === 'قيد التنفيذ' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                    project.status === 'متوقف' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                    'bg-zinc-500/20 text-zinc-400 border-zinc-500/30'
                  }`}>
                    {project.status}
                  </span>
                </div>

                {/* Type Badge */}
                <div className="absolute bottom-5 left-5 z-20">
                  <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-[10px] font-bold text-white/70 border border-white/10 uppercase tracking-widest">
                    {project.type}
                  </span>
                </div>
              </div>

              <div className="p-7 relative z-20">
                <div className="mb-6">
                  <p className="text-[10px] text-indigo-400 font-black mb-2 tracking-[0.2em] uppercase">{project.projectNumber}</p>
                  <h3 className="text-2xl font-black text-white group-hover:text-indigo-300 transition-colors leading-tight">{project.name}</h3>
                </div>

                <div className="space-y-6">
                  {/* Progress Section */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">نسبة الإنجاز</span>
                      <span className="text-lg font-black text-white">{project.progress}%</span>
                    </div>
                    <div className="h-2.5 bg-white/5 rounded-full overflow-hidden p-[2px] border border-white/5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${project.progress}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={`h-full rounded-full relative ${
                          project.progress === 100 
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                            : 'bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                        }`}
                      >
                        <div className="absolute inset-0 bg-white/20 mix-blend-overlay animate-pulse" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Meta Info */}
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
                    <div className="flex items-center gap-3 group/meta">
                      <div className="p-2 bg-white/5 rounded-xl text-zinc-500 group-hover/meta:text-indigo-400 transition-colors">
                        <Clock size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-tighter">تاريخ البدء</span>
                        <span className="text-xs font-bold text-zinc-300">{project.startDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 group/meta">
                      <div className="p-2 bg-white/5 rounded-xl text-zinc-500 group-hover/meta:text-indigo-400 transition-colors">
                        <Users size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-tighter">المشاركون</span>
                        <span className="text-xs font-bold text-zinc-300">{project.participants.length} مشارك</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover Action Indicator */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
