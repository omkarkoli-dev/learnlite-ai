/**
 * LearnLite AI — Gemini API Client & Honest Demo Mode Fallback
 * Uses Gemini 3.5 – 3.8 models and never pretends preloaded sample content came from live Gemini.
 */
window.LearnLite = window.LearnLite || {};

(function (LL) {
  let aiStatus = 'demo'; // 'online' | 'demo' | 'offline' | 'unavailable'
  let serverDefaultModel = 'gemini-3.8-flash';
  let lastRequestTs = 0;
  const COOLDOWN_MS = 2200;
  const CLIENT_TIMEOUT_MS = 24000;

  const MODELS = [
    {
      id: 'gemini-3.8-flash',
      label: 'Gemini 3.8 Flash',
      badge: 'Recommended',
      description: 'Latest flagship Flash model with strong multi-step reasoning and fast study generation.'
    },
    {
      id: 'gemini-3.7-flash',
      label: 'Gemini 3.7 Flash',
      badge: 'High Capability',
      description: 'High-capability Flash model built for detailed science and structured breakdowns.'
    },
    {
      id: 'gemini-3.6-flash',
      label: 'Gemini 3.6 Flash',
      badge: 'Balanced',
      description: 'Token-efficient production Flash model tuned for steady multi-step explanations.'
    },
    {
      id: 'gemini-3.5-flash',
      label: 'Gemini 3.5 Flash',
      badge: 'Standard',
      description: 'Dependable Gemini 3.5 workhorse for notes, quizzes, and topic summaries.'
    },
    {
      id: 'gemini-3.5-flash-lite',
      label: 'Gemini 3.5 Flash-Lite',
      badge: 'Ultra-Fast',
      description: 'Lightweight low-latency model ideal for rapid flashcards and quick definitions.'
    }
  ];

  function getModelInfo(modelId) {
    return MODELS.find((m) => m.id === modelId) || MODELS[0];
  }

  function getActiveModel(state) {
    const preferred = state && state.prefs && state.prefs.geminiModel;
    if (preferred && MODELS.some((m) => m.id === preferred)) {
      return preferred;
    }
    return serverDefaultModel || MODELS[0].id;
  }

  function getModelLabel(modelId) {
    return getModelInfo(modelId).label;
  }

  async function detectAiStatus() {
    if (!navigator.onLine) {
      aiStatus = 'offline';
      return aiStatus;
    }
    // Direct file:// opens cannot call serverless /api/gemini
    if (window.location.protocol === 'file:') {
      aiStatus = 'demo';
      return aiStatus;
    }
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('/api/gemini', { method: 'GET', signal: controller.signal });
      clearTimeout(t);
      if (res.ok) {
        const json = await res.json();
        if (json.defaultModel && MODELS.some((m) => m.id === json.defaultModel)) {
          serverDefaultModel = json.defaultModel;
        }
        aiStatus = json.configured ? 'online' : 'demo';
      } else {
        aiStatus = 'demo';
      }
    } catch (_) {
      aiStatus = 'demo';
    }
    return aiStatus;
  }

  function getStatus() {
    if (!navigator.onLine) return 'offline';
    return aiStatus;
  }

  function hashKey(obj) {
    const str = JSON.stringify(obj);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return 'k_' + Math.abs(hash);
  }

  function buildDemoGeneratorOutput({ topic, format, level, material }) {
    const cleanTopic = (topic || 'Chloroplast Structure & Photosynthesis').trim();
    const matchedLesson = LL.LESSONS.find((l) =>
      cleanTopic.toLowerCase().includes(l.title.toLowerCase().split(' ')[0]) ||
      l.title.toLowerCase().includes(cleanTopic.toLowerCase())
    );

    if (format === 'Flashcards') {
      const deck = matchedLesson && LL.FLASHCARDS[matchedLesson.id]
        ? LL.FLASHCARDS[matchedLesson.id].cards
        : [
            { front: `What is the core idea of ${cleanTopic}?`, back: `${cleanTopic} explains how key parts interact to produce an observable outcome (${level} level).` },
            { front: `Give one exam tip for ${cleanTopic}.`, back: 'Draw a quick labelled diagram or state the main formula/definition first, then add one real-life example.' },
            { front: `How can you test your understanding of ${cleanTopic}?`, back: 'Try explaining the concept aloud in 3 simple sentences without looking at your notes.' }
          ];
      return {
        source: 'demo',
        format,
        level,
        title: `${cleanTopic} — Sample Flashcards (${level})`,
        summary: 'Preloaded Demo Mode flashcards. Connect a server-side Gemini API key to generate custom decks with Gemini 3.5 – 3.8 Flash.',
        cards: deck
      };
    }

    if (format === 'Multiple-choice quiz') {
      const quiz = matchedLesson && LL.QUIZZES[matchedLesson.id]
        ? LL.QUIZZES[matchedLesson.id].questions
        : [
            {
              question: `Which study strategy helps most when revising "${cleanTopic}" at the ${level} level?`,
              options: [
                'Active recall using quizzes and flashcards',
                'Reading once without checking understanding',
                'Skipping diagrams and examples',
                'Memorising without definitions'
              ],
              correctIndex: 0,
              explanation: 'Active recall strengthens memory and highlights gaps before exams.'
            }
          ];
      return {
        source: 'demo',
        format,
        level,
        title: `${cleanTopic} — Sample Quiz (${level})`,
        summary: 'Preloaded Demo Mode quiz questions. Live Gemini 3.5 – 3.8 generation activates automatically when /api/gemini is configured.',
        questions: quiz
      };
    }

    const baseSections = matchedLesson
      ? matchedLesson.sections.map((s) => ({ heading: s.heading, body: s.body, bullets: s.bullets }))
      : [
          {
            heading: `1. ${format} — ${cleanTopic}`,
            body: material
              ? `Based on your pasted notes (${material.slice(0, 140)}${material.length > 140 ? '...' : ''}), break "${cleanTopic}" into its core definition, how it works step by step, and one real-world application.`
              : `"${cleanTopic}" at the ${level} level is best learned by linking the main concept to a visual mental model and practising 2–3 recall questions.`,
            bullets: [
              `Core Definition: State what ${cleanTopic} is in one clear sentence.`,
              'Mechanism / Why it matters: Connect cause and effect clearly.',
              'Quick Exam Check: Write one example and one key term from memory.'
            ]
          },
          {
            heading: '2. Real-Life Analogy & Revision Tip',
            body: `Think of ${cleanTopic} like a well-organised workshop where every part has one clear role. Review key terms aloud or via the Audio Reader.`,
            bullets: [
              'Summarise the topic in 3 bullet points.',
              'Convert definitions into flashcards for spaced revision.'
            ]
          }
        ];

    return {
      source: 'demo',
      format,
      level,
      title: `${cleanTopic} — ${format} (${level})`,
      summary: matchedLesson
        ? `${matchedLesson.summary} (Preloaded Demo Mode output from built-in lesson library.)`
        : 'Generated using LearnLite Demo Mode fallback. Configure GEMINI_API_KEY on the server for live Gemini 3.5 – 3.8 generation.',
      sections: baseSections,
      keyTerms: matchedLesson ? matchedLesson.glossary : [
        { term: cleanTopic, definition: 'Primary study concept selected for structured revision.' }
      ],
      practicePrompt: `In your own words, explain the most important idea of "${cleanTopic}" in two sentences.`
    };
  }

  function buildDemoTutorReply(question, lessonId) {
    const q = question.toLowerCase();
    const lesson = LL.LESSONS.find((l) => l.id === lessonId) || LL.LESSONS[0];

    if (q.includes('simpler') || q.includes('simple') || q.includes('easy')) {
      return {
        source: 'demo',
        answer: `Here is a simpler way to think about **${lesson.title}**:\n\n${lesson.introduction}\n\nIn short: ${lesson.keyPoints[0]}`,
        keyTakeaway: lesson.keyPoints[0],
        followUps: ['Give a real-life example', 'Explain step-by-step']
      };
    }
    if (q.includes('example') || q.includes('real-life') || q.includes('daily')) {
      return {
        source: 'demo',
        answer: lesson.id === 'class-9-biology-chloroplast'
          ? 'Think of a chloroplast like a tiny solar-powered kitchen inside every green leaf. The thylakoids are the solar panels soaking up sunlight, and the stroma is the kitchen counter where carbon dioxide and water are cooked into sugar (glucose) while releasing fresh oxygen.'
          : lesson.id === 'ohms-law'
            ? 'Think of water flowing through a garden pipe: Voltage (V) is the water pressure, Current (I) is how fast the water flows, and Resistance (R) is how narrow the pipe is. Narrower pipe (higher R) means slower flow (lower I)!'
            : `Real-life connection for ${lesson.title}: ${lesson.sections[0].bullets[0]}`,
        keyTakeaway: 'Connecting an abstract concept to a familiar everyday object makes exam recall much faster.',
        followUps: ['Explain step-by-step', 'Give me a quick revision point']
      };
    }
    if (q.includes('step') || q.includes('how')) {
      const steps = lesson.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n');
      return {
        source: 'demo',
        answer: `Step-by-step breakdown for **${lesson.title}**:\n\n${steps}`,
        keyTakeaway: lesson.keyPoints[lesson.keyPoints.length - 1],
        followUps: ['Explain this more simply', 'Give a real-life example']
      };
    }

    return {
      source: 'demo',
      answer: `Great question about **${lesson.title}**! Here are the core points from the built-in lesson:\n\n• ${lesson.keyPoints.join('\n• ')}\n\nNote: This reply is served from LearnLite's offline Demo Mode library. When a live Gemini 3.5 – 3.8 API route is configured, I can answer custom questions dynamically.`,
      keyTakeaway: lesson.keyPoints[0],
      followUps: ['Explain this more simply', 'Give a real-life example', 'Explain step-by-step']
    };
  }

  async function requestAI(action, payload, state) {
    const now = Date.now();
    if (now - lastRequestTs < COOLDOWN_MS) {
      throw new Error('Please wait a moment before sending another AI request.');
    }
    lastRequestTs = now;

    const selectedModel = payload.model || getActiveModel(state);
    const cacheKey = hashKey({ action, payload, model: selectedModel });
    if (state && state.aiCache && state.aiCache[cacheKey]) {
      return { ...state.aiCache[cacheKey], cached: true };
    }

    // If offline or demo-only, immediately provide honest fallback
    if (!navigator.onLine || window.location.protocol === 'file:' || aiStatus !== 'online') {
      const demoData = action === 'ask-tutor'
        ? buildDemoTutorReply(payload.question || '', payload.lessonId)
        : buildDemoGeneratorOutput(payload);
      return demoData;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ action, ...payload, model: selectedModel })
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        aiStatus = res.status === 503 ? 'demo' : 'unavailable';
        const fallback = action === 'ask-tutor'
          ? buildDemoTutorReply(payload.question || '', payload.lessonId)
          : buildDemoGeneratorOutput(payload);
        return {
          ...fallback,
          fallbackReason: errBody.error || 'Gemini service unavailable — showing built-in demo output.'
        };
      }

      const json = await res.json();
      const usedModel = json.model || selectedModel;
      const result = {
        ...json.data,
        source: 'gemini',
        model: usedModel,
        modelLabel: getModelLabel(usedModel)
      };
      if (state) {
        state.aiCache = state.aiCache || {};
        state.aiCache[cacheKey] = result;
        LL.Storage.saveState(state);
      }
      return result;
    } catch (err) {
      clearTimeout(timeoutId);
      const fallback = action === 'ask-tutor'
        ? buildDemoTutorReply(payload.question || '', payload.lessonId)
        : buildDemoGeneratorOutput(payload);
      return {
        ...fallback,
        fallbackReason: err.name === 'AbortError'
          ? 'Request timed out — showing built-in demo output.'
          : 'Network error — showing built-in demo output.'
      };
    }
  }

  LL.AI = {
    MODELS,
    getModelInfo,
    getModelLabel,
    getActiveModel,
    detectAiStatus,
    getStatus,
    requestAI,
    buildDemoGeneratorOutput,
    buildDemoTutorReply
  };
})(window.LearnLite);
