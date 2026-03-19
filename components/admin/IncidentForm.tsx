import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, AlertTriangle } from 'lucide-react';
import { Incident, IncidentType, IncidentStatus, Member } from '../../types';

interface IncidentFormProps {
  members: Member[];
  onSave: (incident: Incident) => void;
  onCancel: () => void;
  initialData?: Incident;
}

export const IncidentForm: React.FC<IncidentFormProps> = ({
  members, onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<Incident>>(
    initialData || {
      date: new Date().toISOString().split('T')[0],
      location: '',
      type: IncidentType.Accident,
      description: '',
      involvedMembers: [],
      reporterId: '',
      status: IncidentStatus.Open,
      actionTaken: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    } as Incident);
  };

  const toggleMember = (memberId: string) => {
    const involved = formData.involvedMembers || [];
    if (involved.includes(memberId)) {
      setFormData({ ...formData, involvedMembers: involved.filter(id => id !== memberId) });
    } else {
      setFormData({ ...formData, involvedMembers: [...involved, memberId] });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
        dir="rtl"
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-rose-500/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="text-rose-400" />
            {initialData ? 'تعديل سجل حادث' : 'تسجيل حادث جديد'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="incident-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ الحادث</label>
                <input
                  type="date"
                  required
                  value={formData.date || ''}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">المكان</label>
                <input
                  type="text"
                  required
                  value={formData.location || ''}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50"
                  placeholder="مثال: المخيم، الطريق، المقر..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">نوع الحادث</label>
                <select
                  required
                  value={formData.type || ''}
                  onChange={e => setFormData({ ...formData, type: e.target.value as IncidentType })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50"
                >
                  {Object.values(IncidentType).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">الحالة</label>
                <select
                  required
                  value={formData.status || ''}
                  onChange={e => setFormData({ ...formData, status: e.target.value as IncidentStatus })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50"
                >
                  {Object.values(IncidentStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">وصف الحادث</label>
              <textarea
                required
                value={formData.description || ''}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50 min-h-[120px] resize-y"
                placeholder="صف ما حدث بالتفصيل..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الإجراءات المتخذة</label>
              <textarea
                value={formData.actionTaken || ''}
                onChange={e => setFormData({ ...formData, actionTaken: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50 min-h-[100px] resize-y"
                placeholder="ما هي الإجراءات التي تم اتخاذها بعد الحادث؟ (إسعاف، تبليغ، الخ)"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">المبلغ عن الحادث</label>
              <select
                required
                value={formData.reporterId || ''}
                onChange={e => setFormData({ ...formData, reporterId: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500/50"
              >
                <option value="">-- اختر --</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.fullName}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الأفراد المعنيين بالحادث</label>
              <div className="bg-black/20 border border-white/10 rounded-xl p-4 max-h-60 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {members.map(member => (
                    <label key={member.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(formData.involvedMembers || []).includes(member.id)}
                        onChange={() => toggleMember(member.id)}
                        className="w-4 h-4 rounded border-white/20 text-rose-500 focus:ring-rose-500/50 bg-black/50"
                      />
                      <span className="text-sm text-white line-clamp-1">{member.fullName}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

          </form>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/20 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="incident-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ السجل
          </button>
        </div>
      </motion.div>
    </div>
  );
};
