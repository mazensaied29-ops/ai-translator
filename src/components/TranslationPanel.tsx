import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  Volume2,
  Copy,
  Check,
  Star,
  Share2,
  Download,
  Sparkles,
  Mic,
  MicOff,
  BookOpen,
  HelpCircle,
  Zap,
  Globe,
  Sliders,
  ChevronDown,
  Layers,
  Columns,
  RefreshCw,
  FileText,
  MessageSquare
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { EngineId, TranslationDomain, TranslationTone, TranslationResult, HistoryItem } from '../types';
import { translateText, requestAIAssistant } from '../services/api';

interface TranslationPanelProps {
  selectedEngine: EngineId;
  onSaveHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  onOpenAIAssistant: (action: string, text: string) => void;
}

export const TranslationPanel: React.FC<TranslationPanelProps> = ({
  selectedEngine,
  onSaveHistory,
  onOpenAIAssistant,
}) => {
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [targetLang2, setTargetLang2] = useState('fr');
  const [isSplitCompare, setIsSplitCompare] = useState(false);

  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [translatedText2, setTranslatedText2] = useState('');

  const [domain, setDomain] = useState<TranslationDomain>('general');
  const [tone, setTone] = useState<TranslationTone>('natural');

  const [isLoading, setIsLoading] = useState(false);
  const [resultData, setResultData] = useState<TranslationResult | null>(null);
  const [resultData2, setResultData2] = useState<TranslationResult | null>(null);

  const [copied, setCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [speechSpeed, setSpeechSpeed] = useState(1);
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('female');

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Auto trigger translation on text input debounce
  useEffect(() => {
    if (!sourceText.trim()) {
      setTranslatedText('');
      setTranslatedText2('');
      setResultData(null);
      setResultData2(null);
      return;
    }

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      handleTranslate();
    }, 400);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [sourceText, sourceLang, targetLang, targetLang2, selectedEngine, domain, tone, isSplitCompare]);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsLoading(true);

    try {
      const res1 = await translateText(sourceText, sourceLang, targetLang, selectedEngine, domain, tone);
      setResultData(res1);
      setTranslatedText(res1.translatedText);

      onSaveHistory({
        sourceLang: res1.detectedLang || sourceLang,
        targetLang,
        sourceText,
        translatedText: res1.translatedText,
        engine: res1.engineUsed,
        domain,
      });

      if (isSplitCompare) {
        const res2 = await translateText(sourceText, sourceLang, targetLang2, selectedEngine, domain, tone);
        setResultData2(res2);
        setTranslatedText2(res2.translatedText);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === 'auto') {
      const detected = resultData?.detectedLang || 'en';
      setSourceLang(targetLang);
      setTargetLang(detected);
    } else {
      const temp = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(temp);
    }
    setSourceText(translatedText);
  };

  const speakText = (text: string, langCode: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode === 'auto' ? 'en-US' : langCode;
    utterance.rate = speechSpeed;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const matchingVoice = voices.find(
        (v) =>
          v.lang.startsWith(langCode) &&
          (voiceGender === 'female'
            ? v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('google')
            : v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('david'))
      );
      if (matchingVoice) utterance.voice = matchingVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = sourceLang === 'auto' ? 'en-US' : sourceLang;

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('');
      setSourceText(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const downloadAsFile = (content: string, ext: 'txt' | 'md') => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `translation-${Date.now()}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Domain & Tone Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-white/10 shadow-lg">
        
        {/* Domain Selection */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" /> Domain:
          </span>
          {(
            [
              'general',
              'medical',
              'legal',
              'programming',
              'business',
              'scientific',
              'technical',
              'social',
            ] as TranslationDomain[]
          ).map((d) => (
            <button
              key={d}
              onClick={() => setDomain(d)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition-all ${
                domain === d
                  ? 'bg-indigo-600/80 text-white shadow-md border border-indigo-400/30 backdrop-blur-md'
                  : 'glass text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Tone & Split View Toggles */}
        <div className="flex items-center gap-3">
          
          {/* Tone Selector */}
          <div className="flex items-center gap-1 glass px-2.5 py-1 rounded-lg text-xs border border-white/10">
            <span className="text-slate-400 font-medium">Tone:</span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as TranslationTone)}
              className="bg-transparent font-bold text-slate-200 focus:outline-none cursor-pointer capitalize"
            >
              <option value="natural" className="bg-slate-900 text-slate-100">Natural</option>
              <option value="formal" className="bg-slate-900 text-slate-100">Formal Executive</option>
              <option value="informal" className="bg-slate-900 text-slate-100">Informal Casual</option>
              <option value="slang" className="bg-slate-900 text-slate-100">Slang & Idioms</option>
              <option value="poetic" className="bg-slate-900 text-slate-100">Poetic & Artistic</option>
              <option value="simplified" className="bg-slate-900 text-slate-100">Simplified (Plain)</option>
            </select>
          </div>

          {/* Multi-Target Split Compare Toggle */}
          <button
            onClick={() => setIsSplitCompare(!isSplitCompare)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              isSplitCompare
                ? 'bg-purple-600/80 text-white shadow-md border border-purple-400/30 backdrop-blur-md'
                : 'glass text-slate-300 hover:bg-white/10'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>{isSplitCompare ? 'Split View Active' : 'Compare 2 Languages'}</span>
          </button>
        </div>
      </div>

      {/* Main Translation Workbench Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
        
        {/* SOURCE TEXT BOX (Span 6 or 4) */}
        <div className={`${isSplitCompare ? 'lg:col-span-4' : 'lg:col-span-6'} flex flex-col rounded-2xl glass-card border border-white/10 shadow-xl overflow-hidden transition-all backdrop-blur-xl`}>
          
          {/* Source Header Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="bg-slate-900/80 border border-white/15 text-slate-100 font-semibold text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                    {lang.flag} {lang.name} {lang.code !== 'auto' ? `(${lang.nativeName})` : ''}
                  </option>
                ))}
              </select>

              {resultData?.detectedLang && sourceLang === 'auto' && (
                <span className="text-xs text-indigo-300 font-medium bg-indigo-500/20 px-2 py-0.5 rounded-md border border-indigo-400/30 backdrop-blur-md">
                  Detected: {LANGUAGES.find((l) => l.code === resultData.detectedLang)?.name || resultData.detectedLang}
                </span>
              )}
            </div>

            <button
              onClick={toggleSpeechRecognition}
              className={`p-2 rounded-full transition-all ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
              title={isListening ? 'Stop Listening' : 'Voice Input (Speech to Text)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* Source Text Area */}
          <div className="relative flex-1 min-h-[260px] p-4">
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Type, paste, or speak text to translate instantly..."
              className="w-full h-full min-h-[220px] bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 text-lg leading-relaxed font-sans"
              maxLength={100000}
            />

            {sourceText && (
              <div className="absolute bottom-3 right-4 flex items-center gap-2">
                <span className="text-xs text-slate-400">{sourceText.length} chars</span>
                <button
                  onClick={() => setSourceText('')}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Source Footer Actions */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800/60 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakText(sourceText, sourceLang)}
                disabled={!sourceText}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                title="Listen Source Audio"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              {resultData?.pronunciation?.sourceIpa && (
                <span className="font-mono text-indigo-500 text-[11px]">
                  IPA: /{resultData.pronunciation.sourceIpa}/
                </span>
              )}
            </div>

            <button
              onClick={swapLanguages}
              className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Swap</span>
            </button>
          </div>
        </div>

        {/* TARGET TEXT BOX 1 */}
        <div className={`${isSplitCompare ? 'lg:col-span-4' : 'lg:col-span-6'} flex flex-col rounded-2xl glass-card border border-white/10 shadow-xl overflow-hidden transition-all backdrop-blur-xl`}>
          
          {/* Target Header Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-slate-900/80 border border-white/15 text-slate-100 font-semibold text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LANGUAGES.filter((l) => l.code !== 'auto').map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                  {lang.flag} {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              {resultData?.engineUsed && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md flex items-center gap-1">
                  <Zap className="w-3 h-3 text-emerald-400" />
                  {resultData.engineUsed.toUpperCase()} ({resultData.processingTimeMs}ms)
                </span>
              )}

              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-400 hover:text-amber-400'
                }`}
                title="Star / Favorite Translation"
              >
                <Star className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Target Output Content */}
          <div className="relative flex-1 min-h-[260px] p-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
                <span className="text-sm font-medium animate-pulse">Neural Translation Engine Synthesizing...</span>
              </div>
            ) : translatedText ? (
              <div className="w-full h-full text-slate-900 dark:text-slate-50 text-lg leading-relaxed font-sans whitespace-pre-wrap select-text">
                {translatedText}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                <Globe className="w-10 h-10 stroke-1 opacity-50" />
                <span className="text-sm">Translation preview will appear here in real time...</span>
              </div>
            )}
          </div>

          {/* Target Footer Actions */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-white/40 dark:bg-slate-800/40 border-t border-slate-200/50 dark:border-slate-800/60 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakText(translatedText, targetLang)}
                disabled={!translatedText}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400 disabled:opacity-40"
                title="Listen Translation Audio"
              >
                <Volume2 className="w-4 h-4" />
              </button>

              {/* TTS Speed & Gender Controls */}
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 text-[11px]">
                <button
                  onClick={() => setVoiceGender(voiceGender === 'female' ? 'male' : 'female')}
                  className="font-bold uppercase text-slate-600 dark:text-slate-300"
                >
                  {voiceGender}
                </button>
                <span className="text-slate-400">•</span>
                <select
                  value={speechSpeed}
                  onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
                  className="bg-transparent font-medium cursor-pointer focus:outline-none"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1.0x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                </select>
              </div>

              {resultData?.pronunciation?.targetIpa && (
                <span className="font-mono text-slate-400 text-[11px] hidden lg:inline">
                  IPA: /{resultData.pronunciation.targetIpa}/
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadAsFile(translatedText, 'txt')}
                disabled={!translatedText}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                title="Download TXT"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => copyToClipboard(translatedText)}
                disabled={!translatedText}
                className="flex items-center gap-1 font-semibold px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* TARGET TEXT BOX 2 (Only when Split Compare is Active) */}
        {isSplitCompare && (
          <div className="lg:col-span-4 flex flex-col rounded-2xl bg-purple-50/60 dark:bg-slate-900/90 amoled:bg-zinc-900/90 border border-purple-200 dark:border-slate-800 shadow-md overflow-hidden transition-all">
            <div className="flex items-center justify-between px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-b border-slate-200/60 dark:border-slate-800">
              <select
                value={targetLang2}
                onChange={(e) => setTargetLang2(e.target.value)}
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm rounded-lg px-3 py-1.5 focus:outline-none"
              >
                {LANGUAGES.filter((l) => l.code !== 'auto').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>

              <span className="text-xs font-bold text-purple-600 dark:text-purple-400">Target #2</span>
            </div>

            <div className="relative flex-1 min-h-[260px] p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-full text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin text-purple-500" />
                </div>
              ) : (
                <div className="w-full h-full text-slate-900 dark:text-slate-50 text-lg leading-relaxed whitespace-pre-wrap">
                  {translatedText2 || 'Target 2 output stream...'}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 bg-white/40 dark:bg-slate-800/40 border-t border-slate-200/50 dark:border-slate-800 text-xs text-slate-500">
              <button
                onClick={() => speakText(translatedText2, targetLang2)}
                disabled={!translatedText2}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-purple-600"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => copyToClipboard(translatedText2)}
                disabled={!translatedText2}
                className="px-2.5 py-1 rounded bg-purple-100 dark:bg-purple-950 text-purple-600 font-semibold"
              >
                Copy #2
              </button>
            </div>
          </div>
        )}

      </div>

      {/* AI Assistant Quick Tool Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl glass-card-accent border border-indigo-500/30 text-white shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
          <span className="font-bold text-sm">Smart AI Copilot:</span>
          <span className="text-xs text-indigo-200 hidden sm:inline">Enhance, analyze, or refine translation instantly</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenAIAssistant('grammar', sourceText || translatedText)}
            disabled={!sourceText && !translatedText}
            className="px-3 py-1.5 rounded-lg glass hover:bg-white/20 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
          >
            ✨ Fix Grammar
          </button>
          <button
            onClick={() => onOpenAIAssistant('explain', sourceText || translatedText)}
            disabled={!sourceText && !translatedText}
            className="px-3 py-1.5 rounded-lg glass hover:bg-white/20 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
          >
            💡 Explain Nuances
          </button>
          <button
            onClick={() => onOpenAIAssistant('rewrite', sourceText || translatedText)}
            disabled={!sourceText && !translatedText}
            className="px-3 py-1.5 rounded-lg glass hover:bg-white/20 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
          >
            ✍️ Rewrite Tones
          </button>
          <button
            onClick={() => onOpenAIAssistant('summarize', sourceText || translatedText)}
            disabled={!sourceText && !translatedText}
            className="px-3 py-1.5 rounded-lg glass hover:bg-white/20 text-xs font-semibold border border-white/10 transition-all disabled:opacity-40"
          >
            📝 Summarize
          </button>
          <button
            onClick={() => onOpenAIAssistant('dictionary', sourceText || translatedText)}
            disabled={!sourceText && !translatedText}
            className="px-3 py-1.5 rounded-lg bg-amber-500/90 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all disabled:opacity-40 shadow-md backdrop-blur-md"
          >
            📖 Full Dictionary
          </button>
        </div>
      </div>

      {/* Rich Dictionary Lookup Card (Rendered if available) */}
      {resultData?.dictionary && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-baseline gap-3">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white capitalize">
                {resultData.dictionary.word}
              </h3>
              <span className="text-sm font-semibold italic text-indigo-500">
                {resultData.dictionary.pos}
              </span>
              {resultData.dictionary.phonetic && (
                <span className="text-xs font-mono text-slate-400">
                  /{resultData.dictionary.phonetic}/
                </span>
              )}
            </div>
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              Dictionary Insight
            </span>
          </div>

          <p className="text-slate-700 dark:text-slate-200 font-medium">
            <span className="font-bold text-slate-900 dark:text-slate-100">Definition: </span>
            {resultData.dictionary.definition}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {resultData.dictionary.synonyms.length > 0 && (
              <div>
                <span className="text-xs font-bold uppercase text-slate-400">Synonyms:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {resultData.dictionary.synonyms.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-xs bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-200 dark:border-emerald-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {resultData.dictionary.examples.length > 0 && (
              <div>
                <span className="text-xs font-bold uppercase text-slate-400">Usage Examples:</span>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 mt-1 space-y-1">
                  {resultData.dictionary.examples.map((ex, idx) => (
                    <li key={idx} className="italic">
                      "{ex}"
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
