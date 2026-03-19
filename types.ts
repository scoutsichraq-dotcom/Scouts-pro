
export enum Role {
  Leader = 'قائد',
  Scout = 'كشاف',
  Member = 'منخرط',
  Honorary = 'عضو شرفي'
}

export enum MemberStatus {
  Active = 'نشط',
  Inactive = 'غير نشط',
  Suspended = 'معلق'
}

export enum BloodType {
  A_POS = 'A+', A_NEG = 'A-',
  B_POS = 'B+', B_NEG = 'B-',
  AB_POS = 'AB+', AB_NEG = 'AB-',
  O_POS = 'O+', O_NEG = 'O-',
  UNKNOWN = 'غير محدد'
}

export enum MaritalStatus {
  Single = 'أعزب',
  Married = 'متزوج'
}

export enum FinancialStatus {
  Rich = 'ميسورة',
  Average = 'متوسطة',
  Poor = 'ضعيفة',
  Other = 'أخرى'
}

export enum EducationStatus {
  Studying = 'يزاول',
  Stopped = 'متوقف',
  Graduated = 'متخرج'
}

export enum TransactionType {
  Insurance = 'تأمين',
  Subscription = 'اشتراك',
  TreasuryIncome = 'مدخول خزينة',
  TreasuryExpense = 'مصروف خزينة',
  BankDeposit = 'إيداع بنكي',
  BankWithdrawal = 'صرف بنكي'
}

// --- Equipment & Uniform Management System Types ---
export enum EquipmentStatus {
  NEW = 'جديد',
  GOOD = 'جيد',
  NEEDS_MAINTENANCE = 'يحتاج صيانة',
  DAMAGED = 'تالف'
}

export enum BorrowStatus {
  BORROWED = 'معار',
  RETURNED = 'مسترجع',
  LATE = 'متأخر'
}

export interface Equipment {
  id: string;
  uniqueId: string;
  name: string;
  category: string;
  size?: string;
  color?: string;
  quantity: number;
  availableQuantity: number;
  serialNumber?: string;
  purchaseDate: string;
  price: number;
  status: EquipmentStatus;
  location: string;
  notes?: string;
  qrCode?: string;
}

export interface BorrowRecord {
  id: string;
  equipmentId: string;
  equipmentName: string;
  quantity: number;
  beneficiaryType: 'نشاط' | 'مخيم' | 'قائد' | 'كشاف' | 'وحدة كشفية';
  beneficiaryName: string;
  beneficiaryId?: string; // ID of activity, camp, or leader
  borrowDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  responsibleName: string;
  status: BorrowStatus;
  returnNotes?: string;
  conditionAfterReturn?: EquipmentStatus;
  activityId?: string;
  campId?: string;
}

export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  equipmentName: string;
  type: string;
  date: string;
  cost: number;
  maintainer: string;
  notes?: string;
}

export interface Uniform {
  id: string;
  uniqueId: string;
  name: string;
  type: string;
  size?: string;
  color?: string;
  quantity: number;
  price: number;
  purchaseDate: string;
  supplier?: string;
  status?: string;
  location?: string;
  notes?: string;
  qrCode?: string;
}

export interface UniformDistribution {
  id: string;
  uniformId: string;
  uniformName: string;
  beneficiaryType: 'كشاف' | 'قائد' | 'نشاط' | 'مخيم';
  beneficiaryId: string;
  beneficiaryName: string;
  unit?: string;
  size: string;
  quantity: number;
  date: string;
  paymentStatus: 'مدفوع' | 'غير مدفوع' | 'مدعوم من الفوج';
  activityId?: string;
  campId?: string;
}

export interface UniformCustody {
  id: string;
  uniformId: string;
  uniformName: string;
  beneficiaryId: string;
  beneficiaryName: string;
  quantity: number;
  issueDate: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  status: 'في العهدة' | 'تم الإرجاع' | 'مفقود' | 'تالف';
  notes?: string;
}

