import React from 'react';
import { Project } from '../../types';
import { Download, Printer, FileText, PieChart, Users, Wallet, Target, Info, MapPin, Calendar, CheckCircle2, Clock, AlertCircle, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  project: Project;
}

export const ProjectReportsTab: React.FC<Props> = ({ project }) => {
  const handlePrint = () => {
    window.print();
  };

  const totalIncome = project.finances.filter(f => f.type === 'مدخول').reduce((sum, f) => sum + f.amount, 0);
  const totalExpense = project.finances.filter(f => f.type === 'مصروف').reduce((sum, f) => sum + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const completedTasks = project.tasks.filter(t => t.status === 'مكتملة').length;
  const inProgressTasks = project.tasks.filter(t => t.status === 'قيد التنفيذ').length;
  const notStartedTasks = project.tasks.filter(t => t.status === 'لم تبدأ').length;
  const totalTasks = project.tasks.length;

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
        <div>
          <h3 className="text-3xl font-black text-white flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-inner">
              <PieChart size={32} />
            </div>
            تقارير المشروع
          </h3>
          <p className="text-zinc-400 mt-2 mr-16 text-lg">تحليل شامل للأداء والنتائج</p>
        </div>

        <div className="flex gap-4">
          <motion.button 
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrint}
            className="px-6 py-3 rounded-2xl bg-white/5 text-white font-bold flex items-center gap-2 border border-white/10 hover:bg-white/10 transition-all shadow-lg"
          >
            <Printer size={20} />
            طباعة التقرير
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="relative group overflow-hidden px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold flex items-center gap-2 shadow-xl shadow-indigo-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500" />
            <Download size={20} className="relative z-10" />
            <span className="relative z-10">تصدير PDF</span>
          </motion.button>
        </div>
      </div>

      {/* Report Container */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-[3rem] blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000 print:hidden" />
        
        <div className="relative bg-white text-zinc-900 p-12 rounded-[3rem] shadow-2xl print:shadow-none print:p-0 print:rounded-none overflow-hidden" id="printable-report">
          {/* Decorative Watermark */}
          <div className="absolute top-0 right-0 p-20 opacity-[0.03] pointer-events-none select-none print:hidden">
            <PieChart size={400} />
          </div>

          {/* Report Header */}
          <div className="relative border-b-4 border-zinc-900 pb-10 mb-12 flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-zinc-900 text-white text-xs font-black uppercase tracking-widest">
                تقرير رسمي
              </div>
              <h1 className="text-5xl font-black text-zinc-900 leading-tight">
                {project.name}
              </h1>
              <div className="flex items-center gap-6 text-zinc-500 font-bold">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-indigo-600" />
                  رقم المشروع: {project.projectNumber}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-indigo-600" />
                  تاريخ التقرير: {new Date().toLocaleDateString('ar-DZ')}
                </div>
              </div>
            </div>
            
            <div className="bg-zinc-50 border-2 border-zinc-900 p-6 rounded-[2rem] min-w-[200px] text-center shadow-lg">
              <div className="text-zinc-500 text-xs font-black uppercase tracking-widest mb-2">حالة المشروع</div>
              <div className="text-2xl font-black text-zinc-900">{project.status}</div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            {/* Basic Info Section */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-zinc-900 flex items-center gap-3">
                  <Info size={24} className="text-indigo-600" />
                  المعلومات الأساسية
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: 'نوع المشروع', value: project.type, icon: Tag },
                    { label: 'تاريخ البداية', value: project.startDate, icon: Calendar },
                    { label: 'تاريخ النهاية', value: project.endDate, icon: Calendar },
                    { label: 'الموقع', value: project.location || 'غير محدد', icon: MapPin },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <div className="flex items-center gap-3 text-zinc-500 font-bold">
                        <item.icon size={18} className="text-indigo-600" />
                        {item.label}
                      </div>
                      <div className="text-zinc-900 font-black">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-black text-zinc-900 flex items-center gap-3">
                  <Target size={24} className="text-indigo-600" />
                  الأهداف والوصف
                </h2>
                <div className="space-y-6">
                  <div className="p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100">
                    <h3 className="font-black text-zinc-900 mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-600" />
                      وصف المشروع
                    </h3>
                    <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">{project.description}</p>
                  </div>
                  <div className="p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100">
                    <h3 className="font-black text-zinc-900 mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-600" />
                      الأهداف المسطرة
                    </h3>
                    <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">{project.goals}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial & Progress Section */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-zinc-900 flex items-center gap-3">
                  <Wallet size={24} className="text-indigo-600" />
                  الملخص المالي
                </h2>
                <div className="p-8 bg-zinc-900 text-white rounded-[2.5rem] shadow-xl space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-10 opacity-10">
                    <Wallet size={120} />
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                    <span className="text-zinc-400 font-bold">إجمالي المداخيل</span>
                    <span className="text-xl font-black text-emerald-400">{totalIncome.toLocaleString()} د.ج</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                    <span className="text-zinc-400 font-bold">إجمالي المصاريف</span>
                    <span className="text-xl font-black text-rose-400">{totalExpense.toLocaleString()} د.ج</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-white font-black text-lg">الرصيد الصافي</span>
                    <span className={`text-3xl font-black ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {balance.toLocaleString()} <span className="text-sm opacity-60">د.ج</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-black text-zinc-900 flex items-center gap-3">
                  <PieChart size={24} className="text-indigo-600" />
                  إحصائيات الإنجاز
                </h2>
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 bg-zinc-50 rounded-[2rem] border-2 border-zinc-100 text-center">
                    <div className="text-4xl font-black text-indigo-600 mb-1">{project.progress}%</div>
                    <div className="text-zinc-500 text-xs font-black uppercase tracking-widest">نسبة الإنجاز الكلية</div>
                  </div>
                  <div className="p-6 bg-zinc-50 rounded-[2rem] border-2 border-zinc-100 text-center">
                    <div className="text-4xl font-black text-zinc-900 mb-1">{totalTasks}</div>
                    <div className="text-zinc-500 text-xs font-black uppercase tracking-widest">إجمالي المهام</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'مكتملة', count: completedTasks, color: 'text-emerald-600', icon: CheckCircle2 },
                    { label: 'قيد التنفيذ', count: inProgressTasks, color: 'text-blue-600', icon: Clock },
                    { label: 'لم تبدأ', count: notStartedTasks, color: 'text-zinc-400', icon: AlertCircle },
                  ].map((stat, i) => (
                    <div key={i} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-center">
                      <stat.icon size={20} className={`mx-auto mb-2 ${stat.color}`} />
                      <div className={`text-xl font-black ${stat.color}`}>{stat.count}</div>
                      <div className="text-zinc-500 text-[10px] font-bold uppercase">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-black text-zinc-900 flex items-center gap-3">
                  <Users size={24} className="text-indigo-600" />
                  فريق العمل
                </h2>
                <div className="p-6 bg-zinc-50 rounded-[2rem] border border-zinc-100">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-zinc-500 font-bold">إجمالي المشاركين</span>
                    <span className="text-xl font-black text-zinc-900">{project.participants.length} عضو</span>
                  </div>
                  {project.participants.length > 0 && (
                    <div className="space-y-2">
                      {project.participants.slice(0, 3).map((p, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-white rounded-xl border border-zinc-100 text-sm">
                          <span className="font-bold text-zinc-700">{p.role}</span>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                            p.status === 'نشط' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      ))}
                      {project.participants.length > 3 && (
                        <div className="text-center text-zinc-400 text-xs italic pt-2">
                          + {project.participants.length - 3} مشاركين آخرين في الفريق
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-16 pt-10 border-t-4 border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-400 text-sm font-bold">
            <p>تم إنشاء هذا التقرير آلياً بواسطة نظام Scouts Pro الذكي</p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white font-black">S</div>
              Scouts Pro Management System
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
