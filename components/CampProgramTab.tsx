import React, { useState } from 'react';
import { Camp, CampScheduleItem } from '../types';
import { Plus, Trash2, Clock, Calendar } from 'lucide-react';

interface Props {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
}

export const CampProgramTab: React.FC<Props> = ({ camp, onUpdate }) => {
  const [newItem, setNewItem] = useState({ day: 1, time: '08:00', activity: '', location: '', responsible: '' });

  const handleAddItem = () => {
    if (!newItem.activity || !newItem.time || !newItem.day) return;

    const scheduleItem: CampScheduleItem = {
      id: `SCH-${Date.now()}`,
      ...newItem
    };

    onUpdate({
      ...camp,
      schedule: [...camp.schedule, scheduleItem].sort((a, b) => {
        if (a.day !== b.day) return a.day - b.day;
        const timeA = new Date(`1970-01-01T${a.time}`).getTime();
        const timeB = new Date(`1970-01-01T${b.time}`).getTime();
        return timeA - timeB;
      })
    });

    setNewItem({ ...newItem, activity: '', location: '', responsible: '' });
  };

  const handleRemoveItem = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العنصر من البرنامج؟')) {
      onUpdate({
        ...camp,
        schedule: camp.schedule.filter(s => s.id !== id)
      });
    }
  };

  // Group by day
  const groupedSchedule = camp.schedule.reduce((acc, item) => {
    if (!acc[item.day]) acc[item.day] = [];
    acc[item.day].push(item);
    return acc;
  }, {} as Record<number, typeof camp.schedule>);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">إضافة فقرة للبرنامج</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">اليوم</label>
            <input 
              type="number" 
              min="1"
              value={newItem.day}
              onChange={(e) => setNewItem({...newItem, day: Number(e.target.value)})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">الوقت</label>
            <input 
              type="time" 
              value={newItem.time}
              onChange={(e) => setNewItem({...newItem, time: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs text-zinc-400">النشاط</label>
            <input 
              type="text" 
              value={newItem.activity}
              onChange={(e) => setNewItem({...newItem, activity: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="مثال: التجمع وتحية العلم"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">المكان</label>
            <input 
              type="text" 
              value={newItem.location}
              onChange={(e) => setNewItem({...newItem, location: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="الساحة الرئيسية"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs text-zinc-400">المسؤول</label>
            <input 
              type="text" 
              value={newItem.responsible}
              onChange={(e) => setNewItem({...newItem, responsible: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="القائد فلان"
            />
          </div>
          <button 
            onClick={handleAddItem}
            className="w-full md:col-span-3 bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
          >
            <Plus size={18} />
            إضافة
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedSchedule).map(([day, items]) => (
          <div key={day} className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-violet-400 mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
              <Calendar size={20} />
              اليوم {day}
            </h3>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              {items.map((item) => (
                <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-black/50 text-zinc-400 group-hover:text-violet-400 group-hover:border-violet-500/50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors">
                    <Clock size={16} />
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-panel p-4 rounded-xl border border-white/5 group-hover:border-violet-500/30 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">{item.activity}</span>
                      <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-1 rounded-md">{item.time}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-zinc-400">
                      {item.location && <span>المكان: {item.location}</span>}
                      {item.responsible && <span>المسؤول: {item.responsible}</span>}
                    </div>
                    <button 
                      onClick={() => handleRemoveItem(item.id)}
                      className="mt-3 text-xs text-red-400 hover:text-red-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} /> حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {camp.schedule.length === 0 && (
          <div className="glass-panel p-8 rounded-2xl text-center text-zinc-500">
            لا يوجد برنامج محدد بعد
          </div>
        )}
      </div>
    </div>
  );
};
