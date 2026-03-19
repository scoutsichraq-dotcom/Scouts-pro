import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Tent, Shirt, Sparkles
} from 'lucide-react';
import { EquipmentList } from './EquipmentList';
import { UniformList } from './UniformList';
import { Equipment, Uniform, BorrowRecord, MaintenanceRecord, UniformDistribution, UniformCustody, Member, FinancialTransaction, Activity, Camp, LossRecord } from '../types';

interface Props {
  members: Member[];
  activities?: Activity[];
  camps?: Camp[];
  transactions: FinancialTransaction[];
  onAddTransaction: (t: FinancialTransaction) => void;
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
  uniforms: Uniform[];
  setUniforms: React.Dispatch<React.SetStateAction<Uniform[]>>;
  borrowRecords: BorrowRecord[];
  setBorrowRecords: React.Dispatch<React.SetStateAction<BorrowRecord[]>>;
  maintenanceRecords: MaintenanceRecord[];
  setMaintenanceRecords: React.Dispatch<React.SetStateAction<MaintenanceRecord[]>>;
  uniformDistributions: UniformDistribution[];
  setUniformDistributions: React.Dispatch<React.SetStateAction<UniformDistribution[]>>;
  uniformCustody: UniformCustody[];
  setUniformCustody: React.Dispatch<React.SetStateAction<UniformCustody[]>>;
  lossRecords: LossRecord[];
  setLossRecords: React.Dispatch<React.SetStateAction<LossRecord[]>>;
}

export const EquipmentManagement: React.FC<Props> = ({ 
  members, activities = [], camps = [], onAddTransaction,
  equipment, setEquipment,
  uniforms, setUniforms,
  borrowRecords, setBorrowRecords,
  maintenanceRecords, setMaintenanceRecords,
  uniformDistributions, setUniformDistributions,
  uniformCustody, setUniformCustody,
  lossRecords, setLossRecords
}) => {
  const [mainTab, setMainTab] = useState<'equipment' | 'uniforms'>('equipment');

  return (
    <div className="space-y-8 relative min-h-[80vh]" dir="rtl">
      {/* Magical Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className={`absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full mix-blend-screen filter blur-[120px] opacity-20 transition-colors duration-1000 ${mainTab === 'equipment' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
        <div className={`absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full mix-blend-screen filter blur-[150px] opacity-10 transition-colors duration-1000 ${mainTab === 'equipment' ? 'bg-teal-500' : 'bg-indigo-500'}`} />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] opacity-50"></div>
      </div>

      {/* Header Section */}
      <div className="flex flex-col items-center justify-center text-center space-y-6 mb-12">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-sm font-medium"
        >
          <Sparkles size={16} className={mainTab === 'equipment' ? 'text-emerald-400' : 'text-blue-400'} />
          إدارة المخزون والتجهيزات
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl md:text-6xl font-black text-white tracking-tight"
        >
          العتاد <span className={`text-transparent bg-clip-text bg-gradient-to-r transition-colors duration-500 ${mainTab === 'equipment' ? 'from-emerald-400 to-teal-500' : 'from-blue-400 to-indigo-500'}`}>واللباس</span>
        </motion.h1>
      </div>

      {/* Main Section Toggle */}
      <div className="flex justify-center relative z-10">
        <div className="bg-black/40 backdrop-blur-2xl border border-white/10 p-2 rounded-[2rem] flex gap-2 shadow-2xl">
          <button
            onClick={() => setMainTab('equipment')}
            className={`
              flex items-center justify-center gap-3 px-8 sm:px-12 py-4 rounded-[1.5rem] font-bold transition-all duration-500 relative overflow-hidden
              ${mainTab === 'equipment' 
                ? 'text-white shadow-lg scale-100' 
                : 'text-zinc-400 hover:text-white hover:bg-white/5 scale-95'}
            `}
          >
            {mainTab === 'equipment' && (
              <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-600 opacity-90" />
            )}
            <Tent size={24} className={`relative z-10 ${mainTab === 'equipment' ? 'animate-bounce-slow' : ''}`} />
            <span className="text-lg relative z-10">قسم العتاد</span>
          </button>
          
          <button
            onClick={() => setMainTab('uniforms')}
            className={`
              flex items-center justify-center gap-3 px-8 sm:px-12 py-4 rounded-[1.5rem] font-bold transition-all duration-500 relative overflow-hidden
              ${mainTab === 'uniforms' 
                ? 'text-white shadow-lg scale-100' 
                : 'text-zinc-400 hover:text-white hover:bg-white/5 scale-95'}
            `}
          >
            {mainTab === 'uniforms' && (
              <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-90" />
            )}
            <Shirt size={24} className={`relative z-10 ${mainTab === 'uniforms' ? 'animate-bounce-slow' : ''}`} />
            <span className="text-lg relative z-10">قسم اللباس</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mainTab}
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10"
        >
          {mainTab === 'equipment' ? (
            <EquipmentList 
              equipment={equipment} 
              setEquipment={setEquipment} 
              members={members}
              activities={activities}
              camps={camps}
              borrowRecords={borrowRecords}
              setBorrowRecords={setBorrowRecords}
              lossRecords={lossRecords}
              setLossRecords={setLossRecords}
              maintenanceRecords={maintenanceRecords}
              setMaintenanceRecords={setMaintenanceRecords}
              onAddTransaction={onAddTransaction}
            />
          ) : (
            <UniformList 
              uniforms={uniforms} 
              setUniforms={setUniforms} 
              uniformDistributions={uniformDistributions} 
              setUniformDistributions={setUniformDistributions} 
              uniformCustody={uniformCustody}
              setUniformCustody={setUniformCustody}
              members={members} 
              activities={activities}
              camps={camps}
              onAddTransaction={onAddTransaction} 
              lossRecords={lossRecords}
              setLossRecords={setLossRecords}
              maintenanceRecords={maintenanceRecords}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
