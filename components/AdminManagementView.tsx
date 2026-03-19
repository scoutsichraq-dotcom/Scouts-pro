import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, Mail, ClipboardList, Users, FileText, AlertTriangle, 
  ShieldCheck, Landmark, Archive, Info, BarChart3, Search,
  FileOutput, FileInput
} from 'lucide-react';
import { Member, Activity, Camp, FinancialTransaction, AppSettings } from '../types';
import { TaskOrders } from './admin/TaskOrders';
import { TaskDistributionList } from './admin/TaskDistributionList';
import { CorrespondenceList } from './admin/CorrespondenceList';
import { MeetingList } from './admin/MeetingList';
import { MediaList } from './admin/MediaList';
import { IncidentList } from './admin/IncidentList';
import { InsuranceSummary } from './admin/InsuranceSummary';
import { FinanceSummary } from './admin/FinanceSummary';
import { OfficialDocs } from './admin/OfficialDocs';
import { ReportsSummary } from './admin/ReportsSummary';
import { AuditLogView } from './admin/AuditLogView';
import { GroupInfoView } from './admin/GroupInfoView';

interface AdminManagementViewProps {
  members: Member[];
  activities: Activity[];
  camps: Camp[];
  transactions: FinancialTransaction[];
  settings: AppSettings;
}

type AdminTab = 
  | 'overview' 
  | 'correspondence' 
  | 'task_orders' 
  | 'task_distribution' 
  | 'meetings' 
  | 'media' 
  | 'incidents' 
  | 'insurance_summary' 
  | 'finance_summary' 
  | 'official_docs' 
  | 'archive' 
  | 'group_info' 
  | 'reports';

