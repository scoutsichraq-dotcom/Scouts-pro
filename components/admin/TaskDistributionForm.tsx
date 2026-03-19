import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, FileText } from 'lucide-react';
import { Member, Activity, Camp, TaskDistribution, TaskDistributionStatus } from '../../types';

interface TaskDistributionFormProps {
  members: Member[];
  activities: Activity[];
  camps: Camp[];
  onSave: (task: TaskDistribution) => void;
  onCancel: () => void;
  initialData?: TaskDistribution;
}

export const TaskDistributionForm: React.FC<TaskDistributionFormProps> = ({
  members, activities, camps, onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<TaskDistribution>>(
    initialData || {
      name: '',
      assigneeId: '',
      assigneeName: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      status: TaskDistributionStatus.InProgress,
    }
  );

  const handleAssigneeChange = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (member) {
      setFormData({
        ...formData,
        assigneeId: member.id,
        assigneeName: member.fullName,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    } as TaskDistribution);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        dir="rtl"
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="text-violet-400" />
            {initialData ? 'تعديل مهمة' : 'إضافة مهمة جديدة'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="task-dist-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">اسم المهمة</label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: تنظيم الأرشيف"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">المكلف بالمهمة</label>
              <select
                required
                value={formData.assigneeId || ''}
                onChange={e => handleAssigneeChange(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                <option value="">-- اختر المكلف --</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.fullName} - {member.role}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">ارتباط المهمة (اختياري)</label>
              <select
                value={
                  formData.linkedSection ? `sec_${formData.linkedSection}` :
                  formData.linkedActivityId ? `act_${formData.linkedActivityId}` :
                  formData.linkedCampId ? `camp_${formData.linkedCampId}` : ''
                }
                onChange={e => {
                  const val = e.target.value;
                  if (val.startsWith('sec_')) setFormData({ ...formData, linkedSection: val.replace('sec_', ''), linkedActivityId: undefined, linkedCampId: undefined });
                  else if (val.startsWith('act_')) setFormData({ ...formData, linkedActivityId: val.replace('act_', ''), linkedSection: undefined, linkedCampId: undefined });
                  else if (val.startsWith('camp_')) setFormData({ ...formData, linkedCampId: val.replace('camp_', ''), linkedSection: undefined, linkedActivityId: undefined });
                  else setFormData({ ...formData, linkedSection: undefined, linkedActivityId: undefined, linkedCampId: undefined });
                }}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                <option value="">-- بدون ارتباط --</option>
                <optgroup label="الفروع">
                  <option value="sec_الأشبال">فرع الأشبال</option>
                  <option value="sec_الكشاف">فرع الكشاف</option>
                  <option value="sec_المتقدم">فرع المتقدم</option>
                  <option value="sec_الجوالة">فرع الجوالة</option>
                </optgroup>
                <optgroup label="الأنشطة">
                  {activities.map(a => <option key={a.id} value={`act_${a.id}`}>{a.name}</option>)}
                </optgroup>
                <optgroup label="المخيمات">
                  {camps.map(c => <option key={c.id} value={`camp_${c.id}`}>{c.name}</option>)}
                </optgroup>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ البداية</label>
                <input
                  type="date"
                  required
                  value={formData.startDate || ''}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ النهاية</label>
                <input
                  type="date"
                  required
                  value={formData.endDate || ''}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">حالة المهمة</label>
              <select
                required
                value={formData.status || ''}
                onChange={e => setFormData({ ...formData, status: e.target.value as TaskDistributionStatus })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                {Object.values(TaskDistributionStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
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
            form="task-dist-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ المهمة
          </button>
        </div>
      </motion.div>
    </div>
  );
};
