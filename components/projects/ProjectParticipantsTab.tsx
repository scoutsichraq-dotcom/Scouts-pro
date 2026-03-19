import React, { useState } from 'react';
import { Project, Member, ProjectParticipant } from '../../types';
import { Trash2, UserPlus, X, User, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  project: Project;
  onUpdate: (project: Project) => void;
  members: Member[];
}

export const ProjectParticipantsTab: React.FC<Props> = ({ project, onUpdate, members }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<ProjectParticipant>>({
    memberId: '',
    role: '',
    status: 'نشط'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.memberId || !formData.role) return;

    const newParticipant: ProjectParticipant = {
      ...formData,
      id: `PART-${Date.now()}`,
      projectId: project.id,
    } as ProjectParticipant;
    
    onUpdate({ ...project, participants: [...project.participants, newParticipant] });
    setShowForm(false);
    setFormData({ memberId: '', role: '', status: 'نشط' });
  };

  const handleDelete = (participantId: string) => {
    onUpdate({ ...project, participants: project.participants.filter(p => p.id !== participantId) });
  };

  const getMemberDetails = (memberId: string) => {
    return members.find(m => m.id === memberId);
  };

  const availableMembers = members.filter(m => !project.participants.some(p => p.memberId === m.id));

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <UserPlus size={24} />
            </div>
            المشاركون في المشروع
          </h3>
          <p className="text-zinc-400 mt-1 mr-12">إدارة فريق العمل والمسؤوليات</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02, translateY: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="relative group overflow-hidden px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20"
        >
          {/* Masterpiece Button Effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-white transition-opacity duration-500" />
          <div className="absolute -inset-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12" />
          
          <UserPlus size={20} className="relative z-10" />
          <span className="relative z-10">إضافة مشارك</span>
        </motion.button>
      </div>

      {/* Participants Table */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-[2rem] blur-xl opacity-50 group-hover:opacity-100 transition duration-1000" />
        
        <div className="relative bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="p-6 text-zinc-400 font-bold text-sm uppercase tracking-wider">الاسم والوحدة</th>
                  <th className="p-6 text-zinc-400 font-bold text-sm uppercase tracking-wider">الدور في المشروع</th>
                  <th className="p-6 text-zinc-400 font-bold text-sm uppercase tracking-wider text-center">الحالة</th>
                  <th className="p-6 text-zinc-400 font-bold text-sm uppercase tracking-wider text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {project.participants.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-12 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="p-4 rounded-full bg-white/5 text-zinc-500">
                          <User size={48} strokeWidth={1} />
                        </div>
                        <p className="text-zinc-500 text-lg">لا يوجد مشاركون حالياً في هذا المشروع</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  project.participants.map((participant, index) => {
                    const member = getMemberDetails(participant.memberId);
                    return (
                      <motion.tr 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        key={participant.id} 
                        className="group/row hover:bg-white/5 transition-all duration-300"
                      >
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center text-indigo-400 font-bold text-xl border border-indigo-500/20 group-hover/row:scale-110 transition-transform duration-500">
                                {member?.fullName.charAt(0)}
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
                                <Shield size={10} className="text-indigo-400" />
                              </div>
                            </div>
                            <div>
                              <div className="text-white font-bold text-lg group-hover/row:text-indigo-400 transition-colors">
                                {member?.fullName || 'عضو غير معروف'}
                              </div>
                              <div className="text-zinc-500 text-sm flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                {member?.unit || 'بدون وحدة'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex flex-col gap-1">
                            <span className="text-zinc-200 font-medium">{participant.role}</span>
                            <span className="text-zinc-500 text-xs">مسؤولية محددة</span>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex justify-center">
                            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-500 ${
                              participant.status === 'نشط' 
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 group-hover/row:bg-emerald-500/20' 
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20 group-hover/row:bg-rose-500/20'
                            }`}>
                              {participant.status === 'نشط' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                              {participant.status}
                            </span>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex justify-end">
                            <motion.button 
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDelete(participant.id)}
                              className="p-3 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all duration-300"
                            >
                              <Trash2 size={20} />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Participant Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-zinc-900 border border-white/10 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-white/5 to-transparent">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400">
                    <UserPlus size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">إضافة مشارك</h3>
                    <p className="text-zinc-400 text-sm">تعيين عضو جديد لفريق المشروع</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowForm(false)}
                  className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-400 mr-2">العضو المستهدف</label>
                    <div className="relative group">
                      <select 
                        required 
                        value={formData.memberId} 
                        onChange={e => setFormData({...formData, memberId: e.target.value})} 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white appearance-none focus:ring-2 focus:ring-indigo-500/50 transition-all outline-none"
                      >
                        <option value="" className="bg-zinc-900">اختر عضواً من القائمة...</option>
                        {availableMembers.map(m => (
                          <option key={m.id} value={m.id} className="bg-zinc-900">
                            {m.fullName} — {m.unit}
                          </option>
                        ))}
                      </select>
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                        <User size={20} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-400 mr-2">الدور أو المسؤولية</label>
                    <div className="relative group">
                      <input 
                        type="text" 
                        required 
                        value={formData.role} 
                        onChange={e => setFormData({...formData, role: e.target.value})} 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 transition-all outline-none pl-12" 
                        placeholder="مثال: مدير المشروع، مسؤول مالي..."
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                        <Shield size={20} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-400 mr-2">حالة المشاركة</label>
                    <div className="flex gap-4">
                      {['نشط', 'منسحب'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setFormData({...formData, status: status as any})}
                          className={`flex-1 p-4 rounded-2xl border font-bold transition-all ${
                            formData.status === status
                              ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                              : 'bg-black/20 border-white/5 text-zinc-500 hover:border-white/10'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="pt-6 flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setShowForm(false)} 
                    className="flex-1 px-6 py-4 rounded-2xl bg-white/5 text-white font-bold hover:bg-white/10 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 px-6 py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all"
                  >
                    إضافة للفريق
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
