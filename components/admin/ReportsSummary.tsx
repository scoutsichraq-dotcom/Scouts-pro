import React from 'react';
import { motion } from 'framer-motion';
import { FileBarChart, Download, Calendar, Users, Activity, Landmark } from 'lucide-react';

export const ReportsSummary: React.FC = () => {
  const reports = [
    { id: '1', title: 'التقرير السنوي 2023', type: 'شامل', date: '2024-01-10', icon: FileBarChart, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { id: '2', title: 'تقرير العضوية - الثلاثي الأول', type: 'عضوية', date: '2024-04-05', icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { id: '3', title: 'التقرير المالي السداسي', type: 'مالية', date: '2024-07-01', icon: Landmark, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { id: '4', title: 'تقرير الأنشطة الصيفية', type: 'أنشطة', date: '2024-09-15', icon: Activity, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center min-h-[200px]"
        >
          <div className="p-4 rounded-full bg-violet-500/10 text-violet-400 mb-4">
            <FileBarChart size={32} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">إنشاء تقرير جديد</h3>
          <p className="text-sm text-zinc-400 mb-4">قم بتوليد تقارير مخصصة بناءً على البيانات الحالية</p>
          <button className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20">
            بدء الإنشاء
          </button>
        </motion.div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="text-violet-400" size={20} />
            أحدث التقارير
          </h3>
          {reports.map((report, index) => (
            <motion.div 
              key={report.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-4 rounded-xl bg-black/20 border border-white/5 hover:border-white/10 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${report.bg} ${report.color}`}>
                  <report.icon size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">{report.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-zinc-400 bg-white/5 px-2 py-0.5 rounded-md">{report.type}</span>
                    <span className="text-xs text-zinc-500">{new Date(report.date).toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
              </div>
              <button className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="تحميل">
                <Download size={18} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
