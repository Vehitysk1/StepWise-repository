const MAX_HISTORY_MESSAGES = 8;
const API_URL = '/api/chat';

const FAST_FREE_MODELS = [
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'meta-llama/llama-3.3-70b-instruct:free',
];

const VISION_FREE_MODELS = [
  'google/gemma-3-27b-it:free',
  'qwen/qwen2.5-vl-72b-instruct:free',
  'meta-llama/llama-3.2-11b-vision-instruct:free',
  'nvidia/nemotron-nano-12b-v2-vl:free',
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

async function callAI(messages, hasImage = false) {
  let lastError = null;
  const models = hasImage ? VISION_FREE_MODELS : FAST_FREE_MODELS;

  for (const model of models) {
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

  throw lastError || new Error(
    hasImage
      ? 'Free vision models are temporarily busy. Try again in 10 seconds.'
      : 'All free models are temporarily busy. Try again in 10 seconds.'
  );
}

export async function chatWithPuter({ systemPrompt, history, image }) {
  const trimmed = history.slice(-MAX_HISTORY_MESSAGES);
  const messages = [
    { role: 'system', content: systemPrompt },
    ...trimmed.map((m, idx) => {
      const role = m.role === 'assistant' ? 'assistant' : 'user';
      const isLastUser = idx === trimmed.length - 1 && role === 'user';
      if (isLastUser && image) {
        return {
          role: 'user',
          content: [
            { type: 'text', text: m.content || 'Please read and help me solve the homework in this photo.' },
            { type: 'image_url', image_url: { url: image } },
          ],
        };
      }
      return { role, content: m.content };
    }),
  ];
  return await callAI(messages, Boolean(image));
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
