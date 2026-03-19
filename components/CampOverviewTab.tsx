import { Camp } from '../types';
import { FileText, Users, Shield } from 'lucide-react';

export const CampOverviewTab = ({ camp }: { camp: Camp }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><FileText size={20} className="text-violet-400" /> أهداف المخيم</h3>
          <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{camp.goal || 'لم يتم تحديد أهداف للمخيم.'}</p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Users size={20} className="text-violet-400" /> إحصائيات المشاركة</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">المشاركين</p>
              <p className="text-2xl font-black text-white">{camp.participants.length} <span className="text-sm text-zinc-500 font-normal">/ {camp.maxParticipants}</span></p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">رسوم المشاركة</p>
              <p className="text-2xl font-black text-white">{camp.participationFee} <span className="text-sm text-zinc-500 font-normal">دج</span></p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">نسبة الحضور</p>
              <p className="text-2xl font-black text-emerald-400">
                {camp.participants.length > 0 
                  ? Math.round((camp.participants.filter((p: any) => p.attendance === 'حاضر').length / camp.participants.length) * 100) 
                  : 0}%
              </p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">الرصيد المالي</p>
              <p className="text-2xl font-black text-blue-400">
                {camp.finance.income.reduce((s: number, i: any) => s + i.amount, 0) - camp.finance.expenses.reduce((s: number, e: any) => s + e.amount, 0)} <span className="text-sm text-zinc-500 font-normal">دج</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Shield size={20} className="text-violet-400" /> معلومات المسؤول</h3>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-xl">
              {camp.commanderName.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-white">{camp.commanderName}</p>
              <p className="text-sm text-zinc-400">قائد المخيم</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
