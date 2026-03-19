import React, { useState, useMemo } from 'react';
import { Member, Badge, BadgeAward, PointTransaction, Role } from '../types';
import { 
  Trophy, Medal, Star, Shield, Award, Plus, Search, 
  Filter, TrendingUp, Users, Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Edit2 } from 'lucide-react';

interface BadgesViewProps {
  members: Member[];
  badges: Badge[];
  badgeAwards: BadgeAward[];
  pointTransactions: PointTransaction[];
  onAddBadge: () => void;
  onAwardBadge: () => void;
  onAddPoints: () => void;
  onEditBadge: (badge: Badge) => void;
}

export const BadgesView: React.FC<BadgesViewProps> = ({
  members,
  badges,
  badgeAwards,
  pointTransactions,
  onAddBadge,
  onAwardBadge,
  onAddPoints,
  onEditBadge
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'ranking' | 'badges'>('ranking');

  // Calculate points and badges for each member
  const memberStats = useMemo(() => {
    return members.map(member => {
      const memberAwards = badgeAwards.filter(a => a.memberId === member.id);
      const memberPoints = pointTransactions
        .filter(t => t.memberId === member.id)
        .reduce((sum, t) => sum + (t.type === 'earned' ? t.amount : -t.amount), 0);
      
      return {
        ...member,
        totalBadges: memberAwards.length,
        totalPoints: memberPoints,
        awards: memberAwards.map(a => ({
          ...a,
          badge: badges.find(b => b.id === a.badgeId)
        }))
      };
    }).sort((a, b) => {
      // Leaders don't rank by points, put them at the end or handle separately
      if (a.role === Role.Leader && b.role !== Role.Leader) return 1;
      if (a.role !== Role.Leader && b.role === Role.Leader) return -1;
      return b.totalPoints - a.totalPoints;
    });
  }, [members, badges, badgeAwards, pointTransactions]);

  const filteredStats = useMemo(() => {
    return memberStats.filter(m => {
      const matchesSearch = m.fullName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesUnit = unitFilter === 'all' || m.unit === unitFilter;
      return matchesSearch && matchesUnit;
    });
  }, [memberStats, searchTerm, unitFilter]);

  // Stats
  const totalScoutsWithBadges = new Set(badgeAwards.map(a => a.memberId)).size;
  const totalBadgesAwarded = badgeAwards.length;
  const topScouts = memberStats.filter(m => m.role !== Role.Leader).slice(0, 5);

  const getBadgeIcon = (iconName: string, className: string = "") => {
    switch (iconName) {
      case 'medal': return <Medal className={className} />;
      case 'star': return <Star className={className} />;
      case 'shield': return <Shield className={className} />;
      case 'award': return <Award className={className} />;
      default: return <Trophy className={className} />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'bronze': return 'from-amber-700 to-amber-900 text-amber-500 border-amber-700/50';
      case 'silver': return 'from-slate-300 to-slate-500 text-slate-200 border-slate-400/50';
      case 'gold': return 'from-yellow-400 to-yellow-600 text-yellow-300 border-yellow-500/50';
      case 'diamond': return 'from-cyan-300 to-blue-500 text-cyan-200 border-cyan-400/50';
      default: return 'from-zinc-700 to-zinc-900 text-zinc-400 border-zinc-700/50';
    }
  };

  return (
    <div className="flex flex-col flex-1 gap-6 animate-fade-in relative z-10 min-h-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-2">
        <div className="text-right w-full md:w-auto">
          <motion.h1 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-600 tracking-tight drop-shadow-lg flex items-center gap-3 whitespace-nowrap"
          >
            <Trophy className="text-amber-500" size={28} />
            الشارات والترتيب
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 text-sm mt-2 font-medium pr-1 whitespace-nowrap"
          >
            إدارة الاستحقاقات، النقاط، والترتيب العام
          </motion.p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full md:w-auto">
          <button onClick={onAddPoints} className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all min-h-[44px]">
            <TrendingUp size={18} className="text-emerald-400" />
            <span>إضافة نقاط</span>
          </button>
          <button onClick={onAwardBadge} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all min-h-[44px]">
            <Award size={18} />
            <span>منح شارة</span>
          </button>
          <button onClick={onAddBadge} className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all min-h-[44px]">
            <Plus size={18} />
            <span>شارة جديدة</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-zinc-400 text-xs font-bold mb-1">حاملو الشارات</p>
              <h3 className="text-2xl font-black text-white">{totalScoutsWithBadges}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
              <Users size={20} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-zinc-400 text-xs font-bold mb-1">إجمالي الشارات الممنوحة</p>
              <h3 className="text-2xl font-black text-white">{totalBadgesAwarded}</h3>
            </div>
            <div className="p-3 bg-violet-500/10 rounded-xl text-violet-400">
              <Medal size={20} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-zinc-400 text-xs font-bold mb-1">أنواع الشارات</p>
              <h3 className="text-2xl font-black text-white">{badges.length}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Shield size={20} />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-zinc-400 text-xs font-bold mb-1">أعلى نقاط</p>
              <h3 className="text-2xl font-black text-white">{topScouts[0]?.totalPoints || 0}</h3>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
              <Target size={20} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex bg-zinc-900/50 p-1 rounded-2xl border border-white/5 w-fit">
        <button
          onClick={() => setActiveTab('ranking')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'ranking' 
              ? 'bg-zinc-800 text-white shadow-lg' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Trophy size={16} />
          الترتيب العام
        </button>
        <button
          onClick={() => setActiveTab('badges')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            activeTab === 'badges' 
              ? 'bg-zinc-800 text-white shadow-lg' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Shield size={16} />
          دليل الشارات
        </button>
      </div>

      {/* Main Content Area */}
      <div className="glass-panel rounded-3xl overflow-hidden flex flex-col flex-1 shadow-2xl relative min-h-[500px]">
        {activeTab === 'ranking' ? (
          <>
            {/* Filters */}
            <div className="p-4 bg-zinc-900/40 backdrop-blur-xl border-b border-white/5 flex flex-col lg:flex-row gap-4 items-center justify-between sticky top-0 z-30">
              <div className="relative w-full lg:w-96 group">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-amber-400 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="بحث عن كشاف..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  className="w-full bg-black/40 border border-white/10 text-white px-11 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all text-sm"
                />
              </div>
              <div className="flex gap-3 w-full lg:w-auto">
                <div className="w-full lg:w-48 relative">
                  <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                  <select
                    value={unitFilter}
                    onChange={(e) => setUnitFilter(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white pl-4 pr-11 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all text-sm appearance-none"
                  >
                    <option value="all">جميع الوحدات</option>
                    <option value="وحدة البراعم">وحدة البراعم</option>
                    <option value="وحدة الأشبال">وحدة الأشبال</option>
                    <option value="وحدة الكشاف">وحدة الكشاف</option>
                    <option value="وحدة المتقدم">وحدة المتقدم</option>
                    <option value="وحدة الجوالة">وحدة الجوالة</option>
                    <option value="وحدة الزهرات">وحدة الزهرات</option>
                    <option value="وحدة المرشدات">وحدة المرشدات</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Ranking Table */}
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-zinc-900/80 border-b border-white/5 text-zinc-400 text-xs font-bold sticky top-0 z-20 backdrop-blur-md">
                    <th className="px-4 py-3 whitespace-nowrap w-16 text-center">الترتيب</th>
                    <th className="px-4 py-3 whitespace-nowrap">الاسم</th>
                    <th className="px-4 py-3 whitespace-nowrap text-center">النقاط</th>
                    <th className="px-4 py-3 whitespace-nowrap text-center">الشارات</th>
                    <th className="px-4 py-3 whitespace-nowrap">أحدث الشارات</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {filteredStats.map((member, index) => (
                    <tr key={member.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                      <td className="px-4 py-3 text-center">
                        {member.role === Role.Leader ? (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 text-xs font-bold" title="قائد">
                            ق
                          </span>
                        ) : (
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                            index === 0 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                            index === 1 ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
                            index === 2 ? 'bg-amber-700/20 text-amber-600 border border-amber-700/30' :
                            'bg-zinc-800 text-zinc-400'
                          }`}>
                            {index + 1}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={member.photoUrl} alt={member.fullName} className="w-10 h-10 rounded-full object-cover border-2 border-zinc-800" />
                          <div>
                            <div className="font-bold text-white group-hover:text-amber-400 transition-colors">{member.fullName}</div>
                            <div className="text-xs text-zinc-500">{member.unit || 'بدون وحدة'} • {member.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg font-bold">
                          {member.totalPoints}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/10 text-violet-400 rounded-lg font-bold">
                          {member.totalBadges}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {member.awards.slice(0, 3).map((award, i) => award.badge && (
                            <div 
                              key={i} 
                              className={`w-8 h-8 rounded-full bg-gradient-to-br ${getLevelColor(award.badge.level)} flex items-center justify-center border shadow-lg`}
                              title={award.badge.name}
                            >
                              {getBadgeIcon(award.badge.icon, "w-4 h-4")}
                            </div>
                          ))}
                          {member.awards.length > 3 && (
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-xs font-bold text-zinc-400">
                              +{member.awards.length - 3}
                            </div>
                          )}
                          {member.awards.length === 0 && (
                            <span className="text-zinc-600 text-xs italic">لا توجد شارات</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredStats.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-zinc-500">
                        لا يوجد أعضاء مطابقين للبحث
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-4 md:p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4 2xl:gap-6 overflow-y-auto">
            {badges.map(badge => (
              <div key={badge.id} className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col items-center text-center relative group hover:border-white/10 transition-all">
                <button 
                  onClick={() => onEditBadge(badge)}
                  className="absolute top-3 right-3 p-2 bg-zinc-800/80 hover:bg-zinc-700 rounded-lg text-zinc-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Edit2 size={14} />
                </button>
                
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${getLevelColor(badge.level)} flex items-center justify-center border-2 shadow-xl mb-4 transform group-hover:scale-110 transition-transform duration-300`}>
                  {getBadgeIcon(badge.icon, "w-10 h-10")}
                </div>
                
                <h3 className="text-lg font-bold text-white mb-1">{badge.name}</h3>
                <span className="text-xs font-bold px-2 py-1 rounded-md bg-zinc-800 text-zinc-300 mb-3">
                  {badge.type === 'merit' ? 'جدارة' : 
                   badge.type === 'skill' ? 'مهارة' : 
                   badge.type === 'participation' ? 'مشاركة' : 'قيادة'}
                </span>
                
                <p className="text-sm text-zinc-400 mb-4 line-clamp-2">{badge.description}</p>
                
                <div className="mt-auto w-full flex justify-between items-center pt-4 border-t border-white/5">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
                    <TrendingUp size={14} />
                    <span>{badge.points} نقطة</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
                    <Users size={14} />
                    <span>{badgeAwards.filter(a => a.badgeId === badge.id).length} حائز</span>
                  </div>
                </div>
              </div>
            ))}
            {badges.length === 0 && (
              <div className="col-span-full py-12 text-center text-zinc-500 flex flex-col items-center">
                <Shield size={48} className="mb-4 opacity-20" />
                <p>لا توجد شارات مسجلة في النظام</p>
                <button onClick={onAddBadge} className="mt-4 text-violet-400 hover:text-violet-300 text-sm font-bold">
                  إضافة شارة جديدة
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
