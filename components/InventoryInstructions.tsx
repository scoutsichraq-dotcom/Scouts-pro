import React from 'react';
import { motion } from 'framer-motion';
import { Info, BookOpen, ShieldCheck, AlertCircle, QrCode, ArrowRightLeft } from 'lucide-react';

export const InventoryInstructions: React.FC = () => {
  const sections = [
    {
      title: 'نظام التتبع والرموز الفريدة',
      icon: QrCode,
      color: 'text-blue-400',
      items: [
        'كل قطعة في المخزن تملك رقماً فريداً (Unique ID) لا يتكرر.',
        'يتم توليد رمز QR تلقائياً لكل قطعة لتسهيل عملية الجرد السريع.',
        'يمكنك طباعة الرموز ولصقها على العتاد لتسهيل التعرف عليه باستخدام الكاميرا.'
      ]
    },
    {
      title: 'الإعارة والعهدة',
      icon: ArrowRightLeft,
      color: 'text-amber-400',
      items: [
        'الإعارة تكون لفترة محددة (أنشطة، مخيمات، أفراد).',
        'العهدة هي مسؤولية طويلة الأمد تقع على عاتق القادة.',
        'يجب دائماً تحديد تاريخ الإرجاع المتوقع لتلقي التنبيهات في حال التأخر.'
      ]
    },
    {
      title: 'الفقدان والتلف',
      icon: AlertCircle,
      color: 'text-rose-400',
      items: [
        'عند تسجيل تلف أو فقدان، يتم خصم الكمية تلقائياً من المخزون.',
        'يجب ذكر السبب بدقة (إهمال، حادث، استهلاك طبيعي) لتحديد المسؤولية.',
        'السجلات تبقى محفوظة للرجوع إليها في التقارير السنوية.'
      ]
    },
    {
      title: 'سلامة العتاد',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      items: [
        'يجب فحص العتاد فور استرجاعه للتأكد من حالته.',
        'العتاد الذي يحتاج صيانة يجب تحويله فوراً لقسم الصيانة لمنع تفاقم الضرر.',
        'تخزين العتاد في الأماكن المخصصة (الرفوف، الخزائن) يطيل من عمره الافتراضي.'
      ]
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 md:p-12 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        {/* Decorative pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-12 relative z-10 text-center md:text-right">
          <div className="p-4 bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-3xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <BookOpen size={48} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-white mb-2">دليل إدارة المخزون</h2>
            <p className="text-zinc-400 text-lg">تعليمات وإرشادات احترافية لضمان سير العمل بكفاءة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          {sections.map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-black/40 border border-white/5 rounded-3xl p-8 hover:bg-white/5 hover:border-white/10 transition-all duration-500 group shadow-xl"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-3 bg-white/5 rounded-2xl ${section.color} group-hover:scale-110 transition-transform duration-500`}>
                  <section.icon size={28} />
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors duration-300">
                  {section.title}
                </h3>
              </div>
              <ul className="space-y-4">
                {section.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-zinc-400 text-base leading-relaxed">
                    <div className="mt-2 w-2 h-2 rounded-full bg-emerald-500/50 shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 p-8 bg-gradient-to-r from-blue-500/10 to-indigo-600/10 border border-blue-500/20 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10 shadow-xl"
        >
          <div className="p-4 bg-blue-500/20 rounded-2xl shrink-0">
            <Info className="text-blue-400" size={32} />
          </div>
          <div>
            <p className="text-blue-400 font-black text-xl mb-2">نصيحة احترافية</p>
            <p className="text-blue-200/80 text-base leading-relaxed">
              استخدم نظام "الوصلات" (Vouchers) عند كل عملية إعارة أو توزيع. قم بطباعة الوصل وتوقيعه من طرف المستفيد لضمان الحقوق القانونية والمادية للفوج.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
