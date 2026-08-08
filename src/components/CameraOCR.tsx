import React, { useState, useRef } from 'react';
import { Camera, Image, RefreshCw, Copy, Check, Sparkles, AlertCircle, Scan } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { processOCRImage } from '../services/api';

export const CameraOCR: React.FC = () => {
  const [targetLang, setTargetLang] = useState('es');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState<{ extractedText: string; translatedText: string; detectedLanguage: string } | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImagePreview(base64);
      runOCR(base64);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Unable to access camera. Please check permissions.');
      setIsCameraActive(false);
    }
  };

  const captureCameraFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setImagePreview(dataUrl);

      // Stop video tracks
      const stream = videoRef.current.srcObject as MediaStream;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setIsCameraActive(false);

      runOCR(dataUrl);
    }
  };

  const runOCR = async (base64Data: string) => {
    setIsScanning(true);
    try {
      const result = await processOCRImage(base64Data, targetLang);
      setOcrResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const copyTranslation = () => {
    if (ocrResult?.translatedText) {
      navigator.clipboard.writeText(ocrResult.translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Scan className="w-7 h-7 text-emerald-400" />
            Live Camera & Image OCR Translator
          </h2>
          <p className="text-sm text-emerald-200 mt-1">
            Scan signs, menus, document photos, handwriting, and screenshots for instant multilingual OCR translation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase text-emerald-200">Target Language:</span>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="bg-slate-800 text-white font-semibold text-xs rounded-lg px-3 py-1.5 focus:outline-none"
          >
            {LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main OCR Camera & Upload Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Camera / Image Input Canvas (Col 6) */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Camera className="w-5 h-5 text-indigo-500" />
              Capture or Select Image
            </h3>

            <div className="flex items-center gap-2">
              {!isCameraActive ? (
                <button
                  onClick={startCamera}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Live Camera
                </button>
              ) : (
                <button
                  onClick={captureCameraFrame}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Scan className="w-3.5 h-3.5" />
                  Snap Frame
                </button>
              )}
            </div>
          </div>

          {/* Canvas or Video view */}
          <div className="relative min-h-[340px] rounded-xl bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-700">
            {isCameraActive ? (
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            ) : imagePreview ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <img src={imagePreview} alt="OCR Target" className="max-h-[380px] object-contain rounded-lg" />
                {isScanning && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-2">
                    <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
                    <span className="text-sm font-bold animate-pulse">Scanning Visual Text Bounding Blocks...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 gap-3">
                <Image className="w-12 h-12 stroke-1 opacity-60" />
                <span className="text-sm">Click Live Camera or Drop Image File below</span>
              </div>
            )}
          </div>

          {/* File input button */}
          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 cursor-pointer bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 font-semibold text-xs">
            <Image className="w-4 h-4 text-indigo-500" />
            <span>Upload Photo / Screenshot File</span>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>

        {/* OCR Translated Result Panel (Col 6) */}
        <div className="lg:col-span-6 flex flex-col rounded-2xl bg-white dark:bg-slate-900 amoled:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              OCR Text Extraction & Translation
            </h3>
            {ocrResult && (
              <button
                onClick={copyTranslation}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Result'}</span>
              </button>
            )}
          </div>

          <div className="space-y-4 flex-1">
            {/* Extracted Original Text */}
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Extracted OCR Text</span>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-sans text-slate-800 dark:text-slate-200 min-h-[100px] border border-slate-200 dark:border-slate-800">
                {ocrResult?.extractedText || 'No image scanned yet...'}
              </div>
            </div>

            {/* Translated Output */}
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">Translated Result ({targetLang.toUpperCase()})</span>
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 text-base font-semibold text-slate-900 dark:text-slate-50 min-h-[140px] border border-emerald-200 dark:border-emerald-800 leading-relaxed">
                {ocrResult?.translatedText || 'Translated result will appear here...'}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