export interface LossRecord {
  id: string;
  itemId: string; // Equipment or Uniform ID
  itemType: 'equipment' | 'uniform';
  itemName: string;
  quantity: number;
  date: string;
  reason: 'فقدان' | 'تلف' | 'سرقة' | 'أخرى';
  responsiblePerson: string;
  notes?: string;
  status: 'قيد التحقيق' | 'تم التعويض' | 'تم الشطب' | 'مغلق';
}
// --- End of Equipment & Uniform Types ---

// Enum to manage application-wide navigation states
export enum ViewState {
  Dashboard = 'dashboard',
  List = 'list',
  Units = 'units',
  Discipline = 'discipline',
  Insurance = 'insurance',
  Finance = 'finance',
  Activities = 'activities',
  Camps = 'camps',
  Badges = 'badges',
  AdminManagement = 'admin_management',
  Equipment = 'equipment',
  Uniforms = 'uniforms',
  Projects = 'projects',
  Strategy = 'strategy',
  Add = 'add',
  Edit = 'edit',
  Detail = 'detail',
  Settings = 'settings',
  QuickAdd = 'quick_add'
}

export interface FinancialTransaction {
  id: string;
  memberId?: string;
  memberName: string;
  type: TransactionType;
  amount: number;
  date: string;
  destination: string;
  reference: string;
  category?: string;
  notes?: string;
  documentUrl?: string;
  proofNumber?: string;
  responsible?: string;
  status?: 'pending' | 'transferred';
}

export enum IncidentType {
  Medical = 'طبي',
  Behavioral = 'سلوكي',
  Accident = 'حادث',
  Other = 'أخرى'
}

export enum IncidentStatus {
  Open = 'مفتوح',
  UnderInvestigation = 'قيد التحقيق',
  Resolved = 'تم الحل',
  Closed = 'مغلق'
}

export interface Incident {
  id: string;
  date: string;
  location: string;
  type: IncidentType;
  description: string;
  involvedMembers: string[]; // member IDs
  reporterId: string;
  status: IncidentStatus;
  actionTaken?: string;
  createdAt: string;
}

export enum MediaType {
  Post = 'منشور',
  Video = 'فيديو',
  PressRelease = 'بيان صحفي',
  Article = 'مقال'
}

export enum MediaStatus {
  Draft = 'مسودة',
  Scheduled = 'مجدول',
  Published = 'منشور',
  Archived = 'مؤرشف'
}

export interface MediaContent {
  id: string;
  title: string;
  type: MediaType;
  platform: string;
  publishDate: string;
  status: MediaStatus;
  content: string;
  authorId: string;
  authorName: string;
  link?: string;
  createdAt: string;
}

export enum AuditAction {
  Create = 'إنشاء',
  Update = 'تعديل',
  Delete = 'حذف',
  Login = 'تسجيل دخول',
  Export = 'تصدير',
  Other = 'أخرى'
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: AuditAction;
  module: string;
  description: string;
  timestamp: string;
  details?: string;
}

export enum CorrespondenceType {
  Incoming = 'واردة',
  Outgoing = 'صادرة'
}

export enum CorrespondenceStatus {
  Pending = 'قيد الانتظار',
  Replied = 'تم الرد',
  Archived = 'مؤرشفة'
}

export interface Correspondence {
  id: string;
  referenceNumber: string;
  type: CorrespondenceType;
  date: string;
  subject: string;
  senderOrRecipient: string;
  status: CorrespondenceStatus;
  notes?: string;
  createdAt: string;
}

export enum TaskOrderStatus {
  InProgress = 'قيد الإنجاز',
  Completed = 'مكتملة',
  Cancelled = 'ملغاة'
}

export enum TaskDistributionStatus {
  InProgress = 'قيد الإنجاز',
  Completed = 'مكتملة',
  Overdue = 'متأخرة'
}

export interface TaskDistribution {
  id: string;
  name: string;
  assigneeId: string;
  assigneeName: string;
  linkedSection?: string;
  linkedActivityId?: string;
  linkedCampId?: string;
  startDate: string;
  endDate: string;
  status: TaskDistributionStatus;
  createdAt: string;
}

