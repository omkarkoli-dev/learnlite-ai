/**
 * LearnLite AI — Complete SPA Application Controller
 * Zero external framework dependencies; works offline, on localhost, via file://, or on Vercel.
 */
(function () {
  const LL = window.LearnLite;
  let state = LL.Storage.loadState();
  let lessonScrollHandler = null;

  const ui = {
    route: 'overview',
    activeLessonId: state.lastLessonId || 'class-9-biology-chloroplast',
    selectedDayIdx: (new Date().getDay() + 6) % 7,
    exploreQuery: '',
    exploreSubject: 'All',
    exploreView: 'grid',
    generatorMode: 'topic',
    generatorOutput: null,
    generatorLoading: false,
    tutorLessonId: 'class-9-biology-chloroplast',
    tutorMessages: [
      {
        role: 'assistant',
        source: 'demo',
        text: 'Welcome to the Tutor Desk. Pick a lesson context on the left and ask any question—or try a starter prompt below. Preloaded study help stays ready even offline.',
        followUps: ['Explain this more simply', 'Give a real-life example', 'Explain step-by-step']
      }
    ],
    tutorOrbState: 'idle',
    tutorThinking: false,
    quizLessonId: 'class-9-biology-chloroplast',
    quizIndex: 0,
    quizSelected: null,
    quizScore: 0,
    quizFinished: false,
    fcDeckId: 'class-9-biology-chloroplast',
    fcOrder: [],
    fcIndex: 0,
    fcFlipped: false,
    fcSlideDir: '',
    ttsSpeaking: false,
    ttsPaused: false
  };

  // DOM References
  const appShell = document.getElementById('app-shell');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const mainContent = document.getElementById('main-content');
  const pageTitle = document.getElementById('page-title');
  const globalSearch = document.getElementById('global-search');
  const aiStatusPill = document.getElementById('ai-status-pill');
  const aiStatusLabel = document.getElementById('ai-status-label');
  const offlineBanner = document.getElementById('offline-banner');
  const savedCountBadge = document.getElementById('saved-count-badge');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const toastContainer = document.getElementById('toast-container');

  // Crisp inline SVG icon helpers (replaces generic emoji chrome)
  const ICONS = {
    bookmark: (filled) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    audio: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    play: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    stop: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
  };

  // Utilities
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSimpleText(str) {
    return esc(str)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function getFormattedToday() {
    return new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function renderSignalInstrument(stateClass) {
    return `
      <div class="signal-stage">
        <div class="signal-instrument ${stateClass || 'idle'}" aria-hidden="true">
          <div class="signal-ring"></div>
          <span class="signal-bar" style="--bar-idx:0"></span>
          <span class="signal-bar" style="--bar-idx:1"></span>
          <span class="signal-bar" style="--bar-idx:2"></span>
          <span class="signal-bar" style="--bar-idx:3"></span>
          <span class="signal-bar" style="--bar-idx:4"></span>
        </div>
      </div>
    `;
  }

  function renderModelSelect(id) {
    const active = LL.AI.getActiveModel(state);
    return `
      <select class="form-control" id="${id}">
        ${LL.AI.MODELS.map((m) => `
          <option value="${esc(m.id)}" ${m.id === active ? 'selected' : ''}>${esc(m.label)} (${esc(m.badge)})</option>
        `).join('')}
      </select>
    `;
  }

  function bindModelSelect(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', (e) => {
      state.prefs.geminiModel = e.target.value;
      LL.Storage.saveState(state);
      updateStatusUI();
      showToast(`Model set to ${LL.AI.getModelLabel(e.target.value)}`);
      // Refresh non-destructive model tags if visible
      document.querySelectorAll('[data-active-model-label]').forEach((node) => {
        node.textContent = LL.AI.getModelLabel(e.target.value);
      });
    });
  }

  function triggerRouteAnimation() {
    if (state.prefs.reducedMotion) return;
    mainContent.classList.remove('route-enter');
    void mainContent.offsetWidth;
    mainContent.classList.add('route-enter');
  }

  function animateNumbers() {
    if (state.prefs.reducedMotion || state.prefs.lowData) return;
    mainContent.querySelectorAll('[data-count-target]').forEach((el) => {
      const target = Number(el.dataset.countTarget);
      if (!Number.isFinite(target) || target <= 0) return;
      const start = performance.now();
      const duration = 560;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalOverlay.classList.remove('hidden');
  }

  function closeModal() {
    modalOverlay.classList.add('hidden');
  }

  function applyGlobalPrefs() {
    document.body.classList.toggle('high-contrast', Boolean(state.prefs.highContrast));
    document.body.classList.toggle('reduced-motion', Boolean(state.prefs.reducedMotion));
    document.body.classList.toggle('low-data', Boolean(state.prefs.lowData));
    savedCountBadge.textContent = String((state.bookmarks || []).length + (state.savedNotes || []).length);
  }

  function updateStatusUI() {
    const status = LL.AI.getStatus();
    const activeModelLabel = LL.AI.getModelLabel(LL.AI.getActiveModel(state));
    aiStatusPill.classList.remove('online', 'offline', 'demo');
    if (status === 'online') {
      aiStatusPill.classList.add('online');
      aiStatusLabel.textContent = activeModelLabel;
    } else if (status === 'offline') {
      aiStatusPill.classList.add('offline');
      aiStatusLabel.textContent = 'Offline • Demo';
    } else if (status === 'unavailable') {
      aiStatusPill.classList.add('offline');
      aiStatusLabel.textContent = 'AI Unavailable';
    } else {
      aiStatusPill.classList.add('demo');
      aiStatusLabel.textContent = `Demo • ${activeModelLabel}`;
    }
    offlineBanner.classList.toggle('hidden', navigator.onLine);
  }

  function stopTTS() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    ui.ttsSpeaking = false;
    ui.ttsPaused = false;
  }

  function cleanupRouteListeners() {
    if (lessonScrollHandler) {
      window.removeEventListener('scroll', lessonScrollHandler);
      lessonScrollHandler = null;
    }
  }

  function navigate(route, opts = {}) {
    stopTTS();
    cleanupRouteListeners();
    ui.route = route;
    if (opts.lessonId) {
      ui.activeLessonId = opts.lessonId;
      state.lastLessonId = opts.lessonId;
      state.lessonProgress[opts.lessonId] = Math.max(state.lessonProgress[opts.lessonId] || 0, 25);
      LL.Storage.saveState(state);
    }
    if (opts.tutorLessonId) ui.tutorLessonId = opts.tutorLessonId;
    if (opts.quizLessonId) {
      ui.quizLessonId = opts.quizLessonId;
      resetQuizState();
    }
    if (opts.fcDeckId) {
      ui.fcDeckId = opts.fcDeckId;
      initFlashcardOrder();
    }
    if (opts.prefillPrompt) {
      ui.pendingTutorPrompt = opts.prefillPrompt;
    }

    // Close mobile sidebar
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');

    // Sync nav active highlights
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.getAttribute('data-nav');
      const isMatch = target === route || (route === 'lesson' && target === 'explore');
      if (btn.classList.contains('nav-item') || btn.classList.contains('mobile-nav-btn')) {
        btn.classList.toggle('active', isMatch);
      }
    });

    const titles = {
      overview: 'Overview',
      explore: 'Lessons Library',
      lesson: 'Lesson Reader',
      generator: 'Study Pack Lab',
      tutor: 'Tutor Desk',
      quiz: 'Quiz Studio',
      flashcards: 'Flashcards',
      saved: 'Study Notebook',
      progress: 'Learning Progress',
      settings: 'Preferences'
    };
    pageTitle.textContent = titles[route] || 'LearnLite AI';

    render(true);
    mainContent.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: state.prefs.reducedMotion ? 'auto' : 'smooth' });

    if (route === 'tutor' && ui.pendingTutorPrompt) {
      const p = ui.pendingTutorPrompt;
      ui.pendingTutorPrompt = null;
      sendTutorQuestion(p);
    }
  }

  // =========================================================================
  // Page Renderers
  // =========================================================================
  function render(withAnimation = false) {
    applyGlobalPrefs();
    updateStatusUI();
    cleanupRouteListeners();
    if (withAnimation) triggerRouteAnimation();

    switch (ui.route) {
      case 'overview': renderOverview(); break;
      case 'explore': renderExplore(); break;
      case 'lesson': renderLesson(); break;
      case 'generator': renderGenerator(); break;
      case 'tutor': renderTutor(); break;
      case 'quiz': renderQuiz(); break;
      case 'flashcards': renderFlashcards(); break;
      case 'saved': renderSaved(); break;
      case 'progress': renderProgress(); break;
      case 'settings': renderSettings(); break;
      default: renderOverview();
    }

    if (withAnimation) animateNumbers();
  }

  // 1. OVERVIEW DASHBOARD
  function renderOverview() {
    const totalLessons = LL.LESSONS.length;
    const completedCount = (state.completedLessons || []).length;
    const pct = Math.round((completedCount / totalLessons) * 100);
    const ringCircumference = 2 * Math.PI * 23;
    const ringOffset = ringCircumference * (1 - pct / 100);
    const totalPoints = (state.weeklyPoints || []).reduce((a, b) => a + b, 0);
    const estMinutes = Math.max(25, completedCount * 12 + Object.keys(state.quizScores || {}).length * 8 + 25);
    const activeDay = LL.WEEKLY_SCHEDULE[ui.selectedDayIdx] || LL.WEEKLY_SCHEDULE[0];
    const activeModelLabel = LL.AI.getModelLabel(LL.AI.getActiveModel(state));
    const continueLessons = LL.LESSONS.slice(0, 3);

    mainContent.innerHTML = `
      <div class="dashboard-grid">
        <div class="dashboard-left">
          <!-- Hero Card showcasing the requested cobalt gradient -->
          <section class="card welcome-card stagger-card" style="--stagger:0">
            <div class="welcome-content">
              <div class="welcome-meta-row">
                <span class="pill">NIRMAN LAB • Inclusive Desk</span>
                <span class="welcome-date">${esc(getFormattedToday())}</span>
              </div>
              <h2>${esc(getGreeting())}, ready for focused revision</h2>
              <p>Turn syllabus chapters or raw notes into structured study packs, quizzes, and flashcards—with built-in offline lessons ready anytime.</p>
              <div class="welcome-actions">
                <button class="btn btn-hero" id="hero-demo-btn">Open Chloroplast Lesson</button>
                <button class="btn btn-secondary" data-nav="generator">Open Study Pack Lab</button>
                <button class="btn btn-ghost" data-nav="quiz">Quick Quiz</button>
              </div>
            </div>
          </section>

          <!-- 3 KPI Cards -->
          <section class="kpi-row" aria-label="Learning Metrics">
            <div class="card card-interactive kpi-card stagger-card" style="--stagger:1">
              <div class="card-header" style="margin-bottom:0">
                <span class="kpi-label">Weekly Activity</span>
                <span class="pill pill-muted">${state.isDemoBaseline ? 'Baseline' : 'Local'}</span>
              </div>
              <div class="kpi-value"><span data-count-target="${totalPoints}">${totalPoints}</span> <span class="kpi-unit">pts</span></div>
              <div class="progress-bar"><div class="progress-bar-fill" style="width:${Math.min(100, Math.round(totalPoints / 3.5))}%"></div></div>
            </div>

            <div class="card card-interactive kpi-card stagger-card" style="--stagger:2">
              <div class="card-header" style="margin-bottom:0">
                <span class="kpi-label">Study Time</span>
                <span class="pill pill-muted">Estimated</span>
              </div>
              <div class="kpi-value"><span data-count-target="${estMinutes}">${estMinutes}</span> <span class="kpi-unit">min</span></div>
              <span class="kpi-label">Tracked locally on device</span>
            </div>

            <div class="card card-interactive kpi-card stagger-card" style="--stagger:3">
              <div class="kpi-ring-wrap">
                <div>
                  <span class="kpi-label">Lessons Completed</span>
                  <div class="kpi-value" style="margin-top:4px">${completedCount}/${totalLessons}</div>
                </div>
                <svg class="progress-ring" viewBox="0 0 58 58" aria-label="${pct}% lessons completed">
                  <circle class="ring-bg" cx="29" cy="29" r="23"></circle>
                  <circle class="ring-fg" id="overview-progress-ring" cx="29" cy="29" r="23" stroke-dasharray="${ringCircumference.toFixed(1)}" stroke-dashoffset="${ringCircumference.toFixed(1)}"></circle>
                </svg>
              </div>
              <span class="kpi-label">${pct}% of built-in library finished</span>
            </div>
          </section>

          <!-- Continue Learning -->
          <section class="card stagger-card" style="--stagger:4">
            <div class="card-header">
              <div>
                <span class="eyebrow">Offline Library</span>
                <h3 class="card-title" style="margin-top:4px">Continue Learning</h3>
                <p class="card-subtitle">Resume built-in lessons anytime without connectivity</p>
              </div>
              <button class="btn btn-ghost btn-sm" data-nav="explore">View All</button>
            </div>
            <div class="lesson-row-list">
              ${continueLessons.map((lesson) => {
                const prog = state.completedLessons.includes(lesson.id) ? 100 : (state.lessonProgress[lesson.id] || 0);
                return `
                  <div class="lesson-mini-card">
                    <div class="lesson-mini-meta">
                      <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap">
                        <span class="pill">${esc(lesson.subject)}</span>
                        <span class="pill pill-muted">${esc(lesson.level)}</span>
                        ${lesson.isFeaturedDemo ? '<span class="pill pill-warning">Featured</span>' : ''}
                      </div>
                      <h4>${esc(lesson.title)}</h4>
                      <p>${esc(lesson.duration)} • ${prog}% progress</p>
                      <div class="progress-bar"><div class="progress-bar-fill" style="width:${prog}%"></div></div>
                    </div>
                    <button class="btn btn-secondary btn-sm open-lesson-btn" data-lesson-id="${lesson.id}">
                      ${prog > 0 ? 'Continue' : 'Open'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>

        <div class="dashboard-right">
          <!-- Study Assistant Card with Precision Cadence Instrument -->
          <section class="card ai-panel-card stagger-card" style="--stagger:2">
            <div class="card-header" style="justify-content:center;flex-direction:column;align-items:center;gap:6px;margin-bottom:4px">
              <span class="model-pill-tag">${LL.AI.getStatus() === 'online' ? 'Live' : 'Demo'} • <span data-active-model-label>${esc(activeModelLabel)}</span></span>
              <h3 class="card-title">Study Tutor Signal</h3>
              <p class="card-subtitle">Ask for simpler phrasing, analogies, or exam steps</p>
            </div>
            ${renderSignalInstrument('idle')}
            <div class="prompt-chips">
              <button class="chip quick-tutor-chip" data-prompt="Explain chloroplast structure more simply">Simpler chloroplast</button>
              <button class="chip quick-tutor-chip" data-prompt="Give a real-life example of photosynthesis">Everyday example</button>
              <button class="chip quick-tutor-chip" data-prompt="Explain step-by-step how photosynthesis works">Step-by-step recap</button>
            </div>
            <div style="margin-top:16px">
              <button class="btn btn-primary" style="width:100%" data-nav="tutor">Open Tutor Desk</button>
            </div>
          </section>

          <!-- Weekly Study Schedule -->
          <section class="card stagger-card" style="--stagger:3">
            <div class="card-header">
              <div>
                <h3 class="card-title">Weekly Study Plan</h3>
                <p class="card-subtitle">7-day structured revision schedule</p>
              </div>
              <span class="pill pill-muted">7 Days</span>
            </div>
            <div class="calendar-strip">
              ${LL.WEEKLY_SCHEDULE.map((item, idx) => `
                <button class="day-cell ${idx === ui.selectedDayIdx ? 'active' : ''}" data-day-idx="${idx}">
                  <span class="day-name">${item.day}</span>
                  <span class="day-num">${item.num}</span>
                  ${item.done ? '<span class="day-dot" title="Completed"></span>' : ''}
                </button>
              `).join('')}
            </div>
            <div id="weekly-goal-box">
              <div class="callout-box goal-swap-box" style="margin:0">
                <strong style="display:block;font-size:13px;margin-bottom:4px">${activeDay.day} Focus Goal</strong>
                <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary)">${esc(activeDay.goal)}</p>
                <button class="btn btn-secondary btn-sm open-lesson-btn" data-lesson-id="${activeDay.lessonId}">Open Related Lesson</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    // Animate progress ring smoothly after paint
    requestAnimationFrame(() => {
      const ringEl = document.getElementById('overview-progress-ring');
      if (ringEl) ringEl.style.strokeDashoffset = ringOffset.toFixed(1);
    });

    document.getElementById('hero-demo-btn').addEventListener('click', () => {
      navigate('lesson', { lessonId: 'class-9-biology-chloroplast' });
    });

    const bindOpenLessonBtns = (root) => {
      root.querySelectorAll('.open-lesson-btn').forEach((btn) => {
        btn.addEventListener('click', () => navigate('lesson', { lessonId: btn.dataset.lessonId }));
      });
    };
    bindOpenLessonBtns(mainContent);

    mainContent.querySelectorAll('.day-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selectedDayIdx = Number(btn.dataset.dayIdx);
        mainContent.querySelectorAll('.day-cell').forEach((c) => {
          c.classList.toggle('active', Number(c.dataset.dayIdx) === ui.selectedDayIdx);
        });
        const day = LL.WEEKLY_SCHEDULE[ui.selectedDayIdx] || LL.WEEKLY_SCHEDULE[0];
        const goalBox = document.getElementById('weekly-goal-box');
        goalBox.innerHTML = `
          <div class="callout-box goal-swap-box" style="margin:0">
            <strong style="display:block;font-size:13px;margin-bottom:4px">${day.day} Focus Goal</strong>
            <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary)">${esc(day.goal)}</p>
            <button class="btn btn-secondary btn-sm open-lesson-btn" data-lesson-id="${day.lessonId}">Open Related Lesson</button>
          </div>
        `;
        bindOpenLessonBtns(goalBox);
      });
    });

    mainContent.querySelectorAll('.quick-tutor-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate('tutor', { tutorLessonId: 'class-9-biology-chloroplast', prefillPrompt: btn.dataset.prompt });
      });
    });
    bindInlineNav();
  }

  // 2. EXPLORE LESSONS (non-destructive search & filter updates)
  function renderExploreCards() {
    const container = document.getElementById('explore-results');
    if (!container) return;

    const q = ui.exploreQuery.trim().toLowerCase();
    const filtered = LL.LESSONS.filter((l) => {
      const matchSubj = ui.exploreSubject === 'All' || l.subject === ui.exploreSubject;
      const matchQ = !q || l.title.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q) || l.subject.toLowerCase().includes(q);
      return matchSubj && matchQ;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:42px 20px">
          <h3>No matching lessons found</h3>
          <p class="card-subtitle" style="margin-bottom:16px">Clear your search filter or build a custom study pack in Study Pack Lab.</p>
          <button class="btn btn-secondary" id="reset-explore-btn">Reset Filters</button>
          <button class="btn btn-primary" data-nav="generator">Open Study Pack Lab</button>
        </div>
      `;
      document.getElementById('reset-explore-btn').addEventListener('click', () => {
        ui.exploreQuery = '';
        ui.exploreSubject = 'All';
        renderExplore();
      });
      bindInlineNav();
      return;
    }

    container.innerHTML = `
      <div class="lessons-grid ${ui.exploreView === 'list' ? 'list-view' : ''}">
        ${filtered.map((lesson, idx) => {
          const isBookmarked = state.bookmarks.includes(lesson.id);
          const isDone = state.completedLessons.includes(lesson.id);
          return `
            <article class="card card-interactive lesson-card stagger-card" style="--stagger:${idx}">
              <div class="lesson-card-top">
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <span class="pill">${esc(lesson.subject)}</span>
                  <span class="pill pill-muted">${esc(lesson.level)}</span>
                  ${isDone ? '<span class="pill pill-success">Completed</span>' : ''}
                </div>
                <button class="icon-btn bookmark-toggle-btn" data-id="${lesson.id}" title="${isBookmarked ? 'Remove bookmark' : 'Save lesson'}" aria-label="Toggle bookmark" style="color:${isBookmarked ? 'var(--accent-warm)' : ''}">
                  ${ICONS.bookmark(isBookmarked)}
                </button>
              </div>
              <h3>${esc(lesson.title)}</h3>
              <p>${esc(lesson.summary)}</p>
              <div class="lesson-card-footer">
                <span style="font-size:12px;color:var(--text-secondary)">${esc(lesson.duration)} • ${esc(lesson.difficulty)}</span>
                <button class="btn btn-primary btn-sm open-lesson-btn" data-lesson-id="${lesson.id}">Open Lesson</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('.open-lesson-btn').forEach((btn) => {
      btn.addEventListener('click', () => navigate('lesson', { lessonId: btn.dataset.lessonId }));
    });
    container.querySelectorAll('.bookmark-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleBookmark(btn.dataset.id, false);
        renderExploreCards();
      });
    });
  }

  function renderExplore() {
    const subjects = ['All', ...new Set(LL.LESSONS.map((l) => l.subject))];

    mainContent.innerHTML = `
      <div class="toolbar">
        <div class="filter-group" id="explore-subject-chips">
          ${subjects.map((s) => `
            <button class="chip ${ui.exploreSubject === s ? 'active' : ''}" data-subj="${esc(s)}">${esc(s)}</button>
          `).join('')}
        </div>
        <div class="filter-group">
          <input type="search" class="form-control" id="explore-search-input" value="${esc(ui.exploreQuery)}" placeholder="Filter lessons..." style="width:210px;padding:7px 12px" />
          <div class="segmented-control">
            <button class="seg-btn ${ui.exploreView === 'grid' ? 'active' : ''}" data-view="grid">Grid</button>
            <button class="seg-btn ${ui.exploreView === 'list' ? 'active' : ''}" data-view="list">List</button>
          </div>
        </div>
      </div>
      <div id="explore-results"></div>
    `;

    renderExploreCards();

    mainContent.querySelectorAll('[data-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.exploreSubject = btn.dataset.subj;
        mainContent.querySelectorAll('[data-subj]').forEach((c) => c.classList.toggle('active', c.dataset.subj === ui.exploreSubject));
        renderExploreCards();
      });
    });
    mainContent.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.exploreView = btn.dataset.view;
        mainContent.querySelectorAll('[data-view]').forEach((v) => v.classList.toggle('active', v.dataset.view === ui.exploreView));
        renderExploreCards();
      });
    });
    const searchEl = document.getElementById('explore-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ui.exploreQuery = e.target.value;
        renderExploreCards();
      });
    }
    bindInlineNav();
  }

  function toggleBookmark(lessonId, shouldReRender = true) {
    const idx = state.bookmarks.indexOf(lessonId);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
      showToast('Removed from Study Notebook');
    } else {
      state.bookmarks.push(lessonId);
      LL.Storage.logActivity(state, 'Bookmarked a lesson for offline review');
      showToast('Lesson saved to Notebook');
    }
    LL.Storage.saveState(state);
    applyGlobalPrefs();
    if (shouldReRender) render(false);
  }

  // 3. LESSON WORKSPACE
  function renderLesson() {
    const lesson = LL.LESSONS.find((l) => l.id === ui.activeLessonId) || LL.LESSONS[0];
    const isBookmarked = state.bookmarks.includes(lesson.id);
    const isDone = state.completedLessons.includes(lesson.id);
    const p = state.prefs;
    const maxW = p.readingWidth === 'narrow' ? '640px' : (p.readingWidth === 'wide' ? '100%' : '820px');
    const hasQuiz = Boolean(LL.QUIZZES[lesson.id]);
    const hasCards = Boolean(LL.FLASHCARDS[lesson.id]);

    mainContent.innerHTML = `
      <div class="reading-progress-bar" aria-hidden="true"><div class="reading-progress-fill" id="reading-progress-fill"></div></div>

      <div class="toolbar">
        <button class="btn btn-ghost btn-sm" data-nav="explore">${ICONS.arrowLeft} Back to Lessons</button>
        <div class="filter-group">
          <button class="btn btn-secondary btn-sm" id="lesson-bookmark-btn">${ICONS.bookmark(isBookmarked)} ${isBookmarked ? 'Saved' : 'Save Lesson'}</button>
          <button class="btn ${isDone ? 'btn-secondary' : 'btn-primary'} btn-sm" id="lesson-complete-btn">${ICONS.check} ${isDone ? 'Completed' : 'Mark Completed'}</button>
        </div>
      </div>

      <div class="lesson-layout">
        <aside class="card lesson-toc stagger-card" style="--stagger:0">
          <span class="eyebrow">Contents</span>
          <h3 class="card-title" style="margin-top:4px">Lesson Outline</h3>
          <ul class="toc-list">
            <li><a href="#sec-intro">Overview & Objectives</a></li>
            ${lesson.diagramSvg ? '<li><a href="#sec-diagram">Labelled Diagram</a></li>' : ''}
            ${lesson.sections.map((s) => `<li><a href="#sec-${s.id}">${esc(s.heading)}</a></li>`).join('')}
            <li><a href="#sec-glossary">Glossary</a></li>
            <li><a href="#sec-keypoints">Key Revision Points</a></li>
          </ul>
          <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px">
            ${hasQuiz ? `<button class="btn btn-primary btn-sm" id="launch-quiz-btn">Start Lesson Quiz</button>` : ''}
            ${hasCards ? `<button class="btn btn-secondary btn-sm" id="launch-fc-btn">Study Flashcards</button>` : ''}
            <button class="btn btn-ghost btn-sm" id="launch-tutor-btn">Ask Tutor Desk</button>
          </div>
        </aside>

        <div class="stagger-card" style="--stagger:1">
          <!-- Reading Comfort Toolbar -->
          <div class="reading-toolbar" role="region" aria-label="Reading Comfort Controls">
            <div class="filter-group">
              <button class="btn btn-ghost btn-sm" id="font-dec-btn" title="Decrease font size">A-</button>
              <span id="font-size-label" style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary)">${p.fontSize}px</span>
              <button class="btn btn-ghost btn-sm" id="font-inc-btn" title="Increase font size">A+</button>
              <button class="btn btn-ghost btn-sm" id="theme-cycle-btn">Paper: ${p.readerTheme}</button>
              <button class="btn btn-ghost btn-sm" id="dyslexia-btn">${p.dyslexiaFont ? 'Dyslexia Spacing: ON' : 'Dyslexia Spacing'}</button>
            </div>
            <div class="filter-group">
              <button class="btn btn-secondary btn-sm" id="tts-play-btn">
                ${ui.ttsSpeaking ? (ui.ttsPaused ? `${ICONS.play} Resume` : `${ICONS.pause} Pause`) : `${ICONS.audio} Listen (TTS)`}
              </button>
              ${ui.ttsSpeaking ? `<button class="btn btn-ghost btn-sm" id="tts-stop-btn">${ICONS.stop} Stop</button>` : ''}
            </div>
          </div>

          <!-- Reading Surface -->
          <article class="reading-surface theme-${p.readerTheme} ${p.dyslexiaFont ? 'dyslexia-font' : ''}" id="lesson-article" style="font-size:${p.fontSize}px;line-height:${p.lineHeight};max-width:${maxW}">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <span class="pill">${esc(lesson.subject)}</span>
              <span class="pill pill-muted">${esc(lesson.level)} • ${esc(lesson.duration)}</span>
              <span class="pill pill-success">${esc(lesson.sourceLabel)}</span>
            </div>
            <h1 style="margin:0 0 14px;font-size:1.85em;line-height:1.18">${esc(lesson.title)}</h1>

            <section id="sec-intro">
              <p>${esc(lesson.introduction)}</p>
              <div class="callout-box">
                <strong>Learning Objectives</strong>
                <ul style="margin-top:8px;margin-bottom:0">
                  ${lesson.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}
                </ul>
              </div>
            </section>

            ${lesson.diagramSvg ? `
              <section id="sec-diagram" class="diagram-card">
                ${lesson.diagramSvg}
                <div class="diagram-caption">${esc(lesson.diagramCaption)}</div>
              </section>
            ` : ''}

            ${lesson.sections.map((s) => `
              <section id="sec-${s.id}">
                <h2>${esc(s.heading)}</h2>
                <p>${esc(s.body)}</p>
                <ul>
                  ${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
                </ul>
              </section>
            `).join('')}

            <section id="sec-glossary">
              <h2>Important Terms & Glossary</h2>
              <div class="glossary-grid">
                ${lesson.glossary.map((g) => `
                  <div class="glossary-item">
                    <strong>${esc(g.term)}</strong>
                    <span style="font-size:0.9em">${esc(g.definition)}</span>
                  </div>
                `).join('')}
              </div>
            </section>

            <section id="sec-keypoints">
              <h2>Key Points for Quick Revision</h2>
              <div class="callout-box">
                <ul style="margin:0">
                  ${lesson.keyPoints.map((kp) => `<li>${esc(kp)}</li>`).join('')}
                </ul>
              </div>
            </section>
          </article>
        </div>
      </div>
    `;

    // Reading progress scroll indicator
    lessonScrollHandler = () => {
      const fill = document.getElementById('reading-progress-fill');
      const article = document.getElementById('lesson-article');
      if (!fill || !article) return;
      const rect = article.getBoundingClientRect();
      const totalScrollable = Math.max(1, article.offsetHeight - window.innerHeight * 0.65);
      const scrolled = Math.max(0, -rect.top + 80);
      const pct = Math.min(100, Math.round((scrolled / totalScrollable) * 100));
      fill.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', lessonScrollHandler, { passive: true });
    lessonScrollHandler();

    document.getElementById('lesson-bookmark-btn').addEventListener('click', () => toggleBookmark(lesson.id));
    document.getElementById('lesson-complete-btn').addEventListener('click', () => {
      const idx = state.completedLessons.indexOf(lesson.id);
      if (idx >= 0) {
        state.completedLessons.splice(idx, 1);
        showToast('Marked as in progress');
      } else {
        state.completedLessons.push(lesson.id);
        state.lessonProgress[lesson.id] = 100;
        LL.Storage.logActivity(state, `Completed lesson: ${lesson.title}`);
        showToast('Lesson marked as completed');
      }
      LL.Storage.saveState(state);
      renderLesson();
    });

    const articleEl = document.getElementById('lesson-article');
    document.getElementById('font-dec-btn').addEventListener('click', () => {
      state.prefs.fontSize = Math.max(13, state.prefs.fontSize - 1);
      LL.Storage.saveState(state);
      articleEl.style.fontSize = `${state.prefs.fontSize}px`;
      document.getElementById('font-size-label').textContent = `${state.prefs.fontSize}px`;
    });
    document.getElementById('font-inc-btn').addEventListener('click', () => {
      state.prefs.fontSize = Math.min(24, state.prefs.fontSize + 1);
      LL.Storage.saveState(state);
      articleEl.style.fontSize = `${state.prefs.fontSize}px`;
      document.getElementById('font-size-label').textContent = `${state.prefs.fontSize}px`;
    });
    document.getElementById('theme-cycle-btn').addEventListener('click', (e) => {
      const themes = ['dark', 'light', 'warm'];
      const nextTheme = themes[(themes.indexOf(state.prefs.readerTheme) + 1) % themes.length];
      articleEl.classList.remove(`theme-${state.prefs.readerTheme}`);
      state.prefs.readerTheme = nextTheme;
      articleEl.classList.add(`theme-${nextTheme}`);
      e.target.textContent = `Paper: ${nextTheme}`;
      LL.Storage.saveState(state);
    });
    document.getElementById('dyslexia-btn').addEventListener('click', (e) => {
      state.prefs.dyslexiaFont = !state.prefs.dyslexiaFont;
      articleEl.classList.toggle('dyslexia-font', state.prefs.dyslexiaFont);
      e.target.textContent = state.prefs.dyslexiaFont ? 'Dyslexia Spacing: ON' : 'Dyslexia Spacing';
      LL.Storage.saveState(state);
    });

    document.getElementById('tts-play-btn').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) {
        showToast('Text-to-speech is not supported in this browser.');
        return;
      }
      if (!ui.ttsSpeaking) {
        const text = `${lesson.title}. ${lesson.introduction} ${lesson.sections.map((s) => s.heading + '. ' + s.body).join(' ')}`;
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.96;
        utter.onend = () => { ui.ttsSpeaking = false; ui.ttsPaused = false; renderLesson(); };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
        ui.ttsSpeaking = true;
        ui.ttsPaused = false;
        renderLesson();
      } else if (!ui.ttsPaused) {
        window.speechSynthesis.pause();
        ui.ttsPaused = true;
        renderLesson();
      } else {
        window.speechSynthesis.resume();
        ui.ttsPaused = false;
        renderLesson();
      }
    });

    const stopBtn = document.getElementById('tts-stop-btn');
    if (stopBtn) stopBtn.addEventListener('click', () => { stopTTS(); renderLesson(); });

    const qBtn = document.getElementById('launch-quiz-btn');
    if (qBtn) qBtn.addEventListener('click', () => navigate('quiz', { quizLessonId: lesson.id }));
    const fBtn = document.getElementById('launch-fc-btn');
    if (fBtn) fBtn.addEventListener('click', () => navigate('flashcards', { fcDeckId: lesson.id }));
    document.getElementById('launch-tutor-btn').addEventListener('click', () => navigate('tutor', { tutorLessonId: lesson.id }));
    bindInlineNav();
  }

  // 4. AI STUDY PACK LAB
  function renderGenerator() {
    const out = ui.generatorOutput;
    const activeModelLabel = LL.AI.getModelLabel(LL.AI.getActiveModel(state));

    mainContent.innerHTML = `
      <div class="split-grid">
        <section class="card stagger-card" style="--stagger:0">
          <div class="card-header">
            <div>
              <span class="eyebrow">Gemini 3.5 – 3.8 Engine</span>
              <h3 class="card-title" style="margin-top:4px">Create Adaptive Study Pack</h3>
              <p class="card-subtitle">Transform any topic, pasted notes, or built-in lesson</p>
            </div>
            <span class="pill">${LL.AI.getStatus() === 'online' ? 'Live API' : 'Demo Mode'}</span>
          </div>

          <div class="form-group">
            <label class="form-label">Input Source</label>
            <div class="segmented-control">
              <button class="seg-btn ${ui.generatorMode === 'topic' ? 'active' : ''}" data-gmode="topic">Enter Topic</button>
              <button class="seg-btn ${ui.generatorMode === 'material' ? 'active' : ''}" data-gmode="material">Paste Material</button>
              <button class="seg-btn ${ui.generatorMode === 'lesson' ? 'active' : ''}" data-gmode="lesson">Built-in Lesson</button>
            </div>
          </div>

          ${ui.generatorMode === 'lesson' ? `
            <div class="form-group">
              <label class="form-label" for="gen-lesson-select">Select Built-in Lesson</label>
              <select class="form-control" id="gen-lesson-select">
                ${LL.LESSONS.map((l) => `<option value="${l.id}">${esc(l.title)} (${esc(l.subject)})</option>`).join('')}
              </select>
            </div>
          ` : `
            <div class="form-group">
              <label class="form-label" for="gen-topic">Topic Title</label>
              <input type="text" class="form-control" id="gen-topic" placeholder="e.g., Photosynthesis, Newton's Laws, Water Cycle" value="Chloroplast Structure & Photosynthesis" />
            </div>
          `}

          ${ui.generatorMode === 'material' ? `
            <div class="form-group">
              <label class="form-label" for="gen-material">Paste Study Text (max 6,000 chars)</label>
              <textarea class="form-control" id="gen-material" maxlength="6000" placeholder="Paste textbook paragraphs or class notes here..."></textarea>
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label" for="gen-model">Gemini Model</label>
            ${renderModelSelect('gen-model')}
          </div>

          <div class="form-group">
            <label class="form-label" for="gen-format">Output Format</label>
            <select class="form-control" id="gen-format">
              ${LL.GENERATOR_FORMATS.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="gen-level">Learning Level</label>
            <select class="form-control" id="gen-level">
              ${LL.LEARNING_LEVELS.map((lv) => `<option value="${esc(lv)}">${esc(lv)}</option>`).join('')}
            </select>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-primary" id="gen-submit-btn" ${ui.generatorLoading ? 'disabled' : ''}>
              ${ui.generatorLoading ? 'Generating...' : 'Generate Study Pack'}
            </button>
            <button class="btn btn-secondary" id="gen-sample-btn">Preview Sample Output</button>
          </div>
          <p class="card-subtitle" style="margin-top:12px">Always double-check definitions and formulas against your textbook before exams.</p>
        </section>

        <section class="card stagger-card" style="--stagger:1" aria-live="polite">
          ${ui.generatorLoading ? `
            <span class="model-pill-tag" style="margin-bottom:12px">Running <span data-active-model-label>${esc(activeModelLabel)}</span>...</span>
            <h3 class="card-title" style="margin-bottom:14px">Structuring your study notes...</h3>
            <div class="skeleton" style="width:70%"></div>
            <div class="skeleton" style="width:95%"></div>
            <div class="skeleton" style="width:85%"></div>
            <div class="skeleton" style="width:60%"></div>
          ` : !out ? `
            <div style="text-align:center;padding:34px 16px">
              ${renderSignalInstrument('idle')}
              <h3 style="font-family:var(--font-serif);font-size:22px;font-weight:500;margin:0 0 8px">Structured Output Preview</h3>
              <p class="card-subtitle" style="max-width:420px;margin:0 auto">Choose your Gemini model, topic, and format on the left, or click "Preview Sample Output" for instant offline mode.</p>
            </div>
          ` : `
            <div class="card-header">
              <div>
                <span class="pill ${out.source === 'gemini' ? 'pill-success' : 'pill-warning'}">
                  ${out.source === 'gemini' ? `Generated with ${esc(out.modelLabel || activeModelLabel)}` : 'Demo Mode (Preloaded Sample)'}
                </span>
                <h2 style="margin:10px 0 4px;font-family:var(--font-serif);font-size:23px;font-weight:500">${esc(out.title)}</h2>
                <p class="card-subtitle">${esc(out.summary)}</p>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0">
                <button class="btn btn-secondary btn-sm" id="gen-save-btn">Save Note</button>
                <button class="btn btn-ghost btn-sm" id="gen-copy-btn">Copy</button>
              </div>
            </div>
            ${out.fallbackReason ? `<div class="callout-box">${esc(out.fallbackReason)}</div>` : ''}
            ${out.sections ? out.sections.map((s) => `
              <div style="margin-bottom:16px">
                <h4 style="margin:0 0 6px;color:var(--accent-sky)">${esc(s.heading)}</h4>
                <p style="margin:0 0 8px;font-size:14px">${esc(s.body)}</p>
                ${s.bullets ? `<ul style="margin:0;padding-left:20px;font-size:13.5px;color:var(--text-secondary)">${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
              </div>
            `).join('') : ''}
            ${out.cards ? `
              <div class="glossary-grid">
                ${out.cards.map((c) => `<div class="glossary-item"><strong>${esc(c.front)}</strong><span style="font-size:13px;color:var(--text-secondary)">${esc(c.back)}</span></div>`).join('')}
              </div>
            ` : ''}
            ${out.questions ? out.questions.map((q, idx) => `
              <div class="callout-box">
                <strong>Q${idx + 1}. ${esc(q.question)}</strong>
                <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary)">Answer: ${esc(q.options[q.correctIndex])} — ${esc(q.explanation)}</p>
              </div>
            `).join('') : ''}
            ${out.practicePrompt ? `<div class="callout-box"><strong>Quick Self-Check:</strong> ${esc(out.practicePrompt)}</div>` : ''}
          `}
        </section>
      </div>
    `;

    bindModelSelect('gen-model');

    mainContent.querySelectorAll('[data-gmode]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.generatorMode = btn.dataset.gmode; renderGenerator(); });
    });

    async function runGenerate(forceDemo) {
      let topic = '';
      let material = '';
      if (ui.generatorMode === 'lesson') {
        const lId = document.getElementById('gen-lesson-select').value;
        const lesson = LL.LESSONS.find((l) => l.id === lId) || LL.LESSONS[0];
        topic = lesson.title;
        material = lesson.introduction + ' ' + lesson.keyPoints.join(' ');
      } else {
        topic = (document.getElementById('gen-topic')?.value || '').trim();
        material = (document.getElementById('gen-material')?.value || '').trim();
      }
      if (!topic && !material) {
        showToast('Please enter a topic or paste study material first.');
        return;
      }
      const format = document.getElementById('gen-format').value;
      const level = document.getElementById('gen-level').value;
      const model = LL.AI.getActiveModel(state);

      if (forceDemo) {
        ui.generatorOutput = LL.AI.buildDemoGeneratorOutput({ topic, format, level, material });
        LL.Storage.logActivity(state, `Previewed sample ${format} for ${topic}`);
        renderGenerator();
        return;
      }

      ui.generatorLoading = true;
      renderGenerator();
      try {
        const action = format === 'Multiple-choice quiz' ? 'generate-quiz'
          : (format === 'Flashcards' ? 'generate-flashcards' : 'generate-lesson');
        const result = await LL.AI.requestAI(action, { topic, format, level, material, model }, state);
        ui.generatorOutput = result;
        LL.Storage.logActivity(state, `Generated ${format} for ${topic}`);
      } catch (err) {
        showToast(err.message || 'Could not generate right now.');
      } finally {
        ui.generatorLoading = false;
        renderGenerator();
      }
    }

    document.getElementById('gen-submit-btn').addEventListener('click', () => runGenerate(false));
    document.getElementById('gen-sample-btn').addEventListener('click', () => runGenerate(true));

    const saveBtn = document.getElementById('gen-save-btn');
    if (saveBtn && out) {
      saveBtn.addEventListener('click', () => {
        const textSummary = out.sections
          ? out.sections.map((s) => `${s.heading}: ${s.body}`).join('\n')
          : out.summary;
        state.savedNotes.unshift({
          id: 'note_' + Date.now(),
          title: out.title,
          source: out.source === 'gemini' ? (out.modelLabel || activeModelLabel) : 'Demo Mode (Preloaded)',
          createdAt: new Date().toISOString(),
          content: textSummary
        });
        LL.Storage.saveState(state);
        applyGlobalPrefs();
        showToast('Saved to Study Notebook');
      });
    }
    const copyBtn = document.getElementById('gen-copy-btn');
    if (copyBtn && out) {
      copyBtn.addEventListener('click', () => {
        const txt = `${out.title}\n\n${out.summary}\n\n` + (out.sections || []).map((s) => `${s.heading}\n${s.body}`).join('\n\n');
        navigator.clipboard?.writeText(txt);
        showToast('Copied study pack to clipboard');
      });
    }
  }

  // 5. TUTOR DESK
  function renderTutor() {
    const lesson = LL.LESSONS.find((l) => l.id === ui.tutorLessonId) || LL.LESSONS[0];
    const activeModelLabel = LL.AI.getModelLabel(LL.AI.getActiveModel(state));

    mainContent.innerHTML = `
      <div class="split-grid">
        <section class="card ai-panel-card stagger-card" style="--stagger:0">
          <span class="model-pill-tag">${LL.AI.getStatus() === 'online' ? 'Live' : 'Demo'} • <span data-active-model-label>${esc(activeModelLabel)}</span></span>
          ${renderSignalInstrument(ui.tutorOrbState)}
          <h3 class="card-title">LearnLite Tutor Desk</h3>
          <p class="card-subtitle" style="margin-bottom:16px">Context-aware explanations with transparent live vs. demo labelling.</p>

          <div class="form-group" style="text-align:left">
            <label class="form-label" for="tutor-context-select">Active Lesson Context</label>
            <select class="form-control" id="tutor-context-select">
              ${LL.LESSONS.map((l) => `<option value="${l.id}" ${l.id === ui.tutorLessonId ? 'selected' : ''}>${esc(l.title)}</option>`).join('')}
            </select>
          </div>

          <div class="form-group" style="text-align:left">
            <label class="form-label" for="tutor-model-select">Gemini Model</label>
            ${renderModelSelect('tutor-model-select')}
          </div>

          <div class="prompt-chips">
            <button class="chip tutor-starter" data-q="Explain ${esc(lesson.title)} more simply">Simpler explanation</button>
            <button class="chip tutor-starter" data-q="Give a real-life example for ${esc(lesson.title)}">Real-life example</button>
            <button class="chip tutor-starter" data-q="Explain ${esc(lesson.title)} step-by-step">Step-by-step</button>
          </div>
        </section>

        <section class="card chat-window stagger-card" style="--stagger:1">
          <div class="chat-messages" id="chat-messages">
            ${ui.tutorMessages.map((m, idx) => `
              <div class="chat-bubble ${m.role}">
                <div>${formatSimpleText(m.text)}</div>
                ${m.role === 'assistant' ? `
                  <div class="chat-meta">
                    <span>${m.source === 'gemini' ? esc(m.modelLabel || activeModelLabel) : 'Demo Mode (Preloaded)'}</span>
                    <div style="display:flex;gap:8px">
                      <button class="btn btn-ghost btn-sm copy-msg-btn" data-idx="${idx}" style="padding:3px 8px;font-size:11px">Copy</button>
                      <button class="btn btn-ghost btn-sm save-msg-btn" data-idx="${idx}" style="padding:3px 8px;font-size:11px">Save Note</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `).join('')}
            ${ui.tutorThinking ? `
              <div class="chat-bubble assistant">
                <div class="typing-dots" aria-label="Thinking"><span></span><span></span><span></span></div>
              </div>
            ` : ''}
          </div>
          <form class="chat-input-bar" id="tutor-form">
            <input type="text" class="form-control" id="tutor-input" placeholder="Ask a question about ${esc(lesson.title)}..." required />
            <button type="submit" class="btn btn-primary" ${ui.tutorThinking ? 'disabled' : ''}>Send</button>
          </form>
        </section>
      </div>
    `;

    const msgBox = document.getElementById('chat-messages');
    msgBox.scrollTop = msgBox.scrollHeight;

    bindModelSelect('tutor-model-select');

    document.getElementById('tutor-context-select').addEventListener('change', (e) => {
      ui.tutorLessonId = e.target.value;
      renderTutor();
    });
    mainContent.querySelectorAll('.tutor-starter').forEach((btn) => {
      btn.addEventListener('click', () => sendTutorQuestion(btn.dataset.q));
    });
    document.getElementById('tutor-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('tutor-input');
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      sendTutorQuestion(q);
    });
    mainContent.querySelectorAll('.copy-msg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(ui.tutorMessages[Number(btn.dataset.idx)].text);
        showToast('Answer copied to clipboard');
      });
    });
    mainContent.querySelectorAll('.save-msg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = ui.tutorMessages[Number(btn.dataset.idx)];
        state.savedNotes.unshift({
          id: 'tutor_' + Date.now(),
          title: `Tutor Note — ${lesson.title}`,
          source: msg.source === 'gemini' ? (msg.modelLabel || activeModelLabel) : 'Demo Mode Tutor',
          createdAt: new Date().toISOString(),
          content: msg.text
        });
        LL.Storage.saveState(state);
        applyGlobalPrefs();
        showToast('Saved tutor reply to Notebook');
      });
    });
  }

  async function sendTutorQuestion(question) {
    if (ui.tutorThinking) return;
    const lesson = LL.LESSONS.find((l) => l.id === ui.tutorLessonId) || LL.LESSONS[0];
    ui.tutorMessages.push({ role: 'user', text: question });
    ui.tutorOrbState = 'thinking';
    ui.tutorThinking = true;
    renderTutor();

    try {
      const reply = await LL.AI.requestAI('ask-tutor', {
        question,
        lessonId: lesson.id,
        lessonContext: `${lesson.title}: ${lesson.summary}`,
        model: LL.AI.getActiveModel(state)
      }, state);
      ui.tutorOrbState = 'success';
      ui.tutorMessages.push({
        role: 'assistant',
        source: reply.source || 'demo',
        modelLabel: reply.modelLabel,
        text: reply.answer || 'Here is a helpful summary from the built-in lesson.'
      });
      LL.Storage.logActivity(state, `Asked Tutor Desk about ${lesson.title}`);
    } catch (err) {
      ui.tutorOrbState = 'error';
      showToast(err.message || 'Please wait a moment before asking again.');
    } finally {
      ui.tutorThinking = false;
    }
    renderTutor();
    setTimeout(() => {
      ui.tutorOrbState = 'idle';
      const inst = mainContent.querySelector('.signal-instrument');
      if (inst) {
        inst.classList.remove('success', 'error', 'thinking');
        inst.classList.add('idle');
      }
    }, 1500);
  }

  // 6. QUIZ STUDIO
  function resetQuizState() {
    ui.quizIndex = 0;
    ui.quizSelected = null;
    ui.quizScore = 0;
    ui.quizFinished = false;
  }

  function renderQuiz() {
    const quizKeys = Object.keys(LL.QUIZZES);
    const quiz = LL.QUIZZES[ui.quizLessonId] || LL.QUIZZES[quizKeys[0]];
    const total = quiz.questions.length;

    mainContent.innerHTML = `
      <div class="toolbar">
        <div class="filter-group">
          ${quizKeys.map((k) => `
            <button class="chip ${ui.quizLessonId === k ? 'active' : ''}" data-qkey="${k}">${esc(LL.QUIZZES[k].title)}</button>
          `).join('')}
        </div>
        <span class="pill pill-success">Works 100% Offline</span>
      </div>

      <section class="card stagger-card" style="--stagger:0;max-width:760px;margin:0 auto">
        ${ui.quizFinished ? `
          <div style="text-align:center;padding:24px 10px">
            <span class="pill pill-success">Quiz Complete</span>
            <h2 style="font-family:var(--font-mono);font-size:34px;margin:14px 0 6px">${ui.quizScore} / ${total}</h2>
            <p class="card-subtitle" style="margin-bottom:20px">Score saved locally to your Progress tracker.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
              <button class="btn btn-primary" id="quiz-retry-btn">Retry Quiz</button>
              <button class="btn btn-secondary" data-nav="flashcards">Practice Flashcards</button>
              <button class="btn btn-ghost" data-nav="progress">View Progress</button>
            </div>
          </div>
        ` : (() => {
          const q = quiz.questions[ui.quizIndex];
          const pct = Math.round(((ui.quizIndex + (ui.quizSelected !== null ? 1 : 0)) / total) * 100);
          return `
            <div class="card-header">
              <span class="pill">Question ${ui.quizIndex + 1} of ${total}</span>
              <span style="font-family:var(--font-mono);font-size:13px;color:var(--text-secondary)">Score: ${ui.quizScore}</span>
            </div>
            <div class="progress-bar" style="margin-bottom:18px"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
            <h2 style="margin:0 0 18px;font-family:var(--font-serif);font-size:22px;font-weight:500">${esc(q.question)}</h2>
            <div>
              ${q.options.map((opt, idx) => {
                let cls = '';
                if (ui.quizSelected !== null) {
                  if (idx === q.correctIndex) cls = 'correct';
                  else if (idx === ui.quizSelected) cls = 'wrong';
                }
                return `
                  <button class="quiz-option ${cls}" data-opt="${idx}" ${ui.quizSelected !== null ? 'disabled' : ''}>
                    <span class="pill pill-muted" style="font-family:var(--font-mono)">${String.fromCharCode(65 + idx)}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${ui.quizSelected !== null ? `
              <div class="callout-box" style="margin-top:16px">
                <strong>${ui.quizSelected === q.correctIndex ? 'Correct!' : 'Not quite — here is why:'}</strong>
                <p style="margin:6px 0 0;font-size:13.5px">${esc(q.explanation)}</p>
              </div>
              <div style="display:flex;justify-content:flex-end;margin-top:14px">
                <button class="btn btn-primary" id="quiz-next-btn">${ui.quizIndex + 1 < total ? 'Next Question' : 'See Score Summary'} ${ICONS.arrowRight}</button>
              </div>
            ` : ''}
          `;
        })()}
      </section>
    `;

    mainContent.querySelectorAll('[data-qkey]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.quizLessonId = btn.dataset.qkey; resetQuizState(); renderQuiz(); });
    });
    mainContent.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.opt);
        ui.quizSelected = chosen;
        if (chosen === quiz.questions[ui.quizIndex].correctIndex) ui.quizScore += 1;
        renderQuiz();
      });
    });
    const nextBtn = document.getElementById('quiz-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (ui.quizIndex + 1 < total) {
          ui.quizIndex += 1;
          ui.quizSelected = null;
        } else {
          ui.quizFinished = true;
          state.quizScores[ui.quizLessonId] = {
            score: ui.quizScore,
            total,
            pct: Math.round((ui.quizScore / total) * 100),
            updatedAt: new Date().toLocaleDateString()
          };
          LL.Storage.logActivity(state, `Scored ${ui.quizScore}/${total} on ${quiz.title}`);
          LL.Storage.saveState(state);
        }
        renderQuiz();
      });
    }
    const retryBtn = document.getElementById('quiz-retry-btn');
    if (retryBtn) retryBtn.addEventListener('click', () => { resetQuizState(); renderQuiz(); });
    bindInlineNav();
  }

  // 7. FLASHCARDS (Fixed live DOM toggle so CSS 3D flip actually animates!)
  function initFlashcardOrder() {
    const deck = LL.FLASHCARDS[ui.fcDeckId] || Object.values(LL.FLASHCARDS)[0];
    ui.fcOrder = deck.cards.map((_, i) => i);
    ui.fcIndex = 0;
    ui.fcFlipped = false;
    ui.fcSlideDir = '';
  }

  function renderFlashcards() {
    const deckKeys = Object.keys(LL.FLASHCARDS);
    const deck = LL.FLASHCARDS[ui.fcDeckId] || LL.FLASHCARDS[deckKeys[0]];
    if (!ui.fcOrder.length || ui.fcOrder.length !== deck.cards.length) initFlashcardOrder();
    const cardIdx = ui.fcOrder[ui.fcIndex];
    const card = deck.cards[cardIdx];
    const masteryKey = `${ui.fcDeckId}_${cardIdx}`;
    const status = state.flashcardMastery[masteryKey] || 'unreviewed';
    const slideCls = ui.fcSlideDir ? `slide-${ui.fcSlideDir}` : '';
    ui.fcSlideDir = '';

    mainContent.innerHTML = `
      <div class="toolbar">
        <div class="filter-group">
          ${deckKeys.map((k) => `
            <button class="chip ${ui.fcDeckId === k ? 'active' : ''}" data-deck="${k}">${esc(LL.FLASHCARDS[k].title)}</button>
          `).join('')}
        </div>
        <button class="btn btn-secondary btn-sm" id="fc-shuffle-btn">Shuffle Deck</button>
      </div>

      <div class="flashcard-stage stagger-card" style="--stagger:0">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <span class="pill" style="font-family:var(--font-mono)">Card ${ui.fcIndex + 1} / ${deck.cards.length}</span>
          <span class="pill ${status === 'know' ? 'pill-success' : (status === 'revise' ? 'pill-warning' : 'pill-muted')}">
            ${status === 'know' ? 'Known' : (status === 'revise' ? 'Revise Again' : 'Tap card or press Space to flip')}
          </span>
        </div>

        <div class="flashcard-3d ${ui.fcFlipped ? 'flipped' : ''} ${slideCls}" id="fc-card" tabindex="0" role="button" aria-pressed="${ui.fcFlipped}" aria-label="Flip flashcard">
          <div class="flashcard-face">
            <span class="eyebrow" style="margin-bottom:12px">Question / Term</span>
            <h2 style="margin:0;font-size:23px;line-height:1.35">${esc(card.front)}</h2>
          </div>
          <div class="flashcard-face flashcard-back">
            <span class="eyebrow" style="color:var(--accent-warm);margin-bottom:12px">Answer</span>
            <p style="margin:0;font-size:17px;line-height:1.55;color:#FFFFFF">${esc(card.back)}</p>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button class="btn btn-ghost" id="fc-prev-btn">${ICONS.arrowLeft} Previous</button>
          <div style="display:flex;gap:8px">
            <button class="btn btn-secondary" id="fc-revise-btn">Revise Again</button>
            <button class="btn btn-primary" id="fc-know-btn">${ICONS.check} Know This</button>
          </div>
          <button class="btn btn-ghost" id="fc-next-btn">Next ${ICONS.arrowRight}</button>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.fcDeckId = btn.dataset.deck; initFlashcardOrder(); renderFlashcards(); });
    });
    const cardEl = document.getElementById('fc-card');
    const toggleFlip = () => {
      ui.fcFlipped = !ui.fcFlipped;
      cardEl.classList.toggle('flipped', ui.fcFlipped);
      cardEl.setAttribute('aria-pressed', String(ui.fcFlipped));
    };
    cardEl.addEventListener('click', toggleFlip);
    cardEl.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleFlip(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); document.getElementById('fc-next-btn').click(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); document.getElementById('fc-prev-btn').click(); }
    });
    document.getElementById('fc-prev-btn').addEventListener('click', () => {
      ui.fcIndex = (ui.fcIndex - 1 + deck.cards.length) % deck.cards.length;
      ui.fcFlipped = false;
      ui.fcSlideDir = 'prev';
      renderFlashcards();
    });
    document.getElementById('fc-next-btn').addEventListener('click', () => {
      ui.fcIndex = (ui.fcIndex + 1) % deck.cards.length;
      ui.fcFlipped = false;
      ui.fcSlideDir = 'next';
      renderFlashcards();
    });
    document.getElementById('fc-shuffle-btn').addEventListener('click', () => {
      ui.fcOrder.sort(() => Math.random() - 0.5);
      ui.fcIndex = 0;
      ui.fcFlipped = false;
      ui.fcSlideDir = 'next';
      showToast('Flashcards shuffled');
      renderFlashcards();
    });
    document.getElementById('fc-know-btn').addEventListener('click', () => {
      state.flashcardMastery[masteryKey] = 'know';
      LL.Storage.logActivity(state, `Mastered flashcard in ${deck.title}`);
      ui.fcIndex = (ui.fcIndex + 1) % deck.cards.length;
      ui.fcFlipped = false;
      ui.fcSlideDir = 'next';
      renderFlashcards();
    });
    document.getElementById('fc-revise-btn').addEventListener('click', () => {
      state.flashcardMastery[masteryKey] = 'revise';
      LL.Storage.saveState(state);
      ui.fcIndex = (ui.fcIndex + 1) % deck.cards.length;
      ui.fcFlipped = false;
      ui.fcSlideDir = 'next';
      renderFlashcards();
    });
  }

  // 8. STUDY NOTEBOOK (SAVED RESOURCES)
  function renderSaved() {
    const bookmarkedLessons = LL.LESSONS.filter((l) => state.bookmarks.includes(l.id));
    const notes = state.savedNotes || [];

    mainContent.innerHTML = `
      <div class="split-grid">
        <section class="card stagger-card" style="--stagger:0">
          <div class="card-header">
            <div>
              <span class="eyebrow">Offline Access</span>
              <h3 class="card-title" style="margin-top:4px">Bookmarked Lessons (${bookmarkedLessons.length})</h3>
            </div>
          </div>
          ${bookmarkedLessons.length === 0 ? '<p class="card-subtitle">No bookmarked lessons yet. Bookmark any lesson in Lessons Library for instant offline access.</p>' : `
            <div class="lesson-row-list">
              ${bookmarkedLessons.map((l) => `
                <div class="lesson-mini-card">
                  <div class="lesson-mini-meta">
                    <h4>${esc(l.title)}</h4>
                    <p>${esc(l.subject)} • ${esc(l.level)}</p>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-primary btn-sm open-lesson-btn" data-lesson-id="${l.id}">Open</button>
                    <button class="btn btn-ghost btn-sm remove-bm-btn" data-id="${l.id}">Remove</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>

        <section class="card stagger-card" style="--stagger:1">
          <div class="card-header">
            <div>
              <span class="eyebrow">Saved Excerpts</span>
              <h3 class="card-title" style="margin-top:4px">Study Notes (${notes.length})</h3>
            </div>
          </div>
          ${notes.length === 0 ? '<p class="card-subtitle">Save generated study packs or Tutor Desk explanations to keep them locally.</p>' : `
            <div class="lesson-row-list">
              ${notes.map((n) => `
                <div class="lesson-mini-card" style="flex-direction:column;align-items:stretch">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
                    <strong>${esc(n.title)}</strong>
                    <span class="pill pill-muted">${esc(n.source)}</span>
                  </div>
                  <p style="margin:6px 0;font-size:13px;color:var(--text-secondary)">${formatSimpleText(n.content)}</p>
                  <div style="display:flex;gap:8px;justify-content:flex-end">
                    <button class="btn btn-ghost btn-sm copy-note-btn" data-id="${n.id}">Copy</button>
                    <button class="btn btn-danger btn-sm del-note-btn" data-id="${n.id}">Delete</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    `;

    mainContent.querySelectorAll('.open-lesson-btn').forEach((btn) => {
      btn.addEventListener('click', () => navigate('lesson', { lessonId: btn.dataset.lessonId }));
    });
    mainContent.querySelectorAll('.remove-bm-btn').forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.id));
    });
    mainContent.querySelectorAll('.copy-note-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const note = notes.find((n) => n.id === btn.dataset.id);
        if (note) { navigator.clipboard?.writeText(note.content); showToast('Note copied'); }
      });
    });
    mainContent.querySelectorAll('.del-note-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.savedNotes = state.savedNotes.filter((n) => n.id !== btn.dataset.id);
        LL.Storage.saveState(state);
        renderSaved();
        showToast('Note removed');
      });
    });
  }

  // 9. PROGRESS
  function renderProgress() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const masteredCount = Object.values(state.flashcardMastery || {}).filter((v) => v === 'know').length;
    const quizEntries = Object.entries(state.quizScores || {});

    mainContent.innerHTML = `
      <div class="kpi-row" style="margin-bottom:20px">
        <div class="card card-interactive kpi-card stagger-card" style="--stagger:0">
          <span class="kpi-label">Lessons Completed</span>
          <div class="kpi-value">${state.completedLessons.length} / ${LL.LESSONS.length}</div>
        </div>
        <div class="card card-interactive kpi-card stagger-card" style="--stagger:1">
          <span class="kpi-label">Quizzes Attempted</span>
          <div class="kpi-value"><span data-count-target="${quizEntries.length}">${quizEntries.length}</span></div>
        </div>
        <div class="card card-interactive kpi-card stagger-card" style="--stagger:2">
          <span class="kpi-label">Flashcards Mastered</span>
          <div class="kpi-value"><span data-count-target="${masteredCount}">${masteredCount}</span></div>
        </div>
      </div>

      <div class="split-grid">
        <section class="card stagger-card" style="--stagger:3">
          <div class="card-header">
            <div>
              <h3 class="card-title">Weekly Activity</h3>
              <p class="card-subtitle">${state.isDemoBaseline ? 'Sample baseline metrics (updates as you study)' : 'Includes your live local study activity'}</p>
            </div>
            <span class="pill pill-muted">${state.isDemoBaseline ? 'Baseline' : 'Local Data'}</span>
          </div>
          <div class="bar-chart">
            ${state.weeklyPoints.map((val, i) => `
              <div class="bar-col">
                <span style="font-family:var(--font-mono);font-size:11px;color:var(--accent-sky)">${val}</span>
                <div class="bar-fill" style="--bar-idx:${i};height:${Math.max(10, val)}%"></div>
                <span class="bar-label">${days[i]}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card stagger-card" style="--stagger:4">
          <div class="card-header">
            <h3 class="card-title">Quiz Scores & Recent Activity</h3>
          </div>
          ${quizEntries.length ? quizEntries.map(([id, s]) => {
            const q = LL.QUIZZES[id];
            return `<div class="setting-row"><span>${esc(q ? q.title : id)}</span><span class="pill pill-success">${s.score}/${s.total} (${s.pct}%)</span></div>`;
          }).join('') : '<p class="card-subtitle">No quizzes completed yet. Try the built-in Chloroplast quiz in Quiz Studio.</p>'}
          <h4 style="margin:18px 0 8px;font-size:13.5px;color:var(--accent-sky)">Recent Activity</h4>
          ${(state.recentActivity || []).slice(0, 6).map((a) => `
            <div class="setting-row" style="padding:8px 0">
              <span style="font-size:13px">${esc(a.text)}</span>
              <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">${esc(a.time)}</span>
            </div>
          `).join('')}
        </section>
      </div>
    `;
  }

  // 10. PREFERENCES & ACCESSIBILITY
  function renderSettings() {
    const p = state.prefs;
    mainContent.innerHTML = `
      <div class="split-grid">
        <section class="card stagger-card" style="--stagger:0">
          <span class="eyebrow">Comfort & Display</span>
          <h3 class="card-title" style="margin:4px 0">Reading & Accessibility</h3>
          <p class="card-subtitle" style="margin-bottom:14px">Stored locally on your device for comfortable offline study.</p>

          <div class="setting-row">
            <div><strong>High-Contrast Mode</strong><div class="card-subtitle">Stronger borders and maximum text contrast</div></div>
            <label class="switch"><input type="checkbox" id="pref-contrast" ${p.highContrast ? 'checked' : ''}><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><strong>Dyslexia-Friendly Reading Spacing</strong><div class="card-subtitle">Wider letter & word spacing inside Lesson Reader</div></div>
            <label class="switch"><input type="checkbox" id="pref-dyslexia" ${p.dyslexiaFont ? 'checked' : ''}><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><strong>Reduce Motion</strong><div class="card-subtitle">Disables page transitions, staggers, and harmonic animations</div></div>
            <label class="switch"><input type="checkbox" id="pref-motion" ${p.reducedMotion ? 'checked' : ''}><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><strong>Low-Data / Low-Power Mode</strong><div class="card-subtitle">Disables backdrop blur and continuous ambient motion</div></div>
            <label class="switch"><input type="checkbox" id="pref-lowdata" ${p.lowData ? 'checked' : ''}><span class="slider"></span></label>
          </div>
          <div class="setting-row">
            <div><strong>Reader Paper Theme</strong></div>
            <select class="form-control" id="pref-theme" style="width:150px">
              <option value="dark" ${p.readerTheme === 'dark' ? 'selected' : ''}>Dark Slate</option>
              <option value="light" ${p.readerTheme === 'light' ? 'selected' : ''}>Crisp Light</option>
              <option value="warm" ${p.readerTheme === 'warm' ? 'selected' : ''}>Warm Sepia</option>
            </select>
          </div>
        </section>

        <section class="card stagger-card" style="--stagger:1">
          <span class="eyebrow">Engine & Storage</span>
          <h3 class="card-title" style="margin:4px 0">Gemini Model & Privacy</h3>
          <p class="card-subtitle" style="margin-bottom:14px">NIRMAN LAB Inclusive Learning Workspace</p>

          <div class="setting-row">
            <div>
              <strong>Preferred Gemini Model</strong>
              <div class="card-subtitle">Used when live server API key is active</div>
            </div>
            <div style="min-width:210px">
              ${renderModelSelect('pref-gemini-model')}
            </div>
          </div>
          <div class="setting-row">
            <div><strong>Connectivity</strong><div class="card-subtitle">Built-in lessons work offline; live Gemini requires internet</div></div>
            <span class="pill ${navigator.onLine ? 'pill-success' : 'pill-warning'}">${navigator.onLine ? 'Online' : 'Offline'}</span>
          </div>
          <div class="setting-row">
            <div><strong>AI Service Status</strong><div class="card-subtitle">API keys stay strictly server-side (never in browser storage)</div></div>
            <span class="pill">${LL.AI.getStatus().toUpperCase()}</span>
          </div>
          <div class="setting-row">
            <div><strong>Clear Local App Data</strong><div class="card-subtitle">Reset progress, saved notes, bookmarks, and preferences</div></div>
            <button class="btn btn-danger btn-sm" id="clear-data-btn">Clear Data</button>
          </div>

          <div class="callout-box" style="margin-top:16px">
            <strong>Responsible AI Notice</strong>
            <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary)">LearnLite AI supports students with structured study aids, but AI does not replace teachers and cannot guarantee exam outcomes. Accessibility controls are reading comfort preferences.</p>
          </div>
        </section>
      </div>
    `;

    bindModelSelect('pref-gemini-model');

    const bindCheck = (id, key) => {
      document.getElementById(id).addEventListener('change', (e) => {
        state.prefs[key] = e.target.checked;
        LL.Storage.saveState(state);
        applyGlobalPrefs();
        showToast('Preference saved');
      });
    };
    bindCheck('pref-contrast', 'highContrast');
    bindCheck('pref-dyslexia', 'dyslexiaFont');
    bindCheck('pref-motion', 'reducedMotion');
    bindCheck('pref-lowdata', 'lowData');

    document.getElementById('pref-theme').addEventListener('change', (e) => {
      state.prefs.readerTheme = e.target.value;
      LL.Storage.saveState(state);
      showToast('Reader paper theme updated');
    });

    document.getElementById('clear-data-btn').addEventListener('click', () => {
      openModal('Clear Local Data?', `
        <p style="margin-top:0;color:var(--text-secondary)">This resets your local progress, quiz scores, bookmarks, saved notes, and reading preferences back to the default demo baseline.</p>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px">
          <button class="btn btn-ghost" id="cancel-clear-btn">Cancel</button>
          <button class="btn btn-danger" id="confirm-clear-btn">Yes, Clear Local Data</button>
        </div>
      `);
      document.getElementById('cancel-clear-btn').addEventListener('click', closeModal);
      document.getElementById('confirm-clear-btn').addEventListener('click', () => {
        state = LL.Storage.clearState();
        closeModal();
        showToast('Local data cleared');
        render(true);
      });
    });
  }

  // =========================================================================
  // Shared Event Bindings & Initialization
  // =========================================================================
  function bindInlineNav() {
    mainContent.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-nav')));
    });
  }

  document.querySelectorAll('.sidebar [data-nav], .top-header [data-nav], .mobile-bottom-nav [data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.getAttribute('data-nav')));
  });

  document.getElementById('sidebar-collapse-btn').addEventListener('click', () => {
    appShell.classList.toggle('sidebar-collapsed');
  });

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
  });
  sidebarBackdrop.addEventListener('click', () => {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
  });

  globalSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      ui.exploreQuery = globalSearch.value;
      navigate('explore');
    }
  });

  // Quick '/' focus shortcut for header search
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      globalSearch.focus();
    }
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

  document.getElementById('open-demo-guide-btn').addEventListener('click', () => {
    openModal('NIRMAN LAB — 2–3 Minute Walkthrough', `
      <ol style="padding-left:20px;line-height:1.75;margin-top:0">
        <li><strong>Overview Desk:</strong> Highlight the cobalt-to-midnight workspace, weekly schedule, progress ring, and Tutor Signal instrument.</li>
        <li><strong>Built-in Demo Lesson:</strong> Click <em>Open Chloroplast Lesson</em> to view the Class 9 Biology lesson & labelled vector diagram.</li>
        <li><strong>Reading Comfort:</strong> Adjust font size, Light/Warm/Dark paper surface, Dyslexia spacing, and <em>Listen (TTS)</em>.</li>
        <li><strong>Quiz & Flashcards:</strong> Open the Chloroplast quiz (instant explanations) and 3D flip flashcards.</li>
        <li><strong>Gemini 3.5 – 3.8 & Offline Resilience:</strong> Show Study Pack Lab & Tutor Desk running newer Gemini Flash models when configured, or cleanly labelled <em>Demo Mode</em> offline.</li>
      </ol>
      <div style="display:flex;justify-content:flex-end;margin-top:14px">
        <button class="btn btn-primary" id="start-demo-now-btn">Open Chloroplast Lesson</button>
      </div>
    `);
    document.getElementById('start-demo-now-btn').addEventListener('click', () => {
      closeModal();
      navigate('lesson', { lessonId: 'class-9-biology-chloroplast' });
    });
  });

  aiStatusPill.addEventListener('click', () => {
    const activeModel = LL.AI.getModelInfo(LL.AI.getActiveModel(state));
    openModal('Gemini Model & Offline Status', `
      <p style="margin-top:0"><strong>Current Mode:</strong> ${esc(aiStatusLabel.textContent)}</p>
      <p><strong>Selected Model:</strong> <code>${esc(activeModel.id)}</code> — ${esc(activeModel.description)}</p>
      <p style="color:var(--text-secondary)">Built-in lessons, quizzes, flashcards, and local progress remain available offline. To enable live Google Gemini generation, deploy with <code>GEMINI_API_KEY</code> and <code>GEMINI_MODEL</code> (default <code>gemini-3.8-flash</code>) configured on the server.</p>
    `);
  });

  document.getElementById('a11y-quick-btn').addEventListener('click', () => navigate('settings'));
  document.getElementById('notif-btn').addEventListener('click', () => {
    document.getElementById('notif-dot').classList.add('hidden');
    openModal('Study Library Updates', `
      <div class="callout-box" style="margin-top:0">
        <strong>Built-in Offline Library Ready</strong>
        <p style="margin:4px 0 0;font-size:13px;color:var(--text-secondary)">Class 9 Biology (Chloroplast), Ohm's Law, Indus Valley Civilization, Solar Harvester Blueprint, and Viva Rubrics are bundled offline. Supported live models: Gemini 3.8 Flash, 3.7 Flash, 3.6 Flash, 3.5 Flash, and 3.5 Flash-Lite.</p>
      </div>
    `);
  });

  function initCustomCursor() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const ring = document.createElement('div');
    ring.className = 'custom-cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    const tick = () => {
      if (state.prefs.reducedMotion || state.prefs.lowData) {
        rafId = null;
        return;
      }
      curX += (targetX - curX) * 0.24;
      curY += (targetY - curY) * 0.24;
      const halfW = ring.offsetWidth / 2;
      const halfH = ring.offsetHeight / 2;
      ring.style.transform = `translate3d(${(curX - halfW).toFixed(1)}px, ${(curY - halfH).toFixed(1)}px, 0)`;

      if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    document.addEventListener('mousemove', (e) => {
      if (state.prefs.reducedMotion || state.prefs.lowData) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!ring.classList.contains('visible')) {
        curX = targetX;
        curY = targetY;
        ring.classList.add('visible');
      }
      const overInteractive = Boolean(e.target?.closest?.('a, button, [role="button"], select, .switch, .chip, .seg-btn, .day-cell, .quiz-option, .flashcard-3d'));
      const overText = !overInteractive && Boolean(e.target?.closest?.('input[type="text"], input[type="search"], textarea'));
      ring.classList.toggle('hover', overInteractive);
      ring.classList.toggle('text-mode', overText);
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('mousedown', () => ring.classList.add('down'));
    document.addEventListener('mouseup', () => ring.classList.remove('down'));
    document.addEventListener('mouseleave', () => ring.classList.remove('visible'));
    window.addEventListener('blur', () => ring.classList.remove('visible', 'down', 'hover'));
  }

  initCustomCursor();

  window.addEventListener('online', () => { LL.AI.detectAiStatus().then(updateStatusUI); showToast('Back online'); });
  window.addEventListener('offline', () => { updateStatusUI(); showToast('Offline mode active — built-in lessons remain available'); });

  // Register Service Worker when served over http/https
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Boot
  LL.AI.detectAiStatus().finally(() => {
    updateStatusUI();
    render(true);
  });
})();
