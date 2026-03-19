import React, { useState } from 'react';
import { Project, FinancialTransaction, ProjectFinance, TransactionType } from '../../types';
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign, X, Calendar, Tag, FileText, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  project: Project;
  onUpdate: (project: Project) => void;
  onAddTransaction: (t: FinancialTransaction) => void;
}

const FinanceStatCard: React.FC<{
  label: string;
  value: string;
  icon: any;
  color: string;
  delay?: number;
}> = ({ label, value, icon: Icon, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="relative group h-full"
  >
    <div className={`absolute -inset-0.5 bg-gradient-to-r ${color} rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-500`} />
    <div className="relative h-full bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 flex flex-col justify-between overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700">
        <Icon size={80} />
      </div>
      
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg`}>
          <Icon size={24} />
        </div>
        <span className="text-zinc-400 font-bold text-sm uppercase tracking-wider">{label}</span>
      </div>
      
      <div className="relative z-10">
        <div className="text-3xl font-black text-white tracking-tight group-hover:scale-105 transition-transform origin-right duration-500">
          {value}
        </div>
      </div>
    </div>
  </motion.div>
);

export const ProjectFinanceTab: React.FC<Props> = ({ project, onUpdate, onAddTransaction }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<ProjectFinance>>({
    type: 'مصروف',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    sourceOrDestination: '',
    category: '',
    notes: ''
  });

  const totalIncome = project.finances.filter(f => f.type === 'مدخول').reduce((sum, f) => sum + f.amount, 0);
  const totalExpense = project.finances.filter(f => f.type === 'مصروف').reduce((sum, f) => sum + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.sourceOrDestination || !formData.category) return;

    const newFinance: ProjectFinance = {
      ...formData,
      id: `PRJ-FIN-${Date.now()}`,
      projectId: project.id,
    } as ProjectFinance;
    
    onUpdate({ ...project, finances: [...project.finances, newFinance] });

    const globalTransaction: FinancialTransaction = {
      id: `TRX-${Date.now()}`,
      type: formData.type === 'مدخول' ? TransactionType.TreasuryIncome : TransactionType.TreasuryExpense,
      amount: Number(formData.amount),
      date: formData.date || new Date().toISOString().split('T')[0],
      memberName: 'النظام (مشروع)',
      destination: formData.sourceOrDestination || '',
      reference: `PRJ-${project.projectNumber}-${Date.now().toString().slice(-4)}`,
      notes: `${project.name} - ${formData.category}: ${formData.notes || ''}`
    };
    onAddTransaction(globalTransaction);

    setShowForm(false);
    setFormData({ type: 'مصروف', amount: 0, date: new Date().toISOString().split('T')[0], sourceOrDestination: '', category: '', notes: '' });
  };

  const handleDelete = (financeId: string) => {
    onUpdate({ ...project, finances: project.finances.filter(f => f.id !== financeId) });
  };

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-3xl font-black text-white flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-inner">
              <Wallet size={32} />
            </div>
            المالية والميزانية
          </h3>
          <p className="text-zinc-400 mt-2 mr-16 text-lg">تتبع التدفقات المالية وتكاليف المشروع</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02, translateY: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="relative group overflow-hidden px-8 py-4 rounded-[2rem] bg-indigo-600 text-white font-black text-lg flex items-center gap-3 shadow-2xl shadow-indigo-500/40"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-white transition-opacity duration-500" />
          <div className="absolute -inset-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12" />
          
          <Plus size={24} className="relative z-10" />
          <span className="relative z-10">إضافة معاملة</span>
        </motion.button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FinanceStatCard 
          label="إجمالي المداخيل" 
          value={`${totalIncome.toLocaleString()} د.ج`} 
          icon={TrendingUp} 
          color="from-emerald-500 to-teal-500" 
          delay={0.1}
        />
        <FinanceStatCard 
          label="إجمالي المصاريف" 
          value={`${totalExpense.toLocaleString()} د.ج`} 
          icon={TrendingDown} 
          color="from-rose-500 to-red-500" 
          delay={0.2}
        />
        <FinanceStatCard 
          label="الرصيد الحالي" 
          value={`${balance.toLocaleString()} د.ج`} 
          icon={DollarSign} 
          color="from-indigo-500 to-blue-500" 
          delay={0.3}
        />
      </div>

      {/* Transactions Table */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000" />
        
        <div className="relative bg-zinc-900/50 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest">التاريخ</th>
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest">النوع</th>
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest">المبلغ</th>
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest">المصدر / الوجهة</th>
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest">التصنيف</th>
                  <th className="p-6 text-zinc-400 font-black text-sm uppercase tracking-widest text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {project.finances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <div className="p-6 rounded-full bg-white/5 text-zinc-600">
                          <DollarSign size={64} strokeWidth={1} />
                        </div>
                        <p className="text-zinc-500 text-xl font-medium">لا توجد معاملات مالية مسجلة لهذا المشروع</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  project.finances.map((finance, index) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      key={finance.id} 
                      className="group/row hover:bg-white/5 transition-all duration-500"
                    >
                      <td className="p-6">
                        <div className="flex items-center gap-3 text-zinc-300 font-medium">
                          <Calendar size={16} className="text-zinc-500" />
                          {finance.date}
                        </div>
                      </td>
                      <td className="p-6">
                        <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black border transition-all duration-500 ${
                          finance.type === 'مدخول' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 group-hover/row:bg-emerald-500/20' 
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20 group-hover/row:bg-rose-500/20'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${finance.type === 'مدخول' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                          {finance.type}
                        </span>
                      </td>
                      <td className="p-6">
                        <div className={`text-xl font-black ${finance.type === 'مدخول' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {finance.type === 'مدخول' ? '+' : '-'}{finance.amount.toLocaleString()} <span className="text-xs opacity-60">د.ج</span>
                        </div>
                      </td>
                      <td className="p-6 text-white font-bold">{finance.sourceOrDestination}</td>
                      <td className="p-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-zinc-300 font-medium flex items-center gap-2">
                            <Tag size={14} className="text-indigo-400" />
                            {finance.category}
                          </span>
                          {finance.notes && (
                            <span className="text-zinc-500 text-xs flex items-center gap-2">
                              <FileText size={12} />
                              {finance.notes}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex justify-end">
                          <motion.button 
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(finance.id)}
                            className="p-3 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all duration-300"
                          >
                            <Trash2 size={20} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative bg-zinc-900 border border-white/10 rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-white/5 to-transparent">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-2xl bg-indigo-500/20 text-indigo-400">
                    <DollarSign size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white tracking-tight">إضافة معاملة مالية</h3>
                    <p className="text-zinc-400 text-sm">تسجيل حركة مالية جديدة للمشروع</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowForm(false)}
                  className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 mr-2">نوع المعاملة</label>
                    <div className="flex gap-3">
                      {['مدخول', 'مصروف'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData({...formData, type: type as any})}
                          className={`flex-1 p-4 rounded-2xl border font-black transition-all ${
                            formData.type === type
                              ? type === 'مدخول' 
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                : 'bg-rose-500/20 border-rose-500 text-rose-400'
                              : 'bg-black/40 border-white/5 text-zinc-600 hover:border-white/10'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 mr-2">المبلغ (د.ج)</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        required 
                        min="0"
                        value={formData.amount || ''} 
                        onChange={e => setFormData({...formData, amount: Number(e.target.value)})} 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white font-black text-xl focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all" 
                        placeholder="0.00"
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
                        <DollarSign size={20} />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 mr-2">التاريخ</label>
                    <div className="relative">
                      <input 
                        type="date" 
                        required 
                        value={formData.date} 
                        onChange={e => setFormData({...formData, date: e.target.value})} 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 mr-2">التصنيف</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required 
                        value={formData.category} 
                        onChange={e => setFormData({...formData, category: e.target.value})} 
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all pl-12" 
                        placeholder="مثال: نقل، إطعام..."
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                        <Tag size={20} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-400 mr-2">
                    {formData.type === 'مدخول' ? 'المصدر (الجهة المانحة)' : 'الوجهة (المستفيد)'}
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={formData.sourceOrDestination} 
                    onChange={e => setFormData({...formData, sourceOrDestination: e.target.value})} 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all" 
                    placeholder="أدخل اسم الجهة..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-zinc-400 mr-2">ملاحظات إضافية</label>
                  <textarea 
                    rows={3}
                    value={formData.notes} 
                    onChange={e => setFormData({...formData, notes: e.target.value})} 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all resize-none" 
                    placeholder="تفاصيل اختيارية عن المعاملة..."
                  />
                </div>
                
                <div className="pt-6 flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setShowForm(false)} 
                    className="flex-1 px-8 py-5 rounded-[1.5rem] bg-white/5 text-white font-black hover:bg-white/10 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 px-8 py-5 rounded-[1.5rem] bg-indigo-600 text-white font-black hover:bg-indigo-500 shadow-2xl shadow-indigo-500/40 transition-all"
                  >
                    تأكيد المعاملة
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
