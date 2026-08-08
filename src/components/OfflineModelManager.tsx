import React, { useState } from 'react';
import { Download, Check, HardDrive, WifiOff, X, Sparkles } from 'lucide-react';
import { OfflineModel } from '../types';

interface OfflineModelManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OfflineModelManager: React.FC<OfflineModelManagerProps> = ({ isOpen, onClose }) => {
  const [models, setModels] = useState<OfflineModel[]>([
    { id: 'en-es', name: 'English ↔ Spanish (NLLB-200)', sourceLang: 'en', targetLang: 'es', sizeMb: 48, isDownloaded: true, downloadProgress: 100 },
    { id: 'en-fr', name: 'English ↔ French (MarianMT)', sourceLang: 'en', targetLang: 'fr', sizeMb: 36, isDownloaded: true, downloadProgress: 100 },
    { id: 'en-de', name: 'English ↔ German (MarianMT)', sourceLang: 'en', targetLang: 'de', sizeMb: 42, isDownloaded: false, downloadProgress: 0 },
    { id: 'en-zh', name: 'English ↔ Chinese (NLLB-200)', sourceLang: 'en', targetLang: 'zh', sizeMb: 65, isDownloaded: false, downloadProgress: 0 },
    { id: 'en-ar', name: 'English ↔ Arabic (NLLB-200)', sourceLang: 'en', targetLang: 'ar', sizeMb: 58, isDownloaded: false, downloadProgress: 0 },
  ]);

  if (!isOpen) return null;

  const downloadModel = (id: string) => {
    setModels((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          let progress = 0;
          const interval = setInterval(() => {
            progress += 25;
            setModels((curr) =>
              curr.map((item) => (item.id === id ? { ...item, downloadProgress: progress } : item))
            );
            if (progress >= 100) {
              clearInterval(interval);
              setModels((curr) =>
                curr.map((item) => (item.id === id ? { ...item, isDownloaded: true } : item))
              );
            }
          }, 300);
        }
        return m;
      })
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white">
          <div className="flex items-center gap-2">
            <WifiOff className="w-6 h-6 text-emerald-400" />
            <h3 className="font-extrabold text-lg">Offline AI Translation Model Manager</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Download compressed neural model weights (MarianMT & NLLB-200) to perform instant offline translations without internet connection.
          </p>

          <div className="space-y-3">
            {models.map((model) => (
              <div
                key={model.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{model.name}</h4>
                  <span className="text-xs text-slate-400">{model.sizeMb} MB Compressed Model</span>
                </div>

                <div>
                  {model.isDownloaded ? (
                    <span className="px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Ready Offline
                    </span>
                  ) : model.downloadProgress > 0 ? (
                    <span className="text-xs font-bold text-indigo-500 animate-pulse">
                      Downloading ({model.downloadProgress}%)
                    </span>
                  ) : (
                    <button
                      onClick={() => downloadModel(model.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
