
import { BloodType, EducationStatus, FinancialStatus, MaritalStatus, MemberStatus, Role, SubUnitType, Unit, DisciplineSettings } from "./types";

export const WILAYAS = [
  "أدرار", "الشلف", "الأغواط", "أم البواقي", "باتنة", "بجاية", "بسكرة", "بشار", 
  "البليدة", "البويرة", "تمنراست", "تبسة", "تلمسان", "تيارت", "تيزي وزو", "الجزائر", 
  "الجلفة", "جيجل", "سطيف", "سعيدة", "سكيكدة", "سيدي بلعباس", "عنابة", "قالمة", 
  "قسنطينة", "المدية", "مستغانم", "المسيلة", "معسكر", "ورقلة", "وهران", "البيض", 
  "إليزي", "برج بوعريريج", "بومرداس", "الطارف", "تندوف", "تيسمسيلت", "الواد", 
  "خنشلة", "سوق أهراس", "تيبازة", "ميلة", "عين الدفلى", "النعامة", "عين تموشنت", 
  "غرداية", "غليزان", "تيميمون", "برج باجي مختار", "أولاد جلال", "بني عباس", 
  "إن صالح", "إن قزام", "تقرت", "جان", "المغير", "المنيعة"
];

export const ROLES = Object.values(Role);
export const STATUSES = Object.values(MemberStatus);
export const BLOOD_TYPES = Object.values(BloodType);
export const MARITAL_STATUSES = Object.values(MaritalStatus);
export const FINANCIAL_STATUSES = Object.values(FinancialStatus);
export const EDUCATION_STATUSES = Object.values(EducationStatus);

export const UNITS = [
  'وحدة البراعم',
  'وحدة البرعمات',
  'وحدة الأشبال',
  'وحدة الزهرات',
  'وحدة الكشاف',
  'وحدة المرشدات',
  'وحدة الكشاف المتقدم',
  'وحدة المتقدمات',
  'وحدة الجوالة',
  'وحدة الجوالات',
  'القادة'
];

export const RANKS = ['مبتدئ', 'درجة ثانية', 'درجة أولى', 'وسام الكشفية', 'شارة خشبية', 'مساعد قائد تدريب', 'قائد تدريب'];

export const VIOLATION_TYPES = [
  'غياب غير مبرر',
  'تأخر متكرر',
  'عدم ارتداء اللباس الكشفي',
  'سوء سلوك',
  'عدم تنفيذ المهام',
  'أخرى'
];

export const AWARD_TYPES = [
  'وسام الاستحقاق',
  'شارة الخدمة العامة',
  'وسام التفوق الكشفي',
  'شارة التخييم',
  'شارة المسعف',
  'أخرى'
];

export const DEFAULT_DISCIPLINE_SETTINGS: DisciplineSettings = {
  points: {
    present: 10,
    absent: -15,
    late: -5,
    excused: 0,
    activityParticipation: 20
  },
  violationTypes: VIOLATION_TYPES,
  awardTypes: AWARD_TYPES
};

export const HEALTH_STATUSES = ['جيدة', 'متوسطة', 'حرجة', 'تحت العلاج', 'في فترة نقاهة'];
export const DISABILITY_TYPES = ['حركية', 'سمعية', 'بصرية', 'ذهنية', 'نطقية', 'أخرى'];
export const YES_NO_OPTIONS = ['نعم', 'لا'];

export const HOBBIES_LIST = [
  "كرة القدم", "كرة السلة", "السباحة", "الجري", "كرة اليد", "الكاراتيه", "الجودو", 
  "ركوب الدراجات", "المشي الجبلي", "الفروسية", "الكرة الطائرة", "تنس الطاولة", "الجمباز",
  "الرسم", "المسرح", "الإنشاد", "الموسيقى", "التصوير الفوتوغرافي", "الأشغال اليدوية", 
  "الخط العربي", "الكتابة", "القراءة", "المطالعة", "الشعر", "التصميم الجرافيكي",
  "الشطرنج", "الألعاب الفكرية", "البرمجة", "الروبوتيك", "الإلكترونيات", "تعلم اللغات",
  "المونتاج", "صناعة المحتوى",
  "التخييم", "الطهي الخلوي", "الإسعافات الأولية", "البستنة", "استكشاف الطبيعة", 
  "صيد الأسماك", "تربية الحيوانات", "الأرصاد الجوية", "الفلك"
];

export const getSubUnitType = (unitName: string): SubUnitType => {
  if (['وحدة البراعم', 'وحدة البرعمات', 'وحدة الأشبال', 'وحدة الزهرات'].includes(unitName)) {
    return 'سداسية';
  }
  if (['وحدة الجوالة', 'وحدة الجوالات'].includes(unitName)) {
    return 'رهط';
  }
  return 'طليعة';
};

export const getSubUnitRoles = (type: SubUnitType): string[] => {
  if (type === 'رهط') {
    return ['نائب القائد', 'أمين المال', 'مسؤول العتاد'];
  }
  return ['أمين السر', 'مسؤول البرمجة', 'مسؤول النظام', 'مسؤول العتاد', 'مسؤول الأمن', 'مسؤول النظافة'];
};

