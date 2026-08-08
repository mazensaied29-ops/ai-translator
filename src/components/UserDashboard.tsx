import React, { useState, useRef } from 'react';
import { User, Key, ShieldCheck, Zap, HardDrive, Cpu, Copy, Check, RefreshCw, Upload, LogOut } from 'lucide-react';
import { UserProfile } from '../types';

interface UserDashboardProps {
  user: UserProfile;
  onOpenSubscription: () => void;
  onUpdateUser?: (updated: Partial<UserProfile>) => void;
  onLogout?: () => void;
  onOpenAuthModal?: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  onOpenSubscription,
  onUpdateUser,
  onLogout,
  onOpenAuthModal,
}) => {
  const [apiKey, setApiKey] = useState(user.apiKey || 'itp_live_9f8a27b31c4e5d6a7b8c9d0e1f2a3b4c');
  const [copiedKey, setCopiedKey] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateUser) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onUpdateUser({ avatar: event.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const generateNewApiKey = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/user/generate-api-key', { method: 'POST' });
      const data = await res.json();
      setApiKey(data.apiKey);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />
      
      {/* Account Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl glass-card border border-white/10 shadow-lg backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-md"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Change Profile Picture (تغيير الصورة)"
              className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
            >
              <Upload className="w-5 h-5" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">{user.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs uppercase border border-indigo-500/30">
                {user.plan} PLAN
              </span>
            </div>
            <p className="text-xs text-slate-400">{user.email}</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-1 text-xs text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <Upload className="w-3 h-3" /> Change Profile Photo (تغيير الصورة)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSubscription}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-lg shadow-amber-500/20"
          >
            Manage Subscription & Billing
          </button>
          {onLogout && (
            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl glass hover:bg-red-500/20 text-red-300 border border-red-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          )}
        </div>
      </div>

      {/* Usage Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Words Today</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {user.usageWordsToday.toLocaleString()}
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full w-[35%]" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Total Words Translated</span>
            <Cpu className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {user.usageWordsTotal.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400">Across 250+ language pairs</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Documents Processed</span>
            <HardDrive className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {user.documentsTranslated} Docs
          </div>
          <p className="text-[11px] text-slate-400">PDF, Word, Excel, CSV</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Active Sessions</span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {user.activeSessions} Devices
          </div>
          <p className="text-[11px] text-emerald-500 font-medium">Session token active</p>
        </div>

      </div>

      {/* Developer API Key Generator Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-indigo-500" />
              Personal Developer API Key
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Use this secret key to authenticate REST & WebSocket requests from your software applications.
            </p>
          </div>

          <button
            onClick={generateNewApiKey}
            disabled={isGenerating}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:bg-indigo-100 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>Generate New Key</span>
          </button>
        </div>

        <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="font-mono text-xs text-slate-800 dark:text-slate-200 flex-1 truncate">
            {apiKey}
          </span>
          <button
            onClick={copyKey}
            className="flex items-center gap-1 px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
          >
            {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};
