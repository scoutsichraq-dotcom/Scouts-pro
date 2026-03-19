import React, { useState } from 'react';
import { Equipment, EquipmentStatus, Member, Activity, Camp, BorrowRecord, LossRecord, BorrowStatus, Role, MaintenanceRecord, FinancialTransaction } from '../types';
import { Plus, Search, Filter, Edit2, Trash2, Package, Tent, Utensils, Flame, Link, Flag, Wrench, ChevronRight, Copy, Eye, Users, AlertTriangle, BookOpen, ClipboardList, ArrowRightLeft, FileText, CheckCircle2, XCircle, Calendar } from 'lucide-react';
import { CategoryCard } from './CategoryCard';
import { StatCard } from './StatCard';
import { ItemDetailModal } from './ItemDetailModal';
import { LossRecordForm } from './LossRecordForm';
import { InventoryInstructions } from './InventoryInstructions';
import { BorrowingList } from './BorrowingList';
import { MaintenanceList } from './MaintenanceList';
import { InventoryReports } from './InventoryReports';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface Props {
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  members: Member[];
  activities?: Activity[];
  camps?: Camp[];
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  lossRecords: LossRecord[];
  setLossRecords: React.Dispatch<React.SetStateAction<LossRecord[]>>;
  maintenanceRecords: MaintenanceRecord[];
  setMaintenanceRecords: React.Dispatch<React.SetStateAction<MaintenanceRecord[]>>;
  onAddTransaction: (t: FinancialTransaction) => void;
}

