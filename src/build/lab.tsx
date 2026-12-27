/* The right half of the page: running the app, the mini browser, the replay, the tables. Shared by the course and the Playground. */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import type {Files} from './course.ts';
import {engine, TimeoutError, type Loaded, type PyError, type Table} from './engine.ts';
import {friendly} from './errors.ts';
import {Journey, type Hop} from './Journey.tsx';
import {buildPage, Frame, loadHtmx, type FrameRequest} from './Preview.tsx';
import {Code, useT} from './Text.tsx';

export interface Visited {method: string; path: string; status: number; crashed: boolean; form: Record<string, string>}
export interface BootOptions {fresh: boolean; people?: boolean; orders?: boolean; dbs?: Record<string, string>; open?: string | null; signIn?: string | null}
export const ROLE: Record<string, string> = {admin: 'admin', karim: 'vendor', mitu: 'vendor'};
export const loginForm = (who: string) => ({name: who, password: who === 'admin' ? 'admin123' : '1234', role: ROLE[who] ?? 'student'});

export const toError = (err: unknown): PyError =>
  ({type: err instanceof TimeoutError ? 'Timeout' : 'Error', message: err instanceof TimeoutError ? 'more than 20 seconds' : String((err as Error).message), file: null, line: null, code: '', trace: ''});

/* `files` is always the newest version of the project. A click in the browser runs that version. */
export function useLab(files: Files, wipeOnSchema: boolean, onVisit: (v: Visited) => void) {
  const now = useRef(files);
  now.current = files;
  const seen = useRef(onVisit);
  seen.current = onVisit;
  const ran = useRef<Files | null>(null);
  const opts = useRef<BootOptions>({fresh: true});
  const token = useRef(0);
  const at = useRef('/');
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [hops, setHops] = useState<Hop[]>([]);
  const [html, setHtml] = useState('');
  const [bar, setBar] = useState('/');
  const [past, setPast] = useState<string[]>([]);
  const [tables, setTables] = useState<{now: Table[]; before: Table[]}>({now: [], before: []});
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [wiped, setWiped] = useState(false);

  const travel = useCallback(async (method: string, path: string, form: Record<string, string> | undefined, tk: number, quiet: boolean, headers: Record<string, string> = {}) => {
    const trail: Hop[] = [];
    let m = method, p = path, f = form;
    const head = {Referer: `http://localhost${at.current}`, ...headers};
    if (m === 'GET' && f && Object.keys(f).length) { p = `${p.split('?')[0]}?${new URLSearchParams(f)}`; f = undefined; }
    for (let i = 0; i < 8; i++) {
      const v = await engine.visit(m, p, f, head);
      if (tk !== token.current) return null;
      trail.push({method: m, path: p, visit: v});
      if (!quiet) seen.current({method: m, path: p, status: v.status, crashed: !!v.error, form: f ?? {}});
      const to = v.headers.Location;
      if (![301, 302, 303, 307, 308].includes(v.status) || !to) break;
      p = to.replace(/^https?:\/\/localhost/, ''); m = 'GET'; f = undefined;
    }
    const end = trail[trail.length - 1];
    setHops(trail);
    setTables((x) => ({now: end.visit.tables, before: x.now}));
    setOut((o) => (o + trail.map((h) => h.visit.out).join('')).slice(-6000));
    return end;
  }, []);

  const show = useCallback(async (method: string, path: string, form: Record<string, string> | undefined, tk: number, back: boolean, quiet: boolean) => {
    const end = await travel(method, path, form, tk, quiet);
    if (!end) return;
    if (!back && end.path !== at.current) { const from = at.current; setPast((x) => [...x.slice(-20), from]); }
    at.current = end.path;
    setBar(end.path);
    setHtml(buildPage(end.visit.body, now.current, await loadHtmx()));
  }, [travel]);

  const load = async (o: BootOptions, tk: number): Promise<Loaded | null> => {
    const next = now.current;
    const schema = !o.fresh && wipeOnSchema && !!ran.current && ran.current['db.py'] !== next['db.py'];
    const l = await engine.load(next, {fresh: o.fresh || schema, people: !!o.people, orders: !!o.orders, dbs: o.dbs});
    if (tk !== token.current) return null;
    ran.current = next;
    setWiped(schema);
    setLoaded(l); setOut(l.out); setTables({now: l.tables, before: []});
    if (l.ok && l.app && (o.fresh || schema)) {
      at.current = '/'; setPast([]);
      if (o.signIn) await travel('POST', '/login', loginForm(o.signIn), tk, true);
    }
    return l;
  };

  const guard = async (work: (tk: number) => Promise<void>) => {
    const tk = ++token.current;
    setBusy(true);
    try { await work(tk); } catch (err) { if (tk === token.current) { ran.current = null; setLoaded({ok: false, out: '', tables: [], error: toError(err)}); } }
    if (tk === token.current) setBusy(false);
  };

  const boot = (o: BootOptions) => guard(async (tk) => {
    if (o.fresh) opts.current = o;
    if (o.fresh) { setHops([]); setHtml(''); }
    const l = await load({...opts.current, ...o, dbs: o.dbs}, tk);
    if (l?.ok && l.app) await show('GET', o.open ?? (o.fresh ? '/' : at.current), undefined, tk, true, true);
    else if (l) setHops([]);
  });

  const go = (method: string, path: string, form?: Record<string, string>, back = false) => guard(async (tk) => {
    if (ran.current !== now.current) {
      const l = await load({...opts.current, fresh: false, dbs: undefined}, tk);
      if (!l?.ok || !l.app) return;
    }
    await show(method, path.startsWith('/') ? path : `/${path}`, form, tk, back, false);
  });

  const fromFrame = async (r: FrameRequest, reply: (status: number, body: string, type: string) => void) => {
    if (r.kind === 'go') { void go(r.method, r.path || at.current.split('?')[0], r.form); return; }
    const end = await travel(r.method, r.path ?? '/', r.form, token.current, false, r.headers).catch(() => null);
    if (end) reply(end.visit.status, end.visit.body, end.visit.headers['Content-Type'] ?? 'text/html');
  };

  return {loaded, hops, html, bar, setBar, past, setPast, tables, setTables, out, busy, setBusy, wiped, boot, go, fromFrame};
}
export type Lab = ReturnType<typeof useLab>;

