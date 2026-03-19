import React, { useState, useRef, useEffect } from 'react';
import { Activity, ActivityStatus, Member } from '../types';
import { motion } from 'framer-motion';
import { ArrowRight, Save, Image as ImageIcon, Users, MapPin, Calendar, FileText, CheckSquare, Square, ChevronDown } from 'lucide-react';

const UNIT_OPTIONS = [
  'الفوج',
  'البراعم',
  'البرعمات',
  'الأشبال',
  'الزهرات',
  'الكشاف',
  'المرشدات',
  'المتقدم',
  'المتقدمات',
  'الجوالة',
  'الجوالات'
];

const ACTIVITY_TYPES = [
  'محلي',
  'ولائي',
  'وطني',
  'دولي',
  'أخرى'
];

interface ActivityFormProps {
  onSave: (activity: Activity) => void;
  onCancel: () => void;
  members: Member[];
  initialData?: Activity;
}

const MultiSelectDropdown = ({ options, selected, onChange, label }: { options: string[], selected: string[], onChange: (selected: string[]) => void, label: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(o => o !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const toggleAll = () => {
    if (selected.length === options.length) {
      onChange([]);
    } else {
      onChange([...options]);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div 
        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none cursor-pointer flex justify-between items-center"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="truncate text-sm">
          {selected.length === 0 ? `اختر ${label}...` : selected.length === options.length ? 'الكل' : selected.join('، ')}
        </span>
        <ChevronDown size={18} className={`transition-transform text-zinc-400 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-zinc-900 border border-white/10 rounded-xl shadow-xl max-h-60 overflow-y-auto custom-scrollbar">
          <div 
            className="p-3 border-b border-white/10 flex items-center gap-2 cursor-pointer hover:bg-white/5 text-violet-400"
            onClick={toggleAll}
          >
            {selected.length === options.length ? <CheckSquare size={16} /> : <Square size={16} />}
            <span className="text-sm font-bold">تحديد الكل</span>
          </div>
          {options.map(option => {
            const isSelected = selected.includes(option);
            return (
              <div 
                key={option}
                className={`p-3 flex items-center gap-2 cursor-pointer transition-colors ${isSelected ? 'bg-violet-500/10 text-violet-300' : 'hover:bg-white/5 text-zinc-300'}`}
                onClick={() => toggleOption(option)}
              >
                {isSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                <span className="text-sm">{option}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ActivityForm: React.FC<ActivityFormProps> = ({ onSave, onCancel, members, initialData }) => {
  const [formData, setFormData] = useState<Partial<Activity>>(initialData || {
    id: `ACT-${Date.now()}`,
    name: '',
    description: '',
    goal: '',
    coverImage: '',
    activityLogo: '',
    activitySlogan: '',
    activityType: 'محلي',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    location: '',
    organizingUnit: ['الفوج'],
    targetUnits: ['الفوج'],
    responsibleId: '',
    responsibleName: '',
    maxParticipants: 50,
    allowLeaders: true,
    participationFee: 0,
    status: ActivityStatus.DRAFT,
    participants: [],
    finance: { income: [], expenses: [] },
    schedule: [],
    equipment: [],
    createdAt: new Date().toISOString()
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleResponsibleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const member = members.find(m => m.id === e.target.value);
    setFormData(prev => ({
      ...prev,
      responsibleId: member?.id || '',
      responsibleName: member?.fullName || ''
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Activity);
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
          <h2 className="text-2xl font-black text-white">{initialData ? 'تعديل النشاط' : 'إنشاء نشاط جديد'}</h2>
        </div>
        <button onClick={handleSubmit} className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-violet-500/20">
          <Save size={18} />
          <span>حفظ النشاط</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Logo Upload - Top Center */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="relative group">
            <div className={`w-32 h-32 rounded-full border-4 border-white/10 overflow-hidden flex items-center justify-center bg-black/20 transition-all ${!formData.activityLogo ? 'border-dashed hover:border-violet-500/50' : ''}`}>
              {formData.activityLogo && formData.activityLogo.trim() !== "" ? (
                <img src={formData.activityLogo} alt="شعار النشاط" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="flex flex-col items-center text-zinc-500 group-hover:text-violet-400 transition-colors">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-xs font-bold">شعار النشاط</span>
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
                    setFormData(prev => ({ ...prev, activityLogo: reader.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              title="تغيير الشعار"
            />
          </div>
          <p className="text-xs text-zinc-500 mt-3">انقر لرفع شعار النشاط (اختياري)</p>
        </div>

        {/* Basic Info */}
        <div>
          <h3 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2"><FileText size={18} /> المعلومات الأساسية</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">اسم النشاط *</label>
              <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" placeholder="مثال: مخيم الربيع" />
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
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">شعار نصي للنشاط</label>
              <input type="text" name="activitySlogan" value={formData.activitySlogan || ''} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" placeholder="مثال: الكشفية حياة..." />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-300">وصف النشاط</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" placeholder="وصف تفصيلي للنشاط..." />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-zinc-300">الهدف من النشاط</label>
              <input type="text" name="goal" value={formData.goal} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" placeholder="الأهداف التربوية والكشفية..." />
            </div>
          </div>
        </div>

        {/* Organization Info */}
        <div>
          <h3 className="text-lg font-bold text-violet-400 mb-4 flex items-center gap-2"><Calendar size={18} /> معلومات التنظيم</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">نوع النشاط *</label>
              <select required name="activityType" value={formData.activityType || 'محلي'} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none">
                {ACTIVITY_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">تاريخ البداية *</label>
              <input required type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">تاريخ النهاية *</label>
              <input required type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">الموقع *</label>
              <div className="relative">
                <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input required type="text" name="location" value={formData.location} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl pr-10 pl-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" placeholder="مكان إقامة النشاط" />
              </div>
            </div>
            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-bold text-zinc-300">الوحدة المنظمة</label>
              <MultiSelectDropdown 
                options={UNIT_OPTIONS} 
                selected={formData.organizingUnit as string[] || []} 
                onChange={(selected) => setFormData(prev => ({ ...prev, organizingUnit: selected }))} 
                label="الوحدة المنظمة"
              />
            </div>
            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-bold text-zinc-300">الوحدات المعنية</label>
              <MultiSelectDropdown 
                options={UNIT_OPTIONS} 
                selected={formData.targetUnits as string[] || []} 
                onChange={(selected) => setFormData(prev => ({ ...prev, targetUnits: selected }))} 
                label="الوحدات المعنية"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">المسؤول عن النشاط *</label>
              <select required name="responsibleId" value={formData.responsibleId} onChange={handleResponsibleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none">
                <option value="">اختر المسؤول...</option>
                {members.filter(m => m.role === 'قائد').map(m => (
                  <option key={m.id} value={m.id}>{m.fullName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">حالة النشاط</label>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none">
                {Object.values(ActivityStatus).map(status => (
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
              <label className="text-sm font-bold text-zinc-300">الحد الأقصى للمشاركين</label>
              <input type="number" name="maxParticipants" value={formData.maxParticipants} onChange={handleChange} min="1" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-300">رسوم المشاركة (دج)</label>
              <input type="number" name="participationFee" value={formData.participationFee} onChange={handleChange} min="0" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none" />
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};
