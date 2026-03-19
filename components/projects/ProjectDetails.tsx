import React, { useState } from 'react';
import { Project, Member, Equipment, FinancialTransaction } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  DollarSign, 
  Package, 
  FileText,
  PieChart,
  Calendar,
  MapPin,
  Target
} from 'lucide-react';
import { ProjectTasksTab } from './ProjectTasksTab';
import { ProjectParticipantsTab } from './ProjectParticipantsTab';
import { ProjectFinanceTab } from './ProjectFinanceTab';
import { ProjectEquipmentTab } from './ProjectEquipmentTab';
import { ProjectDocumentsTab } from './ProjectDocumentsTab';
import { ProjectReportsTab } from './ProjectReportsTab';

interface Props {
  project: Project;
  onBack: () => void;
  onUpdate: (project: Project) => void;
  members: Member[];
  equipment: Equipment[];
  onAddTransaction: (t: FinancialTransaction) => void;
}

export const ProjectDetails: React.FC<Props> = ({ 
  project, 
  onBack, 
  onUpdate, 
  members, 
  equipment,
  onAddTransaction 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'participants' | 'finances' | 'equipment' | 'documents' | 'reports'>('overview');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: PieChart },
    { id: 'tasks', label: 'المهام', icon: CheckSquare },
    { id: 'participants', label: 'المشاركون', icon: Users },
    { id: 'finances', label: 'المالية', icon: DollarSign },
    { id: 'equipment', label: 'العتاد', icon: Package },
    { id: 'documents', label: 'الوثائق', icon: FileText },
    { id: 'reports', label: 'التقارير', icon: FolderKanban },
  ] as const;

  return (
    <div className="space-y-8 relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl relative z-10">
        <div className="h-64 relative">
          {/* Cover Image with Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent z-10" />
          {project.coverImage && project.coverImage.trim() !== "" ? (
            <img 
              src={project.coverImage} 
              alt={project.name} 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-900/40 to-purple-900/40 flex items-center justify-center">
              <FolderKanban size={120} className="text-white/10" />
            </div>
          )}

          {/* Back Button */}
          <motion.button 
            onClick={onBack}
            whileHover={{ scale: 1.1, x: 5 }}
            whileTap={{ scale: 0.9 }}
            className="absolute top-8 right-8 z-20 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl text-white rounded-2xl transition-all border border-white/20 shadow-2xl"
          >
            <ArrowRight size={24} />
          </motion.button>

          {/* Project Info Overlay */}
          <div className="absolute bottom-8 right-8 left-8 z-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3"
              >
                <span className="px-4 py-1.5 bg-indigo-500/20 backdrop-blur-md rounded-xl text-indigo-300 text-xs font-black border border-indigo-500/30 tracking-[0.2em] uppercase">
                  {project.projectNumber}
                </span>
                <span className="px-3 py-1.5 bg-white/5 backdrop-blur-md rounded-xl text-zinc-400 text-[10px] font-bold border border-white/10 uppercase tracking-widest">
                  {project.type}
                </span>
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-black text-white tracking-tight leading-none"
              >
                {project.name}
              </motion.h1>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`px-6 py-2.5 rounded-2xl text-sm font-black tracking-widest uppercase backdrop-blur-xl border shadow-2xl ${
                project.status === 'مكتمل' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10' :
                project.status === 'قيد التنفيذ' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 shadow-blue-500/10' :
                project.status === 'متوقف' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 shadow-rose-500/10' :
                'bg-zinc-500/20 text-zinc-400 border-zinc-500/30'
              }`}
            >
              {project.status}
            </motion.div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar border-t border-white/5 bg-black/40 px-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-8 py-5 text-sm font-black transition-all whitespace-nowrap relative group ${
                activeTab === tab.id 
                  ? 'text-indigo-400' 
                  : 'text-zinc-500 hover:text-white'
              }`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400 transition-colors'} />
              <span className="tracking-wide uppercase text-[11px]">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTabProject"
                  className="absolute bottom-0 left-4 right-4 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-t-full shadow-[0_-4px_10px_rgba(99,102,241,0.5)]"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[600px] relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {activeTab === 'overview' && (
              <ProjectOverviewTab project={project} onUpdate={onUpdate} />
            )}
            {activeTab === 'tasks' && (
              <ProjectTasksTab project={project} onUpdate={onUpdate} members={members} />
            )}
            {activeTab === 'participants' && (
              <ProjectParticipantsTab project={project} onUpdate={onUpdate} members={members} />
            )}
            {activeTab === 'finances' && (
              <ProjectFinanceTab project={project} onUpdate={onUpdate} onAddTransaction={onAddTransaction} />
            )}
            {activeTab === 'equipment' && (
              <ProjectEquipmentTab project={project} onUpdate={onUpdate} equipment={equipment} />
            )}
            {activeTab === 'documents' && (
              <ProjectDocumentsTab project={project} onUpdate={onUpdate} />
            )}
            {activeTab === 'reports' && (
              <ProjectReportsTab project={project} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const ProjectOverviewTab: React.FC<{ project: Project, onUpdate: (p: Project) => void }> = ({ project, onUpdate }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
              <FileText className="text-indigo-400" size={24} />
            </div>
            وصف المشروع
          </h3>
          <p className="text-zinc-400 leading-relaxed text-lg whitespace-pre-wrap font-medium">{project.description}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
              <Target className="text-purple-400" size={24} />
            </div>
            أهداف المشروع
          </h3>
          <p className="text-zinc-400 leading-relaxed text-lg whitespace-pre-wrap font-medium">{project.goals}</p>
        </motion.div>
      </div>

      <div className="space-y-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl text-center"
        >
          <h3 className="text-xl font-black text-white mb-10 tracking-widest uppercase text-[12px]">نسبة الإنجاز الكلية</h3>
          <div className="flex items-center justify-center mb-8">
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Outer Glow */}
              <div className="absolute inset-0 bg-indigo-500/5 rounded-full blur-3xl" />
              
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="84" className="stroke-white/5" strokeWidth="16" fill="none" />
                <motion.circle 
                  cx="96" cy="96" r="84" 
                  initial={{ strokeDashoffset: 527.78 }}
                  animate={{ strokeDashoffset: 527.78 - (527.78 * project.progress) / 100 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                  className="stroke-indigo-500 transition-all" 
                  strokeWidth="16" fill="none" 
                  strokeDasharray="527.78"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-white tracking-tighter">{project.progress}%</span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mt-1">مكتمل</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-4">
            <button 
              onClick={() => onUpdate({...project, progress: Math.max(0, project.progress - 5)})} 
              className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-zinc-400 hover:text-white transition-all text-2xl font-bold"
            >
              -
            </button>
            <button 
              onClick={() => onUpdate({...project, progress: Math.min(100, project.progress + 5)})} 
              className="w-12 h-12 flex items-center justify-center bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 rounded-2xl text-indigo-400 hover:text-white transition-all text-2xl font-bold"
            >
              +
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl space-y-8"
        >
          <h3 className="text-xl font-black text-white mb-2 tracking-widest uppercase text-[12px]">معلومات أساسية</h3>
          
          <div className="space-y-6">
            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-white/5 rounded-2xl text-indigo-400 border border-white/10 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all">
                <FolderKanban size={24} />
              </div>
              <div>
                <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-1">نوع المشروع</p>
                <p className="text-white font-bold text-lg">{project.type}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-white/5 rounded-2xl text-emerald-400 border border-white/10 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 transition-all">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-1">تاريخ البداية</p>
                <p className="text-white font-bold text-lg">{project.startDate}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-white/5 rounded-2xl text-rose-400 border border-white/10 group-hover:bg-rose-500/10 group-hover:border-rose-500/20 transition-all">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-1">تاريخ النهاية</p>
                <p className="text-white font-bold text-lg">{project.endDate}</p>
              </div>
            </div>
            
            {project.location && (
              <div className="flex items-center gap-5 group">
                <div className="p-4 bg-white/5 rounded-2xl text-amber-400 border border-white/10 group-hover:bg-amber-500/10 group-hover:border-amber-500/20 transition-all">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-1">الموقع</p>
                  <p className="text-white font-bold text-lg">{project.location}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
