
import React, { useMemo, useState, useEffect } from 'react';
import { FinancialTransaction, TransactionType, Member, AppSettings, Role } from '../types';
import { 
  Wallet, CreditCard, ShieldCheck, Search, History, DollarSign, X, 
  Shield, TrendingUp, Sliders, Percent, 
  Calculator, Landmark, Printer, PieChart, 
  Users, Landmark as BankIcon, UserCheck, List, AlertTriangle, Send,
  FileSpreadsheet, FileText, HelpCircle, ChevronDown
} from 'lucide-react';
import { exportFinancesToExcel, exportNominalListToExcel, exportNominalListToPDF } from '../services/exportService';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface CustomDropdownProps {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ value, onChange, options, placeholder = "اختر..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(o => o.value === value);

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-black/60 rounded-2xl p-5 text-lg font-black text-white outline-none flex justify-between items-center transition-all hover:bg-black/80 focus:ring-2 focus:ring-violet-500/50"
      >
        <span className={selectedOption ? "text-white" : "text-zinc-500"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto scrollbar-thin"
            >
              {options.length === 0 ? (
                <div className="p-4 text-center text-zinc-500 font-bold text-sm">لا توجد خيارات</div>
              ) : (
                options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-right px-5 py-4 hover:bg-white/10 transition-colors font-bold text-base ${value === opt.value ? 'bg-violet-500/20 text-violet-400' : 'text-zinc-300'}`}
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

interface FinanceViewProps {
  transactions: FinancialTransaction[];
  members: Member[];
  settings: AppSettings;
  onUpdateSettings?: (newSettings: AppSettings) => void;
  onAddTransaction?: (transaction: FinancialTransaction) => void;
  onUpdateTransaction?: (transaction: FinancialTransaction) => void;
  onUpdateMember?: (member: Member) => void;
  initialReceiptId?: string | null;
  onClearReceipt?: () => void;
}

type SortConfig = {
    key: keyof FinancialTransaction;
    direction: 'asc' | 'desc' | null;
};

type FinanceTab = 'insurance' | 'subscription' | 'transfers' | 'ledger';
type SubTab = 'transactions' | 'list';

export const FinanceView: React.FC<FinanceViewProps> = ({ transactions, members, settings, onUpdateSettings, onAddTransaction, onUpdateTransaction, onUpdateMember, initialReceiptId, onClearReceipt }) => {
  const [activeTab, setActiveTab] = useState<FinanceTab>('insurance');
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('transactions');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<FinancialTransaction | null>(null);
  const [showQuickSettings, setShowQuickSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [sortConfig] = useState<SortConfig>({ key: 'date', direction: 'desc' });

  useEffect(() => {
    if (initialReceiptId) {
      const receipt = transactions.find(t => t.id === initialReceiptId);
      if (receipt) {
        setSelectedReceipt(receipt);
        setActiveTab(receipt.type === TransactionType.Insurance ? 'insurance' : 'subscription');
        setActiveSubTab('transactions');
      }
    }
  }, [initialReceiptId, transactions]);

  const [tempSettings, setTempSettings] = useState(settings);
  
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [showTransferConfirmModal, setShowTransferConfirmModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const handleAddPayment = () => {
    if (!selectedMemberId || !onAddTransaction || !onUpdateMember) return;
    
    const member = members.find(m => m.id === selectedMemberId);
    if (!member) return;

    const isInsurance = activeTab === 'insurance';
    const amount = isInsurance ? settings.financial.defaultInsuranceAmount : settings.financial.defaultSubscriptionAmount;
    const type = isInsurance ? TransactionType.Insurance : TransactionType.Subscription;

    const newTransaction: FinancialTransaction = {
      id: `TRN-${Date.now()}`,
      memberId: member.id,
      memberName: member.fullName,
      type,
      amount,
      date: new Date().toISOString().split('T')[0],
      destination: isInsurance ? settings.financial.insuranceDestination : 'خزينة الفوج',
      reference: `REC-${Math.floor(Math.random() * 10000)}`,
      notes: paymentNotes,
      status: 'pending'
    };

    onAddTransaction(newTransaction);
    
    // Update member status
    const updatedMember = { ...member };
    if (isInsurance) {
      updatedMember.isInsurancePaid = true;
    } else {
      updatedMember.isSubscriptionPaid = true;
    }
    onUpdateMember(updatedMember);

    setShowAddPaymentModal(false);
    setSelectedMemberId('');
    setPaymentNotes('');
  };

  const [isTransferMenuOpen, setIsTransferMenuOpen] = useState(false);

  const handleIndividualTransfer = (transaction: FinancialTransaction) => {
    if (!onUpdateTransaction || !onAddTransaction) return;

    const isInsurance = transaction.type === TransactionType.Insurance;
    
    onAddTransaction({
      id: `FIN-IND-${Date.now()}`,
      memberName: transaction.memberName,
      type: isInsurance ? TransactionType.BankDeposit : TransactionType.TreasuryIncome,
      amount: transaction.amount,
      date: new Date().toISOString().split('T')[0],
      destination: isInsurance ? 'الحساب البنكي' : 'الخزينة النقدية',
      reference: `TRF-IND-${Math.floor(Math.random() * 10000)}`,
      category: isInsurance ? 'تأمينات' : 'اشتراكات',
      notes: `تحويل فردي: ${transaction.memberName} - ${isInsurance ? 'تأمين' : 'اشتراك'}`,
      responsible: 'مسؤول التأمينات',
      proofNumber: `PR-IND-${Date.now().toString().slice(-6)}`
    });

    onUpdateTransaction({ ...transaction, status: 'transferred' });

    toast.success(`تم تحويل مبلغ ${transaction.memberName} بنجاح`, {
      icon: '👤',
      style: {
        borderRadius: '12px',
        background: '#18181b',
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '16px',
        fontWeight: 'bold'
      },
    });
  };

  const handleTransferToFinance = () => {
    const pendingTransactions = transactions.filter(t => 
      (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && 
      t.status === 'pending'
    );

    if (pendingTransactions.length === 0) {
      toast.error("لا توجد مبالغ معلقة للتحويل");
      return;
    }
    setShowTransferConfirmModal(true);
  };

  const confirmTransferToFinance = () => {
    if (!onUpdateTransaction || !onAddTransaction) return;
    
    const pendingTransactions = transactions.filter(t => 
      (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && 
      t.status === 'pending'
    );

    // Calculate totals
    const totalInsurance = pendingTransactions.filter(t => t.type === TransactionType.Insurance).reduce((acc, curr) => acc + curr.amount, 0);
    const totalSubscription = pendingTransactions.filter(t => t.type === TransactionType.Subscription).reduce((acc, curr) => acc + curr.amount, 0);

    // Create Bank Deposit for Insurance
    if (totalInsurance > 0) {
      onAddTransaction({
        id: `FIN-INS-${Date.now()}`,
        memberName: 'قسم التأمينات',
        type: TransactionType.BankDeposit,
        amount: totalInsurance,
        date: new Date().toISOString().split('T')[0],
        destination: 'الحساب البنكي',
        reference: `TRF-INS-${Math.floor(Math.random() * 10000)}`,
        category: 'تأمينات',
        notes: `تحويل مبالغ التأمينات إلى ${settings.financial.insuranceDestination}`,
        responsible: 'مسؤول التأمينات',
        proofNumber: `PR-INS-${Date.now().toString().slice(-6)}`
      });
    }

    // Create Treasury Income for Subscriptions
    if (totalSubscription > 0) {
      onAddTransaction({
        id: `FIN-SUB-${Date.now()}`,
        memberName: 'قسم التأمينات',
        type: TransactionType.TreasuryIncome,
        amount: totalSubscription,
        date: new Date().toISOString().split('T')[0],
        destination: 'الخزينة النقدية',
        reference: `TRF-SUB-${Math.floor(Math.random() * 10000)}`,
        category: 'اشتراكات',
        notes: 'تحويل مبالغ الاشتراكات إلى خزينة الفوج',
        responsible: 'مسؤول التأمينات',
        proofNumber: `PR-SUB-${Date.now().toString().slice(-6)}`
      });
    }

    // Mark all pending as transferred
    pendingTransactions.forEach(t => {
      onUpdateTransaction({ ...t, status: 'transferred' });
    });

    setShowTransferConfirmModal(false);
    toast.success('تم تحويل المبالغ إلى قسم المالية بنجاح', {
      icon: '✅',
      style: {
        borderRadius: '10px',
        background: '#18181b',
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.1)'
      },
    });
  };

  // Dynamic Statistics Calculation based on Active Tab
  const dynamicStats = useMemo(() => {
    const totalMembersCount = members.length || 1;
    const insuranceTransactions = transactions.filter(t => t.type === TransactionType.Insurance);
    const subscriptionTransactions = transactions.filter(t => t.type === TransactionType.Subscription);

    switch (activeTab) {
      case 'insurance':
        if (activeSubTab === 'list') {
            const insuredMembers = members.filter(m => m.isInsurancePaid);
            const totalInsAmount = insuredMembers.length * settings.financial.defaultInsuranceAmount;
            return [
              { title: 'إجمالي مبلغ التأمينات', value: totalInsAmount, icon: ShieldCheck, color: 'blue', desc: 'مجموع التأمينات المدفوعة' },
              { title: 'عدد المؤمنين', value: insuredMembers.length, icon: Users, color: 'purple', desc: 'عدد الأعضاء في القائمة' },
              { title: 'نسبة التأمين', value: `${((insuredMembers.length / totalMembersCount) * 100).toFixed(1)}%`, icon: PieChart, color: 'violet', desc: 'من إجمالي أعضاء الفوج' },
              { title: 'حالة القائمة', value: 'مكتملة', icon: UserCheck, color: 'emerald', desc: 'قائمة التأمينات الحالية' },
            ];
        }
        const totalIns = insuranceTransactions.reduce((acc, curr) => acc + curr.amount, 0);
        const paidInsCount = members.filter(m => m.isInsurancePaid).length;
        return [
          { title: 'إجمالي التأمينات', value: totalIns, icon: ShieldCheck, color: 'fuchsia', desc: 'المبالغ المحصلة فعلياً' },
          { title: 'نسبة التغطية', value: `${((paidInsCount / totalMembersCount) * 100).toFixed(1)}%`, icon: PieChart, color: 'violet', desc: 'من إجمالي أعضاء الفوج' },
          { title: 'مؤمنون', value: paidInsCount, icon: Users, color: 'purple', desc: 'عدد الأعضاء المسددين' },
          { title: 'متأخرات التأمين', value: (totalMembersCount - paidInsCount) * settings.financial.defaultInsuranceAmount, icon: AlertTriangle, color: 'amber', desc: 'مبالغ لم يتم تحصيلها' },
        ];
      case 'subscription':
         if (activeSubTab === 'list') {
            const subscribedMembers = members.filter(m => m.isSubscriptionPaid);
            const totalSubAmount = subscribedMembers.length * settings.financial.defaultSubscriptionAmount;
            return [
              { title: 'إجمالي مبلغ الاشتراكات', value: totalSubAmount, icon: Wallet, color: 'violet', desc: 'مجموع الاشتراكات المدفوعة' },
              { title: 'عدد المشتركين', value: subscribedMembers.length, icon: Users, color: 'indigo', desc: 'عدد الأعضاء في القائمة' },
              { title: 'نسبة الاشتراك', value: `${((subscribedMembers.length / totalMembersCount) * 100).toFixed(1)}%`, icon: TrendingUp, color: 'fuchsia', desc: 'من إجمالي أعضاء الفوج' },
              { title: 'حالة القائمة', value: 'مكتملة', icon: UserCheck, color: 'emerald', desc: 'قائمة الاشتراكات الحالية' },
            ];
        }
        const totalSub = subscriptionTransactions.reduce((acc, curr) => acc + curr.amount, 0);
        const paidSubCount = members.filter(m => m.isSubscriptionPaid).length;
        return [
          { title: 'خزينة الاشتراكات', value: totalSub, icon: Wallet, color: 'violet', desc: 'دخل الفوج المباشر' },
          { title: 'نسبة التحصيل', value: `${((paidSubCount / totalMembersCount) * 100).toFixed(1)}%`, icon: TrendingUp, color: 'fuchsia', desc: 'معدل الالتزام السنوي' },
          { title: 'مشتركون', value: paidSubCount, icon: UserCheck, color: 'indigo', desc: 'عدد المسددين للاشتراك' },
          { title: 'ديون عالقة', value: (totalMembersCount - paidSubCount) * settings.financial.defaultSubscriptionAmount, icon: CreditCard, color: 'rose', desc: 'قيمة الاشتراكات المتبقية' },
        ];
      case 'transfers':
        const pendingTransfers = transactions.filter(t => (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && t.status === 'pending');
        const totalPending = pendingTransfers.reduce((acc, curr) => acc + curr.amount, 0);
        const totalPendingInsurance = pendingTransfers.filter(t => t.type === TransactionType.Insurance).reduce((acc, curr) => acc + curr.amount, 0);
        const totalPendingSubscription = pendingTransfers.filter(t => t.type === TransactionType.Subscription).reduce((acc, curr) => acc + curr.amount, 0);
        
        return [
          { title: 'إجمالي المبالغ المعلقة', value: totalPending, icon: BankIcon, color: 'amber', desc: 'جاهزة للتحويل للمالية' },
          { title: 'تأمينات للتحويل', value: totalPendingInsurance, icon: ShieldCheck, color: 'fuchsia', desc: 'تحول للحساب البنكي' },
          { title: 'اشتراكات للتحويل', value: totalPendingSubscription, icon: Wallet, color: 'violet', desc: 'تحول لخزينة الفوج' },
          { title: 'عدد العمليات المعلقة', value: pendingTransfers.length, icon: History, color: 'purple', desc: 'عمليات تنتظر الموافقة' },
        ];
      case 'ledger':
      default:
        const grandTotal = transactions.reduce((acc, curr) => acc + curr.amount, 0);
        return [
          { title: 'السيولة الإجمالية', value: grandTotal, icon: Calculator, color: 'indigo', desc: 'مجموع كافة المداخيل' },
          { title: 'سجل العمليات', value: transactions.length, icon: List, color: 'fuchsia', desc: 'إجمالي القيود المسجلة' },
          { title: 'دخل الفوج الصافي', value: subscriptionTransactions.reduce((acc, curr) => acc + curr.amount, 0), icon: DollarSign, color: 'violet', desc: 'بعد خصم التأمينات' },
          { title: 'كفاءة النظام', value: '99.9%', icon: Shield, color: 'purple', desc: 'معدل دقة البيانات المالية' },
        ];
    }
  }, [transactions, members, activeTab, activeSubTab, settings]);

  const filteredAndSortedMembers = useMemo(() => {
    if (activeSubTab !== 'list') return [];
    let list = activeTab === 'insurance' ? members.filter(m => m.isInsurancePaid) : members.filter(m => m.isSubscriptionPaid);
    
    let result = list.filter(m => 
      m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (m.fullNameForeign && m.fullNameForeign.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return result;
  }, [members, activeTab, activeSubTab, searchTerm]);

  const filteredAndSortedList = useMemo(() => {
    if (activeSubTab === 'list') return [];
    let list = transactions;
    if (activeTab === 'insurance') list = transactions.filter(t => t.type === TransactionType.Insurance);
    else if (activeTab === 'subscription') list = transactions.filter(t => t.type === TransactionType.Subscription);
    else if (activeTab === 'transfers') list = transactions.filter(t => (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && t.status === 'pending'); 
    
    let result = list.filter(t => 
      t.memberName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.reference.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.direction) {
        result.sort((a, b) => {
            const aVal = a[sortConfig.key];
            const bVal = b[sortConfig.key];
            if (aVal === undefined || bVal === undefined) return 0;
            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    } else {
        result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return result;
  }, [transactions, activeTab, searchTerm, sortConfig]);

  const handleUpdatePolicy = () => {
      if (onUpdateSettings) onUpdateSettings(tempSettings);
      setShowQuickSettings(false);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10 min-h-full flex flex-col font-sans" dir="rtl">
      <div className="hidden print:flex justify-between items-center mb-8 border-b-2 border-black pb-4">
          <img src="https://picsum.photos/seed/logo1/100/100" alt="Logo 1" className="w-20 h-20" />
          <div className="text-center font-black text-black">
              <h1 className="text-2xl">الكشافة الإسلامية الجزائرية</h1>
              <h2 className="text-xl">محافظة البويرة</h2>
              <h3 className="text-lg">فوج الإشراق عين الترك</h3>
          </div>
          <img src="https://picsum.photos/seed/logo2/100/100" alt="Logo 2" className="w-20 h-20" />
      </div>
      
      {/* Header & Settings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
          <div className="text-right">
              <motion.h1 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-4"
              >
                  <div className="p-3 bg-violet-500/10 rounded-[1.5rem] text-violet-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                    <BankIcon size={32} />
                  </div>
                  إدارة التأمينات و الاشتراكات
                  <button 
                    onClick={() => setShowHelp(true)}
                    className="p-2 bg-zinc-800/50 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl transition-all mr-2"
                    title="تعليمات ومساعدة"
                  >
                    <HelpCircle size={24} />
                  </button>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-zinc-400 mt-2 font-medium pr-1"
              >
                تتبع الالتزامات التأمينية والاشتراكات السنوية للفوج
              </motion.p>
          </div>
          <div className="flex flex-wrap gap-3">
              <div className="flex bg-black/40 p-1.5 rounded-2xl shadow-inner border border-white/5">
                  {activeTab === 'transfers' ? (
                    <div className="relative">
                        <button 
                            onClick={() => setIsTransferMenuOpen(!isTransferMenuOpen)}
                            className="px-6 py-3 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 text-violet-400 border border-violet-500/30 rounded-xl transition-all flex items-center gap-3 text-sm font-black shadow-lg shadow-violet-500/10 hover:scale-105 active:scale-95 hover:bg-violet-500/30 group"
                            title="التحويل إلى المالية"
                        >
                            <BankIcon size={20} className="group-hover:rotate-12 transition-transform" />
                            <span>التحويل إلى المالية</span>
                            <ChevronDown size={16} className={`transition-transform duration-300 ${isTransferMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                            {isTransferMenuOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute top-full left-0 mt-2 w-56 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
                                >
                                    <button 
                                        onClick={() => { handleTransferToFinance(); setIsTransferMenuOpen(false); }}
                                        className="w-full px-5 py-4 text-right text-sm hover:bg-white/5 flex items-center gap-3 transition-colors group"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500 group-hover:text-white transition-all">
                                            <Users size={16} />
                                        </div>
                                        <div className="flex flex-col items-start">
                                            <span className="font-black text-white">تحويل الكل</span>
                                            <span className="text-[10px] text-zinc-500">تحويل جميع المبالغ المعلقة دفعة واحدة</span>
                                        </div>
                                    </button>
                                    <div className="h-px bg-white/5 mx-4" />
                                    <button 
                                        onClick={() => { setIsTransferMenuOpen(false); toast("يرجى اختيار العضو من القائمة أدناه للتحويل الفردي", { icon: 'ℹ️' }); }}
                                        className="w-full px-5 py-4 text-right text-sm hover:bg-white/5 flex items-center gap-3 transition-colors group"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-zinc-900 transition-all">
                                            <UserCheck size={16} />
                                        </div>
                                        <div className="flex flex-col items-start">
                                            <span className="font-black text-white">تحويل فردي</span>
                                            <span className="text-[10px] text-zinc-500">اختيار عضو محدد من القائمة للتحويل</span>
                                        </div>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                  ) : activeSubTab === 'list' ? (
                    <>
                      <button 
                          onClick={() => exportNominalListToPDF(filteredAndSortedMembers, activeTab === 'insurance' ? 'قائمة التأمينات' : 'قائمة الاشتراكات')}
                          className="p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
                          title="تصدير PDF"
                      >
                          <FileText size={20} />
                          <span className="hidden sm:inline">تصدير PDF</span>
                      </button>
                      <button 
                          onClick={() => exportNominalListToExcel(filteredAndSortedMembers, activeTab === 'insurance' ? 'قائمة التأمينات' : 'قائمة الاشتراكات')}
                          className="p-3 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
                          title="تصدير Excel"
                      >
                          <FileSpreadsheet size={20} />
                          <span className="hidden sm:inline">تصدير Excel</span>
                      </button>
                      <button 
                          onClick={() => window.print()}
                          className="p-3 text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
                          title="طباعة القائمة"
                      >
                          <Printer size={20} />
                          <span className="hidden sm:inline">طباعة القائمة</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {(activeTab === 'insurance' || activeTab === 'subscription') && (
                        <button 
                            onClick={() => setShowAddPaymentModal(true)}
                            className="p-3 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
                            title="تسديد جديد"
                        >
                            <DollarSign size={20} />
                            <span className="hidden sm:inline">تسديد جديد</span>
                        </button>
                      )}
                      <button 
                          onClick={() => exportFinancesToExcel(filteredAndSortedList)}
                          className="p-3 text-violet-400 hover:bg-violet-500/10 rounded-xl transition-all flex items-center gap-2 text-xs font-black"
                          title="تصدير Excel"
                      >
                          <FileSpreadsheet size={20} />
                          <span className="hidden sm:inline">تصدير Excel</span>
                      </button>
                    </>
                  )}
              </div>
              <button 
                onClick={() => setShowQuickSettings(true)} 
                className="group flex items-center gap-3 bg-zinc-900/60 hover:bg-violet-600 px-8 py-4 rounded-2xl text-zinc-300 hover:text-white font-black transition-all shadow-xl hover:shadow-violet-500/20 active:scale-95"
              >
                <Sliders size={20} className="group-hover:rotate-180 transition-transform duration-700" />
                <span>إعدادات</span>
              </button>
          </div>
      </div>

      {/* Notifications/Alerts Banner */}
      {transactions.some(t => (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && t.status === 'pending') && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-4 shadow-lg shadow-amber-500/5"
        >
          <AlertTriangle className="text-amber-400 shrink-0 mt-0.5" size={24} />
          <div>
            <h4 className="text-amber-400 font-black text-sm mb-1">تنبيه: مبالغ معلقة للتحويل</h4>
            <p className="text-amber-400/80 text-xs font-medium leading-relaxed">
              يوجد مبالغ (تأمينات أو اشتراكات) تم تحصيلها ولم يتم تحويلها بعد إلى قسم المالية. يرجى الانتقال إلى تبويب <span className="font-black text-violet-400 bg-violet-500/20 px-2 py-0.5 rounded-md mx-1">التحويلات</span> والضغط على "التحويل إلى المالية" لتسوية الوضعية المحاسبية.
            </p>
          </div>
        </motion.div>
      )}

      {/* 4 Dynamic Tab-Based Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in-up">
          {dynamicStats.map((stat, idx) => (
              <StatCard key={idx} {...stat} currency={settings.financial.currency} />
          ))}
      </div>

      {/* Main Container */}
      <div className="glass-panel rounded-[3rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col flex-1 bg-zinc-900/30 backdrop-blur-3xl relative">
          
          {/* Internal Navigation */}
          <div className="p-8 bg-black/40 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex flex-col gap-4 w-full md:w-auto">
                  <div className="flex bg-black/40 p-1.5 rounded-[2.2rem] w-full lg:w-auto overflow-x-auto scrollbar-hide gap-1.5 border border-white/10 backdrop-blur-3xl shadow-2xl relative">
                      <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/5 to-transparent rounded-[2.2rem] pointer-events-none" />
                      <TabTrigger label="التأمينات" active={activeTab === 'insurance'} onClick={() => setActiveTab('insurance')} icon={ShieldCheck} />
                      <TabTrigger label="الاشتراكات" active={activeTab === 'subscription'} onClick={() => setActiveTab('subscription')} icon={CreditCard} />
                      <TabTrigger label="سجل التحويلات" active={activeTab === 'transfers'} onClick={() => setActiveTab('transfers')} icon={History} />
                      <TabTrigger label="التقرير المالي" active={activeTab === 'ledger'} onClick={() => setActiveTab('ledger')} icon={PieChart} />
                  </div>
                  
                  {/* Sub-tabs for Insurance and Subscription */}
                  {(activeTab === 'insurance' || activeTab === 'subscription') && (
                      <div className="flex bg-black/40 p-1 rounded-xl w-fit">
                          <button 
                              onClick={() => setActiveSubTab('transactions')}
                              className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'transactions' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                          >
                              سجل الدفع
                          </button>
                          <button 
                              onClick={() => setActiveSubTab('list')}
                              className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'list' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                          >
                              القائمة الإسمية
                          </button>
                      </div>
                  )}
              </div>
              <div className="relative w-full md:w-80 group">
                  <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" size={20} />
                  <input type="text" placeholder="بحث بالاسم أو المرجع..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-black/40 rounded-2xl py-4 pr-14 pl-6 text-sm text-white focus:ring-2 focus:ring-violet-500/30 transition-all outline-none" />
              </div>
          </div>

          {/* Records Table */}
          <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin w-full">
              <table className="w-full text-right border-collapse whitespace-nowrap">
                  <thead className="bg-black/40 text-zinc-500 text-[10px] font-black uppercase sticky top-0 z-10 backdrop-blur-2xl">
                      <tr>
                          {activeSubTab === 'list' ? (
                              <>
                                  <th className="px-8 py-6 text-sm">الاسم الكامل</th>
                                  <th className="px-8 py-6 text-sm">تاريخ الميلاد</th>
                                  <th className="px-8 py-6 text-sm">الوحدة</th>
                                  <th className="px-8 py-6 text-sm">رقم {activeTab === 'insurance' ? 'التأمين' : 'الاشتراك'}</th>
                                  <th className="px-8 py-6 text-sm">ملاحظة</th>
                              </>
                          ) : (
                              <>
                                  <th className="px-8 py-6 text-sm">المرجع</th>
                                  <th className="px-8 py-6 text-sm">المعني بالأمر</th>
                                  <th className="px-8 py-6 text-sm text-center">النوع</th>
                                  <th className="px-8 py-6 text-sm text-center">المبلغ</th>
                                  <th className="px-8 py-6 text-sm">التاريخ</th>
                                  {activeTab === 'transfers' && <th className="px-8 py-6 text-sm text-center">الحالة</th>}
                                  <th className="px-8 py-6 text-sm text-center">وصل</th>
                              </>
                          )}
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                      {activeSubTab === 'list' ? (
                          filteredAndSortedMembers.map(m => (
                              <tr key={m.id} className="hover:bg-white/[0.05] transition-all duration-300 group cursor-pointer">
                                  <td className="px-8 py-6 font-black text-white text-lg">
                                      <div>{m.fullName}</div>
                                      <div className="text-xs text-zinc-400 mt-1">{m.fullNameForeign}</div>
                                      <div className="text-xs text-zinc-500 font-mono mt-1">ID: {m.id}</div>
                                  </td>
                                  <td className="px-8 py-6 text-zinc-300 text-sm font-medium">{m.dob}</td>
                                  <td className="px-8 py-6 text-zinc-300 text-sm font-medium">{m.role === Role.Leader ? 'قائد' : m.unit || 'غير محدد'}</td>
                                  <td className="px-8 py-6 font-mono text-zinc-400 text-sm bg-black/20 rounded-xl my-2 inline-block px-4 py-2">
                                    {activeTab === 'insurance' ? (m.insuranceNumber || 'غير متوفر') : (m.membershipId || 'غير متوفر')}
                                  </td>
                                  <td className="px-8 py-6 text-zinc-500 text-sm">....................</td>
                              </tr>
                          ))
                      ) : (
                          filteredAndSortedList.map(tr => {
                              const member = members.find(m => m.id === tr.memberId) || members.find(m => m.fullName === tr.memberName);
                              return (
                              <tr key={tr.id} className="hover:bg-white/[0.05] transition-all duration-300 group cursor-pointer">
                                  <td className="px-8 py-6 font-mono text-xs text-zinc-400 group-hover:text-violet-400 transition-colors">{tr.reference}</td>
                                  <td className="px-8 py-6 font-black text-white text-lg">
                                      <div className="flex items-center gap-4">
                                          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 shadow-lg shadow-black/50">
                                              {member?.photoUrl ? (
                                                  <img src={member.photoUrl} alt={tr.memberName} className="w-full h-full object-cover" />
                                              ) : (
                                                  <span className="text-sm font-black text-zinc-500">{tr.memberName[0]}</span>
                                              )}
                                          </div>
                                          {tr.memberName}
                                      </div>
                                  </td>
                                  <td className="px-8 py-6 text-center">
                                      <span className={`px-5 py-2 rounded-xl text-xs font-black backdrop-blur-sm shadow-inner ${
                                          tr.type === TransactionType.Subscription 
                                          ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' 
                                          : 'bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20'
                                      }`}>
                                          {tr.type}
                                      </span>
                                  </td>
                                  <td className="px-8 py-6 text-center font-black text-white text-2xl tracking-tight">
                                    {tr.amount.toLocaleString()} <span className="text-sm text-zinc-500 font-bold ml-1">{settings.financial.currency}</span>
                                  </td>
                                  <td className="px-8 py-6 text-zinc-400 font-mono text-sm">{tr.date}</td>
                                  {activeTab === 'transfers' && (
                                    <td className="px-8 py-6 text-center">
                                        <span className={`px-4 py-2 rounded-xl text-xs font-black shadow-inner ${tr.status === 'transferred' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                                            {tr.status === 'transferred' ? 'محول' : 'معلق'}
                                        </span>
                                    </td>
                                  )}
                                  <td className="px-8 py-6 text-center">
                                      <div className="flex items-center justify-center gap-2">
                                          <button 
                                            onClick={() => setSelectedReceipt(tr)} 
                                            className="p-4 rounded-2xl bg-white/5 text-zinc-400 hover:bg-violet-600 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                                            title="عرض الوصل"
                                          >
                                              <FileText size={24} />
                                          </button>
                                          {activeTab === 'transfers' && tr.status === 'pending' && (
                                            <button 
                                              onClick={() => handleIndividualTransfer(tr)} 
                                              className="p-4 rounded-2xl bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-zinc-900 transition-all transform hover:scale-105 active:scale-95 shadow-lg border border-amber-500/20"
                                              title="تحويل فردي للمالية"
                                            >
                                                <Send size={24} />
                                            </button>
                                          )}
                                      </div>
                                  </td>
                              </tr>
                              );
                          })
                      )}
                  </tbody>
              </table>
          </div>

          {/* Footer Info */}
          <div className="p-6 bg-black/40 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-8">
                  {activeSubTab === 'list' ? (
                      <>
                        <div className="flex items-center gap-2">
                            <Users size={18} className="text-zinc-500" />
                            <span className="text-xs font-black text-zinc-400">عدد الأعضاء: <span className="text-white">{filteredAndSortedMembers.length}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <DollarSign size={18} className="text-blue-500" />
                            <span className="text-xs font-black text-zinc-400">إجمالي {activeTab === 'insurance' ? 'التأمينات' : 'الاشتراكات'}: <span className="text-blue-400 font-black">{(filteredAndSortedMembers.length * (activeTab === 'insurance' ? settings.financial.defaultInsuranceAmount : settings.financial.defaultSubscriptionAmount)).toLocaleString()} {settings.financial.currency}</span></span>
                        </div>
                      </>
                  ) : (
                      <>
                        <div className="flex items-center gap-2">
                            <History size={18} className="text-zinc-500" />
                            <span className="text-xs font-black text-zinc-400">إجمالي العمليات: <span className="text-white">{filteredAndSortedList.length}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <DollarSign size={18} className="text-violet-500" />
                            <span className="text-xs font-black text-zinc-400">المجموع: <span className="text-violet-400 font-black">{filteredAndSortedList.reduce((acc,curr)=>acc+curr.amount, 0).toLocaleString()} {settings.financial.currency}</span></span>
                        </div>
                      </>
                  )}
              </div>
          </div>
      </div>

      {/* FINANCE SETTINGS MODAL */}
      {showQuickSettings && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-2xl p-0 sm:p-4 animate-fade-in">
              <div className="glass-panel w-full max-w-lg rounded-t-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl bg-zinc-900 max-h-[90vh] flex flex-col">
                  <div className="p-6 sm:p-8 bg-black/40 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-4 text-violet-400">
                          <Sliders size={24} />
                          <h3 className="text-xl sm:text-2xl font-black text-white">إعدادات المالية</h3>
                      </div>
                      <button onClick={() => setShowQuickSettings(false)} className="p-3 text-zinc-500 hover:text-white transition-all bg-white/5 rounded-2xl"><X size={24}/></button>
                  </div>
                  <div className="p-6 sm:p-10 space-y-6 sm:space-y-8 overflow-y-auto scrollbar-thin">
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400 flex items-center gap-2"><Percent size={14} className="text-violet-500" /> قيمة الاشتراك</label>
                          <input type="number" value={tempSettings.financial.defaultSubscriptionAmount || ''} onChange={e => setTempSettings({...tempSettings, financial: {...tempSettings.financial, defaultSubscriptionAmount: parseInt(e.target.value) || 0}})} className="w-full bg-black/60 rounded-2xl p-5 text-2xl font-black text-white outline-none" />
                      </div>
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400 flex items-center gap-2"><Shield size={14} className="text-fuchsia-500" /> قيمة التأمين</label>
                          <input type="number" value={tempSettings.financial.defaultInsuranceAmount || ''} onChange={e => setTempSettings({...tempSettings, financial: {...tempSettings.financial, defaultInsuranceAmount: parseInt(e.target.value) || 0}})} className="w-full bg-black/60 rounded-2xl p-5 text-2xl font-black text-white outline-none" />
                      </div>
                      
                      {/* DESTINATION SECTOR */}
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400 flex items-center gap-2"><Landmark size={14} className="text-purple-500" /> وجهة التأمينات</label>
                          <div className="flex flex-col gap-3">
                              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${tempSettings.financial.insuranceDestination === 'المحافظة الولائية' ? 'bg-violet-500/10 border-violet-500 text-white' : 'bg-black/20 border-transparent text-zinc-400'}`}>
                                  <span className="font-bold">المحافظة الولائية</span>
                                  <input type="radio" name="dest" checked={tempSettings.financial.insuranceDestination === 'المحافظة الولائية'} onChange={() => setTempSettings({...tempSettings, financial: {...tempSettings.financial, insuranceDestination: 'المحافظة الولائية'}})} className="w-5 h-5 accent-violet-500" />
                              </label>
                              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${tempSettings.financial.insuranceDestination === 'القيادة العامة' ? 'bg-violet-500/10 border-violet-500 text-white' : 'bg-black/20 border-transparent text-zinc-400'}`}>
                                  <span className="font-bold">القيادة العامة</span>
                                  <input type="radio" name="dest" checked={tempSettings.financial.insuranceDestination === 'القيادة العامة'} onChange={() => setTempSettings({...tempSettings, financial: {...tempSettings.financial, insuranceDestination: 'القيادة العامة'}})} className="w-5 h-5 accent-violet-500" />
                              </label>
                          </div>
                      </div>
                  </div>
                  <div className="p-6 sm:p-8 bg-black/40 flex justify-end gap-4 shrink-0">
                      <button onClick={handleUpdatePolicy} className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white px-10 py-4 rounded-2xl font-black shadow-xl transition transform hover:-translate-y-1 active:scale-95">حفظ التغييرات</button>
                  </div>
              </div>
          </div>
      )}

      {/* TRANSFER CONFIRM MODAL */}
      {showTransferConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-2xl p-4 animate-fade-in">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white/10 rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-8 text-center space-y-6">
              <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-inner">
                <BankIcon className="text-amber-400 w-12 h-12" />
              </div>
              <h3 className="text-3xl font-black text-white bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-amber-600">
                تأكيد التحويل السيادي للمالية
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed px-4">
                هل أنت متأكد من تحويل جميع المبالغ المعلقة (تأمينات واشتراكات) إلى قسم المالية السيادية؟
                <br /><br />
                <span className="text-amber-400 font-bold bg-amber-500/10 px-3 py-1 rounded-lg">هذا الإجراء سيقوم بتحديث الأرصدة تلقائياً</span>
              </p>
            </div>
            <div className="p-6 bg-black/40 flex gap-4">
              <button 
                onClick={() => setShowTransferConfirmModal(false)}
                className="flex-1 py-4 rounded-2xl font-black text-white bg-white/5 hover:bg-white/10 transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={confirmTransferToFinance}
                className="flex-1 py-4 rounded-2xl font-black text-zinc-900 bg-amber-400 hover:bg-amber-500 transition-colors shadow-lg shadow-amber-500/20"
              >
                تأكيد التحويل
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ADD PAYMENT MODAL */}
      {showAddPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-2xl p-0 sm:p-4 animate-fade-in">
              <div className="glass-panel w-full max-w-lg rounded-t-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl bg-zinc-900 max-h-[90vh] flex flex-col">
                  <div className="p-6 sm:p-8 bg-black/40 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-4 text-emerald-400">
                          <DollarSign size={24} />
                          <h3 className="text-xl sm:text-2xl font-black text-white">تسديد {activeTab === 'insurance' ? 'تأمين' : 'اشتراك'} جديد</h3>
                      </div>
                      <button onClick={() => setShowAddPaymentModal(false)} className="p-3 text-zinc-500 hover:text-white transition-all bg-white/5 rounded-2xl"><X size={24}/></button>
                  </div>
                  <div className="p-6 sm:p-10 space-y-6 sm:space-y-8 overflow-y-auto scrollbar-thin">
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400">العضو</label>
                          <CustomDropdown
                            value={selectedMemberId}
                            onChange={(val) => setSelectedMemberId(val)}
                            options={members
                              .filter(m => activeTab === 'insurance' ? !m.isInsurancePaid : !m.isSubscriptionPaid)
                              .map(m => ({ value: m.id, label: `${m.fullName} (${m.unit || 'بدون وحدة'})` }))
                            }
                            placeholder="اختر العضو..."
                          />
                      </div>
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400">المبلغ</label>
                          <div className="w-full bg-black/40 rounded-2xl p-5 text-2xl font-black text-emerald-400 outline-none flex justify-between">
                            <span>{activeTab === 'insurance' ? settings.financial.defaultInsuranceAmount : settings.financial.defaultSubscriptionAmount}</span>
                            <span className="text-sm text-zinc-500">{settings.financial.currency}</span>
                          </div>
                      </div>
                      <div className="space-y-4">
                          <label className="text-sm font-black text-zinc-400">ملاحظات (اختياري)</label>
                          <input 
                            type="text" 
                            value={paymentNotes} 
                            onChange={e => setPaymentNotes(e.target.value)} 
                            className="w-full bg-black/60 rounded-2xl p-5 text-lg font-black text-white outline-none" 
                            placeholder="أي ملاحظات إضافية..."
                          />
                      </div>
                  </div>
                  <div className="p-6 sm:p-8 bg-black/40 flex justify-end gap-4 shrink-0">
                      <button 
                        onClick={handleAddPayment} 
                        disabled={!selectedMemberId}
                        className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-4 rounded-2xl font-black shadow-xl transition transform hover:-translate-y-1 active:scale-95"
                      >
                        تأكيد الدفع
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* RECEIPT PREVIEW MODAL */}
      {selectedReceipt && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/98 backdrop-blur-3xl p-0 sm:p-4 animate-fade-in">
              <div className="bg-white text-zinc-900 w-full max-w-2xl rounded-t-[2.5rem] sm:rounded-[3.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative p-0 border-[8px] sm:border-[12px] border-zinc-100 max-h-[95vh] flex flex-col">
                  
                  {/* Premium Header */}
                  <div className="bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 p-8 sm:p-12 text-white flex justify-between items-center relative overflow-hidden shrink-0">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl pointer-events-none" />
                      
                      <div className="flex items-center gap-5 sm:gap-8 relative z-10">
                          <div className="p-4 sm:p-5 bg-white/15 backdrop-blur-md rounded-[2rem] border border-white/20 shadow-xl">
                              <ShieldCheck size={36} className="sm:w-[48px] sm:h-[48px] text-white" />
                          </div>
                          <div>
                              <h3 className="text-2xl sm:text-4xl font-black tracking-tight">وصل دفع رسمي</h3>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="px-2 py-0.5 bg-white/20 rounded-md text-[10px] font-black uppercase tracking-widest">رقم المرجع</span>
                                <p className="text-white font-mono text-xs sm:text-sm font-bold">{selectedReceipt.reference}</p>
                              </div>
                          </div>
                      </div>
                      <button 
                        onClick={() => { setSelectedReceipt(null); if (onClearReceipt) onClearReceipt(); }} 
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all relative z-10 border border-white/10"
                      >
                        <X size={24} className="sm:w-8 sm:h-8"/>
                      </button>
                  </div>
                  
                  <div className="p-8 sm:p-16 space-y-8 sm:space-y-12 text-right overflow-y-auto scrollbar-hide flex-1 relative" dir="rtl">
                      {/* Watermark */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                          <Shield size={400} />
                      </div>

                      {/* Group & Year Info */}
                      <div className="grid grid-cols-2 gap-8 sm:gap-16 pb-8 sm:pb-12 border-b-2 border-zinc-100 relative z-10">
                          <div className="space-y-2">
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">المؤسسة الكشفية</p>
                              <div className="flex items-center gap-3">
                                <div className="w-1.5 h-6 bg-violet-500 rounded-full" />
                                <p className="text-xl sm:text-2xl font-black text-zinc-800">{settings.groupInfo.name}</p>
                              </div>
                          </div>
                          <div className="space-y-2">
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">الموسم الكشفي</p>
                              <p className="text-xl sm:text-2xl font-black text-zinc-800">{settings.groupInfo.currentScoutYear}</p>
                          </div>
                      </div>

                      {/* Main Content */}
                      <div className="space-y-8 sm:space-y-10 relative z-10">
                          <div className="flex justify-between items-center group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-violet-50 group-hover:text-violet-500 transition-colors">
                                    <Users size={20} />
                                </div>
                                <p className="text-sm sm:text-base font-bold text-zinc-500">اسم العضو المسدد:</p>
                            </div>
                            <p className="text-xl sm:text-3xl font-black text-zinc-900">{selectedReceipt.memberName}</p>
                          </div>

                          <div className="flex justify-between items-center group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-violet-50 group-hover:text-violet-500 transition-colors">
                                    <FileText size={20} />
                                </div>
                                <p className="text-sm sm:text-base font-bold text-zinc-500">نوع المعاملة المالية:</p>
                            </div>
                            <div className="px-4 py-2 bg-zinc-100 rounded-xl">
                                <p className="text-base sm:text-xl font-black text-zinc-800">{selectedReceipt.type}</p>
                            </div>
                          </div>

                          {/* Total Amount Highlight */}
                          <div className="bg-gradient-to-l from-zinc-50 to-white p-8 sm:p-12 rounded-[2.5rem] border-2 border-zinc-100 shadow-inner flex flex-col sm:flex-row justify-between items-center gap-6">
                              <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 rounded-2xl bg-violet-600 text-white flex items-center justify-center shadow-lg shadow-violet-200">
                                      <Landmark size={28} />
                                  </div>
                                  <p className="text-lg sm:text-xl font-black text-zinc-800">المبلغ الإجمالي المدفوع</p>
                              </div>
                              <div className="text-center sm:text-left">
                                  <p className="text-5xl sm:text-7xl font-black text-violet-600 drop-shadow-sm">
                                      {selectedReceipt.amount.toLocaleString()} 
                                      <span className="text-xl sm:text-2xl text-zinc-400 mr-3">{settings.financial.currency}</span>
                                  </p>
                              </div>
                          </div>
                      </div>

                      {/* Footer / Signatures */}
                      <div className="flex flex-col sm:flex-row justify-between items-center gap-10 pt-10 sm:pt-16 relative z-10">
                          <div className="relative">
                              <div className="w-28 h-28 sm:w-36 sm:h-36 border-4 border-dashed border-zinc-100 rounded-full flex items-center justify-center text-zinc-200 text-xs sm:text-sm font-black rotate-12">
                                  مكان الختم الرسمي
                              </div>
                              <ShieldCheck size={48} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-zinc-50/50" />
                          </div>
                          
                          <div className="text-center sm:text-right space-y-6">
                              <div className="space-y-1">
                                <p className="text-[10px] sm:text-[11px] font-black text-zinc-400 uppercase tracking-widest">تاريخ التحرير</p>
                                <p className="text-base sm:text-lg font-bold text-zinc-800">{selectedReceipt.date}</p>
                              </div>
                              <div className="pt-6 border-t-2 border-zinc-100 min-w-[200px] sm:min-w-[280px]">
                                  <p className="text-sm sm:text-lg font-black text-zinc-900 mb-1">توقيع أمين المال</p>
                                  <p className="text-[10px] text-zinc-400 font-medium">المسؤول المالي للفوج</p>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Actions */}
                  <div className="bg-zinc-50 p-8 sm:p-10 flex flex-col sm:flex-row gap-4 border-t border-zinc-100 shrink-0">
                      <button 
                        onClick={() => window.print()} 
                        className="flex-1 flex items-center justify-center gap-3 bg-zinc-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-black transition-all shadow-xl active:scale-95 group"
                      >
                        <Printer size={22} className="group-hover:scale-110 transition-transform" /> 
                        طباعة الوصل الرسمي
                      </button>
                      <button 
                        onClick={() => { setSelectedReceipt(null); if (onClearReceipt) onClearReceipt(); }}
                        className="px-10 py-5 bg-white border-2 border-zinc-200 text-zinc-600 rounded-2xl font-black hover:bg-zinc-100 transition-all"
                      >
                        إغلاق
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
            dir="rtl"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="text-xl font-black text-white flex items-center gap-3">
                <HelpCircle className="text-violet-400" />
                تعليمات قسم التأمينات والاشتراكات
              </h3>
              <button onClick={() => setShowHelp(false)} className="text-zinc-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">1. تحصيل التأمينات والاشتراكات</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  عند إضافة عضو جديد أو تعديل بياناته وتفعيل خيار "تم دفع التأمين" أو "تم دفع الاشتراك"، يقوم النظام تلقائياً بإنشاء معاملة مالية بحالة <span className="text-amber-400 font-bold">"معلقة"</span>.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">2. تبويب التحويلات</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  يحتوي هذا التبويب على جميع المبالغ المحصلة والتي لم يتم تحويلها بعد إلى قسم المالية. يجب مراجعة هذه المبالغ دورياً.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">3. تحويل المبالغ للمالية</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  بالضغط على زر <span className="text-violet-400 font-bold">"التحويل إلى المالية"</span>، سيتم تحويل جميع المبالغ المعلقة إلى قسم المالية السيادية. ستتحول حالة هذه المعاملات إلى <span className="text-emerald-400 font-bold">"محولة"</span> ولن تظهر في قائمة الانتظار.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-violet-400">4. الإيصالات والتقارير</h4>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  يمكنك طباعة إيصالات الدفع لكل معاملة من تبويب "سجل العمليات"، كما يمكنك تصدير القوائم الاسمية للمسددين بصيغة PDF أو Excel من تبويبات التأمينات والاشتراكات.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 bg-black/20 flex justify-end">
              <button onClick={() => setShowHelp(false)} className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-colors">
                حسناً، فهمت
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const TabTrigger = ({ label, active, onClick, icon: Icon }: any) => {
  return (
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
          layoutId="activeTabBackgroundFinance"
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
            layoutId="activeTabIndicatorFinance"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-violet-500 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.8)]"
            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/5 to-transparent pointer-events-none" />
        </>
      )}
    </button>
  );
};

const StatCard = ({ title, value, icon: Icon, color, desc, currency }: any) => {
  const colorMap = {
    fuchsia: "from-fuchsia-500/20 to-fuchsia-900/10 text-fuchsia-400 border-fuchsia-500/20",
    violet: "from-violet-500/20 to-violet-900/10 text-violet-400 border-violet-500/20",
    purple: "from-purple-500/20 to-purple-900/10 text-purple-400 border-purple-500/20",
    amber: "from-amber-500/20 to-amber-900/10 text-amber-400 border-amber-500/20",
    indigo: "from-indigo-500/20 to-indigo-900/10 text-indigo-400 border-indigo-500/20",
    rose: "from-rose-500/20 to-rose-900/10 text-rose-400 border-rose-500/20",
    blue: "from-blue-500/20 to-blue-900/10 text-blue-400 border-blue-500/20",
    emerald: "from-emerald-500/20 to-emerald-900/10 text-emerald-400 border-emerald-500/20",
  };
  
  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.02 }}
      className={`glass-panel p-8 rounded-[3rem] bg-gradient-to-br ${colorMap[color as keyof typeof colorMap]} border group active:scale-[0.98] transition-all duration-700 relative overflow-hidden shadow-2xl shadow-black/40`}
    >
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700 pointer-events-none">
        <Icon size={160} />
      </div>
      <div className="flex justify-between items-center relative z-10">
        <div className="text-right flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 mb-2">{title}</p>
          <h4 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tighter">
            {typeof value === 'number' ? value.toLocaleString() : value}
            {typeof value === 'number' && <span className="text-xs text-zinc-500 mr-2 font-bold opacity-80">{currency}</span>}
          </h4>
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
