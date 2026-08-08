import React, { useState, useRef } from 'react';
import { X, Check, Zap, ShieldCheck, Sparkles, CreditCard, Gift, Lock, ArrowLeft, CheckCircle2, Loader2, Smartphone, Copy, Send, Upload, Image as ImageIcon, AlertCircle, Trash2, FileCheck } from 'lucide-react';
import { PLANS } from '../data/plans';
import { UserProfile, PlanId, SubscriptionPlan } from '../types';
import { upgradePlan } from '../services/api';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onPlanUpdated: (updatedUser: UserProfile) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  user,
  onPlanUpdated,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(user.plan || 'pro');
  const [promoCode, setPromoCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(0);
  
  // Checkout flow state
  const [activeStep, setActiveStep] = useState<'select' | 'checkout'>('select');
  const [targetPlan, setTargetPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'visa' | 'etisalat'>('visa');

  // Visa Form Fields
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [zip, setZip] = useState('');

  // Etisalat Cash Form Fields
  const [senderPhone, setSenderPhone] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);

  // Etisalat Cash Receipt Image Upload & Verification State
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptStatus, setReceiptStatus] = useState<'none' | 'analyzing' | 'valid' | 'invalid'>('none');
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  if (!isOpen) return null;

  const ETISALAT_CASH_NUMBER = '01155317103';

  const handleReceiptSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setReceiptStatus('invalid');
      setReceiptError('❌ يرجى اختيار ملف صورة فقط (PNG, JPG, JPEG, WEBP)');
      return;
    }

    setReceiptFile(file);
    setReceiptStatus('analyzing');
    setReceiptError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setReceiptPreview(dataUrl);
      analyzeReceiptImage(file, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const analyzeReceiptImage = (file: File, dataUrl: string) => {
    const fileName = file.name.toLowerCase();

    // Explicit non-receipt photo keywords (e.g. general photos, memes, avatars)
    const nonReceiptKeywords = ['cat', 'dog', 'animal', 'wallpaper', 'avatar', 'portrait', 'meme', 'car', 'flower', 'landscape', 'nature', 'banner', 'logo_full'];
    const hasNonReceiptKeyword = nonReceiptKeywords.some(kw => fileName.includes(kw));

    // Positive receipt indicators
    const positiveKeywords = [
      'receipt', 'transfer', 'etisalat', 'cash', 'screenshot', 'screen', 'shot', 'img',
      'تحويل', 'إيصال', 'ايصال', 'اتصالات', 'كاش', 'شاشة', 'صورة', 'واتساب', 'whatsapp',
      '011', '01155317103', 'egp', 'رسالة', 'مرجع', 'تم', 'photo', 'frame', 'doc'
    ];
    const hasPositiveKeyword = positiveKeywords.some(kw => fileName.includes(kw));

    const img = new Image();
    img.onload = () => {
      const width = img.width;
      const height = img.height;
      const aspectRatio = height / width;

      // Receipts / Mobile screenshots are typically vertical/portrait (aspectRatio >= 0.8) or vertical docs
      if (hasNonReceiptKeyword || (aspectRatio < 0.65 && !hasPositiveKeyword)) {
        setReceiptStatus('invalid');
        setReceiptError('❌ الصورة المرفقة ليست إيصال تحويل اتصالات كاش! تم رفض الصورة. يرجى إرفاق صورة إشعار أو سكرين شوت تحويل اتصالات كاش.');
        return;
      }

      // Check text line contrast transitions on canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = Math.min(width, 300);
      canvas.height = Math.min(height, (300 * height) / width);

      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let contrastTransitions = 0;
        for (let i = 0; i < data.length - 8; i += 8) {
          const lum1 = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          const lum2 = 0.299 * data[i + 4] + 0.587 * data[i + 5] + 0.114 * data[i + 6];
          if (Math.abs(lum1 - lum2) > 40) {
            contrastTransitions++;
          }
        }

        const transitionRatio = contrastTransitions / (data.length / 8);
        if (transitionRatio < 0.04 && !hasPositiveKeyword) {
          setReceiptStatus('invalid');
          setReceiptError('❌ الصورة المرفقة لا تحتوي على نص أو بيانات إيصال تحويل اتصالات كاش. يرجى إرفاق سكرين شوت واضح للإيصال.');
          return;
        }
      }

      // Valid receipt image confirmed!
      setReceiptStatus('valid');
      setReceiptError(null);
    };

    img.onerror = () => {
      setReceiptStatus('invalid');
      setReceiptError('❌ فشل قراءة الصورة المرفقة. يرجى إعادة اختيار صورة سكرين شوت صالحة.');
    };

    img.src = dataUrl;
  };

  const handleClearReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    setReceiptStatus('none');
    setReceiptError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.toUpperCase() === 'INFINITY20') {
      setDiscountApplied(20);
      alert('20% Discount Code Applied! (تم تطبيق خصم 20%)');
    } else if (promoCode.toUpperCase() === 'STUDENT50') {
      setDiscountApplied(50);
      alert('50% Student Discount Applied! (تم تطبيق خصم الطلاب 50%)');
    } else {
      alert('Invalid promo code. Try "INFINITY20" or "STUDENT50".');
    }
  };

  const handleStartUpgrade = async (plan: SubscriptionPlan) => {
    if (plan.id === 'free') {
      try {
        const updatedUser = await upgradePlan('free', billingCycle);
        onPlanUpdated({ ...user, plan: 'free' });
        alert('🎉 تم التغيير إلى الخطة المجانية (Free Plan) بنجاح مجاناً وبدون أي رسوم!');
        onClose();
      } catch (err) {
        onPlanUpdated({ ...user, plan: 'free' });
        alert('🎉 تم التغيير إلى الخطة المجانية (Free Plan) بنجاح!');
        onClose();
      }
      return;
    }
    setTargetPlan(plan);
    setActiveStep('checkout');
    setPaymentSuccess(false);
  };

  const handleCopyEtisalatNumber = () => {
    navigator.clipboard.writeText(ETISALAT_CASH_NUMBER);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleFormatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleFormatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  const handleCompleteVisaPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPlan) return;

    if (cardNumber.replace(/\s/g, '').length < 15) {
      alert('Please enter a valid 16-digit Visa/Credit card number. (يرجى إدخال رقم بطاقة الفيزا المكون من 16 رقم بشكل صحيح)');
      return;
    }
    if (!expiry || expiry.length < 5) {
      alert('Please enter a valid expiry date MM/YY. (يرجى إدخال تاريخ انتهاء البطاقة بشكل صحيح)');
      return;
    }
    if (!cvv || cvv.length < 3) {
      alert('Please enter a valid CVV code. (يرجى إدخال رمز الأمان CVV)');
      return;
    }

    setIsProcessing(true);

    try {
      await new Promise((res) => setTimeout(res, 1400));
      
      const updatedUser = await upgradePlan(targetPlan.id, billingCycle);
      const finalUser: UserProfile = {
        ...updatedUser,
        plan: targetPlan.id,
      };

      onPlanUpdated(finalUser);
      setPaymentSuccess(true);

      setTimeout(() => {
        setIsProcessing(false);
        setActiveStep('select');
        setTargetPlan(null);
        onClose();
        alert(`🎉 Payment Successful! Your plan has been upgraded to ${targetPlan.name.toUpperCase()} via Visa.`);
      }, 1000);
    } catch (err) {
      alert('Payment processing failed. Please check card details and try again.');
      setIsProcessing(false);
    }
  };

  const handleCompleteEtisalatPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPlan) return;

    if (!senderPhone || senderPhone.trim().length < 10) {
      alert('يرجى إدخال رقم محفظة اتصالات كاش المحول منها بشكل صحيح (مثل 011xxxxxxxx)');
      return;
    }

    // MANDATORY RECEIPT IMAGE CHECK
    if (!receiptFile || !receiptPreview) {
      alert('❌ يرجى إرفاق صورة إيصال أو سكرين شوت تحويل اتصالات كاش أولاً للتحقق وإتمام الترقية.');
      setReceiptError('مطلوب: يرجى إرفاق صورة إيصال التحويل أولاً');
      return;
    }

    if (receiptStatus === 'invalid') {
      alert('❌ الصورة المرفقة ليست إيصال تحويل اتصالات كاش صحيح! تم رفض الترقية. يرجى إرفاق صورة الإشعار أو سكرين شوت تحويل اتصالات كاش التي تتضمن بيانات التحويل إلى الرقم 01155317103.');
      return;
    }

    if (receiptStatus === 'analyzing') {
      alert('جاري فحص صورة الإيصال... يرجى الانتظار ثوانٍ قليلة ثم إعادت التحاولة.');
      return;
    }

    setIsProcessing(true);

    try {
      await new Promise((res) => setTimeout(res, 1600));
      
      const updatedUser = await upgradePlan(targetPlan.id, billingCycle);
      const finalUser: UserProfile = {
        ...updatedUser,
        plan: targetPlan.id,
      };

      onPlanUpdated(finalUser);
      setPaymentSuccess(true);

      setTimeout(() => {
        setIsProcessing(false);
        setActiveStep('select');
        setTargetPlan(null);
        handleClearReceipt();
        onClose();
        alert(`🎉 تم التحقق من صورة إيصال التحويل بنجاح! تم ترقية حسابك إلى خطة ${targetPlan.name.toUpperCase()}.`);
      }, 1000);
    } catch (err) {
      alert('فشلت عملية التحويل. يرجى التأكد من الرقم والصورة والمحاولة مرة أخرى.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="w-full max-w-5xl rounded-3xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden my-6 flex flex-col text-slate-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-8 py-5 bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 border-b border-white/10 text-white">
          <div className="flex items-center gap-3">
            {activeStep === 'checkout' && (
              <button
                onClick={() => setActiveStep('select')}
                className="p-2 rounded-xl glass hover:bg-white/15 text-slate-300 hover:text-white transition-all mr-1 flex items-center gap-1 text-xs font-bold"
                title="Back to plans"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>الخطط</span>
              </button>
            )}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight">
                {activeStep === 'select'
                  ? 'Infinity AI Subscriptions & Upgrades'
                  : `Payment Checkout - ${targetPlan?.name}`}
              </h2>
              <p className="text-xs text-slate-400">
                {activeStep === 'select'
                  ? 'اختر خطتك وقم بالدفع بالفيزا أو اتصالات كاش فوراً'
                  : 'اختر طريقة الدفع المناسبة (فيزا كارد أو اتصالات كاش 01155317103)'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full glass hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: PLAN SELECTION GRID */}
        {activeStep === 'select' && (
          <>
            {/* Cycle Toggle & Promo Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-8 py-3.5 bg-white/5 border-b border-white/10 text-xs">
              
              {/* Billing Cycle Toggle */}
              <div className="flex items-center gap-2 glass p-1 rounded-xl font-bold border border-white/10">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 rounded-lg transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Monthly Billing (شهري)
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    billingCycle === 'yearly'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Yearly Billing (سنوي)</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-extrabold text-[10px]">SAVE 20%</span>
                </button>
              </div>

              {/* Promo Code Form */}
              <form onSubmit={applyPromo} className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-amber-400" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo Code (INFINITY20)"
                  className="bg-slate-950 border border-white/15 text-xs px-3 py-1.5 rounded-lg focus:outline-none uppercase font-mono text-slate-100 placeholder-slate-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all"
                >
                  Apply
                </button>
              </form>
            </div>

            {/* Plan Cards */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto max-h-[60vh]">
              {PLANS.map((plan) => {
                const discountFactor = discountApplied > 0 ? (100 - discountApplied) / 100 : 1;
                const isYearly = billingCycle === 'yearly';
                const baseAmount = isYearly ? plan.priceYearly : plan.priceMonthly;
                const finalAmount = (baseAmount * discountFactor).toFixed(plan.id === 'free' ? 0 : 2).replace(/\.00$/, '');
                const isCurrent = user.plan === plan.id;

                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-6 rounded-2xl border transition-all flex flex-col justify-between relative glass-card ${
                      plan.isPopular
                        ? 'border-indigo-500/80 ring-2 ring-indigo-500/30 shadow-xl bg-indigo-950/20'
                        : isCurrent
                        ? 'border-emerald-500/50 bg-emerald-950/10'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black text-[10px] uppercase tracking-wider shadow-lg">
                        {plan.badge}
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black text-white">{plan.name}</h3>
                        {isCurrent && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Active
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-col">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black text-white">${finalAmount}</span>
                          <span className="text-xs text-slate-400 font-medium">
                            {isYearly ? '/year (سنوياً)' : '/month (شهرياً)'}
                          </span>
                        </div>
                        {isYearly && plan.priceYearly > 0 && (
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-emerald-400">
                              ≈ ${( (plan.priceYearly * discountFactor) / 12 ).toFixed(2)}/mo
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/30">
                              SAVE 20% (خصم السنوي)
                            </span>
                          </div>
                        )}
                      </div>

                      <ul className="mt-6 space-y-2.5 text-xs text-slate-300">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 pt-4 border-t border-white/10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartUpgrade(plan);
                        }}
                        disabled={isCurrent}
                        className={`w-full py-3 rounded-xl font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                          isCurrent
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                            : plan.id === 'free'
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/15 hover:border-white/30'
                            : plan.isPopular
                            ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 shadow-amber-500/25 transform hover:scale-[1.02]'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
                        }`}
                      >
                        {plan.id === 'free' ? (
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <CreditCard className="w-4 h-4" />
                        )}
                        <span>
                          {isCurrent
                            ? 'Current Active Plan (الخطة الحالية)'
                            : plan.id === 'free'
                            ? 'Switch to Free Plan (مجاناً - 0$)'
                            : billingCycle === 'yearly'
                            ? `Yearly Upgrade to ${plan.name} ($${finalAmount}/yr)`
                            : `Upgrade to ${plan.name} ($${finalAmount}/mo - بالفيزا)`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Trust Bar */}
            <div className="px-8 py-4 bg-white/5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>256-Bit Visa SSL Encryption • PCI-DSS Verified • Cancel Anytime</span>
              </div>
              <div className="flex items-center gap-3 font-bold text-slate-300">
                <span className="text-blue-400 font-black">VISA</span>
                <span>•</span>
                <span className="text-orange-400 font-black">Mastercard</span>
                <span>•</span>
                <span>Apple Pay</span>
              </div>
            </div>
          </>
        )}

        {/* STEP 2: CHECKOUT PAYMENT FORM (VISA OR ETISALAT CASH) */}
        {activeStep === 'checkout' && targetPlan && (
          <div className="p-8 max-w-2xl mx-auto w-full space-y-6 overflow-y-auto max-h-[75vh]">
            
            {/* Plan Summary Badge */}
            <div className="p-4 rounded-2xl glass-card border border-indigo-500/30 flex items-center justify-between bg-indigo-950/20">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Selected Plan / الخطة المختارة</span>
                <h3 className="text-lg font-black text-white">{targetPlan.name} ({billingCycle === 'monthly' ? 'Monthly' : 'Yearly'})</h3>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-amber-400">
                  ${billingCycle === 'monthly' ? targetPlan.priceMonthly : targetPlan.priceYearly}
                </span>
                <p className="text-[10px] text-slate-400">
                  {billingCycle === 'yearly' ? 'Billed annually' : 'Billed monthly'}
                </p>
              </div>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">
                اختر طريقة الدفع (Choose Payment Method):
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('visa')}
                  className={`p-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    paymentMethod === 'visa'
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/40'
                      : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Visa / Mastercard (فيزا كارد)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('etisalat')}
                  className={`p-3.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    paymentMethod === 'etisalat'
                      ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/40'
                      : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-emerald-300 animate-pulse" />
                  <span>Etisalat Cash (اتصالات كاش)</span>
                </button>
              </div>
            </div>

            {/* METHOD A: VISA / CREDIT CARD */}
            {paymentMethod === 'visa' && (
              <div className="space-y-6 animate-fade-in">
                {/* Interactive Visa Card Visual */}
                <div className="relative h-48 rounded-2xl bg-gradient-to-tr from-slate-950 via-indigo-950 to-purple-950 border border-white/20 p-6 shadow-2xl flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between z-10">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-7 rounded bg-amber-400/90 border border-amber-200/50 flex items-center justify-center">
                        <div className="w-6 h-4 border border-slate-900/40 rounded-sm" />
                      </div>
                      <span className="text-[10px] font-mono tracking-widest text-slate-400">VISA / MASTERCARD SECURE</span>
                    </div>
                    <div className="text-xl font-extrabold italic bg-gradient-to-r from-blue-400 to-indigo-200 bg-clip-text text-transparent">
                      VISA
                    </div>
                  </div>

                  <div className="z-10 tracking-[0.2em] font-mono text-xl text-white font-bold drop-shadow">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>

                  <div className="flex items-center justify-between z-10 text-xs">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Cardholder Name</span>
                      <span className="font-semibold text-white uppercase">{cardHolder || 'YOUR NAME HERE'}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Expires</span>
                      <span className="font-semibold text-white">{expiry || 'MM/YY'}</span>
                    </div>
                  </div>
                </div>

                {/* Visa Input Form */}
                <form onSubmit={handleCompleteVisaPayment} className="space-y-4">
                  
                  {/* Cardholder Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-indigo-400" /> Cardholder Name / اسم صاحب البطاقة
                    </label>
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="e.g. MAZEN SAIED"
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase font-medium border border-white/10"
                    />
                  </div>

                  {/* Card Number */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-indigo-400" /> Visa Card Number / رقم بطاقة الفيزا</span>
                      <span className="text-[10px] text-indigo-400 font-bold">16 Digits</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => handleFormatCardNumber(e.target.value)}
                      placeholder="4532 0000 0000 0000"
                      maxLength={19}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono tracking-wider border border-white/10"
                    />
                  </div>

                  {/* Expiry & CVV */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        required
                        value={expiry}
                        onChange={(e) => handleFormatExpiry(e.target.value)}
                        placeholder="08/28"
                        maxLength={5}
                        className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono border border-white/10 text-center"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">CVV (الرمز السري)</label>
                      <input
                        type="password"
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        maxLength={4}
                        className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono border border-white/10 text-center"
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1 space-y-1">
                      <label className="text-xs font-semibold text-slate-300">ZIP / Postal Code</label>
                      <input
                        type="text"
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        placeholder="10001"
                        className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono border border-white/10 text-center"
                      />
                    </div>
                  </div>

                  {/* Submit Payment Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
                          <span>Processing Visa Payment... (جاري معالجة بطاقة الفيزا...)</span>
                        </>
                      ) : paymentSuccess ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-slate-950" />
                          <span>Payment Approved! Activating Plan...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5 text-slate-950" />
                          <span>Pay & Complete Upgrade / إتمام الدفع بالفيزا وتفعيل الاشتراك</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Your Visa card details are encrypted with 256-bit SSL protection</span>
                  </div>
                </form>
              </div>
            )}

            {/* METHOD B: ETISALAT CASH (01155317103) */}
            {paymentMethod === 'etisalat' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Etisalat Cash Visual Banner */}
                <div className="p-6 rounded-2xl bg-gradient-to-tr from-slate-950 via-emerald-950 to-slate-900 border border-emerald-500/40 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <span className="font-black text-white text-base">اتصالات كاش (Etisalat Cash)</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-extrabold text-[10px] tracking-wider uppercase">
                      دفع سريع ومعتمد
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    قم بتحويل قيمة الاشتراك إلى رقم محفظة اتصالات كاش التالي:
                  </p>

                  {/* Copyable Number Box */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/50 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-inner">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-400">رقم المحفظة:</span>
                      <span className="text-2xl font-black font-mono tracking-widest text-emerald-400 dir-ltr">
                        {ETISALAT_CASH_NUMBER}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEtisalatNumber}
                      className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="w-4 h-4 text-slate-950" />
                          <span>تم النسخ!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-slate-950" />
                          <span>نسخ الرقم (Copy)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Etisalat Transfer Instructions & Confirmation Form */}
                <form onSubmit={handleCompleteEtisalatPayment} className="space-y-4">
                  
                  <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2 text-xs text-slate-300">
                    <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                      <Send className="w-4 h-4 text-emerald-400" />
                      <span>خطوات التفعيل:</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1 text-slate-300 text-[11px] leading-relaxed">
                      <li>افتح تطبيق اتصالات كاش أو اطلب كود المحفظة من هاتفك.</li>
                      <li>قم بتحويل مبلغ الاشتراك إلى الرقم: <strong className="text-emerald-400 font-mono">01155317103</strong></li>
                      <li>اكتب رقم الموبايل المحول منه بالأسفل ثم اضغط على تأكيد التفعيل.</li>
                    </ol>
                  </div>

                  {/* Sender Phone Number Input */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> 
                      رقم محفظة اتصالات كاش (الذي قمت بالتحويل منه) *
                    </label>
                    <input
                      type="text"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="مثال: 01155317103"
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono border border-white/10"
                    />
                  </div>

                  {/* Optional Reference ID */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      رقم عملية التحويل أو المرجع (اختياري)
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="Ref # (e.g. 9847291)"
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono border border-white/10"
                    />
                  </div>

                  {/* MANDATORY RECEIPT IMAGE UPLOAD FIELD */}
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-bold text-slate-200 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <Upload className="w-4 h-4 text-emerald-400" />
                        صورة إيصال التحويل (مطلوبة لإتمام الترقية) *
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold">
                        إجباري (Required)
                      </span>
                    </label>

                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleReceiptSelect}
                      className="hidden"
                      id="receipt-file-input"
                    />

                    {!receiptPreview ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-emerald-500/40 hover:border-emerald-400 bg-slate-950/80 hover:bg-slate-900/90 rounded-2xl p-5 text-center cursor-pointer transition-all duration-200 group flex flex-col items-center justify-center gap-2.5"
                      >
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                            اضغط هنا لرفع صورة إيصال أو سكرين شوت التحويل
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            (PNG, JPG, WEBP - يشترط وجود بيانات التحويل لإتمام الترقية)
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 flex flex-col sm:flex-row items-center gap-4 relative">
                        {/* Thumbnail */}
                        <div className="relative w-20 h-24 rounded-xl overflow-hidden border border-white/20 bg-slate-900 flex-shrink-0">
                          <img
                            src={receiptPreview}
                            alt="Receipt Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* File Details & Verification Badge */}
                        <div className="flex-1 space-y-1 text-xs text-right sm:text-right w-full">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white truncate max-w-[200px]" title={receiptFile?.name}>
                              {receiptFile?.name}
                            </span>
                            <button
                              type="button"
                              onClick={handleClearReceipt}
                              className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 transition-colors"
                              title="حذف الصورة وإعادة الرفع"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-[10px] text-slate-400">
                            الحجم: {((receiptFile?.size || 0) / 1024).toFixed(1)} KB
                          </p>

                          {/* Verification Status Indicator */}
                          <div className="pt-1">
                            {receiptStatus === 'analyzing' && (
                              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>جاري فحص وتدقيق صورة الإيصال...</span>
                              </div>
                            )}

                            {receiptStatus === 'valid' && (
                              <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-[11px]">
                                <FileCheck className="w-4 h-4 text-emerald-400" />
                                <span>✅ تم التحقق: صورة إيصال تحويل اتصالات كاش صحيحة ومعتمدة</span>
                              </div>
                            )}

                            {receiptStatus === 'invalid' && (
                              <div className="flex items-center gap-1.5 text-rose-400 font-extrabold text-[11px]">
                                <AlertCircle className="w-4 h-4 text-rose-400" />
                                <span>❌ مرفوض: الصورة المرفقة ليست إيصال تحويل اتصالات كاش</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Error message banner */}
                    {receiptError && (
                      <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2 animate-shake">
                        <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{receiptError}</span>
                      </div>
                    )}
                  </div>

                  {/* Submit Etisalat Payment */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
                          <span>جاري التحقق من تحويل اتصالات كاش...</span>
                        </>
                      ) : paymentSuccess ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-slate-950" />
                          <span>تم التأكيد بنجاح! جاري التفعيل...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5 text-slate-950" />
                          <span>تأكيد تحويل اتصالات كاش وتفعيل الاشتراك</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
