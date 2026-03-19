import React, { useState } from 'react';
import { Project, ProjectType, ProjectStatus } from '../../types';
import { X, FolderKanban, Calendar, Target, FileText, MapPin, Tag, Activity, Info, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  initialData: Project | null;
  onSave: (data: Partial<Project>) => void;
  onClose: () => void;
}

export const ProjectForm: React.FC<Props> = ({ initialData, onSave, onClose }) => {
  const [formData, setFormData] = useState<Partial<Project>>(initialData || {
    name: '',
    type: 'تربوي',
    description: '',
    goals: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    location: '',
    status: 'قيد التخطيط',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto custom-scrollbar">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        className="relative bg-zinc-900 border border-white/10 rounded-[3rem] w-full max-w-4xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] my-8"
      >
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -mr-48 -mt-48 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px] -ml-48 -mb-48 pointer-events-none" />

        {/* Modal Header */}
        <div className="relative p-10 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-[2rem] bg-indigo-500 text-white shadow-xl shadow-indigo-500/20 rotate-3">
              <FolderKanban size={32} />
            </div>
            <div>
              <h3 className="text-3xl font-black text-white tracking-tight">
                {initialData ? 'تعديل المشروع' : 'إنشاء مشروع جديد'}
              </h3>
              <p className="text-zinc-400 font-bold mt-1 flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-400" />
                صمم مستقبلاً أفضل من خلال التخطيط الدقيق
              </p>
            </div>
          </div>
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl text-zinc-400 hover:text-white transition-all border border-white/10 shadow-lg"
          >
            <X size={24} />
          </motion.button>
        </div>
        
        <form onSubmit={handleSubmit} className="relative p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Project Name */}
            <div className="md:col-span-2 space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Info size={16} className="text-indigo-500" />
                اسم المشروع
              </label>
              <div className="relative group">
                <input 
                  type="text" required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-xl text-white font-black outline-none transition-all placeholder:text-zinc-700" 
                  placeholder="أدخل اسماً ملهماً لمشروعك..."
                />
                <div className="absolute inset-0 rounded-[1.5rem] bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            </div>
            
            {/* Type & Status */}
            <div className="space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Tag size={16} className="text-indigo-500" />
                نوع المشروع
              </label>
              <select 
                value={formData.type} 
                onChange={e => setFormData({...formData, type: e.target.value as ProjectType})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-bold outline-none transition-all appearance-none cursor-pointer"
              >
                <option value="تربوي">تربوي</option>
                <option value="تنموي">تنموي</option>
                <option value="استثماري">استثماري</option>
                <option value="اجتماعي">اجتماعي</option>
                <option value="بيئي">بيئي</option>
                <option value="داخلي">داخلي</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Activity size={16} className="text-indigo-500" />
                حالة المشروع
              </label>
              <select 
                value={formData.status} 
                onChange={e => setFormData({...formData, status: e.target.value as ProjectStatus})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-bold outline-none transition-all appearance-none cursor-pointer"
              >
                <option value="قيد التخطيط">قيد التخطيط</option>
                <option value="قيد التنفيذ">قيد التنفيذ</option>
                <option value="متوقف">متوقف</option>
                <option value="مكتمل">مكتمل</option>
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2 space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <FileText size={16} className="text-indigo-500" />
                وصف المشروع
              </label>
              <textarea 
                required rows={4}
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-medium outline-none transition-all resize-none placeholder:text-zinc-700" 
                placeholder="اشرح رؤية المشروع وتفاصيله الجوهرية..."
              />
            </div>

            {/* Goals */}
            <div className="md:col-span-2 space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Target size={16} className="text-indigo-500" />
                أهداف المشروع
              </label>
              <textarea 
                required rows={4}
                value={formData.goals} 
                onChange={e => setFormData({...formData, goals: e.target.value})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-medium outline-none transition-all resize-none placeholder:text-zinc-700" 
                placeholder="ما هي النتائج التي تطمح لتحقيقها؟"
              />
            </div>

            {/* Dates */}
            <div className="space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={16} className="text-indigo-500" />
                تاريخ البداية
              </label>
              <input 
                type="date" required 
                value={formData.startDate} 
                onChange={e => setFormData({...formData, startDate: e.target.value})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-bold outline-none transition-all" 
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={16} className="text-indigo-500" />
                تاريخ النهاية
              </label>
              <input 
                type="date" required 
                value={formData.endDate} 
                onChange={e => setFormData({...formData, endDate: e.target.value})} 
                className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-bold outline-none transition-all" 
              />
            </div>

            {/* Location */}
            <div className="md:col-span-2 space-y-3">
              <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin size={16} className="text-indigo-500" />
                الموقع أو الوجهة
              </label>
              <div className="relative group">
                <input 
                  type="text" 
                  value={formData.location} 
                  onChange={e => setFormData({...formData, location: e.target.value})} 
                  className="w-full bg-black/40 border-2 border-white/5 focus:border-indigo-500/50 rounded-[1.5rem] p-5 text-white font-bold outline-none transition-all placeholder:text-zinc-700" 
                  placeholder="أين سيتم تنفيذ هذا العمل الرائع؟"
                />
                <MapPin size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-hover:text-indigo-500 transition-colors" />
              </div>
            </div>
          </div>
          
          {/* Form Footer */}
          <div className="flex flex-col md:flex-row justify-end gap-6 pt-10 border-t border-white/10">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button" 
              onClick={onClose} 
              className="px-10 py-5 rounded-[1.5rem] text-zinc-400 hover:text-white font-black transition-all hover:bg-white/5"
            >
              إلغاء العملية
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              type="submit" 
              className="relative group overflow-hidden px-12 py-5 rounded-[1.5rem] bg-indigo-600 text-white font-black shadow-2xl shadow-indigo-500/20 transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500" />
              <span className="relative z-10 flex items-center gap-3">
                {initialData ? 'حفظ التغييرات' : 'إطلاق المشروع'}
                <ChevronRight size={20} />
              </span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