export interface TaskOrder {
  id: string;
  orderNumber: string;
  issueDate: string;
  assigneeId: string;
  assigneeName: string;
  assigneeRole: string;
  assigneeDob?: string;
  assigneeIdNumber?: string;
  assigneePhone?: string;
  escortsCount: number;
  escortsLeaders?: string[];
  escortsScouts?: string[];
  escortsDetails?: string;
  transportType?: string;
  transportNumber?: string;
  transportNotes?: string;
  subject: string;
  description: string;
  destination: string;
  linkedActivityId?: string;
  linkedCampId?: string;
  startDate: string;
  endDate: string;
  status: TaskOrderStatus;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  name: string;
  type: 'وطني' | 'دولي' | 'ولائي' | 'تدريب';
  date: string;
  notes?: string;
  equipmentUsed?: string;
}

// --- Discipline System V2 Types ---
export enum AttendanceStatus {
  Present = 'حاضر',
  Absent = 'غائب',
  Late = 'متأخر',
  Excused = 'غياب مبرر'
}

export interface AttendanceRecord {
  memberId: string;
  status: AttendanceStatus;
  points: number;
  notes?: string;
}

export interface ScoutSession {
  id: string;
  sessionNumber: string;
  date: string;
  type: 'حصة كشفية أسبوعية' | 'استثنائية';
  unit: string;
  records: AttendanceRecord[];
  notes?: string;
}

export interface SanctionRecord {
  id: string;
  memberId: string;
  memberName: string;
  unit: string;
  patrol?: string;
  type: string;
  description: string;
  pointsDeducted: number;
  responsibleName: string;
  date: string;
  status: 'معتمدة' | 'مسودة';
}

export interface DisciplineSettings {
  points: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    activityParticipation: number;
  };
  violationTypes: string[];
  awardTypes: string[];
}
// --- End of Discipline Types ---

// --- Activity Management System Types ---
export enum ActivityStatus {
  DRAFT = 'مسودة',
  UPCOMING = 'قادم',
  ONGOING = 'جاري',
  COMPLETED = 'مكتمل',
  CANCELLED = 'ملغى'
}

export interface ActivityParticipant {
  id: string;
  memberId: string;
  name: string;
  unit: string;
  role: Role;
  paymentStatus: 'مدفوع' | 'غير مدفوع' | 'معفى';
  attendance: 'حاضر' | 'غائب' | 'لم يسجل بعد';
}

export interface ActivityFinance {
  income: { id: string; source: string; amount: number; date: string }[];
  expenses: { id: string; category: string; amount: number; date: string; description: string }[];
}

export interface ActivityScheduleItem {
  id: string;
  date: string;
  time: string;
  title: string;
  description?: string;
}

export interface ActivityEquipment {
  id: string;
  type: 'لباس' | 'عتاد';
  itemName: string;
  assignedTo: string; // member name or id
  dateGiven: string;
  dateReturned?: string;
  status: 'مُسلم' | 'مُسترجع' | 'مفقود' | 'تالف';
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  goal: string;
  coverImage?: string;
  activityLogo?: string;
  activitySlogan?: string;
  activityType: string;
  startDate: string;
  endDate: string;
  location: string;
  organizingUnit: string[];
  targetUnits: string[];
  responsibleId: string;
  responsibleName: string;
  maxParticipants: number;
  allowLeaders: boolean;
  participationFee: number;
  status: ActivityStatus;
  participants: ActivityParticipant[];
  finance: ActivityFinance;
  schedule: ActivityScheduleItem[];
  equipment: ActivityEquipment[];
  createdAt: string;
}
// --- End of Activity Types ---

// --- Camps Management System Types ---
export enum CampStatus {
  DRAFT = 'مسودة',
  UPCOMING = 'قادم',
  ONGOING = 'جاري',
  COMPLETED = 'مكتمل',
  CANCELLED = 'ملغى'
}

