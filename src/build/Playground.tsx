import React, {useCallback, useEffect, useRef, useState} from 'react';
import {CodeMirrorLabEditor, type LineMark} from '../codemirror/CodeMirrorLabEditor.tsx';
import type {Files} from './course.ts';
import {engine} from './engine.ts';
import {Result, Splitter, useLab, type Tab, type Visited} from './lab.tsx';
import {loadSaved, steps} from './store.ts';
import {useT} from './Text.tsx';

const NAME = /^([a-z_][a-z0-9_]*\.py|templates\/([a-z0-9_-]+\/)?[a-z0-9_-]+\.html|static\/[a-z0-9_-]+\.(css|js))$/;
const BLANK: Files = {
  'app.py': 'from flask import Flask, render_template\n\napp = Flask(__name__)\n\n\n@app.route("/")\ndef home():\n    return render_template("home.html")\n',
  'templates/home.html': '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My app</title>\n  <link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">\n</head>\n<body>\n  <h1>It works</h1>\n</body>\n</html>\n',
  'static/style.css': 'body { font: 16px/1.6 system-ui, sans-serif; margin: 40px; }\n',
};

export function Playground({dark, state, why}: {dark: boolean; state: 'loading' | 'ready' | 'failed'; why: string}) {
  const t = useT();
  const [files, setFiles] = useState<Files | null>(null);
  const [file, setFile] = useState('app.py');
  const [tab, setTab] = useState<Tab>('browser');
  const [mark, setMark] = useState<(LineMark & {file: string}) | null>(null);
  const [status, setStatus] = useState<'saved' | 'saving' | 'failed'>('saved');
  const [rev, setRev] = useState(0);
  const [begin, setBegin] = useState<{files: Files; dbs: Record<string, string>} | null>(null);
  const removed = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef<Files>({});
  latest.current = files ?? {};

  const push = useCallback((withDb: boolean) => {
    setStatus('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const dbs = withDb ? (await engine.dump()).dbs : undefined;
        const r = await fetch('/api/playground', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({files: latest.current, removed: [...removed.current], dbs})});
        if (!r.ok) throw new Error();
        setStatus('saved');
      } catch { setStatus('failed'); }
    }, 700);
  }, []);
  const lab = useLab(files ?? {}, false, (v: Visited) => { if (v.method !== 'GET') push(true); });

  const start = (f: Files, dbs: Record<string, string>) => { latest.current = f; setFiles(f); setFile('app.py' in f ? 'app.py' : Object.keys(f)[0]); setRev((r) => r + 1); setBegin({files: f, dbs}); };
  useEffect(() => {
    fetch('/api/playground').then((r) => r.json()).then((d: {files?: Files; dbs?: Record<string, string>}) => { if (d.files && Object.keys(d.files).length) start(d.files, d.dbs ?? {}); }, () => setStatus('failed'));
  }, []);
  useEffect(() => { if (begin) void lab.boot({fresh: true, dbs: begin.dbs, open: '/'}); }, [begin]);

  const create = async (kind: 'blank' | 'coin') => {
    let f = BLANK;
    if (kind === 'coin') {
      const saved = await loadSaved();
      const last = [...steps].reverse().find((s) => !s.solo && !s.crash && saved.done[s.id]);
      f = last ? {...last.answer, ...saved.work[last.id]} : BLANK;
    }
    start(f, {});
    push(false);
  };
  const change = (next: Files) => { latest.current = next; setFiles(next); push(false); };
  const goTo = (f: string, line: number) => { if (files && f in files) { setFile(f); setMark({file: f, line, kind: 'error'}); } };
  const onLine = useCallback((at: {file: string; line: number} | null) => {
    if (!at) { setMark((m) => (m?.kind === 'trace' ? null : m)); return; }
    setFile(at.file); setMark({...at, kind: 'trace'});
  }, []);
  const ask = (now = '') => {
    const name = prompt('File name: shop.py, templates/shop.html, static/style.css', now)?.trim() ?? '';
    if (!name || name === now) return null;
    if (!NAME.test(name)) { alert('Small letters only. Python files at the top, pages in templates/, CSS and JS in static/.'); return null; }
    if (files && name in files) { alert('That file already exists.'); return null; }
    removed.current.delete(name);
    return name;
  };

  if (!files) return (
    <div className="view play-start"><div className="card">
      <h1>{'Your own Flask app'}</h1>
      <p>{t('Real Flask with a real SQLite database. Build whatever you like. Everything is saved in the playground folder next to this tutorial, and nothing here touches your course project.', 'আসল Flask, সাথে আসল SQLite database। যা খুশি বানাও। সব জমা থাকে এই tutorial-এর পাশে playground folder-এ, আর course-এর project-এ এর কোনো ছোঁয়া লাগে না।')}</p>
      <div className="w-row"><button className="main" onClick={() => void create('blank')}>{'Start with a small empty app'}</button><button onClick={() => void create('coin')}>{'Start with a copy of my Campus Coin'}</button></div>
    </div></div>);

  const run = () => { setMark(null); void lab.boot({fresh: false}).then(() => push(true)); };
  const names = Object.keys(files).sort((a, b) => Number(a.includes('/')) - Number(b.includes('/')) || a.localeCompare(b));
  const groups: [string, string[]][] = [['', names.filter((n) => !n.includes('/'))], ['templates', names.filter((n) => n.startsWith('templates/'))], ['static', names.filter((n) => n.startsWith('static/'))]];
  return (
    <div className="view play">
      <nav className="sidebar explorer" aria-label={'Files'}>
        <div className="w-row"><button onClick={() => { const n = ask(); if (n) { change({...files, [n]: ''}); setFile(n); } }}>{'New file'}</button></div>
        {groups.map(([folder, list]) => list.length > 0 && (
          <div key={folder}>{folder && <h3>{folder}/</h3>}<ol>{list.map((n) => (
            <li key={n} className={folder ? 'deep' : ''}><button aria-current={n === file ? 'true' : undefined} onClick={() => { setFile(n); setMark(null); }}>{n.replace(/^(templates|static)\//, '')}</button></li>))}</ol></div>))}
        <p className="status" role="status">{status === 'saved' ? 'Saved in playground/' : status === 'saving' ? 'Saving…' : 'Not saved: the tutorial server does not answer.'}</p>
      </nav>
      <div className="split">
        <section className="coder" aria-label={'Your code'}>
          <div className="files"><span className="fname">{file}</span>
            <button onClick={() => { const n = ask(file); if (n) { const {[file]: text, ...rest} = files; removed.current.add(file); change({...rest, [n]: text}); setFile(n); } }}>{'Rename'}</button>
            <button disabled={names.length < 2} onClick={() => { if (!confirm(`Delete ${file}? This cannot be undone.`)) return; const {[file]: _gone, ...rest} = files; removed.current.add(file); change(rest); setFile(Object.keys(rest)[0]); }}>{'Delete'}</button></div>
          <div className="editor"><CodeMirrorLabEditor stepId={`play:${file}`} value={files[file] ?? ''} syncRevision={rev} language={file.endsWith('.py') ? 'python' : 'html'} themeMode={dark ? 'dark' : 'light'} onChange={(text) => { if (text !== files[file]) { setMark((m) => (m?.kind === 'trace' ? m : null)); change({...files, [file]: text}); } }} onRun={run} mark={mark?.file === file ? mark : null} height="100%" label={file} /></div>
          <div className="actions"><button className="main" onClick={run} disabled={state !== 'ready' || lab.busy}>{state === 'loading' ? 'Starting Python…' : 'Run'}</button>
            <button className="quiet" onClick={() => { if (confirm('Empty the database? All rows in it are lost. Your code stays.')) void lab.boot({fresh: true, open: '/'}).then(() => push(true)); }}>{'Empty database'}</button><kbd>Ctrl + Enter</kbd></div>
        </section>
        <Splitter name="playcoder" dir="x" initial={52} min={25} max={75} />
        <Result lab={lab} files={files} tab={tab} setTab={setTab} onGo={goTo} onLine={onLine} failed={state === 'failed' ? why : null} />
      </div>
    </div>
  );
}
