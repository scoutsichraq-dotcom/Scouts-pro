
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Member, ScoutSession, SanctionRecord, AttendanceStatus, 
  DisciplineSettings, AttendanceRecord 
} from '../types';
import { 
  ShieldAlert, LayoutGrid, Plus, Search, Calendar, 
  X, Trash2, AlertTriangle, 
  Printer, Settings2, CheckCircle, Info,
  TrendingDown, Clock
} from 'lucide-react';
import { CustomSelect } from './CustomSelect';
import { MemberName } from './MemberName';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface DisciplineManagementProps {
  members: Member[];
  sessions: ScoutSession[];
  sanctions: SanctionRecord[];
  settings: DisciplineSettings;
  onAddSession: (session: ScoutSession) => void;
  onUpdateSession: (session: ScoutSession) => void;
  onAddSanction: (sanction: SanctionRecord) => void;
  onDeleteSanction: (id: string) => void;
  onUpdateSettings: (settings: DisciplineSettings) => void;
}

type TabType = 'sessions' | 'sanctions' | 'settings';

export const DisciplineManagement: React.FC<DisciplineManagementProps & { isAdmin?: boolean }> = ({
  members, sessions, sanctions, settings, isAdmin = false,
  onAddSession, onUpdateSession, onAddSanction, onDeleteSanction, onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('sessions');
  const [searchTerm, setSearchTerm] = useState('');
  const [unitFilter, setUnitFilter] = useState('الكل');
  
  // Modals
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<ScoutSession | null>(null);
  const [isSanctionModalOpen, setIsSanctionModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sanctionToDelete, setSanctionToDelete] = useState<string | null>(null);

  // Session Form State
  const [sessionNumber, setSessionNumber] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionType, setSessionType] = useState<'حصة كشفية أسبوعية' | 'استثنائية'>('حصة كشفية أسبوعية');
  const [sessionUnit, setSessionUnit] = useState('جميع الوحدات');
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  // Session Modal Filters
  const [sessionFilterUnit, setSessionFilterUnit] = useState('الكل');
  const [sessionFilterPatrol, setSessionFilterPatrol] = useState('الكل');
  const [sessionSearchTerm, setSessionSearchTerm] = useState('');

  const filteredAttendanceRecords = useMemo(() => {
    return attendanceRecords.filter(record => {
      const m = members.find(mem => mem.id === record.memberId);
      if (!m) return false;
      
      const matchesUnit = sessionFilterUnit === 'الكل' || m.unit === sessionFilterUnit;
      const matchesPatrol = sessionFilterPatrol === 'الكل' || m.patrol === sessionFilterPatrol;
      const matchesSearch = m.fullName.includes(sessionSearchTerm) || (m.fullNameForeign && m.fullNameForeign.toLowerCase().includes(sessionSearchTerm.toLowerCase()));
      
      return matchesUnit && matchesPatrol && matchesSearch;
    });
  }, [attendanceRecords, members, sessionFilterUnit, sessionFilterPatrol, sessionSearchTerm]);

  const modalStats = useMemo(() => {
    const total = filteredAttendanceRecords.length;
    const present = filteredAttendanceRecords.filter(r => r.status === AttendanceStatus.Present).length;
    const late = filteredAttendanceRecords.filter(r => r.status === AttendanceStatus.Late).length;
    const absent = filteredAttendanceRecords.filter(r => r.status === AttendanceStatus.Absent).length;
    const excused = filteredAttendanceRecords.filter(r => r.status === AttendanceStatus.Excused).length;
    
    const attendanceCount = present + late;
    const isPerfect = total > 0 && attendanceCount === total;

    return { total, attendance: attendanceCount, absent, late, excused, isPerfect };
  }, [filteredAttendanceRecords]);

  const uniquePatrols = useMemo(() => {
    const patrols = new Set<string>();
    members.forEach(m => {
      if (m.patrol && (sessionFilterUnit === 'الكل' || m.unit === sessionFilterUnit)) {
        patrols.add(m.patrol);
      }
    });
    return ['الكل', ...Array.from(patrols)];
  }, [members, sessionFilterUnit]);

  const isSessionLocked = useMemo(() => {
    if (isAdmin) return false;
    if (!selectedSession) return false;
    const sessionDateObj = new Date(selectedSession.date);
    const now = new Date();
    const diffTime = now.getTime() - sessionDateObj.getTime();
    const diffHours = diffTime / (1000 * 60 * 60); 
    return diffHours > 24;
  }, [selectedSession, isAdmin]);

  // Sanction Form State
  const [sanctionMemberId, setSanctionMemberId] = useState('');
  const [sanctionType, setSanctionType] = useState('');
  const [sanctionPoints, setSanctionPoints] = useState(10);
  const [sanctionDescription, setSanctionDescription] = useState('');

  // Initialize Session Form
  useEffect(() => {
    if (selectedSession) {
      setSessionNumber(selectedSession.sessionNumber);
      setSessionDate(selectedSession.date);
      setSessionType(selectedSession.type);
      setSessionUnit(selectedSession.unit);
      setAttendanceRecords(selectedSession.records);
    } else {
      setSessionNumber('');
      setSessionDate(new Date().toISOString().split('T')[0]);
      setSessionType('حصة كشفية أسبوعية');
      // Default to 'جميع الوحدات' or the current unit filter if specific
      setSessionUnit(unitFilter !== 'الكل' ? unitFilter : 'جميع الوحدات');
      setAttendanceRecords([]);
    }
    setSessionFilterUnit('الكل');
    setSessionFilterPatrol('الكل');
    setSessionSearchTerm('');
  }, [selectedSession, isSessionModalOpen, unitFilter]);

  // Initialize Attendance Records when Unit Changes (for new session)
  useEffect(() => {
    if (!selectedSession && isSessionModalOpen) {
       const unitMembers = sessionUnit === 'جميع الوحدات' ? members : members.filter(m => m.unit === sessionUnit);
       // Preserve existing records if switching back and forth, or create new ones
       const newRecords = unitMembers.map(m => {
           const existing = attendanceRecords.find(r => r.memberId === m.id);
           return existing || {
               memberId: m.id,
               status: AttendanceStatus.Present,
               points: settings.points.present
           };
       });
       setAttendanceRecords(newRecords);
    }
  }, [sessionUnit, isSessionModalOpen, selectedSession, members]);

  const handleAttendanceChange = (memberId: string, status: AttendanceStatus) => {
      let points = 0;
      switch (status) {
          case AttendanceStatus.Present: points = settings.points.present; break;
          case AttendanceStatus.Absent: points = settings.points.absent; break;
          case AttendanceStatus.Late: points = settings.points.late; break;
          case AttendanceStatus.Excused: points = settings.points.excused; break;
      }

      setAttendanceRecords(prev => prev.map(r => 
          r.memberId === memberId ? { ...r, status, points } : r
      ));
  };

  const handleSaveSession = () => {
      if (!sessionNumber) {
          alert('يرجى إدخال رقم الحصة');
          return;
      }

      const sessionData: ScoutSession = {
          id: selectedSession ? selectedSession.id : Math.random().toString(36).substr(2, 9),
          sessionNumber,
          date: sessionDate,
          type: sessionType,
          unit: sessionUnit,
          records: attendanceRecords
      };

      if (selectedSession) {
          onUpdateSession(sessionData);
      } else {
          onAddSession(sessionData);
      }
      setIsSessionModalOpen(false);
      setSelectedSession(null);
  };

  const handleSaveSanction = () => {
      if (!sanctionMemberId || !sanctionType) {
          alert('يرجى ملء جميع الحقول المطلوبة');
          return;
      }

      const member = members.find(m => m.id === sanctionMemberId);
      if (!member) return;

      const sanctionData: SanctionRecord = {
          id: Math.random().toString(36).substr(2, 9),
          memberId: sanctionMemberId,
          memberName: member.fullName,
          unit: member.unit || '',
          patrol: member.patrol,
          type: sanctionType,
          description: sanctionDescription,
          pointsDeducted: sanctionPoints,
          responsibleName: 'القائد', // This could be dynamic if we had logged in user
          date: new Date().toISOString().split('T')[0],
          status: 'معتمدة'
      };

      onAddSanction(sanctionData);
      setIsSanctionModalOpen(false);
      // Reset form
      setSanctionMemberId('');
      setSanctionType('');
      setSanctionPoints(10);
      setSanctionDescription('');
  };


  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    return sessions.filter(s => 
      (unitFilter === 'الكل' || s.unit === unitFilter) &&
      (s.sessionNumber.includes(searchTerm) || s.date.includes(searchTerm))
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sessions, unitFilter, searchTerm]);

  // Session Statistics Calculation
  const getSessionStats = (records: AttendanceRecord[]) => {
    const total = records.length || 1;
    const present = records.filter(r => r.status === AttendanceStatus.Present).length;
    const absent = records.filter(r => r.status === AttendanceStatus.Absent).length;
    const late = records.filter(r => r.status === AttendanceStatus.Late).length;
    const excused = records.filter(r => r.status === AttendanceStatus.Excused).length;

    return {
      presentPct: (present / total) * 100,
      absentPct: (absent / total) * 100,
      latePct: (late / total) * 100,
      excusedPct: (excused / total) * 100,
      present, absent, late, excused, total
    };
  };

  return (
    <div className="flex flex-col min-h-full flex-1 gap-6 animate-fade-in pb-10 font-sans" dir="rtl">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
          <div className="text-right">
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3 whitespace-nowrap">
                  <div className="p-2 md:p-3 bg-violet-500/10 rounded-2xl text-violet-400">
                    <ShieldAlert className="w-6 h-6 md:w-8 md:h-8" />
                  </div>
                  قسم الإنضباط الكشفي
              </h1>
              <p className="text-zinc-400 mt-2 font-medium pr-1 whitespace-nowrap">تسيير الحصص، الحضور، والعقوبات السلوكية</p>
          </div>
          <div className="flex bg-black/40 p-1.5 rounded-2xl shadow-xl overflow-x-auto scrollbar-hide w-full md:w-auto">
              <button onClick={() => setActiveTab('sessions')} className={`px-6 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition whitespace-nowrap ${activeTab === 'sessions' ? 'bg-violet-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                <LayoutGrid size={18}/> الحصص الكشفية
              </button>
              <button onClick={() => setActiveTab('sanctions')} className={`px-6 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition whitespace-nowrap ${activeTab === 'sanctions' ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                <AlertTriangle size={18}/> العقوبات
              </button>
              <button onClick={() => setActiveTab('settings')} className={`px-6 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition whitespace-nowrap ${activeTab === 'settings' ? 'bg-zinc-700 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                <Settings2 size={18}/> الإعدادات
              </button>
          </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-zinc-900/40 p-6 rounded-[2rem]">
          <div className="relative flex-1 w-full group">
              <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="بحث في السجلات..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/40 rounded-2xl py-4 pr-14 pl-6 text-white outline-none focus:ring-2 focus:ring-violet-500/30 transition-all" 
              />
          </div>
          <div className="w-full md:w-64">
              <CustomSelect 
                value={unitFilter} 
                options={['جميع الوحدات', 'البراعم', 'البرعمات', 'الأشبال', 'الزهرات', 'الكشاف', 'المرشدات', 'المتقدم', 'المتقدمات', 'الجوالة', 'الجوالات']} 
                onChange={setUnitFilter} 
              />
          </div>
          {activeTab === 'sessions' ? (
              <button onClick={() => setIsSessionModalOpen(true)} className="bg-violet-600 hover:bg-violet-500 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-lg transition active:scale-95 whitespace-nowrap">
                  <Plus size={24}/> إضافة حصة
              </button>
          ) : activeTab === 'sanctions' ? (
              <button onClick={() => setIsSanctionModalOpen(true)} className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-lg transition active:scale-95 whitespace-nowrap">
                  <TrendingDown size={24}/> تسجيل عقوبة
              </button>
          ) : null}
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
          {activeTab === 'sessions' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 animate-fade-in">
                  {filteredSessions.length === 0 ? (
                      <div className="col-span-full py-32 text-center bg-zinc-900/20 rounded-[3rem] border-2 border-dashed border-zinc-800">
                          <Calendar size={64} className="mx-auto mb-4 opacity-20 text-white"/>
                          <p className="text-zinc-500 font-bold">لا توجد حصص مسجلة حالياً</p>
                      </div>
                  ) : (
                      filteredSessions.map(session => {
                          const stats = getSessionStats(session.records);
                          return (
                              <div key={session.id} onClick={() => { setSelectedSession(session); setIsSessionModalOpen(true); }} className="glass-panel group p-8 rounded-[3rem] bg-zinc-900/40 cursor-pointer hover:shadow-violet-500/10 transition-all hover:-translate-y-1 relative overflow-hidden">
                                  <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 blur-3xl rounded-full"></div>
                                  <div className="flex justify-between items-start mb-6 relative z-10">
                                      <div>
                                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black ${session.type === 'حصة كشفية أسبوعية' ? 'bg-fuchsia-500/10 text-fuchsia-400' : 'bg-purple-500/10 text-purple-400'}`}>
                                            حصة {session.type}
                                          </span>
                                          <h3 className="text-2xl font-black text-white mt-4 tracking-tight">الحصة رقم {session.sessionNumber}</h3>
                                          <p className="text-zinc-500 font-mono text-xs mt-1">{session.date}</p>
                                      </div>
                                      <div className="text-right">
                                          <p className="text-[10px] font-black text-zinc-500 uppercase">الوحدة</p>
                                          <p className="text-sm font-bold text-white mt-1">{session.unit}</p>
                                      </div>
                                  </div>

                                  <div className="space-y-4 relative z-10">
                                      <ProgressBar label="الحضور" pct={stats.presentPct} color="bg-violet-500" count={stats.present} />
                                      <div className="grid grid-cols-3 gap-4">
                                          <StatBox label="غائب" count={stats.absent} color="text-red-400" />
                                          <StatBox label="متأخر" count={stats.late} color="text-amber-400" />
                                          <StatBox label="مبرر" count={stats.excused} color="text-fuchsia-400" />
                                      </div>
                                  </div>
                              </div>
                          );
                      })
                  )}
              </div>
          )}

          {activeTab === 'sanctions' && (
              <div className="glass-panel rounded-[2.5rem] overflow-hidden animate-fade-in bg-zinc-900/40">
                  <div className="overflow-x-auto w-full">
                  <table className="w-full text-right border-collapse whitespace-nowrap">
                      <thead className="bg-black/40 text-zinc-500 text-[10px] font-black uppercase sticky top-0 z-10 whitespace-nowrap">
                          <tr>
                              <th className="px-6 py-4 whitespace-nowrap">المعني</th>
                              <th className="px-6 py-4 whitespace-nowrap">الوحدة / الطليعة</th>
                              <th className="px-6 py-4 whitespace-nowrap">نوع العقوبة</th>
                              <th className="px-6 py-4 text-center whitespace-nowrap">الخصم</th>
                              <th className="px-6 py-4 whitespace-nowrap">المسؤول</th>
                              <th className="px-6 py-4 whitespace-nowrap">التاريخ</th>
                              <th className="px-6 py-4 text-center whitespace-nowrap">إجراء</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                          {sanctions.length === 0 ? (
                              <tr><td colSpan={7} className="py-24 text-center text-zinc-600 font-bold">لا يوجد سجل عقوبات حتى الآن</td></tr>
                          ) : (
                              sanctions.map(s => {
                                  const member = members.find(m => m.id === s.memberId);
                                  return (
                                  <tr key={s.id} className="hover:bg-white/[0.02] transition-colors group">
                                      <td className="px-6 py-4 font-black text-white">
                                          <div className="flex items-center gap-3">
                                              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                                                  {member?.photoUrl ? (
                                                      <img src={member.photoUrl} alt={s.memberName} className="w-full h-full object-cover" />
                                                  ) : (
                                                      <span className="text-xs font-black text-zinc-500">{s.memberName[0]}</span>
                                                  )}
                                              </div>
                                              <MemberName name={s.memberName} nameForeign={member?.fullNameForeign} size="sm" />
                                          </div>
                                      </td>
                                      <td className="px-6 py-4 text-zinc-400 text-xs font-bold">{s.unit} / {s.patrol || '--'}</td>
                                      <td className="px-6 py-4">
                                          <span className="text-sm font-bold text-red-400 flex items-center gap-2">
                                              <TrendingDown size={14}/> {s.type}
                                          </span>
                                          <p className="text-[10px] text-zinc-500 mt-0.5 truncate max-w-xs">{s.description}</p>
                                      </td>
                                      <td className="px-6 py-4 text-center font-black text-red-500 text-lg">-{s.pointsDeducted}</td>
                                      <td className="px-6 py-4 text-zinc-400 font-bold text-xs">{s.responsibleName}</td>
                                      <td className="px-6 py-4 text-zinc-500 font-mono text-xs">{s.date}</td>
                                      <td className="px-6 py-4 text-center">
                                          <button onClick={() => { setSanctionToDelete(s.id); setDeleteModalOpen(true); }} className="p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition shadow-lg active:scale-90 min-h-[40px] min-w-[40px] flex items-center justify-center mx-auto">
                                              <Trash2 size={18}/>
                                          </button>
                                      </td>
                                  </tr>
                              );
                              })
                          )}
                      </tbody>
                  </table>
                  </div>
              </div>
          )}

          {activeTab === 'settings' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pt-4">
                  <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40">
                      <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4 text-violet-400"><Info size={24}/> سلم توزيع النقاط</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <PointSettingItem label="حاضر" value={settings.points.present} onChange={(v: number) => onUpdateSettings({...settings, points: {...settings.points, present: v}})} icon={CheckCircle} color="violet" isActiveTabSettings={activeTab === 'settings'} />
                          <PointSettingItem label="غائب" value={settings.points.absent} onChange={(v: number) => onUpdateSettings({...settings, points: {...settings.points, absent: v}})} icon={X} color="red" isActiveTabSettings={activeTab === 'settings'} />
                          <PointSettingItem label="متأخر" value={settings.points.late} onChange={(v: number) => onUpdateSettings({...settings, points: {...settings.points, late: v}})} icon={Clock} color="amber" isActiveTabSettings={activeTab === 'settings'} />
                          <PointSettingItem label="غياب مبرر" value={settings.points.excused} onChange={(v: number) => onUpdateSettings({...settings, points: {...settings.points, excused: v}})} icon={Info} color="fuchsia" isActiveTabSettings={activeTab === 'settings'} />
                      </div>
                  </div>
              </div>
          )}
      </div>

      {/* SESSION MODAL (ADD/EDIT/VIEW) */}
      {isSessionModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/98 backdrop-blur-3xl p-0 sm:p-4 animate-fade-in font-sans" dir="rtl">
              <div className="glass-panel w-full max-w-6xl h-[90vh] rounded-t-[2rem] sm:rounded-[3.5rem] shadow-[0_0_150px_rgba(0,0,0,1)] flex flex-col overflow-hidden bg-zinc-900">
                  <div className="p-6 sm:p-8 bg-zinc-900/60 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-4">
                          <div className="p-3 bg-violet-500/10 rounded-2xl text-violet-400"><Calendar size={28}/></div>
                          <div>
                            <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-3">
                                {selectedSession ? `تفاصيل الحصة رقم ${selectedSession.sessionNumber}` : 'تسجيل حصة جديدة'}
                                {isSessionLocked && <span className="text-xs bg-red-500/20 text-red-400 px-3 py-1 rounded-full border border-red-500/30">مقفلة (للقراءة فقط)</span>}
                            </h3>
                            <p className="text-zinc-500 text-xs font-bold uppercase mt-0.5">سجل الحضور والغياب المفصل</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedSession && !isSessionLocked && (
                          <button onClick={() => { /* TODO: Implement transfer logic */ }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition">
                            تحويل النقاط
                          </button>
                        )}
                        <button onClick={() => { setIsSessionModalOpen(false); setSelectedSession(null); }} className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-2xl bg-white/5 text-zinc-400 hover:text-white transition active:rotate-90"><X size={24} className="sm:w-8 sm:h-8" /></button>
                      </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 sm:space-y-10 scrollbar-thin">
                      {!selectedSession && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 p-6 sm:p-8 bg-black/30 rounded-[2rem] sm:rounded-[2.5rem] animate-fade-in-up">
                            <InputGroup label="رقم الحصة">
                                <input type="text" value={sessionNumber} onChange={(e) => setSessionNumber(e.target.value)} disabled={isSessionLocked} placeholder="مثال: 12" className="glass-input w-full p-4 rounded-2xl font-black text-xl text-center disabled:opacity-50" />
                            </InputGroup>
                            <InputGroup label="تاريخ الحصة">
                                <input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} disabled={isSessionLocked} className="glass-input w-full p-4 rounded-2xl font-bold text-center disabled:opacity-50" />
                            </InputGroup>
                            <InputGroup label="نوع الحصة">
                                <CustomSelect value={sessionType} options={['حصة كشفية أسبوعية', 'استثنائية']} onChange={(val) => !isSessionLocked && setSessionType(val as 'حصة كشفية أسبوعية' | 'استثنائية')} />
                            </InputGroup>
                            <InputGroup label="الوحدة">
                                <CustomSelect value={sessionUnit} options={['جميع الوحدات', 'البراعم', 'البرعمات', 'الأشبال', 'الزهرات', 'الكشاف', 'المرشدات', 'المتقدم', 'المتقدمات', 'الجوالة', 'الجوالات']} onChange={(val) => !isSessionLocked && setSessionUnit(val)} />
                            </InputGroup>
                        </div>
                      )}

                      {/* Advanced Filters & Stats */}
                      <div className="space-y-6">
                          <div className="flex flex-col lg:flex-row gap-4 bg-zinc-900/40 p-6 rounded-[2rem] border border-white/5">
                              <div className="relative flex-1">
                                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                  <input 
                                    type="text" 
                                    placeholder="بحث عن كشاف..." 
                                    value={sessionSearchTerm}
                                    onChange={(e) => setSessionSearchTerm(e.target.value)}
                                    className="w-full bg-black/40 rounded-xl py-3 pr-12 pl-4 text-white text-sm outline-none focus:ring-2 focus:ring-violet-500/30 transition-all" 
                                  />
                              </div>
                              <div className="w-full lg:w-48">
                                  <CustomSelect 
                                    value={sessionFilterUnit} 
                                    options={['الكل', 'وحدة الكشاف', 'وحدة الأشبال', 'وحدة الجوالة']} 
                                    onChange={(val) => { setSessionFilterUnit(val); setSessionFilterPatrol('الكل'); }} 
                                  />
                              </div>
                              <div className="w-full lg:w-48">
                                  <CustomSelect 
                                    value={sessionFilterPatrol} 
                                    options={uniquePatrols} 
                                    onChange={setSessionFilterPatrol} 
                                  />
                              </div>
                          </div>

                          {/* Stats Cards */}
                          <div className="bg-gradient-to-r from-violet-600/20 to-transparent p-4 rounded-2xl border-r-4 border-violet-500 mb-6">
                              <h4 className="text-white font-black text-lg tracking-tight">
                                  {sessionFilterUnit === 'جميع الوحدات' 
                                      ? 'قوة الطابور لفوج الإشراق' 
                                      : sessionFilterPatrol === 'الكل' 
                                          ? `القوة لوحدة ${sessionFilterUnit.replace('وحدة ', '')}`
                                          : `القوة لوحدة ${sessionFilterUnit.replace('وحدة ', '')} طليعة ${sessionFilterPatrol}`}
                              </h4>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 p-6 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                                  <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                  <p className="text-zinc-400 text-xs font-black uppercase mb-2 relative z-10">
                                    {sessionFilterUnit === 'جميع الوحدات' ? 'قوة الطابور' : 'القوة'}
                                  </p>
                                  <p className="text-3xl font-black text-white relative z-10">{modalStats.total}</p>
                              </div>
                              <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-900/20 p-6 rounded-[2rem] border border-emerald-500/10 relative overflow-hidden group">
                                  <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                  <p className="text-emerald-400/80 text-xs font-black uppercase mb-2 relative z-10">الحضور</p>
                                  <div className="flex items-end gap-2 relative z-10">
                                      <p className="text-3xl font-black text-emerald-400">{modalStats.attendance}</p>
                                      <p className="text-xs font-bold text-emerald-500/70 mb-1">({Math.round((modalStats.attendance / (modalStats.total || 1)) * 100)}%)</p>
                                  </div>
                              </div>
                              <div className="bg-gradient-to-br from-red-500/10 to-red-900/20 p-6 rounded-[2rem] border border-red-500/10 relative overflow-hidden group">
                                  <div className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                  <p className="text-red-400/80 text-xs font-black uppercase mb-2 relative z-10">الغياب</p>
                                  <p className="text-3xl font-black text-red-400 relative z-10">{modalStats.absent}</p>
                              </div>
                              <div className="bg-gradient-to-br from-amber-500/10 to-amber-900/20 p-6 rounded-[2rem] border border-amber-500/10 relative overflow-hidden group">
                                  <div className="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                  <p className="text-amber-400/80 text-xs font-black uppercase mb-2 relative z-10">المتأخرين</p>
                                  <p className="text-3xl font-black text-amber-400 relative z-10">{modalStats.late}</p>
                              </div>
                          </div>

                          {modalStats.isPerfect && (
                              <div className="bg-gradient-to-r from-yellow-500/20 via-amber-500/20 to-yellow-500/20 border border-yellow-500/30 p-4 rounded-2xl flex items-center justify-center gap-3 animate-pulse-slow">
                                  <ShieldAlert className="text-yellow-400 w-6 h-6" />
                                  <span className="text-yellow-400 font-black text-lg">
                                      {sessionFilterPatrol !== 'الكل' ? 'تمام الطليعة !' : sessionFilterUnit !== 'الكل' ? 'تمام الوحدة !' : 'تمام الفوج !'}
                                  </span>
                                  <ShieldAlert className="text-yellow-400 w-6 h-6" />
                              </div>
                          )}
                      </div>

                      <div className="glass-panel rounded-[2.5rem] overflow-hidden">
                          <div className="overflow-x-auto w-full">
                          <table className="w-full text-right border-collapse whitespace-nowrap">
                              <thead className="bg-black/60 text-zinc-500 text-[10px] font-black uppercase">
                                  <tr>
                                      <th className="px-8 py-5">الاسم الكامل</th>
                                      <th className="px-8 py-5 text-center">الوحدة</th>
                                      <th className="px-8 py-5 text-center">الطليعة</th>
                                      <th className="px-8 py-5 text-center">تاريخ الميلاد</th>
                                      <th className="px-8 py-5 text-center">حالة الحضور</th>
                                      <th className="px-8 py-5 text-center">النقاط</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/50">
                                  {filteredAttendanceRecords.map(record => {
                                      const m = members.find(mem => mem.id === record.memberId);
                                      if (!m) return null;
                                      return (
                                      <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                                          <td className="px-8 py-4 font-black text-white">
                                              <div className="flex items-center gap-3">
                                                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                                                      {m.photoUrl ? (
                                                          <img src={m.photoUrl} alt={m.fullName} className="w-full h-full object-cover" />
                                                      ) : (
                                                          <span className="text-xs font-black text-zinc-500">{m.fullName[0]}</span>
                                                      )}
                                                  </div>
                                                  <div className="flex flex-col">
                                                    <MemberName name={m.fullName} nameForeign={m.fullNameForeign} size="sm" />
                                                    <span className="text-[10px] text-zinc-500 font-mono">{m.membershipId}</span>
                                                  </div>
                                              </div>
                                          </td>
                                          <td className="px-8 py-4 text-center font-bold text-zinc-400 text-xs">{m.unit?.replace('وحدة ', '') || '--'}</td>
                                          <td className="px-8 py-4 text-center font-bold text-zinc-400 text-xs">{m.patrol?.replace('طليعة ', '') || '--'}</td>
                                          <td className="px-8 py-4 text-center font-mono text-xs text-zinc-500">{m.dob}</td>
                                          <td className="px-8 py-4 text-center">
                                              <div className={`flex justify-center gap-1 bg-black/40 p-1.5 rounded-xl w-fit mx-auto ${isSessionLocked ? 'opacity-50 pointer-events-none' : ''}`}>
                                                  <AttendanceToggle label="حاضر" active={record.status === AttendanceStatus.Present} color="emerald" onClick={() => handleAttendanceChange(m.id, AttendanceStatus.Present)} />
                                                  <AttendanceToggle label="غائب" active={record.status === AttendanceStatus.Absent} color="red" onClick={() => handleAttendanceChange(m.id, AttendanceStatus.Absent)} />
                                                  <AttendanceToggle label="متأخر" active={record.status === AttendanceStatus.Late} color="amber" onClick={() => handleAttendanceChange(m.id, AttendanceStatus.Late)} />
                                                  <AttendanceToggle label="مبرر" active={record.status === AttendanceStatus.Excused} color="fuchsia" onClick={() => handleAttendanceChange(m.id, AttendanceStatus.Excused)} />
                                              </div>
                                          </td>
                                          <td className="px-8 py-4 text-center font-black text-violet-400 text-lg">+{record.points}</td>
                                      </tr>
                                  )})}
                              </tbody>
                          </table>
                          </div>
                      </div>
                  </div>

                  <div className="p-6 sm:p-8 bg-zinc-900/60 flex flex-col sm:flex-row justify-end gap-4 shrink-0">
                      <button onClick={() => window.print()} className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 text-zinc-300 font-black hover:bg-white/10 transition flex items-center justify-center gap-3 min-h-[44px]">
                          <Printer size={20}/> طباعة القائمة
                      </button>
                      {!isSessionLocked && (
                          <button onClick={handleSaveSession} className="w-full sm:w-auto px-12 py-4 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black shadow-xl transform hover:-translate-y-1 transition flex items-center justify-center gap-3 min-h-[44px]">
                              <CheckCircle size={20}/> تثبيت الحصة
                          </button>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* SANCTION MODAL */}
      {isSanctionModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/98 backdrop-blur-3xl p-0 sm:p-4 animate-fade-in">
              <div className="glass-panel w-full max-w-xl rounded-t-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl bg-zinc-900 max-h-[90vh] flex flex-col">
                  <div className="p-6 sm:p-8 bg-black/40 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-4 text-red-500">
                          <AlertTriangle size={24} />
                          <h3 className="text-xl sm:text-2xl font-black text-white">تسجيل عقوبة انضباطية</h3>
                      </div>
                      <button onClick={() => setIsSanctionModalOpen(false)} className="p-3 text-zinc-500 hover:text-white transition-all bg-white/5 rounded-2xl"><X size={24}/></button>
                  </div>
                  <div className="p-6 sm:p-10 space-y-6 sm:space-y-8 text-right overflow-y-auto scrollbar-thin">
                      <InputGroup label="اختيار العضو المعني">
                          <CustomSelect 
                            value={sanctionMemberId ? members.find(m => m.id === sanctionMemberId)?.fullName || '' : ''} 
                            options={members.map(m => m.fullName)} 
                            onChange={(name: string) => {
                                const member = members.find(m => m.fullName === name);
                                if (member) setSanctionMemberId(member.id);
                            }} 
                          />
                      </InputGroup>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <InputGroup label="نوع المخالفة">
                            <CustomSelect value={sanctionType} options={settings.violationTypes} onChange={setSanctionType} />
                        </InputGroup>
                        <InputGroup label="خصم النقاط">
                            <input type="number" value={sanctionPoints} onChange={(e) => setSanctionPoints(Number(e.target.value))} placeholder="10" className="glass-input w-full p-4 rounded-2xl text-center font-black text-red-500" />
                        </InputGroup>
                      </div>
                      <InputGroup label="وصف المخالفة وتاريخ الإجراء">
                          <textarea value={sanctionDescription} onChange={(e) => setSanctionDescription(e.target.value)} className="glass-input w-full p-4 rounded-2xl h-32 outline-none" placeholder="اشرح تفاصيل المخالفة هنا..."></textarea>
                      </InputGroup>
                      <button onClick={handleSaveSanction} className="w-full bg-red-600 hover:bg-red-500 text-white py-5 rounded-2xl font-black shadow-xl transition transform active:scale-95 flex items-center justify-center gap-3 min-h-[44px]">
                          <CheckCircle size={20}/> تأكيد وتسجيل العقوبة
                      </button>
                  </div>
              </div>
          </div>
      )}

      <DeleteConfirmModal 
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          if (sanctionToDelete) {
            onDeleteSanction(sanctionToDelete);
            setDeleteModalOpen(false);
          }
        }}
        title="حذف عقوبة"
        message="هل أنت متأكد من حذف هذه العقوبة؟ سيتم استرجاع النقاط المخصومة للعضو تلقائياً."
      />
    </div>
  );
};

