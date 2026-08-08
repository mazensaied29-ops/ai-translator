import React, { useState, useEffect } from 'react';
import { X, Sparkles, Copy, Check, RefreshCw, BookOpen, Wand2 } from 'lucide-react';
import { requestAIAssistant } from '../services/api';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAction: string;
  initialText: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  initialAction,
  initialText,
}) => {
  const [action, setAction] = useState(initialAction || 'grammar');
  const [inputText, setInputText] = useState(initialText || '');
  const [aiOutput, setAiOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && initialText) {
      setAction(initialAction || 'grammar');
      setInputText(initialText);
      runAITool(initialAction || 'grammar', initialText);
    }
  }, [isOpen, initialAction, initialText]);

  if (!isOpen) return null;

  const runAITool = async (act: string, txt: string) => {
    if (!txt.trim()) return;
    setIsLoading(true);
    try {
      const res = await requestAIAssistant(act as any, txt);
      setAiOutput(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(aiOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-900 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
            <h3 className="font-extrabold text-lg">AI Smart Writing & NLP Copilot</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Tabs */}
        <div className="flex overflow-x-auto gap-2 p-3 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold no-scrollbar">
          {[
            { id: 'grammar', label: '✨ Fix Grammar' },
            { id: 'explain', label: '💡 Explain Nuances' },
            { id: 'rewrite', label: '✍️ Rewrite Tones' },
            { id: 'summarize', label: '📝 Summarize' },
            { id: 'simplify', label: '👶 Simplify Text' },
            { id: 'dictionary', label: '📖 Full Dictionary' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setAction(item.id);
                runAITool(item.id, inputText);
              }}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                action === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Input Box */}
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase text-slate-400">Input Text</span>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full h-24 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 text-sm font-sans focus:outline-none border border-slate-200 dark:border-slate-700"
              placeholder="Enter text to process..."
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => runAITool(action, inputText)}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-md"
            >
              {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>{isLoading ? 'Processing AI Request...' : 'Run AI Processing'}</span>
            </button>
          </div>

          {/* AI Result Output */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-indigo-500">AI Response</span>
              {aiOutput && (
                <button
                  onClick={copyOutput}
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Response'}</span>
                </button>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-sm text-slate-800 dark:text-slate-100 min-h-[160px] whitespace-pre-wrap leading-relaxed border border-slate-200 dark:border-slate-700">
              {isLoading ? (
                <div className="flex items-center justify-center h-32 text-slate-400 gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                  <span>Synthesizing neural NLP insights...</span>
                </div>
              ) : (
                aiOutput || 'Click Run AI Processing to generate response...'
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
