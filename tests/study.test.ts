import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function loadBrowserBundle() {
  const sandbox: Record<string, any> = {
    window: {},
    console,
    Math,
    Date,
    JSON,
    RegExp,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const files = [
    'sqlite-section.js',
    'backend-section.js',
    'phase-1.js',
    'phase-2.js',
    'phase-3.js',
    'phase-4.js',
    'phase-5.js',
    'phase-6.js',
    'diagrams.js',
    'sandbox.js',
    'labs.js',
    'curriculum.js',
    'progress-txt.js',
    'bn-ui.js',
    'bn-steps.js',
    'bn-lessons.js',
  ];

  for (const file of files) {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }

  return ctx;
}

const ctx = loadBrowserBundle();
const curriculum = ctx.STUDY_CURRICULUM;
const labs = ctx.StudyLabs;
const sandboxLib = ctx.StudySandbox;
const diagrams = ctx.STUDY_DIAGRAMS;
const progressTxt = ctx.StudyProgressTxt;
const bnUi = ctx.STUDY_BN_UI;
const bnLessons = ctx.STUDY_BN_LESSONS;
const bnSteps = ctx.STUDY_BN_STEPS;

test('Permanent deletions: memorize.js and old silo files are completely removed', () => {
  const deletedFiles = [
    'memorize.js',
    'fundamentals.js',
    'sqlite.js',
    'flask.js',
    'jinja.js',
  ];
  for (const f of deletedFiles) {
    assert.equal(
      fs.existsSync(path.join(ROOT, f)),
      false,
      `${f} must be permanently deleted`
    );
  }

  const checkedFiles = [
    'index.html',
    'style.css',
    'app.js',
    'bn-ui.js',
    'server.ts',
    'vite.config.ts',
  ];
  for (const f of checkedFiles) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.equal(
      /memorize/i.test(text),
      false,
      `${f} must have zero references to memorize`
    );
    assert.equal(
      /\b112\b/.test(text),
      false,
      `${f} must have zero hardcoded 112 denominator`
    );
  }
});

test('Curriculum integrity: 8 sections (SQLite + Backend + 6 phases), 31 self-contained lessons, 93 micro-steps', () => {
  assert.equal(curriculum.totalPhases, 8);
  assert.equal(curriculum.totalLessons, 31);
  assert.equal(curriculum.totalSteps, 93);
  assert.equal(curriculum.phases.length, 8);
  assert.equal(curriculum.lessons.length, 31);
  assert.equal(curriculum.flatSteps.length, 93);

  for (const lesson of curriculum.lessons) {
    assert.ok(lesson.id && lesson.title && lesson.summary, `${lesson.id} header`);
    assert.ok(
      lesson.problem && lesson.problem.heading && lesson.problem.paragraphs.length >= 1,
      `${lesson.id} problem`
    );
    assert.ok(
      lesson.analogy && lesson.analogy.title && lesson.analogy.paragraphs.length >= 1,
      `${lesson.id} analogy`
    );
    assert.ok(lesson.diagramId, `${lesson.id} diagramId`);
    assert.ok(lesson.syntax && lesson.syntax.blocks.length >= 1, `${lesson.id} syntax blocks`);
    assert.ok(lesson.syntax.quickTable && lesson.syntax.quickTable.rows.length >= 2, `${lesson.id} quickTable`);
    assert.ok(
      lesson.syntax.compare && lesson.syntax.compare.beforeCode && lesson.syntax.compare.afterCode,
      `${lesson.id} compare`
    );
    assert.ok(lesson.example && lesson.example.files.length >= 1, `${lesson.id} example files`);
    assert.ok(lesson.example.lineByLine.length >= 2, `${lesson.id} lineByLine`);
    assert.ok(lesson.example.expectedOutput, `${lesson.id} expectedOutput`);
    assert.equal(lesson.steps.length, 3, `${lesson.id} must have 3 steps`);
    assert.equal(lesson.mistakes.length, 3, `${lesson.id} must have 3 mistakes`);
    assert.ok(lesson.practice && lesson.practice.prompt && lesson.practice.hint && lesson.practice.solutionCode, `${lesson.id} practice`);
    assert.ok(lesson.recap.length >= 3, `${lesson.id} recap`);
    assert.equal(lesson.quiz.length, 3, `${lesson.id} must have 3 quiz questions`);
  }
});

