import React, { useState } from 'react';
import { Camp, CampStatus, Member } from '../types';
import { Save, ArrowRight, Image as ImageIcon, FileText, Calendar, Users, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  initialData?: Camp;
  onSave: (camp: Camp) => void;
  onCancel: () => void;
  members: Member[];
}

export const CampForm: React.FC<Props> = ({ initialData, onSave, onCancel, members }) => {
  const [formData, setFormData] = useState<Partial<Camp>>(
    initialData || {
      name: '',
      description: '',
      goal: '',
      location: '',
      startDate: '',
      endDate: '',
      organizingUnit: '',
      commanderId: '',
      commanderName: '',
      maxParticipants: 50,
      participationFee: 0,
      ageGroup: '',
      status: CampStatus.DRAFT,
      participants: [],
      teams: [],
      finance: { income: [], expenses: [] },
      schedule: [],
      equipment: [],
      coverImage: '',
      campLogo: ''
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const commander = members.find(m => m.id === formData.commanderId);
    
    const campToSave: Camp = {
      ...formData,
      id: initialData?.id || `CAMP-${Date.now()}`,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      commanderName: commander ? commander.fullName : formData.commanderName || '',
    } as Camp;

    onSave(campToSave);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10"
    >
      <div className="bg-gradient-to-l from-violet-900/40 to-black/40 p-6 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-zinc-400 hover:text-white">
            <ArrowRight size={20} />
          </button>
          <h2 className="text-2xl font-black text-white">{initialData ? 'تعديل بيانات المخيم' : 'إنشاء مخيم جديد'}</h2>
        </div>
        <button onClick={handleSubmit} className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-violet-500/20">
          <Save size={18} />
          <span>حفظ المخيم</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Logo Upload - Top Center */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="relative group">
            <div className={`w-32 h-32 rounded-full border-4 border-white/10 overflow-hidden flex items-center justify-center bg-black/20 transition-all ${!formData.campLogo ? 'border-dashed hover:border-violet-500/50' : ''}`}>
              {formData.campLogo ? (
                <img src={formData.campLogo} alt="شعار المخيم" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-zinc-500 group-hover:text-violet-400 transition-colors">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-xs font-bold">شعار المخيم</span>
                </div>
              )}
            </div>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setFormData(prev => ({ ...prev, campLogo: reader.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              title="تغيير الشعار"
            />
          </div>
          <p className="text-xs text-zinc-500 mt-3">انقر لرفع شعار المخيم (اختياري)</p>
        </div>

        {/* Basic Info */}
        <div>
          <h3 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2"><FileText size={18} /> المعلومات الأساسية</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">اسم المخيم *</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: المخيم الصيفي"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">صورة الغلاف</label>
              <div className="relative">
                <ImageIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setFormData(prev => ({ ...prev, coverImage: reader.result as string }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }} 
                  className="w-full bg-black/20 border border-white/10 rounded-xl pr-10 pl-4 py-2 text-white focus:border-violet-500/50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-500/10 file:text-violet-400 hover:file:bg-violet-500/20" 
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-300">وصف المخيم</label>
              <textarea 
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="وصف تفصيلي للمخيم..."
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-300">أهداف المخيم</label>
              <input 
                type="text"
                value={formData.goal}
                onChange={(e) => setFormData({...formData, goal: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="الأهداف التربوية والكشفية..."
              />
            </div>
          </div>
        </div>

        {/* Organizational Info */}
        <div>
          <h3 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2"><Calendar size={18} /> المعلومات التنظيمية</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الموقع *</label>
              <div className="relative">
                <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                  required
                  type="text" 
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                  placeholder="مكان إقامة المخيم"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الوحدة المنظمة *</label>
              <input 
                required
                type="text" 
                value={formData.organizingUnit}
                onChange={(e) => setFormData({...formData, organizingUnit: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: الفوج، وحدة الكشاف..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">تاريخ البداية *</label>
              <input 
                required
                type="date" 
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">تاريخ النهاية *</label>
              <input 
                required
                type="date" 
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">قائد المخيم *</label>
              <select 
                required
                value={formData.commanderId}
                onChange={(e) => setFormData({...formData, commanderId: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                <option value="">اختر قائد المخيم...</option>
                {members.filter(m => m.role === 'قائد').map(m => (
                  <option key={m.id} value={m.id}>{m.fullName}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">حالة المخيم</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as CampStatus})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              >
                {Object.values(CampStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Participation Settings */}
        <div>
          <h3 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2"><Users size={18} /> إعدادات المشاركة</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الحد الأقصى للمشاركين *</label>
              <input 
                required
                type="number" 
                min="1"
                value={formData.maxParticipants}
                onChange={(e) => setFormData({...formData, maxParticipants: Number(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">رسوم المشاركة (دج) *</label>
              <input 
                required
                type="number" 
                min="0"
                value={formData.participationFee}
                onChange={(e) => setFormData({...formData, participationFee: Number(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الفئة العمرية</label>
              <input 
                type="text" 
                value={formData.ageGroup}
                onChange={(e) => setFormData({...formData, ageGroup: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-violet-500/50"
                placeholder="مثال: 12-15 سنة"
              />
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};
