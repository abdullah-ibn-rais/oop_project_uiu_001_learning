import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {CodeMirrorLabEditor, type LineMark} from '../codemirror/CodeMirrorLabEditor.tsx';
import {firstChange, sawIt, type Files, type Lang, type Step} from './course.ts';
import {engine, type CheckResult, type PyError} from './engine.ts';
import {friendly} from './errors.ts';
import {Result, Splitter, toError, useLab, type Demo, type Tab, type Visited} from './lab.tsx';
import {empty, filesFor, loadSaved, pack, parts, save, stepIndex, steps, type Saved} from './store.ts';
import {Code, Inline, Rich, usePick, useT} from './Text.tsx';
import {Widget} from './Widgets.tsx';

const PEOPLE = ['admin', 'rafi', 'nadia', 'tania', 'karim', 'mitu'];
const signInFor = (s: Step): string | null =>
  !s.people || /^\/(login|signup)/.test(s.open ?? '') ? null : s.as ?? (/^\/(admin|insights)/.test(s.open ?? '') ? 'admin' : 'rafi');

/* Old lessons whose topic the course has not reached yet. */
const EXTRA: [string, string, string][] = [
  ['sql-02', 'SELECT, filtering, sorting', 'SELECT, ছাঁকা, সাজানো'], ['sql-03', 'Foreign keys and ALTER TABLE', 'Foreign key আর ALTER TABLE'], ['sql-04', 'INNER JOIN and LEFT JOIN', 'INNER JOIN আর LEFT JOIN'],
  ['sql-05', 'GROUP BY, HAVING, CASE', 'GROUP BY, HAVING, CASE'], ['sql-06', 'Dates and text in SQL', 'SQL-এ তারিখ আর লেখা'], ['sql-07', 'BEGIN, COMMIT, ROLLBACK', 'BEGIN, COMMIT, ROLLBACK'],
  ['be-04', 'Headers, cookies and JSON', 'Header, cookie আর JSON'], ['p3-03', 'HTMX: live search, partials', 'HTMX: live search, partial'], ['p3-04', 'HTMX: two places at once', 'HTMX: একসাথে দুই জায়গা'],
  ['p5-03', 'Charts from SQLite', 'SQLite থেকে chart'], ['p6-01', 'Blueprints', 'Blueprint'], ['p6-02', 'Validation and error pages', 'যাচাই আর error page'], ['p6-03', 'CSRF, JSON API, going live', 'CSRF, JSON API, site চালু করা'],
];

