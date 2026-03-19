import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Mail, FileInput, FileOutput } from 'lucide-react';
import { Correspondence, CorrespondenceType, CorrespondenceStatus } from '../../types';

interface CorrespondenceFormProps {
  onSave: (item: Correspondence) => void;
  onCancel: () => void;
  initialData?: Correspondence;
}

export const CorrespondenceForm: React.FC<CorrespondenceFormProps> = ({
  onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<Correspondence>>(
    initialData || {
      referenceNumber: `COR-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      type: CorrespondenceType.Incoming,
      date: new Date().toISOString().split('T')[0],
      subject: '',
      senderOrRecipient: '',
      status: CorrespondenceStatus.Pending,
      notes: '',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    } as Correspondence);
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
            <Mail className="text-violet-400" />
            {initialData ? 'تعديل مراسلة' : 'إضافة مراسلة جديدة'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="correspondence-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">رقم المراسلة (المرجع)</label>
                <input
                  type="text"
                  required
                  value={formData.referenceNumber || ''}
                  onChange={e => setFormData({ ...formData, referenceNumber: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 font-mono"
                  placeholder="مثال: 2024/001"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ المراسلة</label>
                <input
                  type="date"
                  required
                  value={formData.date || ''}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">نوع المراسلة</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: CorrespondenceType.Incoming })}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${
                      formData.type === CorrespondenceType.Incoming 
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 font-bold' 
                        : 'bg-black/20 border-white/10 text-zinc-400 hover:bg-white/5'
                    }`}
                  >
                    <FileInput size={18} />
                    واردة
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: CorrespondenceType.Outgoing })}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${
                      formData.type === CorrespondenceType.Outgoing 
                        ? 'bg-blue-500/20 border-blue-500/50 text-blue-400 font-bold' 
                        : 'bg-black/20 border-white/10 text-zinc-400 hover:bg-white/5'
                    }`}
                  >
                    <FileOutput size={18} />
                    صادرة
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">حالة المراسلة</label>
                <select
                  required
                  value={formData.status || ''}
                  onChange={e => setFormData({ ...formData, status: e.target.value as CorrespondenceStatus })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                >
                  {Object.values(CorrespondenceStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">موضوع المراسلة</label>
              <input
                type="text"
                required
                value={formData.subject || ''}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: طلب ترخيص نشاط"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">
                {formData.type === CorrespondenceType.Incoming ? 'الجهة المرسلة' : 'الجهة المرسل إليها'}
              </label>
              <input
                type="text"
                required
                value={formData.senderOrRecipient || ''}
                onChange={e => setFormData({ ...formData, senderOrRecipient: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: المحافظة الولائية"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">ملاحظات (اختياري)</label>
              <textarea
                value={formData.notes || ''}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 min-h-[100px] resize-y"
                placeholder="أي تفاصيل إضافية حول المراسلة..."
              />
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
            form="correspondence-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ المراسلة
          </button>
        </div>
      </motion.div>
    </div>
  );
};
