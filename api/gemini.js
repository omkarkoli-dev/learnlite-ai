/**
 * LearnLite AI — Server-Side Gemini API Route (Vercel / Node Serverless)
 * Keeps GEMINI_API_KEY strictly on the server. Validates input, enforces rate
 * limiting, and returns structured JSON for the LearnLite frontend.
 */

const MAX_INPUT_CHARS = 6000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const REQUEST_TIMEOUT_MS = 25000;
const DEFAULT_MODEL = 'gemini-3.8-flash';

const SUPPORTED_MODELS = [
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', tier: 'Recommended' },
  { id: 'gemini-3.7-flash', label: 'Gemini 3.7 Flash', tier: 'High Capability' },
  { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash', tier: 'Balanced' },
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash', tier: 'Standard' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', tier: 'Ultra-Fast' }
];

const ipHits = new Map();

function parseModelJson(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function isRateLimited(ip) {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [key, value] of ipHits) {
      if (now - value.start > RATE_LIMIT_WINDOW_MS) ipHits.delete(key);
    }
  }
  const entry = ipHits.get(ip) || { count: 0, start: now };
  if (now - entry.start > RATE_LIMIT_WINDOW_MS) {
    ipHits.set(ip, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  ipHits.set(ip, entry);
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

function buildPrompt(action, payload) {
  const level = payload.level || 'Standard';
  const format = payload.format || 'Simple explanation';
  const topic = String(payload.topic || '').slice(0, 300);
  const material = String(payload.material || '').slice(0, MAX_INPUT_CHARS);
  const question = String(payload.question || '').slice(0, 1200);
  const context = String(payload.lessonContext || '').slice(0, 3000);

  if (action === 'ask-tutor') {
    return [
      'You are LearnLite AI Tutor, a warm, inclusive, student-friendly teacher.',
      `Context lesson: ${context || 'General study topic'}`,
      `Student question: ${question}`,
      'Return ONLY valid JSON with shape:',
      '{ "answer": "clear markdown-free plain explanation in short paragraphs", "keyTakeaway": "one sentence summary", "followUps": ["short follow-up 1", "short follow-up 2"] }',
      'Be accurate, encouraging, and concise. Remind students to verify key exam facts with their textbook when appropriate.'
    ].join('\n');
  }

  if (action === 'generate-quiz') {
    return [
      `Create a 5-question multiple-choice quiz for a ${level} student on: ${topic}.`,
      material ? `Source material:\n${material}` : '',
      'Return ONLY valid JSON with shape:',
      '{ "title": "Quiz title", "questions": [{ "question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "Short clear explanation" }] }'
    ].join('\n');
  }

  if (action === 'generate-flashcards') {
    return [
      `Create 6 study flashcards for a ${level} student on: ${topic}.`,
      material ? `Source material:\n${material}` : '',
      'Return ONLY valid JSON with shape:',
      '{ "title": "Flashcard deck title", "cards": [{ "front": "Question or term", "back": "Concise answer or definition" }] }'
    ].join('\n');
  }

  // Default: generate-lesson / explain-topic
  return [
    `You are LearnLite AI, an inclusive learning assistant. Transform the following topic/material into "${format}" for a "${level}" student.`,
    `Topic: ${topic}`,
    material ? `Study material:\n${material}` : '',
    'Return ONLY valid JSON with shape:',
    '{ "title": "Clear title", "summary": "2-3 sentence overview", "sections": [{ "heading": "Section heading", "body": "Clear explanation", "bullets": ["point 1", "point 2"] }], "keyTerms": [{ "term": "Term", "definition": "Simple definition" }], "practicePrompt": "One quick self-check question" }'
  ].join('\n');
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const envModel = (process.env.GEMINI_MODEL || '').trim();
  const defaultModel = SUPPORTED_MODELS.some((m) => m.id === envModel) ? envModel : DEFAULT_MODEL;

  // Health check endpoint so the frontend shows honest AI Online vs Demo Mode status
  if (req.method === 'GET') {
    const configured = Boolean(apiKey && !apiKey.includes('your_gemini_api_key'));
    return res.status(200).json({
      configured,
      mode: configured ? 'online' : 'demo',
      model: configured ? defaultModel : null,
      defaultModel,
      supportedModels: SUPPORTED_MODELS
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  if (!apiKey || apiKey.includes('your_gemini_api_key')) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Running in Demo Mode.',
      code: 'AI_NOT_CONFIGURED'
    });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp = (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : '') || req.socket?.remoteAddress || 'local';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Too many AI requests. Please wait a minute and try again.',
      code: 'RATE_LIMITED'
    });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  } catch (_) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  const allowedActions = ['generate-lesson', 'explain-topic', 'generate-quiz', 'generate-flashcards', 'ask-tutor'];
  const action = body.action;

  if (!allowedActions.includes(action)) {
    return res.status(400).json({ error: 'Invalid action requested.' });
  }

  const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
  const isAllowedRequested = SUPPORTED_MODELS.some((m) => m.id === requestedModel);
  const model = isAllowedRequested ? requestedModel : defaultModel;

  const totalLen = JSON.stringify(body).length;
  if (totalLen > MAX_INPUT_CHARS + 2000) {
    return res.status(413).json({ error: 'Input is too large. Please shorten your study material.' });
  }

  const prompt = buildPrompt(action, body);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json'
        }
      })
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      const status = response.status === 429 ? 429 : 502;
      return res.status(status).json({
        error: response.status === 429
          ? 'Gemini API quota reached. Built-in demo content remains available.'
          : 'Gemini service returned an error. Built-in demo content remains available.',
        code: response.status === 429 ? 'QUOTA_EXCEEDED' : 'UPSTREAM_ERROR',
        detail: errText.slice(0, 200)
      });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = parseModelJson(rawText);

    return res.status(200).json({
      source: 'gemini',
      model,
      data: parsed
    });
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err && err.name === 'AbortError';
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout
        ? 'AI request timed out. Your input is preserved — retry or use sample content.'
        : 'Could not parse AI response safely. Built-in demo content remains available.',
      code: isTimeout ? 'TIMEOUT' : 'INVALID_RESPONSE'
    });
  }
}
