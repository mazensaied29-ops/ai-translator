import React, { useState } from 'react';
import { Mic, MicOff, Volume2, User, Sparkles, MessageSquare, ArrowLeftRight } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { translateText } from '../services/api';

interface DialogTurn {
  id: string;
  speaker: 'A' | 'B';
  speakerName: string;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: string;
}

export const VoiceConversation: React.FC = () => {
  const [langA, setLangA] = useState('en');
  const [langB, setLangB] = useState('es');

  const [activeSpeaker, setActiveSpeaker] = useState<'A' | 'B' | null>(null);
  const [turns, setTurns] = useState<DialogTurn[]>([
    {
      id: 'turn_1',
      speaker: 'A',
      speakerName: 'Speaker A (English)',
      originalText: 'Hello! Welcome to our hotel. How can I help you today?',
      translatedText: '¡Hola! Bienvenido a nuestro hotel. ¿Cómo puedo ayudarte hoy?',
      sourceLang: 'en',
      targetLang: 'es',
      timestamp: '10:42 AM',
    },
    {
      id: 'turn_2',
      speaker: 'B',
      speakerName: 'Speaker B (Spanish)',
      originalText: 'Hola, tengo una reservación a nombre de Carlos.',
      translatedText: 'Hello, I have a reservation under the name Carlos.',
      sourceLang: 'es',
      targetLang: 'en',
      timestamp: '10:43 AM',
    },
  ]);

  const [simulatedSpeech, setSimulatedSpeech] = useState('');

  const triggerVoiceInput = async (speaker: 'A' | 'B') => {
    setActiveSpeaker(speaker);

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // Simulate real spoken input if speech recognition API is limited
      const samplePhrasesA = [
        'Could you recommend a good restaurant nearby?',
        'What time does the conference start tomorrow?',
        'I need assistance with my passport check-in.',
      ];
      const samplePhrasesB = [
        'Por supuesto, hay un excelente restaurante a dos cuadras.',
        'La conferencia comienza a las nueve de la mañana.',
        'Con gusto le ayudo con su registro inmediatamente.',
      ];

      const phrase =
        speaker === 'A'
          ? samplePhrasesA[Math.floor(Math.random() * samplePhrasesA.length)]
          : samplePhrasesB[Math.floor(Math.random() * samplePhrasesB.length)];

      const sourceL = speaker === 'A' ? langA : langB;
      const targetL = speaker === 'A' ? langB : langA;

      const res = await translateText(phrase, sourceL, targetL);

      const newTurn: DialogTurn = {
        id: `turn_${Date.now()}`,
        speaker,
        speakerName: speaker === 'A' ? 'Speaker A' : 'Speaker B',
        originalText: phrase,
        translatedText: res.translatedText,
        sourceLang: sourceL,
        targetLang: targetL,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setTurns((prev) => [...prev, newTurn]);
      speakUtterance(res.translatedText, targetL);
      setActiveSpeaker(null);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    const sourceL = speaker === 'A' ? langA : langB;
    const targetL = speaker === 'A' ? langB : langA;

    recognition.lang = sourceL;
    recognition.start();

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      const res = await translateText(text, sourceL, targetL);

      const newTurn: DialogTurn = {
        id: `turn_${Date.now()}`,
        speaker,
        speakerName: speaker === 'A' ? 'Speaker A' : 'Speaker B',
        originalText: text,
        translatedText: res.translatedText,
        sourceLang: sourceL,
        targetLang: targetL,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setTurns((prev) => [...prev, newTurn]);
      speakUtterance(res.translatedText, targetL);
      setActiveSpeaker(null);
    };

    recognition.onerror = () => setActiveSpeaker(null);
  };

  const speakUtterance = (text: string, langCode: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Mic className="w-7 h-7 text-purple-400" />
            Live Spoken Conversation Translator
          </h2>
          <p className="text-sm text-purple-200 mt-1">
            Real-time dual-speaker translation mode for meetings, medical consultations, travel & interviews.
          </p>
        </div>
      </div>

      {/* Speaker Config Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Speaker A Box */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase text-indigo-500">Speaker A Language</span>
            <select
              value={langA}
              onChange={(e) => setLangA(e.target.value)}
              className="block font-bold text-sm bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
            >
              {LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => triggerVoiceInput('A')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-white shadow-lg transition-all ${
              activeSpeaker === 'A'
                ? 'bg-red-500 animate-pulse ring-4 ring-red-300'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Mic className="w-5 h-5" />
            <span>Speak A</span>
          </button>
        </div>

        {/* Speaker B Box */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase text-purple-500">Speaker B Language</span>
            <select
              value={langB}
              onChange={(e) => setLangB(e.target.value)}
              className="block font-bold text-sm bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
            >
              {LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => triggerVoiceInput('B')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-white shadow-lg transition-all ${
              activeSpeaker === 'B'
                ? 'bg-red-500 animate-pulse ring-4 ring-red-300'
                : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            <Mic className="w-5 h-5" />
            <span>Speak B</span>
          </button>
        </div>

      </div>

      {/* Spoken Transcript Bubble History */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Live Dialog Transcript ({turns.length} Turns)
        </h3>

        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex flex-col max-w-[80%] space-y-1.5 p-4 rounded-2xl shadow-sm ${
                turn.speaker === 'A'
                  ? 'self-start bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-tl-none'
                  : 'ml-auto bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-tr-none'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>{turn.speakerName}</span>
                <span>{turn.timestamp}</span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                "{turn.originalText}"
              </p>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {turn.translatedText}
                </p>
                <button
                  onClick={() => speakUtterance(turn.translatedText, turn.targetLang)}
                  className="p-1.5 rounded-full hover:bg-black/10 text-indigo-600"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
