import React, { useState } from 'react';
import { Camp, CampEquipment, Equipment, Uniform, BorrowRecord, UniformCustody, BorrowStatus } from '../types';
import { Plus, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
  equipment: Equipment[];
  uniforms: Uniform[];
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
}

export const CampEquipmentTab: React.FC<Props> = ({ 
  camp, onUpdate,
  equipment, uniforms,
  borrowRecords, setBorrowRecords,
  uniformCustody, setUniformCustody
}) => {
  const [newItem, setNewItem] = useState<Partial<CampEquipment> & { itemId?: string }>({
    type: 'عتاد',
    itemId: '',
    itemName: '',
    quantity: 1,
    assignedTo: '',
    status: 'مُسلم'
  });

  const handleAddItem = () => {
    if (!newItem.itemName || !newItem.assignedTo) {
      toast.error('الرجاء إدخال اسم العتاد وتحديد المستلم');
      return;
    }

    const equipmentItem: CampEquipment = {
      id: `EQ-${Date.now()}`,
      type: newItem.type as 'عتاد' | 'لباس',
      itemName: newItem.itemName,
      quantity: newItem.quantity || 1,
      assignedTo: newItem.assignedTo,
      dateGiven: new Date().toISOString(),
      status: newItem.status as any
    };

    // Link to inventory
    if (newItem.itemId) {
      if (newItem.type === 'عتاد') {
        const borrowRecord: BorrowRecord = {
          id: `BRW-${Date.now()}`,
          equipmentId: newItem.itemId,
          equipmentName: newItem.itemName,
          quantity: newItem.quantity || 1,
          beneficiaryType: 'مخيم',
          beneficiaryName: camp.participants.find(p => p.memberId === newItem.assignedTo)?.name || 'مشارك',
          beneficiaryId: newItem.assignedTo,
          borrowDate: new Date().toISOString().split('T')[0],
          expectedReturnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          responsibleName: camp.commanderName,
          status: BorrowStatus.BORROWED,
          campId: camp.id
        };
        setBorrowRecords([...borrowRecords, borrowRecord]);
      } else {
        const custodyRecord: UniformCustody = {
          id: `CST-${Date.now()}`,
          uniformId: newItem.itemId,
          uniformName: newItem.itemName,
          beneficiaryId: newItem.assignedTo,
          beneficiaryName: camp.participants.find(p => p.memberId === newItem.assignedTo)?.name || 'مشارك',
          quantity: newItem.quantity || 1,
          issueDate: new Date().toISOString().split('T')[0],
          status: 'في العهدة',
          notes: `مخيم: ${camp.name}`
        };
        setUniformCustody([...uniformCustody, custodyRecord]);
      }
    }

    onUpdate({
      ...camp,
      equipment: [...camp.equipment, equipmentItem]
    });

    setNewItem({ ...newItem, itemId: '', itemName: '', quantity: 1, assignedTo: '' });
    toast.success('تمت إضافة العتاد وربطه بالمخزن');
  };

  const handleRemoveItem = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العتاد؟')) {
      onUpdate({
        ...camp,
        equipment: camp.equipment.filter(e => e.id !== id)
      });
      toast.success('تم حذف العتاد');
    }
  };

  const handleUpdateStatus = (id: string, status: CampEquipment['status']) => {
    onUpdate({
      ...camp,
      equipment: camp.equipment.map(e => 
        e.id === id ? { ...e, status, dateReturned: status === 'مُسترجع' ? new Date().toISOString() : e.dateReturned } : e
      )
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مُسلم': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'مُسترجع': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'مفقود': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'تالف': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Package size={20} className="text-violet-400" />
          تسليم عتاد أو لباس
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">النوع</label>
            <select 
              value={newItem.type}
              onChange={(e) => setNewItem({...newItem, type: e.target.value as any})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="عتاد">عتاد</option>
              <option value="لباس">لباس</option>
            </select>
          </div>
          <div className="space-y-2 md:col-span-1">
            <label className="text-xs text-zinc-400">اختيار من المخزن</label>
            <select 
              value={newItem.itemId}
              onChange={(e) => {
                const id = e.target.value;
                if (id === 'custom') {
                  setNewItem({...newItem, itemId: '', itemName: ''});
                } else {
                  const item = newItem.type === 'عتاد' 
                    ? equipment.find(eq => eq.id === id) 
                    : uniforms.find(u => u.id === id);
                  setNewItem({...newItem, itemId: id, itemName: item?.name || ''});
                }
              }}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="custom">-- إضافة يدوية --</option>
              {newItem.type === 'عتاد' ? (
                equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.quantity} متوفر)</option>)
              ) : (
                uniforms.map(u => <option key={u.id} value={u.id}>{u.name} (المقاس: {u.size || 'غير محدد'})</option>)
              )}
            </select>
          </div>
          {newItem.itemId === '' && (
            <div className="space-y-2 md:col-span-1">
              <label className="text-xs text-zinc-400">الاسم / الوصف (يدوي)</label>
              <input 
                type="text" 
                value={newItem.itemName}
                onChange={(e) => setNewItem({...newItem, itemName: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: خيمة 4 أشخاص"
              />
            </div>
          )}
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">الكمية</label>
            <input 
              type="number" 
              min="1"
              value={newItem.quantity}
              onChange={(e) => setNewItem({...newItem, quantity: Number(e.target.value)})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs text-zinc-400">المستلم</label>
            <select 
              value={newItem.assignedTo}
              onChange={(e) => setNewItem({...newItem, assignedTo: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="">اختر المستلم</option>
              {camp.participants.map(p => (
                <option key={p.memberId} value={p.memberId}>{p.name}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={handleAddItem}
            className="w-full md:col-span-6 bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
          >
            <Plus size={18} />
            إضافة
          </button>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">سجل العتاد واللباس</h3>
        <div className="overflow-x-auto custom-scrollbar pb-4">
          <table className="w-full text-right border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-white/5 text-zinc-400 text-sm">
                <th className="px-4 py-3 font-medium rounded-r-xl">النوع</th>
                <th className="px-4 py-3 font-medium">الاسم</th>
                <th className="px-4 py-3 font-medium text-center">الكمية</th>
                <th className="px-4 py-3 font-medium">المستلم</th>
                <th className="px-4 py-3 font-medium">تاريخ التسليم</th>
                <th className="px-4 py-3 font-medium text-center">الحالة</th>
                <th className="px-4 py-3 font-medium rounded-l-xl">إجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {camp.equipment.map((item) => {
                const assignee = camp.participants.find(p => p.memberId === item.assignedTo);
                return (
                  <tr key={item.id} className="border-b border-white/5 last:border-0 text-zinc-300 hover:bg-white/5 transition-colors group">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${item.type === 'عتاد' ? 'bg-blue-500/10 text-blue-400' : 'bg-fuchsia-500/10 text-fuchsia-400'}`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-white">{item.itemName}</td>
                    <td className="px-4 py-3 text-center font-mono">{item.quantity}</td>
                    <td className="px-4 py-3 text-zinc-400">{assignee ? assignee.name : 'غير معروف'}</td>
                    <td className="px-4 py-3 text-zinc-400">{new Date(item.dateGiven).toLocaleDateString('ar-DZ')}</td>
                    <td className="px-4 py-3 text-center">
                      <select 
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(item.id, e.target.value as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border focus:outline-none ${getStatusColor(item.status)}`}
                      >
                        <option value="مُسلم">مُسلم</option>
                        <option value="مُسترجع">مُسترجع</option>
                        <option value="تالف">تالف</option>
                        <option value="مفقود">مفقود</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-all opacity-50 group-hover:opacity-100 focus:opacity-100"
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {camp.equipment.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">لا يوجد عتاد أو لباس مسجل</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
