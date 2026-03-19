import React, { useState } from 'react';
import { Camp, Member, FinancialTransaction, Equipment, Uniform, BorrowRecord, UniformCustody } from '../types';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Users, Calendar, DollarSign, 
  Package, Edit, Trash2, FileText, 
  MapPin, Tent, Printer, Shield, Clock
} from 'lucide-react';
import { StatusBadge } from './CampsView';
import { CampOverviewTab } from './CampOverviewTab';
import { CampParticipantsTab } from './CampParticipantsTab';
import { CampTeamsTab } from './CampTeamsTab';
import { CampProgramTab } from './CampProgramTab';
import { CampEquipmentTab } from './CampEquipmentTab';
import { CampFinanceTab } from './CampFinanceTab';
import { CountdownTimer } from './CountdownTimer';
import { CampStatus } from '../types';

interface CampDetailsProps {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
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

type TabType = 'overview' | 'participants' | 'teams' | 'program' | 'equipment' | 'finance';

export const CampDetails: React.FC<CampDetailsProps> = ({ 
  camp, onUpdate, onBack, members, onDelete, onEdit, transactions, setTransactions,
  equipment, uniforms, borrowRecords, setBorrowRecords, uniformCustody, setUniformCustody
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: FileText },
    { id: 'participants', label: 'المشاركين والحضور', icon: Users },
    { id: 'teams', label: 'الفرق', icon: Shield },
    { id: 'program', label: 'البرنامج اليومي', icon: Calendar },
    { id: 'equipment', label: 'العتاد واللباس', icon: Package },
    { id: 'finance', label: 'المالية', icon: DollarSign },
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
        {camp.coverImage && camp.coverImage.trim() !== "" && (
          <div className="absolute inset-0 z-0">
            <img src={camp.coverImage} alt={camp.name} className="w-full h-full object-cover opacity-20" referrerPolicy="no-referrer" />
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
                  {camp.campLogo && (
                    <img src={camp.campLogo} alt="شعار المخيم" className="w-12 h-12 rounded-full object-cover border-2 border-white/20" />
                  )}
                  <h2 className="text-3xl font-black text-white tracking-tight">{camp.name}</h2>
                  <StatusBadge status={camp.status} />
                </div>
                <p className="text-zinc-400 max-w-2xl text-sm leading-relaxed mb-4">{camp.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <Calendar size={16} className="text-violet-400" />
                    <span>{new Date(camp.startDate).toLocaleDateString('ar-DZ')} - {new Date(camp.endDate).toLocaleDateString('ar-DZ')}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <MapPin size={16} className="text-violet-400" />
                    <span>{camp.location}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <Tent size={16} className="text-violet-400" />
                    <span>{camp.organizingUnit}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                    <Users size={16} className="text-violet-400" />
                    <span>{camp.participants.length} / {camp.maxParticipants} مشارك</span>
                  </div>
                  {camp.status === CampStatus.UPCOMING && (
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Clock size={16} className="text-amber-400" />
                      <CountdownTimer targetDate={camp.startDate} />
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
                  <motion.div layoutId="activeCampTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === 'overview' && <CampOverviewTab camp={camp} />}
        {activeTab === 'participants' && <CampParticipantsTab camp={camp} onUpdate={onUpdate} members={members} />}
        {activeTab === 'teams' && <CampTeamsTab camp={camp} onUpdate={onUpdate} members={members} />}
        {activeTab === 'program' && <CampProgramTab camp={camp} onUpdate={onUpdate} />}
        {activeTab === 'equipment' && (
          <CampEquipmentTab 
            camp={camp} 
            onUpdate={onUpdate} 
            equipment={equipment}
            uniforms={uniforms}
            borrowRecords={borrowRecords}
            setBorrowRecords={setBorrowRecords}
            uniformCustody={uniformCustody}
            setUniformCustody={setUniformCustody}
          />
        )}
        {activeTab === 'finance' && <CampFinanceTab camp={camp} onUpdate={onUpdate} transactions={transactions} setTransactions={setTransactions} />}
      </div>
    </motion.div>
  );
};
