import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { TranslationPanel } from './components/TranslationPanel';
import { DocumentTranslator } from './components/DocumentTranslator';
import { CodeTranslator } from './components/CodeTranslator';
import { VoiceConversation } from './components/VoiceConversation';
import { CameraOCR } from './components/CameraOCR';
import { WebsiteTranslator } from './components/WebsiteTranslator';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { DeveloperApiDocs } from './components/DeveloperApiDocs';
import { SubscriptionModal } from './components/SubscriptionModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { OfflineModelManager } from './components/OfflineModelManager';
import { HistoryAndFavorites } from './components/HistoryAndFavorites';
import { AuthModal } from './components/AuthModal';

import { EngineId, UserProfile, HistoryItem } from './types';
import { fetchUserProfile } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('translate');
  const [selectedEngine, setSelectedEngine] = useState<EngineId>('auto');
  const [theme, setTheme] = useState<'light' | 'dark' | 'amoled'>('dark');

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const savedSession = localStorage.getItem('infinity_logged_in');
    return savedSession ? JSON.parse(savedSession) : false;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const savedUser = localStorage.getItem('infinity_user_profile_v2');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        // fallback
      }
    }
    return {
      id: 'user_infinity_101',
      name: 'Guest Member',
      email: 'guest@infinity-translator.ai',
      avatar: '',
      plan: 'free',
      billingCycle: 'monthly',
      renewalDate: '2026-09-01',
      apiKey: 'itp_live_9f8a27b31c4e5d6a7b8c9d0e1f2a3b4c',
      usageWordsToday: 1845,
      usageWordsTotal: 84920,
      documentsTranslated: 14,
      activeSessions: 3,
    };
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('infinity_logged_in', JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('infinity_user_profile_v2', JSON.stringify(user));
  }, [user]);

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('infinity_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [
      {
        id: 'hist_1',
        timestamp: Date.now() - 3600000,
        sourceLang: 'en',
        targetLang: 'es',
        sourceText: 'Artificial intelligence is transforming real-time multilingual communication worldwide.',
        translatedText: 'La inteligencia artificial está transformando la comunicación multilingüe en tiempo real en todo el mundo.',
        engine: 'gemini',
        isFavorite: true,
      },
    ];
  });

  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isHistModalOpen, setIsHistModalOpen] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);

  const [aiModalConfig, setAiModalConfig] = useState<{ isOpen: boolean; action: string; text: string }>({
    isOpen: false,
    action: 'grammar',
    text: '',
  });

  useEffect(() => {
    localStorage.setItem('infinity_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    fetchUserProfile().then((data) => {
      if (data) setUser(data);
    });
  }, []);

  const handleSaveHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: `hist_${Date.now()}`,
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev.slice(0, 99)]);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('infinity_history');
  };

  // Determine container theme class
  const themeClass = theme === 'amoled' ? 'amoled bg-black text-white' : theme === 'dark' ? 'dark bg-mesh text-slate-100' : 'bg-slate-50 text-slate-900';

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${themeClass}`}>

      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedEngine={selectedEngine}
        setSelectedEngine={setSelectedEngine}
        theme={theme}
        setTheme={setTheme}
        user={user}
        isLoggedIn={isLoggedIn}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenSubscription={() => setIsSubModalOpen(true)}
        onOpenHistory={() => setIsHistModalOpen(true)}
        onOpenOffline={() => setIsOfflineModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="pb-16">
        {activeTab === 'translate' && (
          <TranslationPanel
            selectedEngine={selectedEngine}
            onSaveHistory={handleSaveHistory}
            onOpenAIAssistant={(action, text) =>
              setAiModalConfig({ isOpen: true, action, text })
            }
          />
        )}

        {activeTab === 'doc' && <DocumentTranslator />}
        {activeTab === 'code' && <CodeTranslator />}
        {activeTab === 'voice' && <VoiceConversation />}
        {activeTab === 'ocr' && <CameraOCR />}
        {activeTab === 'web' && <WebsiteTranslator />}
        {activeTab === 'dashboard' && (
          <UserDashboard
            user={user}
            onOpenSubscription={() => setIsSubModalOpen(true)}
            onUpdateUser={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
            onLogout={() => {
              setIsLoggedIn(false);
              setUser((prev) => ({ ...prev, avatar: '', name: 'Guest Member' }));
              setActiveTab('translate');
            }}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        )}
        {activeTab === 'admin' && <AdminDashboard />}
        {activeTab === 'api' && <DeveloperApiDocs user={user} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 amoled:border-zinc-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1600px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Infinity AI Translator Pro. Powered by Google Gemini & Multi-Engine Neural Cluster.</p>
          <div className="flex items-center gap-4 font-semibold">
            <button onClick={() => setIsSubModalOpen(true)} className="hover:underline">
              Subscription Plans
            </button>
            <button onClick={() => setIsOfflineModalOpen(true)} className="hover:underline">
              Offline Language Packs
            </button>
            <button onClick={() => setActiveTab('api')} className="hover:underline">
              Developer API
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(userData) => {
          setUser((prev) => ({ ...prev, ...userData }));
          setIsLoggedIn(true);
        }}
      />

      <SubscriptionModal
        isOpen={isSubModalOpen}
        onClose={() => setIsSubModalOpen(false)}
        user={user}
        onPlanUpdated={(u) => setUser(u)}
      />

      <AIAssistantModal
        isOpen={aiModalConfig.isOpen}
        onClose={() => setAiModalConfig({ ...aiModalConfig, isOpen: false })}
        initialAction={aiModalConfig.action}
        initialText={aiModalConfig.text}
      />

      <OfflineModelManager
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
      />

      <HistoryAndFavorites
        isOpen={isHistModalOpen}
        onClose={() => setIsHistModalOpen(false)}
        history={history}
        onClearHistory={handleClearHistory}
        onSelectHistoryItem={(item) => {
          setActiveTab('translate');
        }}
      />

    </div>
  );
}
