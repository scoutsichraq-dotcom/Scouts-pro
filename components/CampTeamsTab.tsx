import React, { useState } from 'react';
import { Camp, Member, CampTeam } from '../types';
import { Plus, Trash2, Shield, Users } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  camp: Camp;
  onUpdate: (camp: Camp) => void;
  members: Member[];
}

export const CampTeamsTab: React.FC<Props> = ({ camp, onUpdate }) => {
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamLeader, setNewTeamLeader] = useState('');

  const handleCreateTeam = () => {
    if (!newTeamName) {
      toast.error('الرجاء إدخال اسم الفريق');
      return;
    }

    const newTeam: CampTeam = {
      id: `TEAM-${Date.now()}`,
      name: newTeamName,
      leaderId: newTeamLeader,
      members: [],
      score: 0
    };

    onUpdate({
      ...camp,
      teams: [...camp.teams, newTeam]
    });

    setNewTeamName('');
    setNewTeamLeader('');
    toast.success('تم إنشاء الفريق بنجاح');
  };

  const handleDeleteTeam = (teamId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الفريق؟')) {
      onUpdate({
        ...camp,
        teams: camp.teams.filter(t => t.id !== teamId)
      });
      toast.success('تم حذف الفريق');
    }
  };

  const handleAddMemberToTeam = (teamId: string, memberId: string) => {
    if (!memberId) return;
    
    // Check if member is already in another team
    const isAlreadyInTeam = camp.teams.some(t => t.members.includes(memberId));
    if (isAlreadyInTeam) {
      toast.error('هذا المشارك موجود بالفعل في فريق آخر');
      return;
    }

    onUpdate({
      ...camp,
      teams: camp.teams.map(t => 
        t.id === teamId ? { ...t, members: [...t.members, memberId] } : t
      )
    });
  };

  const handleRemoveMemberFromTeam = (teamId: string, memberId: string) => {
    onUpdate({
      ...camp,
      teams: camp.teams.map(t => 
        t.id === teamId ? { ...t, members: t.members.filter(m => m !== memberId) } : t
      )
    });
  };

  const handleUpdateScore = (teamId: string, change: number) => {
    onUpdate({
      ...camp,
      teams: camp.teams.map(t => 
        t.id === teamId ? { ...t, score: Math.max(0, t.score + change) } : t
      )
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Shield size={20} className="text-violet-400" />
          إنشاء فريق جديد
        </h3>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-2">
            <label className="text-xs text-zinc-400">اسم الفريق</label>
            <input 
              type="text" 
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
              placeholder="مثال: فريق النسور"
            />
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-xs text-zinc-400">قائد الفريق (اختياري)</label>
            <select 
              value={newTeamLeader}
              onChange={(e) => setNewTeamLeader(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="">بدون قائد</option>
              {camp.participants.map(p => (
                <option key={p.memberId} value={p.memberId}>{p.name}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={handleCreateTeam}
            className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors h-[38px]"
          >
            <Plus size={18} />
            إنشاء
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {camp.teams.map(team => {
          const leader = camp.participants.find(p => p.memberId === team.leaderId);
          const availableParticipants = camp.participants.filter(p => !camp.teams.some(t => t.members.includes(p.memberId)));

          return (
            <div key={team.id} className="glass-panel p-5 rounded-2xl border border-white/5 relative group">
              <div className="absolute top-4 left-4">
                <button 
                  onClick={() => handleDeleteTeam(team.id)}
                  className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400">
                  <Shield size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white">{team.name}</h4>
                  <p className="text-xs text-zinc-400">القائد: {leader ? leader.name : 'غير محدد'}</p>
                </div>
              </div>

              <div className="flex items-center justify-between bg-black/20 p-3 rounded-xl border border-white/5 mb-4">
                <span className="text-sm text-zinc-400">النقاط</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => handleUpdateScore(team.id, -5)} className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:bg-white/10 hover:text-white">-</button>
                  <span className="font-black text-emerald-400 text-lg">{team.score}</span>
                  <button onClick={() => handleUpdateScore(team.id, 5)} className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:bg-white/10 hover:text-white">+</button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400 flex items-center gap-1"><Users size={14} /> الأعضاء ({team.members.length})</span>
                </div>
                
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                  {team.members.map(memberId => {
                    const member = camp.participants.find(p => p.memberId === memberId);
                    if (!member) return null;
                    return (
                      <div key={memberId} className="flex items-center justify-between bg-white/5 p-2 rounded-lg text-sm">
                        <span className="text-zinc-300 truncate pr-2">{member.name}</span>
                        <button 
                          onClick={() => handleRemoveMemberFromTeam(team.id, memberId)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-white/5">
                  <select 
                    onChange={(e) => handleAddMemberToTeam(team.id, e.target.value)}
                    value=""
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-zinc-300 text-xs focus:outline-none focus:border-violet-500/50"
                  >
                    <option value="">+ إضافة عضو للفريق</option>
                    {availableParticipants.map(p => (
                      <option key={p.memberId} value={p.memberId}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
        {camp.teams.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500 glass-panel rounded-2xl">
            لا توجد فرق مضافة حتى الآن
          </div>
        )}
      </div>
    </div>
  );
};

// Simple XCircle icon component since it's not imported from lucide-react in this file
const XCircle = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="15" y1="9" x2="9" y2="15"></line>
    <line x1="9" y1="9" x2="15" y2="15"></line>
  </svg>
);
