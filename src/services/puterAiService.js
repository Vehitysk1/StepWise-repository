const MAX_HISTORY_MESSAGES = 8;
const API_URL = '/api/chat';

const FAST_FREE_MODELS = [
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'meta-llama/llama-3.3-70b-instruct:free',
];

export class PuterAuthCancelledError extends Error {
  constructor() {
    super('PUTER_AUTH_CANCELLED');
    this.name = 'PuterAuthCancelledError';
    this.isAuthCancelled = true;
  }
}

export class PuterUnavailableError extends Error {
  constructor() {
    super('PUTER_NOT_LOADED');
    this.name = 'PuterUnavailableError';
  }
}

export function extractText(res) {
  if (typeof res === 'string') return res;
  return res?.choices?.[0]?.message?.content || String(res ?? '');
}

export function cleanJsonString(raw) {
  let text = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  const firstBrace = text.search(/[[{]/);
  if (firstBrace > 0) text = text.slice(firstBrace);
  const lastBrace = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  if (lastBrace !== -1) text = text.slice(0, lastBrace + 1);
  return text;
}

export function parseJsonResponse(raw) {
  const cleaned = cleanJsonString(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    return JSON.parse(cleaned.replace(/,\s*([}\]])/g, '$1'));
  }
}

async function callAI(messages) {
  let lastError = null;

  for (const model of FAST_FREE_MODELS) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        lastError = new Error(`HTTP ${response.status}: ${errText}`);
        continue;
      }

      const data = await response.json();
      const text = extractText(data);
      if (text && text.trim()) return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All free models are temporarily busy. Try again in 10 seconds.');
}

export async function chatWithPuter({ systemPrompt, history }) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-MAX_HISTORY_MESSAGES).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    })),
  ];
  return await callAI(messages);
}

export async function chatJsonWithPuter({ systemPrompt, userPrompt }) {
  const raw = await callAI([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]);
  return parseJsonResponse(raw);
}

export function isPuterLoaded() {
  return true;
}

export default { chatWithPuter, chatJsonWithPuter, extractText, parseJsonResponse };
