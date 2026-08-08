import React, { useState, useRef } from 'react';
import { X, LogIn, Upload, Camera, Check, User, Mail, Lock, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userData: Partial<UserProfile>) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (!isOpen) return null;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    // Set default initial avatar if none selected
    if (!avatar) {
      setAvatar(PRESET_AVATARS[0]);
    }
    setStep(2);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Could not access camera. Please upload an image or select a preset avatar.');
      setIsCameraActive(false);
    }
  };

  const captureCameraPhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 300;
    canvas.height = videoRef.current.videoHeight || 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setAvatar(dataUrl);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const handleFinalComplete = () => {
    onLoginSuccess({
      name: name || 'Infinity Member',
      email: email || 'user@infinity-translator.ai',
      avatar: avatar || PRESET_AVATARS[0],
      isLoggedIn: true,
    });
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md glass-card rounded-2xl border border-white/15 shadow-2xl overflow-hidden bg-slate-900 text-slate-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <LogIn className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {step === 1 ? 'Login / Create Account' : 'Add Profile Picture'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {step === 1 ? 'Step 1 of 2: Enter details' : 'Step 2 of 2: Upload or select photo'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex h-1 bg-slate-800">
          <div className={`h-full bg-indigo-500 transition-all duration-300 ${step === 1 ? 'w-1/2' : 'w-full'}`} />
        </div>

        <div className="p-6 space-y-6">
          {step === 1 ? (
            /* STEP 1: LOGIN FORM */
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="text-center space-y-1">
                <h4 className="text-lg font-bold text-white">Welcome to Infinity AI</h4>
                <p className="text-xs text-slate-400">Enter your details to log in and access AI features</p>
              </div>

              {/* Name Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-400" /> Full Name / الاسم
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Vance or Mazen Saied"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 border border-white/10"
                />
              </div>

              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-400" /> Email Address / البريد الإلكتروني
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 border border-white/10"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" /> Password / كلمة المرور
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 border border-white/10"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all mt-4"
              >
                <span>Next: Add Profile Picture (التالي: إضافة صورة)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* STEP 2: PROFILE PICTURE UPLOAD */
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <h4 className="text-lg font-bold text-white">Add Your Profile Picture</h4>
                <p className="text-xs text-slate-400">إضافة صورة شخصية للملف الشخصي</p>
              </div>

              {/* Main Avatar Preview */}
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="relative group">
                  <img
                    src={avatar || PRESET_AVATARS[0]}
                    alt="Preview Avatar"
                    className="w-24 h-24 rounded-full object-cover border-4 border-indigo-500/50 shadow-xl shadow-indigo-500/20"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold gap-1"
                  >
                    <Upload className="w-5 h-5" />
                    <span>Change</span>
                  </button>
                </div>
              </div>

              {/* Camera Video View if Active */}
              {isCameraActive && (
                <div className="relative rounded-xl overflow-hidden border border-indigo-500/40 bg-black">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-48 object-cover" />
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                    <button
                      onClick={captureCameraPhoto}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-lg flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" /> Snap Photo
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-semibold text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons: Upload File & Camera */}
              {!isCameraActive && (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-indigo-300 border border-indigo-500/30 transition-all"
                  >
                    <Upload className="w-4 h-4 text-indigo-400" />
                    <span>Upload Image (رفع صورة)</span>
                  </button>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-indigo-300 border border-indigo-500/30 transition-all"
                  >
                    <Camera className="w-4 h-4 text-indigo-400" />
                    <span>Take Photo (كاميرا)</span>
                  </button>
                </div>
              )}

              {/* Preset Avatar Selection */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-400">Or Select a Preset Avatar:</span>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AVATARS.map((url, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setAvatar(url)}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all p-0.5 ${
                        avatar === url ? 'border-indigo-500 ring-2 ring-indigo-500/50 scale-105' : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Preset ${index}`} className="w-full h-12 rounded-lg object-cover" />
                      {avatar === url && (
                        <div className="absolute top-1 right-1 bg-indigo-600 text-white rounded-full p-0.5">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Complete & Skip buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleFinalComplete}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save & Complete (حفظ وتأكيد)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl glass text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
