/* ==========================================================================
   app.js — Zero to Flask Interactive Study Platform (Vanilla JS, Zero Deps)
   SQLite Mastery + 6 Spiral Phases · 27 Self-Contained Lessons · 81 Micro-Steps
   3-Mode Coding Lab (HTTP/Flask, Live HTMX 0-Reload Simulator, SQLite+Charts)
   100% EN + বাংলা Parity · Dynamic progress.txt Sync & Milestone Celebrations
   ========================================================================== */
(function () {
  'use strict';

  var CURRICULUM = window.STUDY_CURRICULUM;
  var SANDBOX = window.StudySandbox;
  var LABS = window.StudyLabs;
  var DIAGRAMS = window.STUDY_DIAGRAMS;
  var PROG_TXT = window.StudyProgressTxt;
  var BN_UI = window.STUDY_BN_UI || {};
  var BN_LESSONS = window.STUDY_BN_LESSONS || {};
  var BN_STEPS = window.STUDY_BN_STEPS || {};

  var STORAGE_DONE = 'ztf-completed-steps-v2';
  var STORAGE_DRAFTS = 'ztf-step-drafts-v2';
  var STORAGE_LOC = 'ztf-last-location-v2';
  var STORAGE_CELEBRATED = 'ztf-celebrated-v2';
  var STORAGE_LAB_RATIO = 'ztf-lab-ratio-v1';

  var MIN_THEORY_PX = 340;
  var MIN_LAB_PX = 340;
  var MAX_LAB_RATIO = 0.72;
  var DEFAULT_LAB_RATIO = 0.46;
  var SIDEBAR_WIDTH_PX = 248;
  var RESIZER_WIDTH_PX = 10;

  var TEXT_SIZES = ['normal', 'large', 'compact'];

  var initThemeAttr = document.documentElement.getAttribute('data-theme');
  var state = {
    lang: document.documentElement.getAttribute('data-lang') === 'bn' ? 'bn' : 'en',
    theme: (initThemeAttr === 'dracula-light' || initThemeAttr === 'latte') ? 'dracula-light' : 'dracula',
    textSize: 'normal',
    codeWrap: document.documentElement.getAttribute('data-code-wrap') !== 'false',
    labOpen: true,
    sidebarOpen: false,
    labRatio: DEFAULT_LAB_RATIO,
    mobileView: 'lesson',
    activePhaseId: CURRICULUM.phases[0].id,
    activeLessonId: CURRICULUM.lessons[0].id,
    activeStepId: CURRICULUM.lessons[0].steps[0].id,
    completedSteps: {},
    celebrated: {},
    drafts: {},
    quizAnswers: {},
    expandedLessons: {},
    customHttpReq: null,
    htmxSim: null,
    htmxStepId: null,
    htmxCodeKey: null,
    lastEval: null,
    showStepHint: false,
    showSchemaPeek: false,
    jinjaViewMode: 'preview',
    modalOpen: false
  };

  var debounceTimer = null;
  var toastTimer = null;
  var serverSyncAvailable = true;

  function esc(str) {
    return SANDBOX.escapeHtml(str);
  }

  function isBn() {
    return state.lang === 'bn';
  }

  function ui(section, key, enFallback) {
    // Buttons, menus and titles stay in English. Only lesson text is Bengali.
    if (false && isBn() && BN_UI[section] && BN_UI[section][key] !== undefined) {
      return BN_UI[section][key];
    }
    return enFallback;
  }

  function getPhaseById(id) {
    return CURRICULUM.phases.find(function (p) { return p.id === id; }) || CURRICULUM.phases[0];
  }

  function getLessonById(id) {
    return CURRICULUM.lessonsById[id] || CURRICULUM.lessons[0];
  }

  function getStepById(id) {
    return CURRICULUM.stepsById[id] || CURRICULUM.flatSteps[0];
  }

  function getPhaseTitle(phase) {
    if (false && isBn() && BN_UI.phases && BN_UI.phases[phase.id]) {
      return BN_UI.phases[phase.id].title;
    }
    return phase.title;
  }

  function getLessonText(lesson) {
    var bn = isBn() ? BN_LESSONS[lesson.id] : null;
    return {
      title: lesson.title,
      summary: (bn && bn.summary) || lesson.summary,
      problemHeading: (bn && bn.problemHeading) || lesson.problem.heading,
      problemParagraphs: (bn && bn.problemParagraphs) || lesson.problem.paragraphs,
      analogyTitle: (bn && bn.analogyTitle) || lesson.analogy.title,
      analogyParagraphs: (bn && bn.analogyParagraphs) || lesson.analogy.paragraphs,
      syntaxIntro: (bn && bn.syntaxIntro) || lesson.syntax.intro,
      recap: (bn && bn.recap) || lesson.recap
    };
  }

  function getStepText(step) {
    var bn = isBn() ? BN_STEPS[step.id] : null;
    return {
      title: step.title,
      goal: (bn && bn.goal) || step.goal,
      hint: (bn && bn.hint) || step.hint
    };
  }

  /* ========================================================================
     PERSISTENCE: localStorage + Automatic progress.txt Server Sync
     ======================================================================== */

  function getValidIds() {
    return PROG_TXT.getValidStepIds(CURRICULUM);
  }

  function loadLocalState() {
    try {
      var savedDone = JSON.parse(localStorage.getItem(STORAGE_DONE) || '{}');
      state.completedSteps = PROG_TXT.sanitizeCompletedMap(savedDone, getValidIds());
      var savedDrafts = JSON.parse(localStorage.getItem(STORAGE_DRAFTS) || '{}');
      if (savedDrafts && typeof savedDrafts === 'object') state.drafts = savedDrafts;
      var savedCel = JSON.parse(localStorage.getItem(STORAGE_CELEBRATED) || '{}');
      if (savedCel && typeof savedCel === 'object') state.celebrated = savedCel;
      var savedLoc = JSON.parse(localStorage.getItem(STORAGE_LOC) || 'null');
      if (savedLoc && savedLoc.lessonId && CURRICULUM.lessonsById[savedLoc.lessonId]) {
        var les = CURRICULUM.lessonsById[savedLoc.lessonId];
        state.activePhaseId = les.phaseId;
        state.activeLessonId = les.id;
        state.activeStepId = (savedLoc.stepId && CURRICULUM.stepsById[savedLoc.stepId]) ? savedLoc.stepId : les.steps[0].id;
      }
      var savedSize = localStorage.getItem('text-size-pref');
      if (TEXT_SIZES.indexOf(savedSize) !== -1) state.textSize = savedSize;
      var savedRatio = parseFloat(localStorage.getItem(STORAGE_LAB_RATIO) || '');
      if (isFinite(savedRatio) && savedRatio >= 0.15 && savedRatio <= 0.85) {
        state.labRatio = savedRatio;
      }
    } catch (_) {
      // Safe fallback when storage is unavailable
    }
    state.sidebarOpen = false;
    state.expandedLessons[state.activeLessonId] = true;
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_DONE, JSON.stringify(state.completedSteps));
      localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(state.drafts));
      localStorage.setItem(STORAGE_CELEBRATED, JSON.stringify(state.celebrated));
      localStorage.setItem(STORAGE_LOC, JSON.stringify({
        phaseId: state.activePhaseId,
        lessonId: state.activeLessonId,
        stepId: state.activeStepId
      }));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function syncProgressFromServer(silent) {
    if (window.location.protocol === 'file:' || typeof fetch !== 'function') {
      serverSyncAvailable = false;
      return Promise.resolve();
    }
    return fetch('/api/progress', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('no-api');
        return r.json();
      })
      .then(function (data) {
        serverSyncAvailable = true;
        if (data && data.completedSteps && typeof data.completedSteps === 'object') {
          var clean = PROG_TXT.sanitizeCompletedMap(data.completedSteps, getValidIds());
          state.completedSteps = clean;
          state.celebrated = PROG_TXT.getReachedMilestoneKeys(PROG_TXT.computeProgressStats(CURRICULUM, state.completedSteps));
          saveLocalState();
          renderAll();
          if (!silent) showToast(ui('tracker', 'importedToast', 'Reloaded progress from progress.txt!'));
        }
      })
      .catch(function () {
        serverSyncAvailable = false;
      });
  }

  function pushProgressToServer() {
    saveLocalState();
    if (!serverSyncAvailable || window.location.protocol === 'file:' || typeof fetch !== 'function') return;
    fetch('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completedSteps: state.completedSteps })
    }).catch(function () {
      // Offline / static fallback silently ignored
    });
  }

  function updateCompletion(nextMap) {
    var prevStats = PROG_TXT.computeProgressStats(CURRICULUM, state.completedSteps);
    state.completedSteps = PROG_TXT.sanitizeCompletedMap(nextMap, getValidIds());
    var nextStats = PROG_TXT.computeProgressStats(CURRICULUM, state.completedSteps);
    var milestone = PROG_TXT.detectNewMilestone(prevStats, nextStats, state.celebrated);
    if (milestone) {
      state.celebrated[milestone.key] = true;
      triggerCelebration(milestone);
    }
    pushProgressToServer();
    renderProgressWidgets();
    renderSidebar();
    renderLessonStepBar();
    renderLessonHeaderDoneBtn();
    if (state.modalOpen) renderProgressModal();
  }

  /* ========================================================================
     CELEBRATION CONFETTI & TOAST
     ======================================================================== */

  function showToast(msg) {
    var el = document.getElementById('celebration-toast');
    if (!el) return;
    el.innerHTML =
      '<span class="celebration-toast-icon" aria-hidden="true">✓</span>' +
      '<div class="celebration-toast-copy"><span class="celebration-toast-body">' + esc(msg) + '</span></div>' +
      '<button type="button" class="celebration-toast-close" data-dismiss-toast="1" aria-label="Dismiss notification">×</button>';
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 4800);
  }

  function triggerCelebration(milestone) {
    var msg = '';
    if (milestone.type === 'grand') {
      msg = ui('celebration', 'grand', 'Incredible! You completed 100% of all {total} steps across the course!').replace('{total}', String(CURRICULUM.totalSteps));
    } else if (milestone.type === 'percent') {
      msg = ui('celebration', 'percent', 'Awesome milestone! You reached {pct}% course completion!').replace('{pct}', String(milestone.percent));
    } else if (milestone.type === 'section') {
      msg = ui('celebration', 'section', 'Phase complete! You finished {section}!').replace('{section}', milestone.sectionTitle || '');
    } else {
      msg = ui('celebration', 'first', 'First step complete! Great start!');
    }
    showToast(msg);
    runConfetti(milestone.type === 'grand' ? 120 : 60);
  }

  function runConfetti(count) {
    var canvas = document.getElementById('celebration-canvas');
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var ctx = canvas.getContext('2d');
    var colors = state.theme === 'dracula-light'
      ? ['#8839EF', '#1E66F5', '#179299', '#40A02B', '#FE640B', '#EA76CB', '#DF8E1D']
      : ['#CBA6F7', '#89B4FA', '#94E2D5', '#A6E3A1', '#FAB387', '#F5C2E7', '#F9E2AF'];
    var parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4.5,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2
      });
    }
    var frames = 0;
    function frame() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var alive = false;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y < canvas.height + 20) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive && frames < 150) {
        window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    window.requestAnimationFrame(frame);
  }

  /* ========================================================================
     NAVIGATION & STEP SELECTION
     ======================================================================== */

  function selectPhase(phaseId) {
    var phase = getPhaseById(phaseId);
    state.activePhaseId = phase.id;
    var firstLesson = phase.topics[0] && phase.topics[0].lesson;
    if (firstLesson) {
      selectLesson(firstLesson.id, firstLesson.steps[0].id);
    }
  }

  function selectLesson(lessonId, stepId, openLabOnMobile) {
    var lesson = getLessonById(lessonId);
    state.activePhaseId = lesson.phaseId;
    state.activeLessonId = lesson.id;
    state.expandedLessons = {};
    state.expandedLessons[lesson.id] = true;
    var targetStep = (stepId && CURRICULUM.stepsById[stepId]) ? CURRICULUM.stepsById[stepId] : lesson.steps[0];
    state.activeStepId = targetStep.id;
    state.customHttpReq = null;
    state.htmxSim = null;
    state.htmxStepId = null;
    state.showStepHint = false;
    state.showSchemaPeek = false;
    state.jinjaViewMode = 'preview';
    if (openLabOnMobile) {
      state.mobileView = 'lab';
    }
    saveLocalState();
    if (window.innerWidth <= 960) {
      closeMobileDrawer();
    }
    renderAll();
    var mainEl = document.getElementById('main-content');
    if (mainEl && !openLabOnMobile) mainEl.scrollTop = 0;
    if (!openLabOnMobile) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function selectStepOnly(stepId, openLabOnMobile) {
    var step = getStepById(stepId);
    if (step.lessonId !== state.activeLessonId) {
      selectLesson(step.lessonId, step.id, openLabOnMobile);
      return;
    }
    state.activeStepId = step.id;
    state.customHttpReq = null;
    state.htmxSim = null;
    state.htmxStepId = null;
    state.showStepHint = false;
    state.showSchemaPeek = false;
    state.jinjaViewMode = 'preview';
    if (openLabOnMobile) {
      state.mobileView = 'lab';
      applyLayoutAttrs();
    }
    saveLocalState();
    renderSidebar();
    renderLessonStepBar();
    renderLab();
  }

  function getStepCode(step) {
    if (Object.prototype.hasOwnProperty.call(state.drafts, step.id)) {
      return state.drafts[step.id];
    }
    return step.starterCode || '';
  }

  /* ========================================================================
     TOPBAR, PROGRESS & SIDEBAR RENDERING
     ======================================================================== */

  function applyLayoutAttrs() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-lang', state.lang);
    document.documentElement.setAttribute('lang', state.lang);
    document.documentElement.setAttribute('data-code-wrap', state.codeWrap ? 'true' : 'false');
    document.body.setAttribute('data-text-size', state.textSize);

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', state.theme === 'dracula-light' ? '#EFF1F5' : '#181825');
    }

    var layout = document.getElementById('app-layout');
    if (layout) {
      layout.setAttribute('data-lab-open', state.labOpen ? 'true' : 'false');
      layout.setAttribute('data-sidebar-open', state.sidebarOpen ? 'true' : 'false');
      layout.setAttribute('data-mobile-view', state.mobileView);
    }

    var sb = document.getElementById('sidebar');
    var bd = document.getElementById('drawer-backdrop');
    var menuBtn = document.getElementById('menu-toggle');
    var menuLbl = document.getElementById('menu-toggle-label');
    var drawerClose = document.getElementById('drawer-close');
    var resizer = document.getElementById('split-resizer');
    var isMobile = window.innerWidth <= 960;

    if (sb) {
      sb.classList.toggle('is-open', state.sidebarOpen);
      sb.setAttribute('aria-hidden', state.sidebarOpen ? 'false' : 'true');
    }
    if (bd) {
      bd.hidden = !(state.sidebarOpen && isMobile);
    }
    if (menuBtn) {
      var tip = state.sidebarOpen
        ? ui('topbar', 'sectionsHide', 'Hide sections')
        : ui('topbar', 'sectionsShow', 'Show sections');
      menuBtn.setAttribute('aria-expanded', state.sidebarOpen ? 'true' : 'false');
      menuBtn.setAttribute('title', tip);
      menuBtn.setAttribute('aria-label', tip);
    }
    if (menuLbl) {
      menuLbl.textContent = ui('topbar', 'sectionsToggle', 'Sections');
    }
    if (drawerClose) {
      var hideTip = ui('topbar', 'sectionsHide', 'Hide sections');
      drawerClose.setAttribute('title', hideTip);
      drawerClose.setAttribute('aria-label', hideTip);
    }
    if (resizer) {
      resizer.setAttribute('aria-label', ui('topbar', 'resizeLabel', 'Resize theory and lab panels'));
      resizer.setAttribute('title', ui('topbar', 'resizeHint', 'Drag to resize · Double-click to reset'));
    }

    var mobileTabs = document.querySelectorAll('.mobile-view-tab');
    mobileTabs.forEach(function (btn) {
      btn.setAttribute('aria-selected', btn.getAttribute('data-mobile-view') === state.mobileView ? 'true' : 'false');
      if (btn.getAttribute('data-mobile-view') === 'lesson') {
        btn.textContent = ui('topbar', 'mobileLesson', 'Lesson');
      } else {
        btn.textContent = ui('topbar', 'mobileLab', 'Practice Lab');
      }
    });

    applySplitWidth();
    if (window.StudyCodeEditor) {
      window.StudyCodeEditor.setTheme(state.theme);
      window.StudyCodeEditor.layout();
    }
  }

  function renderTopbar() {
    applyLayoutAttrs();

    var skipEl = document.getElementById('skip-link');
    if (skipEl) skipEl.textContent = ui('skipLink', 'skipLink', 'Skip to lesson');

    var phaseBtns = document.querySelectorAll('.subject-tab[data-phase]');
    phaseBtns.forEach(function (btn) {
      var pid = btn.getAttribute('data-phase');
      var isActive = pid === state.activePhaseId;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      var ph = getPhaseById(pid);
      btn.textContent = ph.shortTitle;
      btn.title = getPhaseTitle(ph);
    });

    var labBtn = document.getElementById('lab-toggle-btn');
    if (labBtn) {
      labBtn.setAttribute('aria-pressed', state.labOpen ? 'true' : 'false');
      labBtn.textContent = state.labOpen
        ? ui('topbar', 'labOpen', 'Lab: Open')
        : ui('topbar', 'labClosed', 'Lab: Closed');
    }

    var tsBtn = document.getElementById('text-size-btn');
    if (tsBtn) {
      var prefix = ui('topbar', 'textPrefix', 'Text: ');
      var labelMap = {
        normal: ui('topbar', 'textNormal', 'Normal'),
        large: ui('topbar', 'textLarge', 'Large'),
        compact: ui('topbar', 'textCompact', 'Compact')
      };
      tsBtn.innerHTML =
        '<span class="text-size-icon" aria-hidden="true">Aa</span>' +
        '<span class="text-size-prefix">' + esc(prefix) + '</span>' +
        '<span class="text-size-val">' + esc(labelMap[state.textSize] || 'Normal') + '</span>';
    }

    var langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.setAttribute('aria-pressed', isBn() ? 'true' : 'false');
      langBtn.innerHTML =
        '<svg class="lang-globe-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>' +
        '<span class="lang-btn-label">' + (isBn() ? 'English' : 'বাংলা') + '</span>';
      langBtn.title = isBn() ? 'Switch to English' : 'বাংলায় পড়ুন';
      langBtn.setAttribute('aria-label', isBn() ? 'Switch language to English' : 'Switch language to Bengali');
    }

    var themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      var isLight = state.theme === 'dracula-light';
      var sunSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
      var moonSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';
      themeBtn.innerHTML = isLight ? moonSvg : sunSvg;
      themeBtn.title = isLight
        ? ui('topbar', 'themeDarkTitle', 'Switch to dark mode')
        : ui('topbar', 'themeLightTitle', 'Switch to light mode');
    }
  }

  function renderProgressWidgets() {
    var stats = PROG_TXT.computeProgressStats(CURRICULUM, state.completedSteps);
    var activeSec = stats.sections.find(function (s) { return s.id === state.activePhaseId; }) || stats.sections[0];
    var activePhase = getPhaseById(state.activePhaseId);

    var topText = document.getElementById('topbar-progress-text');
    var topFill = document.getElementById('topbar-progress-fill');
    if (topText) topText.textContent = stats.done + '/' + stats.total + ' · ' + stats.percent + '%';
    if (topFill) {
      topFill.style.width = stats.percent + '%';
      topFill.classList.toggle('has-progress', stats.percent > 0);
    }

    var ovLbl = document.getElementById('overall-progress-label');
    var ovPct = document.getElementById('overall-progress-percent');
    var ovBar = document.getElementById('overall-progress-bar');
    var ovFill = document.getElementById('overall-progress-fill');
    if (ovLbl) ovLbl.textContent = ui('sidebar', 'overallPrefix', 'Overall:') + ' ' + stats.done + '/' + stats.total;
    if (ovPct) ovPct.textContent = stats.percent + '%';
    if (ovBar) ovBar.setAttribute('aria-valuenow', String(stats.percent));
    if (ovFill) ovFill.style.width = stats.percent + '%';

    var trackerLink = document.getElementById('sidebar-open-tracker-btn');
    if (trackerLink) trackerLink.textContent = ui('sidebar', 'openTracker', 'Progress Tracker');

    var pLbl = document.getElementById('progress-label');
    var pPct = document.getElementById('progress-percent');
    var pBar = document.getElementById('progress-bar');
    var pFill = document.getElementById('progress-fill');
    if (activeSec) {
      if (pLbl) pLbl.textContent = activePhase.shortTitle + ': ' + activeSec.done + '/' + activeSec.total + ' ' + 'done';
      if (pPct) pPct.textContent = activeSec.percent + '%';
      if (pBar) pBar.setAttribute('aria-valuenow', String(activeSec.percent));
      if (pFill) pFill.style.width = activeSec.percent + '%';
    }
  }

  function scrollCurrentSidebarStepIntoView() {
    var activeStepEl = document.querySelector('#lesson-list .sidebar-step-btn.is-current');
    if (activeStepEl && typeof activeStepEl.scrollIntoView === 'function') {
      try {
        activeStepEl.scrollIntoView({ block: 'nearest' });
      } catch (_) {}
    }
  }

  function renderSidebar() {
    var phase = getPhaseById(state.activePhaseId);
    var titleEl = document.getElementById('sidebar-subject-title');
    if (titleEl) {
      var pTitle = getPhaseTitle(phase);
      titleEl.textContent = /^(SQLite|Backend|Phase\s+\d|ধাপ\s+[১-৬\d]|ফেজ\s+[১-৬\d])/i.test(pTitle)
        ? pTitle
        : (phase.shortTitle + ' — ' + pTitle);
    }

    var listEl = document.getElementById('lesson-list');
    if (!listEl) return;

    var html = '';
    phase.topics.forEach(function (topic) {
      var lesson = topic.lesson;
      var lText = getLessonText(lesson);
      var steps = topic.subtopics[0].steps;
      var doneCount = steps.filter(function (s) { return Boolean(state.completedSteps[s.id]); }).length;
      var allDone = doneCount === steps.length && steps.length > 0;
      var isActiveLesson = lesson.id === state.activeLessonId;
      var isExpanded = Boolean(state.expandedLessons[lesson.id] || isActiveLesson);

      html += '<div class="sidebar-lesson-group' + (isActiveLesson ? ' is-active-lesson' : '') + '">';
      html += '<button type="button" class="sidebar-lesson-btn' + (isActiveLesson ? ' is-current' : '') + (allDone ? ' is-done' : '') + '" data-select-lesson="' + esc(lesson.id) + '">';
      html += '<span class="sidebar-lesson-num">' + lesson.number + '</span>';
      html += '<span class="sidebar-lesson-title">' + esc(lText.title) + '</span>';
      html += '<span class="sidebar-lesson-count">' + doneCount + '/' + steps.length + '</span>';
      html += '</button>';

      if (isExpanded) {
        html += '<div class="sidebar-step-list">';
        steps.forEach(function (st, idx) {
          var sText = getStepText(st);
          var isDone = Boolean(state.completedSteps[st.id]);
          var isCur = st.id === state.activeStepId;
          html += '<button type="button" class="sidebar-step-btn' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : '') + '" data-select-step="' + esc(st.id) + '">';
          html += '<span class="step-dot" aria-hidden="true">' + (isDone ? '✓' : (idx + 1)) + '</span>';
          html += '<span class="step-btn-label">' + esc(sText.title) + '</span>';
          html += '</button>';
        });
        html += '</div>';
      }
      html += '</div>';
    });

    listEl.innerHTML = html;
    if (state.sidebarOpen) {
      scrollCurrentSidebarStepIntoView();
    }
  }

  /* ========================================================================
     LEFT PANE — 100% SELF-CONTAINED LESSON RENDERER
     ======================================================================== */

  function formatText(str) {
    var placeholders = [];
    var protectedStr = esc(str).replace(/`([^`]+)`/g, function (_, inner) {
      var isShort = inner.length <= 24 && (!/\s/.test(inner) || inner.length <= 16);
      var cls = isShort ? 'inline-code inline-code-nowrap' : 'inline-code';
      var token = '\u0000CODE' + placeholders.length + '\u0000';
      placeholders.push('<code class="' + cls + '">' + inner + '</code>');
      return token;
    });
    var formatted = protectedStr
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(>\[—–-])\*([^*\n]+?)\*(?=[\s.,;:!?)\]—–-]|$)/g, '$1<em>$2</em>');
    return formatted.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
      return placeholders[parseInt(idx, 10)] || '';
    });
  }

  function tokenizeRawCode(raw, regex, classify) {
    var out = '';
    var lastIdx = 0;
    var match;
    regex.lastIndex = 0;
    while ((match = regex.exec(raw)) !== null) {
      if (match.index > lastIdx) {
        out += esc(raw.slice(lastIdx, match.index));
      }
      var cls = classify(match);
      if (cls) {
        out += '<span class="' + cls + '">' + esc(match[0]) + '</span>';
      } else {
        out += esc(match[0]);
      }
      lastIdx = match.index + match[0].length;
      if (match[0].length === 0) {
        regex.lastIndex += 1;
      }
    }
    if (lastIdx < raw.length) {
      out += esc(raw.slice(lastIdx));
    }
    return out;
  }

  function inferSnippetLang(code, lesson) {
    var src = String(code || '');
    if (/(?:^\s*(?:from\s+\w+\s+import|import\s+\w+|def\s+\w+|class\s+\w+|@[A-Za-z_]\w*)|Flask\(|render_template\(|sqlite3\.connect|connection\.execute\()/m.test(src)) {
      return 'python';
    }
    if (/(?:^\s*<!--|\{\{|\{%|<\/?(?:form|div|span|button|input|table|tr|td|th|ul|li|h[1-6]|p|a|nav|section|html|body|head|script|link|label|select|option|textarea)\b|\bhx-(?:get|post|put|delete|target|swap)=)/im.test(src)) {
      return 'html';
    }
    if (/^\s*(?:SELECT|INSERT|UPDATE|DELETE|CREATE\s+(?:TABLE|INDEX|VIEW)|ALTER\s+TABLE|DROP\s+TABLE|PRAGMA|BEGIN|COMMIT|ROLLBACK|WITH\s+\w+\s+AS)\b/im.test(src)) {
      return 'sql';
    }
    return (lesson && lesson.phaseId === 'sqlite') ? 'sql' : 'python';
  }

  function highlightReadOnlyCode(code, lang) {
    var raw = String(code || '');
    var l = String(lang || '').toLowerCase();
    if (l === 'sql' || l === 'sqlite') {
      var sqlRe = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:''|[^'])*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|PRIMARY|KEY|FOREIGN|REFERENCES|AUTOINCREMENT|NOT|NULL|UNIQUE|DEFAULT|CHECK|PRAGMA|JOIN|INNER|LEFT|OUTER|ON|AS|AND|OR|IN|IS|LIKE|BETWEEN|ORDER|BY|ASC|DESC|LIMIT|OFFSET|GROUP|HAVING|DISTINCT|CASE|WHEN|THEN|ELSE|END|BEGIN|COMMIT|ROLLBACK|SAVEPOINT|RELEASE|TO|TRANSACTION|INDEX|VIEW|UNION|ALL|EXISTS|COALESCE|COUNT|SUM|AVG|MIN|MAX|ROUND|STRFTIME|IF|INTEGER|TEXT|REAL|BLOB)\b|\b(\d+(?:\.\d+)?)\b/gi;
      return tokenizeRawCode(raw, sqlRe, function (m) {
        if (m[1]) return 'syn-cm';
        if (m[2]) return 'syn-str';
        if (m[3]) return 'syn-kw';
        if (m[4]) return 'syn-num';
        return null;
      });
    }
    if (l === 'python' || l === 'py') {
      var pyRe = /(#[^\n]*)|((?:[fFrRbBuU]{0,2})(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_][A-Za-z0-9_.]*)|\b(from|import|def|return|class|if|elif|else|for|while|in|not|and|or|with|as|try|except|finally|raise|pass|break|continue|lambda|yield|True|False|None|self|super|async|await)\b|\b(Flask|Blueprint|request|session|flash|redirect|url_for|render_template|jsonify|abort|sqlite3|g|int|str|float|bool|len|range|dict|list|set|tuple|print|round|sum|min|max|enumerate|zip|isinstance|open)\b|\b(\d+(?:\.\d+)?)\b/g;
      return tokenizeRawCode(raw, pyRe, function (m) {
        if (m[1]) return 'syn-cm';
        if (m[2]) return 'syn-str';
        if (m[3]) return 'syn-dec';
        if (m[4]) return 'syn-kw';
        if (m[5]) return 'syn-fn';
        if (m[6]) return 'syn-num';
        return null;
      });
    }
    if (l === 'html' || l === 'jinja' || l === 'jinja2' || l === 'htmx') {
      var htmlRe = /(<!--[\s\S]*?-->|\{#[\s\S]*?#\})|(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\})|(<\/?[A-Za-z][A-Za-z0-9-]*|\/?>)|\b((?:hx-[a-z-]+|class|id|href|src|action|method|type|name|value|placeholder|for|role|aria-[a-z-]+))(?==)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g;
      return tokenizeRawCode(raw, htmlRe, function (m) {
        if (m[1]) return 'syn-cm';
        if (m[2]) return 'syn-dec';
        if (m[3]) return 'syn-kw';
        if (m[4]) return 'syn-fn';
        if (m[5]) return 'syn-str';
        return null;
      });
    }
    return esc(raw);
  }

  function renderCodeCard(label, lang, code) {
    var wrapText = state.codeWrap ? ui('lesson', 'wrapOn', 'Wrap: On') : ui('lesson', 'wrapOff', 'Wrap: Off');
    return (
      '<div class="code-card">' +
      '<div class="code-card-head">' +
      '<span class="code-card-label">' + esc(label || (lang || 'code').toUpperCase()) + '</span>' +
      '<div class="code-card-tools">' +
      '<span class="code-lang-tag">' + esc((lang || 'code').toUpperCase()) + '</span>' +
      '<button type="button" class="code-mini-btn" data-toggle-wrap="1">' + esc(wrapText) + '</button>' +
      '<button type="button" class="code-mini-btn" data-copy-code="1">' + esc(ui('lesson', 'copyCode', 'Copy')) + '</button>' +
      '</div></div>' +
      '<pre class="code-pre"><code>' + highlightReadOnlyCode(code, lang) + '</code></pre>' +
      '</div>'
    );
  }

  function renderLessonHeaderDoneBtn() {
    var btn = document.getElementById('mark-lesson-done-btn');
    if (!btn) return;
    var lesson = getLessonById(state.activeLessonId);
    var allDone = lesson.steps.every(function (s) { return Boolean(state.completedSteps[s.id]); });
    btn.classList.toggle('is-done', allDone);
    btn.textContent = allDone
      ? '✓ ' + ui('lesson', 'lessonDoneBadge', 'Lesson Completed')
      : ui('lesson', 'markLessonDone', 'Mark Lesson Done');
  }

  function renderLessonStepBar() {
    var host = document.getElementById('lesson-steps-grid');
    if (!host) return;
    var lesson = getLessonById(state.activeLessonId);
    var html = '';
    lesson.steps.forEach(function (st, idx) {
      var sText = getStepText(st);
      var isDone = Boolean(state.completedSteps[st.id]);
      var isActive = st.id === state.activeStepId;
      var modeLabel = st.labMode === 'htmx' ? 'HTMX' : (st.labMode === 'sqlite-analytics' ? 'SQLite' : 'Flask / HTTP');
      html += '<button type="button" class="lesson-step-card' + (isActive ? ' is-active' : '') + (isDone ? ' is-done' : '') + '" data-focus-step="' + esc(st.id) + '">';
      html += '<div class="lesson-step-card-top">';
      html += '<span class="lesson-step-badge">' + (isDone ? '✓ ' : '') + 'Step ' + (idx + 1) + '</span>';
      html += '<span class="lesson-step-mode">' + esc(modeLabel) + '</span>';
      html += '</div>';
      html += '<div class="lesson-step-card-title">' + esc(sText.title) + '</div>';
      html += '<p class="lesson-step-card-goal">' + formatText(sText.goal) + '</p>';
      html += '</button>';
    });
    host.innerHTML = html;
  }

  function renderLesson() {
    var container = document.getElementById('lesson-view');
    if (!container) return;
    var lesson = getLessonById(state.activeLessonId);
    var phase = getPhaseById(lesson.phaseId);
    var lText = getLessonText(lesson);
    var allLessons = CURRICULUM.lessons;
    var curIdx = allLessons.findIndex(function (l) { return l.id === lesson.id; });
    var prevLesson = curIdx > 0 ? allLessons[curIdx - 1] : null;
    var nextLesson = curIdx < allLessons.length - 1 ? allLessons[curIdx + 1] : null;
    var allDone = lesson.steps.every(function (s) { return Boolean(state.completedSteps[s.id]); });

    var html = '';

    // Header
    html += '<header class="lesson-hero">';
    html += '<div class="lesson-kicker-row">';
    html += '<span class="lesson-phase-kicker">' + esc(phase.shortTitle) + ' · ' + esc(ui('sidebar', 'lessonLabel', 'Lesson')) + ' ' + lesson.number + '/' + CURRICULUM.totalLessons + '</span>';
    if (lesson.stackBadges && lesson.stackBadges.length) {
      var phaseLow = String(phase.shortTitle || '').toLowerCase();
      var dedupBadges = lesson.stackBadges.filter(function (b) {
        return String(b || '').toLowerCase() !== phaseLow;
      });
      if (dedupBadges.length) {
        html += '<span class="stack-meta-line">' + esc(dedupBadges.join(' · ')) + '</span>';
      }
    }
    html += '</div>';
    html += '<h1 class="lesson-title">' + esc(lText.title) + '</h1>';
    html += '<p class="lesson-summary">' + formatText(lText.summary) + '</p>';
    html += '<div class="lesson-hero-actions">';
    html += '<button type="button" id="mark-lesson-done-btn" class="lesson-done-btn' + (allDone ? ' is-done' : '') + '">' + (allDone ? '✓ ' + esc(ui('lesson', 'lessonDoneBadge', 'Lesson Completed')) : esc(ui('lesson', 'markLessonDone', 'Mark Lesson Done'))) + '</button>';
    html += '<button type="button" class="lesson-open-lab-btn" data-open-lab-now="1">' + esc(state.labOpen ? ui('lesson', 'focusLab', 'Focus Lab →') : ui('lesson', 'openInLab', 'Practice in Coding Lab →')) + '</button>';
    html += '</div>';
    html += '</header>';

    // 1. Problem
    html += '<section class="lesson-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'problemTag', '1. The Problem — Why This Exists')) + '</div>';
    html += '<h2 class="section-heading">' + esc(lText.problemHeading) + '</h2>';
    lText.problemParagraphs.forEach(function (p) {
      html += '<p class="prose-p">' + formatText(p) + '</p>';
    });
    html += '</section>';

    // 2. Analogy + Self-Contained Key Terms Glossary
    html += '<section class="lesson-card analogy-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'analogyTag', '2. Simple Mental Model & Analogy')) + '</div>';
    html += '<h2 class="section-heading">' + esc(lText.analogyTitle) + '</h2>';
    lText.analogyParagraphs.forEach(function (p) {
      html += '<p class="prose-p">' + formatText(p) + '</p>';
    });
    if (lesson.keyTerms && lesson.keyTerms.length) {
      html += '<div class="key-terms-block">';
      html += '<h3 class="key-terms-heading">' + esc(ui('lesson', 'keyTermsTitle', 'Key Terms Introduced Here (Plain English)')) + '</h3>';
      html += '<dl class="key-terms-grid">';
      lesson.keyTerms.forEach(function (kt) {
        html += '<div class="key-term-item">';
        html += '<dt class="key-term-name">' + esc(kt.term) + '</dt>';
        html += '<dd class="key-term-def">' + formatText(isBn() ? (kt.bn || kt.en) : kt.en) + '</dd>';
        html += '</div>';
      });
      html += '</dl></div>';
    }
    html += '</section>';

    // 3. Inline Theme-Aware SVG Diagram
    var svgMarkup = DIAGRAMS && DIAGRAMS.render(lesson.diagramId || lesson.id, state.lang);
    if (svgMarkup) {
      html += '<section class="lesson-card lesson-diagram-card">';
      html += '<div class="section-eyebrow">' + esc(ui('lesson', 'diagramTag', '3. Visual Diagram')) + '</div>';
      html += '<div class="diagram-stage">' + svgMarkup + '</div>';
      html += '</section>';
    }

    // 4. Self-Contained Syntax + Quick Table + Base vs Upgraded
    html += '<section class="lesson-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'syntaxTag', '4. Syntax, Quick Table & Base vs Upgraded')) + '</div>';
    html += '<p class="prose-p">' + formatText(lText.syntaxIntro) + '</p>';
    (lesson.syntax.blocks || []).forEach(function (blk) {
      html += renderCodeCard(blk.label, blk.lang, blk.code);
    });
    if (lesson.syntax.quickTable) {
      var qt = lesson.syntax.quickTable;
      html += '<div class="quick-table-wrap">';
      if (qt.title) html += '<h3 class="sub-heading">' + esc(qt.title) + '</h3>';
      html += '<table class="quick-table"><thead><tr>';
      qt.headers.forEach(function (h) { html += '<th>' + esc(h) + '</th>'; });
      html += '</tr></thead><tbody>';
      qt.rows.forEach(function (r) {
        html += '<tr>';
        r.forEach(function (cell, ci) {
          html += '<td>' + (ci === 0 ? '<code>' + esc(cell) + '</code>' : formatText(cell)) + '</td>';
        });
        html += '</tr>';
      });
      html += '</tbody></table></div>';
    }
    if (lesson.syntax.compare) {
      var cmp = lesson.syntax.compare;
      var beforeLang = inferSnippetLang(cmp.beforeCode, lesson);
      var afterLang = inferSnippetLang(cmp.afterCode, lesson);
      html += '<div class="compare-grid">';
      html += '<div class="compare-box compare-before">';
      html += '<div class="compare-badge before">' + esc(cmp.beforeTitle) + '</div>';
      html += '<pre class="code-pre"><code>' + highlightReadOnlyCode(cmp.beforeCode, beforeLang) + '</code></pre>';
      html += '</div>';
      html += '<div class="compare-box compare-after">';
      html += '<div class="compare-badge after">' + esc(cmp.afterTitle) + '</div>';
      html += '<pre class="code-pre"><code>' + highlightReadOnlyCode(cmp.afterCode, afterLang) + '</code></pre>';
      html += '</div>';
      html += '</div>';
    }
    html += '</section>';

    // 5. Complete Example + Line-by-Line + Expected Output
    html += '<section class="lesson-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'exampleTag', '5. Complete Runnable Example & Line-by-Line')) + '</div>';
    html += '<h2 class="section-heading">' + esc(lesson.example.title) + '</h2>';
    (lesson.example.files || []).forEach(function (f) {
      html += renderCodeCard(f.filename || f.name || f.label, f.lang, f.code);
    });
    if (lesson.example.lineByLine && lesson.example.lineByLine.length) {
      html += '<div class="line-by-line-list">';
      lesson.example.lineByLine.forEach(function (item) {
        var codeStr = item.code || item.line || '';
        html += '<div class="lbl-row"><code class="lbl-code">' + esc(codeStr) + '</code><span class="lbl-text">' + formatText(item.text) + '</span></div>';
      });
      html += '</div>';
    }
    if (lesson.example.expectedOutput) {
      var expObj = lesson.example.expectedOutput;
      var expTitle = (typeof expObj === 'object' && expObj.caption)
        ? expObj.caption
        : ui('lesson', 'expectedOutput', 'Expected Output');
      var expBody = typeof expObj === 'string'
        ? expObj
        : (expObj.output || expObj.text || '');
      html += '<div class="expected-output-box">';
      html += '<div class="expected-output-label">' + esc(expTitle) + '</div>';
      html += '<pre class="expected-output-pre">' + esc(expBody) + '</pre>';
      html += '</div>';
    }
    html += '</section>';

    // 6. Interactive 3-Step Micro-Practice Selector (Synced with Right Lab)
    html += '<section class="lesson-card steps-launch-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'stepsTag', '6. Interactive Practice Steps (Live Coding Lab)')) + '</div>';
    html += '<div id="lesson-steps-grid" class="lesson-steps-grid"></div>';
    html += '</section>';

    // 7. 3 Common Mistakes
    html += '<section class="lesson-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'mistakesTag', '7. 3 Common Mistakes & Fixes')) + '</div>';
    html += '<div class="mistakes-stack">';
    (lesson.mistakes || []).forEach(function (m, idx) {
      var wrongLang = inferSnippetLang(m.wrongCode, lesson);
      var fixedLang = inferSnippetLang(m.fixedCode, lesson);
      html += '<article class="mistake-item">';
      html += '<h3 class="mistake-title">' + (idx + 1) + '. ' + esc(m.title) + '</h3>';
      html += '<div class="mistake-pair">';
      html += '<div class="mistake-col mistake-wrong"><div class="mistake-label">' + esc(ui('lesson', 'wrongLabel', 'Wrong Code')) + '</div><pre class="code-pre"><code>' + highlightReadOnlyCode(m.wrongCode, wrongLang) + '</code></pre></div>';
      html += '<div class="mistake-col mistake-fixed"><div class="mistake-label">' + esc(ui('lesson', 'fixedLabel', 'Fixed Code')) + '</div><pre class="code-pre"><code>' + highlightReadOnlyCode(m.fixedCode, fixedLang) + '</code></pre></div>';
      html += '</div>';
      html += '<p class="mistake-note"><strong>' + esc(ui('lesson', 'symptomLabel', 'What happens')) + ':</strong> ' + formatText(m.symptom) + '</p>';
      html += '<p class="mistake-note"><strong>' + esc(ui('lesson', 'whyLabel', 'Why it works')) + ':</strong> ' + formatText(m.why) + '</p>';
      html += '</article>';
    });
    html += '</div></section>';

    // 8. Practice Challenge
    if (lesson.practice) {
      html += '<section class="lesson-card practice-card">';
      html += '<div class="section-eyebrow">' + esc(ui('lesson', 'practiceTag', '8. Try It Yourself (Mini Challenge)')) + '</div>';
      html += '<h2 class="section-heading">' + esc(lesson.practice.title) + '</h2>';
      html += '<p class="prose-p">' + formatText(lesson.practice.prompt) + '</p>';
      html += '<div class="practice-toggles">';
      html += '<button type="button" class="mini-toggle-btn" data-toggle-box="practice-hint-box">' + esc(ui('lesson', 'showHint', 'Show Hint')) + '</button>';
      html += '<button type="button" class="mini-toggle-btn" data-toggle-box="practice-sol-box">' + esc(ui('lesson', 'showSolution', 'Show Solution')) + '</button>';
      html += '</div>';
      html += '<div id="practice-hint-box" class="reveal-box" hidden><p class="prose-p">' + formatText(lesson.practice.hint) + '</p></div>';
      html += '<div id="practice-sol-box" class="reveal-box" hidden>' + renderCodeCard('Solution', lesson.practice.solutionLang || 'python', lesson.practice.solutionCode) + '</div>';
      html += '</section>';
    }

    // 9. Recap
    html += '<section class="lesson-card recap-card">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'recapTag', '9. Quick Recap')) + '</div>';
    html += '<ul class="recap-list">';
    lText.recap.forEach(function (bullet) {
      html += '<li>' + formatText(bullet) + '</li>';
    });
    html += '</ul></section>';

    // 10. Quick 3-Question Quiz
    var quizList = lesson.quiz || [];
    var quizAnswered = 0;
    var quizCorrect = 0;
    quizList.forEach(function (q, qIdx) {
      var ans = state.quizAnswers[lesson.id + '-q' + qIdx];
      if (ans !== undefined) {
        quizAnswered++;
        if (ans === q.correctIndex) quizCorrect++;
      }
    });
    html += '<section class="lesson-card quiz-card">';
    html += '<div class="quiz-header-row">';
    html += '<div class="section-eyebrow">' + esc(ui('lesson', 'quizTag', '10. Quick Check Quiz')) + '</div>';
    if (quizAnswered > 0) {
      html += '<span class="quiz-score-readout">' + esc(ui('lesson', 'quizScorePrefix', 'Score:')) + ' ' + quizCorrect + '/' + quizList.length + '</span>';
    }
    html += '</div>';
    quizList.forEach(function (q, qIdx) {
      var qKey = lesson.id + '-q' + qIdx;
      var chosen = state.quizAnswers[qKey];
      html += '<div class="quiz-item" data-quiz-key="' + esc(qKey) + '">';
      html += '<p class="quiz-question">' + (qIdx + 1) + '. ' + formatText(q.question) + '</p>';
      html += '<div class="quiz-options">';
      var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      q.options.forEach(function (opt, oIdx) {
        var cls = 'quiz-option';
        var statusGlyph = '';
        if (chosen !== undefined) {
          if (oIdx === q.correctIndex) {
            cls += ' is-correct';
            statusGlyph = '<span class="quiz-opt-status" aria-label="Correct">✓</span>';
          } else if (oIdx === chosen) {
            cls += ' is-wrong';
            statusGlyph = '<span class="quiz-opt-status" aria-label="Incorrect">✕</span>';
          }
        }
        var letter = letters[oIdx] || String(oIdx + 1);
        html += '<button type="button" class="' + cls + '" data-quiz-answer="' + esc(qKey) + '" data-opt-idx="' + oIdx + '">';
        html += '<span class="quiz-opt-badge" aria-hidden="true">' + letter + '</span>';
        html += '<span class="quiz-opt-text">' + formatText(opt) + '</span>';
        html += statusGlyph;
        html += '</button>';
      });
      html += '</div>';
      if (chosen !== undefined) {
        var right = chosen === q.correctIndex;
        html += '<div class="quiz-feedback ' + (right ? 'is-right' : 'is-wrong') + '">' + (right ? '✓ ' : '✕ ') + formatText(q.explanation) + '</div>';
      }
      html += '</div>';
    });
    html += '</section>';

    // Lesson Footer Navigation
    html += '<footer class="lesson-footer-nav">';
    if (prevLesson) {
      html += '<button type="button" class="nav-lesson-btn" data-select-lesson="' + esc(prevLesson.id) + '">' + esc(ui('lesson', 'prevLesson', '← Previous Lesson')) + ': ' + esc(getLessonText(prevLesson).title) + '</button>';
    } else {
      html += '<span></span>';
    }
    if (nextLesson) {
      html += '<button type="button" class="nav-lesson-btn is-primary" data-select-lesson="' + esc(nextLesson.id) + '">' + esc(ui('lesson', 'nextLesson', 'Next Lesson →')) + ': ' + esc(getLessonText(nextLesson).title) + '</button>';
    }
    html += '</footer>';

    container.innerHTML = html;
    renderLessonStepBar();
  }

  /* ========================================================================
     RIGHT PANE — 3-MODE INTERACTIVE CODING LAB
     ======================================================================== */

  function ensureHtmxSim(step, code) {
    var scenario = (step.labConfig && step.labConfig.htmxScenario) || 'shop-buy-row';
    if (!state.htmxSim || state.htmxStepId !== step.id || state.htmxCodeKey !== code) {
      state.htmxSim = SANDBOX.createHtmxSimulator(scenario, code);
      state.htmxStepId = step.id;
      state.htmxCodeKey = code;
    }
    return state.htmxSim;
  }

  function renderHtmxMiniApp(step, sim) {
    var st = sim.state;
    var sc = st.scenario;
    var cfgCheck = sim.validateConfig();
    var swapped = function (id) { return st.lastSwappedIds.indexOf(id) !== -1 ? ' htmx-swapped-flash' : ''; };

    var html = '<div class="htmx-sim-box">';
    html += '<div class="htmx-sim-topbar">';
    html += '<span class="htmx-sim-title">' + esc(ui('lab', 'miniAppTitle', 'Live Mini App Preview')) + '</span>';
    html += '<span class="htmx-reload-pill" id="htmx-reload-counter">' + esc(ui('lab', 'fullReloadsLabel', 'Full Page Reloads:')) + ' <strong>' + st.fullPageReloads + '</strong></span>';
    html += '</div>';

    html += '<div class="htmx-status-strip ' + (cfgCheck.ok ? 'is-ready' : 'is-warn') + '">' + esc(cfgCheck.reason) + '</div>';
    html += '<div class="htmx-stage">';

    if (sc === 'shop-buy-row') {
      html += '<table class="mini-table"><thead><tr><th>Item</th><th>Price</th><th>Stock</th><th>Action</th></tr></thead><tbody>';
      html += '<tr id="mini-item-row-1" class="' + swapped('item-row-1') + '"><td>Burger</td><td>30 coins</td><td><strong>' + st.burgerStock + ' left</strong></td><td><button type="button" class="mini-action-btn" data-htmx-act="buy-burger">Buy Burger</button></td></tr>';
      html += '<tr><td>Tea</td><td>10 coins</td><td>8 left</td><td><span class="muted-tag">Unchanged</span></td></tr>';
      html += '</tbody></table>';
    } else if (sc === 'shop-filter-tbody') {
      var list = st.activeFilter === 'Canteen' ? st.items.filter(function (x) { return x.shop === 'Canteen'; }) : st.items;
      html += '<div class="mini-toolbar"><button type="button" class="mini-action-btn" data-htmx-act="filter-canteen">' + (st.activeFilter === 'Canteen' ? 'Show All Shops' : 'Show Canteen Only') + '</button><span class="muted-tag">Active: ' + esc(st.activeFilter) + '</span></div>';
      html += '<table class="mini-table"><thead><tr><th>Item</th><th>Shop</th><th>Price</th></tr></thead><tbody class="' + swapped('shop-table-body') + '">';
      list.forEach(function (it) {
        html += '<tr><td>' + esc(it.name) + '</td><td>' + esc(it.shop) + '</td><td>' + it.price + 'c</td></tr>';
      });
      html += '</tbody></table>';
    } else if (sc === 'shop-live-search') {
      var qLow = st.searchQuery.toLowerCase();
      var matches = st.items.filter(function (x) { return !qLow || x.name.toLowerCase().indexOf(qLow) !== -1 || x.shop.toLowerCase().indexOf(qLow) !== -1; });
      html += '<div class="mini-toolbar"><input type="search" class="mini-input" id="htmx-live-search-input" value="' + esc(st.searchQuery) + '" placeholder="Type Burger, Tea, Pen..."></div>';
      html += '<table class="mini-table"><thead><tr><th>Item</th><th>Shop</th><th>Price</th></tr></thead><tbody class="' + swapped('shop-results') + '">';
      matches.forEach(function (it) {
        html += '<tr><td>' + esc(it.name) + '</td><td>' + esc(it.shop) + '</td><td>' + it.price + 'c</td></tr>';
      });
      if (!matches.length) html += '<tr><td colspan="3">No matching items</td></tr>';
      html += '</tbody></table>';
    } else if (sc === 'admin-delete-row') {
      html += '<table class="mini-table"><thead><tr><th>Vendor Request</th><th>Action</th></tr></thead><tbody>';
      st.requests.forEach(function (r) {
        html += '<tr><td>' + esc(r.label) + '</td><td><button type="button" class="mini-action-btn is-danger" data-htmx-act="reject-req" data-htmx-id="' + r.id + '">Reject</button></td></tr>';
      });
      if (!st.requests.length) html += '<tr><td colspan="2" class="htmx-swapped-flash">All requests cleared with 0 reloads!</td></tr>';
      html += '</tbody></table>';
    } else if (sc === 'shop-buy-oob') {
      html += '<div class="mini-navbar"><span>School Shop Navbar</span><span id="mini-wallet-coins" class="mini-coin-pill' + swapped('wallet-coins') + '">Wallet: ' + st.coins + ' coins</span></div>';
      html += '<table class="mini-table"><thead><tr><th>Item</th><th>Stock</th><th>Action</th></tr></thead><tbody>';
      html += '<tr class="' + swapped('item-row-1') + '"><td>Burger (30c)</td><td><strong>' + st.burgerStock + ' left</strong></td><td><button type="button" class="mini-action-btn" data-htmx-act="buy-burger">Buy Burger</button></td></tr>';
      html += '</tbody></table>';
    } else if (sc === 'admin-approve-oob') {
      html += '<div class="mini-navbar"><span>Admin Panel</span><span id="mini-pending-count" class="mini-coin-pill' + swapped('pending-count') + '">Pending Topups: ' + st.pendingCount + '</span></div>';
      html += '<table class="mini-table"><thead><tr><th>Student</th><th>Amount</th><th>Action</th></tr></thead><tbody>';
      st.topups.forEach(function (t) {
        html += '<tr><td>' + esc(t.username) + '</td><td>+' + t.amount + ' coins</td><td><button type="button" class="mini-action-btn" data-htmx-act="approve-topup" data-htmx-id="' + t.id + '">Approve</button></td></tr>';
      });
      if (!st.topups.length) html += '<tr><td colspan="3" class="htmx-swapped-flash">Zero pending topups left!</td></tr>';
      html += '</tbody></table>';
    } else if (sc === 'works-board-live') {
      html += '<div class="mini-toolbar">';
      html += '<input type="text" class="mini-input" id="htmx-work-title" placeholder="New work title (e.g. Lab Sketch)">';
      html += '<select class="mini-select" id="htmx-work-cat"><option value="Design">Design</option><option value="Coding">Coding</option><option value="Homework">Homework</option></select>';
      html += '<button type="button" class="mini-action-btn" data-htmx-act="post-work">Post Work</button>';
      html += '</div>';
      html += '<div class="mini-toolbar"><span class="muted-tag">Filter:</span>';
      ['All', 'Design', 'Coding', 'Homework'].forEach(function (c) {
        html += '<button type="button" class="mini-chip' + (st.activeFilter === c ? ' is-active' : '') + '" data-htmx-act="filter-works" data-htmx-cat="' + c + '">' + c + '</button>';
      });
      html += '</div>';
      var wList = st.activeFilter === 'All' ? st.works : st.works.filter(function (w) { return w.category === st.activeFilter; });
      html += '<div class="mini-works-list' + swapped('work-list') + '">';
      wList.forEach(function (w) {
        html += '<div class="mini-work-card"><strong>' + esc(w.title) + '</strong><span>' + esc(w.category) + ' · ' + w.reward + 'c</span></div>';
      });
      html += '</div>';
    } else if (sc === 'analytics-htmx-filter') {
      var shop = st.activeFilter || 'All';
      var rev = shop === 'Canteen' ? 300 : (shop === 'Stationary' ? 70 : 370);
      var orders = shop === 'Canteen' ? 9 : (shop === 'Stationary' ? 3 : 12);
      var chartRows = shop === 'Canteen'
        ? [{ item: 'Burger', rev: 150 }, { item: 'Samosa', rev: 90 }, { item: 'Tea', rev: 60 }]
        : (shop === 'Stationary'
          ? [{ item: 'Notebook', rev: 60 }, { item: 'Pen', rev: 10 }]
          : [{ item: 'Burger', rev: 150 }, { item: 'Samosa', rev: 90 }, { item: 'Notebook', rev: 60 }, { item: 'Tea', rev: 60 }, { item: 'Pen', rev: 10 }]);
      html += '<div class="mini-toolbar"><span class="muted-tag">Shop Filter:</span>';
      ['All', 'Canteen', 'Stationary'].forEach(function (sName) {
        html += '<button type="button" class="mini-chip' + (shop === sName ? ' is-active' : '') + '" data-htmx-act="filter-shop" data-htmx-shop="' + sName + '">' + sName + '</button>';
      });
      html += '</div>';
      html += '<div class="mini-analytics-panel' + swapped('analytics-panel') + '">';
      html += '<div class="mini-kpi-row"><div class="mini-kpi"><span>Revenue</span><strong>' + rev + ' coins</strong></div><div class="mini-kpi"><span>Orders</span><strong>' + orders + '</strong></div><div class="mini-kpi"><span>Scope</span><strong>' + esc(shop) + '</strong></div></div>';
      html += LABS.renderAnalyticsChart({ columns: ['item', 'rev'], rows: chartRows }, { type: 'bar', labelCol: 'item', valueCol: 'rev', title: shop + ' Revenue (Coins)' });
      html += '</div>';
    } else if (sc === 'htmx-debug-target') {
      html += '<div class="mini-toolbar"><button type="button" class="mini-action-btn" data-htmx-act="ping">Check Stock Status</button></div>';
      html += '<div id="mini-item-feedback" class="mini-feedback-box' + swapped('item-feedback') + '">' + esc(st.feedbackText) + '</div>';
    } else if (sc === 'htmx-csrf-action') {
      html += '<div class="mini-toolbar"><button type="button" class="mini-action-btn" data-htmx-act="secure-buy">Confirm Secure Purchase</button></div>';
      html += '<div id="mini-csrf-result" class="mini-feedback-box' + swapped('csrf-result') + '">' + esc(st.csrfText) + '</div>';
    }

    html += '</div>'; // .htmx-stage

    // Wire / Fragment Inspector
    html += '<div class="wire-inspector">';
    html += '<div class="wire-head">' + esc(ui('lab', 'wireInspectorTitle', 'Wire / Fragment Inspector (HX-Request: true)')) + '</div>';
    if (!st.wireLog.length) {
      html += '<div class="wire-empty">' + esc(ui('lab', 'wireEmptyHint', 'Click a control above to inspect the live HX-Request headers & HTML fragment returned.')) + '</div>';
    } else {
      var latest = st.wireLog[0];
      html += '<div class="wire-meta">';
      html += '<span class="http-badge ' + (latest.status < 300 ? 'is-ok' : 'is-err') + '">' + esc(latest.method) + ' ' + esc(latest.url) + ' · ' + latest.status + '</span>';
      html += '<span class="wire-hdr">HX-Request: true' + (latest.headers['X-CSRF-Token'] ? ' · X-CSRF-Token: ✓' : '') + '</span>';
      html += '</div>';
      if (latest.swapped && latest.swapped.length) {
        html += '<div class="wire-targets">' + esc(ui('lab', 'wireSwappedPrefix', 'Swapped:')) + ' ' + esc(latest.swapped.join(' + ')) + '</div>';
      }
      html += '<pre class="wire-code">' + esc(latest.fragment) + '</pre>';
    }
    html += '</div>';
    html += '</div>';
    return html;
  }

  function renderLabOutput(step, evalRes) {
    var outEl = document.getElementById('lab-output-root');
    var checksEl = document.getElementById('lab-checks-root');
    var errEl = document.getElementById('lab-error-banner');
    var editorCard = document.querySelector('.lab-editor-card');
    if (!outEl || !checksEl) return;

    var preview = evalRes.preview;
    var hasErr = Boolean(preview && preview.error);
    if (editorCard) {
      editorCard.classList.toggle('has-error', hasErr);
    }
    if (errEl) {
      if (hasErr) {
        errEl.textContent = preview.error;
        errEl.hidden = false;
      } else {
        errEl.hidden = true;
      }
    }
    outEl.classList.toggle('is-stale', hasErr);

    var outHtml = '';
    if (hasErr) {
      outHtml += '<div class="lab-stale-badge">' + esc(ui('lab', 'staleOutputBadge', 'Code error — fix syntax above to refresh output')) + '</div>';
    }

    if (step.labMode === 'htmx') {
      var code = getStepCode(step);
      var sim = ensureHtmxSim(step, code);
      outHtml += renderHtmxMiniApp(step, sim);
    } else if (preview.mode === 'sqlite-analytics') {
      outHtml += '<div class="lab-pane-card">';
      outHtml += '<div class="lab-subhead">' + esc(ui('lab', 'sqlOutputTitle', 'SQLite Result Table')) + '</div>';
      if (preview.lastSelect && preview.lastSelect.columns.length) {
        var sel = preview.lastSelect;
        if (sel.rows.length) {
          var numericCols = {};
          sel.columns.forEach(function (colName) {
            for (var ri = 0; ri < sel.rows.length; ri++) {
              var sample = sel.rows[ri][colName];
              if (sample !== null && sample !== undefined) {
                numericCols[colName] = typeof sample === 'number';
                break;
              }
            }
          });
          outHtml += '<div class="sql-table-wrap"><table class="sql-result-table"><thead><tr>';
          sel.columns.forEach(function (c) {
            outHtml += '<th' + (numericCols[c] ? ' class="is-num"' : '') + '>' + esc(c) + '</th>';
          });
          outHtml += '</tr></thead><tbody>';
          sel.rows.slice(0, 25).forEach(function (r) {
            outHtml += '<tr>';
            sel.columns.forEach(function (c) {
              var v = r[c];
              var isNumCell = typeof v === 'number' || (numericCols[c] && (v === null || v === undefined));
              outHtml += '<td' + (isNumCell ? ' class="is-num"' : '') + '>' + (v === null || v === undefined ? '<span class="null-tag">NULL</span>' : esc(v)) + '</td>';
            });
            outHtml += '</tr>';
          });
          outHtml += '</tbody></table></div>';
          var rowMetaText = false
            ? ui('lab', 'sqlRowsReturned', '{n}টি সারি পাওয়া গেছে').replace('{n}', String(sel.rows.length))
            : (sel.rows.length + ' row' + (sel.rows.length === 1 ? '' : 's') + ' returned');
          outHtml += '<div class="sql-row-meta">' + esc(rowMetaText) + '</div>';
        } else {
          outHtml += '<div class="empty-out">' + esc(ui('lab', 'noRows', 'No rows returned.')) + '</div>';
        }
        // Live interactive bar/line chart for Analytics queries (Phase 5 or explicit chart config)
        var chartCfg = (step.labConfig && step.labConfig.chart) || null;
        if (chartCfg || (step.phaseId === 'phase-5' && sel.rows.length > 0 && sel.columns.length >= 2)) {
          outHtml += LABS.renderAnalyticsChart(sel, chartCfg);
        }
      } else if (preview.ok && preview.results && preview.results.length) {
        outHtml += '<div class="empty-out">' + esc(preview.results[preview.results.length - 1].message || 'SQL executed successfully.') + '</div>';
      } else if (!preview.error) {
        outHtml += '<div class="empty-out">' + esc(ui('lab', 'emptyEditorHint', 'Write a SQL query above to see live results.')) + '</div>';
      }
      outHtml += '</div>';
    } else if (preview.mode === 'jinja') {
      outHtml += '<div class="lab-pane-card">';
      outHtml += '<div class="lab-preview-tabs">';
      outHtml += '<span class="lab-subhead">' + esc(ui('lab', 'jinjaOutputTitle', 'Jinja2 Output')) + '</span>';
      outHtml += '<div class="lab-seg-group" role="tablist">';
      outHtml += '<button type="button" class="lab-seg-btn' + (state.jinjaViewMode !== 'raw' ? ' is-active' : '') + '" data-jinja-tab="preview" role="tab" aria-selected="' + (state.jinjaViewMode !== 'raw' ? 'true' : 'false') + '">' + esc(ui('lab', 'previewTab', 'Rendered Preview')) + '</button>';
      outHtml += '<button type="button" class="lab-seg-btn' + (state.jinjaViewMode === 'raw' ? ' is-active' : '') + '" data-jinja-tab="raw" role="tab" aria-selected="' + (state.jinjaViewMode === 'raw' ? 'true' : 'false') + '">' + esc(ui('lab', 'rawTab', 'Raw HTML')) + '</button>';
      outHtml += '</div></div>';
      if (state.jinjaViewMode === 'raw') {
        outHtml += '<pre class="raw-html-out">' + esc(preview.html || '') + '</pre>';
      } else {
        outHtml += '<div class="jinja-preview-frame">' + (preview.html || '<em>Empty output</em>') + '</div>';
      }
      outHtml += '</div>';
    } else {
      // Flask HTTP Route Inspector
      var cfg = step.labConfig || {};
      var activeReq = state.customHttpReq || cfg.defaultRequest || {
        method: cfg.defaultMethod || 'GET',
        path: cfg.defaultPath || '/'
      };
      var res = preview.response;
      outHtml += '<div class="lab-pane-card">';
      outHtml += '<div class="http-bar">';
      outHtml += '<select id="http-method-select" class="http-method-select" aria-label="HTTP Method">';
      ['GET', 'POST', 'PUT', 'DELETE'].forEach(function (m) {
        outHtml += '<option value="' + m + '"' + ((activeReq.method || 'GET').toUpperCase() === m ? ' selected' : '') + '>' + m + '</option>';
      });
      outHtml += '</select>';
      outHtml += '<input type="text" id="http-path-input" class="http-path-input" value="' + esc(activeReq.path || '/') + '" aria-label="Request URL path">';
      outHtml += '<button type="button" id="http-send-btn" class="http-send-btn">' + esc(ui('lab', 'sendRequest', 'Send')) + '</button>';
      outHtml += '</div>';

      if (res) {
        var isOk = res.status >= 200 && res.status < 400;
        outHtml += '<div class="http-meta-row">';
        outHtml += '<span class="http-status-text ' + (isOk ? 'is-ok' : 'is-err') + '">HTTP ' + res.status + ' ' + esc(res.statusText.replace(/^\d+\s*/, '')) + '</span>';
        if (res.redirectedFrom) {
          outHtml += '<span class="http-meta-sep">·</span><span class="http-meta-note">' + esc(res.redirectedFrom) + '</span>';
        }
        if (res.contentType === 'application/json') {
          outHtml += '<span class="http-meta-sep">·</span><span class="http-meta-note">application/json</span>';
        }
        outHtml += '</div>';

        if (res.flashes && res.flashes.length) {
          outHtml += '<div class="http-flash-bar"><strong>' + esc(ui('lab', 'flashLabel', 'Flash')) + ':</strong> ' + esc(res.flashes.map(function (f) { return Array.isArray(f) ? f[1] : f; }).join(' | ')) + '</div>';
        }
        if (res.session && Object.keys(res.session).length) {
          outHtml += '<div class="http-session-bar"><strong>' + esc(ui('lab', 'sessionLabel', 'Session')) + ':</strong> <code>' + esc(JSON.stringify(res.session)) + '</code></div>';
        }
        if (res.json) {
          outHtml += '<pre class="raw-html-out">' + esc(JSON.stringify(res.json, null, 2)) + '</pre>';
        } else {
          outHtml += '<div class="jinja-preview-frame">' + (res.html || '<em>Empty response body</em>') + '</div>';
        }
      }
      outHtml += '</div>';
    }

    outEl.innerHTML = outHtml;

    // Render auto-verification checks
    var passCount = evalRes.checks.filter(function (c) { return c.passed; }).length;
    var totalChecks = evalRes.checks.length;
    var chkHtml = '<div class="checks-head-row">';
    chkHtml += '<span class="checks-head">' + esc(ui('lab', 'checksTitle', 'Auto-Verification Checks')) + '</span>';
    chkHtml += '<span class="checks-tally ' + (evalRes.passed ? 'is-all-pass' : '') + '">' + passCount + '/' + totalChecks + '</span>';
    chkHtml += '</div>';
    chkHtml += '<ul class="checks-list">';
    evalRes.checks.forEach(function (c) {
      chkHtml += '<li class="check-item ' + (c.passed ? 'is-pass' : 'is-fail') + '">';
      chkHtml += '<span class="check-icon" aria-hidden="true">' + (c.passed ? '✓' : '○') + '</span>';
      chkHtml += '<span class="check-label">' + esc(c.label) + (c.detail ? ' <small>(' + esc(c.detail) + ')</small>' : '') + '</span>';
      chkHtml += '</li>';
    });
    chkHtml += '</ul>';
    if (evalRes.passed) {
      chkHtml += '<div class="checks-pass-banner">';
      chkHtml += '<span class="checks-pass-text">✓ ' + esc(ui('lab', 'allPassedBanner', 'All checks passed!')) + '</span>';
      chkHtml += '<button type="button" class="checks-pass-next-btn" data-trigger-check-next="1">' + esc(ui('lab', 'nextStepShort', 'Next Step →')) + '</button>';
      chkHtml += '</div>';
    }
    checksEl.innerHTML = chkHtml;

    // Update Schema Peek panel if open
    var schemaBox = document.getElementById('lab-schema-box');
    if (schemaBox && state.showSchemaPeek) {
      var schemaData = (preview && preview.schema) || getDefaultSchoolShopSchema();
      schemaBox.innerHTML = renderSchemaPeekHtml(schemaData);
      schemaBox.hidden = false;
    }

    var nextBtn = document.getElementById('lab-check-next-btn');
    if (nextBtn) {
      nextBtn.classList.toggle('is-ready', evalRes.passed);
      nextBtn.textContent = evalRes.passed
        ? ui('lab', 'checkBtn', 'Check & Next Step →')
        : ui('lab', 'checkOnlyBtn', 'Check Step');
    }
  }

  function getDefaultSchoolShopSchema() {
    return [
      { table: 'users', columns: ['id', 'username', 'role', 'shop', 'coins', 'frozen_coins', 'approved'] },
      { table: 'items', columns: ['id', 'shop', 'name', 'price', 'stock'] },
      { table: 'sales', columns: ['id', 'user_id', 'item_id', 'quantity', 'unit_price', 'total_price', 'created_at'] },
      { table: 'works', columns: ['id', 'poster_id', 'taker_id', 'title', 'category', 'reward', 'status', 'deadline'] },
      { table: 'topups', columns: ['id', 'user_id', 'amount', 'status'] }
    ];
  }

  function renderSchemaPeekHtml(schemaList) {
    var html = '<div class="schema-peek-grid">';
    (schemaList || []).forEach(function (tbl) {
      var cols = (tbl.columns || []).map(function (c) { return typeof c === 'string' ? c : c.name; });
      html += '<div class="schema-table-row">';
      html += '<span class="schema-table-name">' + esc(tbl.table || tbl.name) + '</span>';
      html += '<span class="schema-table-cols">' + esc(cols.join(', ')) + '</span>';
      html += '</div>';
    });
    html += '</div>';
    return html;
  }

  function buildLineNumbers(text) {
    var count = Math.max(1, String(text || '').split('\n').length);
    var out = [];
    for (var i = 1; i <= count; i++) out.push(String(i));
    return out.join('\n');
  }

  function handleCodeEditorChange(nextCode) {
    var step = getStepById(state.activeStepId);
    state.drafts[step.id] = nextCode;
    saveLocalState();
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      runAndEvaluateActiveStep();
    }, 350);
  }

  function syncCodeEditor(stepArg, codeArg) {
    var hostEl = document.getElementById('lab-editor-host');
    if (!hostEl) return;
    var step = stepArg || getStepById(state.activeStepId);
    var code = (codeArg !== undefined) ? codeArg : getStepCode(step);
    if (window.StudyCodeEditor) {
      window.StudyCodeEditor.sync(hostEl, {
        stepId: step.id,
        value: code,
        editorLang: step.editorLang,
        fileLabel: step.fileLabel,
        labMode: step.labMode,
        appTheme: state.theme,
        onChange: handleCodeEditorChange,
        onRun: runAndEvaluateActiveStep
      });
    }
  }

  window.__onStudyCodeEditorReady = function () {
    syncCodeEditor();
  };

  function runAndEvaluateActiveStep() {
    clearTimeout(debounceTimer);
    var step = getStepById(state.activeStepId);
    var code = getStepCode(step);
    var evalRes = LABS.evaluateStep(step, code);
    if (state.customHttpReq && step.labMode === 'flask-http' && step.editorLang !== 'jinja' && !(step.labConfig && step.labConfig.renderTemplateMode)) {
      evalRes.preview = LABS.runStepPreview(step, code, state.customHttpReq);
    }
    state.lastEval = evalRes;
    renderLabOutput(step, evalRes);
  }

  function renderLab() {
    var rootEl = document.getElementById('lab-root');
    if (!rootEl) return;
    var lesson = getLessonById(state.activeLessonId);
    var step = getStepById(state.activeStepId);
    var sText = getStepText(step);
    var code = getStepCode(step);

    // Preserve persistent CodeMirror DOM node before rebuilding surrounding Lab markup
    var existingEditorMount = document.getElementById('lab-editor-persistent-mount');
    if (existingEditorMount && existingEditorMount.parentElement && rootEl.contains(existingEditorMount)) {
      existingEditorMount.parentElement.removeChild(existingEditorMount);
    }

    var modeLabel = step.labMode === 'htmx'
      ? ui('lab', 'modeHtmx', 'Live HTMX Simulator')
      : (step.labMode === 'sqlite-analytics'
        ? ui('lab', 'modeSqlite', 'SQLite & Analytics Lab')
        : ui('lab', 'modeFlask', 'HTTP & Flask Inspector'));

    var supportsSchema = step.labMode === 'sqlite-analytics' || step.editorLang === 'sql' || /sqlite3/.test(step.solutionCode || '');

    var html = '';
    html += '<div class="lab-header">';
    html += '<div class="lab-header-top">';
    html += '<span class="lab-mode-label mode-' + esc(step.labMode) + '">' + esc(modeLabel) + '</span>';
    html += '<div class="lab-step-pills" role="tablist" aria-label="Lesson steps">';
    lesson.steps.forEach(function (st, idx) {
      var isDone = Boolean(state.completedSteps[st.id]);
      var isCur = st.id === step.id;
      html += '<button type="button" class="lab-step-pill' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : '') + '" data-select-step="' + esc(st.id) + '" aria-pressed="' + (isCur ? 'true' : 'false') + '">' + (isDone ? '✓ ' : '') + (idx + 1) + '</button>';
    });
    html += '</div></div>';
    html += '<h2 class="lab-step-title">' + esc(sText.title) + '</h2>';
    html += '<p class="lab-step-goal">' + formatText(sText.goal) + '</p>';
    html += '</div>';

    // CodeMirror 6 IDE Code Editor Card
    html += '<div class="lab-editor-card">';
    html += '<div class="lab-editor-bar">';
    html += '<span class="lab-file-label">' + esc(step.fileLabel || 'app.py') + '</span>';
    html += '<div class="lab-editor-btns">';
    if (supportsSchema) {
      html += '<button type="button" id="lab-schema-btn" class="lab-mini-btn' + (state.showSchemaPeek ? ' is-active' : '') + '">' + esc(ui('lab', 'schemaBtn', 'Tables')) + '</button>';
    }
    html += '<button type="button" id="lab-hint-btn" class="lab-mini-btn' + (state.showStepHint ? ' is-active' : '') + '">' + esc(ui('lab', 'hintBtn', 'Hint')) + '</button>';
    html += '<button type="button" id="lab-solution-btn" class="lab-mini-btn">' + esc(ui('lab', 'solutionBtn', 'Solution')) + '</button>';
    html += '<button type="button" id="lab-reset-btn" class="lab-mini-btn">' + esc(ui('lab', 'resetBtn', 'Reset')) + '</button>';
    html += '</div></div>';

    if (supportsSchema) {
      html += '<div id="lab-schema-box" class="lab-schema-box"' + (state.showSchemaPeek ? '' : ' hidden') + '></div>';
    }
    if (state.showStepHint) {
      html += '<div class="lab-hint-box"><strong>' + esc(ui('lab', 'hintBtn', 'Hint')) + ':</strong> ' + formatText(sText.hint) + '</div>';
    }

    html += '<div class="lab-code-surface lab-code-surface-cm">';
    html += '<div id="lab-editor-host" class="lab-editor-host" aria-label="Interactive code editor"></div>';
    html += '</div>';

    html += '<div id="lab-error-banner" class="lab-error-banner" role="alert" hidden></div>';

    html += '<div class="lab-action-row">';
    html += '<button type="button" id="lab-run-btn" class="lab-run-btn">' + esc(ui('lab', 'runBtn', 'Run')) + ' <kbd class="lab-kbd">Ctrl+↵</kbd></button>';
    html += '<button type="button" id="lab-check-next-btn" class="lab-check-btn">' + esc(ui('lab', 'checkOnlyBtn', 'Check Step')) + '</button>';
    html += '</div>';
    html += '</div>';

    html += '<div id="lab-output-root" class="lab-output-root"></div>';
    html += '<div id="lab-checks-root" class="lab-checks-root"></div>';

    rootEl.innerHTML = html;
    syncCodeEditor(step, code);
    runAndEvaluateActiveStep();
  }

  /* ========================================================================
     PROGRESS TRACKER MODAL & progress.txt IMPORT / EXPORT
     ======================================================================== */

  function openProgressModal() {
    state.modalOpen = true;
    var bd = document.getElementById('progress-modal-backdrop');
    var btn = document.getElementById('progress-tracker-btn');
    if (bd) bd.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
    renderProgressModal();
  }

  function closeProgressModal() {
    state.modalOpen = false;
    var bd = document.getElementById('progress-modal-backdrop');
    var btn = document.getElementById('progress-tracker-btn');
    if (bd) bd.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function renderProgressModal() {
    var el = document.getElementById('progress-modal-content');
    if (!el) return;
    var stats = PROG_TXT.computeProgressStats(CURRICULUM, state.completedSteps);
    var txtPreview = PROG_TXT.serializeProgressTxt(CURRICULUM, state.completedSteps);

    var html = '';
    html += '<div class="modal-head">';
    html += '<div><h2 id="progress-modal-title">' + esc(ui('tracker', 'title', 'Progress Tracker & progress.txt')) + '</h2>';
    html += '<p class="modal-sub">' + esc(ui('tracker', 'subtitle', 'Every completed step saves automatically to progress.txt. You can edit it manually and reload or import anytime.')) + '</p></div>';
    html += '<button type="button" id="modal-close-btn" class="icon-button" aria-label="Close">✕</button>';
    html += '</div>';

    html += '<div class="modal-summary-card">';
    html += '<div class="modal-big-stat"><strong>' + stats.done + '/' + stats.total + '</strong><span>' + stats.percent + '%</span></div>';
    html += '<div class="progress-track"><div class="progress-fill progress-fill-overall" style="width:' + stats.percent + '%"></div></div>';
    html += '</div>';

    html += '<div class="modal-phases-grid">';
    stats.sections.forEach(function (sec) {
      var ph = getPhaseById(sec.id);
      var pTitle = getPhaseTitle(ph);
      var label = pTitle.indexOf(ph.shortTitle) === 0 ? pTitle : (ph.shortTitle + ': ' + pTitle);
      html += '<div class="modal-phase-row">';
      html += '<div class="modal-phase-meta"><span>' + esc(label) + '</span><strong>' + sec.done + '/' + sec.total + ' (' + sec.percent + '%)</strong></div>';
      html += '<div class="progress-track"><div class="progress-fill" style="width:' + sec.percent + '%"></div></div>';
      html += '</div>';
    });
    html += '</div>';

    html += '<div class="modal-actions-row">';
    html += '<button type="button" id="modal-download-txt" class="modal-action-btn is-primary">' + esc(ui('tracker', 'downloadBtn', 'Download progress.txt')) + '</button>';
    html += '<button type="button" id="modal-import-txt" class="modal-action-btn">' + esc(ui('tracker', 'importBtn', 'Import progress.txt')) + '</button>';
    html += '<button type="button" id="modal-reload-txt" class="modal-action-btn">' + esc(ui('tracker', 'reloadBtn', 'Reload from Server')) + '</button>';
    html += '<button type="button" id="modal-reset-all" class="modal-action-btn is-danger">' + esc(ui('tracker', 'resetAllBtn', 'Reset All')) + '</button>';
    html += '</div>';

    html += '<div class="modal-txt-preview-wrap">';
    html += '<div class="lab-subhead">' + esc(ui('tracker', 'previewLabel', 'Live progress.txt Preview')) + '</div>';
    html += '<pre class="modal-txt-pre">' + esc(txtPreview) + '</pre>';
    html += '</div>';

    el.innerHTML = html;
  }

  /* ========================================================================
     COLLAPSIBLE SIDEBAR & RESIZABLE SPLIT PANEL HELPERS
     ======================================================================== */

  function getAvailableSplitWidth() {
    var layout = document.getElementById('app-layout');
    var total = layout ? layout.clientWidth : window.innerWidth;
    var sidebarReserve = (state.sidebarOpen && window.innerWidth > 960) ? SIDEBAR_WIDTH_PX : 0;
    return Math.max(0, total - sidebarReserve - RESIZER_WIDTH_PX);
  }

  function getLabBounds(avail) {
    var minPx = MIN_LAB_PX;
    var maxByTheory = Math.max(minPx, avail - MIN_THEORY_PX);
    var maxByRatio = Math.max(minPx, Math.round(avail * MAX_LAB_RATIO));
    return {
      min: minPx,
      max: Math.max(minPx, Math.min(maxByTheory, maxByRatio))
    };
  }

  function clampLabWidth(desiredPx, avail) {
    var bounds = getLabBounds(avail);
    return Math.round(Math.max(bounds.min, Math.min(bounds.max, desiredPx)));
  }

  function saveLabRatio(ratio) {
    try {
      localStorage.setItem(STORAGE_LAB_RATIO, String(Math.round(ratio * 10000) / 10000));
    } catch (_) {}
  }

  function applySplitWidth() {
    var layout = document.getElementById('app-layout');
    var resizer = document.getElementById('split-resizer');
    if (!layout) return;

    if (window.innerWidth <= 1160 || !state.labOpen) {
      layout.style.removeProperty('--lab-pane-width');
      return;
    }

    var avail = getAvailableSplitWidth();
    var bounds = getLabBounds(avail);
    var clampedPx = clampLabWidth(state.labRatio * avail, avail);
    layout.style.setProperty('--lab-pane-width', clampedPx + 'px');

    if (resizer) {
      resizer.setAttribute('aria-valuemin', String(bounds.min));
      resizer.setAttribute('aria-valuemax', String(bounds.max));
      resizer.setAttribute('aria-valuenow', String(clampedPx));
    }

    if (window.StudyCodeEditor) {
      window.StudyCodeEditor.layout();
    }
  }

  function bindSplitResizer() {
    var resizer = document.getElementById('split-resizer');
    var layout = document.getElementById('app-layout');
    if (!resizer || !layout) return;

    var activePointerId = null;
    var dragStartX = 0;
    var dragStartLabWidth = 0;

    function finishDrag(e) {
      if (activePointerId === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      try {
        if (resizer.hasPointerCapture && resizer.hasPointerCapture(activePointerId)) {
          resizer.releasePointerCapture(activePointerId);
        }
      } catch (_) {}
      activePointerId = null;
      layout.classList.remove('is-resizing');
      saveLabRatio(state.labRatio);
    }

    function handleMove(e) {
      if (activePointerId === null) return;
      if (e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      if (e.buttons === 0 && e.type === 'pointermove') {
        finishDrag(e);
        return;
      }
      var avail = getAvailableSplitWidth();
      if (avail <= 0) return;
      var deltaX = dragStartX - e.clientX;
      var nextLabPx = clampLabWidth(dragStartLabWidth + deltaX, avail);
      state.labRatio = nextLabPx / avail;
      applySplitWidth();
    }

    resizer.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || window.innerWidth <= 1160 || !state.labOpen) return;
      e.preventDefault();
      var lab = document.getElementById('lab-pane');
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartLabWidth = lab ? lab.getBoundingClientRect().width : clampLabWidth(state.labRatio * getAvailableSplitWidth(), getAvailableSplitWidth());
      layout.classList.add('is-resizing');
      if (resizer.setPointerCapture) {
        try { resizer.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    resizer.addEventListener('pointermove', handleMove);
    window.addEventListener('pointermove', handleMove);
    resizer.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointerup', finishDrag);
    resizer.addEventListener('pointercancel', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    resizer.addEventListener('dblclick', function () {
      state.labRatio = DEFAULT_LAB_RATIO;
      saveLabRatio(state.labRatio);
      applySplitWidth();
    });

    resizer.addEventListener('keydown', function (e) {
      if (window.innerWidth <= 1160 || !state.labOpen) return;
      var avail = getAvailableSplitWidth();
      if (avail <= 0) return;
      var bounds = getLabBounds(avail);
      var currentPx = clampLabWidth(state.labRatio * avail, avail);
      var step = e.shiftKey ? 64 : 24;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        state.labRatio = clampLabWidth(currentPx + step, avail) / avail;
        saveLabRatio(state.labRatio);
        applySplitWidth();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        state.labRatio = clampLabWidth(currentPx - step, avail) / avail;
        saveLabRatio(state.labRatio);
        applySplitWidth();
      } else if (e.key === 'Home') {
        e.preventDefault();
        state.labRatio = bounds.min / avail;
        saveLabRatio(state.labRatio);
        applySplitWidth();
      } else if (e.key === 'End') {
        e.preventDefault();
        state.labRatio = bounds.max / avail;
        saveLabRatio(state.labRatio);
        applySplitWidth();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        state.labRatio = DEFAULT_LAB_RATIO;
        saveLabRatio(state.labRatio);
        applySplitWidth();
      }
    });
  }

  function setSidebarOpen(next) {
    state.sidebarOpen = Boolean(next);
    applyLayoutAttrs();
    if (state.sidebarOpen) {
      scrollCurrentSidebarStepIntoView();
    }
  }

  function toggleSidebar() {
    setSidebarOpen(!state.sidebarOpen);
  }

  function openMobileDrawer() {
    setSidebarOpen(true);
  }

  function closeMobileDrawer() {
    setSidebarOpen(false);
  }

  function renderAll() {
    renderTopbar();
    renderProgressWidgets();
    renderSidebar();
    renderLesson();
    renderLab();
  }

  /* ========================================================================
     EVENT DELEGATION & WIRING
     ======================================================================== */

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var target = e.target;

      // Topbar Phase Tabs
      var phaseBtn = target.closest('.subject-tab[data-phase]');
      if (phaseBtn) {
        selectPhase(phaseBtn.getAttribute('data-phase'));
        return;
      }

      // Sidebar / Footer Lesson selection
      var lesBtn = target.closest('[data-select-lesson]');
      if (lesBtn) {
        selectLesson(lesBtn.getAttribute('data-select-lesson'));
        return;
      }

      // Sidebar / Lab Step selection
      var stepBtn = target.closest('[data-select-step]');
      if (stepBtn) {
        selectStepOnly(stepBtn.getAttribute('data-select-step'));
        return;
      }

      // Lesson step card -> focus step & open lab on mobile
      var focusStepBtn = target.closest('[data-focus-step]');
      if (focusStepBtn) {
        if (!state.labOpen) state.labOpen = true;
        selectStepOnly(focusStepBtn.getAttribute('data-focus-step'), window.innerWidth <= 1080);
        applyLayoutAttrs();
        renderTopbar();
        return;
      }

      // Open lab CTA in lesson hero
      if (target.closest('[data-open-lab-now]')) {
        state.labOpen = true;
        state.mobileView = 'lab';
        renderTopbar();
        if (window.StudyCodeEditor) {
          window.StudyCodeEditor.focus();
        }
        return;
      }

      // Mark lesson done toggle
      if (target.closest('#mark-lesson-done-btn')) {
        var lesson = getLessonById(state.activeLessonId);
        var allDone = lesson.steps.every(function (s) { return Boolean(state.completedSteps[s.id]); });
        var nextMap = Object.assign({}, state.completedSteps);
        lesson.steps.forEach(function (s) {
          if (allDone) delete nextMap[s.id];
          else nextMap[s.id] = true;
        });
        updateCompletion(nextMap);
        return;
      }

      // Code wrap toggle
      if (target.closest('[data-toggle-wrap]')) {
        state.codeWrap = !state.codeWrap;
        try { localStorage.setItem('code-wrap-pref', state.codeWrap ? 'true' : 'false'); } catch (_) {}
        applyLayoutAttrs();
        document.querySelectorAll('[data-toggle-wrap]').forEach(function (b) {
          b.textContent = state.codeWrap ? ui('lesson', 'wrapOn', 'Wrap: On') : ui('lesson', 'wrapOff', 'Wrap: Off');
        });
        return;
      }

      // Copy code button
      var copyBtn = target.closest('[data-copy-code]');
      if (copyBtn) {
        var card = copyBtn.closest('.code-card');
        var pre = card && card.querySelector('pre');
        if (pre && navigator.clipboard) {
          navigator.clipboard.writeText(pre.textContent || '').catch(function () {});
        }
        var oldTxt = copyBtn.textContent;
        copyBtn.textContent = ui('lesson', 'copied', 'Copied!');
        setTimeout(function () { copyBtn.textContent = oldTxt; }, 1400);
        return;
      }

      // Practice reveal toggles
      var revBtn = target.closest('[data-toggle-box]');
      if (revBtn) {
        var boxId = revBtn.getAttribute('data-toggle-box');
        var boxEl = document.getElementById(boxId);
        if (boxEl) boxEl.hidden = !boxEl.hidden;
        return;
      }

      // Quiz answer click
      var qBtn = target.closest('[data-quiz-answer]');
      if (qBtn) {
        var qKey = qBtn.getAttribute('data-quiz-answer');
        var optIdx = parseInt(qBtn.getAttribute('data-opt-idx'), 10);
        state.quizAnswers[qKey] = optIdx;
        renderLesson();
        return;
      }

      // Lab buttons
      if (target.closest('#lab-run-btn')) {
        runAndEvaluateActiveStep();
        return;
      }
      if (target.closest('#lab-reset-btn')) {
        var stR = getStepById(state.activeStepId);
        delete state.drafts[stR.id];
        state.customHttpReq = null;
        state.htmxSim = null;
        state.showStepHint = false;
        saveLocalState();
        renderLab();
        return;
      }
      if (target.closest('#lab-hint-btn')) {
        state.showStepHint = !state.showStepHint;
        renderLab();
        return;
      }
      if (target.closest('#lab-schema-btn')) {
        state.showSchemaPeek = !state.showSchemaPeek;
        renderLab();
        return;
      }
      var jinjaTabBtn = target.closest('[data-jinja-tab]');
      if (jinjaTabBtn) {
        state.jinjaViewMode = jinjaTabBtn.getAttribute('data-jinja-tab') === 'raw' ? 'raw' : 'preview';
        runAndEvaluateActiveStep();
        return;
      }
      if (target.closest('#lab-solution-btn')) {
        var stS = getStepById(state.activeStepId);
        state.drafts[stS.id] = stS.solutionCode;
        state.htmxSim = null;
        saveLocalState();
        renderLab();
        return;
      }
      if (target.closest('[data-dismiss-toast]')) {
        var toastEl = document.getElementById('celebration-toast');
        if (toastEl) toastEl.hidden = true;
        clearTimeout(toastTimer);
        return;
      }
      if (target.closest('#lab-check-next-btn') || target.closest('[data-trigger-check-next]')) {
        runAndEvaluateActiveStep();
        if (state.lastEval && state.lastEval.passed) {
          var nextMap2 = Object.assign({}, state.completedSteps);
          nextMap2[state.activeStepId] = true;
          updateCompletion(nextMap2);
          var allSteps = CURRICULUM.flatSteps;
          var idxNow = allSteps.findIndex(function (x) { return x.id === state.activeStepId; });
          if (idxNow !== -1 && idxNow < allSteps.length - 1) {
            var nxt = allSteps[idxNow + 1];
            selectLesson(nxt.lessonId, nxt.id, state.mobileView === 'lab');
          }
        }
        return;
      }

      // HTTP Inspector Send Request
      if (target.closest('#http-send-btn')) {
        var mSel = document.getElementById('http-method-select');
        var pInp = document.getElementById('http-path-input');
        var curSt = getStepById(state.activeStepId);
        var baseReq = (curSt.labConfig && curSt.labConfig.defaultRequest) || {};
        state.customHttpReq = Object.assign({}, baseReq, {
          method: mSel ? mSel.value : 'GET',
          path: pInp ? pInp.value : '/'
        });
        runAndEvaluateActiveStep();
        return;
      }

      // Live HTMX Simulator interactive actions
      var htmxActBtn = target.closest('[data-htmx-act]');
      if (htmxActBtn) {
        var act = htmxActBtn.getAttribute('data-htmx-act');
        var curStep = getStepById(state.activeStepId);
        var sim = ensureHtmxSim(curStep, getStepCode(curStep));
        var payload = {};
        if (htmxActBtn.getAttribute('data-htmx-id')) payload.id = parseInt(htmxActBtn.getAttribute('data-htmx-id'), 10);
        if (htmxActBtn.getAttribute('data-htmx-cat')) payload.category = htmxActBtn.getAttribute('data-htmx-cat');
        if (htmxActBtn.getAttribute('data-htmx-shop')) payload.shop = htmxActBtn.getAttribute('data-htmx-shop');
        if (act === 'post-work') {
          var wt = document.getElementById('htmx-work-title');
          var wc = document.getElementById('htmx-work-cat');
          payload.title = wt ? wt.value : 'New Task';
          payload.category = wc ? wc.value : 'Design';
        }
        sim.trigger(act, payload);
        renderLabOutput(curStep, state.lastEval || LABS.evaluateStep(curStep, getStepCode(curStep)));
        return;
      }

      // Topbar controls
      if (target.closest('#lab-toggle-btn')) {
        state.labOpen = !state.labOpen;
        renderTopbar();
        var heroLabBtn = document.querySelector('.lesson-open-lab-btn');
        if (heroLabBtn) {
          heroLabBtn.textContent = state.labOpen
            ? ui('lesson', 'focusLab', 'Focus Lab →')
            : ui('lesson', 'openInLab', 'Practice in Coding Lab →');
        }
        return;
      }
      if (target.closest('#text-size-btn')) {
        var nextIdx = (TEXT_SIZES.indexOf(state.textSize) + 1) % TEXT_SIZES.length;
        state.textSize = TEXT_SIZES[nextIdx];
        try { localStorage.setItem('text-size-pref', state.textSize); } catch (_) {}
        renderTopbar();
        return;
      }
      if (target.closest('#lang-toggle-btn')) {
        state.lang = state.lang === 'bn' ? 'en' : 'bn';
        try { localStorage.setItem('lang-pref', state.lang); } catch (_) {}
        renderAll();
        return;
      }
      if (target.closest('#theme-toggle-btn')) {
        state.theme = state.theme === 'dracula-light' ? 'dracula' : 'dracula-light';
        try { localStorage.setItem('theme-pref', state.theme); } catch (_) {}
        renderTopbar();
        return;
      }
      var mobTab = target.closest('.mobile-view-tab');
      if (mobTab) {
        state.mobileView = mobTab.getAttribute('data-mobile-view') || 'lesson';
        applyLayoutAttrs();
        return;
      }
      if (target.closest('#menu-toggle')) {
        toggleSidebar();
        return;
      }
      if (target.closest('#drawer-close') || target.closest('#drawer-backdrop')) {
        setSidebarOpen(false);
        return;
      }

      // Progress Modal Controls
      if (target.closest('#progress-tracker-btn') || target.closest('#sidebar-open-tracker-btn')) {
        openProgressModal();
        return;
      }
      if (target.closest('#modal-close-btn') || target === document.getElementById('progress-modal-backdrop')) {
        closeProgressModal();
        return;
      }
      if (target.closest('#modal-download-txt')) {
        var txt = PROG_TXT.serializeProgressTxt(CURRICULUM, state.completedSteps);
        var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'progress.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }
      if (target.closest('#modal-import-txt')) {
        var inp = document.getElementById('progress-import-input');
        if (inp) { inp.value = ''; inp.click(); }
        return;
      }
      if (target.closest('#modal-reload-txt')) {
        syncProgressFromServer(false);
        return;
      }
      if (target.closest('#modal-reset-all')) {
        state.celebrated = {};
        updateCompletion({});
        return;
      }
    });

    // Live HTMX search input
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'htmx-live-search-input') {
        var curStep = getStepById(state.activeStepId);
        var sim = ensureHtmxSim(curStep, getStepCode(curStep));
        var val = e.target.value;
        var pos = e.target.selectionStart;
        sim.trigger('search', { q: val });
        renderLabOutput(curStep, state.lastEval || LABS.evaluateStep(curStep, getStepCode(curStep)));
        var reInp = document.getElementById('htmx-live-search-input');
        if (reInp) {
          reInp.focus();
          try { reInp.setSelectionRange(pos, pos); } catch (_) {}
        }
      }
    });

    // Import progress.txt file handler (safely ignores obsolete IDs from older exports)
    var importInput = document.getElementById('progress-import-input');
    if (importInput) {
      importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var parsed = PROG_TXT.parseProgressTxt(String(reader.result || ''), getValidIds());
          state.celebrated = PROG_TXT.getReachedMilestoneKeys(PROG_TXT.computeProgressStats(CURRICULUM, parsed.completedSteps));
          updateCompletion(parsed.completedSteps);
          showToast(ui('tracker', 'importedToast', 'Imported progress.txt (' + parsed.completedCount + ' valid steps)!'));
        };
        reader.readAsText(file);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        // Let CodeMirror handle Esc natively (e.g., dismissing autocomplete tooltip)
        if (e.target && e.target.closest && e.target.closest('.cm-editor')) {
          return;
        }
        closeProgressModal();
        setSidebarOpen(false);
      }
    });

    bindSplitResizer();

    window.addEventListener('resize', function () {
      var bd = document.getElementById('drawer-backdrop');
      if (bd) bd.hidden = !(state.sidebarOpen && window.innerWidth <= 960);
      applySplitWidth();
    });
  }

  /* ========================================================================
     INIT
     ======================================================================== */

  loadLocalState();
  bindEvents();
  renderAll();
  syncProgressFromServer(true);

  // notes.html#sql-04 opens that lesson directly
  function openFromHash() {
    var id = location.hash.slice(1);
    if (id && getLessonById(id) && getLessonById(id).id === id) selectLesson(id);
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
