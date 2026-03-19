import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, FileText } from 'lucide-react';
import { MediaContent, MediaType, MediaStatus, Member } from '../../types';
import { CustomSelect } from '../CustomSelect';

interface MediaFormProps {
  members: Member[];
  onSave: (item: MediaContent) => void;
  onCancel: () => void;
  initialData?: MediaContent;
}

export const MediaForm: React.FC<MediaFormProps> = ({
  members, onSave, onCancel, initialData
}) => {
  const [formData, setFormData] = useState<Partial<MediaContent>>(
    initialData || {
      title: '',
      type: MediaType.Post,
      platform: '',
      publishDate: new Date().toISOString().split('T')[0],
      status: MediaStatus.Draft,
      content: '',
      authorId: '',
      authorName: '',
      link: '',
    }
  );

  const handleAuthorChange = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (member) {
      setFormData({
        ...formData,
        authorId: member.id,
        authorName: member.fullName,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    } as MediaContent);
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
            {initialData ? 'تعديل محتوى' : 'إضافة محتوى جديد'}
          </h2>
          <button onClick={onCancel} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scrollbar-thin flex-1">
          <form id="media-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">عنوان المحتوى</label>
              <input
                type="text"
                required
                value={formData.title || ''}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: تغطية المخيم الصيفي"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomSelect
                label="نوع المحتوى"
                value={formData.type || ''}
                onChange={value => setFormData({ ...formData, type: value as MediaType })}
                options={Object.values(MediaType)}
                required
              />
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">حالة المحتوى</label>
                <select
                  required
                  value={formData.status || ''}
                  onChange={e => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                >
                  {Object.values(MediaStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">المنصة (أين سينشر؟)</label>
                <input
                  type="text"
                  required
                  value={formData.platform || ''}
                  onChange={e => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                  placeholder="مثال: فيسبوك، انستغرام، الموقع..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">تاريخ النشر</label>
                <input
                  type="date"
                  required
                  value={formData.publishDate || ''}
                  onChange={e => setFormData({ ...formData, publishDate: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الكاتب / المسؤول</label>
              <select
                required
                value={formData.authorId || ''}
                onChange={e => handleAuthorChange(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                <option value="">-- اختر --</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.fullName}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">النص / المحتوى</label>
              <textarea
                required
                value={formData.content || ''}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50 min-h-[150px] resize-y"
                placeholder="اكتب المحتوى هنا..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">رابط (اختياري)</label>
              <input
                type="url"
                value={formData.link || ''}
                onChange={e => setFormData({ ...formData, link: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="https://..."
                dir="ltr"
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
            form="media-form"
            className="px-6 py-2.5 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2"
          >
            <Save size={20} />
            حفظ المحتوى
          </button>
        </div>
      </motion.div>
    </div>
  );
};
