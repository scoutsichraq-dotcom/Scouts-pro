
import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Member, SanctionRecord, DisciplineSettings } from '../types';
import { 
  X, CreditCard, User, FileText, GraduationCap, Users, Award, 
  Activity, MapPin, ShieldAlert, 
  CheckCircle, Briefcase, DollarSign, ShieldCheck,
  Wallet, Flag, Zap, Fingerprint,
  MessageCircle, Compass, Share2,
  Heart as HeartIcon, Calendar as CalendarDays,
  ChevronDown
} from 'lucide-react';
import { MembershipCard } from './MembershipCard';
import QRCode from 'react-qr-code';
import { AnimatePresence } from 'framer-motion';

interface MemberDetailModalProps {
  member: Member;
  onClose: () => void;
  attendance: any[]; 
  violations: SanctionRecord[];
  awards: any[];
  disciplineSettings: DisciplineSettings;
}

const TABS = [
  { id: 'overview', label: 'الرحلة الكشفية', icon: Award },
  { id: 'personal', label: 'المعلومات', icon: User },
  { id: 'scout', label: 'المسار الكشفي', icon: Compass },
  { id: 'finance', label: 'المالية', icon: Wallet },
  { id: 'health', label: 'الصحة', icon: HeartIcon },
  { id: 'education', label: 'الدراسة', icon: GraduationCap },
];

