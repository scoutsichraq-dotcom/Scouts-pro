import React, { useState } from 'react';
import { Uniform, UniformDistribution, UniformCustody, Member, FinancialTransaction, TransactionType, Activity, Camp, LossRecord, MaintenanceRecord } from '../types';
import { Plus, Search, Edit2, Trash2, Shirt, Users, CheckCircle2, Crown, Flag, Minus, UserCheck, Package, ChevronRight, Copy, Eye, AlertTriangle, BookOpen, ClipboardList, FileText, ShoppingBag, ArrowRightLeft, Calendar } from 'lucide-react';
import { CategoryCard } from './CategoryCard';
import { StatCard } from './StatCard';
import { ItemDetailModal } from './ItemDetailModal';
import { LossRecordForm } from './LossRecordForm';
import { InventoryInstructions } from './InventoryInstructions';
import { InventoryReports } from './InventoryReports';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface Props {
  uniforms: Uniform[];
  setUniforms: React.Dispatch<React.SetStateAction<Uniform[]>>;
  uniformDistributions: UniformDistribution[];
  setUniformDistributions: React.Dispatch<React.SetStateAction<UniformDistribution[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
  members: Member[];
  activities?: Activity[];
  camps?: Camp[];
  onAddTransaction: (t: FinancialTransaction) => void;
  lossRecords: LossRecord[];
  setLossRecords: React.Dispatch<React.SetStateAction<LossRecord[]>>;
  maintenanceRecords: MaintenanceRecord[];
}

const generateUniqueId = (type: string) => {
  const prefix = type.substring(0, 2).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${random}`;
};

const UNIFORM_CATEGORIES = [
  { id: 'قميص كشفي', name: 'القميص الكشفي', icon: Shirt, color: 'from-blue-500 to-indigo-600' },
  { id: 'قبعة', name: 'القبعة', icon: Crown, color: 'from-amber-500 to-orange-600' },
  { id: 'منديل', name: 'المنديل', icon: Flag, color: 'from-rose-500 to-pink-600' },
  { id: 'حزام', name: 'الحزام', icon: Minus, color: 'from-emerald-500 to-teal-600' },
  { id: 'شارات', name: 'شارات', icon: CheckCircle2, color: 'from-yellow-500 to-amber-600' },
  { id: 'لباس رسمي', name: 'اللباس الرسمي', icon: UserCheck, color: 'from-violet-500 to-purple-600' },
  { id: 'أخرى', name: 'أخرى', icon: Package, color: 'from-zinc-500 to-gray-600' },
];

export const UniformList: React.FC<Props> = ({ 
  uniforms, setUniforms, uniformDistributions, setUniformDistributions, 
  uniformCustody, setUniformCustody,
  members, activities = [], camps = [], onAddTransaction,
  lossRecords, setLossRecords, maintenanceRecords
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'distributions' | 'custody' | 'records' | 'reports' | 'instructions'>('inventory');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDistributeForm, setShowDistributeForm] = useState(false);
  const [showCustodyForm, setShowCustodyForm] = useState(false);
  const [showLossForm, setShowLossForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Uniform | null>(null);
  const [viewingItem, setViewingItem] = useState<Uniform | null>(null);
  const [selectedUniform, setSelectedUniform] = useState<Uniform | null>(null);

  const filteredUniforms = uniforms.filter(item => {
    const matchesCategory = selectedCategory ? item.type === selectedCategory : true;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.uniqueId && item.uniqueId.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا اللباس؟')) {
      setUniforms(uniforms.filter(u => u.id !== id));
    }
  };

  const handleDuplicate = (item: Uniform) => {
    const newItem: Uniform = {
      ...item,
      id: Date.now().toString(),
      uniqueId: generateUniqueId(item.type),
      name: `${item.name} (نسخة)`
    };
    setUniforms([...uniforms, newItem]);
    toast.success('تم تكرار العنصر بنجاح');
  };

  const renderCategoryCards = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {UNIFORM_CATEGORIES.map(cat => {
          const catUniforms = uniforms.filter(u => u.type === cat.id);
          const totalCount = catUniforms.reduce((sum, u) => sum + u.quantity, 0);
          
          const distributedCount = catUniforms.reduce((sum, u) => {
            const distributedForUniform = uniformDistributions.filter(d => d.uniformId === u.id).reduce((acc, curr) => acc + curr.quantity, 0);
            return sum + distributedForUniform;
          }, 0);
          
          const availableCount = totalCount - distributedCount;

          return (
            <CategoryCard
              key={cat.id}
              title={cat.name}
              icon={cat.icon}
              totalCount={totalCount}
              availableCount={availableCount}
              borrowedCount={distributedCount}
              colorClass={cat.color}
              onClick={() => setSelectedCategory(cat.id)}
            />
          );
        })}
      </div>
    );
  };

  const renderUniformList = () => {
    const categoryInfo = UNIFORM_CATEGORIES.find(c => c.id === selectedCategory);
    const catUniforms = uniforms.filter(u => u.type === selectedCategory);
    const totalCount = catUniforms.reduce((sum, u) => sum + u.quantity, 0);
    const distributedCount = catUniforms.reduce((sum, u) => {
      const distributedForUniform = uniformDistributions.filter(d => d.uniformId === u.id).reduce((acc, curr) => acc + curr.quantity, 0);
      return sum + distributedForUniform;
    }, 0);
    const availableCount = totalCount - distributedCount;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={() => setSelectedCategory(null)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronRight size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              {categoryInfo && <categoryInfo.icon className="text-blue-400" />}
              {categoryInfo?.name || selectedCategory}
            </h2>
            <p className="text-zinc-400 text-sm mt-1">إدارة عناصر هذا الصنف</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <StatCard 
            label="إجمالي الكمية" 
            value={totalCount} 
            icon={Shirt} 
            colorClass="from-zinc-500 to-zinc-700" 
          />
          <StatCard 
            label="الكمية المتوفرة" 
            value={availableCount} 
            icon={CheckCircle2} 
            colorClass="from-emerald-500 to-teal-500" 
          />
          <StatCard 
            label="الكمية الموزعة" 
            value={distributedCount} 
            icon={Users} 
            colorClass="from-blue-500 to-indigo-500" 
          />
        </div>

        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="بحث في هذا الصنف..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pr-10 text-white focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400 text-sm">
                <th className="p-4 font-medium">الرمز</th>
                <th className="p-4 font-medium">اسم اللباس</th>
                <th className="p-4 font-medium">الكمية المتوفرة</th>
                <th className="p-4 font-medium">الحالة</th>
                <th className="p-4 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUniforms.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    لا يوجد لباس مطابق للبحث
                  </td>
                </tr>
              ) : (
                filteredUniforms.map((item) => {
                  const distributedCountItem = uniformDistributions.filter(d => d.uniformId === item.id).reduce((acc, curr) => acc + curr.quantity, 0);
                  const availableCountItem = item.quantity - distributedCountItem;
                  
                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => setViewingItem(item)}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group"
                    >
                      <td className="p-4 text-zinc-500 font-mono text-xs">{item.uniqueId || '-'}</td>
                      <td className="p-4 text-white font-medium">{item.name}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className={`text-xs font-bold ${availableCountItem > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {availableCountItem} / {item.quantity} متوفر
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                          item.status === 'جديد' ? 'bg-blue-500/20 text-blue-400' :
                          item.status === 'مستعمل - حالة جيدة' ? 'bg-emerald-500/20 text-emerald-400' :
                          item.status === 'يحتاج صيانة' ? 'bg-amber-500/20 text-amber-400' :
                          item.status === 'تالف' ? 'bg-rose-500/20 text-rose-400' :
                          'bg-zinc-500/20 text-zinc-400'
                        }`}>
                          {item.status || 'غير محدد'}
                        </span>
                      </td>
                      <td className="p-4 flex items-center gap-2" onClick={e => e.stopPropagation()}>
                        <button 
                          onClick={() => setViewingItem(item)}
                          className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="عرض التفاصيل"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => { setSelectedUniform(item); setShowDistributeForm(true); }}
                          className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="توزيع اللباس"
                          disabled={availableCountItem <= 0}
                        >
                          <Users size={18} />
                        </button>
                        <button 
                          onClick={() => { setSelectedUniform(item); setShowCustodyForm(true); }}
                          className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="تسجيل عهدة"
                          disabled={availableCountItem <= 0}
                        >
                          <ArrowRightLeft size={18} />
                        </button>
                        <button 
                          onClick={() => { setSelectedUniform(item); setShowLossForm(true); }}
                          className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="تسجيل فقدان/تلف"
                        >
                          <AlertTriangle size={18} />
                        </button>
                        <button 
                          onClick={() => handleDuplicate(item)}
                          className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                          title="تكرار"
                        >
                          <Copy size={18} />
                        </button>
                        <button 
                          onClick={() => { setEditingItem(item); setShowForm(true); }}
                          className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="تعديل"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-x-auto">
        <SubTabButton 
          active={activeSubTab === 'inventory'} 
          onClick={() => setActiveSubTab('inventory')} 
          icon={Shirt} 
          label="المخزون" 
        />
        <SubTabButton 
          active={activeSubTab === 'distributions'} 
          onClick={() => setActiveSubTab('distributions')} 
          icon={ShoppingBag} 
          label="التوزيعات" 
        />
        <SubTabButton 
          active={activeSubTab === 'custody'} 
          onClick={() => setActiveSubTab('custody')} 
          icon={ArrowRightLeft} 
          label="العهدة" 
        />
        <SubTabButton 
          active={activeSubTab === 'records'} 
          onClick={() => setActiveSubTab('records')} 
          icon={ClipboardList} 
          label="سجلات الحوادث" 
        />
        <SubTabButton 
          active={activeSubTab === 'reports'} 
          onClick={() => setActiveSubTab('reports')} 
          icon={FileText} 
          label="التقارير" 
        />
        <SubTabButton 
          active={activeSubTab === 'instructions'} 
          onClick={() => setActiveSubTab('instructions')} 
          icon={BookOpen} 
          label="التعليمات" 
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeSubTab === 'inventory' && (
            <div className="space-y-6">
              {!selectedCategory && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Shirt className="text-blue-400" />
                    أصناف اللباس الكشفي
                  </h2>
                  <button 
                    onClick={() => { setEditingItem(null); setShowForm(true); }}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-blue-500/20"
                  >
                    <Plus size={20} />
                    إضافة لباس جديد
                  </button>
                </div>
              )}

              {selectedCategory && (
                <div className="flex justify-end mb-4">
                  <button 
                    onClick={() => { setEditingItem({ type: selectedCategory } as any); setShowForm(true); }}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-blue-500/20"
                  >
                    <Plus size={20} />
                    إضافة عنصر جديد
                  </button>
                </div>
              )}

              {!selectedCategory ? renderCategoryCards() : renderUniformList()}
            </div>
          )}

          {activeSubTab === 'distributions' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="text-blue-400" />
                  سجل توزيع اللباس
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400 text-sm">
                      <th className="p-4 font-medium">اللباس</th>
                      <th className="p-4 font-medium">المستفيد</th>
                      <th className="p-4 font-medium">الكمية</th>
                      <th className="p-4 font-medium">التاريخ</th>
                      <th className="p-4 font-medium">حالة الدفع</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uniformDistributions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-zinc-500">لا توجد سجلات توزيع</td>
                      </tr>
                    ) : (
                      uniformDistributions.map(dist => (
                        <tr key={dist.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-white font-medium">{dist.uniformName}</td>
                          <td className="p-4 text-zinc-300">{dist.beneficiaryName}</td>
                          <td className="p-4 text-zinc-300">{dist.quantity}</td>
                          <td className="p-4 text-zinc-300">{dist.date}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                              dist.paymentStatus === 'مدفوع' ? 'bg-emerald-500/20 text-emerald-400' :
                              dist.paymentStatus === 'غير مدفوع' ? 'bg-rose-500/20 text-rose-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {dist.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSubTab === 'custody' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ArrowRightLeft className="text-blue-400" />
                  سجل عهدة اللباس
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400 text-sm">
                      <th className="p-4 font-medium">اللباس</th>
                      <th className="p-4 font-medium">المستفيد</th>
                      <th className="p-4 font-medium">الكمية</th>
                      <th className="p-4 font-medium">تاريخ الاستلام</th>
                      <th className="p-4 font-medium">الحالة</th>
                      <th className="p-4 font-medium">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uniformCustody.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-zinc-500">لا توجد سجلات عهدة</td>
                      </tr>
                    ) : (
                      uniformCustody.map(custody => (
                        <tr key={custody.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-white font-medium">{custody.uniformName}</td>
                          <td className="p-4 text-zinc-300">{custody.beneficiaryName}</td>
                          <td className="p-4 text-zinc-300">{custody.quantity}</td>
                          <td className="p-4 text-zinc-300">{custody.issueDate}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                              custody.status === 'تم الإرجاع' ? 'bg-emerald-500/20 text-emerald-400' :
                              custody.status === 'مفقود' ? 'bg-rose-500/20 text-rose-400' :
                              custody.status === 'تالف' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {custody.status}
                            </span>
                          </td>
                          <td className="p-4">
                            {custody.status === 'في العهدة' && (
                              <button 
                                onClick={() => {
                                  if (window.confirm('هل تم إرجاع هذه العهدة؟')) {
                                    setUniformCustody(uniformCustody.map(c => 
                                      c.id === custody.id ? { ...c, status: 'تم الإرجاع', actualReturnDate: new Date().toISOString().split('T')[0] } : c
                                    ));
                                    toast.success('تم إرجاع العهدة بنجاح');
                                  }
                                }}
                                className="text-xs text-emerald-400 hover:underline"
                              >
                                إرجاع
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSubTab === 'records' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ClipboardList className="text-rose-400" />
                  سجل المفقودات والتالف (اللباس)
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {lossRecords.filter(r => r.itemType === 'uniform').length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
                    <AlertTriangle className="mx-auto text-zinc-600 mb-4" size={48} />
                    <p className="text-zinc-500">لا توجد سجلات حوادث حالياً</p>
                  </div>
                ) : (
                  lossRecords.filter(r => r.itemType === 'uniform').map(record => (
                    <motion.div 
                      key={record.id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.01, x: 5 }}
                      className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex items-center justify-between group transition-all hover:bg-white/10 shadow-lg"
                    >
                      <div className="flex items-center gap-5">
                        <div className={`relative p-3 rounded-2xl transition-transform duration-500 group-hover:scale-110 ${record.reason === 'تلف' ? 'text-rose-400' : 'text-amber-400'}`}>
                          <div className={`absolute inset-0 blur-xl opacity-20 ${record.reason === 'تلف' ? 'bg-rose-400' : 'bg-amber-400'}`} />
                          <AlertTriangle size={28} strokeWidth={1.5} className="relative" />
                        </div>
                        <div>
                          <h3 className="text-white font-bold text-lg">{record.itemName}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-zinc-500 text-sm flex items-center gap-1">
                              <Calendar size={14} />
                              {record.date}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-zinc-700" />
                            <span className={`text-sm font-medium ${record.reason === 'تلف' ? 'text-rose-400/80' : 'text-amber-400/80'}`}>
                              {record.reason}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-zinc-700" />
                            <span className="text-zinc-400 text-sm">الكمية: {record.quantity}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          record.status === 'تم التعويض' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                          'bg-white/5 text-zinc-400 border-white/10'
                        }`}>
                          {record.status}
                        </span>
                        <p className="text-[10px] text-zinc-500 font-medium">المسؤول: {record.responsiblePerson}</p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeSubTab === 'reports' && (
            <InventoryReports 
              equipment={[]}
              uniforms={uniforms}
              maintenanceRecords={maintenanceRecords}
            />
          )}

          {activeSubTab === 'instructions' && (
            <InventoryInstructions />
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {viewingItem && (
          <ItemDetailModal 
            item={viewingItem}
            type="uniform"
            onClose={() => setViewingItem(null)}
            onEdit={() => { setEditingItem(viewingItem); setShowForm(true); setViewingItem(null); }}
            onDelete={() => handleDelete(viewingItem.id)}
            onDuplicate={() => { handleDuplicate(viewingItem); setViewingItem(null); }}
          />
        )}
      </AnimatePresence>

      {showForm && (
        <UniformForm 
          initialData={editingItem} 
          onSave={(data) => {
            if (editingItem?.id) {
              setUniforms(uniforms.map(u => u.id === editingItem.id ? { ...data, id: editingItem.id } as Uniform : u));
            } else {
              setUniforms([...uniforms, { ...data, id: Date.now().toString(), uniqueId: generateUniqueId(data.type || 'UN') } as Uniform]);
            }
            setShowForm(false);
            toast.success('تم حفظ اللباس بنجاح');
          }} 
          onCancel={() => setShowForm(false)} 
        />
      )}

      {showDistributeForm && selectedUniform && (
        <DistributeUniformForm
          uniform={selectedUniform}
          members={members}
          activities={activities}
          camps={camps}
          onSave={(distribution) => {
            setUniformDistributions([...uniformDistributions, { ...distribution, id: Date.now().toString() }]);
            
            // If paid, create a financial transaction
            if (distribution.paymentStatus === 'مدفوع') {
               onAddTransaction({
                 id: `TRN-${Date.now()}-UNI`,
                 memberId: distribution.beneficiaryId,
                 memberName: distribution.beneficiaryName,
                 type: TransactionType.TreasuryIncome,
                 amount: selectedUniform.price * distribution.quantity,
                 date: distribution.date,
                 destination: 'الخزينة النقدية',
                 reference: `UNI-${Date.now().toString().slice(-4)}`,
                 category: 'بيع لباس كشفي',
                 notes: `بيع ${distribution.quantity} ${selectedUniform.name} (${distribution.size})`,
                 status: 'transferred'
               });
               toast.success('تم تسجيل المداخيل في قسم المالية');
            }
            
            setShowDistributeForm(false);
            toast.success('تم توزيع اللباس بنجاح');
          }}
          onCancel={() => setShowDistributeForm(false)}
        />
      )}

      {showCustodyForm && selectedUniform && (
        <UniformCustodyForm
          uniform={selectedUniform}
          members={members}
          onSave={(custody) => {
            setUniformCustody([...uniformCustody, { ...custody, id: Date.now().toString() }]);
            setShowCustodyForm(false);
            toast.success('تم تسجيل العهدة بنجاح');
          }}
          onCancel={() => setShowCustodyForm(false)}
        />
      )}

      {showLossForm && selectedUniform && (
        <LossRecordForm
          itemId={selectedUniform.id}
          itemName={selectedUniform.name}
          itemType="uniform"
          members={members}
          onSave={(record) => {
            setLossRecords([...lossRecords, { ...record, id: Date.now().toString() }]);
            // Update uniform quantity if it's a permanent loss or damage
            if (record.reason === 'تلف' || record.reason === 'فقدان' || record.reason === 'سرقة') {
              setUniforms(uniforms.map(u => 
                u.id === selectedUniform.id 
                  ? { 
                      ...u, 
                      quantity: u.quantity - record.quantity,
                      status: record.reason === 'تلف' ? 'تالف' : u.status
                    } 
                  : u
              ));
            }
            setShowLossForm(false);
            toast.success('تم تسجيل الحادثة بنجاح');
          }}
          onCancel={() => setShowLossForm(false)}
        />
      )}
    </div>
  );
};

