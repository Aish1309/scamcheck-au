import { LIMITS } from './config';

export function sanitiseMessage(value) {
  if (typeof value !== 'string') {
    return { ok: false, code: 'INVALID_INPUT', message: 'Please paste a message or upload a screenshot.' };
  }

  const text = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();

  if (!text) {
    return { ok: false, code: 'EMPTY_INPUT', message: 'Please paste a message or upload a screenshot.' };
  }

  if (text.length > LIMITS.messageCharacters) {
    return { ok: false, code: 'MESSAGE_TOO_LONG', message: 'That message is quite long. Please paste just the suspicious part (under 4,000 characters).' };
  }

  return { ok: true, text };
}
