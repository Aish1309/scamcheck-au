import categories from '../data/categories.json';
import { SENDER_OPTIONS } from './config';

const CATEGORY_IDS = new Set(['general', ...categories.map((category) => category.id)]);

export function validateAnalyseRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, code: 'INVALID_REQUEST', message: 'We could not read that request. Please try again.' };
  }

  if (typeof body.text !== 'string' || !body.text.trim()) {
    return { ok: false, code: 'EMPTY_INPUT', message: 'Please paste a message or upload a screenshot.' };
  }

  if (body.text.length > 4000) {
    return { ok: false, code: 'MESSAGE_TOO_LONG', message: 'That message is quite long. Please paste just the suspicious part (under 4,000 characters).' };
  }

  const allowedSenders = new Set(SENDER_OPTIONS.map((option) => option.value));
  const claimedSender = body.claimedSender ?? 'unknown';
  if (typeof claimedSender !== 'string' || !allowedSenders.has(claimedSender)) {
    return { ok: false, code: 'INVALID_SENDER', message: 'Please choose a valid sender option and try again.' };
  }

  return { ok: true, claimedSender };
}

export function validateAIResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Response must be an object.' };
  }

  const requiredKeys = ['category', 'extraRedFlags', 'summary', 'aiRiskScore'];
  const keys = Object.keys(value);
  if (keys.length !== requiredKeys.length || requiredKeys.some((key) => !Object.hasOwn(value, key))) {
    return { ok: false, error: 'Response has missing or unexpected properties.' };
  }

  if (typeof value.category !== 'string' || !CATEGORY_IDS.has(value.category)) {
    return { ok: false, error: 'Unknown category.' };
  }

  if (!Array.isArray(value.extraRedFlags) || value.extraRedFlags.length > 5) {
    return { ok: false, error: 'Invalid extra red flags.' };
  }

  for (const flag of value.extraRedFlags) {
    if (!flag || typeof flag !== 'object' || Array.isArray(flag)) {
      return { ok: false, error: 'Invalid red flag item.' };
    }
    const flagKeys = Object.keys(flag);
    if (
      flagKeys.length !== 2 || !Object.hasOwn(flag, 'label') || !Object.hasOwn(flag, 'explanation') ||
      typeof flag.label !== 'string' || typeof flag.explanation !== 'string' ||
      !flag.label.trim() || !flag.explanation.trim() || flag.label.length > 100 || flag.explanation.length > 300
    ) {
      return { ok: false, error: 'Invalid red flag item.' };
    }
  }

  if (typeof value.summary !== 'string' || !value.summary.trim() || value.summary.length > 500) {
    return { ok: false, error: 'Invalid summary.' };
  }

  if (!Number.isInteger(value.aiRiskScore) || value.aiRiskScore < 0 || value.aiRiskScore > 100) {
    return { ok: false, error: 'Invalid AI risk score.' };
  }

  return {
    ok: true,
    data: {
      category: value.category,
      extraRedFlags: value.extraRedFlags.map((flag) => ({
        label: flag.label.trim(),
        explanation: flag.explanation.trim()
      })),
      summary: value.summary.trim(),
      aiRiskScore: value.aiRiskScore
    }
  };
}
