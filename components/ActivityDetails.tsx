import React, { useState } from 'react';
import { Activity, Member, FinancialTransaction, Equipment, Uniform, BorrowRecord, UniformCustody } from '../types';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Users, Calendar, DollarSign, 
  Package, Clock, Edit, Trash2, FileText, 
  MapPin, Tent, Printer
} from 'lucide-react';
import { StatusBadge } from './ActivitiesView';
import { ActivityParticipants } from './ActivityParticipants';
import { ActivityFinanceTab } from './ActivityFinanceTab';
import { ActivityScheduleTab } from './ActivityScheduleTab';
import { ActivityEquipmentTab } from './ActivityEquipmentTab';
import { ActivityAttendanceTab } from './ActivityAttendanceTab';
import { CountdownTimer } from './CountdownTimer';
import { ActivityStatus } from '../types';

interface ActivityDetailsProps {
  activity: Activity;
  onUpdate: (activity: Activity) => void;
  onBack: () => void;
  members: Member[];
  onDelete: () => void;
  onEdit: () => void;
  transactions?: FinancialTransaction[];
  setTransactions?: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  equipment: Equipment[];
  uniforms: Uniform[];
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
}

type TabType = 'overview' | 'participants' | 'attendance' | 'finance' | 'schedule' | 'equipment';

export const ActivityDetails: React.FC<ActivityDetailsProps> = ({ 
  activity, onUpdate, onBack, members, onDelete, onEdit, transactions, setTransactions,
  equipment, uniforms, borrowRecords, setBorrowRecords, uniformCustody, setUniformCustody
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: FileText },
    { id: 'participants', label: 'المشاركين', icon: Users },
    { id: 'attendance', label: 'الحضور', icon: Clock },
    { id: 'finance', label: 'المالية', icon: DollarSign },
    { id: 'schedule', label: 'البرنامج', icon: Calendar },
    { id: 'equipment', label: 'العتاد', icon: Package },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative">
        {activity.coverImage && activity.coverImage.trim() !== "" && (
          <div className="absolute inset-0 z-0">
            <img src={activity.coverImage} alt={activity.name} className="w-full h-full object-cover opacity-20" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-transparent"></div>
          </div>
        )}
        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-6">
              <button onClick={onBack} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-zinc-400 hover:text-white mt-1 shrink-0">
                <ArrowRight size={20} />
              </button>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  {activity.activityLogo && (
                    <img src={activity.activityLogo} alt="شعار النشاط" className="w-12 h-12 rounded-full object-cover border-2 border-white/20" />
                  )}
                  <h2 className="text-3xl font-black text-white tracking-tight">{activity.name}</h2>
                  <StatusBadge status={activity.status} />
                  {activity.activityType && (
                    <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-500/30">
                      {activity.activityType}
                    </span>
                  )}
                </div>
                {activity.activitySlogan && (
                  <p className="text-violet-300 font-bold text-lg mb-2 italic">"{activity.activitySlogan}"</p>
                )}
                <p className="text-zinc-400 max-w-2xl text-sm leading-relaxed mb-4">{activity.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <Calendar size={16} className="text-violet-400" />
                    <span>{new Date(activity.startDate).toLocaleDateString('ar-DZ')} - {new Date(activity.endDate).toLocaleDateString('ar-DZ')}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <MapPin size={16} className="text-violet-400" />
                    <span>{activity.location}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <Tent size={16} className="text-violet-400" />
                    <span>{Array.isArray(activity.organizingUnit) ? activity.organizingUnit.join('، ') : activity.organizingUnit}</span>
                  </div>
                  {activity.targetUnits && activity.targetUnits.length > 0 && (
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Users size={16} className="text-violet-400" />
                      <span>المعنيون: {activity.targetUnits.join('، ')}</span>
                    </div>
                  )}
                  {activity.status === ActivityStatus.UPCOMING && (
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Clock size={16} className="text-amber-400" />
                      <CountdownTimer targetDate={activity.startDate} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 shrink-0 print:hidden">
              <button onClick={() => window.print()} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-300 transition-colors" title="تصدير تقرير">
                <Printer size={20} />
              </button>
              <button onClick={onEdit} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-300 transition-colors" title="تعديل">
                <Edit size={20} />
              </button>
              <button onClick={onDelete} className="p-2.5 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-red-400 transition-colors" title="حذف">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Tabs Navigation */}
        <div className="relative z-10 flex overflow-x-auto scrollbar-hide border-t border-white/10 bg-black/20">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap transition-colors relative ${isActive ? 'text-violet-400' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'}`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === 'overview' && <ActivityOverview activity={activity} />}
        {activeTab === 'participants' && <ActivityParticipants activity={activity} onUpdate={onUpdate} members={members} />}
        {activeTab === 'attendance' && <ActivityAttendanceTab activity={activity} onUpdate={onUpdate} />}
        {activeTab === 'finance' && <ActivityFinanceTab activity={activity} onUpdate={onUpdate} transactions={transactions} setTransactions={setTransactions} />}
        {activeTab === 'schedule' && <ActivityScheduleTab activity={activity} onUpdate={onUpdate} />}
        {activeTab === 'equipment' && (
          <ActivityEquipmentTab 
            activity={activity} 
            onUpdate={onUpdate} 
            members={members} 
            equipment={equipment}
            uniforms={uniforms}
            borrowRecords={borrowRecords}
            setBorrowRecords={setBorrowRecords}
            uniformCustody={uniformCustody}
            setUniformCustody={setUniformCustody}
          />
        )}
      </div>
    </motion.div>
  );
};

const ActivityOverview = ({ activity }: { activity: Activity }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><FileText size={20} className="text-violet-400" /> الهدف من النشاط</h3>
          <p className="text-zinc-300 leading-relaxed">{activity.goal || 'لم يتم تحديد هدف للنشاط.'}</p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Users size={20} className="text-violet-400" /> إحصائيات المشاركة</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">المشاركين</p>
              <p className="text-2xl font-black text-white">{activity.participants.length} <span className="text-sm text-zinc-500 font-normal">/ {activity.maxParticipants}</span></p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">رسوم المشاركة</p>
              <p className="text-2xl font-black text-white">{activity.participationFee} <span className="text-sm text-zinc-500 font-normal">دج</span></p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">نسبة الحضور</p>
              <p className="text-2xl font-black text-emerald-400">
                {activity.participants.length > 0 
                  ? Math.round((activity.participants.filter((p: any) => p.attendance === 'حاضر').length / activity.participants.length) * 100) 
                  : 0}%
              </p>
            </div>
            <div className="bg-black/20 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-zinc-400 mb-1">الرصيد المالي</p>
              <p className="text-2xl font-black text-blue-400">
                {activity.finance.income.reduce((s: number, i: any) => s + i.amount, 0) - activity.finance.expenses.reduce((s: number, e: any) => s + e.amount, 0)} <span className="text-sm text-zinc-500 font-normal">دج</span>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">معلومات المسؤول</h3>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-xl">
              {activity.responsibleName.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-white">{activity.responsibleName}</p>
              <p className="text-sm text-zinc-400">قائد النشاط</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
