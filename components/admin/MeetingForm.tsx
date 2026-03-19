import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Users } from 'lucide-react';
import { Meeting, Member } from '../../types';

interface MeetingFormProps {
  members: Member[];
  onSave: (meeting: Meeting) => void;
  onCancel: () => void;
  initialData?: Meeting;
}

export const MeetingForm: React.FC<MeetingFormProps> = ({
  members, onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<Meeting>>(
    initialData || {
      meetingNumber: `M-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      title: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '12:00',
      location: '',
      nextMeetingDate: '',
      type: 'unit',
      agenda: '',
      report: '',
      attendees: [],
      writerId: '',
      chairId: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
    } as Meeting);
  };

  const toggleAttendee = (memberId: string) => {
    const attendees = formData.attendees || [];
    if (attendees.includes(memberId)) {
      setFormData({ ...formData, attendees: attendees.filter(id => id !== memberId) });
    } else {
      setFormData({ ...formData, attendees: [...attendees, memberId] });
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
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="text-violet-400" />
            {initialData ? 'تعديل اجتماع' : 'إضافة اجتماع جديد'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="meeting-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">رقم الاجتماع</label>
                <input
                  type="text"
                  required
                  value={formData.meetingNumber || ''}
                  onChange={e => setFormData({ ...formData, meetingNumber: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">نوع الاجتماع</label>
                <select
                  required
                  value={formData.type || ''}
                  onChange={e => setFormData({ ...formData, type: e.target.value as 'unit' | 'patrol' | 'leader' })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                >
                  <option value="unit">اجتماع وحدة</option>
                  <option value="patrol">اجتماع طليعة</option>
                  <option value="leader">اجتماع قادة</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">عنوان الاجتماع</label>
              <input
                type="text"
                required
                value={formData.title || ''}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: الاجتماع التحضيري للمخيم الصيفي"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">التاريخ</label>
                <input
                  type="date"
                  required
                  value={formData.date || ''}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">وقت البداية</label>
                <input
                  type="time"
                  required
                  value={formData.startTime || ''}
                  onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">وقت النهاية</label>
                <input
                  type="time"
                  required
                  value={formData.endTime || ''}
                  onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">المكان</label>
                <input
                  type="text"
                  required
                  value={formData.location || ''}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  placeholder="مثال: مقر الفوج"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ الاجتماع القادم</label>
                <input
                  type="date"
                  value={formData.nextMeetingDate || ''}
                  onChange={e => setFormData({ ...formData, nextMeetingDate: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">رئيس الاجتماع</label>
                <select
                  required
                  value={formData.chairId || ''}
                  onChange={e => setFormData({ ...formData, chairId: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                >
                  <option value="">-- اختر --</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>{member.fullName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">مقرر الاجتماع</label>
                <select
                  required
                  value={formData.writerId || ''}
                  onChange={e => setFormData({ ...formData, writerId: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                >
                  <option value="">-- اختر --</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>{member.fullName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">جدول الأعمال</label>
              <textarea
                required
                value={formData.agenda || ''}
                onChange={e => setFormData({ ...formData, agenda: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 min-h-[100px] resize-y"
                placeholder="1. مناقشة...&#10;2. مراجعة..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">محضر الاجتماع (القرارات والتوصيات)</label>
              <textarea
                value={formData.report || ''}
                onChange={e => setFormData({ ...formData, report: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 min-h-[150px] resize-y"
                placeholder="تم الاتفاق على..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">قائمة الحضور</label>
              <div className="bg-black/20 border border-white/10 rounded-xl p-4 max-h-60 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {members.map(member => (
                    <label key={member.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(formData.attendees || []).includes(member.id)}
                        onChange={() => toggleAttendee(member.id)}
                        className="w-4 h-4 rounded border-white/20 text-violet-500 focus:ring-violet-500/50 bg-black/50"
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
            form="meeting-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ الاجتماع
          </button>
        </div>
      </motion.div>
    </div>
  );
};