export function ErrorCard({e, onGo}: {e: PyError; onGo(file: string, line: number): void}) {
  const t = useT();
  const [en, bn] = friendly(e);
  return (
    <div className="error-card" role="alert">
      <p><strong>{t(en, bn)}</strong></p>
      <p className="mono">{e.type}: {e.message}</p>
      {e.file && e.line && <button onClick={() => onGo(e.file!, e.line!)}>{`Go to ${e.file}, line ${e.line}`}</button>}
      {e.trace && <details><summary>{'Full message from Python'}</summary><pre className="code" tabIndex={0}>{e.trace}</pre></details>}
    </div>
  );
}

function Database({tables, before}: {tables: Table[]; before: Table[]}) {
  const t = useT();
  if (!tables.length) return <p className="empty">{t('No tables yet. They appear here as soon as your code creates one.', 'এখনো কোনো table নেই। তোমার code একটা বানালেই এখানে দেখা যাবে।')}</p>;
  const old = new Set(before.flatMap((b) => b.rows.map((r) => b.name + JSON.stringify(r))));
  return (
    <div className="db">
      {tables.map((tb) => (
        <section key={tb.name}><h3>{tb.name} <span>{tb.rows.length}</span></h3>
          <div className="scroll" tabIndex={0}><table>
            <thead><tr>{tb.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{tb.rows.map((r, i) => (
              <tr key={i} className={before.length && !old.has(tb.name + JSON.stringify(r)) ? 'fresh' : ''}>
                {r.map((v, j) => <td key={j} title={String(v ?? '')}>{v === null ? <i>NULL</i> : String(v).length > 26 ? String(v).slice(0, 23) + '…' : String(v)}</td>)}</tr>))}
              {!tb.rows.length && <tr><td colSpan={tb.cols.length}><i>{'empty'}</i></td></tr>}
            </tbody></table></div>
        </section>))}
    </div>
  );
}

export type Tab = 'browser' | 'journey' | 'database' | 'output';
export interface Demo {lines: string; out: string; error?: PyError}

export function Result({lab, files, tab, setTab, onGo, onLine, people, demo, failed}: {
  lab: Lab; files: Files; tab: Tab; setTab(t: Tab): void; onGo(file: string, line: number): void;
  onLine(at: {file: string; line: number} | null): void; people?: string[]; demo?: Demo | null; failed: string | null;
}) {
  const t = useT();
  const {loaded, hops, html, bar, past, busy} = lab;
  const crash = loaded && !loaded.ok ? loaded.error : hops[hops.length - 1]?.visit.error;
  const names: [Tab, string][] = [['browser', 'Browser'], ['journey', 'What happened'], ['database', 'Database'], ['output', 'Output']];
  if (failed !== null) return (
    <section className="result"><div className="error-card" role="alert"><p><strong>{'Python could not start in this browser.'}</strong></p><p>{t('Run "npm install", then "npm run dev", and open http://localhost:3000.', '"npm install", তারপর "npm run dev" চালাও, আর http://localhost:3000 খোলো।')}</p><p className="mono">{failed}</p></div></section>);
  return (
    <section className="result" aria-label={'Result'}>
      <div className="tabs" role="tablist" aria-label={'Result'}>
        {names.map(([id, text]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{text}</button>)}
      </div>
      {tab === 'browser' && (
        <div className="browser">
          <form className="bar" onSubmit={(e) => { e.preventDefault(); void lab.go('GET', bar); }}>
            <button type="button" disabled={!past.length || busy} aria-label={'Back'} onClick={() => { const p = past[past.length - 1]; lab.setPast(past.slice(0, -1)); void lab.go('GET', p, undefined, true); }}>←</button>
            <label><span aria-hidden="true">127.0.0.1:5000</span><input value={bar} onChange={(e) => lab.setBar(e.target.value)} aria-label={'Address'} spellCheck={false} /></label>
            <button disabled={busy || !loaded}>{'Open'}</button>
            {people && loaded?.app && (
              <select aria-label={'Log in as'} value="" onChange={(e) => { if (e.target.value) void lab.go('POST', '/login', loginForm(e.target.value)); }}>
                <option value="">{'Log in as…'}</option>{people.map((p) => <option key={p} value={p}>{p} ({p === 'tania' ? 'student, pending' : ROLE[p] ?? 'student'})</option>)}
              </select>)}
          </form>
          {lab.wiped && <p className="note">{t('db.py changed, so the lab started with a fresh campus.db.', 'db.py বদলেছে, তাই lab নতুন campus.db দিয়ে শুরু করেছে।')}</p>}
          {crash ? <ErrorCard e={crash} onGo={onGo} />
            : loaded?.ok && !loaded.app ? <p className="empty">{t('There is no server yet. As soon as app.py creates "app", this browser wakes up.', 'এখনো কোনো server নেই। app.py-তে "app" তৈরি হলেই এই browser জেগে উঠবে।')}</p>
            : !loaded || !html ? <p className="empty">{t('Starting real Python and Flask. The first time takes a few seconds.', 'আসল Python আর Flask চালু হচ্ছে। প্রথমবার কয়েক সেকেন্ড লাগে।')}</p>
            : <Frame html={html} title={'Your website'} onRequest={lab.fromFrame} />}
        </div>)}
      {tab === 'journey' && <div className="scroller"><Journey hops={hops} files={files} onLine={onLine} /></div>}
      {tab === 'database' && <div className="scroller"><Database tables={lab.tables.now} before={lab.tables.before} /></div>}
      {tab === 'output' && (
        <div className="scroller">
          {loaded && !loaded.ok && <ErrorCard e={loaded.error!} onGo={onGo} />}
          {demo && <><p>{'Your code, in use:'}</p><Code code={demo.lines} lang="python" /><p>{'gives'}</p>
            {demo.out && <pre className="code out" tabIndex={0}>{demo.out}</pre>}{demo.error && <ErrorCard e={demo.error} onGo={onGo} />}</>}
          {lab.out && <><p>{'Printed by your app:'}</p><pre className="code out" tabIndex={0}>{lab.out}</pre></>}
          {!demo && !lab.out && loaded?.ok !== false && <p className="empty">{t('What your code gives back, or prints, appears here after you check it.', 'Check করার পরে তোমার code যা ফেরত দেয় বা print করে, এখানে দেখা যাবে।')}</p>}
        </div>)}
    </section>
  );
}

/* A bar you can drag, or move with the arrow keys. */
export function Splitter({name, dir, initial, min, max}: {name: string; dir: 'x' | 'y'; initial: number; min: number; max: number}) {
  const t = useT();
  const key = `split-${name}`;
  const read = () => { try { return Number(localStorage.getItem(key)) || initial; } catch { return initial; } };
  const [value, setValue] = useState(read);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.parentElement?.style.setProperty(`--${name}`, `${value}%`); try { localStorage.setItem(key, String(value)); } catch { /* private mode */ } }, [value]);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const drag = (e: React.PointerEvent) => {
    const box = ref.current!.parentElement!.getBoundingClientRect();
    ref.current!.setPointerCapture(e.pointerId);
    document.body.classList.add('dragging');
    const move = (m: PointerEvent) => setValue(clamp(dir === 'x' ? ((m.clientX - box.left) / box.width) * 100 : ((m.clientY - box.top) / box.height) * 100));
    const stop = () => { document.body.classList.remove('dragging'); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop);
  };
  return <div ref={ref} className={`splitter ${dir}`} role="separator" tabIndex={0} aria-orientation={dir === 'x' ? 'vertical' : 'horizontal'} aria-valuenow={Math.round(value)} aria-valuemin={min} aria-valuemax={max} aria-label={'Resize'}
    onPointerDown={drag} onDoubleClick={() => setValue(initial)}
    onKeyDown={(e) => { const d = {ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3}[e.key]; if (d) { e.preventDefault(); setValue((v) => clamp(v + d)); } }} />;
}