const generateUniqueId = (category: string) => {
  const prefix = category.substring(0, 2).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${random}`;
};

const CATEGORIES = [
  { id: 'خيام', name: 'الخيام', icon: Tent, color: 'from-emerald-500 to-teal-600' },
  { id: 'أواني الطبخ', name: 'أواني الطبخ', icon: Utensils, color: 'from-orange-500 to-red-600' },
  { id: 'مواقد', name: 'مواقد', icon: Flame, color: 'from-rose-500 to-pink-600' },
  { id: 'حبال', name: 'الحبال', icon: Link, color: 'from-blue-500 to-indigo-600' },
  { id: 'أعلام', name: 'الأعلام', icon: Flag, color: 'from-violet-500 to-purple-600' },
  { id: 'معدات الأنشطة', name: 'أدوات الأنشطة', icon: Wrench, color: 'from-amber-500 to-orange-600' },
  { id: 'معدات المخيمات', name: 'معدات المخيمات', icon: Package, color: 'from-cyan-500 to-blue-600' },
  { id: 'أخرى', name: 'أخرى', icon: Package, color: 'from-zinc-500 to-gray-600' },
];

export const EquipmentList: React.FC<Props> = ({ 
  equipment, setEquipment, members, activities = [], camps = [], 
  borrowRecords, setBorrowRecords, lossRecords, setLossRecords,
  maintenanceRecords, setMaintenanceRecords, onAddTransaction
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'borrowing' | 'maintenance' | 'records' | 'reports' | 'instructions'>('inventory');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [showBorrowForm, setShowBorrowForm] = useState(false);
  const [showLossForm, setShowLossForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [viewingItem, setViewingItem] = useState<Equipment | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);

  const filteredEquipment = equipment.filter(item => {
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         (item.uniqueId && item.uniqueId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesCategory && matchesSearch && matchesStatus;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العتاد؟')) {
      setEquipment(equipment.filter(e => e.id !== id));
    }
  };

  const handleDuplicate = (item: Equipment) => {
    const newItem: Equipment = {
      ...item,
      id: Date.now().toString(),
      uniqueId: generateUniqueId(item.category),
      name: `${item.name} (نسخة)`,
      availableQuantity: item.quantity
    };
    setEquipment([...equipment, newItem]);
    toast.success('تم تكرار العنصر بنجاح');
  };

  const renderCategoryCards = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {CATEGORIES.map(cat => {
          const catEquipment = equipment.filter(e => e.category === cat.id);
          const totalCount = catEquipment.reduce((sum, e) => sum + e.quantity, 0);
          const availableCount = catEquipment.reduce((sum, e) => sum + e.availableQuantity, 0);
          const borrowedCount = totalCount - availableCount;
          const damagedCount = catEquipment.filter(e => e.status === EquipmentStatus.DAMAGED).reduce((sum, e) => sum + e.quantity, 0);

          return (
            <CategoryCard
              key={cat.id}
              title={cat.name}
              icon={cat.icon}
              totalCount={totalCount}
              availableCount={availableCount}
              borrowedCount={borrowedCount}
              damagedCount={damagedCount}
              colorClass={cat.color}
              onClick={() => setSelectedCategory(cat.id)}
            />
          );
        })}
      </div>
    );
  };

  const renderEquipmentList = () => {
    const categoryInfo = CATEGORIES.find(c => c.id === selectedCategory);
    const catEquipment = equipment.filter(e => e.category === selectedCategory);
    const totalCount = catEquipment.reduce((sum, e) => sum + e.quantity, 0);
    const availableCount = catEquipment.reduce((sum, e) => sum + e.availableQuantity, 0);
    const borrowedCount = totalCount - availableCount;
    const damagedCount = catEquipment.filter(e => e.status === EquipmentStatus.DAMAGED).reduce((sum, e) => sum + e.quantity, 0);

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
              {categoryInfo && <categoryInfo.icon className="text-emerald-400" />}
              {categoryInfo?.name || selectedCategory}
            </h2>
            <p className="text-zinc-400 text-sm mt-1">إدارة عناصر هذا الصنف</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            label="إجمالي الكمية" 
            value={totalCount} 
            icon={Package} 
            colorClass="from-zinc-500 to-zinc-700" 
          />
          <StatCard 
            label="الكمية المتوفرة" 
            value={availableCount} 
            icon={CheckCircle2} 
            colorClass="from-emerald-500 to-teal-500" 
          />
          <StatCard 
            label="الكمية المعارة" 
            value={borrowedCount} 
            icon={ArrowRightLeft} 
            colorClass="from-blue-500 to-indigo-500" 
          />
          <StatCard 
            label="الكمية التالفة" 
            value={damagedCount} 
            icon={XCircle} 
            colorClass="from-rose-500 to-orange-500" 
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input 
              type="text" 
              placeholder="بحث في هذا الصنف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2 pr-10 pl-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-black/20 border border-white/10 rounded-xl py-2 pr-10 pl-8 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none"
            >
              <option value="all">جميع الحالات</option>
              {Object.values(EquipmentStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400 text-sm">
                <th className="p-4 font-medium">الرمز</th>
                <th className="p-4 font-medium">اسم العتاد</th>
                <th className="p-4 font-medium">الكمية المتوفرة</th>
                <th className="p-4 font-medium">الحالة</th>
                <th className="p-4 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredEquipment.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    لا يوجد عتاد مطابق للبحث
                  </td>
                </tr>
              ) : (
                filteredEquipment.map((item) => (
                  <tr 
                    key={item.id} 
                    onClick={() => setViewingItem(item)}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <td className="p-4 text-zinc-500 font-mono text-xs">{item.uniqueId || '-'}</td>
                    <td className="p-4 text-white font-medium">{item.name}</td>
                    <td className="p-4 text-zinc-300">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${item.availableQuantity > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {item.availableQuantity} / {item.quantity}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                        item.status === EquipmentStatus.NEW ? 'bg-blue-500/20 text-blue-400' :
                        item.status === EquipmentStatus.GOOD ? 'bg-emerald-500/20 text-emerald-400' :
                        item.status === EquipmentStatus.NEEDS_MAINTENANCE ? 'bg-amber-500/20 text-amber-400' :
                        'bg-rose-500/20 text-rose-400'
                      }`}>
                        {item.status}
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
                        onClick={() => { setSelectedEquipment(item); setShowBorrowForm(true); }}
                        className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                        title="إعارة العتاد"
                        disabled={item.availableQuantity <= 0}
                      >
                        <Users size={18} />
                      </button>
                      <button 
                        onClick={() => { setSelectedEquipment(item); setShowLossForm(true); }}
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
                ))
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
          icon={Package} 
          label="المخزون" 
        />
        <SubTabButton 
          active={activeSubTab === 'borrowing'} 
          onClick={() => setActiveSubTab('borrowing')} 
          icon={ArrowRightLeft} 
          label="الإعارات والعهدة" 
        />
        <SubTabButton 
          active={activeSubTab === 'maintenance'} 
          onClick={() => setActiveSubTab('maintenance')} 
          icon={Wrench} 
          label="الصيانة" 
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
                    <Package className="text-emerald-400" />
                    أصناف العتاد الكشفي
                  </h2>
                  <button 
                    onClick={() => { setEditingItem(null); setShowForm(true); }}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    <Plus size={20} />
                    إضافة عتاد جديد
                  </button>
                </div>
              )}

              {selectedCategory && (
                <div className="flex justify-end mb-4">
                  <button 
                    onClick={() => { setEditingItem({ category: selectedCategory } as any); setShowForm(true); }}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    <Plus size={20} />
                    إضافة عنصر جديد
                  </button>
                </div>
              )}

              {!selectedCategory ? renderCategoryCards() : renderEquipmentList()}
            </div>
          )}

          {activeSubTab === 'borrowing' && (
            <BorrowingList 
              borrowRecords={borrowRecords}
              setBorrowRecords={setBorrowRecords}
              equipment={equipment}
              setEquipment={setEquipment}
            />
          )}

          {activeSubTab === 'maintenance' && (
            <MaintenanceList 
              equipment={equipment} 
              setEquipment={setEquipment}
              maintenanceRecords={maintenanceRecords}
              setMaintenanceRecords={setMaintenanceRecords}
              onAddTransaction={onAddTransaction}
            />
          )}

          {activeSubTab === 'records' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ClipboardList className="text-rose-400" />
                  سجل المفقودات والتالف
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {lossRecords.filter(r => r.itemType === 'equipment').length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
                    <AlertTriangle className="mx-auto text-zinc-600 mb-4" size={48} />
                    <p className="text-zinc-500">لا توجد سجلات حوادث حالياً</p>
                  </div>
                ) : (
                  lossRecords.filter(r => r.itemType === 'equipment').map(record => (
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
              equipment={equipment}
              uniforms={[]}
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
            type="equipment"
            onClose={() => setViewingItem(null)}
            onEdit={() => { setEditingItem(viewingItem); setShowForm(true); setViewingItem(null); }}
            onDelete={() => handleDelete(viewingItem.id)}
            onDuplicate={() => { handleDuplicate(viewingItem); setViewingItem(null); }}
          />
        )}
      </AnimatePresence>

      {showForm && (
        <EquipmentForm 
          initialData={editingItem} 
          onSave={(data) => {
            if (editingItem?.id) {
              setEquipment(equipment.map(e => e.id === editingItem.id ? { ...data, id: editingItem.id } as Equipment : e));
            } else {
              setEquipment([...equipment, { ...data, id: Date.now().toString(), uniqueId: generateUniqueId(data.category || 'EQ') } as Equipment]);
            }
            setShowForm(false);
            toast.success('تم حفظ العتاد بنجاح');
          }} 
          onCancel={() => setShowForm(false)} 
        />
      )}

      {showBorrowForm && selectedEquipment && (
        <BorrowEquipmentForm
          equipment={selectedEquipment}
          members={members}
          activities={activities}
          camps={camps}
          onSave={(record) => {
            setBorrowRecords([...borrowRecords, { ...record, id: Date.now().toString() }]);
            setEquipment(equipment.map(e => 
              e.id === selectedEquipment.id 
                ? { ...e, availableQuantity: e.availableQuantity - record.quantity } 
                : e
            ));
            setShowBorrowForm(false);
            toast.success('تم تسجيل الإعارة بنجاح');
          }}
          onCancel={() => setShowBorrowForm(false)}
        />
      )}

      {showLossForm && selectedEquipment && (
        <LossRecordForm
          itemId={selectedEquipment.id}
          itemName={selectedEquipment.name}
          itemType="equipment"
          members={members}
          onSave={(record) => {
            setLossRecords([...lossRecords, { ...record, id: Date.now().toString() }]);
            // Update equipment quantity if it's a permanent loss or damage
            if (record.reason === 'تلف' || record.reason === 'فقدان' || record.reason === 'سرقة') {
              setEquipment(equipment.map(e => 
                e.id === selectedEquipment.id 
                  ? { 
                      ...e, 
                      quantity: e.quantity - record.quantity,
                      availableQuantity: Math.max(0, e.availableQuantity - record.quantity),
                      status: record.reason === 'تلف' ? EquipmentStatus.DAMAGED : e.status
                    } 
                  : e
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
        ? 'text-emerald-400' 
        : 'text-zinc-400 hover:text-white hover:bg-white/5'}
    `}
  >
    {active && (
      <motion.div 
        layoutId="activeSubTabEq" 
        className="absolute inset-0 bg-emerald-500/20 border border-emerald-500/30 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]" 
        initial={false}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    )}
    <Icon size={18} className="relative z-10" />
    <span className="relative z-10">{label}</span>
  </button>
);

// --- Sub Components ---

const BorrowEquipmentForm: React.FC<{ 
  equipment: Equipment, 
  members: Member[], 
  activities: Activity[], 
  camps: Camp[], 
  onSave: (data: any) => void, 
  onCancel: () => void 
}> = ({ equipment, members, activities, camps, onSave, onCancel }) => {
  const [formData, setFormData] = useState<any>({
    equipmentId: equipment.id,
    equipmentName: equipment.name,
    beneficiaryType: 'كشاف',
    beneficiaryId: '',
    beneficiaryName: '',
    quantity: 1,
    borrowDate: new Date().toISOString().split('T')[0],
    expectedReturnDate: '',
    status: BorrowStatus.BORROWED,
    activityId: '',
    campId: '',
    responsibleName: ''
  });

  const filteredBeneficiaries = () => {
    if (formData.beneficiaryType === 'كشاف') return members.filter(m => m.role === Role.Scout);
    if (formData.beneficiaryType === 'قائد') return members.filter(m => m.role === Role.Leader);
    if (formData.beneficiaryType === 'نشاط') return activities;
    if (formData.beneficiaryType === 'مخيم') return camps;
    return [];
  };

  const handleBeneficiaryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    let name = '';
    let activityId = '';
    let campId = '';

    if (formData.beneficiaryType === 'كشاف' || formData.beneficiaryType === 'قائد') {
      const member = members.find(m => m.id === id);
      if (member) name = member.fullName;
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

    setFormData({ ...formData, beneficiaryId: id, beneficiaryName: name, activityId, campId });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">إعارة عتاد: {equipment.name}</h3>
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
                  <option key={b.id} value={b.id}>{b.fullName || b.title}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية</label>
              <input 
                type="number" min="1" max={equipment.availableQuantity} required 
                value={formData.quantity} 
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الإعارة</label>
              <input 
                type="date" required 
                value={formData.borrowDate} 
                onChange={e => setFormData({...formData, borrowDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition-colors font-medium shadow-lg shadow-blue-500/20">تأكيد الإعارة</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface FormProps {
  initialData: Equipment | null;
  onSave: (data: Partial<Equipment>) => void;
  onCancel: () => void;
}

const EquipmentForm: React.FC<FormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Equipment>>(initialData || {
    name: '',
    category: 'خيام',
    size: '',
    color: '',
    quantity: 1,
    availableQuantity: 1,
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    price: 0,
    status: EquipmentStatus.NEW,
    location: '',
    notes: ''
  });

  const categories = ['خيام', 'أواني الطبخ', 'مواقد', 'حبال', 'أعلام', 'معدات الأنشطة', 'معدات المخيمات', 'أخرى'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Ensure available quantity doesn't exceed total quantity
    const finalData = {
      ...formData,
      availableQuantity: Math.min(formData.availableQuantity || formData.quantity || 0, formData.quantity || 0)
    };
    onSave(finalData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 sticky top-0 z-10">
          <h3 className="text-xl font-bold text-white">
            {initialData ? 'تعديل بيانات العتاد' : 'إضافة عتاد جديد'}
          </h3>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">اسم العتاد</label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الفئة</label>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">المقاس (اختياري)</label>
              <input 
                type="text" 
                value={formData.size || ''}
                onChange={e => setFormData({...formData, size: e.target.value})}
                placeholder="مثال: 4 أشخاص، 3x3 متر"
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">اللون (اختياري)</label>
              <input 
                type="text" 
                value={formData.color || ''}
                onChange={e => setFormData({...formData, color: e.target.value})}
                placeholder="مثال: أخضر، أزرق"
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية الإجمالية</label>
              <input 
                type="number" 
                min="1"
                required
                value={formData.quantity || ''}
                onChange={e => {
                  const q = parseInt(e.target.value) || 0;
                  setFormData({...formData, quantity: q, availableQuantity: initialData ? formData.availableQuantity : q});
                }}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية المتوفرة حالياً</label>
              <input 
                type="number" 
                min="0"
                max={formData.quantity || 0}
                required
                value={formData.availableQuantity || ''}
                onChange={e => setFormData({...formData, availableQuantity: parseInt(e.target.value) || 0})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الرقم التسلسلي (اختياري)</label>
              <input 
                type="text" 
                value={formData.serialNumber}
                onChange={e => setFormData({...formData, serialNumber: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الشراء</label>
              <input 
                type="date" 
                required
                value={formData.purchaseDate}
                onChange={e => setFormData({...formData, purchaseDate: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">السعر (د.ج)</label>
              <input 
                type="number" 
                min="0"
                required
                value={formData.price}
                onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الحالة</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as EquipmentStatus})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              >
                {Object.values(EquipmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">مكان التخزين</label>
              <input 
                type="text" 
                required
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
                placeholder="مثال: الخزانة 3، الرف 2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">ملاحظات</label>
              <textarea 
                rows={3}
                value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              ></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button 
              type="button"
              onClick={onCancel}
              className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium"
            >
              إلغاء
            </button>
            <button 
              type="submit"
              className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-colors font-medium shadow-lg shadow-emerald-500/20"
            >
              حفظ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
