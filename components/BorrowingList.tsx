import React, { useState } from 'react';
import { BorrowRecord, BorrowStatus, Equipment, EquipmentStatus } from '../types';
import { Plus, Search, ArrowRightLeft, ArrowLeftRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
}

export const BorrowingList: React.FC<Props> = ({ borrowRecords, setBorrowRecords, equipment, setEquipment }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<BorrowRecord | null>(null);

  const filteredRecords = borrowRecords.filter(item => 
    item.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.beneficiaryName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 rounded-xl border border-amber-500/30">
            <ArrowRightLeft className="text-amber-400" size={24} />
          </div>
          إدارة الإعارة والاسترجاع
        </h2>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-105 font-bold"
        >
          <Plus size={20} />
          إعارة عتاد جديد
        </button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
        <input 
          type="text" 
          placeholder="بحث عن عملية إعارة..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-96 bg-black/20 border border-white/10 rounded-xl py-2 pr-10 pl-4 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-zinc-400 text-sm">
              <th className="p-4 font-medium">العتاد</th>
              <th className="p-4 font-medium">الكمية</th>
              <th className="p-4 font-medium">المستفيد</th>
              <th className="p-4 font-medium">تاريخ الإعارة</th>
              <th className="p-4 font-medium">تاريخ الإرجاع المتوقع</th>
              <th className="p-4 font-medium">الحالة</th>
              <th className="p-4 font-medium">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-zinc-500">
                  لا توجد عمليات إعارة مطابقة للبحث
                </td>
              </tr>
            ) : (
              filteredRecords.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white font-medium">{item.equipmentName}</td>
                  <td className="p-4 text-zinc-300">{item.quantity}</td>
                  <td className="p-4 text-zinc-300">
                    <div className="flex flex-col">
                      <span>{item.beneficiaryName}</span>
                      <span className="text-xs text-zinc-500">{item.beneficiaryType}</span>
                    </div>
                  </td>
                  <td className="p-4 text-zinc-300">{item.borrowDate}</td>
                  <td className="p-4 text-zinc-300">{item.expectedReturnDate}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                      item.status === BorrowStatus.BORROWED ? 'bg-amber-500/20 text-amber-400' :
                      item.status === BorrowStatus.RETURNED ? 'bg-emerald-500/20 text-emerald-400' :
                      'bg-rose-500/20 text-rose-400'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {item.status !== BorrowStatus.RETURNED && (
                      <button 
                        onClick={() => { setSelectedRecord(item); setShowReturnForm(true); }}
                        className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium border border-emerald-500/20 hover:border-emerald-500/40"
                      >
                        <ArrowLeftRight size={16} />
                        استرجاع
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <BorrowForm 
          equipment={equipment}
          onSave={(data) => {
            setBorrowRecords([...borrowRecords, { ...data, id: Date.now().toString() } as BorrowRecord]);
            
            // Update available quantity
            const eq = equipment.find(e => e.id === data.equipmentId);
            if (eq) {
              setEquipment(equipment.map(e => e.id === eq.id ? { ...e, availableQuantity: e.availableQuantity - (data.quantity || 0) } : e));
            }
            
            setShowForm(false);
            toast.success('تم تسجيل عملية الإعارة بنجاح');
          }} 
          onCancel={() => setShowForm(false)} 
        />
      )}

      {showReturnForm && selectedRecord && (
        <ReturnForm
          record={selectedRecord}
          onSave={(data) => {
            // Update borrow record
            setBorrowRecords(borrowRecords.map(r => r.id === selectedRecord.id ? { ...r, ...data, status: BorrowStatus.RETURNED } : r));
            
            // Update equipment available quantity and status
            const eq = equipment.find(e => e.id === selectedRecord.equipmentId);
            if (eq) {
              setEquipment(equipment.map(e => e.id === eq.id ? { 
                ...e, 
                availableQuantity: e.availableQuantity + selectedRecord.quantity,
                status: data.conditionAfterReturn || e.status
              } : e));
            }
            
            setShowReturnForm(false);
            toast.success('تم استرجاع العتاد بنجاح');
          }}
          onCancel={() => setShowReturnForm(false)}
        />
      )}
    </div>
  );
};

// --- Sub Components ---