const SubTabButton = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button
    onClick={onClick}
    className={`
      relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap overflow-hidden
      ${active 
        ? 'text-blue-400' 
        : 'text-zinc-400 hover:text-white hover:bg-white/5'}
    `}
  >
    {active && (
      <motion.div 
        layoutId="activeSubTabUn" 
        className="absolute inset-0 bg-blue-500/20 border border-blue-500/30 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.2)]" 
        initial={false}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    )}
    <Icon size={18} className="relative z-10" />
    <span className="relative z-10">{label}</span>
  </button>
);

// --- Sub Components ---

const UniformForm: React.FC<{ initialData: Uniform | null, onSave: (data: Partial<Uniform>) => void, onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Uniform>>(initialData || {
    name: '',
    type: 'قميص كشفي',
    size: '',
    color: '',
    quantity: 1,
    price: 0,
    status: 'جديد',
    location: '',
    notes: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    supplier: ''
  });

  const types = ['قميص كشفي', 'قبعة', 'منديل', 'حزام', 'شارات', 'لباس رسمي', 'أخرى'];
  const statuses = ['جديد', 'مستعمل - حالة جيدة', 'يحتاج صيانة', 'تالف'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 sticky top-0 z-10">
          <h3 className="text-xl font-bold text-white">
            {initialData ? 'تعديل بيانات اللباس' : 'إضافة لباس جديد'}
          </h3>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">اسم اللباس</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">النوع</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50">
                {types.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المقاس (اختياري)</label>
              <input type="text" value={formData.size || ''} onChange={e => setFormData({...formData, size: e.target.value})} placeholder="مثال: S, M, L, 40" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">اللون (اختياري)</label>
              <input type="text" value={formData.color || ''} onChange={e => setFormData({...formData, color: e.target.value})} placeholder="مثال: بني، أبيض" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية الإجمالية</label>
              <input type="number" min="1" required value={formData.quantity || ''} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">السعر (د.ج)</label>
              <input type="number" min="0" required value={formData.price || ''} onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الحالة</label>
              <select value={formData.status || 'جديد'} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50">
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">مكان التخزين (اختياري)</label>
              <input type="text" value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="مثال: الخزانة 2" className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الشراء</label>
              <input type="date" required value={formData.purchaseDate} onChange={e => setFormData({...formData, purchaseDate: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المورد (اختياري)</label>
              <input type="text" value={formData.supplier || ''} onChange={e => setFormData({...formData, supplier: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">ملاحظات (اختياري)</label>
              <textarea value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" rows={2}></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition-colors font-medium shadow-lg shadow-blue-500/20">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const UniformCustodyForm: React.FC<{ uniform: Uniform, members: Member[], onSave: (data: Omit<UniformCustody, 'id'>) => void, onCancel: () => void }> = ({ uniform, members, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Omit<UniformCustody, 'id'>>({
    uniformId: uniform.id,
    uniformName: uniform.name,
    beneficiaryId: '',
    beneficiaryName: '',
    quantity: 1,
    issueDate: new Date().toISOString().split('T')[0],
    status: 'في العهدة',
    notes: ''
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">تسجيل عهدة لباس: {uniform.name}</h3>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المستفيد (قائد أو كشاف)</label>
              <select 
                required
                value={formData.beneficiaryId} 
                onChange={(e) => {
                  const member = members.find(m => m.id === e.target.value);
                  setFormData({...formData, beneficiaryId: e.target.value, beneficiaryName: member?.fullName || ''});
                }} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">اختر المستفيد...</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.fullName} ({m.role})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية</label>
              <input 
                type="number" min="1" required 
                value={formData.quantity || ''} 
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الاستلام</label>
              <input 
                type="date" required 
                value={formData.issueDate} 
                onChange={e => setFormData({...formData, issueDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الإرجاع المتوقع (اختياري)</label>
              <input 
                type="date" 
                value={formData.expectedReturnDate || ''} 
                onChange={e => setFormData({...formData, expectedReturnDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">ملاحظات</label>
              <textarea 
                value={formData.notes || ''} 
                onChange={e => setFormData({...formData, notes: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50"
                rows={2}
              ></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition-colors font-medium shadow-lg shadow-blue-500/20">حفظ</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DistributeUniformForm: React.FC<{ uniform: Uniform, members: Member[], activities: Activity[], camps: Camp[], onSave: (data: Omit<UniformDistribution, 'id'>) => void, onCancel: () => void }> = ({ uniform, members, activities, camps, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Omit<UniformDistribution, 'id'>>({
    uniformId: uniform.id,
    uniformName: uniform.name,
    beneficiaryType: 'كشاف',
    beneficiaryId: '',
    beneficiaryName: '',
    unit: '',
    size: uniform.size || '',
    quantity: 1,
    date: new Date().toISOString().split('T')[0],
    paymentStatus: 'مدفوع',
    activityId: '',
    campId: ''
  });

  const filteredBeneficiaries = () => {
    if (formData.beneficiaryType === 'كشاف') return members.filter(m => m.role === 'كشاف');
    if (formData.beneficiaryType === 'قائد') return members.filter(m => m.role === 'قائد');
    if (formData.beneficiaryType === 'نشاط') return activities;
    if (formData.beneficiaryType === 'مخيم') return camps;
    return [];
  };

  const handleBeneficiaryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    let name = '';
    let unit = '';
    let activityId = '';
    let campId = '';

    if (formData.beneficiaryType === 'كشاف' || formData.beneficiaryType === 'قائد') {
      const member = members.find(m => m.id === id);
      if (member) {
        name = member.fullName;
        unit = member.unit || 'غير محدد';
      }
    } else if (formData.beneficiaryType === 'نشاط') {
      const activity = activities.find(a => a.id === id);
      if (activity) {
        name = activity.name;
        activityId = activity.id;
      }
    } else if (formData.beneficiaryType === 'مخيم') {
      const camp = camps.find(c => c.id === id);
      if (camp) {
        name = camp.name;
        campId = camp.id;
      }
    }

    setFormData({
      ...formData,
      beneficiaryId: id,
      beneficiaryName: name,
      unit,
      activityId,
      campId
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">توزيع لباس: {uniform.name}</h3>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">نوع المستفيد</label>
              <select 
                value={formData.beneficiaryType} 
                onChange={e => setFormData({...formData, beneficiaryType: e.target.value as any, beneficiaryId: '', beneficiaryName: '', activityId: '', campId: ''})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="كشاف">كشاف</option>
                <option value="قائد">قائد</option>
                <option value="نشاط">نشاط</option>
                <option value="مخيم">مخيم</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المستفيد</label>
              <select 
                required
                value={formData.beneficiaryId} 
                onChange={handleBeneficiaryChange} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">اختر المستفيد...</option>
                {filteredBeneficiaries().map((b: any) => (
                  <option key={b.id} value={b.id}>{b.fullName || b.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المقاس</label>
              <input 
                type="text"
                value={formData.size} 
                onChange={e => setFormData({...formData, size: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
                placeholder="مثال: S, M, L"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية</label>
              <input 
                type="number" min="1" required 
                value={formData.quantity || ''} 
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ التوزيع</label>
              <input 
                type="date" required 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">حالة الدفع</label>
              <select 
                value={formData.paymentStatus} 
                onChange={e => setFormData({...formData, paymentStatus: e.target.value as any})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              >
                <option value="مدفوع">مدفوع ({uniform.price * formData.quantity} د.ج)</option>
                <option value="غير مدفوع">غير مدفوع</option>
                <option value="مدعوم من الفوج">مدعوم من الفوج</option>
              </select>
            </div>
          </div>
          
          {formData.paymentStatus === 'مدفوع' && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3 mt-4">
              <CheckCircle2 className="text-emerald-400 mt-0.5" size={20} />
              <div>
                <p className="text-emerald-400 font-medium text-sm">سيتم تسجيل العملية في قسم المالية</p>
                <p className="text-emerald-400/70 text-xs mt-1">
                  مبلغ {uniform.price * formData.quantity} د.ج سيضاف إلى مداخيل الخزينة النقدية.
                </p>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-colors font-medium shadow-lg shadow-emerald-500/20">تأكيد التوزيع</button>
          </div>
        </form>
      </div>
    </div>
  );
};
