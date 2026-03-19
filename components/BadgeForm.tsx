import React, { useState, useEffect } from 'react';
import { Badge } from '../types';
import { X, Shield, Medal, Star, Award, Trophy, Save } from 'lucide-react';
import { motion } from 'framer-motion';

interface BadgeFormProps {
  badge?: Badge;
  onSave: (badge: Omit<Badge, 'id'> | Badge) => void;
  onCancel: () => void;
}

export const BadgeForm: React.FC<BadgeFormProps> = ({ badge, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Omit<Badge, 'id'>>({
    name: '',
    description: '',
    type: 'merit',
    level: 'bronze',
    points: 10,
    icon: 'medal'
  });

  useEffect(() => {
    if (badge) {
      setFormData(badge);
    }
  }, [badge]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(badge ? { ...formData, id: badge.id } : formData);
  };

  const icons = [
    { id: 'medal', icon: <Medal size={24} />, label: 'ميدالية' },
    { id: 'star', icon: <Star size={24} />, label: 'نجمة' },
    { id: 'shield', icon: <Shield size={24} />, label: 'درع' },
    { id: 'award', icon: <Award size={24} />, label: 'وسام' },
    { id: 'trophy', icon: <Trophy size={24} />, label: 'كأس' }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-zinc-800/50">
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <Shield className="text-violet-400" />
            {badge ? 'تعديل الشارة' : 'إضافة شارة جديدة'}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="text-zinc-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          <form id="badge-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">اسم الشارة</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                  placeholder="مثال: شارة المخيم الصيفي"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">النقاط الممنوحة</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.points || ''}
                  onChange={e => setFormData({...formData, points: parseInt(e.target.value) || 0})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">نوع الشارة</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as any})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                >
                  <option value="merit">جدارة</option>
                  <option value="skill">مهارة</option>
                  <option value="participation">مشاركة</option>
                  <option value="leadership">قيادة</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">المستوى</label>
                <select
                  value={formData.level}
                  onChange={e => setFormData({...formData, level: e.target.value as any})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                >
                  <option value="bronze">برونزي</option>
                  <option value="silver">فضي</option>
                  <option value="gold">ذهبي</option>
                  <option value="diamond">ماسي</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الأيقونة</label>
              <div className="flex gap-4 flex-wrap">
                {icons.map(icon => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => setFormData({...formData, icon: icon.id})}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                      formData.icon === icon.id 
                        ? 'bg-violet-500/20 border-violet-500 text-violet-400' 
                        : 'bg-black/40 border-white/5 text-zinc-500 hover:border-white/20 hover:text-zinc-300'
                    }`}
                  >
                    {icon.icon}
                    <span className="text-xs font-bold">{icon.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الوصف</label>
              <textarea
                required
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all min-h-[100px] resize-none"
                placeholder="وصف متطلبات الحصول على هذه الشارة..."
              />
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-white/10 bg-zinc-900 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl font-bold text-zinc-400 hover:bg-white/5 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="badge-form"
            className="px-8 py-3 rounded-xl font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all flex items-center gap-2"
          >
            <Save size={18} />
            حفظ الشارة
          </button>
        </div>
      </motion.div>
    </div>
  );
};
