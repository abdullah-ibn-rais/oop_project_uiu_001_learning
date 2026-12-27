import React, {useEffect, useMemo, useState} from 'react';
import type {Files} from './course.ts';
import type {Event, Visit} from './engine.ts';
import {Code, useT} from './Text.tsx';

export interface Hop {method: string; path: string; visit: Visit}
type Place = 'browser' | 'flask' | 'python' | 'sqlite' | 'jinja';

const place = (e: Event): Place =>
  e.k === 'line' || e.k === 'crash' ? 'python' : e.k === 'sql' ? 'sqlite' : e.k === 'template' ? 'jinja' : e.k === 'response' ? 'browser' : 'flask';

/* What is travelling at this moment, in a few characters. */
const carry = (e: Event): string => {
  switch (e.k) {
    case 'request': return `${e.method} ${e.path}`;
    case 'match': return `${e.fn}()`;
    case 'nomatch': case 'response': return String(e.k === 'response' ? e.status : e.why);
    case 'line': return `${e.fn}() :${e.line}`;
    case 'sql': return e.sql.split(' ')[0];
    case 'template': return e.name;
    case 'crash': return e.type;
  }
};

function Pairs({data, hot = []}: {data: Record<string, string>; hot?: string[]}) {
  const keys = Object.keys(data);
  if (!keys.length) return null;
  return (
    <dl className="pairs">
      {keys.map((k) => <div key={k} className={hot.includes(k) ? 'hot' : ''}><dt>{k}</dt><dd>{data[k]}</dd></div>)}
    </dl>
  );
}

function Detail({e, files}: {e: Event; files: Files}) {
  const t = useT();
  switch (e.k) {
    case 'request': return (
      <>
        <p>{e.method === 'POST'
          ? t(`The browser sends a POST to ${e.path} and carries this data inside:`, `browser ${e.path} address-এ একটা POST পাঠাল, ভেতরে এই data নিয়ে:`)
          : t(`The browser asks for ${e.path}.`, `browser ${e.path} চাইল।`)}
          {e.htmx && t(' HTMX sent this in the background.', ' HTMX এটা পেছন থেকে পাঠিয়েছে, page reload হয়নি।')}</p>
        <Pairs data={e.form} />
        {e.session && Object.keys(e.session).length > 0 && <><p>{t('It also shows its cookie. Flask opens it and reads:', 'সাথে তার cookie-ও দেখাল। Flask সেটা খুলে পড়ল:')}</p><Pairs data={e.session} /></>}
      </>);
    case 'match': return (
      <>
        <p>{t('Flask looks through your routes and finds a match.', 'Flask তোমার route-গুলো একে একে দেখে মিল খুঁজে পেল।')}</p>
        <Pairs data={{route: e.rule, function: `${e.fn}()  ·  ${e.file}:${e.line}`, ...e.args}} />
      </>);
    case 'nomatch': return <p>{e.why === 404
      ? t('No route has this address. Flask answers 404 and none of your code runs.', 'এই address-এর কোনো route নেই। Flask 404 দিয়ে দিল, তোমার কোনো code চললই না।')
      : t(`The address exists, but it only accepts ${e.methods?.join(', ')}. Flask answers 405.`, `address-টা আছে, কিন্তু এটা শুধু ${e.methods?.join(', ')} নেয়। তাই Flask 405 দিল।`)}</p>;
    case 'line': {
      const all = (files[e.file] ?? '').split('\n');
      const from = Math.max(0, e.line - 4);
      const part = all.slice(from, e.line + 3).join('\n');
      return (
        <>
          <p>{t(`About to run line ${e.line} of ${e.file}, inside ${e.fn}().`, `এখন চলবে ${e.file}-এর ${e.line} নম্বর line, ${e.fn}()-এর ভেতরে।`)}</p>
          <Code code={part} lang="python" lines={(i) => (from + i + 1 === e.line ? 'now' : undefined)} />
          {Object.keys(e.vars).length > 0 && <><p>{t('What the variables hold right now:', 'এই মুহূর্তে variable-গুলোর ভেতরে যা আছে:')}</p><Pairs data={e.vars} hot={e.changed} /></>}
        </>);
    }
    case 'sql': return (
      <>
        <p>{/^BEGIN/.test(e.sql) ? t('A transaction begins. From here it is all or nothing.', 'Transaction শুরু। এখান থেকে হয় সব হবে, নয় কিছুই না।')
          : /^COMMIT/.test(e.sql) ? t('Everything went well. The changes are saved for good.', 'সব ঠিকঠাক। বদলগুলো পাকাপাকি জমা হলো।')
          : /^ROLLBACK/.test(e.sql) ? t('Something failed. All changes since BEGIN are undone.', 'কিছু একটা ভেঙেছে। BEGIN-এর পরের সব বদল ফেরত গেল।')
          : t('Your code asks SQLite. The ? marks are already filled in:', 'তোমার code SQLite-কে বলল। ?-এর জায়গায় value-গুলো বসে গেছে:')}</p>
        <Code code={e.sql.replace(/ (FROM|WHERE|SET|VALUES|JOIN|GROUP BY|ORDER BY)\b/g, '\n$1')} lang="sql" />
      </>);
    case 'template': return (
      <>
        <p>{t(`Jinja opens templates/${e.name} and fills it with:`, `Jinja templates/${e.name} খুলল, আর এগুলো দিয়ে ভরল:`)}</p>
        {Object.keys(e.data).length ? <Pairs data={e.data} /> : <p>{t('nothing. This page needs no data.', 'কিছু না। এই page-এর কোনো data লাগে না।')}</p>}
      </>);
    case 'crash': return <p className="bad">{t('Python stopped here', 'Python এখানে থেমে গেছে')}: {e.type}: {e.message} {e.file && `(${e.file}:${e.line})`}</p>;
    case 'response': return (
      <>
        <p>{e.location
          ? t(`Answer ${e.status}: "go to ${e.location}". The browser follows at once, and that is the next request.`, `উত্তর ${e.status}: "${e.location}-এ যাও"। browser সাথে সাথে চলে যায়, আর সেটাই পরের request।`)
          : t(`Answer ${e.status}, ${e.size} characters of HTML. The browser draws it.`, `উত্তর ${e.status}, ${e.size} অক্ষরের HTML। browser সেটা এঁকে দেখায়।`)}</p>
        {e.cookie && <><p>{t('It carries a new cookie. From now on the browser shows it every time:', 'সাথে নতুন cookie-ও এলো। এখন থেকে browser প্রতিবার এটা দেখাবে:')}</p><Pairs data={e.session ?? {}} /></>}
      </>);
  }
}

