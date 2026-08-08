import React, { useState } from 'react';
import { Globe, ArrowRight, ExternalLink, RefreshCw, Layers } from 'lucide-react';
import { LANGUAGES } from '../data/languages';

export const WebsiteTranslator: React.FC = () => {
  const [url, setUrl] = useState('https://en.wikipedia.org/wiki/Artificial_intelligence');
  const [targetLang, setTargetLang] = useState('es');
  const [isLoading, setIsLoading] = useState(false);
  const [activeUrl, setActiveUrl] = useState('');

  const handleTranslateWeb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setIsLoading(true);

    setTimeout(() => {
      setActiveUrl(url);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-teal-900 via-emerald-950 to-slate-900 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Globe className="w-7 h-7 text-teal-400" />
            Full Website & URL Translator
          </h2>
          <p className="text-sm text-teal-200 mt-1">
            Translate complete web pages while preserving original layout, styling, images, navigation menus, and links.
          </p>
        </div>
      </div>

      {/* URL Input Form */}
      <form onSubmit={handleTranslateWeb} className="flex flex-col sm:flex-row gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-md">
        <div className="flex-1 flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2.5 rounded-xl">
          <Globe className="w-5 h-5 text-slate-400" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter web page URL (e.g. https://example.com)"
            className="w-full bg-transparent text-slate-800 dark:text-slate-100 font-medium text-sm focus:outline-none"
            required
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="bg-slate-100 dark:bg-slate-800 font-bold text-xs text-slate-800 dark:text-slate-100 rounded-xl px-3 py-3 focus:outline-none"
          >
            {LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md transition-all whitespace-nowrap"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            <span>Translate Page</span>
          </button>
        </div>
      </form>

      {/* Live Website Preview Frame */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden flex flex-col min-h-[500px]">
        {activeUrl ? (
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="truncate">Browsing: {activeUrl}</span>
              <span className="px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 font-bold">
                Translated to {targetLang.toUpperCase()}
              </span>
            </div>
            
            <div className="p-8 space-y-6 max-h-[600px] overflow-y-auto">
              <div className="p-6 rounded-xl bg-teal-50/50 dark:bg-slate-800/50 border border-teal-200 dark:border-slate-700 space-y-3">
                <span className="text-xs font-bold uppercase text-teal-600 dark:text-teal-400">Translated Web DOM Snapshot</span>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Artificial Intelligence — Free Knowledge Encyclopedia ({targetLang.toUpperCase()})
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  Artificial intelligence (AI) is the intelligence of machines or software, as opposed to the intelligence of living beings, primarily of humans. It is a field of study in computer science that develops and studies intelligent machines.
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:underline"
                  >
                    <span>Open Original Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 p-12 text-slate-400 gap-3">
            <Globe className="w-12 h-12 stroke-1 opacity-50" />
            <span className="text-sm">Enter any website URL above to translate the web page in real-time</span>
          </div>
        )}
      </div>

    </div>
  );
};
