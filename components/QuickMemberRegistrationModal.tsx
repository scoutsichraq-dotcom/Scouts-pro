
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, User, Calendar, Phone, MapPin, Shield, CreditCard, 
  Camera, Sparkles, ChevronLeft, ChevronRight, CheckCircle2,
  Users, Info
} from 'lucide-react';
import { Member, Role, MemberStatus, BloodType, AppSettings } from '../types';
import { UNITS, getSubUnitType } from '../constants';
import { CustomSelect } from './CustomSelect';
import toast from 'react-hot-toast';

interface QuickMemberRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (member: Member) => void;
  generatedId: string;
  settings: AppSettings;
}

const InputField = ({ label, value, onChange, type = "text", required = false, placeholder = "", icon: Icon }: any) => (
  <div className="flex flex-col gap-2 group w-full text-right">
    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest group-focus-within:text-violet-400 transition-colors flex items-center gap-1.5 px-1">
        {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <div className="relative">
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors">
            {Icon && <Icon size={18} />}
        </div>
        <input
            type={type}
            value={value || ''}
            onChange={e => onChange && onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-12 outline-none transition-all duration-500 placeholder:text-zinc-700 font-medium focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 focus:bg-zinc-900/90 hover:border-zinc-700"
        />
    </div>
  </div>
);

export const QuickMemberRegistrationModal: React.FC<QuickMemberRegistrationModalProps> = ({ 
  isOpen, onClose, onSave, generatedId, settings 
}) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Member>>({
    id: Date.now().toString(),
    membershipId: generatedId,
    role: Role.Scout,
    scoutYear: settings?.groupInfo?.currentScoutYear || '2024/2025',
    status: MemberStatus.Active,
    fullName: '',
    dob: '',
    gender: 'ذكر',
    phone: '',
    address: '',
    unit: UNITS[0],
    patrol: '',
    joinDate: new Date().toISOString().split('T')[0],
    photoUrl: '',
    insuranceAmount: settings.financial.defaultInsuranceAmount,
    subscriptionAmount: settings.financial.defaultSubscriptionAmount,
    isInsurancePaid: false,
    isSubscriptionPaid: false,
    bloodType: BloodType.UNKNOWN,
    nationality: 'جزائرية',
    state: settings?.groupInfo?.governorate || 'البويرة',
    email: '',
    job: 'تلميذ',
    activities: []
  });

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
  };

  const handleChange = (field: keyof Member, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!formData.fullName || !formData.dob || !formData.unit) {
      toast.error('يرجى ملء جميع الحقول الأساسية');
      return;
    }
    onSave(formData as Member);
    onClose();
  };

  const subUnitLabel = formData.unit ? getSubUnitType(formData.unit) : 'الطليعة';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-xl"
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl glass-panel rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-8 border-b border-white/5 bg-zinc-900/40 flex items-center justify-between relative overflow-hidden shrink-0">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <div className="p-2.5 bg-violet-500 rounded-xl shadow-lg shadow-violet-500/20">
                  <Sparkles size={20} className="text-white" />
                </div>
                تسجيل سريع لعضو جديد
              </h2>
              <p className="text-zinc-400 text-xs mt-1 font-bold">أدخل المعلومات الأساسية لتفعيل العضوية فوراً</p>
            </div>
            <button 
              onClick={onClose}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all border border-white/5 relative z-10"
            >
              <X size={20} />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-white/5 shrink-0">
            <motion.div 
              className="h-full bg-gradient-to-l from-violet-500 to-fuchsia-500"
              initial={{ width: '0%' }}
              animate={{ width: `${(step / 3) * 100}%` }}
            />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-zinc-800 bg-zinc-900/80 shadow-2xl flex items-center justify-center relative z-10 group-hover:border-violet-500 transition-all duration-500">
                        {formData.photoUrl ? (
                          <img src={formData.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <User size={48} className="text-zinc-700" />
                        )}
                      </div>
                      <label className="absolute -bottom-2 -right-2 bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-xl cursor-pointer transition-all shadow-xl border-4 border-zinc-900 z-20">
                        <Camera size={16} />
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleChange('photoUrl', URL.createObjectURL(file));
                        }} />
                      </label>
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                      <InputField 
                        label="الاسم الكامل" 
                        value={formData.fullName} 
                        onChange={(v: any) => handleChange('fullName', v)} 
                        required 
                        icon={User}
                        placeholder="أدخل الاسم الثلاثي..."
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <InputField 
                          label="تاريخ الميلاد" 
                          type="date" 
                          value={formData.dob} 
                          onChange={(v: any) => handleChange('dob', v)} 
                          required 
                          icon={Calendar}
                        />
                        <InputField 
                          label="السن" 
                          value={calculateAge(formData.dob || '')} 
                          disabled 
                          placeholder="--"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <CustomSelect 
                      label="الجنس" 
                      value={formData.gender || 'ذكر'} 
                      options={['ذكر', 'أنثى']} 
                      onChange={(v: any) => handleChange('gender', v)} 
                    />
                    <InputField 
                      label="رقم الهاتف" 
                      value={formData.phone} 
                      onChange={(v: any) => handleChange('phone', v)} 
                      icon={Phone}
                      placeholder="06XXXXXXXX"
                    />
                    <div className="sm:col-span-2">
                      <InputField 
                        label="العنوان الشخصي" 
                        value={formData.address} 
                        onChange={(v: any) => handleChange('address', v)} 
                        icon={MapPin}
                        placeholder="العنوان الكامل..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/5 p-4 rounded-3xl border border-white/5">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">السنة الكشفية</span>
                        <span className="text-white font-bold">{formData.scoutYear}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">الصفة الافتراضية</span>
                        <span className="text-violet-400 font-bold">{formData.role}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">الحالة</span>
                        <span className="text-emerald-400 font-bold">{formData.status}</span>
                      </div>
                    </div>

                    <CustomSelect 
                      label="الوحدة الكشفية" 
                      value={formData.unit || UNITS[0]} 
                      options={UNITS} 
                      onChange={(v: any) => handleChange('unit', v)} 
                    />
                    <InputField 
                      label={subUnitLabel} 
                      value={formData.patrol} 
                      onChange={(v: any) => handleChange('patrol', v)} 
                      icon={Users}
                      placeholder={`اسم ${subUnitLabel}...`}
                    />
                    <InputField 
                      label="تاريخ الانضمام" 
                      type="date" 
                      value={formData.joinDate} 
                      onChange={(v: any) => handleChange('joinDate', v)} 
                      icon={Calendar}
                    />
                    <div className="flex items-center gap-3 p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10">
                      <Info className="text-amber-500 shrink-0" size={18} />
                      <p className="text-[10px] text-amber-200/60 font-medium leading-relaxed">
                        سيتم تعيين العضو في الوحدة المختارة بصفة "كشاف" نشط للسنة الحالية. يمكنك تعديل هذه التفاصيل لاحقاً.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 p-8 rounded-[2rem] border border-white/10 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-30"></div>
                    <div className="relative z-10 flex flex-col items-center text-center gap-4">
                      <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
                        <CreditCard className="text-white" size={32} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-white">التسوية المالية الأولية</h3>
                        <p className="text-zinc-400 text-xs mt-1">تحديد حقوق التأمين والاشتراك السنوي</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <InputField 
                        label="حقوق التأمين" 
                        type="number" 
                        value={formData.insuranceAmount} 
                        onChange={(v: any) => handleChange('insuranceAmount', parseFloat(v))} 
                        icon={Shield}
                      />
                      <button 
                        onClick={() => handleChange('isInsurancePaid', !formData.isInsurancePaid)}
                        className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between ${formData.isInsurancePaid ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/10 text-zinc-500 hover:border-white/20'}`}
                      >
                        <span className="text-sm font-bold">تم تسديد التأمين</span>
                        {formData.isInsurancePaid ? <CheckCircle2 size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-zinc-700" />}
                      </button>
                    </div>

                    <div className="space-y-4">
                      <InputField 
                        label="الاشتراك السنوي" 
                        type="number" 
                        value={formData.subscriptionAmount} 
                        onChange={(v: any) => handleChange('subscriptionAmount', parseFloat(v))} 
                        icon={CreditCard}
                      />
                      <button 
                        onClick={() => handleChange('isSubscriptionPaid', !formData.isSubscriptionPaid)}
                        className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between ${formData.isSubscriptionPaid ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/10 text-zinc-500 hover:border-white/20'}`}
                      >
                        <span className="text-sm font-bold">تم تسديد الاشتراك</span>
                        {formData.isSubscriptionPaid ? <CheckCircle2 size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-zinc-700" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="p-8 border-t border-white/5 bg-zinc-900/40 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button 
                  onClick={() => setStep(prev => prev - 1)}
                  className="px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white transition-all flex items-center gap-2 font-bold text-sm border border-white/5"
                >
                  <ChevronRight size={18} />
                  السابق
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              {step < 3 ? (
                <button 
                  onClick={() => setStep(prev => prev + 1)}
                  className="px-8 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white transition-all flex items-center gap-2 font-black text-sm shadow-xl shadow-violet-600/20"
                >
                  التالي
                  <ChevronLeft size={18} />
                </button>
              ) : (
                <button 
                  onClick={handleSave}
                  className="px-10 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white transition-all flex items-center gap-2 font-black text-sm shadow-xl shadow-violet-600/20"
                >
                  <CheckCircle2 size={18} />
                  إتمام التسجيل
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