export interface CampParticipant {
  id: string;
  memberId: string;
  name: string;
  unit: string;
  role: Role;
  paymentStatus: 'مدفوع' | 'غير مدفوع' | 'معفى';
  attendance: 'حاضر' | 'غائب' | 'مريض' | 'مغادر' | 'لم يسجل بعد';
}

export interface CampTeam {
  id: string;
  name: string;
  leaderId: string;
  members: string[]; // memberIds
  score: number;
}

export interface CampFinance {
  income: { id: string; source: string; amount: number; date: string; day?: number }[];
  expenses: { id: string; category: string; amount: number; date: string; description: string; day?: number }[];
}

export interface CampScheduleItem {
  id: string;
  day: number; // 1, 2, 3...
  time: string;
  activity: string;
  location: string;
  responsible: string;
}

export interface CampEquipment {
  id: string;
  type: 'عتاد' | 'لباس';
  itemName: string;
  quantity: number;
  assignedTo: string; // member name or id
  dateGiven: string;
  dateReturned?: string;
  status: 'مُسلم' | 'مُسترجع' | 'مفقود' | 'تالف';
}

export interface Camp {
  id: string;
  name: string;
  description: string;
  goal: string;
  coverImage?: string;
  campLogo?: string;
  location: string;
  startDate: string;
  endDate: string;
  organizingUnit: string;
  commanderId: string;
  commanderName: string;
  maxParticipants: number;
  participationFee: number;
  ageGroup: string;
  status: CampStatus;
  participants: CampParticipant[];
  teams: CampTeam[];
  finance: CampFinance;
  schedule: CampScheduleItem[];
  equipment: CampEquipment[];
  createdAt: string;
}
// --- End of Camps Types ---

// --- Badges & Ranking System Types ---
export interface Badge {
  id: string;
  name: string;
  description: string;
  type: 'merit' | 'skill' | 'participation' | 'leadership';
  level: 'bronze' | 'silver' | 'gold' | 'diamond';
  points: number;
  icon: string; // Lucide icon name or URL
}

export interface BadgeAward {
  id: string;
  badgeId: string;
  memberId: string;
  awardedAt: string;
  awardedBy: string;
  notes?: string;
}

export interface PointTransaction {
  id: string;
  memberId: string;
  amount: number;
  reason: string;
  date: string;
  type: 'earned' | 'deducted';
  source: 'manual' | 'activity' | 'camp' | 'badge';
  sourceId?: string; // ID of the activity/camp/badge
}
// --- End of Badges Types ---

export type SubUnitType = 'سداسية' | 'رهط' | 'طليعة';

export interface SubUnitRoleAssignment {
  roleName: string;
  memberId: string;
}

export interface SubUnit {
  id: string;
  name: string;
  type: SubUnitType;
  status: 'active' | 'inactive';
  creationDate: string;
  motto: string;
  chant: string;
  color: string;
  logoUrl?: string;
  leaderId?: string;
  viceLeaderId?: string;
  roles: SubUnitRoleAssignment[];
}

export interface Meeting {
  id: string;
  meetingNumber: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  nextMeetingDate: string;
  type: 'unit' | 'patrol' | 'leader';
  agenda: string;
  report: string;
  attendees: string[];
  writerId: string;
  chairId: string;
}

export interface Unit {
  id: string;
  name: string;
  color: string;
  ageGroup: string;
  status: 'active' | 'inactive';
  motto: string;
  cry: string;
  logoUrl?: string;
  leaderId?: string;
  viceLeaderId?: string;
  assistantLeaderId?: string;
  chiefPatrolLeaderId?: string;
  leaders?: string[];
  subUnits: SubUnit[];
  meetings: Meeting[];
  // New fields
  description?: string;
  meetingTime?: string;
  meetingLocation?: string;
  minAge?: number;
  maxAge?: number;
  gender?: 'male' | 'female' | 'mixed';
  openedDate?: string;
  email?: string;
  phone?: string;
  logoText?: string;
  bgPattern?: string;
}

