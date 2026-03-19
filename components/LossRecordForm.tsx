import React, { useState } from 'react';
import { LossRecord, Member } from '../types';
import { AlertTriangle, User, Calendar, FileText, CheckCircle2, Package } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  itemId: string;
  itemName: string;
  itemType: 'equipment' | 'uniform';
  members: Member[];
  onSave: (record: Omit<LossRecord, 'id'>) => void;
  onCancel: () => void;
}

export const LossRecordForm: React.FC<Props> = ({ itemId, itemName, itemType, members, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Omit<LossRecord, 'id'>>({
    itemId,
    itemType,
    itemName,
    quantity: 1,
    date: new Date().toISOString().split('T')[0],
    reason: 'تلف',
    responsiblePerson: '',
    notes: '',
    status: 'قيد التحقيق'
  });

  const reasons = ['فقدان', 'تلف', 'سرقة', 'أخرى'];
  const statuses = ['قيد التحقيق', 'تم التعويض', 'تم الشطب', 'مغلق'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-rose-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-rose-500/20 to-pink-600/20 rounded-2xl border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]">
              <AlertTriangle className="text-rose-400" size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">تسجيل فقدان أو تلف</h3>
              <p className="text-zinc-400 text-sm mt-1">{itemName}</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-8 space-y-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <AlertTriangle size={14} /> السبب
              </label>
              <select 
                value={formData.reason} 
                onChange={e => setFormData({...formData, reason: e.target.value as any})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50"
              >
                {reasons.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <Package size={14} /> الكمية
              </label>
              <input 
                type="number" min="1" required 
                value={formData.quantity} 
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <Calendar size={14} /> التاريخ
              </label>
              <input 
                type="date" required 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <User size={14} /> الشخص المسؤول
              </label>
              <select 
                required
                value={formData.responsiblePerson} 
                onChange={e => setFormData({...formData, responsiblePerson: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50"
              >
                <option value="">اختر الشخص المسؤول...</option>
                {members.map(m => (
                  <option key={m.id} value={m.fullName}>{m.fullName} ({m.role})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <CheckCircle2 size={14} /> الحالة الحالية للملف
              </label>
              <select 
                value={formData.status} 
                onChange={e => setFormData({...formData, status: e.target.value as any})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50"
              >
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1 flex items-center gap-2">
                <FileText size={14} /> ملاحظات وتفاصيل الحادث
              </label>
              <textarea 
                value={formData.notes} 
                onChange={e => setFormData({...formData, notes: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
                rows={3}
                placeholder="اشرح كيف حدث الفقدان أو التلف..."
              ></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white transition-all duration-300 font-bold shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 hover:scale-105">تسجيل الحادثة</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
