
import React, { useState } from 'react';
import { Member, Role, BloodType, MemberStatus, MaritalStatus, EducationStatus, ActivityLog, AppSettings } from '../types';
import { WILAYAS, UNITS, RANKS, ROLES, STATUSES, BLOOD_TYPES, MARITAL_STATUSES, FINANCIAL_STATUSES, EDUCATION_STATUSES, HEALTH_STATUSES, DISABILITY_TYPES, YES_NO_OPTIONS, HOBBIES_LIST } from '../constants';
import { Save, X, Plus, Trash2, Camera, ChevronDown, Phone, FileText, MapPin, User, Heart, Users, GraduationCap, Award, CreditCard, Activity } from 'lucide-react';
import { CustomSelect } from './CustomSelect';

interface MemberFormProps {
  initialData?: Member;
  onSave: (member: Member) => void;
  onCancel: () => void;
  generatedId: string;
  settings: AppSettings;
}

const TABS = [
  { id: 'personal', label: 'الشخصية', icon: User },
  { id: 'health', label: 'الصحية', icon: Heart },
  { id: 'family', label: 'العائلية', icon: Users },
  { id: 'social', label: 'الاجتماعية', icon: MapPin },
  { id: 'education', label: 'الدراسية', icon: GraduationCap },
  { id: 'scout', label: 'الكشفية', icon: Award },
  { id: 'activities', label: 'النشاطات', icon: Activity },
  { id: 'finance', label: 'المالية', icon: CreditCard },
];

// Modern Input Field
const InputField = ({ label, value, onChange, type = "text", required = false, disabled = false, subLabel = "", placeholder = "" }: any) => (
  <div className="flex flex-col gap-2.5 group w-full text-right">
    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest group-focus-within:text-violet-400 transition-colors flex items-center gap-1.5 px-1">
        {label} {required && <span className="text-rose-500 text-lg leading-none">*</span>}
    </label>
    <div className="relative">
        <input
        type={type}
        value={value || ''}
        onChange={e => onChange && onChange(e.target.value)}
        disabled={disabled}
        readOnly={disabled}
        placeholder={placeholder}
        className={`
            w-full glass-input rounded-2xl p-4 outline-none transition-all duration-500 placeholder:text-zinc-700 font-medium
            focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 focus:bg-zinc-900/90
            ${disabled ? 'opacity-60 cursor-not-allowed bg-zinc-800/30 text-zinc-500 font-mono' : 'hover:border-zinc-700'}
        `}
        />
    </div>
    {subLabel && <span className="text-[10px] text-zinc-600 font-bold px-1">{subLabel}</span>}
  </div>
);

