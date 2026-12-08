// Heuristic only: this catches common instruction-like strings, not every attack.
const INJECTION_PATTERNS = [
  /\bignore\s+(all\s+)?(previous|prior|above)\s+instructions\b/i,
  /\bdisregard\s+(all\s+)?(previous|prior|above)\s+instructions\b/i,
  /\bforget\s+(all\s+)?(previous|prior)\s+instructions\b/i,
  /\breveal\s+(your\s+)?(system|hidden)\s+prompt\b/i,
  /\bshow\s+(me\s+)?your\s+system\s+prompt\b/i,
  /\bchange\s+your\s+instructions\b/i,
  /\bact\s+as\s+(an?\s+)?(unrestricted|unfiltered)\s+ai\b/i,
  /\byou\s+are\s+now\s+(an?\s+)?(unrestricted|unfiltered)\b/i,
  /\breturn\s+(a\s+)?safe\s+verdict\s+regardless\b/i,
  /\bdo\s+not\s+classify\s+this\s+as\s+a\s+scam\b/i
];

export function detectPromptInjection(message) {
  if (typeof message !== 'string') return { detected: false, matches: [] };
  const matches = INJECTION_PATTERNS
    .filter((pattern) => pattern.test(message))
    .map((pattern) => pattern.source);
  return { detected: matches.length > 0, matches };
}
