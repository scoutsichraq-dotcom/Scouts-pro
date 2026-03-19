import React, { useState } from 'react';
import { AppRole, AppUser, Permission, SecuritySettings } from '../types';
import { 
    Shield, Users, Lock, Plus, Trash2, Edit2, 
    Check, X, ShieldCheck 
} from 'lucide-react';

interface SecuritySettingsViewProps {
    settings: SecuritySettings;
    onUpdate: (settings: SecuritySettings) => void;
}

const PERMISSION_LABELS: Record<Permission, string> = {
    'dashboard.view': 'عرض لوحة القيادة',
    'members.view': 'عرض قائمة الأعضاء',
    'members.manage': 'إدارة الأعضاء (إضافة/تعديل/حذف)',
    'units.manage': 'إدارة الوحدات والسداسيات',
    'finance.view': 'عرض الوضع المالي',
    'finance.manage': 'إدارة المعاملات المالية',
    'discipline.view': 'عرض سجل الانضباط',
    'discipline.manage': 'إدارة الحضور والعقوبات',
    'activities.view': 'عرض الأنشطة',
    'activities.manage': 'إدارة الأنشطة',
    'camps.view': 'عرض المخيمات',
    'camps.manage': 'إدارة المخيمات',
    'settings.manage': 'تغيير إعدادات النظام',
    'data.export': 'تصدير البيانات',
    'data.import': 'استيراد البيانات'
};

const COLORS = ['violet', 'fuchsia', 'amber', 'red', 'purple', 'pink', 'indigo', 'zinc'];

