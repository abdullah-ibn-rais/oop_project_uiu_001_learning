import React, {useEffect, useState} from 'react';
import type {Lang} from './course.ts';
import {Course} from './Course.tsx';
import {engine} from './engine.ts';
import {Playground} from './Playground.tsx';
import {LangContext, useT} from './Text.tsx';

const pref = (k: string, v?: string): string | null => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };

export function App() {
  const [lang, setLang] = useState<Lang>(pref('lang-pref') === 'bn' ? 'bn' : 'en');
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dataset.lang = lang; pref('lang-pref', lang); }, [lang]);
  return <LangContext.Provider value={lang}><Shell lang={lang} setLang={setLang} /></LangContext.Provider>;
}

function Shell({lang, setLang}: {lang: Lang; setLang(l: Lang): void}) {
  const t = useT();
  const [dark, setDark] = useState(!['dracula-light', 'latte'].includes(pref('theme-pref') ?? ''));
  const [view, setView] = useState<'learn' | 'play'>(location.hash === '#playground' ? 'play' : 'learn');
  const [sidebar, setSidebar] = useState(pref('course-sidebar') !== 'closed' && innerWidth > 1180);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [why, setWhy] = useState('');
  const [count, setCount] = useState([0, 0]);
  useEffect(() => { const v = dark ? 'dracula' : 'dracula-light'; document.documentElement.dataset.theme = v; pref('theme-pref', v); }, [dark]);
  useEffect(() => { engine.onState = (s, w) => { setState(s); setWhy(w ?? ''); }; engine.start(); }, []);
  const show = (v: 'learn' | 'play') => { history.replaceState(null, '', v === 'play' ? '#playground' : location.pathname); setView(v); };
  return (
    <div className="app">
      <header className="top">
        {view === 'learn' && <button aria-expanded={sidebar} onClick={() => { pref('course-sidebar', sidebar ? 'closed' : 'open'); setSidebar(!sidebar); }}>{'Sections'}</button>}
        <span className="brand">Zero to Flask</span>
        <nav className="views" aria-label={'Pages'}>
          <button aria-current={view === 'learn' ? 'page' : undefined} onClick={() => show('learn')}>{'Learn'}</button>
          <button aria-current={view === 'play' ? 'page' : undefined} onClick={() => show('play')}>Playground</button>
        </nav>
        {view === 'learn' && <div className="progress"><span>{count[0]}/{count[1]}</span><div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={count[1]} aria-valuenow={count[0]} aria-label={'Steps done'}><span style={{width: `${count[1] ? (count[0] / count[1]) * 100 : 0}%`}} /></div></div>}
        <div className="prefs">
          <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} lang={lang === 'bn' ? 'en' : 'bn'}>{lang === 'bn' ? 'English' : 'বাংলা'}</button>
          <button onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'}</button>
        </div>
      </header>
      {view === 'learn'
        ? <Course lang={lang} dark={dark} state={state} why={why} sidebar={sidebar} onCount={(a, b) => setCount([a, b])} />
        : <Playground dark={dark} state={state} why={why} />}
    </div>
  );
}