// HELPER COMPONENTS
const ProgressBar = ({ label, pct, color, count }: any) => (
    <div className="space-y-2">
        <div className="flex justify-between items-end">
            <span className="text-xs font-black text-zinc-400">{label}</span>
            <span className={`text-sm font-black ${color.replace('bg-','text-')}`}>{Math.round(pct)}% <span className="text-[10px] text-zinc-500 font-medium">({count})</span></span>
        </div>
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <div className={`h-full ${color} transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.2)]`} style={{ width: `${pct}%` }}></div>
        </div>
    </div>
);

const StatBox = ({ label, count, color }: any) => (
    <div className="bg-black/30 p-3 rounded-2xl text-center">
        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{label}</p>
        <p className={`text-xl font-black mt-1 ${color}`}>{count}</p>
    </div>
);

const InputGroup = ({ label, children }: any) => (
    <div className="space-y-2 w-full text-right">
        <label className="text-sm font-black text-zinc-500 block mr-1">{label}</label>
        {children}
    </div>
);

const AttendanceToggle = ({ label, active, color, onClick }: any) => {
    const colors = {
        emerald: active ? 'bg-emerald-600 text-white' : 'hover:bg-emerald-500/10 text-emerald-400',
        red: active ? 'bg-red-600 text-white' : 'hover:bg-red-500/10 text-red-400',
        amber: active ? 'bg-amber-600 text-white' : 'hover:bg-amber-500/10 text-amber-400',
        fuchsia: active ? 'bg-fuchsia-600 text-white' : 'hover:bg-fuchsia-500/10 text-fuchsia-400'
    };
    return (
        <button onClick={onClick} className={`w-8 h-8 rounded-lg text-xs font-black transition-all flex items-center justify-center ${colors[color as keyof typeof colors]}`}>
            {label}
        </button>
    );
};

const PointSettingItem = ({ label, value, onChange, icon: Icon, color, isActiveTabSettings }: any) => (
    <div className="bg-black/40 p-6 rounded-2xl flex items-center justify-between group transition-colors">
        <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${isActiveTabSettings ? `text-${color}-400 bg-${color}-500/10` : ''}`}><Icon size={20}/></div>
            <span className="text-sm font-bold text-zinc-300">{label}</span>
        </div>
        <div className="flex items-center gap-3">
            <button onClick={() => onChange(value - 1)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 flex items-center justify-center transition">-</button>
            <span className="w-12 text-center font-black text-white text-lg">{value}</span>
            <button onClick={() => onChange(value + 1)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 flex items-center justify-center transition">+</button>
        </div>
    </div>
);
