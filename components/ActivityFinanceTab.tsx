import React, { useState, useMemo } from 'react';
import { Activity, FinancialTransaction, TransactionType, Role } from '../types';
import { Plus, Trash2, ArrowDownCircle, ArrowUpCircle, Send, Printer, ChevronDown, ChevronUp, Coins, Landmark, Receipt } from 'lucide-react';
import { CustomSelect } from './CustomSelect';
import toast from 'react-hot-toast';

interface Props {
  activity: Activity;
  onUpdate: (activity: Activity) => void;
  transactions?: FinancialTransaction[];
  setTransactions?: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
}

export const ActivityFinanceTab: React.FC<Props> = ({ activity, onUpdate, transactions, setTransactions }) => {
  const [newTransaction, setNewTransaction] = useState({ 
    description: '', 
    amount: 0, 
    type: 'expense' as 'income' | 'expense',
    source: 'أخرى',
    category: 'عام',
    quantity: 1,
    unitPrice: 0
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [transferAmount, setTransferAmount] = useState<number>(0);
  const [showTransferModal, setShowTransferModal] = useState(false);

  const paidParticipants = activity.participants.filter(p => p.paymentStatus === 'مدفوع');
  const fee = activity.participationFee || 0;
  const scoutsIncome = paidParticipants.filter(p => p.role !== Role.Leader).length * fee;
  // Assuming leaders might have the same fee or we just calculate based on participationFee
  const leadersIncome = paidParticipants.filter(p => p.role === Role.Leader).length * fee;
  const totalSubscriptionsIncome = scoutsIncome + leadersIncome;

  const automaticIncomeTransaction = {
    id: 'AUTO-SUBS',
    source: 'اشتراكات المشاركين تلقائية',
    amount: totalSubscriptionsIncome,
    date: activity.createdAt,
    type: 'income' as const,
    isAuto: true
  };

  const allTransactions = [
    ...(totalSubscriptionsIncome > 0 ? [automaticIncomeTransaction] : []),
    ...activity.finance.income.map(t => ({ ...t, type: 'income' as const, isAuto: false })),
    ...activity.finance.expenses.map(t => ({ ...t, type: 'expense' as const, isAuto: false }))
  ];

  const filteredTransactions = allTransactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (dateRange.start && new Date(t.date) < new Date(dateRange.start)) return false;
    if (dateRange.end && new Date(t.date) > new Date(dateRange.end)) return false;
    return true;
  }).sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const handleAddTransaction = () => {
    const finalAmount = showAdvanced ? (newTransaction.quantity * newTransaction.unitPrice) : newTransaction.amount;
    
    if (!newTransaction.description || finalAmount <= 0) {
      toast.error('الرجاء إدخال البيان والمبلغ بشكل صحيح');
      return;
    }

    if (newTransaction.type === 'income') {
      if (newTransaction.source === 'خزينة الفوج') {
        if (!transactions || !setTransactions) {
          toast.error('نظام المالية غير متصل، لا يمكن التحويل من الخزينة');
          return;
        }
        
        const treasuryBalance = transactions.reduce((acc, curr) => {
          if (curr.type === TransactionType.TreasuryIncome) return acc + curr.amount;
          if (curr.type === TransactionType.TreasuryExpense) return acc - curr.amount;
          return acc;
        }, 0);

        if (finalAmount > treasuryBalance) {
          toast.error('رصيد خزينة الفوج غير كافٍ لهذا التحويل');
          return;
        }

        // Add expense to main treasury
        const treasuryExpense: FinancialTransaction = {
          id: `TRN-OUT-${Date.now()}`,
          memberName: `تمويل نشاط: ${activity.name}`,
          type: TransactionType.TreasuryExpense,
          amount: finalAmount,
          date: new Date().toISOString(),
          destination: 'نشاط',
          reference: `تمويل نشاط: ${activity.name}`,
          category: 'تمويل أنشطة',
        };
        setTransactions([...transactions, treasuryExpense]);
      }

      const transaction = {
        id: `TRN-${Date.now()}`,
        source: newTransaction.source === 'أخرى' ? newTransaction.description : newTransaction.source,
        amount: finalAmount,
        date: new Date().toISOString(),
        details: showAdvanced ? `الكمية: ${newTransaction.quantity} | سعر الوحدة: ${newTransaction.unitPrice}` : undefined
      };
      onUpdate({
        ...activity,
        finance: {
          ...activity.finance,
          income: [...activity.finance.income, transaction]
        }
      });
      toast.success('تمت إضافة المدخول بنجاح');
    } else {
      const transaction = {
        id: `TRN-${Date.now()}`,
        description: newTransaction.description,
        category: newTransaction.category,
        amount: finalAmount,
        date: new Date().toISOString(),
        details: showAdvanced ? `الكمية: ${newTransaction.quantity} | سعر الوحدة: ${newTransaction.unitPrice}` : undefined
      };
      onUpdate({
        ...activity,
        finance: {
          ...activity.finance,
          expenses: [...activity.finance.expenses, transaction]
        }
      });
      toast.success('تمت إضافة المصروف بنجاح');
    }

    setNewTransaction({ description: '', amount: 0, type: 'expense', source: 'أخرى', category: 'عام', quantity: 1, unitPrice: 0 });
    setShowAdvanced(false);
  };

  const handleRemoveTransaction = (id: string, type: 'income' | 'expense') => {
    if (window.confirm('هل أنت متأكد من حذف هذه المعاملة؟')) {
      if (type === 'income') {
        onUpdate({
          ...activity,
          finance: {
            ...activity.finance,
            income: activity.finance.income.filter(t => t.id !== id)
          }
        });
      } else {
        onUpdate({
          ...activity,
          finance: {
            ...activity.finance,
            expenses: activity.finance.expenses.filter(t => t.id !== id)
          }
        });
      }
      toast.success('تم حذف المعاملة بنجاح');
    }
  };

  const totalIncome = activity.finance.income.reduce((s, i) => s + i.amount, 0) + totalSubscriptionsIncome;
  const totalExpenses = activity.finance.expenses.reduce((s, e) => s + e.amount, 0);
  const balance = totalIncome - totalExpenses;

  const stats = useMemo(() => {
    const incomeCount = activity.finance.income.length + (totalSubscriptionsIncome > 0 ? 1 : 0);
    const expenseCount = activity.finance.expenses.length;
    const largestExpense = activity.finance.expenses.reduce((max, e) => e.amount > max ? e.amount : max, 0);
    return { incomeCount, expenseCount, largestExpense };
  }, [activity.finance, totalSubscriptionsIncome]);

  const handleTransferToTreasury = () => {
    if (!transactions || !setTransactions) {
      toast.error('نظام المالية غير متصل');
      return;
    }

    if (transferAmount <= 0) {
      toast.error('الرجاء إدخال مبلغ صحيح للتحويل');
      return;
    }

    if (transferAmount > balance) {
      toast.error('المبلغ المطلوب تحويله أكبر من الرصيد المتاح');
      return;
    }

    if (window.confirm(`هل أنت متأكد من تحويل ${transferAmount} دج إلى خزينة الفوج؟`)) {
      // Add expense to activity
      const activityExpense = {
        id: `TRN-ACT-OUT-${Date.now()}`,
        description: `تحويل فائض إلى خزينة الفوج`,
        category: 'تحويل',
        amount: transferAmount,
        date: new Date().toISOString()
      };

      onUpdate({
        ...activity,
        finance: {
          ...activity.finance,
          expenses: [...activity.finance.expenses, activityExpense]
        }
      });

      // Add income to main treasury
      const treasuryIncome: FinancialTransaction = {
        id: `TRN-IN-${Date.now()}`,
        memberName: 'خزينة الفوج',
        type: TransactionType.TreasuryIncome,
        amount: transferAmount,
        date: new Date().toISOString(),
        destination: 'خزينة الفوج',
        reference: `فائض من نشاط: ${activity.name}`,
        category: 'أنشطة',
      };

      setTransactions([...transactions, treasuryIncome]);
      
      toast.success(`تم تحويل ${transferAmount} دج إلى خزينة الفوج بنجاح`);
      setShowTransferModal(false);
      setTransferAmount(0);
    }
  };

  const handlePrintReport = () => {
    toast.success('جاري تجهيز التقرير المالي للطباعة...');
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-xl font-bold text-white">المالية</h2>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowTransferModal(true)}
            disabled={balance <= 0}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors ${
              balance > 0 
                ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/20' 
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <Send size={16} />
            تحويل الفائض
          </button>
          <button 
            onClick={handlePrintReport}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
          >
            <Printer size={16} />
            طباعة التقرير
          </button>
        </div>
      </div>

      {/* Print Header (Hidden on screen) */}
      <div className="hidden print:block text-center mb-8 text-black">
        <h1 className="text-2xl font-bold mb-2">التقرير المالي للنشاط</h1>
        <h2 className="text-xl">{activity.name}</h2>
        <p className="text-sm mt-2">تاريخ التقرير: {new Date().toLocaleDateString('ar-DZ')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 print:border-black/20 print:shadow-none print:bg-transparent">
          <p className="text-xs text-emerald-400 print:text-black mb-1 flex items-center gap-1"><ArrowUpCircle size={14} /> المداخيل</p>
          <p className="text-2xl font-black text-white print:text-black">{totalIncome} دج</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-red-500/20 print:border-black/20 print:shadow-none print:bg-transparent">
          <p className="text-xs text-red-400 print:text-black mb-1 flex items-center gap-1"><ArrowDownCircle size={14} /> المصاريف</p>
          <p className="text-2xl font-black text-white print:text-black">{totalExpenses} دج</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-blue-500/20 print:border-black/20 print:shadow-none print:bg-transparent">
          <p className="text-xs text-blue-400 print:text-black mb-1">الرصيد</p>
          <p className="text-2xl font-black text-white print:text-black">{balance} دج</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl print:hidden">
        <div 
          className="flex justify-between items-center cursor-pointer"
          onClick={() => setIsAddFormOpen(!isAddFormOpen)}
        >
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Plus size={20} className="text-violet-400" />
            إضافة معاملة مالية
          </h3>
          <button className="text-zinc-400 hover:text-white transition-colors">
            {isAddFormOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
        
        {isAddFormOpen && (
          <div className="mt-6 flex flex-col gap-4 animate-fade-in border-t border-white/10 pt-6">
            <div className="flex justify-end mb-2">
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors bg-violet-500/10 px-3 py-1.5 rounded-lg"
              >
                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showAdvanced ? 'إخفاء التفاصيل' : 'تفاصيل إضافية (الكمية والسعر)'}
              </button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="w-full md:w-32">
              <CustomSelect 
                label="النوع"
                value={newTransaction.type === 'income' ? 'مدخول' : 'مصروف'}
                onChange={(val) => setNewTransaction({...newTransaction, type: val === 'مدخول' ? 'income' : 'expense'})}
                options={['مصروف', 'مدخول']}
              />
            </div>
            
            {newTransaction.type === 'income' ? (
              <div className="w-full md:w-48">
                <CustomSelect 
                  label="المصدر"
                  value={newTransaction.source}
                  onChange={(val) => setNewTransaction({...newTransaction, source: val})}
                  options={['أخرى', 'خزينة الفوج', 'إعانة البلدية', 'إعانة الولاية', 'إعانة الدولة', 'مساعدات']}
                />
              </div>
            ) : (
              <div className="w-full md:w-48">
                <CustomSelect 
                  label="التصنيف"
                  value={newTransaction.category}
                  onChange={(val) => setNewTransaction({...newTransaction, category: val})}
                  options={['عام', 'تغذية', 'نقل', 'تجهيزات', 'مكافآت', 'أخرى']}
                />
              </div>
            )}

            <div className="flex-1 space-y-2">
              <label className="text-xs text-zinc-400">البيان</label>
              <input 
                type="text" 
                value={newTransaction.description}
                onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: شراء مواد غذائية"
              />
            </div>
            
            {!showAdvanced && (
              <div className="w-full md:w-32 space-y-2">
                <label className="text-xs text-zinc-400">المبلغ الإجمالي (دج)</label>
                <input 
                  type="number" 
                  value={newTransaction.amount || ''}
                  onChange={(e) => setNewTransaction({...newTransaction, amount: Number(e.target.value)})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                />
              </div>
            )}

            <button 
              onClick={handleAddTransaction}
              className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
            >
              <Plus size={18} />
              إضافة
            </button>
          </div>

          {showAdvanced && (
            <div className="flex flex-col md:flex-row gap-4 items-end p-4 bg-black/20 rounded-xl border border-white/5 animate-fade-in">
              <div className="w-full md:w-1/3 space-y-2">
                <label className="text-xs text-zinc-400">الكمية / العدد</label>
                <input 
                  type="number" 
                  min="1"
                  value={newTransaction.quantity || ''}
                  onChange={(e) => setNewTransaction({...newTransaction, quantity: Number(e.target.value)})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div className="w-full md:w-1/3 space-y-2">
                <label className="text-xs text-zinc-400">سعر الوحدة (دج)</label>
                <input 
                  type="number" 
                  min="0"
                  value={newTransaction.unitPrice || ''}
                  onChange={(e) => setNewTransaction({...newTransaction, unitPrice: Number(e.target.value)})}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                />
              </div>
              <div className="w-full md:w-1/3 space-y-2">
                <label className="text-xs text-zinc-400">المبلغ الإجمالي المحسوب (دج)</label>
                <div className="w-full bg-violet-500/10 border border-violet-500/20 rounded-xl px-4 py-2 text-violet-300 text-sm font-bold flex items-center h-[38px]">
                  {(newTransaction.quantity * newTransaction.unitPrice).toLocaleString()} دج
                </div>
              </div>
            </div>
          )}
        </div>
        )}
      </div>

      <div className="glass-panel p-6 rounded-2xl print:shadow-none print:border-none print:bg-transparent">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 print:hidden">
          <h3 className="text-lg font-bold text-white">سجل المعاملات</h3>
          
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="w-32">
              <CustomSelect 
                value={filterType === 'all' ? 'الكل' : filterType === 'income' ? 'المداخيل' : 'المصاريف'}
                onChange={(val) => setFilterType(val === 'الكل' ? 'all' : val === 'المداخيل' ? 'income' : 'expense')}
                options={['الكل', 'المداخيل', 'المصاريف']}
                variant="minimal"
              />
            </div>

            <div className="w-32">
              <CustomSelect 
                value={sortOrder === 'newest' ? 'الأحدث أولاً' : 'الأقدم أولاً'}
                onChange={(val) => setSortOrder(val === 'الأحدث أولاً' ? 'newest' : 'oldest')}
                options={['الأحدث أولاً', 'الأقدم أولاً']}
                variant="minimal"
              />
            </div>

            <div className="flex items-center gap-2 bg-black/20 border border-white/10 rounded-xl px-3 py-1.5">
              <input 
                type="date" 
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                className="bg-transparent text-sm text-white focus:outline-none w-24"
              />
              <span className="text-zinc-500">-</span>
              <input 
                type="date" 
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                className="bg-transparent text-sm text-white focus:outline-none w-24"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {/* Print Table Header */}
          <div className="hidden print:grid grid-cols-4 gap-4 pb-2 border-b border-black/20 text-sm font-bold text-black mb-4">
            <div>النوع</div>
            <div>البيان</div>
            <div>التاريخ</div>
            <div>المبلغ</div>
          </div>

          {filteredTransactions.map(t => (
            <div key={t.id} className={`flex items-center justify-between p-4 bg-black/20 print:bg-transparent print:p-2 print:border-b print:border-black/10 rounded-xl border border-white/5 transition-colors ${t.isAuto ? 'opacity-80 border-dashed' : 'hover:border-white/10'}`}>
              <div className="flex items-center gap-4 print:hidden">
                <div className={`p-2 rounded-lg ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {t.type === 'income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium">{t.type === 'income' ? (t as any).source : (t as any).description}</p>
                    {t.isAuto && <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">تلقائي</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500">
                    <span>{new Date(t.date).toLocaleDateString('ar-DZ')}</span>
                  </div>
                </div>
              </div>
              
              {/* Print Layout */}
              <div className="hidden print:grid grid-cols-4 gap-4 w-full items-center text-black text-sm">
                <div>{t.type === 'income' ? 'مدخول' : 'مصروف'}</div>
                <div>{t.type === 'income' ? (t as any).source : (t as any).description}</div>
                <div>{new Date(t.date).toLocaleDateString('ar-DZ')}</div>
                <div className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {t.type === 'income' ? '+' : '-'}{t.amount} دج
                </div>
              </div>

              <div className="flex items-center gap-4 print:hidden">
                <span className={`font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{t.amount} دج
                </span>
                {!t.isAuto && (
                  <button onClick={() => handleRemoveTransaction(t.id, t.type)} className="text-zinc-500 hover:text-red-400 transition-colors p-2">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-zinc-500 print:text-black">لا توجد معاملات تطابق معايير البحث</p>
            </div>
          )}
        </div>

        {/* Statistics Section */}
        <div className="mt-8 print:hidden">
          <div className="bg-gradient-to-r from-violet-900/40 to-blue-900/40 border border-white/10 p-4 rounded-2xl flex flex-row items-center justify-between gap-4 shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
            
            <div className="flex items-center gap-3 relative z-10 flex-1">
              <div className="p-2 sm:p-3 bg-violet-500/20 text-violet-300 rounded-xl shadow-inner shrink-0">
                <Coins size={20} className="sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-violet-200/70 font-medium tracking-wide uppercase">عدد المعاملات</p>
                <p className="text-lg sm:text-2xl font-black text-white drop-shadow-md">{stats.incomeCount + stats.expenseCount} <span className="text-[10px] sm:text-sm font-normal text-violet-200/50">معاملة</span></p>
              </div>
            </div>

            <div className="w-px h-10 sm:h-12 bg-white/10 relative z-10 shrink-0"></div>

            <div className="flex items-center gap-3 relative z-10 flex-1 justify-end">
              <div className="text-right">
                <p className="text-[10px] sm:text-xs text-blue-200/70 font-medium tracking-wide uppercase">أكبر مصروف</p>
                <p className="text-lg sm:text-2xl font-black text-white drop-shadow-md">{stats.largestExpense.toLocaleString()} <span className="text-[10px] sm:text-sm font-normal text-blue-200/50">دج</span></p>
              </div>
              <div className="p-2 sm:p-3 bg-blue-500/20 text-blue-300 rounded-xl shadow-inner shrink-0">
                <Landmark size={20} className="sm:w-6 sm:h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Details Section */}
        {filteredTransactions.some(t => (t as any).details) && (
          <div className="mt-8 pt-8 border-t border-white/10 print:hidden">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Receipt size={20} className="text-violet-400" />
              تفاصيل المعاملات
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTransactions.filter(t => (t as any).details).map(t => (
                <div key={`detail-${t.id}`} className="bg-black/20 border border-white/5 p-4 rounded-xl hover:border-white/10 transition-colors relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-1 h-full bg-violet-500/50 group-hover:bg-violet-400 transition-colors"></div>
                  <div className="flex justify-between items-start mb-3">
                    <p className="text-white font-bold text-sm truncate pr-2">{t.type === 'income' ? (t as any).source : (t as any).description}</p>
                    <span className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                      {t.type === 'income' ? 'مدخول' : 'مصروف'}
                    </span>
                  </div>
                  <div className="space-y-3 pr-2">
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                      <p className="text-xs text-zinc-300 font-mono leading-relaxed">
                        {(t as any).details.split('|').map((part: string, i: number) => (
                          <span key={i} className="block mb-1 last:mb-0">{part.trim()}</span>
                        ))}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-xs text-zinc-500">الإجمالي</span>
                      <span className="text-sm font-black text-white">{t.amount.toLocaleString()} دج</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Send className="text-violet-400" />
              تحويل الفائض لخزينة الفوج
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-sm text-zinc-400 mb-1">الرصيد المتاح للتحويل</p>
                <p className="text-2xl font-black text-emerald-400">{balance} دج</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-300">المبلغ المراد تحويله (دج)</label>
                <input 
                  type="number" 
                  value={transferAmount || ''}
                  onChange={(e) => setTransferAmount(Number(e.target.value) || 0)}
                  max={balance || 0}
                  min={0}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none text-lg font-bold"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowTransferModal(false)}
                className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={handleTransferToTreasury}
                className="flex-1 px-4 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-violet-500/20"
              >
                تأكيد التحويل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
