import React from 'react';
import { Activity } from '../types';
import { CheckCircle, XCircle } from 'lucide-react';

interface Props {
  activity: Activity;
  onUpdate: (activity: Activity) => void;
}

export const ActivityAttendanceTab: React.FC<Props> = ({ activity, onUpdate }) => {
  const handleToggleAttendance = (memberId: string, status: 'حاضر' | 'غائب' | 'متأخر') => {
    onUpdate({
      ...activity,
      participants: activity.participants.map((p: any) => 
        p.memberId === memberId ? { ...p, attendance: status } : p
      )
    });
  };

  return (
    <div className="glass-panel p-6 rounded-2xl">
      <h3 className="text-lg font-bold text-white mb-6">تسجيل الحضور</h3>
      <div className="overflow-x-auto custom-scrollbar pb-4">
        <table className="w-full text-right border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-white/5 text-zinc-400 text-sm">
              <th className="px-4 py-3 font-medium rounded-r-xl">الاسم</th>
              <th className="px-4 py-3 font-medium">الصفة</th>
              <th className="px-4 py-3 font-medium text-center">حاضر</th>
              <th className="px-4 py-3 font-medium text-center">متأخر</th>
              <th className="px-4 py-3 font-medium text-center rounded-l-xl">غائب</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {activity.participants.map((p: any) => (
              <tr key={p.memberId} className="border-b border-white/5 last:border-0 text-zinc-300 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-bold text-white">{p.name}</td>
                <td className="px-4 py-3 text-zinc-400">{p.role}</td>
                <td className="px-4 py-3 text-center">
                  <button 
                    onClick={() => handleToggleAttendance(p.memberId, 'حاضر')}
                    className={`p-2 rounded-xl transition-all ${p.attendance === 'حاضر' ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.2)]' : 'text-zinc-500 hover:bg-white/10 hover:text-zinc-300'}`}
                  >
                    <CheckCircle size={20} />
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button 
                    onClick={() => handleToggleAttendance(p.memberId, 'متأخر')}
                    className={`p-2 rounded-xl transition-all ${p.attendance === 'متأخر' ? 'bg-amber-500/20 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)]' : 'text-zinc-500 hover:bg-white/10 hover:text-zinc-300'}`}
                  >
                    <CheckCircle size={20} />
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button 
                    onClick={() => handleToggleAttendance(p.memberId, 'غائب')}
                    className={`p-2 rounded-xl transition-all ${p.attendance === 'غائب' ? 'bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(248,113,113,0.2)]' : 'text-zinc-500 hover:bg-white/10 hover:text-zinc-300'}`}
                  >
                    <XCircle size={20} />
                  </button>
                </td>
              </tr>
            ))}
            {activity.participants.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-zinc-500">لا يوجد مشاركين لتسجيل حضورهم</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