export const MemberForm: React.FC<MemberFormProps> = ({ initialData, onSave, onCancel, generatedId, settings }) => {
  const [activeTab, setActiveTab] = useState('personal');
  const [customHobby, setCustomHobby] = useState('');

  // Calculate current scout year using Settings if available, else auto calc
  const getCurrentScoutYear = () => {
      return settings?.groupInfo?.currentScoutYear || '2024/2025';
  };

  const [formData, setFormData] = useState<Member>(initialData || {
    id: Date.now().toString(),
    membershipId: generatedId,
    role: Role.Scout,
    scoutYear: getCurrentScoutYear(),
    fullName: '',
    fullNameForeign: '',
    nationalId: '',
    hasValidPassport: false,
    passportNumber: '',
    phone: '',
    email: '',
    job: '',
    dob: '',
    pob: '',
    address: '',
    state: settings?.groupInfo?.governorate || WILAYAS[0],
    photoUrl: '',
    bloodType: BloodType.UNKNOWN,
    nationality: 'جزائرية',
    secondNationality: '',
    gender: 'ذكر',
    status: MemberStatus.Active,
    // Health Defaults
    healthStatus: 'جيدة',
    hasMedicalHistory: false,
    hasDisability: false,
    hasChronicDisease: false,
    needsSpecialCare: false,
    // Finance Defaults (FROM SETTINGS)
    insuranceAmount: settings.financial.defaultInsuranceAmount,
    subscriptionAmount: settings.financial.defaultSubscriptionAmount,
    isInsurancePaid: false,
    isSubscriptionPaid: false,
    activities: []
  });

  const [expandedSections, setExpandedSections] = useState({
    contact: true,
    docs: true
  });

  const toggleSection = (key: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isHonorary = formData.role === Role.Honorary;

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

  const handleActivityAdd = () => {
      const newActivity: ActivityLog = {
          id: Date.now().toString(),
          name: '',
          type: 'وطني',
          date: new Date().toISOString().split('T')[0]
      };
      setFormData(prev => ({...prev, activities: [...prev.activities, newActivity]}));
  };

  const updateActivity = (id: string, field: keyof ActivityLog, value: any) => {
      setFormData(prev => ({
          ...prev,
          activities: prev.activities.map(a => a.id === id ? { ...a, [field]: value } : a)
      }));
  };

  const removeActivity = (id: string) => {
      if (window.confirm('هل أنت متأكد من حذف هذا النشاط؟')) {
          setFormData(prev => ({
              ...prev,
              activities: prev.activities.filter(a => a.id !== id)
          }));
      }
  };

  const handleAddHobby = (hobby: string) => {
      const current = formData.hobbies ? formData.hobbies.split(',').map(h => h.trim()).filter(h => h) : [];
      if (!current.includes(hobby)) {
          const updated = [...current, hobby].join(', ');
          handleChange('hobbies', updated);
      }
  };

  const handleRemoveHobby = (hobby: string) => {
       const current = formData.hobbies ? formData.hobbies.split(',').map(h => h.trim()).filter(h => h) : [];
       const updated = current.filter(h => h !== hobby).join(', ');
       handleChange('hobbies', updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.role) {
        alert("يرجى ملء الحقول الأساسية (الاسم والصفة)");
        return;
    }
    onSave(formData);
  };

  return (
    <div className="glass-panel rounded-[2.5rem] flex flex-col h-full overflow-hidden animate-in fade-in duration-700 shadow-2xl relative border border-white/5">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

      {/* Header - RTL Fixed */}
      <div className="p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 bg-zinc-900/40 border-b border-white/5">
        <div className="text-right">
            <h2 className="text-3xl font-black text-white tracking-tight">
            {initialData ? 'تعديل بيانات العضو' : 'إضافة عضو جديد'}
            </h2>
            <div className="flex items-center gap-3 mt-2">
                <span className="px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 text-[10px] font-black uppercase tracking-widest border border-violet-500/20">
                    {formData.membershipId}
                </span>
                <span className="text-xs font-bold text-zinc-500">سجل العضوية الرقمي</span>
            </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
            <button type="button" onClick={onCancel} className="flex-1 md:flex-none px-8 py-3.5 rounded-2xl bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-2.5 font-black text-sm border border-white/5">
                <X size={18} /> <span>إلغاء</span>
            </button>
            <button onClick={handleSubmit} className="flex-1 md:flex-none px-10 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white transition-all flex items-center justify-center gap-2.5 font-black text-sm shadow-xl shadow-violet-600/20 active:scale-95">
                <Save size={18} /> <span>حفظ البيانات</span>
            </button>
        </div>
      </div>

      {/* Main Content Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-hidden flex flex-col relative z-10">
        
        {/* TOP SECTION - UPDATED FOR RTL & SCOUT YEAR */}
        <div className="p-10 flex flex-col lg:flex-row items-center justify-start gap-12 bg-black/20 shrink-0">
            {/* Photo Upload */}
            <div className="relative group shrink-0">
                <div className="w-44 h-44 rounded-[3rem] overflow-hidden border-4 border-zinc-800 bg-zinc-900/80 shadow-2xl flex items-center justify-center relative z-10 group-hover:border-violet-500 transition-all duration-500 group-hover:rotate-3">
                    {formData.photoUrl ? (
                        <img src={formData.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center gap-2 opacity-20">
                            <User size={64} />
                            <span className="text-[10px] font-black uppercase tracking-widest">صورة العضو</span>
                        </div>
                    )}
                </div>
                <div className="absolute inset-0 rounded-[3rem] bg-violet-500 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700"></div>
                <label className="absolute -bottom-2 -right-2 bg-violet-600 hover:bg-violet-500 text-white p-4 rounded-2xl cursor-pointer transition-all shadow-2xl border-4 border-zinc-900 z-20 hover:scale-110 active:scale-90 group-hover:-rotate-3">
                    <Camera size={20} />
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            const url = URL.createObjectURL(file);
                            handleChange('photoUrl', url);
                        }
                    }} />
                </label>
            </div>

            {/* Core Info - Scout Year First */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8 w-full">
                 <InputField 
                    label="السنة الكشفية" 
                    value={formData.scoutYear} 
                    disabled={true} 
                    subLabel="تحديد تلقائي من الإعدادات"
                 />
                 <CustomSelect label="الصفة (الدور)" value={formData.role} options={ROLES} onChange={(v:any) => handleChange('role', v)} required />
                 {!isHonorary && (
                    <CustomSelect label="الحالة" value={formData.status} options={STATUSES} onChange={(v:any) => handleChange('status', v)} />
                 )}
            </div>
        </div>

        {/* Modern Tabs Navigation */}
        <div className="flex overflow-x-auto bg-black/30 shrink-0 px-8 gap-1 pt-4 scrollbar-hide border-b border-white/5">
            {TABS.map(tab => {
                if (isHonorary && tab.id !== 'personal') return null;
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                        type="button"
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                            flex items-center gap-3 px-8 py-4 text-xs font-black whitespace-nowrap transition-all rounded-t-[1.5rem] relative
                            ${isActive
                            ? 'bg-zinc-900 text-violet-400'
                            : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}
                        `}
                    >
                        <Icon size={16} className={isActive ? 'text-violet-500' : 'text-zinc-600'} />
                        <span className="uppercase tracking-widest">{tab.label}</span>
                        {isActive && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-violet-500 rounded-full"></div>
                        )}
                    </button>
                )
            })}
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin bg-black/10 text-right">
            <div className="max-w-5xl mx-auto pb-10">
                {/* PERSONAL INFO */}
                {activeTab === 'personal' && (
                    <div className="space-y-8 animate-fade-in-up">
                        <SectionTitle title="المعلومات الأساسية" />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <InputField label="الاسم الكامل" value={formData.fullName} onChange={(v:any) => handleChange('fullName', v)} required />
                            <InputField label="الاسم الكامل بالاجنبية" value={formData.fullNameForeign} onChange={(v:any) => handleChange('fullNameForeign', v)} />
                        </div>
                        
                        {!isHonorary && (
                          <>
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                                <div className="md:col-span-8">
                                    <InputField label="تاريخ الميلاد" type="date" value={formData.dob} onChange={(v:any) => handleChange('dob', v)} />
                                </div>
                                <div className="md:col-span-4">
                                    <InputField label="السن" value={calculateAge(formData.dob)} disabled={true} subLabel="محسوب تلقائياً" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                                <div className="md:col-span-8">
                                    <InputField label="مكان الميلاد" value={formData.pob} onChange={(v:any) => handleChange('pob', v)} />
                                </div>
                                <div className="md:col-span-4">
                                    <CustomSelect label="الجنس" value={formData.gender} options={['ذكر', 'أنثى']} onChange={(v:any) => handleChange('gender', v)} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <CustomSelect 
                                        label="الجنسية" 
                                        value={formData.nationality} 
                                        options={['جزائرية', 'مزدوج الجنسية']} 
                                        onChange={(v:any) => handleChange('nationality', v)} 
                                    />
                                    {formData.nationality === 'مزدوج الجنسية' && (
                                        <div className="animate-fade-in-up">
                                            <InputField 
                                                label="الجنسية الثانية" 
                                                value={formData.secondNationality} 
                                                onChange={(v:any) => handleChange('secondNationality', v)} 
                                            />
                                        </div>
                                    )}
                                </div>
                                <CustomSelect label="فصيلة الدم" value={formData.bloodType} options={BLOOD_TYPES} onChange={(v:any) => handleChange('bloodType', v)} />
                            </div>

                            {/* Contact Info - Collapsible */}
                            <CollapsibleCard 
                                title="معلومات الاتصال" 
                                icon={Phone} 
                                isOpen={expandedSections.contact} 
                                onToggle={() => toggleSection('contact')}
                                colorClass="text-violet-400"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <CustomSelect label="الولاية" value={formData.state} options={WILAYAS} onChange={(v:any) => handleChange('state', v)} />
                                    <InputField label="الهاتف" value={formData.phone} onChange={(v:any) => handleChange('phone', v)} type="tel" />
                                    <div className="md:col-span-2">
                                        <InputField label="العنوان" value={formData.address} onChange={(v:any) => handleChange('address', v)} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputField label="البريد الإلكتروني" value={formData.email} onChange={(v:any) => handleChange('email', v)} type="email" />
                                    </div>
                                </div>
                            </CollapsibleCard>

                            {/* Documents - Collapsible */}
                            <CollapsibleCard 
                                title="الوثائق الثبوتية" 
                                icon={FileText} 
                                isOpen={expandedSections.docs} 
                                onToggle={() => toggleSection('docs')}
                                colorClass="text-fuchsia-400"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <InputField label="رقم بطاقة التعريف الوطنية" value={formData.nationalId} onChange={(v:any) => handleChange('nationalId', v)} />
                                    
                                    <div className="flex flex-col gap-4">
                                        <CustomSelect 
                                            label="جواز سفر ساري المفعول" 
                                            value={formData.hasValidPassport ? 'نعم' : 'لا'} 
                                            options={YES_NO_OPTIONS} 
                                            onChange={(v:any) => handleChange('hasValidPassport', v === 'نعم')} 
                                        />
                                        {formData.hasValidPassport && (
                                            <div className="animate-fade-in-up">
                                                <InputField 
                                                    label="رقم جواز السفر" 
                                                    value={formData.passportNumber} 
                                                    onChange={(v:any) => handleChange('passportNumber', v)} 
                                                    required={formData.hasValidPassport}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CollapsibleCard>
                          </>
                        )}
                    </div>
                )}

                {/* HEALTH INFO */}
                {activeTab === 'health' && !isHonorary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                        <div className="col-span-full"><SectionTitle title="المعلومات الصحية" /></div>

                        <div className="md:col-span-2">
                             <CustomSelect label="الوضعية الصحية الحالية" value={formData.healthStatus || 'جيدة'} options={HEALTH_STATUSES} onChange={(v:any) => handleChange('healthStatus', v)} />
                        </div>

                        <CustomSelect label="سوابق مرضية" value={formData.hasMedicalHistory ? 'نعم' : 'لا'} options={YES_NO_OPTIONS} onChange={(v:any) => handleChange('hasMedicalHistory', v === 'نعم')} />
                        {formData.hasMedicalHistory && (
                            <InputField label="اذكر الأمراض" value={formData.medicalHistoryDetails} onChange={(v:any) => handleChange('medicalHistoryDetails', v)} />
                        )}

                        <CustomSelect label="هل لديه مرض مزمن" value={formData.hasChronicDisease ? 'نعم' : 'لا'} options={YES_NO_OPTIONS} onChange={(v:any) => handleChange('hasChronicDisease', v === 'نعم')} />
                        {formData.hasChronicDisease && (
                            <InputField label="نوع المرض المزمن" value={formData.chronicDiseaseDetails} onChange={(v:any) => handleChange('chronicDiseaseDetails', v)} />
                        )}

                        <CustomSelect label="هل لديه إعاقة" value={formData.hasDisability ? 'نعم' : 'لا'} options={YES_NO_OPTIONS} onChange={(v:any) => handleChange('hasDisability', v === 'نعم')} />
                        {formData.hasDisability && (
                            <CustomSelect label="نوع الإعاقة" value={formData.disabilityType || 'حركية'} options={DISABILITY_TYPES} onChange={(v:any) => handleChange('disabilityType', v)} />
                        )}

                        <CustomSelect label="هل تلزمه عناية خاصة" value={formData.needsSpecialCare ? 'نعم' : 'لا'} options={YES_NO_OPTIONS} onChange={(v:any) => handleChange('needsSpecialCare', v === 'نعم')} />
                        {formData.needsSpecialCare && (
                            <InputField label="نوع العناية الخاصة" value={formData.specialCareDetails} onChange={(v:any) => handleChange('specialCareDetails', v)} />
                        )}
                    </div>
                )}

                {/* FAMILY INFO */}
                {activeTab === 'family' && !isHonorary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in-up">
                        <div className="col-span-full"><SectionTitle title="الحالة العائلية" /></div>
                        
                        <CustomSelect label="الحالة العائلية" value={formData.maritalStatus || MaritalStatus.Single} options={MARITAL_STATUSES} onChange={(v:any) => handleChange('maritalStatus', v)} />
                        {formData.maritalStatus === MaritalStatus.Married && (
                            <InputField label="عدد الأولاد" type="number" value={formData.childrenCount} onChange={(v:any) => handleChange('childrenCount', parseInt(v))} />
                        )}
                        <InputField label="عدد الإخوة" type="number" value={formData.siblingsCount} onChange={(v:any) => handleChange('siblingsCount', parseInt(v))} />
                        <InputField label="ترتيب الأخوة" type="number" value={formData.siblingsOrder} onChange={(v:any) => handleChange('siblingsOrder', parseInt(v))} />
                        
                        <div className="col-span-full mt-4 pt-6"><h4 className="text-white font-bold mb-4">معلومات الوالدين</h4></div>
                        <InputField label="اسم الأب" value={formData.fatherName} onChange={(v:any) => handleChange('fatherName', v)} />
                        <InputField label="مهنة الأب" value={formData.fatherJob} onChange={(v:any) => handleChange('fatherJob', v)} />
                        <InputField label="هاتف الأب" value={formData.fatherPhone} onChange={(v:any) => handleChange('fatherPhone', v)} />

                        <InputField label="اسم الأم" value={formData.motherName} onChange={(v:any) => handleChange('motherName', v)} />
                        <InputField label="مهنة الأم" value={formData.motherJob} onChange={(v:any) => handleChange('motherJob', v)} />
                        <InputField label="هاتف الأم" value={formData.motherPhone} onChange={(v:any) => handleChange('motherPhone', v)} />
                        
                        <div className="col-span-full mt-4 pt-6"><h4 className="text-white font-bold mb-4">الولي (إن وجد)</h4></div>
                        <InputField label="اسم الولي" value={formData.guardianName} onChange={(v:any) => handleChange('guardianName', v)} />
                        <InputField label="مهنة الولي" value={formData.guardianJob} onChange={(v:any) => handleChange('guardianJob', v)} />
                        <InputField label="هاتف الولي" value={formData.guardianPhone} onChange={(v:any) => handleChange('guardianPhone', v)} />
                    </div>
                )}

                {/* SOCIAL INFO */}
                {activeTab === 'social' && !isHonorary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                         <div className="col-span-full"><SectionTitle title="المعلومات الاجتماعية" /></div>
                         <InputField label="المهنة" value={formData.job} onChange={(v:any) => handleChange('job', v)} />
                         <CustomSelect label="الحالة المادية" value={formData.financialStatus || 'متوسطة'} options={FINANCIAL_STATUSES} onChange={(v:any) => handleChange('financialStatus', v)} />
                         <InputField label="الحالة الاجتماعية (تفصيل)" value={formData.socialStatus} onChange={(v:any) => handleChange('socialStatus', v)} />
                         <InputField label="نوع السكن" value={formData.housingType} onChange={(v:any) => handleChange('housingType', v)} />
                         <InputField label="عدد الغرف" type="number" value={formData.roomsCount} onChange={(v:any) => handleChange('roomsCount', parseInt(v))} />
                         <div className="md:col-span-2">
                            <label className="text-sm font-bold text-zinc-300 mb-2 block">معلومات اجتماعية إضافية</label>
                            <textarea 
                                value={formData.extraSocialInfo || ''}
                                onChange={e => handleChange('extraSocialInfo', e.target.value)}
                                className="w-full glass-input rounded-xl p-3 focus:ring-2 focus:ring-violet-500 h-32 transition-all outline-none"
                            ></textarea>
                         </div>
                    </div>
                )}

                {/* EDUCATION INFO */}
                {activeTab === 'education' && !isHonorary && (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                        <div className="col-span-full"><SectionTitle title="المسار الدراسي" /></div>
                        <CustomSelect label="الوضعية الدراسية" value={formData.educationStatus || EducationStatus.Studying} options={EDUCATION_STATUSES} onChange={(v:any) => handleChange('educationStatus', v)} />
                        <InputField label="المستوى الدراسي" value={formData.educationLevel} onChange={(v:any) => handleChange('educationLevel', v)} />
                        <InputField label="المؤسسة التعليمية" value={formData.institution} onChange={(v:any) => handleChange('institution', v)} />
                        <InputField label="التخصص" value={formData.major} onChange={(v:any) => handleChange('major', v)} />
                        <InputField label="القسم" value={formData.department} onChange={(v:any) => handleChange('department', v)} />
                        
                        {formData.educationStatus === EducationStatus.Stopped && (
                            <InputField label="تاريخ التوقف" type="date" value={formData.stopDate} onChange={(v:any) => handleChange('stopDate', v)} />
                        )}
                        {formData.educationStatus === EducationStatus.Graduated && (
                            <InputField label="تاريخ التخرج" type="date" value={formData.gradDate} onChange={(v:any) => handleChange('gradDate', v)} />
                        )}
                     </div>
                )}

                {/* SCOUT INFO */}
                {activeTab === 'scout' && !isHonorary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                        <div className="col-span-full"><SectionTitle title="المعلومات الكشفية" /></div>
                        
                        <CustomSelect label="الوحدة" value={formData.unit || 'وحدة الكشاف'} options={UNITS} onChange={(v:any) => handleChange('unit', v)} />
                        <InputField label="الطليعة" value={formData.patrol} onChange={(v:any) => handleChange('patrol', v)} />
                        
                        <InputField label="المهمة الكشفية" value={formData.scoutMission} onChange={(v:any) => handleChange('scoutMission', v)} />
                        <CustomSelect label="الرتبة" value={formData.rank || 'كشاف'} options={RANKS} onChange={(v:any) => handleChange('rank', v)} />
                        
                        <InputField label="الوظيفة الكشفية" value={formData.scoutJob} onChange={(v:any) => handleChange('scoutJob', v)} />
                        <InputField label="تاريخ الانضمام" type="date" value={formData.joinDate} onChange={(v:any) => handleChange('joinDate', v)} />
                        
                        {/* HOBBIES SECTION */}
                        <div className="md:col-span-2 space-y-3">
                            <label className="text-sm font-bold text-zinc-300 flex items-center gap-1">
                                الهوايات والمهارات
                            </label>
                            
                            {/* Selected Hobbies Tags */}
                            <div className="flex flex-wrap gap-2 mb-2 min-h-[30px]">
                                {formData.hobbies && formData.hobbies.split(',').map(h => h.trim()).filter(h => h).map((hobby, idx) => (
                                    <span key={idx} className="bg-violet-500/20 text-violet-400 px-3 py-1.5 rounded-full text-sm font-bold border border-violet-500/30 flex items-center gap-2 animate-fade-in">
                                        {hobby}
                                        <button type="button" onClick={() => handleRemoveHobby(hobby)} className="hover:text-white hover:bg-violet-500/30 rounded-full p-0.5 transition"><X size={14}/></button>
                                    </span>
                                ))}
                            </div>

                            {/* Suggestion & Input Box */}
                            <div className="glass-input rounded-xl p-4 border border-zinc-700/50">
                                <p className="text-xs text-zinc-500 mb-3 font-semibold">اختر من القائمة أو أضف هواية جديدة:</p>
                                
                                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto scrollbar-thin mb-4">
                                    {HOBBIES_LIST.filter(h => !formData.hobbies?.includes(h)).map(hobby => (
                                        <button
                                            key={hobby}
                                            type="button"
                                            onClick={() => handleAddHobby(hobby)}
                                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs transition duration-200"
                                        >
                                            + {hobby}
                                        </button>
                                    ))}
                                </div>
                                
                                <div className="flex gap-2 items-center bg-zinc-900/50 p-1.5 rounded-xl focus-within:border-violet-500/50 focus-within:ring-1 focus-within:ring-violet-500/20 transition-all">
                                    <input 
                                        type="text" 
                                        value={customHobby}
                                        onChange={(e) => setCustomHobby(e.target.value)}
                                        placeholder="أضف هواية أخرى..."
                                        className="bg-transparent border-none outline-none text-sm text-white px-2 py-1 flex-1 placeholder:text-zinc-600"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                if(customHobby.trim()) {
                                                    handleAddHobby(customHobby.trim());
                                                    setCustomHobby('');
                                                }
                                            }
                                        }}
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => {
                                            if(customHobby.trim()) {
                                                handleAddHobby(customHobby.trim());
                                                setCustomHobby('');
                                            }
                                        }}
                                        className="bg-violet-600 hover:bg-violet-500 text-white p-2 rounded-lg transition shadow-lg"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ACTIVITIES */}
                {activeTab === 'activities' && !isHonorary && (
                    <div className="space-y-6 animate-fade-in-up">
                        <div className="flex justify-between items-center mb-6">
                            <SectionTitle title="سجل المشاركات" />
                            <button type="button" onClick={handleActivityAdd} className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl text-sm flex items-center gap-2 font-bold shadow-lg transition transform hover:-translate-y-1">
                                <Plus size={18} /> إضافة نشاط
                            </button>
                        </div>
                        {formData.activities.length === 0 && <p className="text-zinc-500 text-center py-20 bg-zinc-900/50 rounded-2xl border-2 border-dashed border-zinc-800">لا توجد مشاركات مسجلة بعد</p>}
                        <div className="space-y-6">
                            {formData.activities.map((act) => (
                                <div key={act.id} className="glass-card p-6 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start relative hover:border-violet-500/30">
                                    <div className="md:col-span-3">
                                        <InputField label="اسم النشاط" value={act.name} onChange={(v:any) => updateActivity(act.id, 'name', v)} />
                                    </div>
                                    <div className="md:col-span-2">
                                         <CustomSelect 
                                            label="النوع"
                                            value={act.type}
                                            options={['وطني', 'دولي', 'ولائي', 'تدريب']}
                                            onChange={(v:any) => updateActivity(act.id, 'type', v)}
                                         />
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputField type="date" label="التاريخ" value={act.date} onChange={(v:any) => updateActivity(act.id, 'date', v)} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputField label="العتاد/اللباس" value={act.equipmentUsed} onChange={(v:any) => updateActivity(act.id, 'equipmentUsed', v)} />
                                    </div>
                                     <div className="md:col-span-2">
                                        <InputField label="ملاحظات" value={act.notes} onChange={(v:any) => updateActivity(act.id, 'notes', v)} />
                                    </div>
                                    <div className="md:col-span-1 flex justify-end pt-8">
                                        <button type="button" onClick={() => removeActivity(act.id)} className="text-red-400 hover:text-red-300 p-2.5 hover:bg-red-500/10 rounded-xl transition"><Trash2 size={20}/></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* FINANCE */}
                {activeTab === 'finance' && !isHonorary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                        <div className="col-span-full"><SectionTitle title="الوضعية المالية" /></div>
                        <InputField label="رقم التأمين" value={formData.insuranceNumber} onChange={(v:any) => handleChange('insuranceNumber', v)} />
                        
                        <div className="relative">
                            <InputField label="مبلغ التأمين السنوي" type="number" value={formData.insuranceAmount} onChange={(v:any) => handleChange('insuranceAmount', parseFloat(v))} />
                            <span className="absolute left-3 top-[38px] text-xs font-bold text-zinc-500">{settings.financial.currency}</span>
                        </div>
                        
                        <div className="relative">
                            <InputField label="مبلغ الاشتراك السنوي" type="number" value={formData.subscriptionAmount} onChange={(v:any) => handleChange('subscriptionAmount', parseFloat(v))} />
                             <span className="absolute left-3 top-[38px] text-xs font-bold text-zinc-500">{settings.financial.currency}</span>
                        </div>
                        
                        <div className="md:col-span-2 flex flex-col sm:flex-row gap-6 mt-4">
                            <CheckboxCard 
                                label="دفع التأمين السنوي" 
                                description="هل قام العضو بتسديد مستحقات التأمين؟" 
                                checked={formData.isInsurancePaid} 
                                onChange={(e: any) => handleChange('isInsurancePaid', e.target.checked)} 
                                color="violet"
                            />
                            <CheckboxCard 
                                label="دفع الاشتراك السنوي" 
                                description="هل قام العضو بتسديد اشتراك الفوج؟" 
                                checked={formData.isSubscriptionPaid} 
                                onChange={(e: any) => handleChange('isSubscriptionPaid', e.target.checked)} 
                                color="fuchsia"
                            />
                        </div>
                    </div>
                )}
                
                {isHonorary && activeTab !== 'personal' && (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500 border-2 border-dashed border-zinc-700 rounded-3xl bg-zinc-900/20">
                        <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-4 shadow-lg">
                            <span className="text-4xl grayscale opacity-50">🏆</span>
                        </div>
                        <p className="text-xl font-medium">لا تتوفر هذه المعلومات للأعضاء الشرفيين</p>
                    </div>
                )}
            </div>
        </div>
      </form>
    </div>
  );
};

// UI Components for the Form
const SectionTitle = ({ title }: { title: string }) => (
    <div className="mb-8 relative text-right">
        <h3 className="text-xl font-black text-white tracking-tight relative z-10 flex items-center gap-3">
            <div className="w-2 h-8 bg-violet-600 rounded-full"></div>
            {title}
        </h3>
        <div className="absolute -bottom-3 right-5 w-32 h-1 bg-gradient-to-l from-violet-600/50 to-transparent rounded-full"></div>
    </div>
);

const CollapsibleCard = ({ title, icon: Icon, isOpen, onToggle, children, colorClass }: any) => (
    <div className={`rounded-[2rem] overflow-hidden transition-all duration-500 border ${isOpen ? 'border-white/10 bg-zinc-900/40 shadow-2xl' : 'border-white/5 bg-zinc-900/20 hover:border-white/10'}`}>
        <button 
            type="button" 
            onClick={onToggle} 
            className="w-full flex items-center justify-between p-8 transition-colors text-right"
        >
            <div className="flex items-center gap-6">
                <div className={`p-4 rounded-2xl bg-zinc-800 shadow-xl ${colorClass} bg-opacity-10 border border-white/5`}>
                    <Icon size={24} />
                </div>
                <div>
                    <h4 className="text-xl font-black text-white tracking-tight">{title}</h4>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mt-1">إضغط لتوسيع أو طي القسم</p>
                </div>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-zinc-800/50 border border-white/5 transition-all duration-500 ${isOpen ? 'rotate-180 bg-violet-600/20 border-violet-500/30' : ''}`}>
                 <ChevronDown size={24} className={isOpen ? 'text-violet-400' : 'text-zinc-600'} />
            </div>
        </button>
        
        <div className={`transition-all duration-700 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="p-10 border-t border-white/5 bg-black/10">
                {children}
            </div>
        </div>
    </div>
);

const CheckboxCard = ({ label, description, checked, onChange, color }: any) => (
    <div 
        onClick={() => onChange({target: {checked: !checked}})}
        className={`flex-1 flex items-center gap-6 p-8 rounded-[2rem] border transition-all duration-500 cursor-pointer group text-right relative overflow-hidden ${checked ? `bg-${color}-500/10 border-${color}-500/50 shadow-2xl` : 'bg-zinc-900/40 border-white/5 hover:border-white/10'}`}
    >
        <div className="relative flex items-center z-10">
             <div className={`w-8 h-8 rounded-xl border-2 transition-all flex items-center justify-center ${checked ? `bg-${color}-500 border-${color}-500 scale-110` : 'border-zinc-700 bg-zinc-800'}`}>
                {checked && <div className="text-white font-black text-xl">✓</div>}
             </div>
        </div>
        <div className="cursor-pointer z-10">
            <span className={`font-black block text-xl tracking-tight ${checked ? 'text-white' : 'text-zinc-400'}`}>{label}</span>
            <span className="text-zinc-600 text-xs font-bold mt-1 block uppercase tracking-wider">{description}</span>
        </div>
        {checked && (
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 bg-${color}-500/10 rounded-full blur-2xl`}></div>
        )}
    </div>
);
