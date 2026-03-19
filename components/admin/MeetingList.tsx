import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Plus, Search, Filter, Calendar, MapPin, Clock, FileText, Trash2, Edit2
} from 'lucide-react';
import { Meeting, Member } from '../../types';
import { MeetingForm } from './MeetingForm';

interface MeetingListProps {
  members: Member[];
}

export const MeetingList: React.FC<MeetingListProps> = ({ members }) => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | undefined>();

  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = 
      meeting.title.includes(searchQuery) || 
      meeting.meetingNumber.includes(searchQuery);
    const matchesType = typeFilter === 'all' || meeting.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'unit': return 'اجتماع وحدة';
      case 'patrol': return 'اجتماع طليعة';
      case 'leader': return 'اجتماع قادة';
      default: return 'اجتماع';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'unit': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'patrol': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'leader': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الاجتماع؟')) {
      setMeetings(meetings.filter(m => m.id !== id));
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
              placeholder="بحث بعنوان أو رقم الاجتماع..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="appearance-none bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-8 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            >
              <option value="all">جميع الأنواع</option>
              <option value="unit">اجتماع وحدة</option>
              <option value="patrol">اجتماع طليعة</option>
              <option value="leader">اجتماع قادة</option>
            </select>
          </div>
        </div>

        <button 
          onClick={() => { setEditingMeeting(undefined); setShowForm(true); }}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20 w-full md:w-auto justify-center whitespace-nowrap"
        >
          <Plus size={20} />
          <span>اجتماع جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredMeetings.length === 0 ? (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Users size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">لا توجد اجتماعات</h3>
            <p className="text-zinc-400">لم يتم العثور على أي اجتماعات تطابق معايير البحث.</p>
          </div>
        ) : (
          filteredMeetings.map(meeting => (
            <motion.div 
              key={meeting.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white line-clamp-1 mb-1">{meeting.title}</h3>
                  <span className="text-xs text-zinc-400 font-mono">رقم: {meeting.meetingNumber}</span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { setEditingMeeting(meeting); setShowForm(true); }}
                    className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
                    title="تعديل"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(meeting.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 rounded-lg transition-colors" 
                    title="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Calendar size={16} className="text-zinc-500" />
                  <span>{new Date(meeting.date).toLocaleDateString('ar-SA')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Clock size={16} className="text-zinc-500" />
                  <span>{meeting.startTime} - {meeting.endTime}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <MapPin size={16} className="text-zinc-500" />
                  <span className="line-clamp-1">{meeting.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Users size={16} className="text-zinc-500" />
                  <span>{meeting.attendees.length} حاضرين</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border ${getTypeColor(meeting.type)}`}>
                  {getTypeLabel(meeting.type)}
                </span>
                <button 
                  onClick={() => { setEditingMeeting(meeting); setShowForm(true); }}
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
          <MeetingForm
            members={members}
            initialData={editingMeeting}
            onSave={(meeting) => {
              if (editingMeeting) {
                setMeetings(meetings.map(m => m.id === meeting.id ? meeting : m));
              } else {
                setMeetings([...meetings, meeting]);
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
