import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, Plus, Search, Filter, Calendar, CheckCircle, AlertCircle, Trash2, Edit2, FileInput, FileOutput, Archive
} from 'lucide-react';
import { Correspondence, CorrespondenceType, CorrespondenceStatus } from '../../types';
import { CorrespondenceForm } from './CorrespondenceForm';

export const CorrespondenceList: React.FC = () => {
  const [correspondences, setCorrespondences] = useState<Correspondence[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<CorrespondenceType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CorrespondenceStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Correspondence | undefined>();

  const filteredItems = correspondences.filter(item => {
    const matchesSearch = 
      item.subject.includes(searchQuery) || 
      item.senderOrRecipient.includes(searchQuery) ||
      item.referenceNumber.includes(searchQuery);
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusColor = (status: CorrespondenceStatus) => {
    switch (status) {
      case CorrespondenceStatus.Replied: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case CorrespondenceStatus.Pending: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case CorrespondenceStatus.Archived: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusIcon = (status: CorrespondenceStatus) => {
    switch (status) {
      case CorrespondenceStatus.Replied: return <CheckCircle size={16} />;
      case CorrespondenceStatus.Pending: return <AlertCircle size={16} />;
      case CorrespondenceStatus.Archived: return <Archive size={16} />;
      default: return <Archive size={16} />;
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المراسلة؟')) {
      setCorrespondences(correspondences.filter(c => c.id !== id));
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
              placeholder="بحث بالموضوع، الرقم، أو الجهة..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as CorrespondenceType | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الأنواع</option>
              {Object.values(CorrespondenceType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CorrespondenceStatus | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الحالات</option>
              {Object.values(CorrespondenceStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={() => { setEditingItem(undefined); setShowForm(true); }}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20 w-full md:w-auto justify-center whitespace-nowrap"
        >
          <Plus size={20} />
          <span>مراسلة جديدة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredItems.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Mail size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">لا توجد مراسلات</h3>
            <p className="text-zinc-400">لم يتم العثور على أي مراسلات تطابق معايير البحث.</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${item.type === CorrespondenceType.Incoming ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {item.type === CorrespondenceType.Incoming ? <FileInput size={20} /> : <FileOutput size={20} />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white line-clamp-1 mb-1">{item.subject}</h3>
                    <span className="text-xs text-zinc-400 font-mono">{item.referenceNumber}</span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { setEditingItem(item); setShowForm(true); }}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="تعديل"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 rounded-lg transition-colors" 
                    title="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">{item.type === CorrespondenceType.Incoming ? 'المرسل' : 'المرسل إليه'}:</span>
                  <span className="text-white font-bold">{item.senderOrRecipient}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">التاريخ:</span>
                  <span className="text-white flex items-center gap-1">
                    <Calendar size={14} className="text-zinc-500" />
                    {new Date(item.date).toLocaleDateString('ar-SA')}
                  </span>
                </div>
                {item.notes && (
                  <div className="text-sm text-zinc-400 line-clamp-2 bg-black/20 p-2 rounded-lg">
                    {item.notes}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border ${getStatusColor(item.status)}`}>
                  {getStatusIcon(item.status)}
                  {item.status}
                </span>
                <span className="text-xs font-bold text-zinc-500 bg-white/5 px-2.5 py-1.5 rounded-lg">
                  {item.type}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <CorrespondenceForm
            initialData={editingItem}
            onSave={(item) => {
              if (editingItem) {
                setCorrespondences(correspondences.map(c => c.id === item.id ? item : c));
              } else {
                setCorrespondences([...correspondences, item]);
              }
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