export const MemberDetailModal: React.FC<MemberDetailModalProps> = ({ 
  member, onClose, attendance, violations, disciplineSettings 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCard, setShowCard] = useState(false);
  
  const pointsData = useMemo(() => {
    const vls = violations.filter(v => v.memberId === member.id).reduce((acc, curr) => acc + curr.pointsDeducted, 0);
    const sessionPoints = (attendance?.length || 0) * (disciplineSettings?.points?.present || 10);
    return { 
        vls, 
        sessionPoints, 
        total: sessionPoints - vls 
    };
  }, [member, attendance, violations, disciplineSettings]);

  const qrValue = JSON.stringify({
    id: member.membershipId,
    name: member.fullName,
    unit: member.unit
  });

  const InfoRow = ({ label, value, icon: Icon, isLast = false }: any) => (
      <div className={`flex items-center justify-between py-5 ${!isLast ? 'border-b border-white/5' : ''} group/row hover:bg-white/[0.03] px-6 rounded-2xl transition-all duration-300`}>
          <div className="flex items-center gap-5">
              <div className="p-3 rounded-2xl bg-zinc-900/50 text-zinc-500 group-hover/row:text-violet-400 group-hover/row:bg-violet-500/10 transition-all border border-white/5 shadow-inner">
                <Icon size={18}/>
              </div>
              <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em] mb-0.5">{label}</span>
                  <span className="text-sm font-bold text-zinc-100 group-hover/row:text-white transition-colors">{value || '--'}</span>
              </div>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-zinc-800 group-hover/row:bg-violet-500 group-hover/row:shadow-[0_0_8px_rgba(139,92,246,0.8)] transition-all" />
      </div>
  );

  const ElegantSection = ({ title, icon: Icon, children, accentColor = "violet", collapsible = false, defaultOpen = true }: any) => {
    const [isOpen, setIsOpen] = useState(collapsible ? defaultOpen : true);
    const accents: any = {
        violet: "text-violet-400 border-violet-500/10 bg-violet-500/[0.03] shadow-[inset_0_0_20px_rgba(139,92,246,0.05)]",
        fuchsia: "text-fuchsia-400 border-fuchsia-500/10 bg-fuchsia-500/[0.03] shadow-[inset_0_0_20px_rgba(217,70,239,0.05)]",
        amber: "text-amber-400 border-amber-500/10 bg-amber-500/[0.03] shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]",
        red: "text-rose-400 border-rose-500/10 bg-rose-500/[0.03] shadow-[inset_0_0_20px_rgba(244,63,94,0.05)]",
        purple: "text-purple-400 border-purple-500/10 bg-purple-500/[0.03] shadow-[inset_0_0_20px_rgba(168,85,247,0.05)]",
        blue: "text-blue-400 border-blue-500/10 bg-blue-500/[0.03] shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]",
        emerald: "text-emerald-400 border-emerald-500/10 bg-emerald-500/[0.03] shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]",
        rose: "text-rose-400 border-rose-500/10 bg-rose-500/[0.03] shadow-[inset_0_0_20px_rgba(244,63,94,0.05)]"
    };
    return (
        <div className={`mb-8 rounded-[2rem] bg-zinc-900/20 backdrop-blur-md overflow-hidden shadow-2xl border border-white/5 group/section hover:border-white/10 transition-all duration-500`}>
            <button 
                onClick={() => collapsible && setIsOpen(!isOpen)}
                className={`w-full px-6 py-4 flex items-center justify-between border-b border-white/5 transition-all ${accents[accentColor]} ${collapsible ? 'cursor-pointer hover:bg-white/5' : ''}`}
            >
                <div className="flex items-center gap-3">
                    <div className="p-1 text-current">
                        <Icon size={16} />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{title}</h4>
                </div>
                <div className="flex items-center gap-3">
                    {collapsible && (
                        <div className="p-1 rounded-full bg-white/5 border border-white/5 group-hover/section:border-current/30 transition-colors">
                            <ChevronDown size={12} className={`transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
                        </div>
                    )}
                    <div className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor] animate-pulse" />
                </div>
            </button>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="px-6 py-8">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-500 font-sans">
        {/* Modal Container */}
        <div className="w-full max-w-4xl h-full sm:h-[90vh] flex flex-col relative bg-zinc-950 sm:rounded-[3rem] border-x border-t border-white/10 shadow-2xl overflow-hidden">
            
            {/* Background Lighting & Fantasy Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-violet-600/20 to-transparent" />
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[100px] animate-pulse-slow" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/5 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
                
                {/* Floating Particles (CSS Animation) */}
                <div className="absolute inset-0 opacity-40">
                    {[...Array(30)].map((_, i) => (
                        <div 
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full animate-particle-float"
                            style={{
                                top: `${Math.random() * 100}%`,
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 10}s`,
                                animationDuration: `${15 + Math.random() * 20}s`
                            }}
                        />
                    ))}
                </div>
            </div>
            
            {/* Top Bar - Glassmorphism */}
            <header className="px-6 py-4 flex justify-between items-center relative z-30 border-b border-white/5 bg-zinc-950/40 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-500/10 rounded-xl border border-violet-500/20">
                        <Compass className="text-violet-400 animate-spin-slow" size={18} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">بروفايل الكشاف</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowCard(true)} className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"><CreditCard size={20} /></button>
                    <button className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Share2 size={20} /></button>
                    <button onClick={onClose} className="p-2.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"><X size={24} /></button>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto scrollbar-hide pb-20" dir="rtl">
                {/* Cover Image Section */}
                <div className="h-48 md:h-72 relative">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-zinc-950 z-10" />
                        <img 
                            src={`https://picsum.photos/seed/${member.id}-cover/1200/400?blur=1`} 
                            className="w-full h-full object-cover scale-110 animate-pulse-slow" 
                            referrerPolicy="no-referrer"
                        />
                        {/* Magical Overlay Glow */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(139,92,246,0.4),transparent_70%)]" />
                        
                        {/* Profile Picture & QR Code Section */}
                        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start">
                            {/* QR Code */}
                            <div className="group/qr">
                                <div className="p-1.5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-700 group-hover/qr:scale-110 group-hover/qr:rotate-6 group-hover/qr:bg-white/20">
                                    <div className="bg-white p-1 rounded-lg shadow-inner">
                                        <QRCode value={qrValue} size={35} />
                                    </div>
                                </div>
                            </div>
                            
                            {/* Profile Picture */}
                            <div className="relative group/avatar">
                                <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden border-4 border-zinc-950 shadow-2xl relative z-10 bg-zinc-900 transition-transform duration-500 group-hover/avatar:scale-105">
                                    {member.photoUrl && member.photoUrl.trim() !== "" ? (
                                        <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20">
                                            <User size={40} className="text-white/50" />
                                        </div>
                                    )}
                                </div>
                                <div className="absolute inset-0 bg-violet-500/20 blur-2xl rounded-full z-0 opacity-50 group-hover/avatar:opacity-100 transition-opacity duration-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hero Section - Stats Only */}
                <section className="px-4 md:px-12 -mt-12 md:-mt-16 relative z-20">
                    <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-4 md:gap-16">
                        {/* Stats Bar - Left Side */}
                        <div className="flex-1 min-w-0 space-y-3 md:space-y-10 text-center md:text-right">
                            <div className="hidden md:flex items-center justify-start gap-16 py-6 border-t border-white/5">
                                <div className="flex flex-col items-start group cursor-help">
                                    <span className="text-4xl font-black text-white group-hover:text-violet-400 transition-colors tracking-tighter">{pointsData.total}</span>
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">نقطة تميز</span>
                                </div>
                                <div className="flex flex-col items-start group cursor-help">
                                    <span className="text-4xl font-black text-white group-hover:text-fuchsia-400 transition-colors tracking-tighter">{attendance?.length || 0}</span>
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">نشاط</span>
                                </div>
                                <div className="flex flex-col items-start group cursor-help">
                                    <span className="text-4xl font-black text-white group-hover:text-amber-400 transition-colors tracking-tighter">#1</span>
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">الترتيب</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Unified Highlights Bar - Single Row (No Scroll) */}
                <section className="px-4 py-6 md:px-8 md:py-12">
                    <div className="max-w-5xl mx-auto p-1 rounded-[2.5rem] bg-gradient-to-br from-white/5 via-white/10 to-white/5 border border-white/10 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden relative group/bar">
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-transparent to-fuchsia-600/10 opacity-0 group-hover/bar:opacity-100 transition-opacity duration-1000" />
                        <div className="grid grid-cols-4 divide-x divide-white/5 rtl:divide-x-reverse relative z-10">
                            {[
                                { label: 'فصيلة الدم', value: member.bloodType || 'O+', icon: HeartIcon, color: 'rose', glow: 'rgba(244,63,94,0.4)' },
                                { label: 'الحالة', value: member.status, icon: ShieldCheck, color: 'emerald', glow: 'rgba(16,185,129,0.4)' },
                                { label: 'الطليعة', value: member.patrol?.replace('طليعة ', '') || 'بدون', icon: Users, color: 'blue', glow: 'rgba(59,130,246,0.4)' },
                                { label: 'المالية', value: member.isSubscriptionPaid ? 'مسدد' : 'معلق', icon: Wallet, color: 'amber', glow: 'rgba(245,158,11,0.4)' },
                            ].map((h, i) => (
                                <div key={i} className="flex flex-col items-center justify-center p-2 md:p-6 group/item hover:bg-white/5 transition-all relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-b from-white/0 to-white/[0.03] opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                    <div 
                                        className="mb-2 md:mb-4 p-2 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/5 group-hover/item:scale-110 group-hover/item:border-white/20 transition-all shadow-inner relative"
                                        style={{ boxShadow: `0 0 25px ${h.glow}` }}
                                    >
                                        <h.icon size={16} className="text-zinc-400 group-hover/item:text-white transition-colors md:w-6 md:h-6" />
                                    </div>
                                    <div className="text-center relative z-10 w-full">
                                        <span className="block text-[8px] md:text-[10px] font-black text-zinc-500 uppercase tracking-[0.05em] md:tracking-[0.2em] mb-1 md:mb-1 truncate w-full">{h.label}</span>
                                        <span className="block text-[10px] md:text-sm font-black text-white tracking-tighter truncate w-full px-1">{h.value}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Horizontal Tabs - Floating Glass */}
                <div className="sticky top-0 z-40 bg-zinc-950/40 backdrop-blur-xl border-b border-white/5">
                    <div className="flex items-center justify-around max-w-2xl mx-auto">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button 
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 flex flex-col items-center py-5 relative transition-all group ${isActive ? 'text-violet-400' : 'text-zinc-600 hover:text-zinc-400'}`}
                                >
                                    <Icon size={24} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                    {isActive && (
                                        <motion.div 
                                            layoutId="activeTab" 
                                            className="absolute bottom-0 left-4 right-4 h-[2px] bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-[0_0_15px_rgba(139,92,246,0.8)] rounded-full" 
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content Sections */}
                <div className="px-4 py-4 max-w-4xl mx-auto" dir="rtl">
                    {/* Dynamic Tab Title - Fantasy Style */}
                    <div className="mb-4 text-center relative py-1">
                        <div className="absolute inset-0 flex items-center justify-center blur-3xl opacity-20">
                            <div className="w-48 h-12 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-600 rounded-full animate-pulse" />
                        </div>
                        <h2 className="text-xl md:text-4xl font-black relative z-10 tracking-tighter">
                            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/10 drop-shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                                {TABS.find(t => t.id === activeTab)?.label}
                            </span>
                        </h2>
                        <div className="mt-1 flex items-center justify-center gap-2">
                            <div className="w-6 h-0.5 bg-gradient-to-r from-transparent to-violet-500 rounded-full" />
                            <div className="w-1 h-1 rounded-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.8)] animate-pulse" />
                            <div className="w-6 h-0.5 bg-gradient-to-l from-transparent to-violet-500 rounded-full" />
                        </div>
                    </div>

                    {activeTab === 'overview' && (
                        <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-700">
                            {/* Scout Identity Card - Fantastical */}
                            <div className="relative p-10 rounded-[4rem] bg-gradient-to-br from-zinc-900/60 to-zinc-950 border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden group">
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-600" />
                                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-violet-600/10 rounded-full blur-[100px] group-hover:scale-150 transition-transform duration-1000" />
                                <div className="absolute -left-20 -top-20 w-64 h-64 bg-fuchsia-600/5 rounded-full blur-[80px]" />
                                
                                <div className="relative z-10">
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-5">
                                            <div className="p-4 bg-violet-500/10 rounded-[2rem] border border-violet-500/20 shadow-xl">
                                                <Compass className="text-violet-400" size={32} />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black text-white tracking-tighter">الهوية الكشفية</h3>
                                                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">بطاقة التعريف الرقمية الموحدة</p>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                                            <div className="space-y-1.5">
                                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">الوظيفة</p>
                                                <p className="text-xl font-black text-zinc-100 tracking-tight">{member.scoutJob || 'عضو'}</p>
                                            </div>
                                            <div className="space-y-1.5">
                                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">تاريخ الانضمام</p>
                                                <p className="text-xl font-black text-zinc-100 tracking-tight">{member.joinDate || '2023-01-01'}</p>
                                            </div>
                                            <div className="space-y-1.5">
                                                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">رقم العضوية</p>
                                                <p className="text-xl font-black text-violet-400 tracking-tight">#{member.membershipId}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Achievements Grid - Collapsible Sections */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <ElegantSection title="الأوسمة والجوائز" icon={Award} accentColor="violet" collapsible defaultOpen={false}>
                                    <div className="space-y-4">
                                        {[
                                            { name: 'وسام الاستحقاق', icon: Award, color: 'violet' },
                                            { name: 'شارة المسعف', icon: ShieldCheck, color: 'emerald' },
                                            { name: 'مخيم الربيع', icon: Flag, color: 'amber' }
                                        ].map((a, i) => (
                                            <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group/item">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20">
                                                        <a.icon size={18} />
                                                    </div>
                                                    <span className="text-sm font-black text-zinc-200 group-hover/item:text-white transition-colors">{a.name}</span>
                                                </div>
                                                <CheckCircle size={16} className="text-violet-500 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                            </div>
                                        ))}
                                    </div>
                                </ElegantSection>

                                <ElegantSection title="المهارات والقدرات" icon={Zap} accentColor="fuchsia" collapsible defaultOpen={false}>
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { name: 'الإسعافات', icon: HeartIcon },
                                            { name: 'العقد', icon: Fingerprint },
                                            { name: 'القيادة', icon: Users },
                                            { name: 'التخييم', icon: MapPin },
                                            { name: 'الملاحة', icon: Compass },
                                            { name: 'الإشارة', icon: MessageCircle }
                                        ].map((s, i) => (
                                            <div key={i} className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-fuchsia-500/10 hover:border-fuchsia-500/20 transition-all group/skill">
                                                <s.icon size={20} className="text-zinc-500 group-hover/skill:text-fuchsia-400 transition-colors" />
                                                <span className="text-[10px] font-black text-zinc-300 group-hover/skill:text-white transition-colors">{s.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </ElegantSection>
                            </div>

                            {/* Motivational Quote Section */}
                            <div className="py-10 text-center relative">
                                <div className="absolute inset-0 flex items-center justify-center opacity-5">
                                    <Compass size={200} />
                                </div>
                                <p className="text-2xl md:text-3xl font-sans font-bold text-zinc-400 leading-relaxed relative z-10">
                                    "كن مستعداً.. فالعالم ينتظر بصمتك الفريدة"
                                </p>
                                <div className="w-20 h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent mx-auto mt-6" />
                            </div>
                        </div>
                    )}

                    {activeTab !== 'overview' && (
                        <div className="px-6 py-8 max-w-3xl mx-auto">
                            {activeTab === 'personal' && (
                                <div className="space-y-6">
                                    <ElegantSection title="البيانات الأساسية" icon={FileText} accentColor="violet" collapsible>
                                        <InfoRow label="تاريخ الميلاد" value={member.dob} icon={CalendarDays} />
                                        <InfoRow label="مكان الميلاد" value={member.pob} icon={MapPin} />
                                        <InfoRow label="الرقم الوطني" value={member.nationalId} icon={Fingerprint} isLast />
                                    </ElegantSection>
                                    <ElegantSection title="معلومات التواصل" icon={MessageCircle} accentColor="fuchsia" collapsible defaultOpen={false}>
                                        <InfoRow label="رقم الهاتف" value={member.phone} icon={Activity} />
                                        <InfoRow label="العنوان" value={member.address} icon={MapPin} isLast />
                                    </ElegantSection>
                                </div>
                            )}

                            {activeTab === 'scout' && (
                                <div className="space-y-6">
                                    <ElegantSection title="المسار الكشفي" icon={Award} accentColor="amber" collapsible>
                                        <InfoRow label="الوظيفة" value={member.scoutJob} icon={Briefcase} />
                                        <InfoRow label="تاريخ الانضمام" value={member.joinDate} icon={CalendarDays} isLast />
                                    </ElegantSection>
                                </div>
                            )}

                            {activeTab === 'finance' && (
                                <div className="space-y-6">
                                    <ElegantSection title="الوضعية المالية" icon={DollarSign} accentColor="emerald" collapsible>
                                        <InfoRow label="مبلغ الاشتراك" value={`${member.subscriptionAmount} DA`} icon={Wallet} />
                                        <InfoRow label="حالة الاشتراك" value={member.isSubscriptionPaid ? 'تم الدفع' : 'معلق'} icon={CheckCircle} />
                                        <InfoRow label="مبلغ التأمين" value={`${member.insuranceAmount} DA`} icon={ShieldCheck} />
                                        <InfoRow label="رقم التأمين" value={member.insuranceNumber} icon={FileText} isLast />
                                    </ElegantSection>
                                </div>
                            )}

                            {activeTab === 'health' && (
                                <div className="space-y-6">
                                    <ElegantSection title="الملف الصحي" icon={HeartIcon} accentColor="rose" collapsible>
                                        <InfoRow label="فصيلة الدم" value={member.bloodType} icon={HeartIcon} />
                                        <InfoRow label="الوضع الصحي" value={member.healthStatus} icon={Activity} />
                                        <InfoRow label="أمراض مزمنة" value={member.hasChronicDisease ? 'نعم' : 'لا'} icon={ShieldAlert} isLast />
                                    </ElegantSection>
                                </div>
                            )}

                            {activeTab === 'education' && (
                                <div className="space-y-6">
                                    <ElegantSection title="المسار الدراسي" icon={GraduationCap} accentColor="blue" collapsible>
                                        <InfoRow label="المستوى الدراسي" value={member.educationLevel} icon={GraduationCap} />
                                        <InfoRow label="المؤسسة" value={member.institution} icon={MapPin} />
                                        <InfoRow label="التخصص" value={member.major} icon={Briefcase} isLast />
                                    </ElegantSection>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {showCard && <MembershipCard member={member} onClose={() => setShowCard(false)} />}
        </div>
    </div>
  );
};

