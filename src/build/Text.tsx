import React, {createContext, useContext} from 'react';
import {classHighlighter, highlightCode} from '@lezer/highlight';
import {pythonLanguage} from '@codemirror/lang-python';
import {htmlLanguage} from '@codemirror/lang-html';
import {SQLite} from '@codemirror/lang-sql';
import type {Lang, Two} from './course.ts';

export const LangContext = createContext<Lang>('en');
export const useT = () => {
  const lang = useContext(LangContext);
  return (en: string, bn: string) => (lang === 'bn' ? bn : en);
};
export const usePick = () => {
  const lang = useContext(LangContext);
  return (t: Two) => t[lang];
};

export function Code({code, lang, lines}: {code: string; lang?: 'python' | 'html' | 'sql'; lines?: (n: number) => string | undefined}) {
  const kind = lang ?? (/{%|{{|<\w/.test(code) && !/^\s*(def|return|render|@)/m.test(code) ? 'html' : /^\s*(SELECT|UPDATE|INSERT|CREATE)\b/.test(code) ? 'sql' : 'python');
  const parser = kind === 'html' ? htmlLanguage.parser : kind === 'sql' ? SQLite.language.parser : pythonLanguage.parser;
  const rows: React.ReactNode[][] = [[]];
  highlightCode(code, parser.parse(code), classHighlighter,
    (text, cls) => { rows[rows.length - 1].push(cls ? <span key={rows[rows.length - 1].length} className={cls}>{text}</span> : text); },
    () => { rows.push([]); });
  return (
    <pre className="code" tabIndex={0}><code>
      {rows.map((r, i) => <span key={i} className={`code-line ${lines?.(i) ?? ''}`}>{r.length ? r : ' '}</span>)}
    </code></pre>
  );
}

function inline(text: string): React.ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (part.startsWith('`') && part.length > 2) return <code key={i} className="ic">{part.slice(1, -1)}</code>;
    if (part.startsWith('**') && part.length > 4) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    return part;
  });
}

export const Inline = ({text}: {text: string}) => <>{inline(text)}</>;

const BULLET = /^\s*(?:-|[0-9]+\.|[০-৯]+\.)\s+/;

export function Rich({text}: {text: string}) {
  const out: React.ReactNode[] = [];
  text.split(/```\n?/).forEach((chunk, i) => {
    if (i % 2) { out.push(<Code key={i} code={chunk.replace(/\n$/, '')} />); return; }
    const lines = chunk.split('\n');
    let para: string[] = [];
    let items: string[] = [];
    let ordered = false;
    const flush = () => {
      if (para.length) out.push(<p key={`${i}-${out.length}`}><Inline text={para.join(' ')} /></p>);
      if (items.length) {
        const kids = items.map((it, k) => <li key={k}><Inline text={it} /></li>);
        out.push(ordered ? <ol key={`${i}-${out.length}`}>{kids}</ol> : <ul key={`${i}-${out.length}`}>{kids}</ul>);
      }
      para = []; items = [];
    };
    for (const line of lines) {
      if (!line.trim()) flush();
      else if (BULLET.test(line)) {
        if (para.length) flush();
        ordered = !/^\s*-/.test(line);
        items.push(line.replace(BULLET, ''));
      } else if (items.length) { flush(); para.push(line); } else para.push(line);
    }
    flush();
  });
  return <div className="rich">{out}</div>;
}
