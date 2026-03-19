

import React, { useState, useRef } from 'react';
import { AppSettings, FinancialSettings, GroupInfo } from '../types';
import { 
  Save, Building2, Wallet, Bell, CheckCircle, 
  Settings as SettingsIcon, Database, Download, Upload, 
  Trash2, RefreshCcw, Shield, Info, Image as ImageIcon,
  AlertTriangle, FileJson, ZoomIn, ZoomOut, Monitor, Palette
} from 'lucide-react';
import { WILAYAS } from '../constants';
import { CustomSelect } from './CustomSelect';
import { SecuritySettingsView } from './SecuritySettingsView';

interface SettingsViewProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

const TABS = [
  { id: 'group', label: 'البطاقة الفنية للفوج', icon: Building2 },
  { id: 'finance', label: 'المالية والتأمين', icon: Wallet },
  { id: 'security', label: 'الأمان والمستخدمين', icon: Shield },
  { id: 'notifications', label: 'الإشعارات والنظام', icon: Bell },
  { id: 'ui', label: 'المظهر والعرض', icon: Monitor },
  { id: 'data', label: 'إدارة البيانات', icon: Database },
  { id: 'about', label: 'حول النظام', icon: Info },
];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSave }) => {
  const [activeTab, setActiveTab] = useState('group');
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGroupChange = (field: keyof GroupInfo, value: any) => {
    setFormData(prev => ({
      ...prev,
      groupInfo: { ...prev.groupInfo, [field]: value }
    }));
    setIsSaved(false);
  };

  const handleFinanceChange = (field: keyof FinancialSettings, value: any) => {
    setFormData(prev => ({
      ...prev,
      financial: { ...prev.financial, [field]: value }
    }));
    setIsSaved(false);
  };

  const handleNotificationToggle = (key: keyof typeof settings.notifications) => {
      setFormData(prev => ({
          ...prev,
          notifications: { ...prev.notifications, [key]: !prev.notifications[key] }
      }));
      setIsSaved(false);
  };

  const handleUiChange = (zoomLevel: number) => {
      setFormData(prev => ({
          ...prev,
          ui: { 
              theme: prev.ui?.theme || 'default',
              zoomLevel 
          }
      }));
      setIsSaved(false);
  };

  const handleThemeChange = (theme: 'default' | 'ocean' | 'forest' | 'sunset') => {
      setFormData(prev => ({
          ...prev,
          ui: { 
              zoomLevel: prev.ui?.zoomLevel || 0.6,
              theme 
          }
      }));
      setIsSaved(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            handleGroupChange('logoUrl', reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Data Management Functions
  const handleExport = () => {
    const data = {
        members: JSON.parse(localStorage.getItem('scouts-pro-data-v6.0') || '[]'),
        sessions: JSON.parse(localStorage.getItem('scouts-pro-sessions-v6.0') || '[]'),
        sanctions: JSON.parse(localStorage.getItem('scouts-pro-sanctions-v6.0') || '[]'),
        settings: JSON.parse(localStorage.getItem('scouts-pro-settings-v6.0') || '{}'),
        transactions: JSON.parse(localStorage.getItem('scouts-pro-transactions-v6.0') || '[]'),
        version: '6.0',
        exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scouts-pro-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target?.result as string);
            if(window.confirm('سيتم استبدال جميع البيانات الحالية بالبيانات المستوردة. هل أنت متأكد؟')) {
                localStorage.setItem('scouts-pro-data-v6.0', JSON.stringify(data.members || []));
                localStorage.setItem('scouts-pro-sessions-v6.0', JSON.stringify(data.sessions || []));
                localStorage.setItem('scouts-pro-sanctions-v6.0', JSON.stringify(data.sanctions || []));
                localStorage.setItem('scouts-pro-settings-v6.0', JSON.stringify(data.settings || {}));
                localStorage.setItem('scouts-pro-transactions-v6.0', JSON.stringify(data.transactions || []));
                window.location.reload();
            }
        } catch (err) {
            alert('فشل استيراد الملف. تأكد من صحة الملف.');
        }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReset = () => {
    if(window.confirm('تحذير خطير: هل أنت متأكد تماماً من حذف جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء وسيتم فقدان كافة البيانات.')) {
        localStorage.clear();
        window.location.reload();
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 animate-fade-in pb-10">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="text-right">
                <h1 className="text-3xl font-black text-white flex items-center gap-3 whitespace-nowrap">
                    <SettingsIcon className="text-violet-500 animate-spin-slow" />
                    الإعدادات العامة
                </h1>
                <p className="text-zinc-400 mt-2 font-medium whitespace-nowrap">إدارة البطاقة الفنية، السياسة المالية، والبيانات</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 self-start sm:self-auto">
                {isSaved && (
                    <div className="bg-violet-500/10 text-violet-400 px-4 py-2 rounded-xl flex items-center gap-2 animate-fade-in-up">
                        <CheckCircle size={18} /> تم الحفظ بنجاح
                    </div>
                )}
            </div>
       </div>

       <div className="glass-panel rounded-3xl flex flex-col md:flex-row overflow-hidden shadow-2xl min-h-[600px] w-full">
        <div className="w-full md:w-72 bg-zinc-900/50 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto scrollbar-hide shrink-0">
            {TABS.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-3 px-4 py-3 md:py-4 rounded-xl transition-all text-right font-bold whitespace-nowrap ${
                            isActive 
                            ? 'bg-gradient-to-r from-violet-600/20 to-violet-900/10 text-violet-400 shadow-lg' 
                            : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                        <Icon size={20} className={isActive ? 'text-violet-400' : ''} />
                        {tab.label}
                    </button>
                )
            })}
        </div>

        <div className="flex-1 bg-black/20 p-6 sm:p-8 overflow-y-auto scrollbar-thin">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8">
                    
                    {activeTab === 'group' && (
                        <div className="space-y-6 animate-fade-in">
                            <SectionHeader title="البطاقة الفنية للفوج" description="البيانات الرسمية والهوية البصرية" />
                            
                            {/* Logo Upload */}
                            <div className="flex items-center gap-6 bg-zinc-900/40 p-6 rounded-2xl">
                                <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-dashed border-zinc-600 flex items-center justify-center overflow-hidden relative group cursor-pointer">
                                    {formData.groupInfo.logoUrl ? (
                                        <img src={formData.groupInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon className="text-zinc-500" size={32} />
                                    )}
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Upload className="text-white" size={20} />
                                    </div>
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleLogoUpload} />
                                </div>
                                <div>
                                    <h4 className="text-white font-bold mb-1">شعار الفوج</h4>
                                    <p className="text-xs text-zinc-400 mb-3">يفضل استخدام صورة مربعة بخلفية شفافة (PNG)</p>
                                    <label className="bg-white/5 hover:bg-white/10 text-zinc-300 text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors">
                                        تغيير الشعار
                                        <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputGroup label="اسم الفوج الكامل" required>
                                    <input type="text" value={formData.groupInfo.name} onChange={e => handleGroupChange('name', e.target.value)} className="glass-input w-full p-3 rounded-xl" />
                                </InputGroup>
                                <InputGroup label="الاسم المختصر" required>
                                    <input type="text" value={formData.groupInfo.shortName} onChange={e => handleGroupChange('shortName', e.target.value)} className="glass-input w-full p-3 rounded-xl" />
                                </InputGroup>
                                <InputGroup label="رقم الاعتماد" required>
                                    <input type="text" value={formData.groupInfo.authNumber} onChange={e => handleGroupChange('authNumber', e.target.value)} className="glass-input w-full p-3 rounded-xl" />
                                </InputGroup>
                                <InputGroup label="تاريخ التأسيس" required>
                                    <input type="date" value={formData.groupInfo.foundedDate} onChange={e => handleGroupChange('foundedDate', e.target.value)} className="glass-input w-full p-3 rounded-xl" />
                                </InputGroup>
                                <InputGroup label="الولاية (المحافظة)" required>
                                     <CustomSelect value={formData.groupInfo.governorate} options={WILAYAS} onChange={(v) => handleGroupChange('governorate', v)} />
                                </InputGroup>
                                <InputGroup label="السنة الكشفية الحالية" required>
                                    <input type="text" value={formData.groupInfo.currentScoutYear} onChange={e => handleGroupChange('currentScoutYear', e.target.value)} className="glass-input w-full p-3 rounded-xl font-bold text-violet-400 text-center" />
                                </InputGroup>
                            </div>
                        </div>
                    )}

                    {activeTab === 'finance' && (
                        <div className="space-y-6 animate-fade-in">
                             <SectionHeader title="السياسة المالية" description="إعدادات العملة والرسوم الافتراضية" />
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputGroup label="العملة المستخدمة">
                                    <select 
                                        value={formData.financial.currency} 
                                        onChange={e => handleFinanceChange('currency', e.target.value)} 
                                        className="glass-input w-full p-3 rounded-xl bg-zinc-900 text-white"
                                    >
                                        <option value="DA">دينار جزائري (DA)</option>
                                        <option value="USD">دولار أمريكي ($)</option>
                                        <option value="EUR">يورو (€)</option>
                                    </select>
                                </InputGroup>
                                <div className="hidden md:block"></div>
                                <InputGroup label="مبلغ الاشتراك السنوي الافتراضي">
                                    <div className="relative">
                                        <input type="number" value={formData.financial.defaultSubscriptionAmount || ''} onChange={e => handleFinanceChange('defaultSubscriptionAmount', parseInt(e.target.value) || 0)} className="glass-input w-full p-3 rounded-xl pl-12" />
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-bold">{formData.financial.currency}</span>
                                    </div>
                                </InputGroup>
                                <InputGroup label="مبلغ التأمين السنوي الافتراضي">
                                    <div className="relative">
                                        <input type="number" value={formData.financial.defaultInsuranceAmount || ''} onChange={e => handleFinanceChange('defaultInsuranceAmount', parseInt(e.target.value) || 0)} className="glass-input w-full p-3 rounded-xl pl-12" />
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-bold">{formData.financial.currency}</span>
                                    </div>
                                </InputGroup>
                             </div>

                             <div className="h-px bg-white/10 my-6"></div>

                             <div className="bg-zinc-900/40 p-6 rounded-2xl">
                                 <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                                     <Building2 size={18} className="text-fuchsia-400"/> وجهة تحويل التأمينات
                                 </h4>
                                 <div className="flex gap-4">
                                     {['المحافظة', 'القيادة العامة'].map(dest => (
                                         <label key={dest} className={`flex-1 cursor-pointer rounded-xl p-4 flex items-center gap-3 transition-all ${formData.financial.insuranceDestination === dest ? 'bg-fuchsia-500/20 text-fuchsia-400' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}>
                                             <input 
                                                type="radio" 
                                                name="insuranceDest" 
                                                checked={formData.financial.insuranceDestination === dest} 
                                                onChange={() => handleFinanceChange('insuranceDestination', dest)}
                                                className="hidden"
                                             />
                                             <span className="font-bold text-sm">{dest === 'المحافظة' ? 'المحافظة الولائية' : 'القيادة العامة'}</span>
                                         </label>
                                     ))}
                                 </div>
                             </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <SecuritySettingsView 
                            settings={formData.security} 
                            onUpdate={(security) => {
                                setFormData(prev => ({ ...prev, security }));
                                setIsSaved(false);
                            }} 
                        />
                    )}

                    {activeTab === 'notifications' && (
                        <div className="space-y-4 animate-fade-in">
                            <SectionHeader title="تفضيلات الإشعارات" description="التحكم في التنبيهات التي تظهر لك" />
                            <ToggleSwitch 
                                label="إشعارات الاشتراكات" 
                                desc="تنبيه عند تسجيل اشتراك جديد" 
                                checked={formData.notifications.subscription} 
                                onChange={() => handleNotificationToggle('subscription')} 
                            />
                            <ToggleSwitch 
                                label="إشعارات التأمين" 
                                desc="تنبيه عند تحويل مبالغ التأمين" 
                                checked={formData.notifications.insurance} 
                                onChange={() => handleNotificationToggle('insurance')} 
                            />
                        </div>
                    )}

                    {activeTab === 'ui' && (
                        <div className="space-y-8 animate-fade-in">
                            <SectionHeader title="المظهر والعرض" description="تخصيص واجهة المستخدم وحجم العرض" />
                            
                            <div className="bg-zinc-900/40 p-6 rounded-2xl space-y-6">
                                <h4 className="text-white font-bold flex items-center gap-2">
                                    <Palette size={18} className="text-violet-400"/> الهوية البصرية (Theme)
                                </h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { id: 'default', label: 'Galaxy', color: 'bg-violet-600', ring: 'ring-violet-500' },
                                        { id: 'ocean', label: 'Ocean', color: 'bg-sky-600', ring: 'ring-sky-500' },
                                        { id: 'forest', label: 'Forest', color: 'bg-emerald-600', ring: 'ring-emerald-500' },
                                        { id: 'sunset', label: 'Sunset', color: 'bg-orange-600', ring: 'ring-orange-500' }
                                    ].map(theme => (
                                        <button
                                            key={theme.id}
                                            type="button"
                                            onClick={() => handleThemeChange(theme.id as any)}
                                            className={`relative p-4 rounded-xl transition-all overflow-hidden group ${
                                                (formData.ui?.theme || 'default') === theme.id 
                                                ? `ring-2 ${theme.ring} bg-white/5` 
                                                : 'bg-zinc-900/50 hover:bg-zinc-800'
                                            }`}
                                        >
                                            <div className={`w-full h-12 rounded-lg mb-3 ${theme.color} shadow-lg`}></div>
                                            <span className={`font-bold text-sm ${(formData.ui?.theme || 'default') === theme.id ? 'text-white' : 'text-zinc-400'}`}>
                                                {theme.label}
                                            </span>
                                            {(formData.ui?.theme || 'default') === theme.id && (
                                                <div className="absolute top-2 right-2 text-white bg-black/20 rounded-full p-1">
                                                    <CheckCircle size={12} />
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="bg-zinc-900/40 p-6 rounded-2xl space-y-6">
                                <h4 className="text-white font-bold flex items-center gap-2">
                                    <Monitor size={18} className="text-violet-400"/> حجم العرض (الزوم الذكي)
                                </h4>
                                <p className="text-sm text-zinc-400">
                                    يمكنك ضبط حجم العرض ليناسب شاشتك. يمكنك أيضاً التكبير والتصغير باستخدام إصبعين على الشاشة أو لوحة اللمس، أو باستخدام عجلة الفأرة مع زر Ctrl.
                                </p>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-sm font-bold text-zinc-300">
                                        <span>50%</span>
                                        <span className="text-violet-400 text-lg">{Math.round((formData.ui?.zoomLevel || 1.0) * 100)}%</span>
                                        <span>200%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0.5" 
                                        max="2.0" 
                                        step="0.05" 
                                        value={formData.ui?.zoomLevel || 1.0} 
                                        onChange={(e) => handleUiChange(parseFloat(e.target.value) || 1.0)}
                                        className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-violet-500"
                                    />
                                    <div className="flex justify-center gap-4 pt-4">
                                        <button 
                                            type="button" 
                                            onClick={() => handleUiChange(Math.max(0.5, (formData.ui?.zoomLevel || 1.0) - 0.1))}
                                            className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors"
                                        >
                                            <ZoomOut size={20} />
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={() => handleUiChange(1.0)}
                                            className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors"
                                        >
                                            إعادة الضبط
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={() => handleUiChange(Math.min(2.0, (formData.ui?.zoomLevel || 1.0) + 0.1))}
                                            className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors"
                                        >
                                            <ZoomIn size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'data' && (
                        <div className="space-y-8 animate-fade-in">
                            <SectionHeader title="إدارة البيانات" description="النسخ الاحتياطي، الاستعادة، وإعادة الضبط" />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-zinc-900/40 p-6 rounded-2xl flex flex-col items-center text-center hover:bg-zinc-900/60 transition-colors">
                                    <div className="w-16 h-16 rounded-full bg-violet-500/10 flex items-center justify-center mb-4 text-violet-400">
                                        <Download size={32} />
                                    </div>
                                    <h4 className="text-white font-bold text-lg mb-2">تصدير البيانات</h4>
                                    <p className="text-zinc-400 text-sm mb-6">قم بتحميل نسخة احتياطية كاملة من بيانات الفوج بتنسيق JSON.</p>
                                    <button type="button" onClick={handleExport} className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                                        <FileJson size={18} /> تحميل النسخة الاحتياطية
                                    </button>
                                </div>

                                <div className="bg-zinc-900/40 p-6 rounded-2xl flex flex-col items-center text-center hover:bg-zinc-900/60 transition-colors">
                                    <div className="w-16 h-16 rounded-full bg-fuchsia-500/10 flex items-center justify-center mb-4 text-fuchsia-400">
                                        <Upload size={32} />
                                    </div>
                                    <h4 className="text-white font-bold text-lg mb-2">استيراد البيانات</h4>
                                    <p className="text-zinc-400 text-sm mb-6">استعادة البيانات من ملف نسخ احتياطي سابق (سيتم استبدال البيانات الحالية).</p>
                                    <label className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors">
                                        <RefreshCcw size={18} /> اختيار ملف الاستعادة
                                        <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleImport} />
                                    </label>
                                </div>
                            </div>

                            <div className="pt-8 mt-4">
                                <div className="bg-red-500/5 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-red-500/10 rounded-xl text-red-500 shrink-0">
                                            <AlertTriangle size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold text-lg">منطقة الخطر</h4>
                                            <p className="text-zinc-400 text-sm mt-1">حذف جميع البيانات وإعادة تعيين التطبيق إلى حالة المصنع. لا يمكن التراجع عن هذا الإجراء.</p>
                                        </div>
                                    </div>
                                    <button type="button" onClick={handleReset} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all whitespace-nowrap">
                                        <Trash2 size={18} /> حذف كل البيانات
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'about' && (
                        <div className="space-y-6 animate-fade-in text-center py-10">
                            <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl shadow-violet-500/20 mb-6 rotate-3 hover:rotate-0 transition-transform duration-500">
                                <Shield size={48} className="text-white" />
                            </div>
                            <h2 className="text-3xl font-black text-white mb-2">Scouts Pro <span className="text-violet-400">6.0</span></h2>
                            <p className="text-zinc-400 max-w-md mx-auto leading-relaxed">
                                نظام إدارة الأفواج الكشفية المتكامل. تم تصميمه لتسهيل المهام الإدارية والمالية للقادة، مع التركيز على البساطة والكفاءة.
                            </p>
                            
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-lg mx-auto mt-8">
                                <div className="bg-white/5 p-4 rounded-xl">
                                    <span className="block text-2xl font-black text-white mb-1">v6.0</span>
                                    <span className="text-xs text-zinc-500 font-bold uppercase">الإصدار</span>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl">
                                    <span className="block text-2xl font-black text-white mb-1">2024</span>
                                    <span className="text-xs text-zinc-500 font-bold uppercase">حقوق النشر</span>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl col-span-2 md:col-span-1">
                                    <span className="block text-2xl font-black text-violet-400 mb-1">Elite</span>
                                    <span className="text-xs text-zinc-500 font-bold uppercase">الترخيص</span>
                                </div>
                            </div>

                            <div className="mt-12 pt-8">
                                <p className="text-xs text-zinc-600 font-mono">Build ID: SP-2024-05-20-RC1 • React 18 • Tailwind CSS</p>
                            </div>
                        </div>
                    )}

                    {activeTab !== 'data' && activeTab !== 'about' && (
                        <div className="pt-6 flex justify-end sticky bottom-0 bg-zinc-900/80 backdrop-blur-md p-4 -mx-4 -mb-4 rounded-b-3xl">
                            <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition transform hover:-translate-y-1 w-full sm:w-auto min-h-[44px] whitespace-nowrap">
                                <Save size={20} /> حفظ الإعدادات
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    </div>
  );
};

const SectionHeader = ({ title, description }: { title: string, description: string }) => (
    <div className="mb-6 pb-4">
        <h3 className="text-xl font-bold text-white mb-1 whitespace-nowrap">{title}</h3>
        <p className="text-sm text-zinc-400 whitespace-nowrap">{description}</p>
    </div>
);

const InputGroup = ({ label, required, children }: any) => (
    <div className="space-y-2">
        <label className="text-sm font-bold text-zinc-300 flex items-center gap-1 whitespace-nowrap">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

const ToggleSwitch = ({ label, desc, checked, onChange }: any) => (
    <div className="bg-zinc-900/50 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-zinc-900/80 transition" onClick={onChange}>
        <div>
            <span className="block font-bold text-white text-sm whitespace-nowrap">{label}</span>
            <span className="text-[10px] text-zinc-400 whitespace-nowrap">{desc}</span>
        </div>
        <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${checked ? 'bg-violet-500' : 'bg-zinc-700'}`}>
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${checked ? '-translate-x-6' : '-translate-x-0'}`}></div>
        </div>
    </div>
);
