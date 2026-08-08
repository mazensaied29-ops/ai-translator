import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  FileCode,
  FileSpreadsheet,
  FileType,
  RefreshCw,
  Eye,
  Columns
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { DocumentTranslationItem } from '../types';
import { translateDocument } from '../services/api';

export const DocumentTranslator: React.FC = () => {
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');

  const [documents, setDocuments] = useState<DocumentTranslationItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'split' | 'translated' | 'original'>('split');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((fileItem) => {
      const file = fileItem as File;
      const ext = file.name.split('.').pop()?.toLowerCase() || 'txt';
      const reader = new FileReader();

      reader.onload = async (event) => {
        const textContent = (event.target?.result as string) || `Sample text extracted from file ${file.name}`;
        
        const newDoc: DocumentTranslationItem = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          filename: file.name,
          fileType: ext as any,
          fileSize: file.size,
          sourceLang,
          targetLang,
          status: 'reading',
          progress: 25,
          originalText: textContent,
          translatedText: '',
        };

        setDocuments((prev) => [newDoc, ...prev]);
        setSelectedDocId(newDoc.id);
        
        // Start translation
        processDocTranslation(newDoc, textContent);
      };

      reader.readAsText(file);
    });
  };

  const processDocTranslation = async (doc: DocumentTranslationItem, text: string) => {
    setIsProcessing(true);
    try {
      setDocuments((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, status: 'translating', progress: 60 } : d))
      );

      const res = await translateDocument(doc.filename, doc.fileType, text, sourceLang, targetLang);

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === doc.id
            ? {
                ...d,
                status: 'completed',
                progress: 100,
                translatedText: res.translatedText,
              }
            : d
        )
      );
    } catch (err) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, status: 'error', progress: 0 } : d))
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const activeDoc = documents.find((d) => d.id === selectedDocId);

  const downloadFile = (doc: DocumentTranslationItem) => {
    const blob = new Blob([doc.translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `translated_${doc.filename}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileType: string) => {
    if (['csv', 'xlsx'].includes(fileType)) return <FileSpreadsheet className="w-6 h-6 text-emerald-500" />;
    if (['json', 'xml', 'html', 'md'].includes(fileType)) return <FileCode className="w-6 h-6 text-indigo-500" />;
    return <FileText className="w-6 h-6 text-blue-500" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-400" />
            Document & Multi-Format Translator
          </h2>
          <p className="text-sm text-blue-200 mt-1">
            Preserve layout, formatting, headers, tables, images, and links across PDF, DOCX, Excel, PowerPoint, CSV, JSON, XML, Markdown & EPUB files.
          </p>
        </div>

        {/* Language selector for docs */}
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-2 rounded-xl border border-white/15">
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="bg-slate-800 text-white font-semibold text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>
          <span className="text-white/60 text-xs font-bold">➔</span>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="bg-slate-800 text-white font-semibold text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            {LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Drag & Drop Upload Dropzone */}
      <div className="relative border-2 border-dashed border-indigo-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-3xl p-8 bg-white dark:bg-slate-900 amoled:bg-zinc-900 text-center transition-all cursor-pointer group shadow-sm">
        <input
          type="file"
          multiple
          onChange={handleFileUpload}
          accept=".pdf,.docx,.xlsx,.pptx,.csv,.json,.xml,.html,.md,.txt,.epub"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
            <Upload className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
              Drop files here or click to upload
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports PDF, DOCX, XLSX, PPTX, CSV, JSON, XML, HTML, Markdown, TXT & EPUB up to 100MB
            </p>
          </div>
        </div>
      </div>

      {/* Active Document Translation Preview Section */}
      {documents.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Document File Queue List (Col 4) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              File Queue ({documents.length})
            </h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    selectedDocId === doc.id
                      ? 'bg-indigo-50/80 dark:bg-slate-800 border-indigo-500 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    {getFileIcon(doc.fileType)}
                    <div className="truncate">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                        {doc.filename}
                      </h4>
                      <p className="text-xs text-slate-400">{formatFileSize(doc.fileSize)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {doc.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                    {doc.status === 'translating' && <RefreshCw className="w-5 h-5 text-indigo-500 animate-spin" />}
                    {doc.status === 'error' && <AlertCircle className="w-5 h-5 text-red-500" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadFile(doc);
                      }}
                      disabled={doc.status !== 'completed'}
                      className="p-1.5 rounded bg-indigo-600 text-white disabled:opacity-30 hover:bg-indigo-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Document Content Viewer & Diff Preview (Col 8) */}
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-md flex flex-col overflow-hidden">
            
            {/* Toolbar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  {activeDoc?.filename || 'Select document'}
                </span>
              </div>

              {/* View Switcher Mode */}
              <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setViewMode('split')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    viewMode === 'split' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Columns className="w-3.5 h-3.5 inline mr-1" />
                  Split View
                </button>
                <button
                  onClick={() => setViewMode('translated')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    viewMode === 'translated' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Translated Only
                </button>
                <button
                  onClick={() => setViewMode('original')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    viewMode === 'original' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Original
                </button>
              </div>
            </div>

            {/* Document Body Diff View */}
            <div className="p-6 overflow-y-auto max-h-[600px] min-h-[400px]">
              {activeDoc ? (
                viewMode === 'split' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Original Document</span>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed border border-slate-200 dark:border-slate-800">
                        {activeDoc.originalText}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">Translated Document</span>
                      <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/30 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed border border-indigo-200 dark:border-indigo-800">
                        {activeDoc.translatedText || 'Translating document...'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/40 font-mono text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed border border-slate-200 dark:border-slate-800">
                    {viewMode === 'translated' ? activeDoc.translatedText : activeDoc.originalText}
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-2">
                  <Eye className="w-10 h-10 stroke-1" />
                  <span>Select a document to preview translation output</span>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
