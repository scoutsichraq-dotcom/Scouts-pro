import React, { useState } from 'react';
import { Activity } from '../types';
import { Plus, Trash2, Clock } from 'lucide-react';

interface Props {
  activity: Activity;
  onUpdate: (activity: Activity) => void;
}

export const ActivityScheduleTab: React.FC<Props> = ({ activity, onUpdate }) => {
  const [newItem, setNewItem] = useState({ date: activity.startDate, time: '08:00', title: '', description: '' });

  const handleAddItem = () => {
    if (!newItem.title || !newItem.time || !newItem.date) return;

    const scheduleItem = {
      id: `SCH-${Date.now()}`,
      ...newItem
    };

    onUpdate({
      ...activity,
      schedule: [...activity.schedule, scheduleItem].sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA.getTime() - dateB.getTime();
      })
    });

    setNewItem({ ...newItem, title: '', description: '' });
  };

  const handleRemoveItem = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العنصر من البرنامج؟')) {
      onUpdate({
        ...activity,
        schedule: activity.schedule.filter(s => s.id !== id)
      });
    }
  };

  // Group by date
  const groupedSchedule = activity.schedule.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {} as Record<string, typeof activity.schedule>);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">إضافة فقرة للبرنامج</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">التاريخ</label>
            <input 
              type="date" 
              value={newItem.date}
              onChange={(e) => setNewItem({...newItem, date: e.target.value})}
              min={activity.startDate}
              max={activity.endDate}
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
            <label className="text-xs text-zinc-400">العنوان</label>
            <input 
              type="text" 
              value={newItem.title}
              onChange={(e) => setNewItem({...newItem, title: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="مثال: التجمع وتحية العلم"
            />
          </div>
          <div className="space-y-2 md:col-span-3">
            <label className="text-xs text-zinc-400">الوصف (اختياري)</label>
            <input 
              type="text" 
              value={newItem.description}
              onChange={(e) => setNewItem({...newItem, description: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="تفاصيل إضافية..."
            />
          </div>
          <button 
            onClick={handleAddItem}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
          >
            <Plus size={18} />
            إضافة
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedSchedule).map(([date, items]) => (
          <div key={date} className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-violet-400 mb-4 border-b border-white/10 pb-2">
              {new Date(date).toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h3>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              {items.map((item) => (
                <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-black/50 text-zinc-400 group-hover:text-violet-400 group-hover:border-violet-500/50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors">
                    <Clock size={16} />
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-panel p-4 rounded-xl border border-white/5 group-hover:border-violet-500/30 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">{item.title}</span>
                      <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-1 rounded-md">{item.time}</span>
                    </div>
                    {item.description && <p className="text-sm text-zinc-400 mt-2">{item.description}</p>}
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
        {activity.schedule.length === 0 && (
          <div className="glass-panel p-8 rounded-2xl text-center text-zinc-500">
            لا يوجد برنامج محدد بعد
          </div>
        )}
      </div>
    </div>
  );
};