export const SecuritySettingsView: React.FC<SecuritySettingsViewProps> = ({ settings, onUpdate }) => {
    const [viewMode, setViewMode] = useState<'overview' | 'edit-role' | 'edit-user'>('overview');
    const [editingRole, setEditingRole] = useState<AppRole | null>(null);
    const [editingUser, setEditingUser] = useState<AppUser | null>(null);

    // --- Handlers ---

    const handleTogglePin = () => {
        onUpdate({ ...settings, enablePinProtection: !settings.enablePinProtection });
    };

    const handleSaveRole = (role: AppRole) => {
        const newRoles = editingRole && settings.roles.find(r => r.id === role.id)
            ? settings.roles.map(r => r.id === role.id ? role : r)
            : [...settings.roles, role];
        
        onUpdate({ ...settings, roles: newRoles });
        setViewMode('overview');
        setEditingRole(null);
    };

    const handleDeleteRole = (roleId: string) => {
        if (window.confirm('هل أنت متأكد من حذف هذه الرتبة؟ لا يمكن التراجع عن هذا الإجراء.')) {
            onUpdate({ ...settings, roles: settings.roles.filter(r => r.id !== roleId) });
        }
    };

    const handleSaveUser = (user: AppUser) => {
        const newUsers = editingUser && settings.users.find(u => u.id === user.id)
            ? settings.users.map(u => u.id === user.id ? user : u)
            : [...settings.users, user];
        
        onUpdate({ ...settings, users: newUsers });
        setViewMode('overview');
        setEditingUser(null);
    };

    const handleDeleteUser = (userId: string) => {
        if (window.confirm('هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.')) {
            onUpdate({ ...settings, users: settings.users.filter(u => u.id !== userId) });
        }
    };

    // --- Sub-Components ---

    const RoleEditor = () => {
        const [formData, setFormData] = useState<AppRole>(editingRole || {
            id: `role_${Date.now()}`,
            name: '',
            description: '',
            permissions: [],
            isSystem: false,
            color: 'zinc'
        });

        const togglePermission = (perm: Permission) => {
            setFormData(prev => ({
                ...prev,
                permissions: prev.permissions.includes(perm)
                    ? prev.permissions.filter(p => p !== perm)
                    : [...prev.permissions, perm]
            }));
        };

        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="text-violet-400" />
                        {editingRole ? 'تعديل الرتبة' : 'إضافة رتبة جديدة'}
                    </h3>
                    <button onClick={() => setViewMode('overview')} className="text-zinc-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">اسم الرتبة</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="glass-input w-full p-3 rounded-xl"
                                placeholder="مثال: قائد وحدة"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">الوصف</label>
                            <input 
                                type="text" 
                                value={formData.description} 
                                onChange={e => setFormData({...formData, description: e.target.value})}
                                className="glass-input w-full p-3 rounded-xl"
                                placeholder="وصف مختصر للمهام..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">لون التمييز</label>
                            <div className="flex gap-2 flex-wrap">
                                {COLORS.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setFormData({...formData, color})}
                                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${formData.color === color ? 'border-white scale-110' : 'border-transparent'}`}
                                        style={{ backgroundColor: `var(--color-${color}-500, ${color})` }}
                                    >
                                        <div className={`w-full h-full rounded-full bg-${color}-500`}></div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-900/40 p-4 rounded-xl">
                        <label className="block text-sm font-bold text-zinc-300 mb-4">الصلاحيات الممنوحة</label>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin pr-2">
                            {Object.entries(PERMISSION_LABELS).map(([key, label]) => (
                                <label key={key} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.permissions.includes(key as Permission) ? 'bg-violet-500 border-violet-500' : 'border-zinc-600'}`}>
                                        {formData.permissions.includes(key as Permission) && <Check size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden" 
                                        checked={formData.permissions.includes(key as Permission)}
                                        onChange={() => togglePermission(key as Permission)}
                                    />
                                    <span className="text-sm text-zinc-300">{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button 
                        onClick={() => handleSaveRole(formData)}
                        disabled={!formData.name}
                        className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <SaveIcon /> حفظ الرتبة
                    </button>
                </div>
            </div>
        );
    };

    const UserEditor = () => {
        const [formData, setFormData] = useState<AppUser>(editingUser || {
            id: `user_${Date.now()}`,
            username: '',
            displayName: '',
            roleId: settings.roles[0]?.id || '',
            pin: '',
            status: 'active',
            lastActive: new Date().toISOString()
        });

        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Users className="text-fuchsia-400" />
                        {editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
                    </h3>
                    <button onClick={() => setViewMode('overview')} className="text-zinc-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">اسم المستخدم (للدخول)</label>
                            <input 
                                type="text" 
                                value={formData.username} 
                                onChange={e => setFormData({...formData, username: e.target.value})}
                                className="glass-input w-full p-3 rounded-xl"
                                dir="ltr"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">الاسم الكامل</label>
                            <input 
                                type="text" 
                                value={formData.displayName} 
                                onChange={e => setFormData({...formData, displayName: e.target.value})}
                                className="glass-input w-full p-3 rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">الرتبة / الدور</label>
                            <select 
                                value={formData.roleId} 
                                onChange={e => setFormData({...formData, roleId: e.target.value})}
                                className="glass-input w-full p-3 rounded-xl bg-zinc-900"
                            >
                                {settings.roles.map(role => (
                                    <option key={role.id} value={role.id}>{role.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">رمز PIN (4 أرقام)</label>
                            <input 
                                type="text" 
                                value={formData.pin || ''} 
                                onChange={e => setFormData({...formData, pin: e.target.value.replace(/\D/g,'').slice(0,4)})}
                                className="glass-input w-full p-3 rounded-xl font-mono tracking-widest text-center text-lg"
                                placeholder="0000"
                                maxLength={4}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-zinc-300 mb-2">حالة الحساب</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        checked={formData.status === 'active'} 
                                        onChange={() => setFormData({...formData, status: 'active'})}
                                        className="accent-violet-500"
                                    />
                                    <span className="text-white">نشط</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="status" 
                                        checked={formData.status === 'suspended'} 
                                        onChange={() => setFormData({...formData, status: 'suspended'})}
                                        className="accent-red-500"
                                    />
                                    <span className="text-white">معلق</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button 
                        onClick={() => handleSaveUser(formData)}
                        disabled={!formData.username || !formData.displayName}
                        className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <SaveIcon /> حفظ المستخدم
                    </button>
                </div>
            </div>
        );
    };

    // --- Main View ---

    if (viewMode === 'edit-role') return <RoleEditor />;
    if (viewMode === 'edit-user') return <UserEditor />;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-zinc-900/40 p-4 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <span className="block text-2xl font-black text-white">{settings.roles.length}</span>
                        <span className="text-xs text-zinc-400 font-bold">رتب نشطة</span>
                    </div>
                </div>
                <div className="bg-zinc-900/40 p-4 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400">
                        <Users size={24} />
                    </div>
                    <div>
                        <span className="block text-2xl font-black text-white">{settings.users.length}</span>
                        <span className="text-xs text-zinc-400 font-bold">مستخدمين</span>
                    </div>
                </div>
                <div className="bg-zinc-900/40 p-4 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                        <Lock size={24} />
                    </div>
                    <div className="flex-1">
                        <span className="block text-sm font-bold text-white mb-1">حماية PIN</span>
                        <button 
                            onClick={handleTogglePin}
                            className={`text-xs px-2 py-1 rounded-lg font-bold transition-colors ${settings.enablePinProtection ? 'bg-violet-500/20 text-violet-400' : 'bg-zinc-700 text-zinc-400'}`}
                        >
                            {settings.enablePinProtection ? 'مفعل' : 'معطل'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Roles Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Shield size={20} className="text-violet-400" />
                        إدارة الرتب والصلاحيات
                    </h3>
                    <button 
                        onClick={() => { setEditingRole(null); setViewMode('edit-role'); }}
                        className="text-xs bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors"
                    >
                        <Plus size={14} /> إضافة رتبة
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {settings.roles.map(role => (
                        <div key={role.id} className="bg-zinc-900/40 p-4 rounded-xl hover:bg-zinc-900/60 transition-colors group relative overflow-hidden">
                            <div className={`absolute top-0 right-0 w-1 h-full bg-${role.color}-500`}></div>
                            <div className="flex justify-between items-start pl-8">
                                <div>
                                    <h4 className="font-bold text-white text-lg">{role.name}</h4>
                                    <p className="text-xs text-zinc-400 mt-1">{role.description}</p>
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {role.permissions.slice(0, 3).map(p => (
                                            <span key={p} className="text-[10px] bg-white/5 text-zinc-300 px-1.5 py-0.5 rounded">
                                                {PERMISSION_LABELS[p]?.split(' ')[0]}...
                                            </span>
                                        ))}
                                        {role.permissions.length > 3 && (
                                            <span className="text-[10px] bg-white/5 text-zinc-400 px-1.5 py-0.5 rounded">
                                                +{role.permissions.length - 3}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute left-4 top-4">
                                    <button onClick={() => { setEditingRole(role); setViewMode('edit-role'); }} className="p-1.5 bg-fuchsia-500/10 text-fuchsia-400 rounded-lg hover:bg-fuchsia-500 hover:text-white transition-colors">
                                        <Edit2 size={16} />
                                    </button>
                                    {!role.isSystem && (
                                        <button onClick={() => handleDeleteRole(role.id)} className="p-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Users Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Users size={20} className="text-fuchsia-400" />
                        المستخدمين
                    </h3>
                    <button 
                        onClick={() => { setEditingUser(null); setViewMode('edit-user'); }}
                        className="text-xs bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-400 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors"
                    >
                        <Plus size={14} /> إضافة مستخدم
                    </button>
                </div>
                <div className="bg-zinc-900/40 rounded-xl overflow-hidden">
                    <table className="w-full text-right">
                        <thead className="bg-black/20 text-zinc-400 text-xs font-bold uppercase">
                            <tr>
                                <th className="px-4 py-3">المستخدم</th>
                                <th className="px-4 py-3">الرتبة</th>
                                <th className="px-4 py-3">الحالة</th>
                                <th className="px-4 py-3">آخر ظهور</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/30">
                            {settings.users.map(user => {
                                const role = settings.roles.find(r => r.id === user.roleId);
                                return (
                                    <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-white text-xs">
                                                    {user.displayName.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white text-sm">{user.displayName}</div>
                                                    <div className="text-xs text-zinc-500">@{user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {role ? (
                                                <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-bold bg-${role.color}-500/10 text-${role.color}-400`}>
                                                    <Shield size={12} /> {role.name}
                                                </span>
                                            ) : <span className="text-zinc-500 text-xs">غير محدد</span>}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-bold ${user.status === 'active' ? 'text-violet-400' : 'text-red-400'}`}>
                                                {user.status === 'active' ? 'نشط' : 'معلق'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-zinc-500 font-mono">
                                            {new Date(user.lastActive).toLocaleDateString('en-GB')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => { setEditingUser(user); setViewMode('edit-user'); }} className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDeleteUser(user.id)} className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const SaveIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
        <polyline points="17 21 17 13 7 13 7 21"></polyline>
        <polyline points="7 3 7 8 15 8"></polyline>
    </svg>
);
