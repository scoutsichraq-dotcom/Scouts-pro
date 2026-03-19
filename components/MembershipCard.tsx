
import React, { useRef, useState } from 'react';
import { Member } from '../types';
import { Shield, User, Printer, X, Image as ImageIcon } from 'lucide-react';
import QRCode from 'react-qr-code';
import { toJpeg } from 'html-to-image';

interface MembershipCardProps {
  member: Member;
  onClose: () => void;
}

export const MembershipCard: React.FC<MembershipCardProps> = ({ member, onClose }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [headerLogo, setHeaderLogo] = useState<string | null>(null);
  const [fsaLogo, setFsaLogo] = useState<string | null>(null);
  const [groupLeaderSig, setGroupLeaderSig] = useState<string | null>(null);
  const [unitLeaderSig, setUnitLeaderSig] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const headerLogoRef = useRef<HTMLInputElement>(null);
  const fsaLogoRef = useRef<HTMLInputElement>(null);
  const groupLeaderRef = useRef<HTMLInputElement>(null);
  const unitLeaderRef = useRef<HTMLInputElement>(null);

  const settingsStr = localStorage.getItem('scouts-pro-settings-v6.0');
  const settings = settingsStr ? JSON.parse(settingsStr) : null;
  
  const groupName = settings?.groupInfo?.name || 'فوج الإشراق عين الترك';
  const governorate = settings?.groupInfo?.governorate || 'البويرة';
  // Ensure "محافظة" is included
  const displayGovernorate = governorate.includes('محافظة') ? governorate : `محافظة ${governorate}`;
  const scoutYear = settings?.groupInfo?.currentScoutYear || '2024/2025';

  const handleImageUpload = (setter: React.Dispatch<React.SetStateAction<string | null>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadImage = async () => {
    if (!cardRef.current || isDownloading) return;
    
    setIsDownloading(true);
    try {
      // Small delay to ensure everything is rendered properly before capturing
      await new Promise(resolve => setTimeout(resolve, 150));
      const dataUrl = await toJpeg(cardRef.current, {
        quality: 1,
        pixelRatio: 5, // 5 for ultra-high quality print
        cacheBust: true,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      
      const link = document.createElement('a');
      link.download = `MembershipCard_${member.fullName}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error generating Image:', error);
      alert('حدث خطأ أثناء تحميل البطاقة. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Watermark Logic
  const getWatermark = (patrol: string, unit: string) => {
    const p = patrol || '';
    const u = unit || '';
    if (p.includes('أسد') || p.includes('اسد')) return '🦁';
    if (p.includes('نمر')) return '🐯';
    if (p.includes('فهد')) return '🐆';
    if (p.includes('ذئب')) return '🐺';
    if (p.includes('نسر') || p.includes('صقر') || p.includes('عقاب')) return '🦅';
    if (p.includes('حصان')) return '🐴';
    if (p.includes('فيل')) return '🐘';
    if (p.includes('دب')) return '🐻';
    if (p.includes('ثعلب')) return '🦊';
    if (p.includes('كبش')) return '🐏';
    if (p.includes('غزال')) return '🦌';
    if (p.includes('فراشة')) return '🦋';
    if (p.includes('زهرة') || p.includes('ياسمين') || p.includes('نرجس')) return '🌸';
    
    // Fallbacks based on unit
    if (u.includes('أشبال')) return '🦁';
    if (u.includes('زهرات')) return '🌸';
    if (u.includes('مرشدات')) return '🦋';
    if (u.includes('جوالة')) return '⛰️';
    if (u.includes('دليلات')) return '🌟';
    
    return '⚜️';
  };

  // Unit-Specific Visual Identity
  const getUnitTheme = (unit?: string) => {
    const u = unit || '';
    if (u.includes('أشبال')) return { 
      color: 'from-violet-500 via-purple-600 to-fuchsia-700', 
      accent: 'text-purple-700', 
      bg: 'bg-purple-50', 
      icon: '🦁', 
      glow: 'shadow-purple-500/50'
    };
    if (u.includes('زهرات')) return { 
      color: 'from-pink-400 via-rose-500 to-rose-700', 
      accent: 'text-rose-600', 
      bg: 'bg-rose-50', 
      icon: '🌸', 
      glow: 'shadow-rose-500/50'
    };
    if (u.includes('كشافة')) return { 
      color: 'from-emerald-400 via-green-600 to-green-800', 
      accent: 'text-green-700', 
      bg: 'bg-green-50', 
      icon: '⚜️', 
      glow: 'shadow-green-500/50'
    };
    if (u.includes('مرشدات')) return { 
      color: 'from-sky-400 via-blue-500 to-blue-700', 
      accent: 'text-blue-600', 
      bg: 'bg-blue-50', 
      icon: '🦋', 
      glow: 'shadow-blue-500/50'
    };
    if (u.includes('جوالة')) return { 
      color: 'from-red-500 via-red-600 to-red-900', 
      accent: 'text-red-700', 
      bg: 'bg-red-50', 
      icon: '⛰️', 
      glow: 'shadow-red-500/50'
    };
    if (u.includes('دليلات')) return { 
      color: 'from-purple-500 via-indigo-600 to-indigo-900', 
      accent: 'text-indigo-700', 
      bg: 'bg-indigo-50', 
      icon: '🌟', 
      glow: 'shadow-indigo-500/50'
    };
    return { 
      color: 'from-violet-600 via-purple-600 to-fuchsia-600', 
      accent: 'text-violet-700', 
      bg: 'bg-zinc-50', 
      icon: '⚜️', 
      glow: 'shadow-violet-500/50'
    };
  };

  const theme = getUnitTheme(member.unit);

  // Sub-Unit Label Logic
  const getSubUnitLabel = (unit?: string) => {
    const u = unit || '';
    if (u.includes('أشبال') || u.includes('زهرات')) return 'سداسية';
    if (u.includes('كشافة') || u.includes('مرشدات')) return 'طليعة';
    if (u.includes('جوالة') || u.includes('دليلات')) return 'رهط';
    return 'وحدة فرعية';
  };

  const subUnitType = getSubUnitLabel(member.unit);

  // QR Code Value
  const qrValue = JSON.stringify({
      id: member.membershipId,
      name: member.fullName,
      unit: member.unit
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-3xl p-4 animate-in fade-in duration-700" onClick={onClose}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #membership-card-print, #membership-card-print * { visibility: visible; }
          #membership-card-print {
            position: fixed;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            width: 6cm !important;
            height: 8cm !important;
            margin: 0;
            padding: 0;
            border: none !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page {
            size: 6cm 8cm;
            margin: 0;
          }
        }
        @keyframes shine {
          0% { transform: translateX(-100%) rotate(45deg); }
          100% { transform: translateX(200%) rotate(45deg); }
        }
        .premium-card-frame {
          box-shadow: 
            0 20px 50px -10px rgba(0,0,0,0.15),
            0 0 0 1px rgba(0,0,0,0.05);
          border-radius: 16px;
          background: #ffffff;
          position: relative;
        }
        .inner-border {
          position: absolute;
          inset: 6px;
          border-radius: 12px;
          border: 1px solid rgba(0,0,0,0.04);
          pointer-events: none;
          z-index: 50;
        }
        @media print {
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex flex-col items-center gap-8" onClick={e => e.stopPropagation()}>
        {/* Card Preview Container - PREMIUM REDESIGN */}
        <div 
          id="membership-card-print"
          ref={cardRef}
          className={`relative w-[6cm] h-[8cm] text-zinc-900 premium-card-frame overflow-hidden flex flex-col select-none group transition-all duration-700 hover:scale-[1.02]`}
        >
          {/* Inner Elegant Border */}
          <div className="inner-border"></div>

          {/* Subtle Top Accent Line */}
          <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${theme.color}`}></div>
          
          {/* Soft Background Gradients (No Obtrusive Patterns) */}
          <div className={`absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-gradient-to-br ${theme.color} opacity-[0.05] blur-3xl rounded-full`}></div>
          <div className={`absolute bottom-[-10%] right-[-10%] w-[60%] h-[40%] bg-gradient-to-tl ${theme.color} opacity-[0.05] blur-3xl rounded-full`}></div>

          {/* Elegant Watermark Background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-0">
              <span className="text-[16rem] opacity-[0.03] grayscale mix-blend-luminosity transform -rotate-12 select-none">
                  {getWatermark(member.patrol || '', member.unit || '')}
              </span>
          </div>

          {/* Header Section - Ultra Elegant & Precise */}
          <div className="relative z-10 px-4 pt-5 pb-1 w-full">
            <div className="grid grid-cols-[auto_1fr_auto] gap-3 w-full items-center mb-1">
                <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={headerLogoRef}
                    onChange={handleImageUpload(setHeaderLogo)}
                />
                <div 
                    onClick={() => headerLogoRef.current?.click()}
                    className={`w-14 h-14 bg-gradient-to-br ${theme.color} rounded-xl flex items-center justify-center text-white shadow-xl transform -rotate-3 group-hover:rotate-0 transition-all duration-500 border border-white/20 cursor-pointer overflow-hidden relative group/logo shrink-0`}
                >
                    {headerLogo ? (
                        <img src={headerLogo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                        <Shield size={26} className="drop-shadow-md" />
                    )}
                    {headerLogo && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); setHeaderLogo(null); }}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center no-print shadow-md hover:bg-red-600 transition-colors opacity-0 group-hover/logo:opacity-100"
                        >
                            <X size={8} />
                        </button>
                    )}
                </div>
                <div className="flex flex-col items-center justify-center text-center px-1">
                    <h1 className="text-[8.5px] font-black text-zinc-900 uppercase tracking-tighter leading-none mb-0.5">الكشافة الإسلامية الجزائرية</h1>
                    <h2 className={`text-[7px] font-black ${theme.accent} leading-none tracking-tight mb-0.5`}>{displayGovernorate}</h2>
                    <h3 className="text-[10px] font-black text-zinc-800 leading-none">{groupName}</h3>
                </div>
                
                <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fsaLogoRef}
                    onChange={handleImageUpload(setFsaLogo)}
                />
                <div 
                    onClick={() => fsaLogoRef.current?.click()}
                    className="w-14 h-14 bg-zinc-900 rounded-xl flex items-center justify-center text-white text-[12px] font-black shadow-xl transform rotate-3 group-hover:rotate-0 transition-all duration-500 border border-white/10 cursor-pointer overflow-hidden relative group/fsalogo shrink-0"
                >
                    {fsaLogo ? (
                        <img src={fsaLogo} alt="FSA Logo" className="w-full h-full object-cover" />
                    ) : (
                        <span>{settings?.groupInfo?.shortName || 'F.S.A'}</span>
                    )}
                    {fsaLogo && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); setFsaLogo(null); }}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center no-print shadow-md hover:bg-red-600 transition-colors opacity-0 group-hover/fsalogo:opacity-100"
                        >
                            <X size={8} />
                        </button>
                    )}
                </div>
            </div>
            <div className="flex justify-center w-full mt-2">
                <div className={`px-5 py-1 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white text-[7px] font-black rounded-full uppercase tracking-[0.25em] shadow-2xl border border-white/20 relative overflow-hidden text-center w-fit`}>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shine_2s_infinite]"></div>
                    بطاقة عضوية {scoutYear}
                </div>
            </div>
          </div>

          {/* Body Section */}
          <div className="relative z-10 flex-1 flex flex-col p-4 pt-4 gap-4">
            <div className="flex gap-3 items-center">
                {/* Photo with Elegant Static Frame */}
                <div className="relative shrink-0 group/avatar">
                    {/* Static Elegant Backdrop */}
                    <div className={`absolute -inset-1.5 bg-gradient-to-br ${theme.color} rounded-[1.4rem] opacity-20 shadow-inner`}></div>
                    <div className={`absolute -inset-1 bg-white rounded-[1.3rem] shadow-sm`}></div>
                    
                    <div className="w-24 h-28 bg-zinc-100 rounded-[1.1rem] overflow-hidden border-2 border-zinc-100 shadow-[0_4px_15px_rgba(0,0,0,0.08)] relative z-10 transform group-hover/avatar:scale-[1.02] transition-transform duration-500">
                        {member.photoUrl ? (
                            <img src={member.photoUrl} alt="Member" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                                <User size={32} className="text-zinc-200" />
                            </div>
                        )}
                    </div>
                    {/* Unit Icon Overlay */}
                    <div className={`absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-lg z-20 border border-zinc-100`}>
                        <span className="drop-shadow-sm">{theme.icon}</span>
                    </div>
                </div>

                {/* Main Info */}
                <div className="flex-1 flex flex-col justify-center text-right overflow-hidden">
                    <div className="mb-2">
                        <span className={`text-[6px] font-black ${theme.accent} uppercase tracking-[0.2em] block opacity-80 mb-0.5`}>الاسم الكامل</span>
                        <h4 className="text-[13px] font-black text-zinc-900 leading-tight truncate drop-shadow-sm">{member.fullName}</h4>
                        {member.fullNameForeign && (
                            <div className="flex items-center gap-1 mt-0.5">
                                <span className="text-[7.5px] font-bold text-zinc-500 uppercase tracking-widest truncate">{member.fullNameForeign}</span>
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                        <div className="bg-zinc-50/80 backdrop-blur-sm p-1.5 rounded-xl border border-zinc-100 shadow-sm flex flex-col justify-center">
                            <span className="text-[5.5px] font-black text-zinc-400 uppercase tracking-widest block">الوحدة</span>
                            <span className={`text-[9px] font-black ${theme.accent} truncate block`}>{member.unit}</span>
                        </div>
                        <div className="bg-zinc-50/80 backdrop-blur-sm p-1.5 rounded-xl border border-zinc-100 shadow-sm flex flex-col justify-center">
                            <span className="text-[5.5px] font-black text-zinc-400 uppercase tracking-widest block">{subUnitType}</span>
                            <span className="text-[9px] font-black text-zinc-800 truncate block">{member.patrol || 'غير محدد'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Secondary Info Grid & QR Code - Softer Violet Gradient */}
            <div className="flex items-center gap-3 bg-gradient-to-br from-violet-600/90 via-purple-600/90 to-fuchsia-600/90 text-white p-3 rounded-2xl shadow-xl relative overflow-hidden border border-white/20 backdrop-blur-md mt-2">
                <div className="absolute inset-0 opacity-[0.05] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBmaWxsPSJub25lIi8+PGNpcmNsZSBjeD0iMTAiIGN5PSIxMCIgcj0iMSIgZmlsbD0id2hpdGUiLz48L3N2Zz4=')]"></div>
                
                {/* Text Info */}
                <div className="flex-1 grid grid-cols-2 gap-x-2 gap-y-2 relative z-10">
                    <div className="text-right">
                        <span className="text-[5.5px] font-black text-white/60 uppercase tracking-widest block mb-0.5">تاريخ الميلاد</span>
                        <span className="text-[9px] font-bold tracking-tight">{member.dob}</span>
                    </div>
                    <div className="text-right">
                        <span className="text-[5.5px] font-black text-white/60 uppercase tracking-widest block mb-0.5">رقم التأمين</span>
                        <span className="text-[9px] font-bold tracking-tight">{member.insuranceNumber || '--'}</span>
                    </div>
                    <div className="text-right">
                        <span className="text-[5.5px] font-black text-white/60 uppercase tracking-widest block mb-0.5">فصيلة الدم</span>
                        <span className="text-[9px] font-black text-red-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{member.bloodType}</span>
                    </div>
                    <div className="text-right">
                        <span className="text-[5.5px] font-black text-white/60 uppercase tracking-widest block mb-0.5">رقم العضوية</span>
                        <span className="text-[9px] font-mono font-black text-white">{member.membershipId}</span>
                    </div>
                </div>

                {/* QR Code */}
                <div className="shrink-0 relative z-10">
                    <div className="p-1.5 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-white/50 transform group-hover:scale-105 group-hover:-rotate-2 transition-all duration-500">
                        <QRCode value={qrValue} size={42} level="H" className="rounded-lg" />
                    </div>
                </div>
            </div>
          </div>

          {/* Footer Section */}
          <div className="relative z-10 px-8 pb-6 mt-auto flex items-end justify-between pt-4">
            <div className="flex flex-col items-center text-center relative group/sig cursor-pointer" onClick={() => groupLeaderRef.current?.click()}>
                <input type="file" accept="image/*" className="hidden" ref={groupLeaderRef} onChange={handleImageUpload(setGroupLeaderSig)} />
                {groupLeaderSig ? (
                    <div className="h-6 mb-1 relative">
                        <img src={groupLeaderSig} alt="Signature" className="h-full object-contain" />
                        <button onClick={(e) => { e.stopPropagation(); setGroupLeaderSig(null); }} className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 text-white rounded-full flex items-center justify-center no-print shadow-md hover:bg-red-600 opacity-0 group-hover/sig:opacity-100"><X size={6} /></button>
                    </div>
                ) : (
                    <div className={`w-14 h-0.5 bg-gradient-to-r ${theme.color} rounded-full mb-1.5 opacity-40`}></div>
                )}
                <span className="text-[7px] font-black text-zinc-400 uppercase tracking-tighter">قائد الفوج</span>
            </div>

            <div className="flex flex-col items-center text-center relative group/sig cursor-pointer" onClick={() => unitLeaderRef.current?.click()}>
                <input type="file" accept="image/*" className="hidden" ref={unitLeaderRef} onChange={handleImageUpload(setUnitLeaderSig)} />
                {unitLeaderSig ? (
                    <div className="h-6 mb-1 relative">
                        <img src={unitLeaderSig} alt="Signature" className="h-full object-contain" />
                        <button onClick={(e) => { e.stopPropagation(); setUnitLeaderSig(null); }} className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 text-white rounded-full flex items-center justify-center no-print shadow-md hover:bg-red-600 opacity-0 group-hover/sig:opacity-100"><X size={6} /></button>
                    </div>
                ) : (
                    <div className={`w-14 h-0.5 bg-gradient-to-r ${theme.color} rounded-full mb-1.5 opacity-40`}></div>
                )}
                <span className="text-[7px] font-black text-zinc-400 uppercase tracking-tighter">قائد الوحدة</span>
            </div>
          </div>

          {/* Bottom Branding Bar */}
          <div className={`absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r ${theme.color}`}></div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 animate-in slide-in-from-bottom-8 duration-1000 delay-500">
            <button 
                onClick={() => window.print()} 
                className={`px-8 py-3.5 bg-gradient-to-r ${theme.color} text-white rounded-[2.5rem] font-black text-sm shadow-2xl ${theme.glow} transition-all active:scale-95 flex items-center gap-3 group hover:brightness-110`}
            >
                <Printer size={18} className="group-hover:rotate-12 transition-transform" /> طباعة البطاقة
            </button>
            <button 
                onClick={handleDownloadImage} 
                disabled={isDownloading}
                className={`px-8 py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-[2.5rem] font-black text-sm shadow-2xl shadow-violet-500/50 transition-all active:scale-95 flex items-center gap-3 group hover:brightness-110 ${isDownloading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
                <ImageIcon size={18} className={`transition-transform ${isDownloading ? 'animate-pulse' : 'group-hover:translate-y-0.5'}`} /> 
                {isDownloading ? 'جاري التحميل...' : 'تحميل البطاقة JPEG'}
            </button>
            <button 
                onClick={onClose} 
                className="px-8 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-[2.5rem] font-black text-sm transition-all active:scale-95 border border-white/10 backdrop-blur-md"
            >
                إغلاق
            </button>
        </div>
      </div>
    </div>

  );
};