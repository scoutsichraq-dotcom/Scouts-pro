import React, { useState } from 'react';
import { Archive, Search, Filter, Clock, User, Activity } from 'lucide-react';
import { AuditLogEntry, AuditAction } from '../../types';

export const AuditLogView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction | 'all'>('all');

  // Mock data for audit log
  const logs: AuditLogEntry[] = [
    { id: '1', userId: 'u1', userName: 'أحمد محمد', action: AuditAction.Create, module: 'المهام', description: 'إنشاء تكليف بمهمة جديد', timestamp: new Date().toISOString() },
    { id: '2', userId: 'u2', userName: 'خالد عبد الله', action: AuditAction.Update, module: 'الأعضاء', description: 'تحديث بيانات الكشاف', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { id: '3', userId: 'u1', userName: 'أحمد محمد', action: AuditAction.Delete, module: 'المالية', description: 'حذف معاملة مالية', timestamp: new Date(Date.now() - 172800000).toISOString() },
  ];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.description.includes(searchQuery) || log.userName.includes(searchQuery) || log.module.includes(searchQuery);
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const getActionColor = (action: AuditAction) => {
    switch (action) {
      case AuditAction.Create: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case AuditAction.Update: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case AuditAction.Delete: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case AuditAction.Login: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case AuditAction.Export: return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 min-w-[200px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث في السجل..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value as AuditAction | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع العمليات</option>
              {Object.values(AuditAction).map(action => (
                <option key={action} value={action}>{action}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 text-zinc-400 font-medium">الوقت والتاريخ</th>
                <th className="p-4 text-zinc-400 font-medium">المستخدم</th>
                <th className="p-4 text-zinc-400 font-medium">العملية</th>
                <th className="p-4 text-zinc-400 font-medium">الوحدة</th>
                <th className="p-4 text-zinc-400 font-medium">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Clock size={16} className="text-zinc-500" />
                      <span dir="ltr">{new Date(log.timestamp).toLocaleString('ar-SA')}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-white">
                      <User size={16} className="text-zinc-500" />
                      {log.userName}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border ${getActionColor(log.action)}`}>
                      <Activity size={14} />
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-300">{log.module}</td>
                  <td className="p-4 text-zinc-300">{log.description}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-400">
                    <Archive size={32} className="mx-auto mb-2 text-zinc-500/50" />
                    لا توجد سجلات تطابق بحثك
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
