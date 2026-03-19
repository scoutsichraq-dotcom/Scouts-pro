import React from 'react';
import { motion } from 'framer-motion';
import { Landmark, TrendingUp, TrendingDown, ArrowRightLeft, DollarSign } from 'lucide-react';
import { FinancialTransaction, TransactionType } from '../../types';
import { toLatinNumerals } from '../../utils';

interface FinanceSummaryProps {
  transactions: FinancialTransaction[];
}

export const FinanceSummary: React.FC<FinanceSummaryProps> = ({ transactions }) => {
  const incomeTypes = [TransactionType.Insurance, TransactionType.Subscription, TransactionType.TreasuryIncome, TransactionType.BankDeposit];
  const expenseTypes = [TransactionType.TreasuryExpense, TransactionType.BankWithdrawal];

  const income = transactions.filter(t => incomeTypes.includes(t.type)).reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => expenseTypes.includes(t.type)).reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expenses;

  const recentTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">
              <Landmark size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">الرصيد الحالي</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {toLatinNumerals(balance.toLocaleString())} د.ج
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">إجمالي المداخيل</p>
              <p className="text-2xl font-bold text-white">{toLatinNumerals(income.toLocaleString())} د.ج</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400">
              <TrendingDown size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-400">إجمالي المصاريف</p>
              <p className="text-2xl font-bold text-white">{toLatinNumerals(expenses.toLocaleString())} د.ج</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <ArrowRightLeft className="text-violet-400" size={20} />
          أحدث الحركات المالية
        </h3>
        <div className="space-y-2">
          {recentTransactions.map(transaction => (
            <div key={transaction.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  incomeTypes.includes(transaction.type) ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  <DollarSign size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{transaction.destination || transaction.memberName}</p>
                  <p className="text-xs text-zinc-400">{new Date(transaction.date).toLocaleDateString('ar-SA')} - {transaction.type}</p>
                </div>
              </div>
              <span className={`font-bold ${incomeTypes.includes(transaction.type) ? 'text-emerald-400' : 'text-rose-400'}`}>
                {incomeTypes.includes(transaction.type) ? '+' : '-'}{toLatinNumerals(transaction.amount.toLocaleString())} د.ج
              </span>
            </div>
          ))}
          {recentTransactions.length === 0 && (
            <div className="text-center py-8 text-zinc-400">
              <Landmark size={32} className="mx-auto mb-2 text-zinc-500/50" />
              لا توجد حركات مالية مسجلة
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
