import React from 'react';
import { motion } from 'framer-motion';
import { Info, MapPin, Users, Calendar } from 'lucide-react';
import { AppSettings } from '../../types';
import { toLatinNumerals } from '../../utils';

interface GroupInfoViewProps {
  settings: AppSettings;
}

export const GroupInfoView: React.FC<GroupInfoViewProps> = ({ settings }) => {
  const groupInfo = settings.groupInfo;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 rounded-xl bg-violet-500/10 text-violet-400">
              <Info size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{groupInfo.name}</h2>
              <p className="text-zinc-400">محافظة {groupInfo.governorate}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-zinc-300">
              <Calendar className="text-zinc-500" size={20} />
              <span>تاريخ التأسيس: {toLatinNumerals(groupInfo.foundedDate) || 'غير محدد'}</span>
            </div>
            <div className="flex items-center gap-3 text-zinc-300">
              <MapPin className="text-zinc-500" size={20} />
              <span>رقم الاعتماد: {toLatinNumerals(groupInfo.authNumber) || 'غير محدد'}</span>
            </div>
            <div className="flex items-center gap-3 text-zinc-300">
              <Info className="text-zinc-500" size={20} />
              <span>السنة الكشفية: {toLatinNumerals(groupInfo.currentScoutYear) || 'غير محدد'}</span>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl border border-white/10"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Users className="text-violet-400" />
            الهيكل التنظيمي
          </h3>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">الاسم المختصر</p>
                <p className="font-bold text-white">{groupInfo.shortName || 'غير محدد'}</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">نائب قائد الفوج</p>
                <p className="font-bold text-white">غير محدد</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">المحافظ المالي</p>
                <p className="font-bold text-white">غير محدد</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
