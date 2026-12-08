export const GROQ_CONFIG = {
  apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
  apiKey: process.env.GROQ_API_KEY,
  analysisModel: process.env.GROQ_ANALYSIS_MODEL || 'openai/gpt-oss-120b',
  fallbackModel: process.env.GROQ_FALLBACK_MODEL || 'openai/gpt-oss-20b',
  visionModel: process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b',
  guardModel: process.env.GROQ_GUARD_MODEL || 'meta-llama/llama-prompt-guard-2-86m',
  timeoutMs: Number(process.env.GROQ_TIMEOUT_MS || 15000),
  maxCompletionTokens: 900
};

export const LIMITS = {
  messageCharacters: 4000,
  extractedUrls: 20,
  imagesPerRequest: 1,
  imageBytes: 5 * 1024 * 1024
};

export const VERDICT_THRESHOLDS = {
  fine: 30,
  suspicious: 65,
  likelyScam: 66
};

export const SCORE_WEIGHTS = {
  rules: 0.6,
  ai: 0.4
};

export const OVERRIDE_SCORE = {
  likelyScam: 66,
  probablyFine: 30
};

export const SENDER_OPTIONS = [
  { value: 'unknown', label: 'Not sure' },
  { value: 'bank', label: 'A bank' },
  { value: 'australia-post', label: 'Australia Post' },
  { value: 'government', label: 'Government' },
  { value: 'family', label: 'Family' },
  { value: 'employer', label: 'Boss / employer' }
];

export const CLAIMED_SENDER_GROUPS = {
  bank: ['commbank', 'nab', 'anz', 'westpac'],
  'australia-post': ['australia-post'],
  government: ['mygov', 'ato', 'services-australia'],
  family: [],
  employer: []
};

export const SUSPICIOUS_TLDS = [
  'top', 'xyz', 'click', 'buzz', 'icu', 'shop', 'work', 'rest',
  'support', 'live', 'monster', 'zip', 'mov', 'fit', 'gq', 'tk', 'ml', 'cf'
];

export const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
  'buff.ly', 'cutt.ly', 'rebrand.ly', 'shorturl.at', 'rb.gy', 'lnkd.in'
];