const BorrowForm: React.FC<{ equipment: Equipment[], onSave: (data: Partial<BorrowRecord>) => void, onCancel: () => void }> = ({ equipment, onSave, onCancel }) => {
  const availableEquipment = equipment.filter(e => e.availableQuantity > 0);
  
  const [formData, setFormData] = useState<Partial<BorrowRecord>>({
    equipmentId: availableEquipment.length > 0 ? availableEquipment[0].id : '',
    equipmentName: availableEquipment.length > 0 ? availableEquipment[0].name : '',
    quantity: 1,
    beneficiaryType: 'نشاط',
    beneficiaryName: '',
    borrowDate: new Date().toISOString().split('T')[0],
    expectedReturnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    responsibleName: '',
    status: BorrowStatus.BORROWED
  });

  const selectedEq = equipment.find(e => e.id === formData.equipmentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEq || formData.quantity! > selectedEq.availableQuantity) {
      toast.error('الكمية المطلوبة غير متوفرة');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">إعارة عتاد جديد</h3>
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
                  setFormData({...formData, equipmentId: eq?.id, equipmentName: eq?.name, quantity: 1});
                }}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50"
              >
                {availableEquipment.length === 0 && <option value="">لا يوجد عتاد متوفر للإعارة</option>}
                {availableEquipment.map(e => <option key={e.id} value={e.id}>{e.name} (متوفر: {e.availableQuantity})</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">الكمية</label>
              <input 
                type="number" min="1" max={selectedEq?.availableQuantity || 1} required 
                value={formData.quantity || ''} 
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">نوع المستفيد</label>
              <select 
                value={formData.beneficiaryType} 
                onChange={e => setFormData({...formData, beneficiaryType: e.target.value as any})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50"
              >
                <option value="نشاط">نشاط</option>
                <option value="مخيم">مخيم</option>
                <option value="قائد">قائد</option>
                <option value="وحدة كشفية">وحدة كشفية</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">اسم المستفيد (النشاط/المخيم/الشخص)</label>
              <input 
                type="text" required 
                value={formData.beneficiaryName} 
                onChange={e => setFormData({...formData, beneficiaryName: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الإعارة</label>
              <input 
                type="date" required 
                value={formData.borrowDate} 
                onChange={e => setFormData({...formData, borrowDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الإرجاع المتوقع</label>
              <input 
                type="date" required 
                value={formData.expectedReturnDate} 
                onChange={e => setFormData({...formData, expectedReturnDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50" 
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-400 mb-1">اسم المسؤول عن الاستلام</label>
              <input 
                type="text" required 
                value={formData.responsibleName} 
                onChange={e => setFormData({...formData, responsibleName: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-amber-500/50" 
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" disabled={availableEquipment.length === 0} className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition-colors font-medium shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed">تأكيد الإعارة</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ReturnForm: React.FC<{ record: BorrowRecord, onSave: (data: Partial<BorrowRecord>) => void, onCancel: () => void }> = ({ record, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<BorrowRecord>>({
    actualReturnDate: new Date().toISOString().split('T')[0],
    conditionAfterReturn: EquipmentStatus.GOOD,
    returnNotes: ''
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-xl font-bold text-white">استرجاع عتاد: {record.equipmentName}</h3>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="bg-white/5 rounded-xl p-4 mb-4">
            <p className="text-sm text-zinc-400 mb-1">الكمية المسترجعة: <span className="text-white font-bold">{record.quantity}</span></p>
            <p className="text-sm text-zinc-400">المستفيد: <span className="text-white font-bold">{record.beneficiaryName}</span></p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">تاريخ الاسترجاع الفعلي</label>
              <input 
                type="date" required 
                value={formData.actualReturnDate} 
                onChange={e => setFormData({...formData, actualReturnDate: e.target.value})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">حالة العتاد بعد الاسترجاع</label>
              <select 
                value={formData.conditionAfterReturn} 
                onChange={e => setFormData({...formData, conditionAfterReturn: e.target.value as EquipmentStatus})} 
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
              >
                {Object.values(EquipmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {formData.conditionAfterReturn === EquipmentStatus.NEEDS_MAINTENANCE || formData.conditionAfterReturn === EquipmentStatus.DAMAGED ? (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="text-rose-400 mt-0.5" size={20} />
                <div>
                  <p className="text-rose-400 font-medium text-sm">تنبيه: حالة العتاد متضررة</p>
                  <p className="text-rose-400/70 text-xs mt-1">
                    سيتم تحديث حالة العتاد في المخزون. يرجى إضافة ملاحظات تفصيلية حول الضرر.
                  </p>
                </div>
              </div>
            ) : null}

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">ملاحظات الاسترجاع</label>
              <textarea 
                rows={3}
                value={formData.returnNotes}
                onChange={e => setFormData({...formData, returnNotes: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50"
                placeholder="حالة العتاد، نواقص، الخ..."
              ></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-6 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors font-medium">إلغاء</button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-colors font-medium shadow-lg shadow-emerald-500/20">تأكيد الاسترجاع</button>
          </div>
        </form>
      </div>
    </div>
  );
};
