/**
 * LearnLite AI — Local Persistence Layer
 * Stores progress, bookmarks, quiz scores, flashcard mastery, saved notes,
 * accessibility preferences, and AI response cache in localStorage.
 */
window.LearnLite = window.LearnLite || {};

(function (LL) {
  const STORAGE_KEY = 'learnlite_ai_state_v1';

  const DEFAULT_STATE = {
    isDemoBaseline: true,
    lastLessonId: 'class-9-biology-chloroplast',
    completedLessons: [],
    lessonProgress: {
      'class-9-biology-chloroplast': 45,
      'ohms-law': 20
    },
    bookmarks: ['class-9-biology-chloroplast'],
    savedNotes: [
      {
        id: 'sample-note-1',
        title: 'Chloroplast Quick Revision (Sample Note)',
        source: 'Demo Mode (Preloaded)',
        createdAt: new Date().toISOString(),
        content: 'Grana (stacked thylakoids) capture sunlight and split water to release oxygen. The stroma uses ATP and NADPH in the Calvin Cycle to turn CO₂ into glucose.'
      }
    ],
    quizScores: {},
    flashcardMastery: {},
    weeklyPoints: [35, 50, 25, 40, 60, 20, 30], // Clearly labelled as sample baseline until user activity updates today
    recentActivity: [
      { text: 'Loaded built-in Class 9 Biology Chloroplast demo lesson', time: 'Sample starter', isDemo: true }
    ],
    prefs: {
      fontSize: 16,
      lineHeight: 1.65,
      readingWidth: 'comfortable', // comfortable | narrow | wide
      readerTheme: 'dark',         // dark | light | warm
      dyslexiaFont: false,
      highContrast: false,
      reducedMotion: false,
      lowData: false,
      geminiModel: 'gemini-3.8-flash'
    },
    aiCache: {}
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const mergedPrefs = { ...DEFAULT_STATE.prefs, ...(parsed.prefs || {}) };
      const validIds = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'];
      if (!mergedPrefs.geminiModel || !validIds.includes(mergedPrefs.geminiModel)) {
        mergedPrefs.geminiModel = DEFAULT_STATE.prefs.geminiModel;
      }
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        prefs: mergedPrefs,
        lessonProgress: { ...DEFAULT_STATE.lessonProgress, ...(parsed.lessonProgress || {}) }
      };
    } catch (_) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors gracefully
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    return clone(DEFAULT_STATE);
  }

  function logActivity(state, text) {
    state.isDemoBaseline = false;
    state.recentActivity = state.recentActivity || [];
    state.recentActivity.unshift({
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: false
    });
    state.recentActivity = state.recentActivity.slice(0, 12);
    // Increment today's points bar
    const todayIdx = (new Date().getDay() + 6) % 7;
    state.weeklyPoints[todayIdx] = Math.min(100, (state.weeklyPoints[todayIdx] || 0) + 10);
    saveState(state);
  }

  LL.Storage = {
    loadState,
    saveState,
    clearState,
    logActivity,
    DEFAULT_STATE
  };
})(window.LearnLite);
