export type EngineId = 
  | 'auto'
  | 'gemini'
  | 'deepl'
  | 'google'
  | 'microsoft'
  | 'openai'
  | 'libre'
  | 'marian_offline'
  | 'nllb_offline';

export type TranslationDomain =
  | 'general'
  | 'medical'
  | 'legal'
  | 'programming'
  | 'business'
  | 'scientific'
  | 'academic'
  | 'technical'
  | 'gaming'
  | 'social';

export type TranslationTone =
  | 'natural'
  | 'formal'
  | 'informal'
  | 'slang'
  | 'poetic'
  | 'simplified';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  region: 'European' | 'Asian' | 'African' | 'Middle Eastern' | 'Americas' | 'Oceania' | 'Constructed / Ancient';
  direction?: 'ltr' | 'rtl';
  script?: string;
}

export interface DictionaryEntry {
  word: string;
  pos: string;
  phonetic?: string;
  definition: string;
  synonyms: string[];
  antonyms: string[];
  examples: string[];
  collocations?: string[];
  conjugation?: Record<string, string>;
}

export interface TranslationResult {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  detectedLang?: string;
  engineUsed: EngineId;
  fallbackChainUsed?: EngineId[];
  confidence: number;
  alternatives?: string[];
  dictionary?: DictionaryEntry;
  pronunciation?: {
    sourceIpa?: string;
    targetIpa?: string;
  };
  grammarNotes?: string[];
  toneDetected?: string;
  processingTimeMs: number;
}

export interface DocumentTranslationItem {
  id: string;
  filename: string;
  fileType: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'csv' | 'json' | 'xml' | 'html' | 'md' | 'txt' | 'epub';
  fileSize: number;
  sourceLang: string;
  targetLang: string;
  status: 'idle' | 'reading' | 'translating' | 'completed' | 'error';
  progress: number;
  originalText: string;
  translatedText: string;
  downloadUrl?: string;
}

export type PlanId = 'free' | 'basic' | 'pro' | 'ultra' | 'business' | 'enterprise';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  wordLimitDaily: number | 'Unlimited';
  docLimitDaily: number | 'Unlimited';
  features: string[];
  priority: string;
  badge?: string;
  isPopular?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: PlanId;
  billingCycle: 'monthly' | 'yearly';
  renewalDate: string;
  apiKey?: string;
  usageWordsToday: number;
  usageWordsTotal: number;
  documentsTranslated: number;
  activeSessions: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  engine: EngineId;
  isFavorite?: boolean;
  tags?: string[];
  collection?: string;
  domain?: TranslationDomain;
}

export interface OfflineModel {
  id: string;
  name: string;
  sourceLang: string;
  targetLang: string;
  sizeMb: number;
  isDownloaded: boolean;
  downloadProgress: number;
}

export interface AdminStats {
  totalUsers: number;
  activeSubscribers: number;
  totalWordsTranslated: number;
  revenueMonthly: number;
  engineHealth: Record<string, { status: 'healthy' | 'degraded' | 'maintenance'; latencyMs: number }>;
  cpuLoad: number;
  memoryUsage: number;
  recentLogs: { id: string; timestamp: string; level: 'info' | 'warn' | 'error'; message: string }[];
}

export interface CodeTranslationRequest {
  code: string;
  sourceLanguage: string;
  targetLanguage: string;
  explainCode?: boolean;
  translateCommentsOnly?: boolean;
}

export interface CodeTranslationResponse {
  translatedCode: string;
  explanation?: string;
  sourceLanguage: string;
  targetLanguage: string;
}
