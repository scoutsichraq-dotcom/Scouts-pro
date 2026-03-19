import React, { useState } from 'react';
import { MaintenanceRecord, Equipment, EquipmentStatus, FinancialTransaction, TransactionType } from '../types';
import { Plus, Search, Wrench, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  maintenanceRecords: MaintenanceRecord[];
  setMaintenanceRecords: React.Dispatch<React.SetStateAction<MaintenanceRecord[]>>;
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  onAddTransaction: (t: FinancialTransaction) => void;
}

export const MaintenanceList: React.FC<Props> = ({ maintenanceRecords, setMaintenanceRecords, equipment, setEquipment, onAddTransaction }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MaintenanceRecord | null>(null);

  const filteredRecords = maintenanceRecords.filter(item => 
    item.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.maintainer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف سجل الصيانة هذا؟')) {
      setMaintenanceRecords(maintenanceRecords.filter(r => r.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <div className="p-2 bg-rose-500/20 rounded-xl border border-rose-500/30">
            <Wrench className="text-rose-400" size={24} />
          </div>
          إدارة صيانة العتاد
        </h2>
        <button 
          onClick={() => { setEditingItem(null); setShowForm(true); }}
          className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 hover:scale-105 font-bold"
        >
          <Plus size={20} />
          تسجيل صيانة جديدة
        </button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
        <input 
          type="text" 
          placeholder="بحث عن عملية صيانة..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-96 bg-black/20 border border-white/10 rounded-xl py-2 pr-10 pl-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-zinc-400 text-sm">
              <th className="p-4 font-medium">العتاد</th>
              <th className="p-4 font-medium">نوع الصيانة</th>
              <th className="p-4 font-medium">تاريخ الصيانة</th>
              <th className="p-4 font-medium">التكلفة (د.ج)</th>
              <th className="p-4 font-medium">الجهة القائمة بالصيانة</th>
              <th className="p-4 font-medium">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  لا توجد عمليات صيانة مطابقة للبحث
                </td>
              </tr>
            ) : (
              filteredRecords.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white font-medium">{item.equipmentName}</td>
                  <td className="p-4 text-zinc-300">{item.type}</td>
                  <td className="p-4 text-zinc-300">{item.date}</td>
                  <td className="p-4 text-zinc-300 font-bold">{item.cost}</td>
                  <td className="p-4 text-zinc-300">{item.maintainer}</td>
                  <td className="p-4 flex items-center gap-2">
                    <button 
                      onClick={() => { setEditingItem(item); setShowForm(true); }}
                      className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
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

      {showForm && (
        <MaintenanceForm 
          initialData={editingItem}
          equipment={equipment}
          onSave={(data) => {
            if (editingItem) {
              setMaintenanceRecords(maintenanceRecords.map(r => r.id === editingItem.id ? { ...data, id: editingItem.id } as MaintenanceRecord : r));
            } else {
              setMaintenanceRecords([...maintenanceRecords, { ...data, id: Date.now().toString() } as MaintenanceRecord]);
              
              // If new maintenance, update equipment status to GOOD if it was NEEDS_MAINTENANCE
              const eq = equipment.find(e => e.id === data.equipmentId);
              if (eq && eq.status === EquipmentStatus.NEEDS_MAINTENANCE) {
                 setEquipment(equipment.map(e => e.id === eq.id ? { ...e, status: EquipmentStatus.GOOD } : e));
              }

              // Add financial transaction
              if (data.cost && data.cost > 0) {
                onAddTransaction({
                  id: `TRN-${Date.now()}-MNT`,
                  memberName: 'قسم العتاد',
                  type: TransactionType.TreasuryExpense,
                  amount: data.cost,
                  date: data.date || new Date().toISOString().split('T')[0],
                  destination: data.maintainer || 'صيانة خارجية',
                  reference: `MNT-${Date.now().toString().slice(-4)}`,
                  category: 'صيانة عتاد',
                  notes: `صيانة: ${data.equipmentName} - ${data.type}`,
                  status: 'transferred'
                });
                toast.success('تم تسجيل مصاريف الصيانة في قسم المالية');
              }
            }
            setShowForm(false);
            toast.success('تم حفظ سجل الصيانة بنجاح');
          }} 
          onCancel={() => setShowForm(false)} 
        />
      )}
    </div>
  );
};

// --- Sub Components ---

const MaintenanceForm: React.FC<{ initialData: MaintenanceRecord | null, equipment: Equipment[], onSave: (data: Partial<MaintenanceRecord>) => void, onCancel: () => void }> = ({ initialData, equipment, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<MaintenanceRecord>>(initialData || {
    equipmentId: equipment.length > 0 ? equipment[0].id : '',
    equipmentName: equipment.length > 0 ? equipment[0].name : '',
    type: 'إصلاح',
    date: new Date().toISOString().split('T')[0],
    cost: 0,
    maintainer: '',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">
            {initialData ? 'تعديل سجل الصيانة' : 'تسجيل صيانة جديدة'}
          </h3>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">العتاد</label>
              <select 
                required
                value={formData.equipmentId}
                onChange={e => {
                  const eq = equipment.find(x => x.id === e.target.value);
                  setFormData({...formData, equipmentId: eq?.id, equipmentName: eq?.name});
                }}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50"
              >
                {equipment.length === 0 && <option value="">لا يوجد عتاد مسجل</option>}
                {equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.status})</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">نوع الصيانة</label>
              <input 
                type="text" required 
                value={formData.type} 
                onChange={e => setFormData({...formData, type: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
                placeholder="مثال: خياطة، تلحيم، تنظيف..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الصيانة</label>
              <input 
                type="date" required 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">التكلفة (د.ج)</label>
              <input 
                type="number" min="0" required 
                value={formData.cost} 
                onChange={e => setFormData({...formData, cost: parseFloat(e.target.value)})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الجهة القائمة بالصيانة</label>
              <input 
                type="text" required 
                value={formData.maintainer} 
                onChange={e => setFormData({...formData, maintainer: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50" 
                placeholder="اسم المحل أو الشخص"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">ملاحظات</label>
              <textarea 
                rows={3}
                value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-rose-500/50"
              ></textarea>
            </div>
          </div>
          
          {!initialData && formData.cost! > 0 && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3 mt-4">
              <CheckCircle2 className="text-emerald-400 mt-0.5" size={20} />
              <div>
                <p className="text-emerald-400 font-medium text-sm">سيتم تسجيل العملية في قسم المالية</p>
                <p className="text-emerald-400/70 text-xs mt-1">
                  مبلغ {formData.cost} د.ج سيخصم من الخزينة النقدية كمصاريف صيانة.
                </p>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" disabled={equipment.length === 0} className="px-6 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white transition-colors font-medium shadow-lg shadow-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed">حفظ السجل</button>
          </div>
        </form>
      </div>
    </div>
  );
};
