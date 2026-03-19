import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, Plus, Search, Filter, FileText, Printer, FileDown,
  Calendar, MapPin, Users, Clock, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
import { Member, Activity, Camp, TaskOrder, TaskOrderStatus, AppSettings } from '../../types';
import { TaskOrderForm } from './TaskOrderForm';
import { TaskOrderDocument } from './TaskOrderDocument';
import { toLatinNumerals } from '../../utils';

interface TaskOrdersProps {
  members: Member[];
  activities: Activity[];
  camps: Camp[];
  settings: AppSettings;
}

export const TaskOrders: React.FC<TaskOrdersProps> = ({ members, activities, camps, settings }) => {
  const [taskOrders, setTaskOrders] = useState<TaskOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskOrderStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<TaskOrder | null>(null);

  const filteredOrders = taskOrders.filter(order => {
    const matchesSearch = 
      order.subject.includes(searchQuery) || 
      order.assigneeName.includes(searchQuery) ||
      order.orderNumber.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: TaskOrderStatus) => {
    switch (status) {
      case TaskOrderStatus.Completed: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case TaskOrderStatus.InProgress: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case TaskOrderStatus.Cancelled: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusIcon = (status: TaskOrderStatus) => {
    switch (status) {
      case TaskOrderStatus.Completed: return <CheckCircle size={16} />;
      case TaskOrderStatus.InProgress: return <Clock size={16} />;
      case TaskOrderStatus.Cancelled: return <XCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث برقم التكليف، الموضوع، أو الاسم..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskOrderStatus | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الحالات</option>
              {Object.values(TaskOrderStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20 w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          <span>أمر بمهمة جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <ClipboardList size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">لا توجد أوامر</h3>
            <p className="text-zinc-400">لم يتم العثور على أي أوامر تطابق معايير البحث.</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-violet-400 bg-violet-500/10 px-2 py-1 rounded-lg border border-violet-500/20">
                      {toLatinNumerals(order.orderNumber)}
                    </span>
                    <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg border ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white line-clamp-1">{order.subject}</h3>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => {
                      setSelectedOrder(order);
                      setTimeout(() => window.print(), 100);
                    }}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="طباعة"
                  >
                    <Printer size={16} />
                  </button>
                  <button 
                    onClick={() => setSelectedOrder(order)}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="تحميل PDF"
                  >
                    <FileDown size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Users size={16} className="text-zinc-500" />
                  <span className="font-bold">{order.assigneeName}</span>
                  <span className="text-xs text-zinc-500">({order.assigneeRole})</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <MapPin size={16} className="text-zinc-500" />
                  <span className="line-clamp-1">{order.destination}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  <Calendar size={16} className="text-zinc-500" />
                  <span>{toLatinNumerals(new Date(order.startDate).toLocaleDateString('ar-SA'))} - {toLatinNumerals(new Date(order.endDate).toLocaleDateString('ar-SA'))}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <span className="text-xs text-zinc-500">تاريخ الإصدار: {toLatinNumerals(new Date(order.issueDate).toLocaleDateString('ar-SA'))}</span>
                <button 
                  onClick={() => setSelectedOrder(order)}
                  className="text-xs font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1"
                >
                  <FileText size={14} />
                  التفاصيل
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <TaskOrderForm
            members={members}
            activities={activities}
            camps={camps}
            onSave={(order) => {
              setTaskOrders([...taskOrders, order]);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}
        
        {selectedOrder && (
          <TaskOrderDocument
            order={selectedOrder}
            settings={settings}
            onClose={() => setSelectedOrder(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
