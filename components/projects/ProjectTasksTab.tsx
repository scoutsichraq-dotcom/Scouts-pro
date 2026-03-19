import React, { useState } from 'react';
import { Project, Member, ProjectTask, TaskStatus, TaskPriority } from '../../types';
import { Plus, CheckCircle2, Clock, AlertCircle, Trash2, Edit2, X, Calendar, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  project: Project;
  onUpdate: (project: Project) => void;
  members: Member[];
}

export const ProjectTasksTab: React.FC<Props> = ({ project, onUpdate, members }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  
  const [formData, setFormData] = useState<Partial<ProjectTask>>({
    name: '',
    assignedTo: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'متوسطة',
    status: 'لم تبدأ',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingTask) {
      const updatedTasks = project.tasks.map(t => 
        t.id === editingTask.id ? { ...t, ...formData } as ProjectTask : t
      );
      onUpdate({ ...project, tasks: updatedTasks });
    } else {
      const newTask: ProjectTask = {
        ...formData,
        id: `TSK-${Date.now()}`,
        projectId: project.id,
      } as ProjectTask;
      onUpdate({ ...project, tasks: [...project.tasks, newTask] });
    }
    
    setShowForm(false);
    setEditingTask(null);
    setFormData({
      name: '', assignedTo: '', startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: 'متوسطة', status: 'لم تبدأ', notes: ''
    });
  };

  const handleDelete = (taskId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
      onUpdate({ ...project, tasks: project.tasks.filter(t => t.id !== taskId) });
    }
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    const updatedTasks = project.tasks.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    );
    onUpdate({ ...project, tasks: updatedTasks });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white tracking-tight">مهام المشروع</h3>
          <p className="text-zinc-500 text-sm font-medium">نظم وتابع سير العمل في مشروعك</p>
        </div>

        {/* Masterpiece "Add Task" Button */}
        <motion.button 
          onClick={() => setShowForm(true)}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="group relative px-6 py-3 rounded-2xl font-bold text-white overflow-hidden shadow-2xl transition-all duration-500"
        >
          {/* Deep Cosmic Background */}
          <div className="absolute inset-0 bg-[#050505]" />
          
          {/* Animated Gradient Core */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 180, 270, 360],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0deg,#6366f1_90deg,transparent_180deg,#a855f7_270deg,transparent_360deg)] opacity-40 blur-2xl"
          />

          {/* Glass Rim Highlight */}
          <div className="absolute inset-0 rounded-2xl border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]" />
          
          <div className="relative flex items-center gap-2">
            <div className="p-1 bg-white/10 rounded-lg backdrop-blur-md border border-white/20 group-hover:rotate-90 transition-transform duration-500">
              <Plus size={18} className="text-white" />
            </div>
            <span className="tracking-wide text-sm">إضافة مهمة</span>
          </div>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {['لم تبدأ', 'قيد التنفيذ', 'مكتملة'].map((status) => (
          <div key={status} className="bg-[#0a0a0a]/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
              <h4 className="text-lg font-black text-white flex items-center gap-3 tracking-widest uppercase text-[12px]">
                {status === 'مكتملة' ? <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30"><CheckCircle2 className="text-emerald-400" size={18} /></div> :
                 status === 'قيد التنفيذ' ? <div className="p-2 bg-blue-500/20 rounded-xl border border-blue-500/30"><Clock className="text-blue-400" size={18} /></div> :
                 <div className="p-2 bg-zinc-500/20 rounded-xl border border-zinc-500/30"><AlertCircle className="text-zinc-400" size={18} /></div>}
                {status}
              </h4>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-xl text-[10px] font-black text-zinc-400 shadow-inner">
                {project.tasks.filter(t => t.status === status).length}
              </span>
            </div>
            
            <div className="space-y-6 flex-1 overflow-y-auto hide-scrollbar pr-1">
              {project.tasks.filter(t => t.status === status).length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-white/5 rounded-3xl opacity-30">
                  <p className="text-xs font-bold text-zinc-500">لا توجد مهام</p>
                </div>
              ) : (
                project.tasks.filter(t => t.status === status).map(task => {
                  const assignee = members.find(m => m.id === task.assignedTo);
                  return (
                    <motion.div 
                      layoutId={task.id}
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 hover:bg-white/10 hover:border-indigo-500/30 transition-all duration-300 shadow-xl"
                    >
                      {/* Priority Indicator */}
                      <div className={`absolute top-0 right-1/2 translate-x-1/2 h-1 w-12 rounded-b-full ${
                        task.priority === 'عاجلة' ? 'bg-rose-500 shadow-[0_2px_10px_rgba(244,63,94,0.5)]' :
                        task.priority === 'عالية' ? 'bg-orange-500 shadow-[0_2px_10px_rgba(249,115,22,0.5)]' :
                        task.priority === 'متوسطة' ? 'bg-blue-500 shadow-[0_2px_10px_rgba(59,130,246,0.5)]' :
                        'bg-zinc-500'
                      }`} />

                      <div className="flex justify-between items-start mb-4">
                        <h5 className="font-black text-white text-lg leading-tight group-hover:text-indigo-300 transition-colors">{task.name}</h5>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <button onClick={() => { setEditingTask(task); setFormData(task); setShowForm(true); }} className="p-2 bg-white/5 hover:bg-indigo-500/20 rounded-xl text-zinc-400 hover:text-indigo-400 transition-all border border-white/5"><Edit2 size={14} /></button>
                          <button onClick={() => handleDelete(task.id)} className="p-2 bg-white/5 hover:bg-rose-500/20 rounded-xl text-zinc-400 hover:text-rose-400 transition-all border border-white/5"><Trash2 size={14} /></button>
                        </div>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3 text-xs text-zinc-400">
                          <div className="p-1.5 bg-white/5 rounded-lg border border-white/5"><User size={12} className="text-zinc-500" /></div>
                          <span className="font-bold text-zinc-300">{assignee ? assignee.fullName : 'غير محدد'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-zinc-400">
                          <div className="p-1.5 bg-white/5 rounded-lg border border-white/5"><Calendar size={12} className="text-zinc-500" /></div>
                          <span className="font-bold text-zinc-300">{task.startDate} <span className="text-zinc-600 mx-1">→</span> {task.endDate}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center pt-4 border-t border-white/5">
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border ${
                          task.priority === 'عاجلة' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                          task.priority === 'عالية' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                          task.priority === 'متوسطة' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                        }`}>
                          {task.priority}
                        </span>
                        
                        <div className="relative group/select">
                          <select 
                            value={task.status}
                            onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                            className="bg-black/40 border border-white/10 rounded-xl text-[10px] font-black text-white px-4 py-1.5 outline-none cursor-pointer hover:border-indigo-500/50 transition-all appearance-none pr-8"
                          >
                            <option value="لم تبدأ">لم تبدأ</option>
                            <option value="قيد التنفيذ">قيد التنفيذ</option>
                            <option value="مكتملة">مكتملة</option>
                          </select>
                          <div className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 group-hover/select:text-indigo-400 transition-colors">
                            <Clock size={10} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setShowForm(false); setEditingTask(null); }}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#0a0a0a]/90 border border-white/10 rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    {editingTask ? 'تعديل المهمة' : 'إضافة مهمة جديدة'}
                  </h3>
                  <p className="text-zinc-500 text-sm font-medium">أدخل تفاصيل المهمة بدقة</p>
                </div>
                <button 
                  onClick={() => { setShowForm(false); setEditingTask(null); }} 
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-zinc-400 hover:text-white transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block ml-2">اسم المهمة</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all shadow-inner" 
                      placeholder="مثال: تجهيز مخيم التدريب"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block ml-2">المسؤول</label>
                    <select 
                      value={formData.assignedTo} 
                      onChange={e => setFormData({...formData, assignedTo: e.target.value})} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all appearance-none"
                    >
                      <option value="">اختر مسؤولاً...</option>
                      {members.map(m => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block ml-2">الأولوية</label>
                    <select 
                      value={formData.priority} 
                      onChange={e => setFormData({...formData, priority: e.target.value as TaskPriority})} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all appearance-none"
                    >
                      <option value="منخفضة">منخفضة</option>
                      <option value="متوسطة">متوسطة</option>
                      <option value="عالية">عالية</option>
                      <option value="عاجلة">عاجلة</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block ml-2">تاريخ البداية</label>
                    <input 
                      type="date" 
                      required 
                      value={formData.startDate} 
                      onChange={e => setFormData({...formData, startDate: e.target.value})} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all" 
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block ml-2">تاريخ النهاية</label>
                    <input 
                      type="date" 
                      required 
                      value={formData.endDate} 
                      onChange={e => setFormData({...formData, endDate: e.target.value})} 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all" 
                    />
                  </div>
                </div>
                
                <div className="pt-8 flex justify-end gap-4 border-t border-white/10">
                  <button 
                    type="button" 
                    onClick={() => { setShowForm(false); setEditingTask(null); }} 
                    className="px-8 py-4 rounded-2xl text-zinc-400 hover:text-white font-bold transition-colors"
                  >
                    إلغاء
                  </button>
                  
                  <motion.button 
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-10 py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-black rounded-2xl shadow-2xl shadow-indigo-500/20 transition-all"
                  >
                    {editingTask ? 'تحديث المهمة' : 'إضافة المهمة'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
