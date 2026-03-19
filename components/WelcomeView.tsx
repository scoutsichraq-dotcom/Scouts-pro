import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tent, User, Lock, Mail, ArrowRight, CheckSquare, Square, ShieldCheck } from 'lucide-react';

interface WelcomeViewProps {
  onLogin: () => void;
}

export function WelcomeView({ onLogin }: WelcomeViewProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);

  // Background image URL (Scout themed)
  const bgUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?q=80&w=2070&auto=format&fit=crop";

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center bg-zinc-950 font-sans" dir="rtl">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={bgUrl} 
          alt="Scout Camp Background" 
          className="w-full h-full object-cover opacity-40"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/50 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-6xl px-6 flex flex-col lg:flex-row items-center justify-between gap-12">
        
        {/* Branding / Welcome Text */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex-1 text-center lg:text-right"
        >
          <div className="inline-flex items-center justify-center p-4 bg-emerald-500/20 rounded-3xl backdrop-blur-md border border-emerald-500/30 mb-8 shadow-2xl shadow-black/50">
            <Tent className="text-emerald-400" size={64} strokeWidth={1.5} />
          </div>
          <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 tracking-tight leading-tight">
            الكشافة <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">الإحترافية</span>
          </h1>
          <p className="text-xl text-zinc-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
            المنصة الشاملة لإدارة الأفواج الكشفية. خطط، نظم، وتابع أداء فوجك بكل احترافية وسهولة من مكان واحد.
          </p>
          
          <div className="mt-12 flex flex-wrap gap-4 justify-center lg:justify-start">
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full text-zinc-300">
              <ShieldCheck size={18} className="text-emerald-400" />
              <span>إدارة آمنة</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full text-zinc-300">
              <User size={18} className="text-emerald-400" />
              <span>متابعة الأعضاء</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full text-zinc-300">
              <Tent size={18} className="text-emerald-400" />
              <span>تنظيم المخيمات</span>
            </div>
          </div>
        </motion.div>

        {/* Auth Form */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="bg-zinc-900/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            {/* Decorative gradient removed as per user request */}

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">
                  {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
                </h2>
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
                  <button 
                    onClick={() => setIsLogin(true)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${isLogin ? 'bg-emerald-500 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
                  >
                    دخول
                  </button>
                  <button 
                    onClick={() => setIsLogin(false)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${!isLogin ? 'bg-emerald-500 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
                  >
                    تسجيل
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.form 
                  key={isLogin ? 'login' : 'register'}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onLogin();
                  }}
                >
                  {!isLogin && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-zinc-400 pl-1">الاسم الكامل</label>
                      <div className="relative">
                        <User className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                        <input 
                          type="text" 
                          placeholder="الاسم واللقب" 
                          className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-zinc-400 pl-1">البريد الإلكتروني أو اسم المستخدم</label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                      <input 
                        type="text" 
                        defaultValue="admin" // Pre-filled for dev
                        placeholder="example@scouts.com" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-zinc-400 pl-1">كلمة المرور</label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                      <input 
                        type="password" 
                        defaultValue="0000" // Pre-filled for dev
                        placeholder="••••••••" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl pr-10 pl-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                      />
                    </div>
                  </div>

                  {isLogin && (
                    <div className="flex items-center justify-between pt-2">
                      <button 
                        type="button"
                        onClick={() => setRememberMe(!rememberMe)}
                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
                      >
                        {rememberMe ? (
                          <CheckSquare size={18} className="text-emerald-500" />
                        ) : (
                          <Square size={18} />
                        )}
                        تذكرني
                      </button>
                      <button type="button" className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
                        نسيت كلمة المرور؟
                      </button>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-6"
                  >
                    {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب'}
                    <ArrowRight size={20} />
                  </button>

                  {/* Quick Dev Login Button */}
                  <div className="pt-4 border-t border-white/10 mt-6 text-center">
                    <p className="text-xs text-zinc-500 mb-3">لأغراض التطوير فقط</p>
                    <button 
                      type="button"
                      onClick={onLogin}
                      className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                      دخول مباشر (بدون تسجيل)
                    </button>
                  </div>

                </motion.form>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Developer Credits Footer */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
        className="absolute bottom-6 left-0 right-0 z-20 flex flex-col items-center justify-center text-center pointer-events-none"
      >
        <div className="bg-black/40 backdrop-blur-md border border-white/5 px-6 py-3 rounded-2xl shadow-2xl flex flex-col items-center gap-1">
          <p className="text-sm font-medium text-zinc-300">
            تطوير و حقوق الملكية: <span className="text-emerald-400 font-bold">القائد بلقاسم حمزة</span> - فوج الإشراق عين الترك
          </p>
          <p className="text-xs text-zinc-500 font-mono tracking-wider">
            Belgacem Hamza • Ichraq Ain Turk - Bouira
          </p>
        </div>
      </motion.div>
    </div>
  );
}
