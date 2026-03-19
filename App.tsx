
import React, { useState, useEffect } from 'react';
import { 
  Member, Role, MemberStatus, BloodType, AppSettings, 
  ScoutSession, SanctionRecord, ViewState, FinancialTransaction, TransactionType, Activity, ActivityStatus, Camp, CampStatus,
  Badge, BadgeAward, PointTransaction, AppNotification,
  Equipment, Uniform, BorrowRecord, MaintenanceRecord, UniformDistribution, UniformCustody, LossRecord, Project
} from './types';
import { MemberList } from './components/MemberList';
import { MemberForm } from './components/MemberForm';
import { QuickMemberRegistrationModal } from './components/QuickMemberRegistrationModal';
import { StatsView } from './components/StatsView';
import { MemberDetailModal } from './components/MemberDetailModal';
import { SettingsView } from './components/SettingsView';
import { UnitView } from './components/UnitView';
import { FinanceView } from './components/FinanceView';
import { FinanceManagement } from './components/FinanceManagement';
import { DisciplineManagement } from './components/DisciplineManagement';
import { ActivitiesView } from './components/ActivitiesView';
import { CampsView } from './components/CampsView';
import { BadgesView } from './components/BadgesView';
import { BadgeForm } from './components/BadgeForm';
import { AwardBadgeModal } from './components/AwardBadgeModal';
import { ManualPointsModal } from './components/ManualPointsModal';
import { AdminManagementView } from './components/AdminManagementView';
import { EquipmentManagement } from './components/EquipmentManagement';
import { NotificationBell } from './components/NotificationBell';
import { ProjectsManagement } from './components/ProjectsManagement';
import { StrategyManagement } from './components/StrategyManagement';
import { WelcomeView } from './components/WelcomeView';
import { DEFAULT_DISCIPLINE_SETTINGS, UNITS } from './constants';
import { 
  LayoutDashboard, Users, Menu, LogOut, Settings as SettingsIcon, 
  Tent, ShieldCheck, Landmark, Sparkles, ShieldAlert, CalendarDays, Map, Award, Briefcase, Package, FolderKanban, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const STORAGE_KEY_DATA = 'scouts-pro-data-v6.0';
const STORAGE_KEY_SESSIONS = 'scouts-pro-sessions-v6.0';
const STORAGE_KEY_SANCTIONS = 'scouts-pro-sanctions-v6.0';
const STORAGE_KEY_SETTINGS = 'scouts-pro-settings-v6.0';
const STORAGE_KEY_TRANSACTIONS = 'scouts-pro-transactions-v6.0';
const STORAGE_KEY_ACTIVITIES = 'scouts-pro-activities-v6.0';
const STORAGE_KEY_CAMPS = 'scouts-pro-camps-v6.0';
const STORAGE_KEY_BADGES = 'scouts-pro-badges-v6.0';
const STORAGE_KEY_BADGE_AWARDS = 'scouts-pro-badge-awards-v6.0';
const STORAGE_KEY_POINT_TRANSACTIONS = 'scouts-pro-point-transactions-v6.0';
const STORAGE_KEY_EQUIPMENT = 'scouts-pro-equipment';
const STORAGE_KEY_UNIFORMS = 'scouts-pro-uniforms';
const STORAGE_KEY_BORROW_RECORDS = 'scouts-pro-borrow-records';
const STORAGE_KEY_MAINTENANCE_RECORDS = 'scouts-pro-maintenance-records';
const STORAGE_KEY_UNIFORM_DISTRIBUTIONS = 'scouts-pro-uniform-distributions';
const STORAGE_KEY_UNIFORM_CUSTODY = 'scouts-pro-uniform-custody';
const STORAGE_KEY_LOSS_RECORDS = 'scouts-pro-loss-records';
const STORAGE_KEY_PROJECTS = 'scouts-pro-projects';

const DEFAULT_SETTINGS: AppSettings = {
    groupInfo: {
        name: 'فوج الإشراق عين الترك',
        shortName: 'F.S.A',
        authNumber: '001/2024',
        foundedDate: '2023-01-01',
        currentScoutYear: '2024/2025',
        governorate: 'البويرة'
    },
    financial: {
        defaultSubscriptionAmount: 1500,
        defaultInsuranceAmount: 500,
        currency: 'DA',
        insuranceDestination: 'المحافظة الولائية'
    },
    discipline: DEFAULT_DISCIPLINE_SETTINGS,
    notifications: {
        subscription: true,
        insurance: true
    },
    security: {
        users: [
            {
                id: 'admin_001',
                username: 'admin',
                displayName: 'المشرف العام',
                roleId: 'role_admin',
                pin: '0000',
                status: 'active',
                lastActive: new Date().toISOString(),
                avatarUrl: ''
            }
        ],
        roles: [
            {
                id: 'role_admin',
                name: 'مشرف عام',
                description: 'صلاحيات كاملة للتحكم في النظام',
                permissions: [
                    'dashboard.view', 'members.view', 'members.manage', 
                    'units.manage', 'finance.view', 'finance.manage', 
                    'discipline.view', 'discipline.manage', 'settings.manage',
                    'data.export', 'data.import'
                ],
                isSystem: true,
                color: 'violet'
            },
            {
                id: 'role_leader',
                name: 'قائد وحدة',
                description: 'إدارة الأعضاء، الوحدات، والانضباط',
                permissions: [
                    'dashboard.view', 'members.view', 'members.manage', 
                    'units.manage', 'discipline.view', 'discipline.manage'
                ],
                isSystem: false,
                color: 'fuchsia'
            },
            {
                id: 'role_treasurer',
                name: 'أمين المال',
                description: 'إدارة المعاملات المالية والتقارير',
                permissions: [
                    'dashboard.view', 'members.view', 'finance.view', 'finance.manage'
                ],
                isSystem: false,
                color: 'amber'
            }
        ],
        enablePinProtection: false,
        sessionTimeout: 30
    },
    ui: {
        zoomLevel: 0.6,
        theme: 'default'
    }
};

const generateTestMembers = (): Member[] => {
    const names = [
        'محمد علي بوقرة', 'أحمد حسن زروقي', 'ليلى مراد حميدي', 'ياسين براهيمي عيسى', 'فاطمة الزهراء بن علي', 
        'يوسف بن خيرة عمر', 'أمين حداد سامي', 'سارة بن عودة خديجة', 'حمزة بلال عثمان', 'مريم قاسمي عفاف',
        'عمر فاروق عمار', 'خالد وليد nاصر', 'إيمان هاني سلمى', 'بلال رابح إيدير', 'نور الهدى إيمان',
        'سامي كمال توفيق', 'رؤوف كريم سفيان', 'نسرين صبري حنان', 'وليد عمار حسان', 'هدى فوزي كريمة',
        'طارق زياد يوسف', 'أسامة منير هشام', 'جيهان فؤاد آمال', 'مصطفى كامل فريد', 'عبير رشيد لمياء',
        'إياد حاتم إلياس', 'سلمى توفيق وردة', 'رائد غانم فيصل', 'لمياء صبحي فوزية', 'زكريا يحيى فؤاد'
    ];
    const units = ['وحدة الأشبال', 'وحدة الكشاف', 'وحدة الجوالة', 'وحدة الزهرات', 'وحدة المرشدات'];
    
    return names.map((name, i) => ({
        id: `test_${i}`,
        membershipId: `SIA-${1000 + i}B`,
        role: i < 5 ? Role.Leader : Role.Scout,
        scoutYear: '2024/2025',
        fullName: name,
        dob: i < 15 ? '2012-03-10' : '2005-08-22',
        pob: 'البويرة',
        address: 'حي 500 مسكن، عين الترك',
        state: 'البويرة',
        photoUrl: '',
        bloodType: BloodType.O_POS,
        nationality: 'جزائرية',
        gender: i % 4 === 0 ? 'أنثى' : 'ذكر',
        status: MemberStatus.Active,
        activities: [],
        insuranceNumber: `INS-2024-${100 + i}`,
        insuranceAmount: 500,
        subscriptionAmount: 1500,
        isInsurancePaid: i % 2 === 0,
        isSubscriptionPaid: i % 3 === 0,
        unit: units[i % units.length],
        patrol: i % 2 === 0 ? 'طليعة الفهد' : 'طليعة النسور',
        email: `member${i}@ashira.dz`,
        job: i < 5 ? 'إطار في الدولة' : 'تلميذ طور متوسط',
        rank: 'مبتدئ',
        scoutMission: i < 5 ? 'قيادة الوحدة' : 'كشاف نشط في طليعته',
        joinDate: '2023-09-01'
    }));
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('scouts-pro-auth') === 'true');
  const [members, setMembers] = useState<Member[]>([]);
  const [sessions, setSessions] = useState<ScoutSession[]>([]);
  const [sanctions, setSanctions] = useState<SanctionRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [badgeAwards, setBadgeAwards] = useState<BadgeAward[]>([]);
  const [pointTransactions, setPointTransactions] = useState<PointTransaction[]>([]);
  
  // Inventory States
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [uniforms, setUniforms] = useState<Uniform[]>([]);
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [uniformDistributions, setUniformDistributions] = useState<UniformDistribution[]>([]);
  const [uniformCustody, setUniformCustody] = useState<UniformCustody[]>([]);
  const [lossRecords, setLossRecords] = useState<LossRecord[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [currentView, setCurrentView] = useState<ViewState>(ViewState.Dashboard);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [receiptToPrint, setReceiptToPrint] = useState<string | null>(null);
  
  // Modals state for Badges
  const [showBadgeForm, setShowBadgeForm] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [editingBadge, setEditingBadge] = useState<Badge | undefined>();

  useEffect(() => {
    const storedMembers = localStorage.getItem(STORAGE_KEY_DATA);
    let currentMembers: Member[] = [];
    if (storedMembers && JSON.parse(storedMembers).length > 0) {
        currentMembers = JSON.parse(storedMembers);
    } else {
        currentMembers = generateTestMembers();
    }

    const testScoutsAdded = localStorage.getItem('scouts-pro-test-added-v2');
    if (!testScoutsAdded) {
        const newMembers: Member[] = [];
        let idCounter = currentMembers.length + 1000;
        
        UNITS.forEach((unitName) => {
            for (let i = 1; i <= 2; i++) {
                newMembers.push({
                    id: `test_new_${idCounter}`,
                    membershipId: `SIA-${idCounter}N`,
                    role: Role.Scout,
                    scoutYear: '2024/2025',
                    fullName: `كشاف تجريبي ${i} - ${unitName}`,
                    dob: '2010-01-01',
                    pob: 'الجزائر',
                    address: 'حي التجريب',
                    state: 'الجزائر',
                    photoUrl: '',
                    bloodType: BloodType.O_POS,
                    nationality: 'جزائرية',
                    gender: unitName.includes('ات') ? 'أنثى' : 'ذكر',
                    status: MemberStatus.Active,
                    activities: [],
                    insuranceNumber: `INS-TEST-${idCounter}`,
                    insuranceAmount: 500,
                    subscriptionAmount: 1500,
                    isInsurancePaid: true,
                    isSubscriptionPaid: true,
                    unit: unitName,
                    patrol: 'طليعة التجريب',
                    email: `test${idCounter}@scouts.dz`,
                    job: 'تلميذ',
                    rank: 'مبتدئ',
                    scoutMission: 'كشاف',
                    joinDate: new Date().toISOString().split('T')[0]
                });
                idCounter++;
            }
        });
        
        currentMembers = [...currentMembers, ...newMembers];
        localStorage.setItem('scouts-pro-test-added-v2', 'true');
    }
    
    setMembers(currentMembers);
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(currentMembers));

    const storedSessions = localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (storedSessions) setSessions(JSON.parse(storedSessions));

    const storedSanctions = localStorage.getItem(STORAGE_KEY_SANCTIONS);
    if (storedSanctions) setSanctions(JSON.parse(storedSanctions));

    const storedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (storedSettings) setSettings(JSON.parse(storedSettings));

    const storedTransactions = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (storedTransactions) setTransactions(JSON.parse(storedTransactions));

    const storedActivities = localStorage.getItem(STORAGE_KEY_ACTIVITIES);
    if (storedActivities && JSON.parse(storedActivities).length > 0) {
        setActivities(JSON.parse(storedActivities));
    } else {
        const testActivity: Activity = {
            id: `ACT-TEST-1`,
            name: 'المخيم الصيفي الكشفي',
            description: 'مخيم صيفي ترفيهي وتدريبي يتضمن العديد من الأنشطة الكشفية والرياضية.',
            goal: 'تنمية مهارات الاعتماد على النفس وتعزيز روح التعاون بين الكشافين.',
            coverImage: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=1000',
            activityLogo: 'https://images.unsplash.com/photo-1533613220915-609f661a6fe1?auto=format&fit=crop&q=80&w=200',
            activitySlogan: 'كشاف يوم، كشاف دوم',
            activityType: 'ولائي',
            startDate: '2026-07-01',
            endDate: '2026-07-15',
            location: 'غابة بوشاوي',
            organizingUnit: ['الفوج'],
            targetUnits: ['الأشبال', 'الكشاف', 'المتقدم'],
            responsibleId: 'test_0',
            responsibleName: 'محمد علي بوقرة',
            maxParticipants: 100,
            allowLeaders: true,
            participationFee: 2500,
            status: ActivityStatus.UPCOMING,
            participants: [],
            finance: { income: [], expenses: [] },
            schedule: [],
            equipment: [],
            createdAt: new Date().toISOString()
        };
        setActivities([testActivity]);
        localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify([testActivity]));
    }

    const storedCamps = localStorage.getItem(STORAGE_KEY_CAMPS);
    if (storedCamps && JSON.parse(storedCamps).length > 0) {
        let parsedCamps = JSON.parse(storedCamps);
        // Migration: Update test camp image to a beautiful winter one
        parsedCamps = parsedCamps.map((c: any) => {
            if (c.id === 'CAMP-TEST-1' && c.coverImage === 'https://images.unsplash.com/photo-1504280390227-361cb2c15ce1?auto=format&fit=crop&q=80&w=1000') {
                return { ...c, coverImage: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&q=80&w=1000' };
            }
            return c;
        });
        setCamps(parsedCamps);
    } else {
        const testCamp: Camp = {
            id: `CAMP-TEST-1`,
            name: 'المخيم الكشفي الشتوي',
            description: 'مخيم شتوي تدريبي وترفيهي يهدف إلى صقل مهارات الكشافين في ظروف الشتاء.',
            goal: 'تطوير مهارات البقاء، التعاون، والاعتماد على النفس.',
            coverImage: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&q=80&w=1000',
            location: 'غابة تيكجدة',
            startDate: '2026-12-20',
            endDate: '2026-12-25',
            organizingUnit: 'وحدة الكشاف',
            commanderId: 'test_0',
            commanderName: 'محمد علي بوقرة',
            maxParticipants: 50,
            participationFee: 3000,
            ageGroup: '12-15 سنة',
            status: CampStatus.UPCOMING,
            participants: [],
            teams: [],
            finance: { income: [], expenses: [] },
            schedule: [
                { id: 'sch-1', day: 1, time: '08:00', activity: 'التجمع والانطلاق', location: 'مقر الفوج', responsible: 'القائد محمد' },
                { id: 'sch-2', day: 1, time: '12:00', activity: 'الوصول ونصب الخيم', location: 'موقع المخيم', responsible: 'القائد أحمد' }
            ],
            equipment: [],
            createdAt: new Date().toISOString()
        };
        setCamps([testCamp]);
        localStorage.setItem(STORAGE_KEY_CAMPS, JSON.stringify([testCamp]));
    }

    const storedBadges = localStorage.getItem(STORAGE_KEY_BADGES);
    if (storedBadges) setBadges(JSON.parse(storedBadges));

    const storedBadgeAwards = localStorage.getItem(STORAGE_KEY_BADGE_AWARDS);
    if (storedBadgeAwards) setBadgeAwards(JSON.parse(storedBadgeAwards));

    const storedPointTransactions = localStorage.getItem(STORAGE_KEY_POINT_TRANSACTIONS);
    if (storedPointTransactions) setPointTransactions(JSON.parse(storedPointTransactions));

    // Load Inventory
    const storedEquipment = localStorage.getItem(STORAGE_KEY_EQUIPMENT);
    if (storedEquipment) setEquipment(JSON.parse(storedEquipment));

    const storedUniforms = localStorage.getItem(STORAGE_KEY_UNIFORMS);
    if (storedUniforms) setUniforms(JSON.parse(storedUniforms));

    const storedBorrowRecords = localStorage.getItem(STORAGE_KEY_BORROW_RECORDS);
    if (storedBorrowRecords) setBorrowRecords(JSON.parse(storedBorrowRecords));

    const storedMaintenanceRecords = localStorage.getItem(STORAGE_KEY_MAINTENANCE_RECORDS);
    if (storedMaintenanceRecords) setMaintenanceRecords(JSON.parse(storedMaintenanceRecords));

    const storedUniformDistributions = localStorage.getItem(STORAGE_KEY_UNIFORM_DISTRIBUTIONS);
    if (storedUniformDistributions) setUniformDistributions(JSON.parse(storedUniformDistributions));

    const storedUniformCustody = localStorage.getItem(STORAGE_KEY_UNIFORM_CUSTODY);
    if (storedUniformCustody) setUniformCustody(JSON.parse(storedUniformCustody));

    const storedLossRecords = localStorage.getItem(STORAGE_KEY_LOSS_RECORDS);
    if (storedLossRecords) setLossRecords(JSON.parse(storedLossRecords));

    const storedProjects = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (storedProjects) setProjects(JSON.parse(storedProjects));
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_SANCTIONS, JSON.stringify(sanctions)); }, [sanctions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_CAMPS, JSON.stringify(camps)); }, [camps]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_BADGES, JSON.stringify(badges)); }, [badges]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_BADGE_AWARDS, JSON.stringify(badgeAwards)); }, [badgeAwards]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_POINT_TRANSACTIONS, JSON.stringify(pointTransactions)); }, [pointTransactions]);
  
  // Save Inventory
  useEffect(() => { localStorage.setItem(STORAGE_KEY_EQUIPMENT, JSON.stringify(equipment)); }, [equipment]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_UNIFORMS, JSON.stringify(uniforms)); }, [uniforms]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_BORROW_RECORDS, JSON.stringify(borrowRecords)); }, [borrowRecords]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_MAINTENANCE_RECORDS, JSON.stringify(maintenanceRecords)); }, [maintenanceRecords]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_UNIFORM_DISTRIBUTIONS, JSON.stringify(uniformDistributions)); }, [uniformDistributions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_UNIFORM_CUSTODY, JSON.stringify(uniformCustody)); }, [uniformCustody]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_LOSS_RECORDS, JSON.stringify(lossRecords)); }, [lossRecords]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects)); }, [projects]);

  // Apply Zoom Level
  useEffect(() => {
    const zoom = settings.ui?.zoomLevel || 1.0;
    document.documentElement.style.fontSize = `${zoom * 16}px`;
  }, [settings.ui?.zoomLevel]);

  // Apply Theme
  useEffect(() => {
    const theme = settings.ui?.theme || 'default';
    document.body.classList.remove('theme-default', 'theme-ocean', 'theme-forest', 'theme-sunset');
    if (theme !== 'default') {
      document.body.classList.add(`theme-${theme}`);
    }
  }, [settings.ui?.theme]);

  // Handle Pinch to Zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        setSettings(prev => {
          const currentZoom = prev.ui?.zoomLevel || 1.0;
          const zoomDelta = e.deltaY < 0 ? 0.05 : -0.05;
          let newZoom = currentZoom + zoomDelta;
          newZoom = Math.max(0.5, Math.min(2.0, newZoom));
          return { ...prev, ui: { ...prev.ui, zoomLevel: Number(newZoom.toFixed(2)) } };
        });
      }
    };

    let initialDistance: number | null = null;
    let initialZoom: number = 1.0;

    const getDistance = (touches: TouchList) => {
      if (touches.length < 2) return 0;
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        initialDistance = getDistance(e.touches);
        setSettings(prev => {
          initialZoom = prev.ui?.zoomLevel || 1.0;
          return prev;
        });
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && initialDistance !== null) {
        e.preventDefault(); // Prevent default browser pinch zoom
        const currentDistance = getDistance(e.touches);
        const scale = currentDistance / initialDistance;
        
        setSettings(prev => {
          let newZoom = initialZoom * scale;
          newZoom = Math.max(0.5, Math.min(2.0, newZoom));
          return { ...prev, ui: { ...prev.ui, zoomLevel: Number(newZoom.toFixed(2)) } };
        });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        initialDistance = null;
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const navigateTo = (view: ViewState) => { 
    setIsSidebarOpen(false);
    setTimeout(() => setCurrentView(view), 250);
  };

  const notifications: AppNotification[] = React.useMemo(() => {
    const notifs: AppNotification[] = [];
    
    // 1. Pending Transfers (Insurance/Subscription)
    const pendingTransfers = transactions.filter(t => 
      (t.type === TransactionType.Insurance || t.type === TransactionType.Subscription) && 
      t.status === 'pending'
    );
    if (pendingTransfers.length > 0) {
      notifs.push({
        id: 'pending-transfers',
        title: 'مبالغ معلقة للتحويل',
        message: `يوجد ${pendingTransfers.length} عملية (تأمينات/اشتراكات) تنتظر التحويل إلى قسم المالية.`,
        type: 'warning',
        date: new Date().toISOString().split('T')[0],
        actionLabel: 'الذهاب للتأمينات',
        actionView: ViewState.Insurance
      });
    }

    // 2. Unpaid Insurance
    const unpaidInsurance = members.filter(m => !m.isInsurancePaid);
    if (unpaidInsurance.length > 0) {
      notifs.push({
        id: 'unpaid-insurance',
        title: 'تأمينات غير مدفوعة',
        message: `يوجد ${unpaidInsurance.length} عضو لم يقوموا بتسديد حقوق التأمين السنوي.`,
        type: 'alert',
        date: new Date().toISOString().split('T')[0],
        actionLabel: 'عرض القائمة',
        actionView: ViewState.Insurance
      });
    }

    // 3. Low Treasury Balance
    const treasuryIn = transactions.filter(t => t.type === TransactionType.TreasuryIncome).reduce((acc, curr) => acc + curr.amount, 0);
    const treasuryOut = transactions.filter(t => t.type === TransactionType.TreasuryExpense).reduce((acc, curr) => acc + curr.amount, 0);
    const treasuryBalance = treasuryIn - treasuryOut;
    if (treasuryBalance < 5000 && treasuryBalance > 0) {
      notifs.push({
        id: 'low-treasury',
        title: 'رصيد الخزينة منخفض',
        message: `رصيد الخزينة النقدية الحالي (${treasuryBalance} د.ج) منخفض جداً.`,
        type: 'info',
        date: new Date().toISOString().split('T')[0],
        actionLabel: 'قسم المالية',
        actionView: ViewState.Finance
      });
    }

    // 4. Upcoming Camps/Activities
    const upcomingActivities = activities.filter(a => new Date(a.startDate) >= new Date() && a.status === ActivityStatus.UPCOMING);
    if (upcomingActivities.length > 0) {
      notifs.push({
        id: 'upcoming-activities',
        title: 'أنشطة مبرمجة قريباً',
        message: `يوجد ${upcomingActivities.length} نشاط مبرمج في الأيام القادمة.`,
        type: 'info',
        date: new Date().toISOString().split('T')[0],
        actionLabel: 'عرض الأنشطة',
        actionView: ViewState.Activities
      });
    }

    return notifs;
  }, [transactions, members, activities]);

  const handleQuickSave = (m: Member) => {
    setMembers(prev => [...prev, m]);
    let newReceiptId: string | null = null;
    
    if (m.isInsurancePaid) {
      const id = `TRN-${Date.now()}-INS`;
      newReceiptId = id;
      setTransactions(prev => [...prev, { 
        id, 
        memberId: m.id, 
        memberName: m.fullName, 
        type: TransactionType.Insurance, 
        amount: m.insuranceAmount || settings.financial.defaultInsuranceAmount, 
        date: new Date().toISOString().split('T')[0], 
        destination: 'قيد الانتظار', 
        reference: `REC-${Math.floor(Math.random() * 10000)}`, 
        status: 'pending' 
      }]);
    }
    
    if (m.isSubscriptionPaid) {
      const id = `TRN-${Date.now()}-SUB`;
      newReceiptId = id;
      setTransactions(prev => [...prev, { 
        id, 
        memberId: m.id, 
        memberName: m.fullName, 
        type: TransactionType.Subscription, 
        amount: m.subscriptionAmount || settings.financial.defaultSubscriptionAmount, 
        date: new Date().toISOString().split('T')[0], 
        destination: 'قيد الانتظار', 
        reference: `REC-${Math.floor(Math.random() * 10000)}`, 
        status: 'pending' 
      }]);
    }

    if (newReceiptId) {
      setReceiptToPrint(newReceiptId);
      navigateTo(ViewState.Insurance);
      toast.success('تم التسجيل السريع بنجاح. جاري التحويل لطباعة الوصل...');
    } else {
      toast.success('تم التسجيل السريع بنجاح');
      navigateTo(ViewState.List);
    }
  };

  const renderContent = () => {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col min-h-full"
        >
          {(() => {
            switch (currentView) {
              case ViewState.Dashboard: return <StatsView members={members} equipment={equipment} uniforms={uniforms} onNavigate={setCurrentView} />;
              case ViewState.QuickAdd: return (
                <div className="flex-1 flex items-center justify-center relative overflow-hidden py-12">
                  {/* Background Effects */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-xl z-0" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/10 rounded-full blur-[120px] animate-pulse" />
                  <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[100px] animate-bounce-slow" />
                  
                  <div className="relative z-10 w-full max-w-4xl mx-auto p-4">
                    <QuickMemberRegistrationModal 
                      isOpen={true} 
                      onClose={() => navigateTo(ViewState.Dashboard)} 
                      onSave={handleQuickSave}
                      generatedId={`SIA-${String(members.length+1).padStart(4,'0')}B`}
                      settings={settings}
                    />
                    
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center mt-12 space-y-6"
                    >
                      <div className="inline-flex items-center gap-3 px-8 py-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl shadow-violet-500/10">
                        <Sparkles className="text-violet-400 animate-spin-slow" size={24} />
                        <span className="text-sm font-black text-white uppercase tracking-[0.4em]">بوابة التسجيل السريع</span>
                      </div>
                      <h2 className="text-5xl font-black text-white tracking-tighter leading-tight">
                        مرحباً بك في <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-500 to-violet-400 bg-[length:200%_auto] animate-gradient-x">نظام التسجيل الذكي</span>
                      </h2>
                      <p className="text-zinc-400 max-w-lg mx-auto text-lg leading-relaxed font-medium">
                        أكمل الخطوات البسيطة لتسجيل العضو الجديد في ثوانٍ معدودة مع تفعيل كافة الحقوق المالية تلقائياً وبدقة عالية.
                      </p>
                    </motion.div>
                  </div>
                </div>
              );
              case ViewState.List: return (
                <MemberList 
                  members={members} 
                  onEdit={(m) => { setSelectedMember(m); navigateTo(ViewState.Edit); }} 
                  onDelete={(id) => setMembers(members.filter(m => m.id !== id))} 
                  onView={(m) => { setSelectedMember(m); navigateTo(ViewState.Detail); }} 
                  onAdd={() => navigateTo(ViewState.Add)}
                  generatedId={`SIA-${String(members.length+1).padStart(4,'0')}B`}
                  settings={settings}
                  onQuickSave={handleQuickSave}
                />
              );
              case ViewState.Units: return <UnitView members={members} />;
              case ViewState.Discipline: return (
                <DisciplineManagement 
                  members={members} 
                  sessions={sessions} 
                  sanctions={sanctions} 
                  settings={settings.discipline}
                  isAdmin={true}
                  onAddSession={(s) => setSessions([...sessions, s])}
                  onUpdateSession={(s) => setSessions(sessions.map(x => x.id === s.id ? s : x))}
                  onAddSanction={(s) => setSanctions([...sanctions, s])}
                  onDeleteSanction={(id) => setSanctions(sanctions.filter(x => x.id !== id))}
                  onUpdateSettings={(disc) => setSettings({...settings, discipline: disc})}
                />
              );
              case ViewState.Insurance: return (
                <FinanceView 
                    transactions={transactions} 
                    members={members} 
                    settings={settings} 
                    onUpdateSettings={(s) => setSettings(s)}
                    onAddTransaction={(t) => setTransactions(prev => [...prev, t])}
                    onUpdateTransaction={(t) => setTransactions(prev => prev.map(x => x.id === t.id ? t : x))}
                    onUpdateMember={(m) => setMembers(prev => prev.map(x => x.id === m.id ? m : x))}
                    initialReceiptId={receiptToPrint}
                    onClearReceipt={() => setReceiptToPrint(null)}
                />
              );
              case ViewState.Finance: return <FinanceManagement transactions={transactions} settings={settings} onAddTransaction={(t) => setTransactions(prev => [...prev, t])} />;
              case ViewState.Activities: return (
                <ActivitiesView 
                  activities={activities} 
                  setActivities={setActivities} 
                  members={members} 
                  transactions={transactions} 
                  setTransactions={setTransactions}
                  equipment={equipment}
                  uniforms={uniforms}
                  borrowRecords={borrowRecords}
                  setBorrowRecords={setBorrowRecords}
                  uniformCustody={uniformCustody}
                  setUniformCustody={setUniformCustody}
                />
              );
              case ViewState.Camps: return (
                <CampsView 
                  camps={camps} 
                  setCamps={setCamps} 
                  members={members} 
                  transactions={transactions} 
                  setTransactions={setTransactions}
                  equipment={equipment}
                  uniforms={uniforms}
                  borrowRecords={borrowRecords}
                  setBorrowRecords={setBorrowRecords}
                  uniformCustody={uniformCustody}
                  setUniformCustody={setUniformCustody}
                />
              );
              case ViewState.Badges: return (
                <BadgesView 
                  members={members} 
                  badges={badges} 
                  badgeAwards={badgeAwards} 
                  pointTransactions={pointTransactions}
                  onAddBadge={() => { setEditingBadge(undefined); setShowBadgeForm(true); }}
                  onAwardBadge={() => setShowAwardModal(true)}
                  onAddPoints={() => setShowPointsModal(true)}
                  onEditBadge={(b) => { setEditingBadge(b); setShowBadgeForm(true); }}
                />
              );
              case ViewState.Projects: return (
                <ProjectsManagement 
                  projects={projects}
                  setProjects={setProjects}
                  members={members}
                  equipment={equipment}
                  financialTransactions={transactions}
                  onAddTransaction={(t) => setTransactions(prev => [...prev, t])}
                />
              );
              case ViewState.Strategy: return (
                <StrategyManagement />
              );
              case ViewState.Equipment: return (
                <EquipmentManagement 
                  members={members} 
                  activities={activities} 
                  camps={camps} 
                  transactions={transactions} 
                  onAddTransaction={(t) => setTransactions(prev => [...prev, t])}
                  equipment={equipment}
                  setEquipment={setEquipment}
                  uniforms={uniforms}
                  setUniforms={setUniforms}
                  borrowRecords={borrowRecords}
                  setBorrowRecords={setBorrowRecords}
                  maintenanceRecords={maintenanceRecords}
                  setMaintenanceRecords={setMaintenanceRecords}
                  uniformDistributions={uniformDistributions}
                  setUniformDistributions={setUniformDistributions}
                  uniformCustody={uniformCustody}
                  setUniformCustody={setUniformCustody}
                  lossRecords={lossRecords}
                  setLossRecords={setLossRecords}
                />
              );
              case ViewState.AdminManagement: return <AdminManagementView members={members} activities={activities} camps={camps} transactions={transactions} settings={settings} />;
              case ViewState.Add: return <MemberForm onSave={(m) => { 
                setMembers([...members, m]); 
                let newReceiptId: string | null = null;
                if (m.isInsurancePaid) {
                  const id = `TRN-${Date.now()}-INS`;
                  newReceiptId = id;
                  setTransactions(prev => [...prev, { id, memberId: m.id, memberName: m.fullName, type: TransactionType.Insurance, amount: m.insuranceAmount || settings.financial.defaultInsuranceAmount, date: new Date().toISOString().split('T')[0], destination: 'قيد الانتظار', reference: `REC-${Math.floor(Math.random() * 10000)}`, status: 'pending' }]);
                }
                if (m.isSubscriptionPaid) {
                  const id = `TRN-${Date.now()}-SUB`;
                  newReceiptId = id;
                  setTransactions(prev => [...prev, { id, memberId: m.id, memberName: m.fullName, type: TransactionType.Subscription, amount: m.subscriptionAmount || settings.financial.defaultSubscriptionAmount, date: new Date().toISOString().split('T')[0], destination: 'قيد الانتظار', reference: `REC-${Math.floor(Math.random() * 10000)}`, status: 'pending' }]);
                }
                if (newReceiptId) {
                  setReceiptToPrint(newReceiptId);
                  navigateTo(ViewState.Insurance);
                  toast.success('تم تسجيل الدفع بنجاح. جاري التحويل لطباعة الوصل...');
                } else {
                  navigateTo(ViewState.List); 
                }
              }} onCancel={() => navigateTo(ViewState.List)} generatedId={`SIA-${String(members.length+1).padStart(4,'0')}B`} settings={settings} />;
              case ViewState.Edit: return <MemberForm initialData={selectedMember!} onSave={(m) => { 
                const oldMember = members.find(x => x.id === m.id);
                setMembers(members.map(x => x.id === m.id ? m : x)); 
                let newReceiptId: string | null = null;
                if (m.isInsurancePaid && (!oldMember || !oldMember.isInsurancePaid)) {
                  const id = `TRN-${Date.now()}-INS`;
                  newReceiptId = id;
                  setTransactions(prev => [...prev, { id, memberId: m.id, memberName: m.fullName, type: TransactionType.Insurance, amount: m.insuranceAmount || settings.financial.defaultInsuranceAmount, date: new Date().toISOString().split('T')[0], destination: 'قيد الانتظار', reference: `REC-${Math.floor(Math.random() * 10000)}`, status: 'pending' }]);
                }
                if (m.isSubscriptionPaid && (!oldMember || !oldMember.isSubscriptionPaid)) {
                  const id = `TRN-${Date.now()}-SUB`;
                  newReceiptId = id;
                  setTransactions(prev => [...prev, { id, memberId: m.id, memberName: m.fullName, type: TransactionType.Subscription, amount: m.subscriptionAmount || settings.financial.defaultSubscriptionAmount, date: new Date().toISOString().split('T')[0], destination: 'قيد الانتظار', reference: `REC-${Math.floor(Math.random() * 10000)}`, status: 'pending' }]);
                }
                if (newReceiptId) {
                  setReceiptToPrint(newReceiptId);
                  navigateTo(ViewState.Insurance);
                  toast.success('تم تسجيل الدفع بنجاح. جاري التحويل لطباعة الوصل...');
                } else {
                  navigateTo(ViewState.List); 
                }
              }} onCancel={() => navigateTo(ViewState.List)} generatedId={selectedMember!.membershipId} settings={settings} />;
              case ViewState.Detail: return <>{selectedMember && <MemberDetailModal member={selectedMember} onClose={() => navigateTo(ViewState.List)} attendance={[]} violations={sanctions} awards={[]} disciplineSettings={settings.discipline} />}</>;
              case ViewState.Settings: return <SettingsView settings={settings} onSave={setSettings} />;
              default: return <StatsView members={members} onNavigate={setCurrentView} />;
            }
          })()}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {!isAuthenticated ? (
        <motion.div 
          key="welcome" 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }} 
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute inset-0 z-50 bg-zinc-950"
        >
          <WelcomeView onLogin={() => {
            localStorage.setItem('scouts-pro-auth', 'true');
            setIsAuthenticated(true);
            setCurrentView(ViewState.Dashboard); // Ensure it starts at Dashboard
            setIsSidebarOpen(false); // Ensure sidebar is closed on login
          }} />
        </motion.div>
      ) : (
        <motion.div 
          key="main-app"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="flex h-screen w-full overflow-hidden text-zinc-100 font-sans relative bg-zinc-950" 
          dir="rtl"
        >
          {/* Subtle Grid Background */}
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] opacity-30"></div>
          </div>

      <Toaster position="top-center" toastOptions={{
        style: {
          background: '#18181b',
          color: '#fff',
          border: '1px solid rgba(139, 92, 246, 0.2)'
        }
      }} />
      
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && window.innerWidth < 1024 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed left-0 right-0 bottom-0 top-16 bg-black/60 backdrop-blur-md z-30" 
            onClick={() => setIsSidebarOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:relative inset-y-0 right-0 z-40 w-96 glass-panel border-l border-white/5 flex flex-col transition-all duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0'}`}>
        <div className="h-32 flex flex-col items-center justify-center px-10 relative overflow-hidden shrink-0">
            <div className="absolute inset-0 bg-gradient-to-b from-violet-500/15 via-transparent to-transparent"></div>
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-10 flex flex-col items-center"
            >
              <div className="flex items-center gap-4 mb-3">
                <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-3 rounded-2xl shadow-2xl shadow-violet-500/40 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                  <Sparkles className="text-white" size={24} />
                </div>
                <h1 className="text-3xl font-black text-white tracking-tighter">Scouts Pro</h1>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-black bg-white/5 px-3 py-1 rounded-full border border-white/10 text-zinc-400 uppercase tracking-[0.3em]">Version 6.0</span>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
              </div>
            </motion.div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2.5 overflow-y-auto scrollbar-hide">
            <div className="px-4 mb-4">
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">القائمة الرئيسية</p>
            </div>
            <SidebarItem icon={LayoutDashboard} label="لوحة القيادة" active={currentView === ViewState.Dashboard} onClick={() => navigateTo(ViewState.Dashboard)} />
            <SidebarItem icon={Users} label="إدارة الأعضاء" active={[ViewState.List, ViewState.Add, ViewState.Edit, ViewState.Detail].includes(currentView)} onClick={() => navigateTo(ViewState.List)} />
            <SidebarItem icon={Briefcase} label="إدارة الفوج" active={currentView === ViewState.AdminManagement} onClick={() => navigateTo(ViewState.AdminManagement)} />
            <SidebarItem icon={Tent} label="الوحدات الكشفية" active={currentView === ViewState.Units} onClick={() => navigateTo(ViewState.Units)} />
            <SidebarItem icon={ShieldAlert} label="الإنضباط" active={currentView === ViewState.Discipline} onClick={() => navigateTo(ViewState.Discipline)} />
            <SidebarItem icon={CalendarDays} label="الأنشطة" active={currentView === ViewState.Activities} onClick={() => navigateTo(ViewState.Activities)} />
            <SidebarItem icon={Map} label="المخيمات" active={currentView === ViewState.Camps} onClick={() => navigateTo(ViewState.Camps)} />
            <SidebarItem icon={Award} label="الشارات و الترتيب" active={currentView === ViewState.Badges} onClick={() => navigateTo(ViewState.Badges)} />
            <SidebarItem icon={Target} label="الإستراتيجية" active={currentView === ViewState.Strategy} onClick={() => navigateTo(ViewState.Strategy)} />
            <SidebarItem icon={FolderKanban} label="إدارة المشاريع" active={currentView === ViewState.Projects} onClick={() => navigateTo(ViewState.Projects)} />
            <SidebarItem icon={Package} label="العتاد واللباس" active={currentView === ViewState.Equipment} onClick={() => navigateTo(ViewState.Equipment)} />
            <SidebarItem icon={ShieldCheck} label="التأمينات" active={currentView === ViewState.Insurance} onClick={() => navigateTo(ViewState.Insurance)} />
            <SidebarItem icon={Landmark} label="المالية" active={currentView === ViewState.Finance} onClick={() => navigateTo(ViewState.Finance)} />
            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-8 mx-4"></div>
            <SidebarItem icon={SettingsIcon} label="الإعدادات" active={currentView === ViewState.Settings} onClick={() => navigateTo(ViewState.Settings)} />
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/40 backdrop-blur-xl flex flex-col gap-4">
            <div className="text-center space-y-1">
              <p className="text-[10px] text-zinc-400 font-medium">تطوير و حقوق الملكية</p>
              <p className="text-xs text-emerald-400 font-bold">القائد بلقاسم حمزة</p>
              <p className="text-[9px] text-zinc-500 font-mono">Belgacem Hamza • Ichraq Ain Turk</p>
            </div>
            <button 
              onClick={() => {
                localStorage.removeItem('scouts-pro-auth');
                setIsAuthenticated(false);
              }}
              className="w-full flex items-center justify-center gap-4 px-6 py-3 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all font-black text-xs uppercase tracking-[0.2em] border border-white/5 hover:border-rose-500/20 group"
            >
              <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span>تسجيل الخروج</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 glass-panel shrink-0 z-20">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-zinc-400 hover:text-white transition-colors bg-white/5 rounded-xl">
                <Menu size={20} />
              </button>
              <div className="hidden sm:flex items-center gap-2 text-zinc-400 text-sm font-medium">
                <span>الرئيسية</span>
                <span className="text-zinc-600">/</span>
                <span className="text-white font-bold">
                  {currentView === ViewState.Dashboard ? 'لوحة القيادة' : 
                   currentView === ViewState.List ? 'إدارة الأعضاء' : 
                   currentView === ViewState.Units ? 'الوحدات الكشفية' : 
                   currentView === ViewState.Discipline ? 'الإنضباط' : 
                   currentView === ViewState.Activities ? 'الأنشطة' : 
                   currentView === ViewState.Camps ? 'المخيمات' : 
                   currentView === ViewState.Badges ? 'الشارات والترتيب' : 
                   currentView === ViewState.Strategy ? 'الإستراتيجية' : 
                   currentView === ViewState.Projects ? 'المشاريع' : 
                   currentView === ViewState.Equipment ? 'العتاد واللباس' : 
                   currentView === ViewState.Insurance ? 'التأمينات' : 
                   currentView === ViewState.Finance ? 'المالية' : 
                   currentView === ViewState.AdminManagement ? 'إدارة الفوج' : 
                   currentView === ViewState.Settings ? 'الإعدادات' : 'عرض'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <NotificationBell notifications={notifications} onNavigate={navigateTo} />
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs font-black text-white">{settings.groupInfo.name}</span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{settings.groupInfo.currentScoutYear}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 p-0.5 shadow-lg shadow-violet-500/20">
                <div className="w-full h-full rounded-[10px] bg-zinc-900 flex items-center justify-center overflow-hidden">
                  <img src="https://picsum.photos/seed/scout/100" alt="Avatar" className="w-full h-full object-cover opacity-80" />
                </div>
              </div>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-6 2xl:p-8 relative scrollbar-thin">
            <div className="w-full max-w-[2560px] mx-auto min-h-full flex flex-col transition-all duration-500">{renderContent()}</div>
        </div>
      </main>
      {/* Modals */}
      {showBadgeForm && (
        <BadgeForm
          badge={editingBadge}
          onSave={(badge) => {
            if ('id' in badge) {
              setBadges(badges.map(b => b.id === badge.id ? badge as Badge : b));
              toast.success('تم تحديث الشارة بنجاح');
            } else {
              setBadges([...badges, { ...badge, id: Date.now().toString() } as Badge]);
              toast.success('تمت إضافة الشارة بنجاح');
            }
            setShowBadgeForm(false);
          }}
          onCancel={() => setShowBadgeForm(false)}
        />
      )}

      {showAwardModal && (
        <AwardBadgeModal
          members={members}
          badges={badges}
          onAward={(award) => {
            setBadgeAwards([...badgeAwards, { ...award, id: Date.now().toString() }]);
            // Also add points for the badge
            const badge = badges.find(b => b.id === award.badgeId);
            if (badge && badge.points > 0) {
              setPointTransactions([...pointTransactions, {
                id: Date.now().toString(),
                memberId: award.memberId,
                amount: badge.points,
                reason: `الحصول على شارة: ${badge.name}`,
                date: new Date().toISOString(),
                type: 'earned',
                source: 'badge',
                sourceId: badge.id
              }]);
            }
            toast.success('تم منح الشارة بنجاح');
            setShowAwardModal(false);
          }}
          onCancel={() => setShowAwardModal(false)}
        />
      )}

      {showPointsModal && (
        <ManualPointsModal
          members={members}
          onSave={(transaction) => {
            setPointTransactions([...pointTransactions, { ...transaction, id: Date.now().toString() }]);
            toast.success(transaction.type === 'earned' ? 'تمت إضافة النقاط بنجاح' : 'تم خصم النقاط بنجاح');
            setShowPointsModal(false);
          }}
          onCancel={() => setShowPointsModal(false)}
        />
      )}

        </motion.div>
      )}
    </AnimatePresence>
  );
};

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <motion.button 
    whileHover={{ x: -6, backgroundColor: active ? undefined : 'rgba(255, 255, 255, 0.08)' }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick} 
    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 relative group overflow-hidden ${active ? 'bg-gradient-to-r from-violet-600 to-violet-800 text-white shadow-[0_8px_25px_-5px_rgba(124,58,237,0.5)]' : 'text-zinc-400 hover:text-white'}`}
  >
      {active && <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>}
      <Icon size={22} className={active ? 'scale-110' : 'group-hover:scale-110 transition-transform group-hover:text-violet-400 shrink-0'} />
      <span className="font-bold text-[15px] tracking-wide whitespace-nowrap">{label}</span>
      {active && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1.5 bg-white rounded-r-full shadow-[0_0_15px_rgba(255,255,255,0.8)]"
        />
      )}
  </motion.button>
);

export default App;
