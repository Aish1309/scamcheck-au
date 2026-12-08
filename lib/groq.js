import { GROQ_CONFIG } from './config';

export class GroqError extends Error {
  constructor(message, { status = null, code = 'GROQ_ERROR' } = {}) {
    super(message);
    this.name = 'GroqError';
    this.status = status;
    this.code = code;
  }
}

/** The only module allowed to make requests to Groq. */
export async function groqChatCompletion({
  model,
  messages,
  maxTokens = GROQ_CONFIG.maxCompletionTokens,
  jsonMode = true
}) {
  if (!GROQ_CONFIG.apiKey) {
    throw new GroqError('Groq is not configured.', { code: 'CONFIG_MISSING' });
  }

  if (typeof model !== 'string' || !model || !Array.isArray(messages)) {
    throw new GroqError('Invalid Groq request.', { code: 'INVALID_REQUEST' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GROQ_CONFIG.timeoutMs);

  try {
    const response = await fetch(GROQ_CONFIG.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_CONFIG.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.1,
        max_tokens: maxTokens,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        stream: false
      }),
      signal: controller.signal,
      cache: 'no-store'
    });

    // if (!response.ok) {
    //   if (response.status === 429) {
    //     throw new GroqError('Groq rate limit reached.', {
    //       status: 429,
    //       code: 'RATE_LIMITED'
    //     });
    //   }
    //   throw new GroqError('Groq request failed.', {
    //     status: response.status,
    //     code: response.status >= 500 ? 'SERVICE_UNAVAILABLE' : 'PROVIDER_ERROR'
    //   });
    // }

    if (!response.ok) {
  const rateLimitInfo = {
    status: response.status,
    remainingRequests: response.headers.get('x-ratelimit-remaining-requests'),
    remainingTokens: response.headers.get('x-ratelimit-remaining-tokens'),
    resetRequests: response.headers.get('x-ratelimit-reset-requests'),
    resetTokens: response.headers.get('x-ratelimit-reset-tokens')
  };

  if (response.status === 429) {
    console.error('[ScamCheck] Groq rate limit metadata:', rateLimitInfo);

    throw new GroqError('Groq rate limit reached.', {
      status: 429,
      code: 'RATE_LIMITED'
    });
  }

  throw new GroqError('Groq request failed.', {
    status: response.status,
    code: response.status >= 500 ? 'SERVICE_UNAVAILABLE' : 'PROVIDER_ERROR'
  });
}

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new GroqError('Groq returned an unreadable response.', { code: 'INVALID_PROVIDER_RESPONSE' });
    }

    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new GroqError('Groq returned an empty response.', { code: 'EMPTY_RESPONSE' });
    }

    return content;
  } catch (error) {
    if (error instanceof GroqError) throw error;
    if (error?.name === 'AbortError') {
      throw new GroqError('Groq request timed out.', { code: 'TIMEOUT' });
    }
    throw new GroqError('Could not connect to Groq.', { code: 'NETWORK_ERROR' });
  } finally {
    clearTimeout(timeout);
  }
}
