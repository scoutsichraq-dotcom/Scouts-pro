import React, { useState } from 'react';
import { Camp, Member, CampParticipant, Role } from '../types';
import { Plus, Trash2, Search, UserPlus, Users, Shield, Printer, ChevronDown, ChevronUp, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
  members: Member[];
}

export const CampParticipantsTab: React.FC<Props> = ({ camp, onUpdate, members }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
  const [isLeadersOpen, setIsLeadersOpen] = useState(true);
  
  const availableMembers = members.filter(m => 
    !camp.participants.some(p => p.memberId === m.id)
  );

  const leaders = camp.participants.filter(p => p.role === Role.Leader || p.role === 'مساعد قائد' as any);
  const scouts = camp.participants.filter(p => p.role !== Role.Leader && p.role !== 'مساعد قائد' as any);

  const totalFeesCollected = camp.participants.reduce((sum, p) => {
    return p.paymentStatus === 'مدفوع' ? sum + camp.participationFee : sum;
  }, 0);

  const leadersFeesCollected = leaders.reduce((sum, p) => {
    return p.paymentStatus === 'مدفوع' ? sum + camp.participationFee : sum;
  }, 0);

  const scoutsFeesCollected = scouts.reduce((sum, p) => {
    return p.paymentStatus === 'مدفوع' ? sum + camp.participationFee : sum;
  }, 0);

  const handleAddParticipant = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    if (member.role !== Role.Leader && member.role !== 'مساعد قائد' as any) {
      const currentScoutsCount = scouts.length;
      if (currentScoutsCount >= camp.maxParticipants) {
        toast.error('تم الوصول للحد الأقصى للمشاركين الكشافين');
        return;
      }
    }
    
    const newParticipant: CampParticipant = {
      id: `PART-${Date.now()}`,
      memberId: member.id,
      name: member.fullName,
      unit: member.unit || 'غير محدد',
      role: member.role,
      paymentStatus: 'غير مدفوع',
      attendance: 'لم يسجل بعد'
    };

    onUpdate({
      ...camp,
      participants: [...camp.participants, newParticipant]
    });
    toast.success(`تمت إضافة ${member.fullName} بنجاح`);
  };

  const handleRemoveParticipant = (memberId: string) => {
    if (window.confirm('هل أنت متأكد من إزالة هذا المشارك؟')) {
      const participant = camp.participants.find(p => p.memberId === memberId);
      onUpdate({
        ...camp,
        participants: camp.participants.filter(p => p.memberId !== memberId)
      });
      if (participant) {
        toast.success(`تمت إزالة ${participant.name} من القائمة`);
      }
    }
  };

  const handleToggleFee = (memberId: string) => {
    onUpdate({
      ...camp,
      participants: camp.participants.map(p => 
        p.memberId === memberId ? { ...p, paymentStatus: p.paymentStatus === 'مدفوع' ? 'غير مدفوع' : 'مدفوع' } : p
      )
    });
    const participant = camp.participants.find(p => p.memberId === memberId);
    if (participant) {
      const newStatus = participant.paymentStatus === 'مدفوع' ? 'غير مدفوع' : 'مدفوع';
      toast.success(`تم تحديث حالة الدفع لـ ${participant.name} إلى ${newStatus}`);
    }
  };

  const handleToggleAttendance = (memberId: string, status: 'حاضر' | 'غائب' | 'مريض' | 'مغادر') => {
    onUpdate({
      ...camp,
      participants: camp.participants.map(p => 
        p.memberId === memberId ? { ...p, attendance: status } : p
      )
    });
  };

  const handlePrint = () => {
    toast.success('جاري تجهيز قائمة المشاركين للطباعة...');
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <div 
          className="flex flex-col md:flex-row justify-between items-center gap-4 cursor-pointer"
          onClick={() => setIsAddParticipantOpen(!isAddParticipantOpen)}
        >
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <UserPlus size={20} className="text-violet-400" />
            إضافة مشاركين
          </h3>
          <div className="flex items-center gap-4 w-full md:w-auto">
            {isAddParticipantOpen && (
              <div className="relative w-full md:w-64" onClick={(e) => e.stopPropagation()}>
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input 
                  type="text" 
                  placeholder="بحث عن عضو..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-sm text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            )}
            <button className="p-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl transition-colors">
              {isAddParticipantOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isAddParticipantOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0, marginTop: 0 }}
              animate={{ height: 'auto', opacity: 1, marginTop: 24 }}
              exit={{ height: 0, opacity: 0, marginTop: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="max-h-48 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                {availableMembers
                  .filter(m => m.fullName.includes(searchTerm))
                  .map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5 hover:border-violet-500/30 transition-colors">
                      <div>
                        <p className="text-white font-bold text-sm">{member.fullName}</p>
                        <p className="text-xs text-zinc-400">{member.role} - {member.unit}</p>
                      </div>
                      <button 
                        onClick={() => handleAddParticipant(member.id)}
                        className="p-2 bg-violet-600/20 hover:bg-violet-600/40 text-violet-400 rounded-lg transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                {availableMembers.length === 0 && (
                  <p className="text-center text-zinc-500 py-4 text-sm">لا يوجد أعضاء متاحين للإضافة</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="glass-panel p-6 rounded-2xl print:shadow-none print:border-none print:bg-transparent">
        <div 
          className="flex justify-between items-center cursor-pointer"
          onClick={() => setIsLeadersOpen(!isLeadersOpen)}
        >
          <h3 className="text-lg font-bold text-white print:text-black flex items-center gap-2">
            <Shield size={20} className="text-violet-400 print:text-black" />
            هيئة التأطير (القادة)
            <span className="text-xs font-normal text-zinc-400 bg-white/5 px-2 py-1 rounded-md ml-2">
              {leaders.length}
            </span>
          </h3>
          <div className="flex items-center gap-2">
            <button onClick={(e) => { e.stopPropagation(); handlePrint(); }} className="print:hidden p-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl transition-colors">
              <Printer size={18} />
            </button>
            <button className="print:hidden p-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl transition-colors">
              {isLeadersOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isLeadersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0, marginTop: 0 }}
              animate={{ height: 'auto', opacity: 1, marginTop: 24 }}
              exit={{ height: 0, opacity: 0, marginTop: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="overflow-x-auto custom-scrollbar pb-4">
                <table className="w-full text-right border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="bg-white/5 print:bg-transparent text-zinc-400 print:text-black text-sm">
                      <th className="px-4 py-3 font-medium rounded-r-xl w-12 text-center">الرقم</th>
                      <th className="px-4 py-3 font-medium">الاسم الكامل</th>
                      <th className="px-4 py-3 font-medium">الصفة</th>
                      <th className="px-4 py-3 font-medium">الوحدة</th>
                      <th className="px-4 py-3 font-medium text-center print:hidden">الحضور</th>
                      <th className="px-4 py-3 font-medium rounded-l-xl print:hidden">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {leaders.map((p, index) => (
                      <tr key={p.memberId} className="border-b border-white/5 print:border-black/10 last:border-0 text-zinc-300 print:text-black hover:bg-white/5 print:hover:bg-transparent transition-colors group">
                        <td className="px-4 py-3 text-center font-mono text-xs text-zinc-500">{index + 1}</td>
                        <td className="px-4 py-3 font-bold text-white print:text-black">{p.name}</td>
                        <td className="px-4 py-3">
                          <span className="px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20 print:bg-transparent print:border-none print:text-black print:p-0 text-xs font-bold">
                            {p.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-zinc-400">{p.unit}</td>
                        <td className="px-4 py-3 text-center print:hidden">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={() => handleToggleAttendance(p.memberId, 'حاضر')} className={`p-1.5 rounded-lg transition-all ${p.attendance === 'حاضر' ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.2)]' : 'text-zinc-500 hover:bg-white/10'}`} title="حاضر"><CheckCircle size={18} /></button>
                            <button onClick={() => handleToggleAttendance(p.memberId, 'غائب')} className={`p-1.5 rounded-lg transition-all ${p.attendance === 'غائب' ? 'bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(248,113,113,0.2)]' : 'text-zinc-500 hover:bg-white/10'}`} title="غائب"><XCircle size={18} /></button>
                          </div>
                        </td>
                        <td className="px-4 py-3 print:hidden">
                          <button 
                            onClick={() => handleRemoveParticipant(p.memberId)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all opacity-50 group-hover:opacity-100 focus:opacity-100"
                            title="إزالة القائد"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {leaders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-zinc-500 print:text-black">لا يوجد قادة في هيئة التأطير</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="glass-panel p-6 rounded-2xl print:shadow-none print:border-none print:bg-transparent print:mt-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white print:text-black flex items-center gap-2">
            <Users size={20} className="text-violet-400 print:text-black" />
            قائمة المشاركين (الكشافين)
          </h3>
          <span className="text-sm font-bold text-zinc-400 print:text-black bg-black/20 print:bg-transparent px-3 py-1 rounded-full border border-white/5 print:border-black/20">
            {scouts.length} / {camp.maxParticipants} مشارك
          </span>
        </div>
        <div className="overflow-x-auto custom-scrollbar pb-4">
          <table className="w-full text-right border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-white/5 print:bg-transparent text-zinc-400 print:text-black text-sm">
                <th className="px-4 py-3 font-medium rounded-r-xl w-12 text-center">الرقم</th>
                <th className="px-4 py-3 font-medium">الاسم الكامل</th>
                <th className="px-4 py-3 font-medium">الوحدة</th>
                <th className="px-4 py-3 font-medium text-center print:hidden">دفع الرسوم</th>
                <th className="px-4 py-3 font-medium text-center print:hidden">الحضور</th>
                <th className="px-4 py-3 font-medium rounded-l-xl print:hidden">إجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {scouts.map((p, index) => (
                <tr key={p.memberId} className="border-b border-white/5 print:border-black/10 last:border-0 text-zinc-300 print:text-black hover:bg-white/5 print:hover:bg-transparent transition-colors group">
                  <td className="px-4 py-3 text-center font-mono text-xs text-zinc-500">{index + 1}</td>
                  <td className="px-4 py-3 font-bold text-white print:text-black">{p.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{p.unit}</td>
                  <td className="px-4 py-3 text-center print:hidden">
                    <button 
                      onClick={() => handleToggleFee(p.memberId)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        p.paymentStatus === 'مدفوع' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20' 
                          : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                      }`}
                    >
                      {p.paymentStatus === 'مدفوع' ? 'تم الدفع' : 'لم يدفع'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center print:hidden">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => handleToggleAttendance(p.memberId, 'حاضر')} className={`p-1.5 rounded-lg transition-all ${p.attendance === 'حاضر' ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.2)]' : 'text-zinc-500 hover:bg-white/10'}`} title="حاضر"><CheckCircle size={16} /></button>
                      <button onClick={() => handleToggleAttendance(p.memberId, 'غائب')} className={`p-1.5 rounded-lg transition-all ${p.attendance === 'غائب' ? 'bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(248,113,113,0.2)]' : 'text-zinc-500 hover:bg-white/10'}`} title="غائب"><XCircle size={16} /></button>
                    </div>
                  </td>
                  <td className="px-4 py-3 print:hidden">
                    <button 
                      onClick={() => handleRemoveParticipant(p.memberId)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all opacity-50 group-hover:opacity-100 focus:opacity-100"
                      title="إزالة المشارك"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {scouts.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 print:text-black">لا يوجد مشاركين كشافين حتى الآن</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Summary Details */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 print:border-black/20 pt-6">
          <div className="bg-black/20 print:bg-transparent p-4 rounded-xl border border-white/5 print:border-black/10">
            <h4 className="text-sm font-bold text-white print:text-black mb-3 border-b border-white/10 print:border-black/10 pb-2">القادة</h4>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-zinc-400 print:text-black">العدد:</span>
              <span className="font-bold text-white print:text-black">{leaders.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-zinc-400 print:text-black">الاشتراكات:</span>
              <span className="font-bold text-emerald-400 print:text-black">{leadersFeesCollected} دج</span>
            </div>
          </div>
          
          <div className="bg-black/20 print:bg-transparent p-4 rounded-xl border border-white/5 print:border-black/10">
            <h4 className="text-sm font-bold text-white print:text-black mb-3 border-b border-white/10 print:border-black/10 pb-2">الكشافين</h4>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-zinc-400 print:text-black">العدد:</span>
              <span className="font-bold text-white print:text-black">{scouts.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-zinc-400 print:text-black">الاشتراكات:</span>
              <span className="font-bold text-emerald-400 print:text-black">{scoutsFeesCollected} دج</span>
            </div>
          </div>

          <div className="bg-violet-900/20 print:bg-transparent p-4 rounded-xl border border-violet-500/20 print:border-black/10">
            <h4 className="text-sm font-bold text-violet-300 print:text-black mb-3 border-b border-violet-500/20 print:border-black/10 pb-2">الإجمالي العام</h4>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-violet-300/70 print:text-black">إجمالي المشاركين:</span>
              <span className="font-black text-white print:text-black">{camp.participants.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-violet-300/70 print:text-black">إجمالي الاشتراكات:</span>
              <span className="font-black text-violet-400 print:text-black">{totalFeesCollected} دج</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
