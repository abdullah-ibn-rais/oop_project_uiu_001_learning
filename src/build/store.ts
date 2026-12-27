/* What the learner has done: kept in this browser and in build-progress.json next to the site. */
import {parseCourse, type Files, type Part, type Step} from './course.ts';

const sources = import.meta.glob<string>('/course/*.md', {query: '?raw', import: 'default', eager: true});
export const parts: Part[] = parseCourse(Object.keys(sources).sort().map((k) => sources[k]));
export const steps: Step[] = parts.flatMap((p) => p.steps);
export const stepIndex = new Map(steps.map((s, i) => [s.id, i]));

export interface Saved {
  at: string;
  done: Record<string, boolean>;
  work: Record<string, Files>; // step id → only the files that differ from the model answer
}

const KEY = 'campus-build';
export const empty = (): Saved => ({at: steps[0].id, done: {}, work: {}});

function clean(raw: unknown): Saved | null {
  const r = raw as Saved | null;
  if (!r || typeof r !== 'object' || typeof r.done !== 'object' || typeof r.work !== 'object' || !r.done || !r.work) return null;
  const known = (id: string) => stepIndex.has(id);
  return {
    at: known(r.at) ? r.at : steps[0].id,
    done: Object.fromEntries(Object.keys(r.done).filter((id) => known(id) && r.done[id]).map((id) => [id, true])),
    work: Object.fromEntries(Object.entries(r.work).filter(([id, f]) => known(id) && f && typeof f === 'object')),
  };
}

export async function loadSaved(): Promise<Saved> {
  let local: Saved | null = null;
  try { local = clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { /* private mode */ }
  let remote: Saved | null = null;
  try {
    const res = await fetch('/api/build');
    if (res.ok) remote = clean((await res.json()).saved);
  } catch { /* the page also works without the server */ }
  const count = (s: Saved | null) => (s ? Object.keys(s.done).length * 1000 + Object.keys(s.work).length : -1);
  return (count(remote) >= count(local) ? remote : local) ?? empty();
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function save(saved: Saved, project?: {files: Files; solo: boolean}): Promise<{ok: boolean; kept?: string[]}> {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* full or blocked */ }
  clearTimeout(timer);
  const send = () => fetch('/api/build', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({saved, project})})
    .then(async (r) => (r.ok ? await r.json() : {ok: false}), () => ({ok: false}));
  if (project) return send();
  timer = setTimeout(send, 900);
  return Promise.resolve({ok: true});
}

export function pack(step: Step, files: Files, done: boolean): Files {
  const base = done ? step.answer : step.start;
  const out: Files = {};
  for (const [name, text] of Object.entries(files)) if (text !== base[name]) out[name] = text;
  return out;
}

/* The learner's project as it should look when they open a step. */
export function filesFor(step: Step, saved: Saved): Files {
  const own = saved.work[step.id];
  if (own) return {...(saved.done[step.id] ? step.answer : step.start), ...own};
  if (saved.done[step.id]) return {...step.answer};
  const i = stepIndex.get(step.id)!;
  const before = steps[i - 1];
  if (!before || !saved.done[before.id] || before.solo !== step.solo) return {...step.start};
  const files: Files = {...before.answer, ...saved.work[before.id]};
  for (const name of Object.keys(files)) if (name in before.answer && !(name in step.start)) delete files[name];
  for (const [name, text] of Object.entries(step.start)) if (!(name in files) || text !== before.answer[name]) files[name] = name in step.append && name in files ? files[name] + step.append[name] : text;
  return files;
}
