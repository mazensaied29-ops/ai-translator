import { SubscriptionPlan } from '../types';

export const PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free Plan',
    priceMonthly: 0,
    priceYearly: 0,
    wordLimitDaily: 5000,
    docLimitDaily: 2,
    priority: 'Standard',
    features: [
      'Unlimited basic text translation',
      'Access to 250+ world languages',
      'Translation history (30 days)',
      'Basic OCR & Camera translation',
      'Basic Voice Translation (10 mins/day)',
      'Standard translation speed',
      'Ads enabled',
      'Community support'
    ]
  },
  {
    id: 'basic',
    name: 'Basic Plan',
    priceMonthly: 9.99,
    priceYearly: 99.99,
    wordLimitDaily: 50000,
    docLimitDaily: 10,
    priority: 'Fast',
    badge: 'Popular for Students',
    features: [
      'Everything in Free',
      'No Ads experience',
      '3x Faster Translation speed',
      'Unlimited OCR & Image scanning',
      'Unlimited Voice translation',
      'AI Grammar & Spelling correction',
      'Document Translation (PDF, Word, Excel)',
      'Cloud Backup & History Sync',
      'Custom UI Themes & Dark Mode'
    ]
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    priceMonthly: 19.99,
    priceYearly: 199.99,
    wordLimitDaily: 'Unlimited',
    docLimitDaily: 'Unlimited',
    priority: 'Priority AI',
    badge: 'Most Popular',
    isPopular: true,
    features: [
      'Everything in Basic',
      'Priority AI Engine clusters',
      'Sub-second response time',
      'Live Spoken Conversation Mode',
      'Website & Full URL Translation',
      'Video Subtitle (SRT/VTT) Translation',
      'Offline AI Models (MarianMT & NLLB)',
      'Neural AI Natural Voices (Male/Female)',
      'Unlimited Translation History & Folders',
      'Developer API Access (50,000 requests/mo)',
      'Advanced Multi-format File Export',
      'Unlimited Registered Devices'
    ]
  },
  {
    id: 'ultra',
    name: 'Ultra Plan',
    priceMonthly: 39.99,
    priceYearly: 399.99,
    wordLimitDaily: 'Unlimited',
    docLimitDaily: 'Unlimited',
    priority: 'Ultra High-Speed',
    badge: 'For Power Users',
    features: [
      'Everything in Pro',
      'Highest Speed Dedicated AI Servers',
      'Early Access to new AI models',
      'Access to ALL AI Models (Gemini, DeepL, OpenAI, Claude)',
      'Real-Time Meeting & Zoom Translator',
      'AI Writing & Tone Assistant (8 Tones)',
      'AI Rewrite & Text Summarizer',
      'AI Proofreading & IPA Phonetic guide',
      'Unlimited Audio & Video translation',
      'Personal Dictionary & Custom Glossary'
    ]
  },
  {
    id: 'business',
    name: 'Business Plan',
    priceMonthly: 79.99,
    priceYearly: 799.99,
    wordLimitDaily: 'Unlimited',
    docLimitDaily: 'Unlimited',
    priority: 'Dedicated Cluster',
    badge: 'For Teams & SMBs',
    features: [
      'Everything in Ultra',
      'Team Management (Up to 25 members)',
      'Role-based permissions (Admin, Editor, Viewer)',
      'Shared Team Workspaces & Folders',
      'Shared Team Dictionary & Translation Memory',
      'Company Centralized Billing',
      'Analytics & AI Token Audit Logs',
      'Unlimited REST & WebSocket API Requests',
      'SSO Login (Google, Microsoft, SAML)'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise Plan',
    priceMonthly: 249.99,
    priceYearly: 2499.99,
    wordLimitDaily: 'Unlimited',
    docLimitDaily: 'Unlimited',
    priority: 'VIP Exclusive',
    badge: 'For Corporations',
    features: [
      'Everything in Business',
      'Dedicated Isolated Private Cloud Servers',
      '99.99% SLA Uptime Guarantee',
      'Custom Fine-Tuned Private AI Models',
      'On-Premise Docker & Air-Gapped Deployment',
      'Unlimited Team Members',
      'Custom Integration & Webhook engineering',
      'White Label Branding & Custom Domain',
      '24/7 Priority Support & Dedicated Account Manager'
    ]
  }
];
