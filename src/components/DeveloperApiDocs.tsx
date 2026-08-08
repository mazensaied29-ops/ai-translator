import React, { useState } from 'react';
import { Cpu, Copy, Check, Terminal, Code, Key, BookOpen } from 'lucide-react';
import { UserProfile } from '../types';

interface DeveloperApiDocsProps {
  user: UserProfile;
}

export const DeveloperApiDocs: React.FC<DeveloperApiDocsProps> = ({ user }) => {
  const [activeLang, setActiveLang] = useState<'curl' | 'python' | 'javascript'>('curl');
  const [copied, setCopied] = useState(false);

  const apiKey = user.apiKey || 'itp_live_9f8a27b31c4e5d6a7b8c9d0e1f2a3b4c';

  const snippets = {
    curl: `curl -X POST https://ai.studio/api/v1/translate \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Hello world! Welcome to Infinity AI Translator Pro.",
    "source_lang": "en",
    "target_lang": "es"
  }'`,

    python: `import requests

url = "https://ai.studio/api/v1/translate"
headers = {
    "Authorization": f"Bearer ${apiKey}",
    "Content-Type": "application/json"
}
payload = {
    "text": "Hello world! Welcome to Infinity AI Translator Pro.",
    "source_lang": "en",
    "target_lang": "es"
}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`,

    javascript: `const response = await fetch("https://ai.studio/api/v1/translate", {
  method: "POST",
  headers: {
    "Authorization": "Bearer ${apiKey}",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    text: "Hello world! Welcome to Infinity AI Translator Pro.",
    source_lang: "en",
    target_lang: "es"
  })
});

const data = await response.json();
console.log(data);`,
  };

  const copySnippet = () => {
    navigator.clipboard.writeText(snippets[activeLang]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Cpu className="w-7 h-7 text-indigo-400" />
            Developer REST & WebSocket API Documentation
          </h2>
          <p className="text-sm text-indigo-200 mt-1">
            Programmatically integrate 250+ language neural translations directly into your mobile, desktop, and web applications.
          </p>
        </div>
      </div>

      {/* Code Snippet Box */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveLang('curl')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeLang === 'curl' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              cURL
            </button>
            <button
              onClick={() => setActiveLang('python')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeLang === 'python' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Python
            </button>
            <button
              onClick={() => setActiveLang('javascript')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeLang === 'javascript' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Node.js / JS
            </button>
          </div>

          <button
            onClick={copySnippet}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-semibold"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        <pre className="p-6 font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed">
          {snippets[activeLang]}
        </pre>
      </div>

    </div>
  );
};