export interface Member {
  id: string; 
  membershipId: string; 
  role: Role;
  scoutYear?: string; 
  fullName: string;
  fullNameForeign?: string;
  nationalId?: string; 
  passportNumber?: string;
  phone?: string;
  email: string;
  job: string;
  dob: string;
  pob: string; 
  address: string;
  state: string; 
  photoUrl: string;
  bloodType: BloodType;
  nationality: string;
  gender: 'ذكر' | 'أنثى';
  status: MemberStatus;
  activities: ActivityLog[];
  insuranceNumber?: string;
  insuranceAmount: number;
  subscriptionAmount: number;
  isInsurancePaid: boolean;
  isSubscriptionPaid: boolean;
  unit?: string;
  patrol?: string;
  // Additional Fields
  hobbies?: string;
  hasValidPassport?: boolean;
  secondNationality?: string;
  healthStatus?: string;
  hasMedicalHistory?: boolean;
  medicalHistoryDetails?: string;
  hasChronicDisease?: boolean;
  chronicDiseaseDetails?: string;
  hasDisability?: boolean;
  disabilityType?: string;
  needsSpecialCare?: boolean;
  specialCareDetails?: string;
  maritalStatus?: MaritalStatus;
  childrenCount?: number;
  siblingsCount?: number;
  siblingsOrder?: number;
  fatherName?: string;
  fatherJob?: string;
  fatherPhone?: string;
  motherName?: string;
  motherJob?: string;
  motherPhone?: string;
  guardianName?: string;
  guardianJob?: string;
  guardianPhone?: string;
  financialStatus?: FinancialStatus;
  socialStatus?: string;
  housingType?: string;
  roomsCount?: number;
  extraSocialInfo?: string;
  educationStatus?: EducationStatus;
  educationLevel?: string;
  institution?: string;
  major?: string;
  department?: string;
  stopDate?: string;
  gradDate?: string;
  scoutMission?: string;
  rank?: string;
  scoutJob?: string;
  joinDate?: string;
}

export interface GroupInfo {
  name: string;
  shortName: string;
  authNumber: string;
  foundedDate: string;
  currentScoutYear: string;
  governorate: string;
  logoUrl?: string;
}

export interface FinancialSettings {
  defaultSubscriptionAmount: number;
  defaultInsuranceAmount: number;
  currency: string;
  insuranceDestination: string;
}

export interface NotificationSettings {
  subscription: boolean;
  insurance: boolean;
}

export type Permission = 
  | 'dashboard.view'
  | 'members.view' | 'members.manage'
  | 'units.manage'
  | 'finance.view' | 'finance.manage'
  | 'discipline.view' | 'discipline.manage'
  | 'activities.view' | 'activities.manage'
  | 'camps.view' | 'camps.manage'
  | 'settings.manage'
  | 'data.export' | 'data.import';

export interface AppRole {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem: boolean;
  color: string;
}

export interface AppUser {
  id: string;
  username: string;
  displayName: string;
  roleId: string;
  pin?: string;
  avatarUrl?: string;
  lastActive: string;
  status: 'active' | 'suspended';
  email?: string;
}

export interface SecuritySettings {
    users: AppUser[];
    roles: AppRole[];
    enablePinProtection: boolean;
    sessionTimeout: number; // in minutes
}

export interface AppSettings {
  groupInfo: GroupInfo;
  financial: FinancialSettings;
  discipline: DisciplineSettings;
  notifications: NotificationSettings;
  security: SecuritySettings;
  ui?: {
    zoomLevel: number;
    theme?: 'default' | 'ocean' | 'forest' | 'sunset';
  };
}

export type ProjectType = 'تربوي' | 'تنموي' | 'استثماري' | 'اجتماعي' | 'بيئي' | 'داخلي';
export type ProjectStatus = 'قيد التخطيط' | 'قيد التنفيذ' | 'متوقف' | 'مكتمل';
export type TaskStatus = 'لم تبدأ' | 'قيد التنفيذ' | 'مكتملة';
export type TaskPriority = 'منخفضة' | 'متوسطة' | 'عالية' | 'عاجلة';
export type ProjectFinanceType = 'مدخول' | 'مصروف';

