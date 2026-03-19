import React, { useState, useMemo } from 'react';
import { Camp, FinancialTransaction, TransactionType } from '../types';
import { Plus, Trash2, DollarSign, ArrowUpRight, ArrowDownRight, Calendar, FileText, PieChart, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
  transactions?: FinancialTransaction[];
  setTransactions?: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
}

export const CampFinanceTab: React.FC<Props> = ({ camp, onUpdate, transactions, setTransactions }) => {
  const [newIncome, setNewIncome] = useState({ source: '', amount: 0, day: 0 });
  const [newExpense, setNewExpense] = useState({ category: '', amount: 0, description: '', day: 0 });
  const [activeView, setActiveView] = useState<'manage' | 'report'>('manage');

  // Calculate camp days
  const daysArray = useMemo(() => {
    if (!camp.startDate || !camp.endDate) return [];
    const start = new Date(camp.startDate);
    const end = new Date(camp.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Array.from({ length: diffDays || 1 }, (_, i) => i + 1);
  }, [camp.startDate, camp.endDate]);

  const handleAddIncome = () => {
    if (!newIncome.source || newIncome.amount <= 0) {
      toast.error('الرجاء إدخال المصدر والمبلغ بشكل صحيح');
      return;
    }

    const incomeItem = {
      id: `INC-${Date.now()}`,
      source: newIncome.source,
      amount: newIncome.amount,
      date: new Date().toISOString(),
      day: newIncome.day > 0 ? newIncome.day : undefined
    };

    onUpdate({
      ...camp,
      finance: {
        ...camp.finance,
        income: [...camp.finance.income, incomeItem]
      }
    });

    setNewIncome({ source: '', amount: 0, day: 0 });
    toast.success('تمت إضافة المدخول بنجاح');
  };

  const handleAddExpense = () => {
    if (!newExpense.category || newExpense.amount <= 0) {
      toast.error('الرجاء إدخال البند والمبلغ بشكل صحيح');
      return;
    }

    const expenseItem = {
      id: `EXP-${Date.now()}`,
      category: newExpense.category,
      amount: newExpense.amount,
      description: newExpense.description,
      date: new Date().toISOString(),
      day: newExpense.day > 0 ? newExpense.day : undefined
    };

    onUpdate({
      ...camp,
      finance: {
        ...camp.finance,
        expenses: [...camp.finance.expenses, expenseItem]
      }
    });

    setNewExpense({ category: '', amount: 0, description: '', day: 0 });
    toast.success('تمت إضافة المصروف بنجاح');
  };

  const handleRemoveIncome = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المدخول؟')) {
      onUpdate({
        ...camp,
        finance: {
          ...camp.finance,
          income: camp.finance.income.filter(i => i.id !== id)
        }
      });
    }
  };

  const handleRemoveExpense = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
      onUpdate({
        ...camp,
        finance: {
          ...camp.finance,
          expenses: camp.finance.expenses.filter(e => e.id !== id)
        }
      });
    }
  };

  const handleTransferToTreasury = () => {
    if (!transactions || !setTransactions) {
      toast.error('نظام المالية غير متصل');
      return;
    }

    const balance = totalIncome - totalExpenses;
    if (balance <= 0) {
      toast.error('لا يوجد رصيد متبقي للتحويل');
      return;
    }

    const newTransaction: FinancialTransaction = {
      id: `TR-${Date.now()}`,
      type: TransactionType.TreasuryIncome,
      amount: balance,
      date: new Date().toISOString(),
      destination: 'خزينة الفوج',
      reference: `فائض مخيم: ${camp.name}`,
      memberName: 'النظام',
      category: 'فائض نشاط'
    };

    setTransactions([...transactions, newTransaction]);
    
    const expenseItem = {
      id: `EXP-${Date.now()}`,
      category: 'تحويل للخزينة',
      amount: balance,
      description: 'تحويل الفائض إلى خزينة الفوج',
      date: new Date().toISOString()
    };

    onUpdate({
      ...camp,
      finance: {
        ...camp.finance,
        expenses: [...camp.finance.expenses, expenseItem]
      }
    });

    toast.success('تم تحويل الفائض إلى خزينة الفوج بنجاح');
  };

  const totalIncome = camp.finance.income.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = camp.finance.expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpenses;

  // Group data for report
  const reportData = useMemo(() => {
    const data: Record<string, { income: number; expenses: number; items: any[] }> = {
      'عام': { income: 0, expenses: 0, items: [] }
    };

    daysArray.forEach(day => {
      data[`اليوم ${day}`] = { income: 0, expenses: 0, items: [] };
    });

    camp.finance.income.forEach(item => {
      const key = item.day ? `اليوم ${item.day}` : 'عام';
      if (!data[key]) data[key] = { income: 0, expenses: 0, items: [] };
      data[key].income += item.amount;
      data[key].items.push({ ...item, type: 'income' });
    });

    camp.finance.expenses.forEach(item => {
      const key = item.day ? `اليوم ${item.day}` : 'عام';
      if (!data[key]) data[key] = { income: 0, expenses: 0, items: [] };
      data[key].expenses += item.amount;
      data[key].items.push({ ...item, type: 'expense' });
    });

    return data;
  }, [camp.finance, daysArray]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header & View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10">
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveView('manage')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
              activeView === 'manage' 
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25' 
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Activity size={18} />
            إدارة المعاملات
          </button>
          <button
            onClick={() => setActiveView('report')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
              activeView === 'report' 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25' 
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <PieChart size={18} />
            التقرير التفصيلي
          </button>
        </div>
        
        {balance > 0 && transactions && activeView === 'manage' && (
          <button 
            onClick={handleTransferToTreasury}
            className="w-full sm:w-auto bg-blue-500/10 text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-500/20 px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
          >
            <DollarSign size={18} />
            تحويل الفائض للخزينة
          </button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 rounded-[2rem] border border-emerald-500/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-emerald-500/20 transition-all"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-bold text-zinc-400 mb-2">إجمالي المداخيل</p>
              <p className="text-4xl font-black text-emerald-400">{totalIncome.toLocaleString('en-US')} <span className="text-sm font-bold text-emerald-500/50">دج</span></p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-inner">
              <ArrowUpRight size={28} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 rounded-[2rem] border border-rose-500/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-rose-500/20 transition-all"></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-bold text-zinc-400 mb-2">إجمالي المصاريف</p>
              <p className="text-4xl font-black text-rose-400">{totalExpenses.toLocaleString('en-US')} <span className="text-sm font-bold text-rose-500/50">دج</span></p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20 shadow-inner">
              <ArrowDownRight size={28} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={`glass-panel p-6 rounded-[2rem] border relative overflow-hidden group ${balance >= 0 ? 'border-blue-500/20' : 'border-amber-500/20'}`}>
          <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-10 -mt-10 transition-all ${balance >= 0 ? 'bg-blue-500/10 group-hover:bg-blue-500/20' : 'bg-amber-500/10 group-hover:bg-amber-500/20'}`}></div>
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-bold text-zinc-400 mb-2">الرصيد المتبقي</p>
              <p className={`text-4xl font-black ${balance >= 0 ? 'text-blue-400' : 'text-amber-400'}`}>{balance.toLocaleString('en-US')} <span className={`text-sm font-bold ${balance >= 0 ? 'text-blue-500/50' : 'text-amber-500/50'}`}>دج</span></p>
            </div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner ${balance >= 0 ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
              <DollarSign size={28} />
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {activeView === 'manage' ? (
          <motion.div 
            key="manage"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Income Section */}
            <div className="space-y-6">
              <div className="glass-panel p-8 rounded-[2.5rem] border border-emerald-500/10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0"></div>
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400"><ArrowUpRight size={20} /></div>
                  إضافة مدخول
                </h3>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">المصدر</label>
                    <input 
                      type="text" 
                      value={newIncome.source}
                      onChange={(e) => setNewIncome({...newIncome, source: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-black/40 transition-all"
                      placeholder="مثال: اشتراكات المشاركين، دعم ولائي..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">المبلغ (دج)</label>
                      <input 
                        type="number" 
                        min="0"
                        value={newIncome.amount || ''}
                        onChange={(e) => setNewIncome({...newIncome, amount: Number(e.target.value)})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-black/40 transition-all"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">اليوم المخصص</label>
                      <select
                        value={newIncome.day}
                        onChange={(e) => setNewIncome({...newIncome, day: Number(e.target.value)})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-black/40 transition-all appearance-none"
                      >
                        <option value={0} className="bg-zinc-900">عام (كامل المخيم)</option>
                        {daysArray.map(day => (
                          <option key={day} value={day} className="bg-zinc-900">اليوم {day}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button 
                    onClick={handleAddIncome}
                    className="w-full bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 px-6 py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 transition-all group mt-2"
                  >
                    <Plus size={20} className="group-hover:scale-125 transition-transform" />
                    إضافة المدخول
                  </button>
                </div>
              </div>

              <div className="glass-panel p-8 rounded-[2.5rem] border border-white/5">
                <h3 className="text-xl font-black text-white mb-6">سجل المداخيل</h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                  {camp.finance.income.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-white/[0.02] hover:bg-white/[0.05] p-4 rounded-2xl border border-white/5 group transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                          <ArrowUpRight size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{item.source}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-zinc-500 bg-black/30 px-2 py-0.5 rounded-md">
                              {item.day ? `اليوم ${item.day}` : 'عام'}
                            </span>
                            <span className="text-[10px] text-zinc-600">{new Date(item.date).toLocaleDateString('ar-DZ')}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-black text-emerald-400 text-lg">+{item.amount.toLocaleString()}</span>
                        <button 
                          onClick={() => handleRemoveIncome(item.id)}
                          className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-rose-600 hover:text-white transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {camp.finance.income.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-3xl">
                      <ArrowUpRight size={32} className="mx-auto text-zinc-700 mb-3" />
                      <p className="text-zinc-500 font-bold text-sm">لا توجد مداخيل مسجلة</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="space-y-6">
              <div className="glass-panel p-8 rounded-[2.5rem] border border-rose-500/10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500/0 via-rose-500/50 to-rose-500/0"></div>
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                  <div className="p-2 bg-rose-500/10 rounded-xl text-rose-400"><ArrowDownRight size={20} /></div>
                  إضافة مصروف
                </h3>
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">البند</label>
                      <input 
                        type="text" 
                        value={newExpense.category}
                        onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-rose-500/50 focus:bg-black/40 transition-all"
                        placeholder="مثال: نقل، إطعام..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">المبلغ (دج)</label>
                      <input 
                        type="number" 
                        min="0"
                        value={newExpense.amount || ''}
                        onChange={(e) => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-rose-500/50 focus:bg-black/40 transition-all"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">اليوم المخصص</label>
                      <select
                        value={newExpense.day}
                        onChange={(e) => setNewExpense({...newExpense, day: Number(e.target.value)})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-rose-500/50 focus:bg-black/40 transition-all appearance-none"
                      >
                        <option value={0} className="bg-zinc-900">عام (كامل المخيم)</option>
                        {daysArray.map(day => (
                          <option key={day} value={day} className="bg-zinc-900">اليوم {day}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">التفاصيل</label>
                      <input 
                        type="text" 
                        value={newExpense.description}
                        onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                        className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3.5 text-white text-sm focus:outline-none focus:border-rose-500/50 focus:bg-black/40 transition-all"
                        placeholder="ملاحظات إضافية..."
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleAddExpense}
                    className="w-full bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 px-6 py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 transition-all group mt-2"
                  >
                    <Plus size={20} className="group-hover:scale-125 transition-transform" />
                    إضافة المصروف
                  </button>
                </div>
              </div>

              <div className="glass-panel p-8 rounded-[2.5rem] border border-white/5">
                <h3 className="text-xl font-black text-white mb-6">سجل المصاريف</h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                  {camp.finance.expenses.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-white/[0.02] hover:bg-white/[0.05] p-4 rounded-2xl border border-white/5 group transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0">
                          <ArrowDownRight size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{item.category}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-zinc-500 bg-black/30 px-2 py-0.5 rounded-md">
                              {item.day ? `اليوم ${item.day}` : 'عام'}
                            </span>
                            <span className="text-[10px] text-zinc-500 truncate max-w-[150px]">{item.description}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-black text-rose-400 text-lg">-{item.amount.toLocaleString()}</span>
                        <button 
                          onClick={() => handleRemoveExpense(item.id)}
                          className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-rose-600 hover:text-white transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {camp.finance.expenses.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-3xl">
                      <ArrowDownRight size={32} className="mx-auto text-zinc-700 mb-3" />
                      <p className="text-zinc-500 font-bold text-sm">لا توجد مصاريف مسجلة</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="report"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="glass-panel p-8 rounded-[3rem] border border-white/5">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <FileText size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white">التقرير المالي التفصيلي</h3>
                  <p className="text-sm font-bold text-zinc-500 mt-1">تفصيل المداخيل والمصاريف حسب أيام المخيم</p>
                </div>
              </div>

              <div className="space-y-8">
                {Object.entries(reportData).map(([dayLabel, data]) => {
                  if (data.items.length === 0) return null;
                  
                  const dayBalance = data.income - data.expenses;
                  
                  return (
                    <div key={dayLabel} className="bg-black/20 rounded-[2rem] border border-white/5 overflow-hidden">
                      <div className="p-6 bg-white/[0.02] border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                            <Calendar size={20} />
                          </div>
                          <h4 className="text-lg font-black text-white">{dayLabel}</h4>
                        </div>
                        <div className="flex gap-4">
                          <div className="text-center px-4 py-2 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">المداخيل</p>
                            <p className="text-sm font-black text-emerald-400">+{data.income.toLocaleString()}</p>
                          </div>
                          <div className="text-center px-4 py-2 bg-rose-500/5 rounded-xl border border-rose-500/10">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">المصاريف</p>
                            <p className="text-sm font-black text-rose-400">-{data.expenses.toLocaleString()}</p>
                          </div>
                          <div className={`text-center px-4 py-2 rounded-xl border ${dayBalance >= 0 ? 'bg-blue-500/5 border-blue-500/10' : 'bg-amber-500/5 border-amber-500/10'}`}>
                            <p className="text-[10px] font-bold text-zinc-500 uppercase mb-1">الرصيد</p>
                            <p className={`text-sm font-black ${dayBalance >= 0 ? 'text-blue-400' : 'text-amber-400'}`}>{dayBalance.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Income List */}
                          <div>
                            <h5 className="text-xs font-black text-emerald-500/70 uppercase tracking-wider mb-4 flex items-center gap-2">
                              <ArrowUpRight size={14} /> المداخيل
                            </h5>
                            <div className="space-y-2">
                              {data.items.filter(i => i.type === 'income').map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                  <span className="text-sm font-bold text-zinc-300">{item.source}</span>
                                  <span className="text-sm font-black text-emerald-400">+{item.amount.toLocaleString()}</span>
                                </div>
                              ))}
                              {data.items.filter(i => i.type === 'income').length === 0 && (
                                <p className="text-xs text-zinc-600 font-bold p-3">لا توجد مداخيل</p>
                              )}
                            </div>
                          </div>
                          
                          {/* Expenses List */}
                          <div>
                            <h5 className="text-xs font-black text-rose-500/70 uppercase tracking-wider mb-4 flex items-center gap-2">
                              <ArrowDownRight size={14} /> المصاريف
                            </h5>
                            <div className="space-y-2">
                              {data.items.filter(i => i.type === 'expense').map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                  <div>
                                    <p className="text-sm font-bold text-zinc-300">{item.category}</p>
                                    {item.description && <p className="text-[10px] text-zinc-500 mt-0.5">{item.description}</p>}
                                  </div>
                                  <span className="text-sm font-black text-rose-400">-{item.amount.toLocaleString()}</span>
                                </div>
                              ))}
                              {data.items.filter(i => i.type === 'expense').length === 0 && (
                                <p className="text-xs text-zinc-600 font-bold p-3">لا توجد مصاريف</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {Object.values(reportData).every(d => d.items.length === 0) && (
                  <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[2rem]">
                    <FileText size={48} className="mx-auto text-zinc-700 mb-4" />
                    <p className="text-zinc-400 font-bold text-lg">لا توجد بيانات مالية لعرضها في التقرير</p>
                    <p className="text-zinc-600 text-sm mt-2">قم بإضافة مداخيل أو مصاريف لرؤية التقرير التفصيلي</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