export const DEFAULT_UNITS_DATA: Unit[] = [
    { 
      id: 'u_1', 
      name: 'وحدة البراعم', 
      color: '#9333ea', // Purple-600
      ageGroup: '05 - 07 سنوات', 
      status: 'active', 
      motto: 'براعم الأمل', 
      cry: 'نحن البراعم .. أمل الغد', 
      logoText: 'البراعم',
      bgPattern: 'radial-gradient(circle at 0% 0%, rgba(147, 51, 234, 0.15) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_2', 
      name: 'وحدة البرعمات', 
      color: '#c026d3', // Fuchsia-600
      ageGroup: '05 - 07 سنوات', 
      status: 'active', 
      motto: 'زهرات المستقبل', 
      cry: 'برعمات .. نحو العلياء', 
      logoText: 'البرعمات',
      bgPattern: 'radial-gradient(circle at 100% 0%, rgba(192, 38, 211, 0.15) 0%, transparent 50%), radial-gradient(circle at 0% 100%, rgba(192, 38, 211, 0.1) 0%, transparent 50%)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_3', 
      name: 'وحدة الأشبال', 
      color: '#eab308', // Yellow-500
      ageGroup: '07 - 11 سنة', 
      status: 'active', 
      motto: 'ابذل قصارى جهدي', 
      cry: 'أشبال .. قوة وعزيمة', 
      logoText: 'الأشبال',
      bgPattern: 'repeating-linear-gradient(45deg, rgba(234, 179, 8, 0.05) 0px, rgba(234, 179, 8, 0.05) 2px, transparent 2px, transparent 12px)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_4', 
      name: 'وحدة الزهرات', 
      color: '#facc15', // Yellow-400
      ageGroup: '07 - 11 سنة', 
      status: 'active', 
      motto: 'ساعد الناس دوماً', 
      cry: 'زهرات .. حب وعطاء', 
      logoText: 'الزهرات',
      bgPattern: 'radial-gradient(circle, rgba(250, 204, 21, 0.1) 2px, transparent 2.5px) 0 0 / 20px 20px',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_5', 
      name: 'وحدة الكشاف', 
      color: '#16a34a', // Green-600
      ageGroup: '11 - 14 سنة', 
      status: 'active', 
      motto: 'كن مستعداً', 
      cry: 'كشاف .. إقدام وتضحية', 
      logoText: 'الكشاف',
      bgPattern: 'linear-gradient(30deg, rgba(22, 163, 74, 0.1) 1px, transparent 1px) 0 0 / 20px 20px',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_6', 
      name: 'وحدة المرشدات', 
      color: '#4ade80', // Green-400
      ageGroup: '11 - 14 سنة', 
      status: 'active', 
      motto: 'دائماً مستعدة', 
      cry: 'مرشدات .. قدوة المجتمع', 
      logoText: 'المرشدات',
      bgPattern: 'radial-gradient(circle at 50% 50%, rgba(74, 222, 128, 0.1) 0%, transparent 60%)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_7', 
      name: 'وحدة الكشاف المتقدم', 
      color: '#2563eb', // Blue-600
      ageGroup: '15 - 17 سنة', 
      status: 'active', 
      motto: 'أفق أوسع', 
      cry: 'متقدم .. تحدي وريادة', 
      logoText: 'المتقدم',
      bgPattern: 'linear-gradient(to right, rgba(37, 99, 235, 0.05) 1px, transparent 1px) 0 0 / 40px 40px, linear-gradient(to bottom, rgba(37, 99, 235, 0.05) 1px, transparent 1px) 0 0 / 40px 40px',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_8', 
      name: 'وحدة المتقدمات', 
      color: '#60a5fa', // Blue-400
      ageGroup: '15 - 17 سنة', 
      status: 'active', 
      motto: 'نحو الأفضل', 
      cry: 'متقدمات .. إبداع وتميز', 
      logoText: 'المتقدمات',
      bgPattern: 'radial-gradient(circle at 0% 50%, rgba(96, 165, 250, 0.15) 0%, transparent 50%)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_9', 
      name: 'وحدة الجوالة', 
      color: '#dc2626', // Red-600
      ageGroup: '17 - 25 سنة', 
      status: 'active', 
      motto: 'الخدمة العامة', 
      cry: 'جوالة .. خدمة وتنمية', 
      logoText: 'الجوالة',
      bgPattern: 'repeating-linear-gradient(-45deg, rgba(220, 38, 38, 0.05) 0px, rgba(220, 38, 38, 0.05) 2px, transparent 2px, transparent 10px)',
      subUnits: [], 
      meetings: [] 
    },
    { 
      id: 'u_10', 
      name: 'وحدة الجوالات', 
      color: '#f43f5e', // Rose-500
      ageGroup: '17 - 25 سنة', 
      status: 'active', 
      motto: 'نخدم لنسعد', 
      cry: 'جوالات .. عطاء بلا حدود', 
      logoText: 'الجوالات',
      bgPattern: 'radial-gradient(circle at 100% 0%, rgba(244, 63, 94, 0.15) 0%, transparent 40%)',
      subUnits: [], 
      meetings: [] 
    },
];