export interface ProjectTask {
  id: string;
  projectId: string;
  name: string;
  assignedTo: string; // Member ID
  startDate: string;
  endDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes?: string;
}

export interface ProjectParticipant {
  id: string;
  projectId: string;
  memberId: string;
  role: string;
  status: 'نشط' | 'منسحب';
}

export interface ProjectFinance {
  id: string;
  projectId: string;
  type: ProjectFinanceType;
  amount: number;
  date: string;
  sourceOrDestination: string; // Source of income, or destination of expense
  category: string;
  notes?: string;
  transactionId?: string; // Link to global financial transactions
}

export interface ProjectEquipment {
  id: string;
  projectId: string;
  equipmentId: string;
  quantity: number;
  status: 'محجوز' | 'مستلم' | 'مرجع';
  notes?: string;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  name: string;
  type: 'دراسة' | 'تقرير' | 'صورة' | 'ملف PDF' | 'أخرى';
  url: string; // URL or file path
  uploadDate: string;
}

export interface Project {
  id: string;
  projectNumber: string;
  name: string;
  type: ProjectType;
  description: string;
  goals: string;
  startDate: string;
  endDate: string;
  location?: string;
  status: ProjectStatus;
  progress: number; // 0 to 100
  coverImage?: string;
  tasks: ProjectTask[];
  participants: ProjectParticipant[];
  finances: ProjectFinance[];
  equipment: ProjectEquipment[];
  documents: ProjectDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  date: string;
  actionLabel?: string;
  actionView?: ViewState;
}

// --- Strategy & Planning Types ---

export type GoalType = 'قصيرة المدى' | 'متوسطة المدى' | 'طويلة المدى';
export type GoalStatus = 'لم تبدأ' | 'قيد التنفيذ' | 'مكتملة' | 'متأخرة';

export interface KPI {
  id: string;
  name: string;
  targetValue: number;
  currentValue: number;
  unit: string;
}

export interface StrategicGoal {
  id: string;
  title: string;
  description: string;
  type: GoalType;
  status: GoalStatus;
  startDate: string;
  endDate: string;
  progress: number; // 0-100
  kpis: KPI[];
  assignedTo: string; // Member ID
  departmentId?: string;
}

export interface StrategicPlan {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  goals: string[]; // Goal IDs
  progress: number;
  status: 'مسودة' | 'نشطة' | 'مكتملة' | 'ملغاة';
}

export type EventType = 'وطنية' | 'دينية' | 'تربوية' | 'كشفية' | 'أخرى';
export type EventRecurrence = 'سنوي' | 'مرة واحدة' | 'مخصص';

export interface SmartEvent {
  id: string;
  title: string;
  type: EventType;
  date: string; // ISO date string
  isHijri: boolean;
  recurrence: EventRecurrence;
  description: string;
  goalId?: string; // Linked strategic goal
  status: 'مجدولة' | 'قيد التحضير' | 'مكتملة' | 'ملغاة';
  evaluation?: {
    successRate: number; // 0-100
    participantsCount: number;
    qualityScore: number; // 1-5
    notes: string;
  };
  tasks: string[]; // Task IDs
}

export type RiskLevel = 'منخفض' | 'متوسط' | 'عالي' | 'حرج';
export type RiskStatus = 'محتمل' | 'مؤكد' | 'تم التجاوز';

export interface Risk {
  id: string;
  title: string;
  description: string;
  level: RiskLevel;
  status: RiskStatus;
  mitigationPlan: string;
  relatedGoalId?: string;
}

export type RecommendationPriority = 'عاجلة' | 'متوسطة' | 'مستقبلية';
export type RecommendationStatus = 'مقترحة' | 'قيد التنفيذ' | 'مطبقة' | 'مرفوضة';

export interface SmartRecommendation {
  id: string;
  title: string;
  description: string;
  priority: RecommendationPriority;
  status: RecommendationStatus;
  relatedProblem: string;
  actionPlan?: string; // Task ID or description
  assignedTo?: string; // Member ID
  createdAt: string;
}
