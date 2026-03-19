import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, Plus, Search, Filter, Calendar, MapPin, CheckCircle, AlertCircle, Trash2, Edit2, ShieldAlert, Activity, FileText
} from 'lucide-react';
import { Incident, IncidentType, IncidentStatus, Member } from '../../types';
import { IncidentForm } from './IncidentForm';

interface IncidentListProps {
  members: Member[];
}

export const IncidentList: React.FC<IncidentListProps> = ({ members }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<IncidentType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | undefined>();

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = 
      incident.description.includes(searchQuery) || 
      incident.location.includes(searchQuery);
    const matchesType = typeFilter === 'all' || incident.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || incident.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusColor = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.Resolved: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case IncidentStatus.UnderInvestigation: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case IncidentStatus.Open: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case IncidentStatus.Closed: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusIcon = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.Resolved: return <CheckCircle size={16} />;
      case IncidentStatus.UnderInvestigation: return <AlertCircle size={16} />;
      case IncidentStatus.Open: return <AlertTriangle size={16} />;
      case IncidentStatus.Closed: return <CheckCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  const getTypeIcon = (type: IncidentType) => {
    switch (type) {
      case IncidentType.Medical: return <Activity size={20} />;
      case IncidentType.Behavioral: return <ShieldAlert size={20} />;
      case IncidentType.Accident: return <AlertTriangle size={20} />;
      case IncidentType.Other: return <FileText size={20} />;
      default: return <AlertTriangle size={20} />;
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الحادث؟')) {
      setIncidents(incidents.filter(i => i.id !== id));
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
              placeholder="بحث بالوصف أو المكان..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as IncidentType | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الأنواع</option>
              {Object.values(IncidentType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'all')}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الحالات</option>
              {Object.values(IncidentStatus).map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <button 
          onClick={() => { setEditingIncident(undefined); setShowForm(true); }}
          className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-rose-500/20 w-full md:w-auto justify-center whitespace-nowrap"
        >
          <Plus size={20} />
          <span>تسجيل حادث</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredIncidents.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <AlertTriangle size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">لا توجد حوادث مسجلة</h3>
            <p className="text-zinc-400">لم يتم العثور على أي حوادث تطابق معايير البحث.</p>
          </div>
        ) : (
          filteredIncidents.map(incident => (
            <motion.div 
              key={incident.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-rose-500/30 transition-all group flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                    {getTypeIcon(incident.type)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white line-clamp-1 mb-1">{incident.type}</h3>
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(incident.date).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { setEditingIncident(incident); setShowForm(true); }}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="تعديل"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(incident.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 rounded-lg transition-colors" 
                    title="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4 flex-1">
                <div className="text-sm text-zinc-400 line-clamp-3 bg-black/20 p-3 rounded-lg">
                  {incident.description}
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <MapPin size={16} className="text-zinc-500" />
                  <span className="line-clamp-1">{incident.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <ShieldAlert size={16} className="text-zinc-500" />
                  <span>{incident.involvedMembers.length} أفراد معنيين</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center mt-auto">
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border ${getStatusColor(incident.status)}`}>
                  {getStatusIcon(incident.status)}
                  {incident.status}
                </span>
                <button 
                  onClick={() => { setEditingIncident(incident); setShowForm(true); }}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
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
          <IncidentForm
            members={members}
            initialData={editingIncident}
            onSave={(incident) => {
              if (editingIncident) {
                setIncidents(incidents.map(i => i.id === incident.id ? incident : i));
              } else {
                setIncidents([...incidents, incident]);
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
