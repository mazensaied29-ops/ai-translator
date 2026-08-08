import React, { useState } from 'react';
import { Code, Play, Copy, Check, Sparkles, BookOpen, FileCode } from 'lucide-react';
import { translateCode } from '../services/api';
import { CodeTranslationResponse } from '../types';

export const CodeTranslator: React.FC = () => {
  const [sourceLang, setSourceLang] = useState('python');
  const [targetLang, setTargetLang] = useState('typescript');

  const [inputCode, setInputCode] = useState(`def calculate_fibonacci(n):\n    """Calculate fibonacci sequence up to n terms."""\n    if n <= 0:\n        return []\n    elif n == 1:\n        return [0]\n    \n    sequence = [0, 1]\n    while len(sequence) < n:\n        next_val = sequence[-1] + sequence[-2]\n        sequence.append(next_val)\n    return sequence\n\nprint(calculate_fibonacci(10))`);

  const [result, setResult] = useState<CodeTranslationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [explainCode, setExplainCode] = useState(true);
  const [translateCommentsOnly, setTranslateCommentsOnly] = useState(false);

  const handleTranslateCode = async () => {
    if (!inputCode.trim()) return;
    setIsLoading(true);

    try {
      const res = await translateCode(inputCode, sourceLang, targetLang, explainCode, translateCommentsOnly);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyCode = () => {
    if (result?.translatedCode) {
      navigator.clipboard.writeText(result.translatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const PROGRAMMING_LANGUAGES = [
    { id: 'python', name: 'Python' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'typescript', name: 'TypeScript' },
    { id: 'cpp', name: 'C++' },
    { id: 'java', name: 'Java' },
    { id: 'rust', name: 'Rust' },
    { id: 'go', name: 'Go' },
    { id: 'csharp', name: 'C#' },
    { id: 'sql', name: 'SQL' },
    { id: 'swift', name: 'Swift' },
    { id: 'kotlin', name: 'Kotlin' },
    { id: 'php', name: 'PHP' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Code className="w-7 h-7 text-indigo-400" />
            AI Programming Code Translator & Explainer
          </h2>
          <p className="text-sm text-indigo-200 mt-1">
            Convert code across programming languages, translate code comments, preserve syntax logic & generate architectural explanations.
          </p>
        </div>

        <button
          onClick={handleTranslateCode}
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm shadow-lg transition-transform transform active:scale-95 disabled:opacity-50"
        >
          {isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
          <span>{isLoading ? 'Translating Code...' : 'Translate Code'}</span>
        </button>
      </div>

      {/* Mode Toggles */}
      <div className="flex flex-wrap items-center gap-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold">
        <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={explainCode}
            onChange={(e) => setExplainCode(e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
          />
          <span>Include Step-by-Step AI Code Explanation</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={translateCommentsOnly}
            onChange={(e) => setTranslateCommentsOnly(e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
          />
          <span>Translate Code Comments & Docstrings Only</span>
        </label>
      </div>

      {/* Dual Code Workbenches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Source Code Input */}
        <div className="flex flex-col rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 shadow-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase text-indigo-400">Source Language:</span>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="bg-slate-800 text-slate-100 font-bold text-xs rounded-lg px-3 py-1.5 focus:outline-none"
              >
                {PROGRAMMING_LANGUAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs font-mono text-slate-500">{inputCode.length} bytes</span>
          </div>

          <textarea
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            className="w-full h-[360px] p-4 bg-transparent font-mono text-sm leading-relaxed resize-none focus:outline-none text-slate-200"
            spellCheck={false}
          />
        </div>

        {/* Translated Code Output */}
        <div className="flex flex-col rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 shadow-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase text-purple-400">Target Language:</span>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-slate-800 text-slate-100 font-bold text-xs rounded-lg px-3 py-1.5 focus:outline-none"
              >
                {PROGRAMMING_LANGUAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {result && (
              <button
                onClick={copyCode}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>
            )}
          </div>

          <pre className="w-full h-[360px] p-4 bg-transparent font-mono text-sm leading-relaxed overflow-auto text-emerald-400">
            {isLoading
              ? '// Converting code AST & preserving idiomatic logic...'
              : result?.translatedCode || '// Translated code output will appear here...'}
          </pre>
        </div>

      </div>

      {/* Code Explanation Card */}
      {result?.explanation && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-3">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            AI Code Architectural Explanation
          </h3>
          <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
            {result.explanation}
          </div>
        </div>
      )}

    </div>
  );
};
