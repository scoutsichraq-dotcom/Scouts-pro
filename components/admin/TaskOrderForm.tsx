import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, User, MapPin, Calendar, FileText, Truck, Users } from 'lucide-react';
import { Member, Activity, Camp, TaskOrder, TaskOrderStatus, Role } from '../../types';

interface TaskOrderFormProps {
  members: Member[];
  activities: Activity[];
  camps: Camp[];
  onSave: (order: TaskOrder) => void;
  onCancel: () => void;
  initialData?: TaskOrder;
}

export const TaskOrderForm: React.FC<TaskOrderFormProps> = ({
  members, activities, camps, onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<TaskOrder>>(
    initialData || {
      orderNumber: `TO-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      issueDate: new Date().toISOString().split('T')[0],
      assigneeId: '',
      assigneeName: '',
      assigneeRole: '',
      escortsCount: 0,
      subject: '',
      description: '',
      destination: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      status: TaskOrderStatus.InProgress,
    }
  );

  const leaders = members.filter(m => m.role === Role.Leader);
  const scouts = members.filter(m => m.role === Role.Scout);

  const handleAssigneeChange = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (member) {
      setFormData({
        ...formData,
        assigneeId: member.id,
        assigneeName: member.fullName,
        assigneeRole: member.role,
        assigneeDob: member.dob,
        assigneeIdNumber: member.nationalId,
        assigneePhone: member.phone || '',
        escortsCount: 0,
        escortsLeaders: [],
        escortsScouts: [],
        transportType: '',
        transportNumber: '',
        transportNotes: '',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    } as TaskOrder);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        dir="rtl"
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="text-violet-400" />
            {initialData ? 'تعديل أمر بمهمة' : 'إصدار أمر بمهمة جديد'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="task-order-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">رقم الأمر</label>
                <input
                  type="text"
                  required
                  value={formData.orderNumber || ''}
                  onChange={e => setFormData({ ...formData, orderNumber: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  readOnly={!!initialData}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ الإصدار</label>
                <input
                  type="date"
                  required
                  value={formData.issueDate || ''}
                  onChange={e => setFormData({ ...formData, issueDate: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
              </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-md font-bold text-violet-400 flex items-center gap-2 mb-4">
                <User size={18} />
                بيانات المكلف
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-zinc-300">اختيار القائد</label>
                  <select
                    required
                    value={formData.assigneeId || ''}
                    onChange={e => handleAssigneeChange(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  >
                    <option value="">-- اختر القائد --</option>
                    {leaders.map(leader => (
                      <option key={leader.id} value={leader.id}>{leader.fullName} - {leader.role}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-300">الاسم الكامل</label>
                  <input type="text" readOnly value={formData.assigneeName || ''} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-300">الصفة الكشفية</label>
                  <input type="text" readOnly value={formData.assigneeRole || ''} className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-zinc-400" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-zinc-300">تاريخ ميلاد المكلف</label>
                  <input
                    type="date"
                    value={formData.assigneeDob || ''}
                    onChange={e => setFormData({ ...formData, assigneeDob: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  />
                </div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-md font-bold text-violet-400 flex items-center gap-2 mb-4">
                <FileText size={18} />
                تفاصيل المهمة
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-zinc-300">موضوع المهمة</label>
                  <input
                    type="text"
                    required
                    value={formData.subject || ''}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                    placeholder="مثال: تمثيل الفوج في التجمع الولائي"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-zinc-300">وصف المهمة</label>
                  <textarea
                    required
                    value={formData.description || ''}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 min-h-[100px]"
                    placeholder="تفاصيل المهمة المطلوبة..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-300">الوجهة / المكان</label>
                  <div className="relative">
                    <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                      type="text"
                      required
                      value={formData.destination || ''}
                      onChange={e => setFormData({ ...formData, destination: e.target.value })}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 pr-10 text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-300">نشاط / مخيم مرتبط (اختياري)</label>
                  <select
                    value={formData.linkedActivityId || formData.linkedCampId || ''}
                    onChange={e => {
                      const val = e.target.value;
                      if (val.startsWith('act_')) setFormData({ ...formData, linkedActivityId: val, linkedCampId: undefined });
                      else if (val.startsWith('camp_')) setFormData({ ...formData, linkedCampId: val, linkedActivityId: undefined });
                      else setFormData({ ...formData, linkedActivityId: undefined, linkedCampId: undefined });
                    }}
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  >
                    <option value="">-- بدون ارتباط --</option>
                    <optgroup label="الأنشطة">
                      {activities.map(a => <option key={a.id} value={`act_${a.id}`}>{a.name}</option>)}
                    </optgroup>
                    <optgroup label="المخيمات">
                      {camps.map(c => <option key={c.id} value={`camp_${c.id}`}>{c.name}</option>)}
                    </optgroup>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-md font-bold text-violet-400 flex items-center gap-2 mb-4">
                  <Calendar size={18} />
                  المدة الزمنية
                </h3>
                <div className="space-y-4">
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
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-md font-bold text-violet-400 flex items-center gap-2 mb-4">
                  <Users size={18} />
                  المرافقون و النقل
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-300">عدد المرافقين</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.escortsCount || 0}
                      onChange={e => setFormData({ ...formData, escortsCount: parseInt(e.target.value) || 0 })}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>
                  {formData.escortsCount !== undefined && formData.escortsCount > 0 && formData.escortsCount <= 10 && (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-300">قادة مرافقون</label>
                        <select
                          multiple
                          value={formData.escortsLeaders || []}
                          onChange={e => setFormData({ ...formData, escortsLeaders: Array.from(e.target.selectedOptions, o => o.value) })}
                          className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                        >
                          {leaders.map(l => <option key={l.id} value={l.id}>{l.fullName}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-300">كشافون مرافقون</label>
                        <select
                          multiple
                          value={formData.escortsScouts || []}
                          onChange={e => setFormData({ ...formData, escortsScouts: Array.from(e.target.selectedOptions, o => o.value) })}
                          className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                        >
                          {scouts.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
                        </select>
                      </div>
                    </>
                  )}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-300">وسيلة النقل (اختياري)</label>
                    <div className="relative">
                      <Truck className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                      <input
                        type="text"
                        value={formData.transportType || ''}
                        onChange={e => setFormData({ ...formData, transportType: e.target.value })}
                        className="w-full bg-black/20 border border-white/10 rounded-xl p-3 pr-10 text-white focus:outline-none focus:border-violet-500/50"
                        placeholder="حافلة، سيارة خاصة..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-300">رقم وسيلة النقل</label>
                    <input
                      type="text"
                      value={formData.transportNumber || ''}
                      onChange={e => setFormData({ ...formData, transportNumber: e.target.value })}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>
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
            form="task-order-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ التكليف
          </button>
        </div>
      </motion.div>
    </div>
  );
};
