
import React, { useMemo, useState } from 'react';
import { FinancialTransaction, TransactionType, AppSettings } from '../types';
import { 
  Landmark, BarChart3, Plus, Search, 
  ArrowDownCircle, Calculator, 
  Printer, CheckCircle, X,
  History, Coins, Landmark as BankIcon, TrendingUp,
  FileText, Download, ShieldCheck, HelpCircle, ArrowLeftRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CustomSelect } from './CustomSelect';

interface FinanceManagementProps {
  transactions: FinancialTransaction[];
  settings: AppSettings;
  onAddTransaction: (t: FinancialTransaction) => void;
}

type FinanceTab = 'summary' | 'treasury' | 'bank' | 'transfers' | 'reports';

const BANK_SOURCES = ['بلدية', 'ولاية', 'مديرية الشباب والرياضة', 'تأمينات', 'مصالح وهيئات أخرى'];
const TREASURY_CATEGORIES_IN = ['اشتراكات', 'مداخيل أنشطة', 'تبرعات نقدية', 'أخرى'];
const TREASURY_CATEGORIES_OUT = ['أدوات ومكتبيات', 'تغذية ومخيمات', 'صيانة مقر', 'تجهيزات', 'تنقلات', 'تحويل تأمينات للقيادة/المحافظة', 'أخرى'];