test('Pure SQL separation: sqlite-section.js contains zero Python sqlite3 or Flask code', () => {
  const sqlText = fs.readFileSync(path.join(ROOT, 'sqlite-section.js'), 'utf8');
  const forbidden = ['import sqlite3', 'row_factory', 'with connection:', 'cursor.rowcount', '@app.route'];
  for (const token of forbidden) {
    assert.equal(sqlText.includes(token), false, `sqlite-section.js must not contain "${token}"`);
  }
});

test('All 31 diagrams render crisp Dracula HTML/CSS cards with zero SVG <text> newlines in EN and BN', () => {
  for (const lesson of curriculum.lessons) {
    const enHtml = diagrams.render(lesson.diagramId, 'en');
    const bnHtml = diagrams.render(lesson.diagramId, 'bn');
    assert.ok(enHtml.includes('dg-card'), `${lesson.id} EN diagram card`);
    assert.ok(bnHtml.includes('dg-card'), `${lesson.id} BN diagram card`);
    assert.equal(/<text[^>]*>[^<]*\n[^<]*<\/text>/.test(enHtml), false, `${lesson.id} EN must not have raw newlines in SVG <text>`);
    assert.equal(/<text[^>]*>[^<]*\n[^<]*<\/text>/.test(bnHtml), false, `${lesson.id} BN must not have raw newlines in SVG <text>`);
  }
});

test('All 93 micro-steps: every solutionCode passes 100% and every starterCode fails', () => {
  for (const step of curriculum.flatSteps) {
    const solResult = labs.evaluateStep(step, step.solutionCode);
    assert.equal(
      solResult.passed,
      true,
      `Solution failed on ${step.id}: ${JSON.stringify(solResult.checks.filter((c: any) => !c.passed))}`
    );

    const starterResult = labs.evaluateStep(step, step.starterCode);
    assert.equal(
      starterResult.passed,
      false,
      `Starter code unexpectedly passed on ${step.id}`
    );
  }
});

test('Live HTMX Fragment Swap Simulator: zero full page reloads, OOB swaps, and wire inspector', () => {
  // 1. Shop Buy with OOB Wallet update (p3-04-s1)
  const oobStep = curriculum.stepsById['p3-04-s1'];
  const simOob = sandboxLib.createHtmxSimulator('shop-buy-oob', oobStep.solutionCode);
  assert.equal(simOob.state.fullPageReloads, 0);
  const stOob = simOob.trigger('buy-burger');
  assert.equal(stOob.fullPageReloads, 0);
  assert.equal(stOob.items[0].stock, 11);
  assert.equal(stOob.coins, 90);
  assert.equal(stOob.wireLog.length, 1);
  assert.equal(stOob.wireLog[0].headers['HX-Request'], 'true');
  assert.ok(stOob.wireLog[0].fragment.includes('hx-swap-oob="true"'));

  // 2. Admin Approve Top-up with OOB pending badge (p3-04-s3)
  const adminStep = curriculum.stepsById['p3-04-s3'];
  const simAdmin = sandboxLib.createHtmxSimulator('admin-approve-oob', adminStep.solutionCode);
  const stAdmin = simAdmin.trigger('approve-topup', { id: 2 });
  assert.equal(stAdmin.fullPageReloads, 0);
  assert.equal(stAdmin.pendingCount, 1);
  assert.equal(stAdmin.wireLog[0].headers['HX-Request'], 'true');

  // 3. Student Works Board live prepend (p4-04-s3)
  const worksStep = curriculum.stepsById['p4-04-s3'];
  const simWorks = sandboxLib.createHtmxSimulator('works-board-live', worksStep.solutionCode);
  const beforeLen = simWorks.state.works.length;
  const stWorks = simWorks.trigger('post-work', {
    title: 'Science Fair Poster',
    category: 'Design',
  });
  assert.equal(stWorks.works.length, beforeLen + 1);
  assert.equal(stWorks.works[0].title, 'Science Fair Poster');
  assert.equal(stWorks.fullPageReloads, 0);

  // 4. Analytics HTMX shop filter (p5-03-s3)
  const analStep = curriculum.stepsById['p5-03-s3'];
  const simAnal = sandboxLib.createHtmxSimulator('analytics-htmx-filter', analStep.solutionCode);
  const stAnal = simAnal.trigger('filter-shop', { shop: 'Canteen' });
  assert.equal(stAnal.activeFilter, 'Canteen');
  assert.equal(stAnal.fullPageReloads, 0);
  assert.ok(stAnal.wireLog[0].fragment.includes('Revenue: 300'));
});

