import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { Member } from '../../types';
import { toLatinNumerals } from '../../utils';

interface InsuranceSummaryProps {
  members: Member[];
}

export const InsuranceSummary: React.FC<InsuranceSummaryProps> = ({ members }) => {
  const insuredMembers = members.filter(m => m.insuranceNumber);
  const uninsuredMembers = members.filter(m => !m.insuranceNumber);
  const totalInsurancePaid = insuredMembers.reduce((sum, m) => sum + (m.insuranceAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">الأعضاء المؤمنين</p>
              <p className="text-2xl font-bold text-white">{toLatinNumerals(insuredMembers.length)}</p>
            </div>
          </div>
          <div className="w-full bg-black/20 rounded-full h-2">
            <div 
              className="bg-emerald-500 h-2 rounded-full" 
              style={{ width: `${members.length > 0 ? (insuredMembers.length / members.length) * 100 : 0}%` }}
            />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">غير المؤمنين</p>
              <p className="text-2xl font-bold text-white">{toLatinNumerals(uninsuredMembers.length)}</p>
            </div>
          </div>
          <div className="w-full bg-black/20 rounded-full h-2">
            <div 
              className="bg-rose-500 h-2 rounded-full" 
              style={{ width: `${members.length > 0 ? (uninsuredMembers.length / members.length) * 100 : 0}%` }}
            />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">
              <ShieldCheck size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">إجمالي مبالغ التأمين</p>
              <p className="text-2xl font-bold text-white">{toLatinNumerals(totalInsurancePaid)} د.ج</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <AlertCircle className="text-rose-400" size={20} />
          أعضاء بحاجة للتأمين
        </h3>
        <div className="space-y-2">
          {uninsuredMembers.slice(0, 10).map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Users size={18} className="text-zinc-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{member.fullName}</p>
                  <p className="text-xs text-zinc-400">{member.role}</p>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20">
                غير مؤمن
              </span>
            </div>
          ))}
          {uninsuredMembers.length === 0 && (
            <div className="text-center py-8 text-zinc-400">
              <CheckCircle size={32} className="mx-auto mb-2 text-emerald-500/50" />
              جميع الأعضاء مؤمنون
            </div>
          )}
          {uninsuredMembers.length > 10 && (
            <div className="text-center pt-2 text-sm text-zinc-500">
              و {toLatinNumerals(uninsuredMembers.length - 10)} أعضاء آخرين...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