export const FinanceManagement: React.FC<FinanceManagementProps> = ({ transactions, settings, onAddTransaction }) => {
  const [activeTab, setActiveTab] = useState<FinanceTab>('summary');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>(TransactionType.TreasuryIncome);

  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    source: '',
    notes: '',
    proofNumber: '',
    date: new Date().toISOString().split('T')[0],
    responsible: 'أمين المال',
    transferSource: 'treasury',
    transferDest: 'bank'
  });

  const stats = useMemo(() => {
    const treasury = transactions.filter(t => t.type === TransactionType.TreasuryIncome || t.type === TransactionType.TreasuryExpense);
    const bank = transactions.filter(t => t.type === TransactionType.BankDeposit || t.type === TransactionType.BankWithdrawal);

    const treasuryIn = treasury.filter(t => t.type === TransactionType.TreasuryIncome).reduce((acc, curr) => acc + curr.amount, 0);
    const treasuryOut = treasury.filter(t => t.type === TransactionType.TreasuryExpense).reduce((acc, curr) => acc + curr.amount, 0);
    
    const bankIn = bank.filter(t => t.type === TransactionType.BankDeposit).reduce((acc, curr) => acc + curr.amount, 0);
    const bankOut = bank.filter(t => t.type === TransactionType.BankWithdrawal).reduce((acc, curr) => acc + curr.amount, 0);

    return {
      treasuryBalance: treasuryIn - treasuryOut,
      treasuryIn,
      treasuryOut,
      bankBalance: bankIn - bankOut,
      bankIn,
      bankOut,
      totalAssets: (treasuryIn - treasuryOut) + (bankIn - bankOut)
    };
  }, [transactions]);

  const chartData = useMemo(() => {
    const days = 7;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayTotal = transactions
        .filter(t => t.date === dateStr)
        .reduce((acc, curr) => {
          if ([TransactionType.TreasuryIncome, TransactionType.BankDeposit].includes(curr.type)) return acc + curr.amount;
          return acc - curr.amount;
        }, 0);
      data.push({ name: dateStr, balance: dayTotal });
    }
    return data;
  }, [transactions]);

  const handleAdd = () => {
    if (!formData.amount || !formData.date) {
      alert("يرجى ملء الحقول الأساسية");
      return;
    }

    const amountNum = parseFloat(formData.amount);

    if (modalType === 'تحويل مالي' as any) {
        if (formData.transferSource === formData.transferDest) {
            alert("خطأ: لا يمكن التحويل لنفس الحساب");
            return;
        }

        if (formData.transferSource === 'treasury' && amountNum > stats.treasuryBalance) {
            alert("فشل العملية: رصيد الخزينة غير كافٍ");
            return;
        }
        if (formData.transferSource === 'bank' && amountNum > stats.bankBalance) {
            alert("فشل العملية: الرصيد البنكي غير كافٍ");
            return;
        }

        // Create two transactions for the transfer
        const ref = `TRF-${Date.now().toString().slice(-6)}`;
        
        // 1. Withdrawal from source
        const withdrawal: FinancialTransaction = {
            id: `FIN-W-${Date.now()}`,
            memberName: 'تحويل داخلي',
            type: formData.transferSource === 'treasury' ? TransactionType.TreasuryExpense : TransactionType.BankWithdrawal,
            amount: amountNum,
            date: formData.date,
            destination: formData.transferSource === 'treasury' ? 'الخزينة النقدية' : 'الحساب البنكي',
            reference: ref,
            category: 'تحويل',
            notes: `تحويل إلى ${formData.transferDest === 'bank' ? 'البنك' : 'الخزينة'}: ${formData.notes || ''}`,
            responsible: formData.responsible
        };

        // 2. Deposit to destination
        const deposit: FinancialTransaction = {
            id: `FIN-D-${Date.now() + 1}`,
            memberName: 'تحويل داخلي',
            type: formData.transferDest === 'bank' ? TransactionType.BankDeposit : TransactionType.TreasuryIncome,
            amount: amountNum,
            date: formData.date,
            destination: formData.transferDest === 'bank' ? 'الحساب البنكي' : 'الخزينة النقدية',
            reference: ref,
            category: 'تحويل',
            notes: `تحويل من ${formData.transferSource === 'treasury' ? 'الخزينة' : 'البنك'}: ${formData.notes || ''}`,
            responsible: formData.responsible
        };

        onAddTransaction(withdrawal);
        onAddTransaction(deposit);
        setIsModalOpen(false);
        return;
    }

    if (!formData.source && !formData.category) {
      alert("يرجى ملء الحقول الأساسية");
      return;
    }

    if ((modalType === TransactionType.BankWithdrawal || modalType === TransactionType.BankDeposit) && !formData.proofNumber) {
        alert("وثيقة الإثبات إلزامية للعمليات البنكية وفق النظام المحاسبي");
        return;
    }

    if (modalType === TransactionType.TreasuryExpense && amountNum > stats.treasuryBalance) {
        alert("فشل العملية: رصيد الخزينة غير كافٍ");
        return;
    }
    if (modalType === TransactionType.BankWithdrawal && amountNum > stats.bankBalance) {
        alert("فشل العملية: الرصيد البنكي غير كافٍ");
        return;
    }

    const newTransaction: FinancialTransaction = {
      id: `FIN-${Date.now()}`,
      memberName: modalType.includes('Bank') ? (formData.source || 'جهة رسمية') : (formData.category || 'خزينة الفوج'),
      type: modalType,
      amount: amountNum,
      date: formData.date,
      destination: modalType.includes('Bank') ? 'الحساب البنكي' : 'الخزينة النقدية',
      reference: `FIN-${modalType.substring(0,2).toUpperCase()}-${Date.now().toString().slice(-6)}`,
      category: formData.category || formData.source,
      notes: formData.notes,
      proofNumber: formData.proofNumber,
      responsible: formData.responsible
    };

    onAddTransaction(newTransaction);
    setIsModalOpen(false);
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.category?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.reference.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (activeTab === 'treasury') return matchesSearch && (t.type === TransactionType.TreasuryIncome || t.type === TransactionType.TreasuryExpense);
      if (activeTab === 'bank') return matchesSearch && (t.type === TransactionType.BankDeposit || t.type === TransactionType.BankWithdrawal);
      return matchesSearch;
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, activeTab, searchTerm]);

  return (
    <div className="flex flex-col min-h-full flex-1 gap-8 animate-fade-in pb-10 font-sans" dir="rtl">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
          <div className="text-right">
              <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 bg-violet-500/10 text-violet-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-violet-500/20">
                      النظام المالي المركزي
                  </span>
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">
                      متصل ومؤمن
                  </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter flex items-center gap-5 whitespace-nowrap">
                  <div className="p-4 bg-gradient-to-br from-violet-600 to-violet-900 rounded-[2rem] text-white shadow-2xl shadow-violet-600/20">
                    <BankIcon size={40} />
                  </div>
                  الإدارة المالية السيادية
                  <button 
                    onClick={() => setShowHelp(true)}
                    className="p-3 bg-zinc-800/50 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-2xl transition-all mr-4 active:scale-90"
                    title="تعليمات ومساعدة"
                  >
                    <HelpCircle size={28} />
                  </button>
              </h1>
              <p className="text-zinc-500 mt-4 text-lg font-medium max-w-xl leading-relaxed">
                  نظام الرقابة المالية المتكامل لإدارة الخزينة النقدية والحسابات البنكية بدقة محاسبية عالية.
              </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
          </div>
      </div>

      {transactions.some(t => t.category === 'تأمينات' || t.category === 'اشتراكات') && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-start gap-4 shadow-lg shadow-emerald-500/5">
          <ShieldCheck className="text-emerald-400 shrink-0 mt-0.5" size={24} />
          <div>
            <h4 className="text-emerald-400 font-black text-sm mb-1">إشعار: تم استلام تحويلات</h4>
            <p className="text-emerald-400/80 text-xs font-medium leading-relaxed">
              تم استلام مبالغ مالية من قسم التأمينات والاشتراكات. تم تسجيل مبالغ التأمينات كـ <span className="font-black text-emerald-400">إيداع بنكي</span> ومبالغ الاشتراكات كـ <span className="font-black text-emerald-400">مداخيل خزينة</span>. يرجى مراجعة السجلات للتأكد.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard title="رصيد الخزينة" value={stats.treasuryBalance} icon={Coins} color="violet" currency={settings.financial.currency} desc="السيولة النقدية الحالية" />
          <StatCard title="الرصيد البنكي" value={stats.bankBalance} icon={Landmark} color="fuchsia" currency={settings.financial.currency} desc="الرصيد المتوفر في البنك" />
          <StatCard title="إجمالي المداخل" value={stats.treasuryIn + stats.bankIn} icon={TrendingUp} color="amber" currency={settings.financial.currency} desc="مجموع التدفقات الواردة" />
          <StatCard title="إجمالي الممتلكات" value={stats.totalAssets} icon={Calculator} color="purple" currency={settings.financial.currency} desc="صافي القيمة المالية للفوج" />
      </div>

      <div className="glass-panel rounded-[3rem] flex flex-col flex-1 shadow-2xl overflow-hidden bg-zinc-900/40 backdrop-blur-3xl">
          
          <div className="p-8 bg-black/30 flex flex-col lg:flex-row justify-between items-center gap-6">
              <div className="flex bg-black/40 p-1.5 rounded-[2.2rem] w-full lg:w-auto overflow-x-auto scrollbar-hide gap-1.5 border border-white/10 backdrop-blur-3xl shadow-2xl relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/5 to-transparent rounded-[2.2rem] pointer-events-none" />
                  <TabTrigger 
                    label="الملخص المالي" 
                    active={activeTab === 'summary'} 
                    onClick={() => setActiveTab('summary')} 
                    icon={BarChart3}
                  />
                  <TabTrigger 
                    label="خزينة الفوج" 
                    active={activeTab === 'treasury'} 
                    onClick={() => setActiveTab('treasury')} 
                    icon={Coins}
                  />
                  <TabTrigger 
                    label="البنك" 
                    active={activeTab === 'bank'} 
                    onClick={() => setActiveTab('bank')} 
                    icon={Landmark}
                  />
                  <TabTrigger 
                    label="التحويلات" 
                    active={activeTab === 'transfers'} 
                    onClick={() => setActiveTab('transfers')} 
                    icon={ArrowLeftRight}
                  />
                  <TabTrigger 
                    label="التقارير" 
                    active={activeTab === 'reports'} 
                    onClick={() => setActiveTab('reports')} 
                    icon={FileText}
                  />
              </div>
              <div className="flex gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-64 group">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder="بحث في العمليات..." 
                        value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-black/40 rounded-xl py-3.5 pr-12 text-sm text-white focus:ring-2 focus:ring-violet-500/50 outline-none"
                    />
                </div>
                {activeTab === 'treasury' && (
                  <div className="flex gap-2">
                    <button onClick={() => { setModalType(TransactionType.TreasuryIncome); setIsModalOpen(true); }} className="p-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition shadow-lg"><Plus size={20}/></button>
                    <button onClick={() => { setModalType(TransactionType.TreasuryExpense); setIsModalOpen(true); }} className="p-4 bg-red-600 hover:bg-red-500 text-white rounded-xl transition shadow-lg"><ArrowDownCircle size={20}/></button>
                  </div>
                )}
                {activeTab === 'bank' && (
                  <div className="flex gap-2">
                    <button onClick={() => { setModalType(TransactionType.BankDeposit); setIsModalOpen(true); }} className="p-4 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl transition shadow-lg"><Plus size={20}/></button>
                    <button onClick={() => { setModalType(TransactionType.BankWithdrawal); setIsModalOpen(true); }} className="p-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition shadow-lg"><ArrowDownCircle size={20}/></button>
                  </div>
                )}
                {activeTab === 'transfers' && (
                  <button onClick={() => { setModalType('تحويل مالي' as any); setIsModalOpen(true); }} className="px-6 py-3.5 bg-violet-600 hover:bg-violet-500 text-white rounded-2xl transition shadow-lg flex items-center gap-2 font-black text-xs active:scale-95">
                    <ArrowLeftRight size={18}/> إجراء تحويل
                  </button>
                )}
              </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 scrollbar-thin">
              
              {activeTab === 'summary' && (
                  <div className="space-y-10 animate-fade-in">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border border-white/5 shadow-2xl">
                              <div className="flex justify-between items-center mb-10">
                                  <div>
                                      <h3 className="text-2xl font-black text-white">تحليل التدفقات المالية</h3>
                                      <p className="text-sm text-zinc-500 mt-2 font-medium">مراقبة حركة السيولة خلال الـ 7 أيام الماضية</p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                      <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">مباشر</span>
                                      </div>
                                  </div>
                              </div>
                              <div className="h-[350px] w-full">
                                  <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={chartData}>
                                          <defs>
                                              <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                              </linearGradient>
                                          </defs>
                                          <XAxis 
                                              dataKey="name" 
                                              stroke="#52525b" 
                                              fontSize={10} 
                                              tickLine={false} 
                                              axisLine={false}
                                              tickFormatter={(str) => str.split('-').slice(1).join('/')}
                                          />
                                          <Tooltip 
                                              contentStyle={{ 
                                                  backgroundColor: '#18181b', 
                                                  border: '1px solid rgba(255,255,255,0.1)',
                                                  borderRadius: '1.5rem',
                                                  padding: '1.5rem',
                                                  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
                                              }}
                                              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                          />
                                          <Area 
                                              type="monotone" 
                                              dataKey="balance" 
                                              stroke="#8b5cf6" 
                                              strokeWidth={4}
                                              fillOpacity={1} 
                                              fill="url(#colorBalance)" 
                                          />
                                      </AreaChart>
                                  </ResponsiveContainer>
                              </div>
                          </div>
                          <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border border-white/5 shadow-2xl">
                              <h3 className="text-2xl font-black text-white mb-8">توزيع الموارد المالية</h3>
                              <div className="h-[300px] w-full flex items-center justify-center">
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                          <Pie
                                            data={[
                                                { name: 'خزينة الفوج', value: stats.treasuryBalance },
                                                { name: 'رصيد البنك', value: stats.bankBalance }
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={110}
                                            paddingAngle={10}
                                            dataKey="value"
                                          >
                                              <Cell fill="#8b5cf6" stroke="none" />
                                              <Cell fill="#d946ef" stroke="none" />
                                          </Pie>
                                          <Tooltip 
                                              contentStyle={{ 
                                                  backgroundColor: '#18181b', 
                                                  border: '1px solid rgba(255,255,255,0.1)',
                                                  borderRadius: '1rem'
                                              }}
                                          />
                                      </PieChart>
                                  </ResponsiveContainer>
                              </div>
                              <div className="space-y-6 mt-8">
                                  <div className="flex justify-between items-center p-5 rounded-2xl bg-white/5 border border-white/5">
                                      <div className="flex items-center gap-4">
                                          <div className="w-4 h-4 rounded-full bg-violet-500 shadow-lg shadow-violet-500/50"></div>
                                          <span className="text-sm font-bold text-zinc-300">الخزينة النقدية</span>
                                      </div>
                                      <span className="text-sm font-black text-white">{stats.treasuryBalance.toLocaleString()} {settings.financial.currency}</span>
                                  </div>
                                  <div className="flex justify-between items-center p-5 rounded-2xl bg-white/5 border border-white/5">
                                      <div className="flex items-center gap-4">
                                          <div className="w-4 h-4 rounded-full bg-fuchsia-500 shadow-lg shadow-fuchsia-500/50"></div>
                                          <span className="text-sm font-bold text-zinc-300">الحساب البنكي</span>
                                      </div>
                                      <span className="text-sm font-black text-white">{stats.bankBalance.toLocaleString()} {settings.financial.currency}</span>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              )}

              {(activeTab === 'treasury' || activeTab === 'bank') && (
                  <div className="animate-fade-in overflow-x-auto w-full">
                      <table className="w-full text-right border-collapse whitespace-nowrap">
                          <thead className="text-[10px] font-black uppercase text-zinc-500 whitespace-nowrap">
                              <tr>
                                  <th className="px-6 py-4 whitespace-nowrap">المرجع</th>
                                  <th className="px-6 py-4 whitespace-nowrap">البيان / الفئة</th>
                                  <th className="px-6 py-4 text-center whitespace-nowrap">المبلغ</th>
                                  <th className="px-6 py-4 whitespace-nowrap">التاريخ</th>
                                  {activeTab === 'bank' && <th className="px-6 py-4 text-center whitespace-nowrap">وثيقة الإثبات</th>}
                                  <th className="px-6 py-4 text-center whitespace-nowrap">الإجراء</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/30">
                              {filteredTransactions.length === 0 ? (
                                  <tr>
                                      <td colSpan={6} className="py-24 text-center">
                                          <History size={64} className="mx-auto mb-4 opacity-20 text-zinc-500" />
                                          <p className="text-zinc-600 font-bold">لا توجد عمليات مالية مسجلة في هذا القسم</p>
                                      </td>
                                  </tr>
                              ) : (
                                filteredTransactions.map(t => (
                                    <tr key={t.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4 font-mono text-[10px] text-zinc-500 group-hover:text-violet-400 transition-colors">{t.reference}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2.5 rounded-xl ${
                                                    t.type.includes('Income') || t.type.includes('Deposit') ? 'bg-violet-500/10 text-violet-400' : 'bg-rose-500/10 text-rose-400'
                                                }`}>
                                                    {t.type.includes('Income') || t.type.includes('Deposit') ? <Plus size={18}/> : <ArrowDownCircle size={18}/>}
                                                </div>
                                                <div>
                                                    <p className="font-black text-white">{t.category}</p>
                                                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{t.type}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-white text-lg">
                                            {t.amount.toLocaleString()} <span className="text-[10px] text-zinc-500">{settings.financial.currency}</span>
                                        </td>
                                        <td className="px-6 py-4 text-zinc-400 text-xs font-mono">{t.date}</td>
                                        {activeTab === 'bank' && (
                                            <td className="px-6 py-4 text-center">
                                                <span className="bg-fuchsia-500/10 text-fuchsia-400 px-4 py-1.5 rounded-full text-[10px] font-black">
                                                    {t.proofNumber}
                                                </span>
                                            </td>
                                        )}
                                        <td className="px-6 py-4 text-center">
                                            <button className="p-3 bg-white/5 rounded-xl text-zinc-500 hover:text-white transition-all min-h-[40px] min-w-[40px] flex items-center justify-center mx-auto"><FileText size={18}/></button>
                                        </td>
                                    </tr>
                                ))
                              )}
                          </tbody>
                      </table>
                  </div>
              )}

              {activeTab === 'transfers' && (
                  <div className="space-y-6 animate-fade-in p-8">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="glass-panel p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5">
                              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">إجمالي التحويلات</p>
                              <h4 className="text-2xl font-black text-white">{transactions.filter(t => t.category === 'تحويل').length / 2} عملية</h4>
                          </div>
                          <div className="glass-panel p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5">
                              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">من الخزينة إلى البنك</p>
                              <h4 className="text-2xl font-black text-emerald-400">
                                  {transactions.filter(t => t.type === TransactionType.TreasuryExpense && t.category === 'تحويل').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} {settings.financial.currency}
                              </h4>
                          </div>
                          <div className="glass-panel p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5">
                              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">من البنك إلى الخزينة</p>
                              <h4 className="text-2xl font-black text-violet-400">
                                  {transactions.filter(t => t.type === TransactionType.BankWithdrawal && t.category === 'تحويل').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} {settings.financial.currency}
                              </h4>
                          </div>
                      </div>

                      <div className="bg-black/20 rounded-[2.5rem] border border-white/5 overflow-hidden">
                          <table className="w-full text-right border-collapse">
                              <thead>
                                  <tr className="bg-white/5 border-b border-white/10">
                                      <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-widest">نوع التحويل</th>
                                      <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-widest">المبلغ</th>
                                      <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-widest">التاريخ</th>
                                      <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-widest">البيان</th>
                                      <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-widest text-center">الإجراء</th>
                                  </tr>
                              </thead>
                              <tbody>
                                  {transactions.filter(t => t.category === 'تحويل' && (t.type === TransactionType.TreasuryExpense || t.type === TransactionType.BankWithdrawal)).length === 0 ? (
                                      <tr>
                                          <td colSpan={5} className="px-6 py-20 text-center text-zinc-500 font-medium">لا توجد عمليات تحويل مسجلة حالياً</td>
                                      </tr>
                                  ) : (
                                      transactions.filter(t => t.category === 'تحويل' && (t.type === TransactionType.TreasuryExpense || t.type === TransactionType.BankWithdrawal)).map((t) => (
                                          <tr key={t.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                                              <td className="px-6 py-4">
                                                  <div className="flex items-center gap-3">
                                                      <div className={`p-2 rounded-lg ${t.type === TransactionType.TreasuryExpense ? 'bg-emerald-500/10 text-emerald-400' : 'bg-violet-500/10 text-violet-400'}`}>
                                                          <ArrowLeftRight size={16} />
                                                      </div>
                                                      <span className="font-bold text-white text-sm">
                                                          {t.type === TransactionType.TreasuryExpense ? 'خزينة ← بنك' : 'بنك ← خزينة'}
                                                      </span>
                                                  </div>
                                              </td>
                                              <td className="px-6 py-4 font-black text-white">{t.amount.toLocaleString()} {settings.financial.currency}</td>
                                              <td className="px-6 py-4 text-zinc-400 text-xs font-mono">{t.date}</td>
                                              <td className="px-6 py-4 text-zinc-400 text-sm">{t.notes || 'تحويل داخلي'}</td>
                                              <td className="px-6 py-4 text-center">
                                                  <button className="p-2 bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-all"><Printer size={16}/></button>
                                              </td>
                                          </tr>
                                      ))
                                  )}
                              </tbody>
                          </table>
                      </div>
                  </div>
               )}

               {activeTab === 'reports' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
                      <ReportBox title="تقرير الخزينة النقدية" desc="جرد شامل لمداخل ومصاريف الصندوق" icon={Coins} color="violet" />
                      <ReportBox title="تقرير الحساب البنكي" desc="جرد الإعانات والمصاريف البنكية الرسمية" icon={Landmark} color="fuchsia" />
                      <ReportBox title="التقرير المالي السنوي" desc="الوضعية المالية الختامية للموسم الكشفي" icon={BarChart3} color="purple" highlight hidePrint />
                  </div>
              )}
          </div>
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/95 backdrop-blur-3xl p-0 sm:p-4 animate-fade-in">
              <div className="glass-panel w-full max-w-xl rounded-t-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl bg-zinc-900 max-h-[90vh] flex flex-col">
                  <div className="p-6 sm:p-10 flex justify-between items-center bg-black/40 shrink-0">
                      <div className="flex items-center gap-4">
                          <Calculator className="text-violet-400" size={24} />
                          <h3 className="text-xl sm:text-2xl font-black text-white">تسجيل {modalType}</h3>
                      </div>
                      <button onClick={() => setIsModalOpen(false)} className="p-3 text-zinc-500 hover:text-white bg-white/5 rounded-2xl transition-all"><X size={24}/></button>
                  </div>
                  <div className="p-6 sm:p-10 space-y-6 sm:space-y-8 overflow-y-auto scrollbar-thin">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div className="space-y-3">
                              <label className="text-xs font-black text-zinc-400 mr-1">المبلغ المحصل/المصروف</label>
                              <div className="relative">
                                <input type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full bg-black/60 rounded-2xl p-4 text-white font-black outline-none focus:ring-2 focus:ring-violet-500/40" />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-zinc-500">{settings.financial.currency}</span>
                              </div>
                          </div>
                          <div className="space-y-3">
                              <label className="text-xs font-black text-zinc-400 mr-1">تاريخ العملية</label>
                              <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-black/60 rounded-2xl p-4 text-white font-bold outline-none" />
                          </div>
                      </div>

                      {modalType === 'تحويل مالي' as any ? (
                           <div className="grid grid-cols-2 gap-4">
                               <CustomSelect 
                                 label="من" 
                                 options={['الخزينة النقدية', 'الحساب البنكي']} 
                                 value={formData.transferSource === 'treasury' ? 'الخزينة النقدية' : 'الحساب البنكي'} 
                                 onChange={v => setFormData({...formData, transferSource: v === 'الخزينة النقدية' ? 'treasury' : 'bank'})} 
                               />
                               <CustomSelect 
                                 label="إلى" 
                                 options={['الخزينة النقدية', 'الحساب البنكي']} 
                                 value={formData.transferDest === 'treasury' ? 'الخزينة النقدية' : 'الحساب البنكي'} 
                                 onChange={v => setFormData({...formData, transferDest: v === 'الخزينة النقدية' ? 'treasury' : 'bank'})} 
                               />
                           </div>
                       ) : modalType === TransactionType.BankDeposit ? (
                          <CustomSelect label="مصدر الإعانة الرسمية" options={BANK_SOURCES} value={formData.source} onChange={v => setFormData({...formData, source: v})} />
                      ) : (
                        <CustomSelect label="التصنيف المالي" options={modalType === TransactionType.TreasuryIncome ? TREASURY_CATEGORIES_IN : TREASURY_CATEGORIES_OUT} value={formData.category} onChange={v => setFormData({...formData, category: v})} />
                      )}

                      {(modalType === TransactionType.BankDeposit || modalType === TransactionType.BankWithdrawal) && (
                        <div className="space-y-3">
                            <label className="text-xs font-black text-zinc-400 mr-1">رقم وثيقة الإثبات (إجباري)</label>
                            <input type="text" placeholder="رقم القرار / الوصل / الفاتورة" value={formData.proofNumber} onChange={e => setFormData({...formData, proofNumber: e.target.value})} className="w-full bg-black/60 rounded-2xl p-4 text-white font-bold outline-none" />
                        </div>
                      )}

                      <div className="space-y-3">
                          <label className="text-xs font-black text-zinc-400 mr-1">بيان العملية / ملاحظات</label>
                          <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-black/60 rounded-2xl p-5 text-white h-28 outline-none focus:ring-2 focus:ring-violet-500/40" placeholder="اكتب تفاصيل العملية هنا..."></textarea>
                      </div>

                      <button onClick={handleAdd} className={`w-full py-5 rounded-2xl font-black text-white shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-3 ${
                          modalType.includes('Income') || modalType.includes('Deposit') ? 'bg-violet-600 hover:bg-violet-500' : 'bg-rose-600 hover:bg-rose-500'
                      }`}>
                          <CheckCircle size={20} /> تثبيت العملية في السجل
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-fade-in-up" dir="rtl">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="text-xl font-black text-white flex items-center gap-3">
                <HelpCircle className="text-violet-400" />
                تعليمات الإدارة المالية السيادية
              </h3>
              <button onClick={() => setShowHelp(false)} className="text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">1. الخزينة والبنك</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  ينقسم النظام المالي إلى قسمين رئيسيين: <span className="text-emerald-400 font-bold">الخزينة</span> (السيولة النقدية المتوفرة لدى أمين المال) و <span className="text-fuchsia-400 font-bold">البنك</span> (الرصيد في الحساب البنكي للفوج).
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">2. تسجيل العمليات</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  يمكنك تسجيل عمليات الدخل والمصروفات لكل من الخزينة والبنك. تأكد من تحديد الفئة الصحيحة وإدخال رقم الوصل (إلزامي للعمليات البنكية).
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">3. تحويلات التأمينات والاشتراكات</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  عندما يقوم قسم التأمينات والاشتراكات بتحويل مبالغ، ستظهر كعمليات في سجل المالية (إيداع بنكي للتأمينات، ومداخيل خزينة للاشتراكات).
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">4. التقارير</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  يوفر تبويب التقارير ملخصات شاملة للوضعية المالية، ويمكنك طباعتها أو تصديرها كملفات PDF لتقديمها في الاجتماعات الرسمية.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 bg-black/20 flex justify-end">
              <button onClick={() => setShowHelp(false)} className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-colors">
                حسناً، فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, currency, desc }: any) => {
    const colors = {
        violet: 'from-violet-500/20 to-violet-900/10 text-violet-400 border-violet-500/20',
        fuchsia: 'from-fuchsia-500/20 to-fuchsia-900/10 text-fuchsia-400 border-fuchsia-500/20',
        amber: 'from-amber-500/20 to-amber-900/10 text-amber-400 border-amber-500/20',
        purple: 'from-purple-500/20 to-purple-900/10 text-purple-400 border-purple-500/20',
    };
    return (
        <motion.div 
            whileHover={{ y: -8, scale: 1.02 }}
            className={`glass-panel p-8 rounded-[3rem] bg-gradient-to-br ${colors[color as keyof typeof colors]} border flex flex-col gap-6 relative overflow-hidden group active:scale-[0.98] transition-all duration-700 shadow-2xl shadow-black/40`}
        >
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700 pointer-events-none">
                <Icon size={160} />
            </div>
            <div className="flex justify-between items-center relative z-10">
                <div className="text-right flex-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 mb-2">{title}</p>
                    <h3 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tighter">
                        {value.toLocaleString()} 
                        <span className="text-xs text-zinc-500 mr-2 font-bold opacity-80">{currency}</span>
                    </h3>
                </div>
                <div className="p-5 rounded-[2rem] bg-black/40 shadow-2xl border border-white/5 group-hover:bg-zinc-800/80 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110">
                    <Icon size={32} />
                </div>
            </div>
            <div className="text-right mt-auto relative z-10">
                <div className="flex items-center gap-2 bg-black/30 w-fit px-4 py-2 rounded-full border border-white/5">
                    <TrendingUp size={14} className="opacity-40" />
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{desc}</p>
                </div>
            </div>
        </motion.div>
    );
};

const TabTrigger = ({ label, active, onClick, icon: Icon }: any) => (
    <button 
        onClick={onClick} 
        className={`relative px-8 py-4 rounded-[1.5rem] text-[11px] font-black transition-all duration-700 flex items-center gap-3 overflow-hidden group whitespace-nowrap flex-shrink-0 ${
            active 
                ? 'text-white' 
                : 'text-zinc-500 hover:text-zinc-300'
        }`}
    >
        {active && (
            <motion.div 
                layoutId="activeTabBackground"
                className="absolute inset-0 bg-gradient-to-b from-zinc-800 to-zinc-900 border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
                initial={false}
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
        )}
        
        <div className="relative z-10 flex items-center gap-3">
            {Icon && (
                <div className={`p-2 rounded-xl transition-all duration-700 ${active ? 'bg-violet-500/20 text-violet-400 scale-110 rotate-3' : 'bg-white/5 group-hover:bg-white/10'}`}>
                    <Icon size={18} className="transition-transform duration-700 group-hover:scale-110" />
                </div>
            )}
            <span className={`tracking-widest uppercase transition-all duration-700 ${active ? 'translate-x-0 opacity-100' : 'group-hover:translate-x-1'}`}>
                {label}
            </span>
        </div>

        {active && (
            <>
                <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-violet-500 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.8)]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/5 to-transparent pointer-events-none" />
            </>
        )}
    </button>
);

const ReportBox = ({ title, desc, icon: Icon, color, highlight, hidePrint }: any) => {
    const colorClasses = {
        violet: 'bg-violet-600/10 text-violet-400 border-violet-500/20',
        fuchsia: 'bg-fuchsia-600/10 text-fuchsia-400 border-fuchsia-500/20',
        purple: 'bg-purple-600/10 text-purple-400 border-purple-500/20',
    };
    return (
        <motion.div 
            whileHover={{ y: -10 }}
            className={`glass-panel p-10 rounded-[3rem] transition-all cursor-pointer group flex flex-col gap-8 border border-white/5 ${highlight ? 'shadow-violet-500/10 bg-violet-500/5' : 'bg-zinc-900/40'}`}
        >
            <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center border ${colorClasses[color as keyof typeof colorClasses]} shadow-2xl`}>
                <Icon size={36} />
            </div>
            <div>
                <h4 className="text-2xl font-black text-white group-hover:text-violet-400 transition-colors">{title}</h4>
                <p className="text-sm text-zinc-500 mt-4 font-medium leading-relaxed">{desc}</p>
            </div>
            <div className="flex gap-4 mt-auto pt-8">
                <button className="flex-1 bg-white/5 hover:bg-violet-600 text-white p-5 rounded-2xl transition-all flex items-center justify-center gap-3 text-xs font-black shadow-lg hover:scale-105 active:scale-95">
                    <Download size={18}/> PDF
                </button>
                {!hidePrint && (
                    <button className="flex-1 bg-white/5 hover:bg-fuchsia-600 text-white p-5 rounded-2xl transition-all flex items-center justify-center gap-3 text-xs font-black shadow-lg hover:scale-105 active:scale-95">
                        <Printer size={18}/> طباعة
                    </button>
                )}
            </div>
        </motion.div>
    );
};
