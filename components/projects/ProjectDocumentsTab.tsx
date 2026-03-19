import React, { useState } from 'react';
import { Project, ProjectDocument } from '../../types';
import { Plus, Trash2, FileText, Download, Image as ImageIcon, File, X, Calendar, Link as LinkIcon, ExternalLink, Tag, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  project: Project;
  onUpdate: (project: Project) => void;
}

export const ProjectDocumentsTab: React.FC<Props> = ({ project, onUpdate }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<ProjectDocument>>({
    name: '',
    type: 'دراسة',
    url: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.url) return;

    const newDocument: ProjectDocument = {
      ...formData,
      id: `DOC-${Date.now()}`,
      projectId: project.id,
      uploadDate: new Date().toISOString().split('T')[0],
    } as ProjectDocument;
    
    onUpdate({ ...project, documents: [...project.documents, newDocument] });
    setShowForm(false);
    setFormData({ name: '', type: 'دراسة', url: '' });
  };

  const handleDelete = (documentId: string) => {
    onUpdate({ ...project, documents: project.documents.filter(d => d.id !== documentId) });
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'صورة': return <ImageIcon size={28} className="text-blue-400" />;
      case 'ملف PDF': return <FileText size={28} className="text-rose-400" />;
      default: return <File size={28} className="text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-3xl font-black text-white flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-inner">
              <FileText size={32} />
            </div>
            وثائق المشروع
          </h3>
          <p className="text-zinc-400 mt-2 mr-16 text-lg">إدارة الدراسات، التقارير والملفات المرفقة</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02, translateY: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="relative group overflow-hidden px-8 py-4 rounded-[2rem] bg-indigo-600 text-white font-black text-lg flex items-center gap-3 shadow-2xl shadow-indigo-500/40"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-white transition-opacity duration-500" />
          <div className="absolute -inset-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12" />
          
          <Plus size={24} className="relative z-10" />
          <span className="relative z-10">إضافة وثيقة</span>
        </motion.button>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {project.documents.length === 0 ? (
          <div className="col-span-full py-24 text-center bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl">
            <div className="flex flex-col items-center gap-6">
              <div className="p-8 rounded-full bg-white/5 text-zinc-600">
                <FileText size={80} strokeWidth={1} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-zinc-400">لا توجد وثائق مرفوعة حالياً</p>
                <p className="text-zinc-500">ابدأ بإضافة أول وثيقة للمشروع لتنظيم عملك</p>
              </div>
            </div>
          </div>
        ) : (
          project.documents.map((doc, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={doc.id} 
              className="group relative"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-700" />
              
              <div className="relative h-full bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                {/* Decorative Background Element */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors duration-700" />
                
                <div className="flex items-start justify-between mb-8">
                  <div className="p-4 bg-black/40 rounded-[1.5rem] border border-white/5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-inner">
                    {getIconForType(doc.type)}
                  </div>
                  
                  <div className="flex gap-2">
                    <motion.a 
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      href={doc.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-2xl transition-all duration-300"
                    >
                      <ExternalLink size={20} />
                    </motion.a>
                    <motion.button 
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(doc.id)}
                      className="p-3 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all duration-300"
                    >
                      <Trash2 size={20} />
                    </motion.button>
                  </div>
                </div>
                
                <div className="flex-1 space-y-4">
                  <h4 className="text-xl font-black text-white leading-tight group-hover:text-indigo-400 transition-colors duration-500" title={doc.name}>
                    {doc.name}
                  </h4>
                  
                  <div className="flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs font-bold text-zinc-400">
                      <Tag size={12} className="text-indigo-400" />
                      {doc.type}
                    </span>
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs font-bold text-zinc-500">
                      <Calendar size={12} />
                      {doc.uploadDate}
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5 flex justify-center">
                  <motion.a
                    whileHover={{ x: -5 }}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-400 font-black text-sm group/link"
                  >
                    عرض الملف الكامل
                    <Download size={16} className="group-hover/link:translate-y-1 transition-transform" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Document Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative bg-zinc-900 border border-white/10 rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-white/5 to-transparent">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-2xl bg-indigo-500/20 text-indigo-400">
                    <Plus size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white tracking-tight">إضافة وثيقة جديدة</h3>
                    <p className="text-zinc-400 text-sm">إرفاق ملف أو دراسة جديدة للمشروع</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowForm(false)}
                  className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-400 mr-2">اسم الوثيقة</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      required 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white font-bold focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all pl-12" 
                      placeholder="مثال: دراسة الجدوى، تقرير أولي..."
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                      <FileText size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-400 mr-2">نوع الوثيقة</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {['دراسة', 'تقرير', 'صورة', 'ملف PDF', 'أخرى'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({...formData, type: type as any})}
                        className={`p-4 rounded-2xl border font-bold text-sm transition-all ${
                          formData.type === type
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                            : 'bg-black/40 border-white/5 text-zinc-600 hover:border-white/10'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-400 mr-2">رابط الوثيقة (URL)</label>
                  <div className="relative">
                    <input 
                      type="url" 
                      required 
                      value={formData.url} 
                      onChange={e => setFormData({...formData, url: e.target.value})} 
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all pl-12" 
                      placeholder="https://..."
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                      <LinkIcon size={20} />
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 mt-2 flex items-center gap-2">
                    <AlertCircle size={14} />
                    يرجى إدخال رابط مباشر للملف (مثل Google Drive أو Dropbox).
                  </p>
                </div>
                
                <div className="pt-6 flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setShowForm(false)} 
                    className="flex-1 px-8 py-5 rounded-[1.5rem] bg-white/5 text-white font-black hover:bg-white/10 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 px-8 py-5 rounded-[1.5rem] bg-indigo-600 text-white font-black hover:bg-indigo-500 shadow-2xl shadow-indigo-500/40 transition-all"
                  >
                    حفظ الوثيقة
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
