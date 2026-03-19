import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Plus, Search, Filter, Calendar, MapPin, Clock, CheckCircle, AlertCircle, Trash2, Edit2
} from 'lucide-react';
import { Member, Activity, Camp, TaskDistribution, TaskDistributionStatus } from '../../types';
import { TaskDistributionForm } from './TaskDistributionForm';

interface TaskDistributionListProps {
  members: Member[];
  activities: Activity[];
  camps: Camp[];
}

export const TaskDistributionList: React.FC<TaskDistributionListProps> = ({ members, activities, camps }) => {
  const [tasks, setTasks] = useState<TaskDistribution[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskDistributionStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskDistribution | undefined>();

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.name.includes(searchQuery) || 
      task.assigneeName.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: TaskDistributionStatus) => {
    switch (status) {
      case TaskDistributionStatus.Completed: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case TaskDistributionStatus.InProgress: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case TaskDistributionStatus.Overdue: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusIcon = (status: TaskDistributionStatus) => {
    switch (status) {
      case TaskDistributionStatus.Completed: return <CheckCircle size={16} />;
      case TaskDistributionStatus.InProgress: return <Clock size={16} />;
      case TaskDistributionStatus.Overdue: return <AlertCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث باسم المهمة أو المكلف..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskDistributionStatus | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الحالات</option>
              {Object.values(TaskDistributionStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={() => { setEditingTask(undefined); setShowForm(true); }}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20 w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          <span>مهمة جديدة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTasks.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Users size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">لا توجد مهام</h3>
            <p className="text-zinc-400">لم يتم العثور على أي مهام تطابق معايير البحث.</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white line-clamp-1 mb-1">{task.name}</h3>
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg border ${getStatusColor(task.status)}`}>
                    {getStatusIcon(task.status)}
                    {task.status}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { setEditingTask(task); setShowForm(true); }}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="تعديل"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 rounded-lg transition-colors" 
                    title="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Users size={16} className="text-zinc-500" />
                  <span className="font-bold">{task.assigneeName}</span>
                </div>
                {(task.linkedSection || task.linkedActivityId || task.linkedCampId) && (
                  <div className="flex items-center gap-2 text-sm text-zinc-400">
                    <MapPin size={16} className="text-zinc-500" />
                    <span className="line-clamp-1">
                      {task.linkedSection && `فرع: ${task.linkedSection}`}
                      {task.linkedActivityId && `نشاط: ${activities.find(a => a.id === task.linkedActivityId)?.name}`}
                      {task.linkedCampId && `مخيم: ${camps.find(c => c.id === task.linkedCampId)?.name}`}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <Calendar size={16} className="text-zinc-500" />
                  <span>{new Date(task.startDate).toLocaleDateString('ar-SA')} - {new Date(task.endDate).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <TaskDistributionForm
            members={members}
            activities={activities}
            camps={camps}
            initialData={editingTask}
            onSave={(task) => {
              if (editingTask) {
                setTasks(tasks.map(t => t.id === task.id ? task : t));
              } else {
                setTasks([...tasks, task]);
              }
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
