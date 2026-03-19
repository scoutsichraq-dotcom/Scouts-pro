import React, { useState } from 'react';
import { Activity, Member, ActivityEquipment, Equipment, Uniform, BorrowRecord, UniformCustody, BorrowStatus } from '../types';
import { Plus, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  activity: Activity;
  onUpdate: (activity: Activity) => void;
  members: Member[];
  equipment: Equipment[];
  uniforms: Uniform[];
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
}

export const ActivityEquipmentTab: React.FC<Props> = ({ 
  activity, onUpdate, members, 
  equipment, uniforms, 
  borrowRecords, setBorrowRecords,
  uniformCustody, setUniformCustody
}) => {
  const [newItem, setNewItem] = useState({ 
    type: 'عتاد' as 'لباس' | 'عتاد', 
    itemId: '', 
    itemName: '', 
    assignedTo: '',
    quantity: 1
  });

  const handleAddItem = () => {
    if (!newItem.itemName) return;

    const equipmentItem: ActivityEquipment = {
      id: `EQP-${Date.now()}`,
      type: newItem.type,
      itemName: newItem.itemName,
      assignedTo: newItem.assignedTo,
      dateGiven: new Date().toISOString(),
      status: 'مُسلم'
    };

    // If it's linked to an inventory item, create a record in the inventory system too
    if (newItem.itemId) {
      if (newItem.type === 'عتاد') {
        const borrowRecord: BorrowRecord = {
          id: `BRW-${Date.now()}`,
          equipmentId: newItem.itemId,
          equipmentName: newItem.itemName,
          quantity: newItem.quantity,
          beneficiaryType: 'نشاط',
          beneficiaryName: members.find(m => m.id === newItem.assignedTo)?.fullName || activity.responsibleName,
          beneficiaryId: newItem.assignedTo || 'activity_responsible',
          borrowDate: new Date().toISOString().split('T')[0],
          expectedReturnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          responsibleName: activity.responsibleName,
          status: BorrowStatus.BORROWED,
          activityId: activity.id
        };
        setBorrowRecords([...borrowRecords, borrowRecord]);
      } else {
        const custodyRecord: UniformCustody = {
          id: `CST-${Date.now()}`,
          uniformId: newItem.itemId,
          uniformName: newItem.itemName,
          beneficiaryId: newItem.assignedTo || 'activity_responsible',
          beneficiaryName: members.find(m => m.id === newItem.assignedTo)?.fullName || activity.responsibleName,
          quantity: newItem.quantity,
          issueDate: new Date().toISOString().split('T')[0],
          status: 'في العهدة',
          notes: `نشاط: ${activity.name}`
        };
        setUniformCustody([...uniformCustody, custodyRecord]);
      }
    }

    onUpdate({
      ...activity,
      equipment: [...activity.equipment, equipmentItem]
    });

    setNewItem({ type: 'عتاد', itemId: '', itemName: '', assignedTo: '', quantity: 1 });
    toast.success('تمت إضافة العتاد وربطه بالمخزن');
  };

  const handleRemoveItem = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العتاد؟')) {
      onUpdate({
        ...activity,
        equipment: activity.equipment.filter(e => e.id !== id)
      });
    }
  };

  const handleToggleStatus = (id: string) => {
    onUpdate({
      ...activity,
      equipment: activity.equipment.map(e => 
        e.id === id ? { ...e, status: e.status === 'مُسلم' ? 'مُسترجع' : 'مُسلم' } : e
      )
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">إضافة عتاد</h3>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full md:w-32 space-y-2">
            <label className="text-xs text-zinc-400">النوع</label>
            <select 
              value={newItem.type}
              onChange={(e) => setNewItem({...newItem, type: e.target.value as 'لباس' | 'عتاد'})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="عتاد">عتاد</option>
              <option value="لباس">لباس</option>
            </select>
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-xs text-zinc-400">اختيار من المخزن</label>
            <select 
              value={newItem.itemId}
              onChange={(e) => {
                const id = e.target.value;
                if (id === 'custom') {
                  setNewItem({...newItem, itemId: '', itemName: ''});
                } else {
                  const item = newItem.type === 'عتاد' 
                    ? equipment.find(e => e.id === id) 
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
            <div className="flex-1 space-y-2">
              <label className="text-xs text-zinc-400">اسم العتاد (يدوي)</label>
              <input 
                type="text" 
                value={newItem.itemName}
                onChange={(e) => setNewItem({...newItem, itemName: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: خيمة 10 أشخاص"
              />
            </div>
          )}
          {newItem.type === 'لباس' && (
            <div className="w-full md:w-24 space-y-2">
              <label className="text-xs text-zinc-400">الكمية</label>
              <input 
                type="number" 
                min="1"
                value={newItem.quantity}
                onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              />
            </div>
          )}
          <div className="w-full md:w-48 space-y-2">
            <label className="text-xs text-zinc-400">المسؤول (اختياري)</label>
            <select 
              value={newItem.assignedTo}
              onChange={(e) => setNewItem({...newItem, assignedTo: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="">لا أحد</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.fullName}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={handleAddItem}
            className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
          >
            <Plus size={18} />
            إضافة
          </button>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">قائمة العتاد المطلوب ({activity.equipment.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activity.equipment.map(item => {
            const responsible = members.find(m => m.id === item.assignedTo);
            return (
              <div key={item.id} className={`p-4 rounded-xl border transition-colors ${item.status === 'مُسترجع' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-black/20 border-white/5'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.status === 'مُسترجع' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-zinc-400'}`}>
                      <Package size={20} />
                    </div>
                    <div>
                      <h4 className={`font-bold ${item.status === 'مُسترجع' ? 'text-emerald-400' : 'text-white'}`}>{item.itemName}</h4>
                      <p className="text-xs text-zinc-400">النوع: {item.type}</p>
                    </div>
                  </div>
                  <button onClick={() => handleRemoveItem(item.id)} className="text-zinc-500 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                  <div className="text-xs text-zinc-400">
                    {responsible ? `المسؤول: ${responsible.fullName}` : 'بدون مسؤول'}
                  </div>
                  <button 
                    onClick={() => handleToggleStatus(item.id)}
                    className={`text-xs font-bold px-3 py-1 rounded-full transition-colors ${item.status === 'مُسترجع' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-500/20 text-zinc-300 hover:bg-zinc-500/40'}`}
                  >
                    {item.status === 'مُسترجع' ? 'مُسترجع' : 'مُسلم'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {activity.equipment.length === 0 && (
          <div className="text-center text-zinc-500 py-8">
            لا يوجد عتاد مطلوب
          </div>
        )}
      </div>
    </div>
  );
};