test('Live Analytics SVG Chart renders from real SQLite query output', () => {
  const barStep = curriculum.stepsById['p5-01-s2'];
  const barPrev = labs.runStepPreview(barStep, barStep.solutionCode);
  assert.ok(barPrev.lastSelect && barPrev.lastSelect.rows.length > 0);
  const barSvg = labs.renderAnalyticsChart(barPrev.lastSelect, barStep.labConfig.chart);
  assert.ok(barSvg.includes('<svg') && barSvg.includes('<rect'), 'Should render SVG bar chart');

  const lineStep = curriculum.stepsById['p5-01-s3'];
  const linePrev = labs.runStepPreview(lineStep, lineStep.solutionCode);
  assert.ok(linePrev.lastSelect && linePrev.lastSelect.rows.length > 0);
  const lineSvg = labs.renderAnalyticsChart(linePrev.lastSelect, lineStep.labConfig.chart);
  assert.ok(lineSvg.includes('<svg') && lineSvg.includes('<polyline'), 'Should render SVG line chart');
});

test('100% EN + Bengali translation parity across all 8 sections, 31 lessons, and 93 steps', () => {
  assert.equal(Object.keys(bnUi.phases).length, 8);
  for (const lesson of curriculum.lessons) {
    assert.ok(bnLessons[lesson.id], `Missing Bangla lesson translation for ${lesson.id}`);
    assert.ok(bnLessons[lesson.id].title, `Missing Bangla title for ${lesson.id}`);
    assert.ok(bnLessons[lesson.id].problemHeading, `Missing Bangla problemHeading for ${lesson.id}`);
    assert.ok(
      Array.isArray(bnLessons[lesson.id].problemParagraphs) && bnLessons[lesson.id].problemParagraphs.length >= 1,
      `Missing Bangla problemParagraphs for ${lesson.id}`
    );
  }
  for (const step of curriculum.flatSteps) {
    assert.ok(bnSteps[step.id], `Missing Bangla step translation for ${step.id}`);
    assert.ok(bnSteps[step.id].title, `Missing Bangla step title for ${step.id}`);
    assert.ok(bnSteps[step.id].goal, `Missing Bangla step goal for ${step.id}`);
  }
});

test('Dynamic progress.txt: denominator is 93 and obsolete IDs are ignored on import', () => {
  const stats = progressTxt.computeProgressStats(curriculum, {
    'sql-01-s1': true,
    'be-01-s1': true,
    'obsolete-old-id': true,
  });
  assert.equal(stats.total, 93);
  assert.equal(stats.done, 2);

  const sampleOldAndNewTxt = [
    '[x] fund-01-s1 | Old Fundamentals Step',
    '[x] sqlite-01-s1 | Old SQLite Step',
    '[x] p1-01-s1 | New Phase 1 Step',
    '[ ] p1-01-s2 | Incomplete Step',
    '[x] p5-03-s3 | New Phase 5 Step',
  ].join('\n');

  const validIds = progressTxt.getValidStepIds(curriculum);
  const parsed = progressTxt.parseProgressTxt(sampleOldAndNewTxt, validIds);
  assert.deepEqual(Object.keys(parsed.completedSteps).sort(), ['p1-01-s1', 'p5-03-s3']);
  assert.equal(parsed.completedSteps['fund-01-s1'], undefined);
  assert.equal(parsed.completedSteps['sqlite-01-s1'], undefined);
});

test('Self-contained bilingual Key Terms exist on all 31 lessons & Dracula theme is active', () => {
  for (const lesson of curriculum.lessons) {
    assert.ok(
      Array.isArray(lesson.keyTerms) && lesson.keyTerms.length >= 2,
      `${lesson.id} must have at least 2 keyTerms`
    );
    for (const kt of lesson.keyTerms) {
      assert.ok(kt.term && kt.en && kt.bn, `${lesson.id} keyTerm must include term, en, and bn`);
    }
  }

  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(css.includes('#1E1E2E') && css.includes('#CBA6F7'), 'style.css must define Catppuccin Mocha dark theme tokens');
  assert.ok(css.includes('#EFF1F5') && css.includes('#8839EF'), 'style.css must define Catppuccin Latte light theme tokens');
  assert.ok(css.includes('html[data-theme="dracula-light"]'), 'style.css must define light theme');
  assert.ok(html.includes('content="#181825"'), 'index.html theme-color must use #181825');
});

