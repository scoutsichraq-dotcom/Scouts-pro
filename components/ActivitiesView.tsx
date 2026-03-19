import React, { useState } from 'react';
import { Activity, ActivityStatus, Member, FinancialTransaction, Equipment, Uniform, BorrowRecord, UniformCustody } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Calendar, MapPin, Users, 
  DollarSign, Activity as ActivityIcon, CheckCircle, 
  Clock, Tent, Printer, ChevronDown, ChevronUp, Sparkles
} from 'lucide-react';
import { ActivityForm } from './ActivityForm';
import { ActivityDetails } from './ActivityDetails';
import { CountdownTimer } from './CountdownTimer';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import toast from 'react-hot-toast';

interface ActivitiesViewProps {
  activities: Activity[];
  setActivities: React.Dispatch<React.SetStateAction<Activity[]>>;
  members: Member[];
  transactions?: FinancialTransaction[];
  setTransactions?: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  equipment: Equipment[];
  uniforms: Uniform[];
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
}

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({ 
  activities, setActivities, members, transactions, setTransactions,
  equipment, uniforms, borrowRecords, setBorrowRecords, uniformCustody, setUniformCustody
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | 'all'>('all');
  const [viewState, setViewState] = useState<'list' | 'create' | 'details' | 'edit'>('list');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isStatsOpen, setIsStatsOpen] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<string | null>(null);

  const filteredActivities = activities.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: activities.length,
    upcoming: activities.filter(a => a.status === ActivityStatus.UPCOMING).length,
    ongoing: activities.filter(a => a.status === ActivityStatus.ONGOING).length,
    completed: activities.filter(a => a.status === ActivityStatus.COMPLETED).length,
    participants: activities.reduce((sum, a) => sum + a.participants.length, 0),
    funding: activities.reduce((sum, a) => sum + a.finance.income.reduce((incSum: number, inc: any) => incSum + inc.amount, 0), 0)
  };

  const handleCreate = (newActivity: Activity) => {
    setActivities(prev => [...prev, newActivity]);
    setViewState('list');
    toast.success('تم إنشاء النشاط بنجاح');
  };

  const handleUpdate = (updatedActivity: Activity) => {
    setActivities(prev => prev.map(a => a.id === updatedActivity.id ? updatedActivity : a));
    setSelectedActivity(updatedActivity);
    setViewState('details');
    toast.success('تم تحديث النشاط بنجاح');
  };

  const handleDelete = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    setViewState('list');
    toast.success('تم حذف النشاط بنجاح');
  };

  if (viewState === 'create') {
    return <ActivityForm onSave={handleCreate} onCancel={() => setViewState('list')} members={members} />;
  }

  if (viewState === 'edit' && selectedActivity) {
    return <ActivityForm initialData={selectedActivity} onSave={handleUpdate} onCancel={() => setViewState('details')} members={members} />;
  }

  if (viewState === 'details' && selectedActivity) {
    return <ActivityDetails 
              activity={selectedActivity} 
              onUpdate={handleUpdate} 
              onBack={() => setViewState('list')} 
              members={members} 
              onDelete={() => { setActivityToDelete(selectedActivity.id); setDeleteModalOpen(true); }}
              onEdit={() => setViewState('edit')}
              transactions={transactions}
              setTransactions={setTransactions}
              equipment={equipment}
              uniforms={uniforms}
              borrowRecords={borrowRecords}
              setBorrowRecords={setBorrowRecords}
              uniformCustody={uniformCustody}
              setUniformCustody={setUniformCustody}
            />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Stats */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-2">
              <ActivityIcon className="text-violet-400" />
              سجل الأنشطة الكشفية
            </h2>
            <p className="text-sm text-zinc-400 mt-1 font-medium flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-400" />
              تتبع وإدارة الفعاليات والمبادرات الكشفية بكل احترافية
            </p>
          </div>
          <button 
            onClick={() => setIsStatsOpen(!isStatsOpen)}
            className="p-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl transition-colors flex items-center gap-2"
          >
            <span className="text-sm font-bold hidden md:inline">{isStatsOpen ? 'إخفاء الإحصائيات' : 'عرض الإحصائيات'}</span>
            {isStatsOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {isStatsOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2 pb-4">
                <StatCard icon={ActivityIcon} label="إجمالي الأنشطة" value={stats.total} color="text-blue-400" bg="bg-blue-500/10" />
                <StatCard icon={Clock} label="أنشطة قادمة" value={stats.upcoming} color="text-amber-400" bg="bg-amber-500/10" />
                <StatCard icon={ActivityIcon} label="أنشطة جارية" value={stats.ongoing} color="text-violet-400" bg="bg-violet-500/10" />
                <StatCard icon={CheckCircle} label="أنشطة منتهية" value={stats.completed} color="text-emerald-400" bg="bg-emerald-500/10" />
                <StatCard icon={Users} label="إجمالي المشاركين" value={stats.participants} color="text-fuchsia-400" bg="bg-fuchsia-500/10" />
                <StatCard icon={DollarSign} label="إجمالي التمويل" value={`${stats.funding} دج`} color="text-rose-400" bg="bg-rose-500/10" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toolbar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث عن نشاط..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-sm focus:outline-none focus:border-violet-500/50 text-white placeholder-zinc-500"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-violet-500/50 text-white"
          >
            <option value="all">كل الحالات</option>
            {Object.values(ActivityStatus).map((status) => (
              <option key={status as string} value={status as string}>{status as string}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={() => window.print()}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl transition-colors"
            title="طباعة القائمة"
          >
            <Printer size={20} />
          </button>
          <button 
            onClick={() => setViewState('create')}
            className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-violet-500/20"
          >
            <Plus size={18} />
            <span>إنشاء نشاط جديد</span>
          </button>
        </div>
      </div>

      {/* Activity List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 2xl:gap-6">
        {filteredActivities.length === 0 ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-zinc-500 glass-panel rounded-2xl">
            <ActivityIcon size={48} className="mb-4 opacity-20" />
            <p className="text-lg">لا توجد أنشطة مطابقة للبحث</p>
          </div>
        ) : (
          filteredActivities.map(activity => (
            <motion.div 
              key={activity.id}
              whileHover={{ y: -4 }}
              onClick={() => { setSelectedActivity(activity); setViewState('details'); }}
              className="glass-panel rounded-2xl overflow-hidden cursor-pointer group border border-white/5 hover:border-violet-500/30 transition-all"
            >
              <div className="h-40 bg-zinc-800 relative">
                {activity.coverImage ? (
                  <img src={activity.coverImage} alt={activity.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-900/40 to-black/40">
                    <Tent size={48} className="text-violet-500/30" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={activity.status} />
                </div>
                {activity.status === ActivityStatus.UPCOMING && (
                  <div className="absolute bottom-3 left-3 right-3">
                    <CountdownTimer targetDate={activity.startDate} />
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{activity.name}</h3>
                <p className="text-sm text-zinc-400 mb-4 line-clamp-2">{activity.description}</p>
                
                <div className="space-y-2 text-sm text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-violet-400" />
                    <span>{new Date(activity.startDate).toLocaleDateString('ar-DZ')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-violet-400" />
                    <span className="line-clamp-1">{activity.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-violet-400" />
                    <span>{activity.participants.length} / {activity.maxParticipants} مشارك</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <DeleteConfirmModal 
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => activityToDelete && handleDelete(activityToDelete)}
        title="حذف نشاط"
        message="هل أنت متأكد من حذف هذا النشاط؟ سيتم حذف كافة البيانات المتعلقة به نهائياً."
      />
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color, bg }: any) => (
  <motion.div 
    whileHover={{ scale: 1.02, y: -2 }}
    className="relative overflow-hidden glass-panel p-5 rounded-2xl flex items-center gap-4 border border-white/5 group"
  >
    <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${bg} blur-2xl opacity-50 group-hover:opacity-70 transition-opacity`}></div>
    <div className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center ${bg} ${color} shadow-lg`}>
      <Icon size={24} />
    </div>
    <div className="relative z-10">
      <p className="text-xs text-zinc-400 mb-1">{label}</p>
      <p className="text-xl font-black text-white">{value}</p>
    </div>
  </motion.div>
);

export const StatusBadge = ({ status }: { status: ActivityStatus }) => {
  const colors = {
    [ActivityStatus.DRAFT]: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
    [ActivityStatus.UPCOMING]: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    [ActivityStatus.ONGOING]: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    [ActivityStatus.COMPLETED]: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    [ActivityStatus.CANCELLED]: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${colors[status]}`}>
      {status}
    </span>
  );
};
