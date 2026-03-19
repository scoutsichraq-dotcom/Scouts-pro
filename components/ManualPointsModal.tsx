import React, { useState } from 'react';
import { Member, PointTransaction } from '../types';
import { X, TrendingUp, Search, Check, Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

interface ManualPointsModalProps {
  members: Member[];
  onSave: (transaction: Omit<PointTransaction, 'id'>) => void;
  onCancel: () => void;
}

export const ManualPointsModal: React.FC<ManualPointsModalProps> = ({ members, onSave, onCancel }) => {
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [amount, setAmount] = useState<number>(10);
  const [type, setType] = useState<'earned' | 'deducted'>('earned');
  const [reason, setReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMembers = members.filter(m => 
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.membershipId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) {
      toast.error('يرجى اختيار الكشاف');
      return;
    }
    if (amount <= 0) {
      toast.error('يجب أن تكون النقاط أكبر من صفر');
      return;
    }
    if (!reason.trim()) {
      toast.error('يرجى كتابة سبب إضافة/خصم النقاط');
      return;
    }

    onSave({
      memberId: selectedMember,
      amount,
      reason,
      date: new Date().toISOString(),
      type,
      source: 'manual'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-zinc-800/50">
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <TrendingUp className="text-emerald-400" />
            إدارة النقاط
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="text-zinc-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          <form id="points-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <label className="text-sm font-bold text-zinc-300">اختيار الكشاف أو القائد</label>
              <div className="relative group">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-emerald-400 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="بحث بالاسم أو رقم العضوية..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  className="w-full bg-black/40 border border-white/10 text-white px-11 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-sm mb-2"
                />
              </div>
              <div className="max-h-48 overflow-y-auto bg-black/20 rounded-xl border border-white/5 p-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredMembers.map(member => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedMember(member.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-right transition-all ${
                      selectedMember === member.id 
                        ? 'bg-emerald-500/20 border-emerald-500 text-white' 
                        : 'bg-black/40 border-white/5 text-zinc-400 hover:border-white/20 hover:text-zinc-300'
                    }`}
                  >
                    <img src={member.photoUrl} alt={member.fullName} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                    <div className="flex-1 overflow-hidden">
                      <div className="font-bold truncate">{member.fullName}</div>
                      <div className="text-xs opacity-70 truncate">{member.unit || 'بدون وحدة'}</div>
                    </div>
                    {selectedMember === member.id && <Check size={16} className="text-emerald-400" />}
                  </button>
                ))}
                {filteredMembers.length === 0 && (
                  <div className="col-span-full p-4 text-center text-zinc-500 text-sm">لا يوجد نتائج</div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">العملية</label>
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setType('earned')}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      type === 'earned' ? 'bg-emerald-500/20 text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Plus size={16} />
                    إضافة نقاط
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('deducted')}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      type === 'deducted' ? 'bg-red-500/20 text-red-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Minus size={16} />
                    خصم نقاط
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">عدد النقاط</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount || ''}
                  onChange={e => setAmount(parseInt(e.target.value) || 0)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all text-center font-bold text-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">السبب</label>
              <textarea
                required
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all min-h-[80px] resize-none"
                placeholder="سبب إضافة أو خصم النقاط (مثال: مشاركة مميزة في النشاط الأسبوعي)..."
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
            form="points-form"
            className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2 ${
              type === 'earned' 
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20' 
                : 'bg-red-600 hover:bg-red-500 shadow-red-500/20'
            }`}
          >
            <TrendingUp size={18} />
            {type === 'earned' ? 'إضافة النقاط' : 'خصم النقاط'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
