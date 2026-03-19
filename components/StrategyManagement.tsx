import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, TrendingUp, Calendar as CalendarIcon, Lightbulb, 
  Plus, CheckCircle2, Clock, 
  ArrowUpRight, Activity, FileText, ShieldAlert, LayoutDashboard,
  Search, Filter, MoreVertical, Edit2, Trash2, ChevronDown, ChevronUp, BarChart2, X
} from 'lucide-react';
import { 
  StrategicGoal, StrategicPlan, SmartEvent, Risk, SmartRecommendation, 
  GoalType, GoalStatus, EventType, RiskLevel, RecommendationPriority 
} from '../types';

export function StrategyManagement() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'goals' | 'plans' | 'events' | 'risks' | 'recommendations'>('dashboard');
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  return (
    <div className="h-full flex flex-col space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Target className="text-violet-500" size={32} />
            الإستراتيجية والتخطيط
          </h1>
          <p className="text-zinc-400 mt-2 font-medium">إدارة الأهداف، الخطط، المناسبات، وتقييم الأداء</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative group rounded-xl p-[1px] overflow-hidden shadow-[0_0_20px_rgba(139,92,246,0.15)] hover:shadow-[0_0_30px_rgba(217,70,239,0.25)] transition-shadow duration-500"
            onClick={() => setIsGoalModalOpen(true)}
          >
            {/* Moving gradient border */}
            <span className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#18181b_0%,#8b5cf6_50%,#18181b_100%)] group-hover:bg-[conic-gradient(from_90deg_at_50%_50%,#18181b_0%,#d946ef_50%,#18181b_100%)] transition-colors duration-500"></span>
            
            {/* Button body */}
            <div className="relative flex items-center gap-2 px-6 py-3 bg-black rounded-xl z-10 overflow-hidden">
              {/* Magical background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 via-fuchsia-600/20 to-cyan-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Animated light sweep */}
              <motion.div 
                className="absolute inset-0 w-[200%] -left-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 opacity-0 group-hover:opacity-100"
                animate={{ x: ['0%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
              
              <Plus size={20} className="text-violet-400 group-hover:text-fuchsia-300 transition-colors relative z-10 drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
              <span className="font-bold text-white relative z-10 tracking-wide drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">إضافة هدف جديد</span>
              
              {/* Floating particles */}
              <motion.div 
                className="absolute top-1 right-4 w-1 h-1 bg-fuchsia-400 rounded-full shadow-[0_0_5px_#d946ef]"
                animate={{ y: [0, -10, 0], opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div 
                className="absolute bottom-1 left-6 w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_5px_#22d3ee]"
                animate={{ y: [0, -8, 0], opacity: [0, 1, 0], scale: [0, 1.2, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              />
            </div>
          </motion.button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide shrink-0">
        <TabButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="لوحة القيادة" />
        <TabButton active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} icon={Target} label="الأهداف" />
        <TabButton active={activeTab === 'plans'} onClick={() => setActiveTab('plans')} icon={FileText} label="الخطط" />
        <TabButton active={activeTab === 'events'} onClick={() => setActiveTab('events')} icon={CalendarIcon} label="المناسبات" />
        <TabButton active={activeTab === 'risks'} onClick={() => setActiveTab('risks')} icon={ShieldAlert} label="المخاطر" />
        <TabButton active={activeTab === 'recommendations'} onClick={() => setActiveTab('recommendations')} icon={Lightbulb} label="التوصيات" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && <StrategyDashboard key="dashboard" />}
          {activeTab === 'goals' && <GoalsList key="goals" />}
          {activeTab === 'plans' && <PlansList key="plans" />}
          {activeTab === 'events' && <EventsList key="events" />}
          {activeTab === 'risks' && <RisksList key="risks" />}
          {activeTab === 'recommendations' && <RecommendationsList key="recommendations" />}
        </AnimatePresence>
      </div>

      {/* Goal Modal */}
      {isGoalModalOpen && (
        <GoalModal onClose={() => setIsGoalModalOpen(false)} />
      )}
    </div>
  );
}

// --- Subcomponents ---

function TabButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
        active 
          ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' 
          : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200 border border-transparent'
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );
}

function StrategyDashboard() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="الأهداف النشطة" value="12" icon={Target} color="violet" trend="+2 هذا الشهر" />
        <StatCard title="نسبة الإنجاز العام" value="68%" icon={TrendingUp} color="emerald" trend="+5% عن الشهر الماضي" />
        <StatCard title="المناسبات القادمة" value="3" icon={CalendarIcon} color="amber" trend="خلال 30 يوم" />
        <StatCard title="توصيات للتحسين" value="5" icon={Lightbulb} color="fuchsia" trend="2 عاجلة" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="text-violet-400" size={20} />
              مؤشر الأداء الاستراتيجي
            </h3>
            <select className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-zinc-300">
              <option>هذا العام</option>
              <option>العام الماضي</option>
            </select>
          </div>
          <div className="h-64 flex items-center justify-center bg-white/5 rounded-xl border border-white/5">
            <span className="text-zinc-500 font-medium">مساحة الرسم البياني (سيتم إضافتها لاحقاً)</span>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CalendarIcon className="text-amber-400" size={20} />
              المناسبات القادمة
            </h3>
            <button className="text-xs text-violet-400 hover:text-violet-300 font-bold">عرض الكل</button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-zinc-200">يوم العلم</h4>
                  <span className="text-xs font-bold px-2 py-1 rounded-md bg-amber-500/20 text-amber-400">وطنية</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1"><Clock size={14} /> 16 أفريل 2024</span>
                  <span className="flex items-center gap-1"><CheckCircle2 size={14} /> قيد التحضير</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon: Icon, color, trend }: any) {
  const colorClasses = {
    violet: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    fuchsia: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/10 blur-[50px] rounded-full -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-50`}></div>
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-bold text-zinc-400 mb-1">{title}</p>
          <h3 className="text-3xl font-black text-white tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl border ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon size={24} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-zinc-500 relative z-10">
        <ArrowUpRight size={14} className="text-emerald-400" />
        <span>{trend}</span>
      </div>
    </div>
  );
}

function GoalsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<GoalType | 'الكل'>('الكل');
  const [filterStatus, setFilterStatus] = useState<GoalStatus | 'الكل'>('الكل');
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  // Mock data for demonstration
  const mockGoals: StrategicGoal[] = [
    {
      id: 'G1',
      title: 'زيادة عدد المنخرطين بنسبة 20%',
      description: 'استقطاب أعضاء جدد من خلال حملات إعلانية في المدارس والجامعات وتفعيل دور الإعلام الكشفي.',
      type: 'متوسطة المدى',
      status: 'قيد التنفيذ',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      progress: 45,
      kpis: [
        { id: 'k1', name: 'عدد المنخرطين الجدد', targetValue: 50, currentValue: 22, unit: 'عضو' },
        { id: 'k2', name: 'عدد الحملات الإعلانية', targetValue: 5, currentValue: 2, unit: 'حملة' }
      ],
      assignedTo: 'M1'
    },
    {
      id: 'G2',
      title: 'تأهيل 10 قادة جدد',
      description: 'تنظيم دورات تدريبية مكثفة للقادة الجدد وتوفير التوجيه اللازم لهم لاجتياز الشارات الخشبية.',
      type: 'طويلة المدى',
      status: 'لم تبدأ',
      startDate: '2024-06-01',
      endDate: '2025-06-01',
      progress: 0,
      kpis: [
        { id: 'k3', name: 'عدد القادة المؤهلين', targetValue: 10, currentValue: 0, unit: 'قائد' }
      ],
      assignedTo: 'M2'
    },
    {
      id: 'G3',
      title: 'تجهيز المقر الجديد للفوج',
      description: 'شراء المعدات اللازمة وتهيئة المقر الجديد ليكون جاهزاً لاستقبال الأنشطة الكشفية.',
      type: 'قصيرة المدى',
      status: 'مكتملة',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      progress: 100,
      kpis: [
        { id: 'k4', name: 'نسبة التجهيز', targetValue: 100, currentValue: 100, unit: '%' }
      ],
      assignedTo: 'M3'
    }
  ];

  const filteredGoals = mockGoals.filter(goal => {
    const matchesSearch = goal.title.toLowerCase().includes(searchTerm.toLowerCase()) || goal.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'الكل' || goal.type === filterType;
    const matchesStatus = filterStatus === 'الكل' || goal.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusColor = (status: GoalStatus) => {
    switch (status) {
      case 'مكتملة': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'قيد التنفيذ': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'متأخرة': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'لم تبدأ': return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getTypeColor = (type: GoalType) => {
    switch (type) {
      case 'طويلة المدى': return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      case 'متوسطة المدى': return 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20';
      case 'قصيرة المدى': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters and Search */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث في الأهداف..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع الأنواع</option>
              <option value="قصيرة المدى">قصيرة المدى</option>
              <option value="متوسطة المدى">متوسطة المدى</option>
              <option value="طويلة المدى">طويلة المدى</option>
            </select>
          </div>
          <div className="relative flex-1 md:w-48">
            <Activity className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع الحالات</option>
              <option value="لم تبدأ">لم تبدأ</option>
              <option value="قيد التنفيذ">قيد التنفيذ</option>
              <option value="مكتملة">مكتملة</option>
              <option value="متأخرة">متأخرة</option>
            </select>
          </div>
        </div>
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {filteredGoals.map((goal) => (
          <div key={goal.id} className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Main Info */}
              <div className="flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{goal.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{goal.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${getTypeColor(goal.type)}`}>
                    {goal.type}
                  </span>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${getStatusColor(goal.status)}`}>
                    {goal.status}
                  </span>
                  <span className="px-3 py-1 rounded-lg text-xs font-medium bg-white/5 text-zinc-300 border border-white/10 flex items-center gap-1.5">
                    <Clock size={14} className="text-zinc-400" />
                    {goal.startDate} - {goal.endDate}
                  </span>
                </div>
              </div>

              {/* Progress & KPIs Summary */}
              <div className="lg:w-72 shrink-0 flex flex-col justify-center space-y-4 lg:border-r border-white/5 lg:pr-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-zinc-300">نسبة الإنجاز</span>
                    <span className="text-sm font-black text-violet-400">{goal.progress}%</span>
                  </div>
                  <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${goal.progress}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        goal.progress === 100 ? 'bg-emerald-500' : 
                        goal.progress > 50 ? 'bg-violet-500' : 
                        goal.progress > 0 ? 'bg-amber-500' : 'bg-zinc-600'
                      }`}
                    />
                  </div>
                </div>
                
                <button 
                  onClick={() => setExpandedGoal(expandedGoal === goal.id ? null : goal.id)}
                  className="w-full flex items-center justify-between px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-zinc-300 transition-colors border border-white/5"
                >
                  <span className="flex items-center gap-2">
                    <BarChart2 size={16} className="text-violet-400" />
                    مؤشرات الأداء ({goal.kpis.length})
                  </span>
                  {expandedGoal === goal.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>

            {/* Expanded KPIs Section */}
            <AnimatePresence>
              {expandedGoal === goal.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-6 mt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {goal.kpis.map(kpi => {
                      const kpiProgress = Math.round((kpi.currentValue / kpi.targetValue) * 100);
                      return (
                        <div key={kpi.id} className="bg-black/20 p-4 rounded-xl border border-white/5">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-sm font-bold text-zinc-200">{kpi.name}</span>
                            <span className="text-xs font-medium text-zinc-500 bg-white/5 px-2 py-1 rounded-md">
                              {kpi.currentValue} / {kpi.targetValue} {kpi.unit}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full"
                                style={{ width: `${Math.min(kpiProgress, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-violet-400 w-8 text-left">{kpiProgress}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {filteredGoals.length === 0 && (
          <div className="glass-panel p-12 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-500/10 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد أهداف مطابقة</h3>
            <p className="text-zinc-400">حاول تغيير معايير البحث أو التصفية.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PlansList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'الكل' | 'مسودة' | 'نشطة' | 'مكتملة' | 'ملغاة'>('الكل');

  // Mock data
  const mockPlans: StrategicPlan[] = [
    {
      id: 'P1',
      title: 'خطة التوسع والانتشار 2024',
      description: 'خطة شاملة لزيادة عدد المنخرطين وتوسيع رقعة النشاط الكشفي في المنطقة.',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      goals: ['G1', 'G2'],
      progress: 35,
      status: 'نشطة'
    },
    {
      id: 'P2',
      title: 'خطة تطوير المقر',
      description: 'تهيئة المقر الجديد وتجهيزه بأحدث المعدات.',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      goals: ['G3'],
      progress: 100,
      status: 'مكتملة'
    }
  ];

  const filteredPlans = mockPlans.filter(plan => {
    const matchesSearch = plan.title.toLowerCase().includes(searchTerm.toLowerCase()) || plan.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'الكل' || plan.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مكتملة': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'نشطة': return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      case 'مسودة': return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
      case 'ملغاة': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters and Search */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث في الخطط..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Activity className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع الحالات</option>
              <option value="مسودة">مسودة</option>
              <option value="نشطة">نشطة</option>
              <option value="مكتملة">مكتملة</option>
              <option value="ملغاة">ملغاة</option>
            </select>
          </div>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPlans.map((plan) => (
          <div key={plan.id} className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <FileText size={24} />
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${getStatusColor(plan.status)}`}>
                  {plan.status}
                </span>
                <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100">
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold text-white mb-2">{plan.title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6 line-clamp-2">{plan.description}</p>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 flex items-center gap-1.5">
                  <Clock size={14} />
                  المدة الزمنية
                </span>
                <span className="font-medium text-zinc-300">{plan.startDate} - {plan.endDate}</span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 flex items-center gap-1.5">
                  <Target size={14} />
                  الأهداف المرتبطة
                </span>
                <span className="font-bold text-violet-400">{plan.goals.length} أهداف</span>
              </div>

              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-zinc-300">نسبة تقدم الخطة</span>
                  <span className="text-sm font-black text-emerald-400">{plan.progress}%</span>
                </div>
                <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${plan.progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      plan.progress === 100 ? 'bg-emerald-500' : 
                      plan.progress > 50 ? 'bg-violet-500' : 
                      plan.progress > 0 ? 'bg-amber-500' : 'bg-zinc-600'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredPlans.length === 0 && (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-500/10 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد خطط مطابقة</h3>
            <p className="text-zinc-400">حاول تغيير معايير البحث أو التصفية.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function EventsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<EventType | 'الكل'>('الكل');

  // Mock data
  const mockEvents: SmartEvent[] = [
    {
      id: 'E1',
      title: 'يوم العلم',
      type: 'وطنية',
      date: '2024-04-16',
      isHijri: false,
      recurrence: 'سنوي',
      description: 'إحياء ذكرى يوم العلم من خلال أنشطة ثقافية وتربوية.',
      status: 'قيد التحضير',
      tasks: ['T1', 'T2']
    },
    {
      id: 'E2',
      title: 'المولد النبوي الشريف',
      type: 'دينية',
      date: '2024-09-15',
      isHijri: true,
      recurrence: 'سنوي',
      description: 'احتفال ديني يتضمن مسابقات في حفظ القرآن الكريم وأناشيد دينية.',
      status: 'مجدولة',
      tasks: []
    },
    {
      id: 'E3',
      title: 'اليوم الوطني للكشافة',
      type: 'كشفية',
      date: '2024-05-27',
      isHijri: false,
      recurrence: 'سنوي',
      description: 'الاحتفال باليوم الوطني للكشافة الإسلامية الجزائرية.',
      status: 'مكتملة',
      evaluation: {
        successRate: 90,
        participantsCount: 150,
        qualityScore: 4.5,
        notes: 'نجاح كبير ومشاركة واسعة.'
      },
      tasks: ['T3']
    }
  ];

  const filteredEvents = mockEvents.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) || event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'الكل' || event.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type: EventType) => {
    switch (type) {
      case 'وطنية': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'دينية': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'كشفية': return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      case 'تربوية': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مكتملة': return 'text-emerald-400';
      case 'قيد التحضير': return 'text-amber-400';
      case 'مجدولة': return 'text-violet-400';
      case 'ملغاة': return 'text-rose-400';
      default: return 'text-zinc-400';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters and Search */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث في المناسبات..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع الأنواع</option>
              <option value="وطنية">وطنية</option>
              <option value="دينية">دينية</option>
              <option value="كشفية">كشفية</option>
              <option value="تربوية">تربوية</option>
              <option value="أخرى">أخرى</option>
            </select>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {filteredEvents.map((event) => (
          <div key={event.id} className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Date Box */}
              <div className="w-full md:w-32 shrink-0 flex flex-col items-center justify-center p-4 rounded-xl bg-black/40 border border-white/5">
                <span className="text-3xl font-black text-white mb-1">
                  {new Date(event.date).getDate()}
                </span>
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  {new Date(event.date).toLocaleString('ar-DZ', { month: 'short' })}
                </span>
                <span className="text-xs text-zinc-500 mt-2">{new Date(event.date).getFullYear()}</span>
              </div>

              {/* Main Info */}
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{event.title}</h3>
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold border ${getTypeColor(event.type)}`}>
                        {event.type}
                      </span>
                      {event.isHijri && (
                        <span className="px-2 py-1 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          هجري
                        </span>
                      )}
                      <span className="text-xs font-medium text-zinc-400 flex items-center gap-1">
                        <Activity size={12} />
                        {event.recurrence}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1.5 text-sm font-bold ${getStatusColor(event.status)}`}>
                      <CheckCircle2 size={16} />
                      {event.status}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-zinc-400 leading-relaxed">{event.description}</p>

                {event.evaluation && (
                  <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-3 gap-4">
                    <div>
                      <span className="block text-xs text-zinc-500 mb-1">نسبة النجاح</span>
                      <span className="text-sm font-bold text-emerald-400">{event.evaluation.successRate}%</span>
                    </div>
                    <div>
                      <span className="block text-xs text-zinc-500 mb-1">عدد المشاركين</span>
                      <span className="text-sm font-bold text-violet-400">{event.evaluation.participantsCount}</span>
                    </div>
                    <div>
                      <span className="block text-xs text-zinc-500 mb-1">التقييم العام</span>
                      <span className="text-sm font-bold text-amber-400">{event.evaluation.qualityScore} / 5</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredEvents.length === 0 && (
          <div className="glass-panel p-12 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-500/10 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد مناسبات مطابقة</h3>
            <p className="text-zinc-400">حاول تغيير معايير البحث أو التصفية.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function RisksList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<RiskLevel | 'الكل'>('الكل');

  // Mock data
  const mockRisks: Risk[] = [
    {
      id: 'R1',
      title: 'نقص التمويل للأنشطة الكبرى',
      description: 'احتمال عدم توفر السيولة المالية الكافية لتنظيم المخيم الصيفي.',
      level: 'عالي',
      status: 'محتمل',
      mitigationPlan: 'البحث عن ممولين جدد، تنظيم حملات تبرع، وتقليل النفقات غير الضرورية.',
      relatedGoalId: 'G3'
    },
    {
      id: 'R2',
      title: 'عزوف الشباب عن الانخراط',
      description: 'تراجع عدد المنخرطين الجدد بسبب المنافسة من الأنشطة الأخرى.',
      level: 'متوسط',
      status: 'مؤكد',
      mitigationPlan: 'تكثيف الحملات الإعلامية، تنويع الأنشطة لتناسب اهتمامات الشباب.',
      relatedGoalId: 'G1'
    }
  ];

  const filteredRisks = mockRisks.filter(risk => {
    const matchesSearch = risk.title.toLowerCase().includes(searchTerm.toLowerCase()) || risk.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = filterLevel === 'الكل' || risk.level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  const getLevelColor = (level: RiskLevel) => {
    switch (level) {
      case 'حرج': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'عالي': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'متوسط': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'منخفض': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters and Search */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث في المخاطر..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع المستويات</option>
              <option value="حرج">حرج</option>
              <option value="عالي">عالي</option>
              <option value="متوسط">متوسط</option>
              <option value="منخفض">منخفض</option>
            </select>
          </div>
        </div>
      </div>

      {/* Risks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRisks.map((risk) => (
          <div key={risk.id} className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${getLevelColor(risk.level)}`}>
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{risk.title}</h3>
                  <span className={`text-xs font-bold ${risk.status === 'مؤكد' ? 'text-rose-400' : 'text-amber-400'}`}>
                    {risk.status}
                  </span>
                </div>
              </div>
              <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">
                <MoreVertical size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-xs font-bold text-zinc-500 mb-1">الوصف</span>
                <p className="text-sm text-zinc-300 leading-relaxed">{risk.description}</p>
              </div>
              
              <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                <span className="block text-xs font-bold text-zinc-500 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  خطة التخفيف
                </span>
                <p className="text-sm text-emerald-100/70 leading-relaxed">{risk.mitigationPlan}</p>
              </div>
            </div>
          </div>
        ))}

        {filteredRisks.length === 0 && (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-500/10 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد مخاطر مطابقة</h3>
            <p className="text-zinc-400">حاول تغيير معايير البحث أو التصفية.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function RecommendationsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<RecommendationPriority | 'الكل'>('الكل');

  // Mock data
  const mockRecommendations: SmartRecommendation[] = [
    {
      id: 'REC1',
      title: 'تحديث برامج التدريب',
      description: 'لوحظ انخفاض في نسبة اجتياز الشارات. يوصى بتحديث المناهج التدريبية لتكون أكثر تفاعلية.',
      priority: 'عاجلة',
      status: 'مقترحة',
      relatedProblem: 'انخفاض نسبة اجتياز الشارات',
      createdAt: '2024-03-15'
    },
    {
      id: 'REC2',
      title: 'تنويع مصادر الدخل',
      description: 'الاعتماد الكبير على الاشتراكات. يوصى بالبحث عن رعاة وتنظيم أنشطة مدرة للدخل.',
      priority: 'متوسطة',
      status: 'قيد التنفيذ',
      relatedProblem: 'نقص التمويل للأنشطة الكبرى',
      createdAt: '2024-02-20'
    }
  ];

  const filteredRecommendations = mockRecommendations.filter(rec => {
    const matchesSearch = rec.title.toLowerCase().includes(searchTerm.toLowerCase()) || rec.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = filterPriority === 'الكل' || rec.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const getPriorityColor = (priority: RecommendationPriority) => {
    switch (priority) {
      case 'عاجلة': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'متوسطة': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'مستقبلية': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مطبقة': return 'text-emerald-400';
      case 'قيد التنفيذ': return 'text-amber-400';
      case 'مقترحة': return 'text-violet-400';
      case 'مرفوضة': return 'text-rose-400';
      default: return 'text-zinc-400';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters and Search */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input 
            type="text" 
            placeholder="البحث في التوصيات..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <select 
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-2.5 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-violet-500/50 transition-colors"
            >
              <option value="الكل">جميع الأولويات</option>
              <option value="عاجلة">عاجلة</option>
              <option value="متوسطة">متوسطة</option>
              <option value="مستقبلية">مستقبلية</option>
            </select>
          </div>
        </div>
      </div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRecommendations.map((rec) => (
          <div key={rec.id} className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${getPriorityColor(rec.priority)}`}>
                  <Lightbulb size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{rec.title}</h3>
                  <span className={`text-xs font-bold ${getStatusColor(rec.status)} flex items-center gap-1`}>
                    <CheckCircle2 size={12} />
                    {rec.status}
                  </span>
                </div>
              </div>
              <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">
                <MoreVertical size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-xs font-bold text-zinc-500 mb-1">الوصف</span>
                <p className="text-sm text-zinc-300 leading-relaxed">{rec.description}</p>
              </div>
              
              <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                <span className="block text-xs font-bold text-zinc-500 mb-1 flex items-center gap-1.5">
                  <Activity size={14} className="text-fuchsia-400" />
                  المشكلة المرتبطة
                </span>
                <p className="text-sm text-fuchsia-100/70 leading-relaxed">{rec.relatedProblem}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-500 pt-4 border-t border-white/5">
                <span className="flex items-center gap-1"><Clock size={12} /> تاريخ الاقتراح: {rec.createdAt}</span>
              </div>
            </div>
          </div>
        ))}

        {filteredRecommendations.length === 0 && (
          <div className="col-span-full glass-panel p-12 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-500/10 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد توصيات مطابقة</h3>
            <p className="text-zinc-400">حاول تغيير معايير البحث أو التصفية.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function GoalModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<GoalType>('قصيرة المدى');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log({ title, description, type, startDate, endDate });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Target className="text-violet-400" size={24} />
            إضافة هدف استراتيجي جديد
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-2">عنوان الهدف</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors"
                placeholder="أدخل عنوان الهدف..."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-2">الوصف</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors h-24 resize-none"
                placeholder="تفاصيل الهدف..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-2">النوع</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as GoalType)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50 transition-colors appearance-none"
                >
                  <option value="قصيرة المدى">قصيرة المدى</option>
                  <option value="متوسطة المدى">متوسطة المدى</option>
                  <option value="طويلة المدى">طويلة المدى</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-2">تاريخ البداية</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-2">تاريخ النهاية</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-500 transition-colors flex items-center gap-2"
            >
              <CheckCircle2 size={20} />
              حفظ الهدف
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