export function Journey({hops, files, onLine}: {hops: Hop[]; files: Files; onLine(at: {file: string; line: number} | null): void}) {
  const t = useT();
  const [every, setEvery] = useState(false);
  const [hopAt, setHop] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const hop = hops[Math.min(hopAt, hops.length - 1)];
  const events = useMemo(() => (hop?.visit.events ?? []).filter((e) => every || e.k !== 'line'), [hop, every]);
  const e = events[Math.min(at, events.length - 1)];

  useEffect(() => { setHop(0); setAt(0); setPlaying(false); }, [hops]);
  useEffect(() => {
    onLine(e?.k === 'line' ? {file: e.file, line: e.line} : e?.k === 'match' ? {file: e.file, line: e.line} : null);
  }, [e]);
  useEffect(() => () => onLine(null), []);
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (at < events.length - 1) setAt(at + 1);
      else if (hopAt < hops.length - 1) { setHop(hopAt + 1); setAt(0); }
      else setPlaying(false);
    }, every ? 700 : 1500);
    return () => clearTimeout(id);
  }, [playing, at, hopAt, events.length, hops.length, every]);

  if (!hop || !e) return <p className="empty">{t('Open a page or press a button in the Browser tab. Then come back here to replay it.', 'Browser tab-এ একটা page খোলো বা কোনো button চাপো। তারপর এখানে এসে step-এ step-এ দেখো।')}</p>;

  const here = place(e);
  const names: [Place, string, string][] = [
    ['browser', 'Browser', 'asks and shows'],
    ['flask', 'Flask', 'finds the route'],
    ['python', 'Your code', 'app.py …'],
    ['sqlite', 'SQLite', 'campus.db'],
    ['jinja', 'Jinja', 'templates/'],
  ];
  const visited = new Set(events.slice(0, at + 1).map(place).concat('browser'));
  const last = at === events.length - 1 && hopAt === hops.length - 1;
  const first = at === 0 && hopAt === 0;
  const step = (d: number) => {
    setPlaying(false);
    if (at + d < 0) { setHop(hopAt - 1); setAt(hops[hopAt - 1].visit.events.filter((x) => every || x.k !== 'line').length - 1); } else if (at + d >= events.length) { setHop(hopAt + 1); setAt(0); } else setAt(at + d);
  };

  return (
    <div className="journey">
      {hops.length > 1 && (
        <div className="hops" role="group" aria-label={'Requests'}>
          {hops.map((h, i) => (
            <button key={i} className={i === hopAt ? 'on' : ''} onClick={() => { setHop(i); setAt(0); setPlaying(false); }}>
              {h.method} {h.path} <span className={h.visit.status >= 400 ? 'bad' : ''}>{h.visit.status}</span>
            </button>))}
        </div>)}
      <div className="track" aria-hidden="true"><span style={{left: `${names.findIndex((n) => n[0] === here) * 20 + 10}%`}} className={e.k === 'crash' || e.k === 'nomatch' ? 'fail' : ''}>{carry(e)}</span></div>
      <ol className="stage">
        {names.map(([id, name, sub]) => (
          <li key={id} className={`${here === id ? 'on' : ''} ${visited.has(id) ? 'seen' : ''} ${here === id && (e.k === 'crash' || e.k === 'nomatch') ? 'fail' : ''}`} aria-current={here === id ? 'step' : undefined}>
            <strong>{name}</strong><span>{sub}</span>
          </li>))}
      </ol>
      <div className="controls">
        <button onClick={() => step(-1)} disabled={first}>{'Back'}</button>
        <button className="go" onClick={() => step(1)} disabled={last}>{'Next'}</button>
        <button onClick={() => { if (last) { setHop(0); setAt(0); } setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
        <span className="count">{at + 1} / {events.length}</span>
        <label><input type="checkbox" checked={every} onChange={(ev) => { setEvery(ev.target.checked); setAt(0); setPlaying(false); }} /> {'every line of code'}</label>
      </div>
      <div className="detail" aria-live="polite"><Detail e={e} files={files} /></div>
    </div>
  );
}