export const AdminManagementView: React.FC<AdminManagementViewProps> = ({ 
  members, activities, camps, transactions, settings 
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: BarChart3 },
    { id: 'correspondence', label: 'المراسلات الإدارية', icon: Mail },
    { id: 'task_orders', label: 'أوامر بمهمة', icon: ClipboardList },
    { id: 'task_distribution', label: 'توزيع المهام', icon: Users },
    { id: 'meetings', label: 'الاجتماعات', icon: Users },
    { id: 'media', label: 'الإعلام', icon: FileText },
    { id: 'incidents', label: 'الحوادث', icon: AlertTriangle },
    { id: 'insurance_summary', label: 'ملخص التأمينات', icon: ShieldCheck },
    { id: 'finance_summary', label: 'ملخص المالية', icon: Landmark },
    { id: 'official_docs', label: 'الوثائق الرسمية', icon: FileText },
    { id: 'archive', label: 'الأرشيف الإداري', icon: Archive },
    { id: 'group_info', label: 'معلومات الفوج', icon: Info },
    { id: 'reports', label: 'التقارير', icon: BarChart3 },
  ] as const;

  const renderOverview = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="المراسلات الصادرة" value="12" icon={FileOutput} color="blue" />
        <StatCard title="المراسلات الواردة" value="8" icon={FileInput} color="emerald" />
        <StatCard title="الاجتماعات" value="4" icon={Users} color="violet" />
        <StatCard title="المهام المفتوحة" value="5" icon={ClipboardList} color="amber" />
        <StatCard title="الوثائق" value="45" icon={FileText} color="fuchsia" />
        <StatCard title="الحوادث" value="0" icon={AlertTriangle} color="rose" />
      </div>
      
      <div className="relative group rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-fuchsia-600/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="absolute -inset-[1px] bg-gradient-to-br from-white/10 to-transparent rounded-3xl opacity-50" />
        <div className="relative bg-black/40 backdrop-blur-2xl p-8 rounded-3xl border border-white/5 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          
          <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
            <div className="p-2.5 bg-violet-500/20 rounded-xl border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
              <Briefcase className="text-violet-400" size={22} />
            </div>
            سجل العمليات الأخير (Audit Log)
          </h3>
          
          <div className="space-y-4 relative z-10">
            {[1, 2, 3].map((i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group/item flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center border border-white/5 group-hover/item:scale-110 transition-transform duration-300 shadow-[0_0_10px_rgba(139,92,246,0.1)] group-hover/item:shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                    <Mail size={18} className="text-violet-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white group-hover/item:text-violet-300 transition-colors">إضافة مراسلة صادرة جديدة</p>
                    <p className="text-xs text-zinc-400 mt-0.5">بواسطة: المشرف العام</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs font-medium text-zinc-500 bg-black/30 px-2.5 py-1 rounded-lg border border-white/5">منذ ساعتين</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 p-8 shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-50" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5">
            <motion.div 
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-violet-500 rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500 animate-pulse-slow" />
              <div className="relative bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 rounded-2xl border border-white/10 shadow-xl">
                <ShieldCheck size={36} className="text-violet-400" />
              </div>
            </motion.div>
            <div>
              <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400 tracking-tight">
                إدارة الفوج
              </h2>
              <p className="text-zinc-400 text-sm mt-1.5 font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                مركز التحكم والعمليات الإدارية
              </p>
            </div>
          </div>
          
          <div className="w-full md:w-auto">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500" />
              <div className="relative flex items-center w-full md:w-80 bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-inner">
                <div className="pl-4 pr-3 py-3 text-zinc-400">
                  <Search size={18} />
                </div>
                <input 
                  type="text" 
                  placeholder="بحث في الإدارة..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none py-3 pr-2 pl-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="sticky top-6 bg-black/40 backdrop-blur-xl rounded-3xl p-3 border border-white/10 shadow-2xl flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible scrollbar-hide gap-1.5 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-3xl pointer-events-none" />
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 whitespace-nowrap group overflow-hidden ${
                    isActive 
                      ? 'text-white shadow-lg' 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="admin-tab-active"
                      className="absolute inset-0 bg-gradient-to-r from-violet-600/80 to-fuchsia-600/80 rounded-2xl"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  {isActive && (
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50 mix-blend-overlay" />
                  )}
                  
                  <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-xl transition-transform duration-300 ${isActive ? 'bg-white/20 shadow-inner scale-110' : 'bg-white/5 group-hover:scale-110 group-hover:bg-white/10'}`}>
                    <Icon size={16} className={isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-300'} />
                  </div>
                  <span className={`relative z-10 text-sm font-bold tracking-wide ${isActive ? 'text-white' : ''}`}>{tab.label}</span>
                  
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10"
            >
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'correspondence' && <CorrespondenceList />}
              {activeTab === 'task_orders' && <TaskOrders members={members} activities={activities} camps={camps} settings={settings} />}
              {activeTab === 'task_distribution' && <TaskDistributionList members={members} activities={activities} camps={camps} />}
              {activeTab === 'meetings' && <MeetingList members={members} />}
              {activeTab === 'media' && <MediaList members={members} />}
              {activeTab === 'incidents' && <IncidentList members={members} />}
              {activeTab === 'insurance_summary' && <InsuranceSummary members={members} />}
              {activeTab === 'finance_summary' && <FinanceSummary transactions={transactions} />}
              {activeTab === 'official_docs' && <OfficialDocs />}
              {activeTab === 'archive' && <AuditLogView />}
              {activeTab === 'group_info' && <GroupInfoView settings={settings} />}
              {activeTab === 'reports' && <ReportsSummary />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) => {
  const colorMap: Record<string, { bg: string, text: string, border: string, glow: string }> = {
    blue: { bg: 'from-blue-600/20 to-blue-900/10', text: 'text-blue-400', border: 'border-blue-500/20', glow: 'shadow-blue-500/20' },
    emerald: { bg: 'from-emerald-600/20 to-emerald-900/10', text: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'shadow-emerald-500/20' },
    violet: { bg: 'from-violet-600/20 to-violet-900/10', text: 'text-violet-400', border: 'border-violet-500/20', glow: 'shadow-violet-500/20' },
    amber: { bg: 'from-amber-600/20 to-amber-900/10', text: 'text-amber-400', border: 'border-amber-500/20', glow: 'shadow-amber-500/20' },
    fuchsia: { bg: 'from-fuchsia-600/20 to-fuchsia-900/10', text: 'text-fuchsia-400', border: 'border-fuchsia-500/20', glow: 'shadow-fuchsia-500/20' },
    rose: { bg: 'from-rose-600/20 to-rose-900/10', text: 'text-rose-400', border: 'border-rose-500/20', glow: 'shadow-rose-500/20' },
  };

  const theme = colorMap[color];

  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative group rounded-3xl overflow-hidden bg-black/40 backdrop-blur-xl border ${theme.border} shadow-xl hover:shadow-2xl hover:${theme.glow} transition-all duration-500`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.bg} opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors duration-500" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-black/20 rounded-full blur-2xl" />
      
      <div className="relative z-10 p-6 flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-zinc-400 text-sm font-bold tracking-wide uppercase">{title}</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-4xl font-black text-white tracking-tighter">{value}</h4>
          </div>
        </div>
        <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
          <Icon size={28} className={theme.text} />
        </div>
      </div>
      
      {/* Decorative bottom line */}
      <div className={`absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r from-transparent via-${color}-500 to-transparent transition-all duration-700 opacity-50`} />
    </motion.div>
  );
};
