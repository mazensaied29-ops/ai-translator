import React from 'react';
import {
  Globe,
  FileText,
  Code,
  Mic,
  Camera,
  LayoutGrid,
  Sparkles,
  ShieldCheck,
  Moon,
  Sun,
  Zap,
  User,
  BookOpen,
  Cpu,
  DownloadCloud,
  Layers,
  HelpCircle,
  BarChart3,
  LogIn
} from 'lucide-react';
import { EngineId, PlanId, UserProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedEngine: EngineId;
  setSelectedEngine: (engine: EngineId) => void;
  theme: 'light' | 'dark' | 'amoled';
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
  user: UserProfile;
  isLoggedIn: boolean;
  onOpenAuthModal: () => void;
  onOpenSubscription: () => void;
  onOpenHistory: () => void;
  onOpenOffline: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedEngine,
  setSelectedEngine,
  theme,
  setTheme,
  user,
  isLoggedIn,
  onOpenAuthModal,
  onOpenSubscription,
  onOpenHistory,
  onOpenOffline,
}) => {
  const navItems = [
    { id: 'translate', label: 'Text Translator', icon: Globe },
    { id: 'doc', label: 'Document & PDF', icon: FileText },
    { id: 'code', label: 'Code Translator', icon: Code },
    { id: 'voice', label: 'Live Voice', icon: Mic },
    { id: 'ocr', label: 'Camera OCR', icon: Camera },
    { id: 'web', label: 'Website', icon: LayoutGrid },
    { id: 'dashboard', label: 'Account Dashboard', icon: User },
    { id: 'admin', label: 'Admin Console', icon: BarChart3 },
    { id: 'api', label: 'Developer API', icon: Cpu },
  ];

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('amoled');
    else setTheme('light');
  };

  return (
    <header className="sticky top-0 z-40 glass backdrop-blur-xl bg-white/70 dark:bg-slate-900/60 amoled:bg-black/80 border-b border-white/10 shadow-lg shadow-black/5 transition-colors">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 border border-white/20 shrink-0">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div className="shrink-0 whitespace-nowrap">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent whitespace-nowrap">
                  Infinity AI
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 backdrop-blur-md shrink-0">
                  PRO
                </span>
                <span className="status-dot shrink-0" title="Cluster Active"></span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block font-medium whitespace-nowrap">
                250+ Languages • Multi-Engine AI Cluster
              </p>
            </div>
          </div>

          {/* Core Feature Tabs */}
          <nav className="hidden lg:flex items-center gap-1 glass p-1 rounded-xl border border-white/10 shadow-inner overflow-x-auto no-scrollbar shrink-0 max-w-xl">
            {navItems.slice(0, 6).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? 'bg-white/15 text-indigo-300 border border-white/20 shadow-md backdrop-blur-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Engine Selector, Plan Badge, Theme & Account Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* AI Engine Switcher */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg glass border border-white/10 text-xs">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
              <span className="text-slate-400 font-medium">Engine:</span>
              <select
                value={selectedEngine}
                onChange={(e) => setSelectedEngine(e.target.value as EngineId)}
                className="bg-transparent font-semibold text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="auto" className="bg-slate-900 text-slate-100">⚡ Auto Smart AI</option>
                <option value="gemini" className="bg-slate-900 text-slate-100">✨ Gemini 3.6 Neural</option>
                <option value="deepl" className="bg-slate-900 text-slate-100">🔹 DeepL Pro</option>
                <option value="google" className="bg-slate-900 text-slate-100">🌐 Google Translate</option>
                <option value="microsoft" className="bg-slate-900 text-slate-100">💠 Microsoft Translator</option>
                <option value="openai" className="bg-slate-900 text-slate-100">🤖 OpenAI GPT-4o</option>
                <option value="libre" className="bg-slate-900 text-slate-100">🟢 LibreTranslate</option>
                <option value="marian_offline" className="bg-slate-900 text-slate-100">📦 MarianMT (Offline)</option>
                <option value="nllb_offline" className="bg-slate-900 text-slate-100">🌍 NLLB-200 (Offline)</option>
              </select>
            </div>

            {/* Offline Model Button */}
            <button
              onClick={onOpenOffline}
              title="Offline Models"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <DownloadCloud className="w-4 h-4" />
            </button>

            {/* History & Favorites Button */}
            <button
              onClick={onOpenHistory}
              title="Translation History & Saved Collections"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Layers className="w-4 h-4" />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={cycleTheme}
              title={`Theme: ${theme.toUpperCase()} (Click to change)`}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'light' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : theme === 'dark' ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-400" />
              )}
            </button>

            {/* Subscription Upgrade Button */}
            <button
              onClick={onOpenSubscription}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs shadow-md transition-all transform hover:scale-105 ${
                user.plan === 'free'
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 shadow-amber-500/30 animate-pulse'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/20'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span className="uppercase tracking-wider">
                {user.plan === 'free' ? '⚡ UPGRADE PLAN' : `${user.plan} PLAN`}
              </span>
            </button>

            {/* Profile Avatar OR Login Button */}
            {!isLoggedIn ? (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 border border-indigo-400/30 transition-all transform hover:scale-105"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-100" />
                <span>Login</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-indigo-500 transition-all relative group"
                title={`Logged in as ${user.name}`}
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-indigo-400/40 shadow-sm"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </button>
            )}

          </div>
        </div>

        {/* Mobile Nav Tabs */}
        <div className="flex md:hidden overflow-x-auto gap-2 py-2 border-t border-slate-200/50 dark:border-slate-800/50 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-md text-xs font-medium ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