function diffLines(a: string, b: string): {text: string; added: boolean}[] {
  const x = a.split('\n'), y = b.split('\n');
  const L = Array.from({length: x.length + 1}, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: {text: string; added: boolean}[] = [];
  let i = 0, j = 0;
  while (j < y.length) {
    if (i < x.length && x[i] === y[j]) { out.push({text: y[j], added: false}); i++; j++; }
    else if (i < x.length && L[i + 1][j] >= L[i][j + 1]) i++;
    else { out.push({text: y[j], added: true}); j++; }
  }
  return out;
}

function Answer({step, onUse, onSeen}: {step: Step; onUse(): void; onSeen(): void}) {
  const t = useT();
  const changed = Object.keys(step.answer).filter((f) => step.answer[f] !== step.start[f]);
  return (
    <div className="answer">
      {changed.map((f) => {
        const lines = diffLines(step.start[f] ?? '', step.answer[f].replace(/\n$/, ''));
        const some = lines.some((l) => l.added);
        const near = lines.map((_, i) => !some || lines.slice(Math.max(0, i - 2), i + 3).some((l) => l.added));
        const kept = lines.map((l, i) => ({...l, i})).filter((l) => near[l.i]);
        return (
          <div key={f}><h4>{f}</h4>
            <Code code={kept.map((l) => l.text).join('\n')} lang={f.endsWith('.py') ? 'python' : 'html'}
              lines={(i) => `${kept[i]?.added ? 'added' : ''} ${i > 0 && kept[i].i !== kept[i - 1].i + 1 ? 'gap' : ''}`} />
          </div>);
      })}
      {changed.length > 0 && <><p>{t('New lines are marked. Typing them yourself teaches more than copying.', 'নতুন line-গুলো দাগ দেওয়া। নিজে type করলে বেশি মনে থাকবে।')}</p><button onClick={onUse}>{'Put it in my files'}</button></>}
      {step.seen.length > 0 && <button onClick={onSeen}>{'Do the browser part for me'}</button>}
    </div>
  );
}

function AskBox({step}: {step: Step}) {
  const t = useT(), pick = usePick();
  const [chosen, setChosen] = useState<number | null>(null);
  if (!step.ask) return null;
  const done = chosen !== null;
  return (
    <section className="card ask"><h2>{'Think for a second'}</h2>
      <p><Inline text={pick(step.ask.q)} /></p>
      {step.ask.options.map((o, i) => (
        <button key={i} disabled={done && !o.right && i !== chosen} className={done && o.right ? 'right' : i === chosen ? 'wrong' : ''} onClick={() => setChosen(i)}><Inline text={pick(o.text)} /></button>))}
      {done && <p aria-live="polite"><strong>{step.ask.options[chosen].right ? 'Yes.' : 'Not quite.'}</strong> <Inline text={pick(step.ask.why)} /></p>}
    </section>
  );
}

function Sidebar({saved, at, onOpen}: {saved: Saved; at: Step; onOpen(id: string): void}) {
  const t = useT(), pick = usePick();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.querySelector('[aria-current]')?.scrollIntoView({block: 'nearest'}); }, [at]);
  const item = (s: Step) => (
    <li key={s.id} className={s.deep ? 'deep' : ''}>
      <button aria-current={s.id === at.id ? 'step' : undefined} onClick={() => onOpen(s.id)}>
        <span className={saved.done[s.id] ? 'tick yes' : 'tick'} aria-label={saved.done[s.id] ? 'done' : 'to do'}>{saved.done[s.id] ? '✓' : ''}</span>
        <span>{s.title.en.replace(/`/g, '')}</span></button></li>);
  return (
    <nav className="sidebar" ref={ref} aria-label={'All steps'}>
      {parts.map((p, i) => (
        <details key={`${p.id}-${i === at.part}`} open={i === at.part}>
          <summary><span className="num">{i + 1}</span><strong>{p.title.en}</strong><span className="count">{p.steps.filter((s) => saved.done[s.id]).length}/{p.steps.length}</span></summary>
          {p.groups.length
            ? p.groups.map((g, k) => <div key={k}><h3>{i + 1}.{k + 1} {g.en}</h3><ol>{p.steps.filter((s) => s.group === k).map(item)}</ol></div>)
            : <ol>{p.steps.map(item)}</ol>}
        </details>))}
      <details><summary><span className="num">+</span><strong>{'More topics from your notes'}</strong></summary>
        <ol>{EXTRA.map(([id, en, bn]) => <li key={id}><a href={`/notes.html#${id}`}>{en}</a></li>)}</ol></details>
    </nav>
  );
}

export function Course({lang, dark, state, why, sidebar, onCount}: {lang: Lang; dark: boolean; state: 'loading' | 'ready' | 'failed'; why: string; sidebar: boolean; onCount(done: number, total: number): void}) {
  const t = useT(), pick = usePick();
  const [saved, setSaved] = useState<Saved | null>(null);
  const [step, setStep] = useState<Step>(steps[0]);
  const [files, setFiles] = useState<Files>(steps[0].start);
  const [file, setFile] = useState(steps[0].file);
  const [rev, setRev] = useState(0);
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [saw, setSaw] = useState<Record<number, boolean>>({});
  const [broken, setBroken] = useState<PyError | null>(null);
  const [checking, setChecking] = useState(false);
  const [tab, setTab] = useState<Tab>('browser');
  const [pane, setPane] = useState<'lesson' | 'lab'>('lesson');
  const [help, setHelp] = useState<'none' | 'hint' | 'answer'>('none');
  const [mark, setMark] = useState<(LineMark & {file: string}) | null>(null);
  const [disk, setDisk] = useState('');
  const [won, setWon] = useState(false);
  const [demo, setDemo] = useState<Demo | null>(null);
  const lesson = useRef<HTMLElement>(null);
  const ref = useRef({saved, step, files, results, won, saw});
  ref.current = {saved, step, files, results, won, saw};

  const store = (next: Saved, project?: {files: Files; solo: boolean}) => { ref.current.saved = next; setSaved(next); return save(next, project); };

  /* Called whenever a goal changes: is everything on the list done? */
  const settle = async (codeOk: boolean, sawNow: Record<number, boolean>) => {
    const {step: s, saved: sv, files: now, won: already} = ref.current;
    if (!sv || already || !codeOk || !s.seen.every((_, i) => sawNow[i])) return;
    ref.current.won = true;
    setWon(true); setMark(null);
    const me = stepIndex.get(s.id)!;
    const furthest = Math.max(-1, ...steps.filter((x) => x.solo === s.solo && sv.done[x.id]).map((x) => stepIndex.get(x.id)!));
    const next: Saved = {...sv, done: {...sv.done, [s.id]: true}, work: {...sv.work, [s.id]: pack(s, now, true)}};
    const write = me >= furthest && !s.crash;
    const wrote = await store(next, write ? {files: now, solo: s.solo} : undefined);
    const folder = s.solo ? 'campus_coin_solo' : 'campus_coin';
    if (ref.current.step.id === s.id) setDisk(!write ? '' : wrote.ok ? `Saved to ${folder}.` + (wrote.kept?.length ? ` Your own changes there are kept in ${folder}/_my_edits.` : '') : 'The folder could not be written, but your progress is safe in this browser.');
  };

  const onVisit = (v: Visited) => {
    const {step: s, saw: old, results: r} = ref.current;
    if (!s.seen.length) return;
    const next = {...old};
    s.seen.forEach((w, i) => { if (sawIt(w, v)) next[i] = true; });
    ref.current.saw = next;
    setSaw(next);
    void settle(!s.checks.length || !!r?.every((x) => x.ok), next);
  };
  const lab = useLab(files, true, onVisit);

  const openStep = useCallback((id: string, from: Saved) => {
    const s = steps[stepIndex.get(id) ?? 0];
    const now = filesFor(s, from);
    setStep(s); setFiles(now); setFile(s.file in now ? s.file : 'app.py'); setRev((r) => r + 1);
    setResults(null); setSaw({}); setBroken(null); setWon(false); setHelp('none'); setMark(null); setDisk(''); setDemo(null);
    setTab(s.open || s.seen.length ? 'browser' : 'output'); setPane('lesson');
    lesson.current?.scrollTo(0, 0);
    const next = {...from, at: s.id};
    void store(next);
    if (location.hash.slice(1) !== s.id) history.replaceState(null, '', `#${s.id}`);
  }, []);
  // The lab starts once the new files are in place.
  const opened = useRef('');
  useEffect(() => {
    if (!saved || opened.current === `${step.id}:${rev}`) return;
    const same = opened.current.startsWith(`${step.id}:`);
    opened.current = `${step.id}:${rev}`;
    if (!same) void lab.boot({fresh: true, people: step.people, orders: step.orders, open: step.open, signIn: signInFor(step)});
  }, [saved, step, rev]);

  useEffect(() => {
    loadSaved().catch(empty).then((s) => { const wanted = location.hash.slice(1); openStep(stepIndex.has(wanted) ? wanted : s.at, s); });
    const onHash = () => { const id = location.hash.slice(1); if (stepIndex.has(id) && id !== ref.current.step.id && ref.current.saved) openStep(id, ref.current.saved); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const count = saved ? Object.keys(saved.done).length : 0;
  useEffect(() => onCount(count, steps.length), [count]);

  const done = !!saved?.done[step.id];
  const index = stepIndex.get(step.id)!;
  const part = parts[step.part];

  const change = (now: Files) => {
    setFiles(now);
    if (mark?.kind !== 'trace') setMark(null);
    if (!won) { setResults(null); setBroken(null); }
    if (saved) void store({...saved, work: {...saved.work, [step.id]: pack(step, now, done)}});
  };

  const check = async () => {
    if (checking || state !== 'ready' || !saved) return;
    if (step.read) { ref.current.won = false; await settle(true, saw); move(1); return; }
    setChecking(true); setResults(null); setBroken(null);
    const now = files, s = step;
    try {
      const r = (await engine.check(now, s.checks.map((c) => c.code))).results;
      if (ref.current.step.id !== s.id) return;
      setResults(r); ref.current.results = r;
      const ok = r.every((x) => x.ok);
      const bad = r.find((x) => x.error)?.error;
      if (bad?.file && bad.line && bad.file in now) { setFile(bad.file); setMark({file: bad.file, line: bad.line, kind: 'error'}); }
      await lab.boot({fresh: false, open: ok && s.open && !s.seen.length ? s.open : null});
      if (s.tryIt && ok) { const d = await engine.tryIt(s.tryIt); setDemo({lines: s.tryIt, out: d.out, error: d.error}); lab.setTables((x) => ({now: d.tables, before: x.now})); }
      await settle(ok, ref.current.saw);
    } catch (err) { setBroken(toError(err)); }
    setChecking(false);
  };
  useEffect(() => { setChecking(false); }, [step]);

  const move = (d: number) => { const to = steps[index + d]; if (ref.current.saved && to) openStep(to.id, ref.current.saved); };
  const goTo = (f: string, line: number) => { if (f in files) { setFile(f); setMark({file: f, line, kind: 'error'}); } };
  const onLine = useCallback((at: {file: string; line: number} | null) => {
    if (!at) { setMark((m) => (m?.kind === 'trace' ? null : m)); return; }
    setFile(at.file); setMark({...at, kind: 'trace'});
  }, []);

  const untouched = files[file] === step.start[file] && step.answer[file] !== step.start[file] && !done;
  const here = useMemo<LineMark | null>(() => (untouched && step.start[file]?.trim() && !step.solo ? {line: firstChange(step.start[file], step.answer[file]), kind: 'here'} : null), [untouched, file, step]);
  const shown = mark && mark.file === file ? mark : mark?.kind === 'trace' ? null : here;
  const touched = new Set(Object.keys(step.answer).filter((f) => step.answer[f] !== step.start[f]));
  useEffect(() => { document.querySelector('.files [aria-selected="true"]')?.scrollIntoView({block: 'nearest', inline: 'nearest'}); }, [file, step]);
  const addFile = () => {
    const name = prompt('File name, for example shop.py or templates/shop.html')?.trim() ?? '';
    if (!name) return;
    if (!/^([a-z_][a-z0-9_]*\.py|templates\/[a-z0-9_]+\.html|static\/[a-z0-9_]+\.css)$/.test(name)) { alert('Use small letters: name.py, templates/name.html or static/name.css'); return; }
    if (!(name in files)) change({...files, [name]: ''});
    setFile(name);
  };

  const goals = [
    ...step.checks.map((c, i) => ({say: c.say, ok: results?.[i]?.ok ?? (done && !results ? true : null), r: results?.[i]})),
    ...step.seen.map((s, i) => ({say: s.say, ok: saw[i] || (done && !results) ? true : null, r: undefined})),
  ];
  const onlySeen = !step.checks.length && step.seen.length > 0;
  const codeOk = !!results?.length && results.every((r) => r.ok);
  const lastOfPart = step.index === part.steps.length - 1;
  const main = won && index < steps.length - 1
    ? <button className="main" autoFocus onClick={() => move(1)}>{'Next step'}</button>
    : onlySeen ? <span className="wait">{'Do the task in the browser below.'}</span>
    : <button className="main" onClick={check} disabled={checking || lab.busy || state !== 'ready'}>{state === 'loading' ? 'Starting Python…' : checking ? 'Checking…' : step.read ? 'Done, next' : 'Check my code'}</button>;

  return (
    <div className="view" data-pane={pane} data-sidebar={sidebar}>
      <div className="panes" role="group" aria-label={'Show'}>
        <button aria-pressed={pane === 'lesson'} onClick={() => setPane('lesson')}>{'Lesson'}</button>
        <button aria-pressed={pane === 'lab'} onClick={() => setPane('lab')}>{'Lab'}</button>
      </div>
      {sidebar && saved && <Sidebar saved={saved} at={step} onOpen={(id) => openStep(id, ref.current.saved!)} />}
      <div className="split">
        <main className="lesson" ref={lesson} tabIndex={-1}>
          <header className="card head">
            <p className="crumb">{part.groups.length ? part.groups[step.group].en : part.title.en}</p>
            <h1><span>{step.no}</span> <Inline text={step.title.en} /></h1>
            <Rich text={pick(step.teach)} />
          </header>
          {step.viz && <Widget key={step.id} id={step.viz} />}
          <section className="card todo"><h2>{'Your turn'}</h2><Rich text={pick(step.todo)} />
            <ul className="goals" aria-live="polite">
              {goals.map((g, i) => {
                const text = g.r?.note ? (g.r.note.split('||')[lang === 'bn' ? 1 : 0] ?? g.r.note.split('||')[0]).trim() : '';
                return (
                  <li key={i} className={g.ok === null ? '' : g.ok ? 'ok' : 'no'}>
                    <span className="box" aria-hidden="true">{g.ok === null ? '' : g.ok ? '✓' : '✗'}</span>
                    <span><Inline text={g.say.en} />{g.r && !g.r.ok && (text ? <em>{text}</em> : g.r.error ? <em>{t(...friendly(g.r.error))} <span className="mono">{g.r.error.type}: {g.r.error.message}</span></em> : null)}</span>
                  </li>);
              })}
              {broken && <li className="no"><span className="box" aria-hidden="true">✗</span><span>{t(...friendly(broken))}</span></li>}
            </ul>
            {codeOk && !won && step.seen.length > 0 && <p className="hint">{t('The code is right. Now do the browser part.', 'Code ঠিক আছে। এবার browser-এর কাজটা করো।')}</p>}
          </section>
          <AskBox key={`ask-${step.id}`} step={step} />
          <div className="help">
            <button aria-expanded={help !== 'none'} onClick={() => setHelp(help === 'none' ? 'hint' : 'none')}>{'Hint'}</button>
            <button aria-expanded={help === 'answer'} onClick={() => setHelp(help === 'answer' ? 'hint' : 'answer')}>{'Show the answer'}</button>
          </div>
          {help !== 'none' && <p className="hint"><Inline text={pick(step.hint)} /></p>}
          {help === 'answer' && <Answer step={step} onUse={() => { change({...files, ...step.answer}); setRev(rev + 1); }} onSeen={() => { void (async () => { for (const s of step.seen) await lab.go(s.method, s.path.replace(/\*$/, ''), Object.keys(s.form).length ? s.form : undefined); })(); }} />}
          <footer className="turn"><button onClick={() => move(-1)} disabled={index === 0}>{'Previous'}</button><button onClick={() => move(1)} disabled={index === steps.length - 1}>{done ? 'Next step' : 'Skip for now'}</button></footer>
        </main>
        <Splitter name="lesson" dir="x" initial={44} min={28} max={65} />
        <div className="lab">
          <section className="coder" aria-label={'Your code'}>
            <div className="files" role="tablist" aria-label={'Files'}>
              {Object.keys(files).sort((a, b) => (step.solo ? 0 : Number(touched.has(b)) - Number(touched.has(a))) || Number(a.includes('/')) - Number(b.includes('/')) || a.localeCompare(b)).map((f) => (
                <button key={f} role="tab" aria-selected={f === file} className={touched.has(f) && !step.solo ? 'touch' : ''} title={touched.has(f) && !step.solo ? 'This step changes this file' : f} onClick={() => { setFile(f); if (mark?.kind === 'trace') setMark(null); }}>{f.replace('templates/', '').replace('static/', '')}</button>))}
              {step.solo && <button onClick={addFile} aria-label={'New file'}>+</button>}
            </div>
            <div className="editor">
              <CodeMirrorLabEditor stepId={`${step.id}:${file}`} value={files[file] ?? ''} syncRevision={rev} language={file.endsWith('.py') ? 'python' : 'html'} themeMode={dark ? 'dark' : 'light'} onChange={(text) => { if (text !== files[file]) change({...files, [file]: text}); }} onRun={check} mark={shown} height="100%" label={file} />
              {here && shown === here && <p className="write-here">{`Around line ${here.line}`}</p>}
              {untouched && !step.start[file]?.trim() && <p className="write-here">{'Empty file. Start here.'}</p>}
            </div>
            <div className={`actions ${won ? 'won' : ''}`}>
              {main}
              {won ? <p role="status"><strong>{index === steps.length - 1 ? 'You built Campus Coin on your own.' : lastOfPart ? `Part ${step.part + 1} is done!` : 'That works.'}</strong> {disk}</p>
                : <button className="quiet" onClick={() => { if (confirm('Put the files back to how this step began?')) { change({...step.start}); setRev(rev + 1); } }}>{'Reset'}</button>}
              <kbd>Ctrl + Enter</kbd>
            </div>
          </section>
          <Splitter name="coder" dir="y" initial={54} min={25} max={80} />
          <Result lab={lab} files={files} tab={tab} setTab={setTab} onGo={goTo} onLine={onLine} people={step.people && !step.solo ? PEOPLE : undefined} demo={demo} failed={state === 'failed' ? why : null} />
        </div>
      </div>
    </div>
  );
}
