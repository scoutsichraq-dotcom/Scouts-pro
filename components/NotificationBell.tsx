import React, { useState, useRef, useEffect } from 'react';
import { Bell, Info, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppNotification, ViewState } from '../types';

interface NotificationBellProps {
  notifications: AppNotification[];
  onNavigate: (view: ViewState) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, onNavigate }) => {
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

  const unreadCount = notifications.length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'info': return <Info size={18} className="text-blue-400" />;
      case 'warning': return <AlertTriangle size={18} className="text-amber-400" />;
      case 'success': return <CheckCircle size={18} className="text-emerald-400" />;
      case 'alert': return <AlertCircle size={18} className="text-rose-400" />;
      default: return <Info size={18} className="text-zinc-400" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-zinc-400 hover:text-white transition-colors bg-white/5 rounded-xl hover:bg-white/10"
      >
        <Bell size={20} className={unreadCount > 0 ? "animate-pulse-slow text-amber-400" : ""} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg shadow-rose-500/50 border-2 border-zinc-950">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 mt-2 w-80 sm:w-96 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
              <h3 className="font-bold text-white">الإشعارات والتعليمات</h3>
              <span className="text-xs font-black bg-white/10 text-zinc-300 px-2 py-1 rounded-lg">{unreadCount} جديد</span>
            </div>
            
            <div className="max-h-[400px] overflow-y-auto scrollbar-thin">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 flex flex-col items-center gap-2">
                  <Bell size={32} className="opacity-20" />
                  <p className="text-sm">لا توجد إشعارات حالياً</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="p-4 hover:bg-white/[0.02] transition-colors group">
                      <div className="flex gap-3">
                        <div className="shrink-0 mt-1">
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-white mb-1">{notif.title}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed mb-2">{notif.message}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-zinc-500 font-mono">{notif.date}</span>
                            {notif.actionLabel && notif.actionView && (
                              <button 
                                onClick={() => {
                                  onNavigate(notif.actionView!);
                                  setIsOpen(false);
                                }}
                                className="text-[10px] font-black text-violet-400 hover:text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 px-2 py-1 rounded-lg transition-colors"
                              >
                                {notif.actionLabel}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
