/* Turns the course/*.md files into steps. Used by the page, the server and the tests. */

export type Lang = 'en' | 'bn';
export type Two = Record<Lang, string>;
export type Files = Record<string, string>;

export interface Check { say: Two; code: string }
/* Something the learner must do in the lab browser, not in the code. */
export interface Seen { say: Two; method: string; path: string; status: string; form: Record<string, string>; strict: string[] }
export interface Ask { q: Two; options: {text: Two; right: boolean}[]; why: Two }

export interface Step {
  id: string;
  part: number;
  index: number; // position inside the part
  title: Two;
  teach: Two;
  todo: Two;
  hint: Two;
  viz: string | null;
  file: string;
  open: string | null;
  as: string | null; // who the lab signs in for you
  people: boolean;
  orders: boolean;
  solo: boolean;
  tryIt: string; // lines for the Python box
  checks: Check[];
  seen: Seen[];
  no: string; // 1.2.3 or 1.2.3.1
  group: number; // which heading inside the part
  deep: boolean; // a closer look at the step above it
  read: boolean; // nothing to check, only to do or read
  crash: boolean; // this step breaks something on purpose
  ask: Ask | null;
  append: Files; // lines the course adds to a file without replacing it
  start: Files;
  answer: Files;
}

export interface Part { id: string; title: Two; summary: Two; groups: Two[]; steps: Step[] }

const two = (raw: string): Two => {
  const [en, bn] = raw.split('||');
  return {en: en.trim(), bn: (bn ?? en).trim()};
};

const trimBlock = (s: string) => s.replace(/^\n+/, '').replace(/\s+$/, '');

function applyEdits(id: string, before: string, body: string): string {
  let text = before;
  const blocks = body.split(/^<<<<\n/m).slice(1);
  if (!blocks.length) throw new Error(`${id}: edit without <<<< block`);
  for (const block of blocks) {
    const [oldPart, rest] = block.split(/^====\n/m);
    const next = rest.split(/^>>>>/m)[0].replace(/\n$/, '');
    const old = oldPart.replace(/\n$/, '');
    if (text.split(old).length !== 2) throw new Error(`${id}: text to edit found ${text.split(old).length - 1} times:\n${old}`);
    text = text.replace(old, () => next);
  }
  return text;
}

export function parseCourse(sources: string[]): Part[] {
  let files: Files = {};
  const all = new Map<string, Files>();
  return sources.map((source, p) => {
    const groups: Two[] = [];
    // "## Heading" lines start a new group of steps
    const marked = source.replace(/\r/g, '').replace(/^## (.+)\n+=== /gm, (_, h) => { groups.push(two(h)); return `=== @${groups.length - 1} `; });
    const [head, ...chunks] = marked.split(/^=== /m);
    let group = 0, sub = 0, subsub = 0;
    const titleLine = head.match(/^# (.+)$/m)?.[1] ?? '';
    const summary = head.match(/^> (.+)$/m)?.[1] ?? '';
    const flags = new Set((head.match(/^flags: (.+)$/m)?.[1] ?? '').split(/\s+/));
    const steps = chunks.map((raw, index): Step => {
      const opens = raw.match(/^@(\d+) /);
      const chunk = raw.replace(/^@\d+ /, '');
      if (opens) { group = Number(opens[1]); sub = 0; subsub = 0; }
      const nl = chunk.indexOf('\n');
      const [idFull, en, bn] = chunk.slice(0, nl).split('||').map((s) => s.trim());
      const deep = idFull.startsWith('> ');
      const idRaw = idFull.replace('> ', '');
      if (deep) subsub++; else { sub++; subsub = 0; }
      const no = [p + 1, ...(groups.length ? [group + 1] : []), sub, ...(deep ? [subsub] : [])].join('.');
      const body = chunk.slice(nl + 1);
      const sections = body.split(/^--- /m);
      const meta: Record<string, string> = {};
      for (const m of sections[0].matchAll(/^(\w+): (.+)$/gm)) meta[m[1]] = m[2].trim();
      if (meta.fresh) files = {'app.py': '', 'templates/base.html': '', 'static/style.css': files['static/style.css'] ?? ''};
      const start: Files = {...files};
      const answer: Files = {...files};
      const step: Step = {
        id: idRaw, part: p, index, title: {en, bn: bn ?? en},
        teach: {en: '', bn: ''}, todo: {en: '', bn: ''}, hint: {en: '', bn: ''},
        viz: meta.viz ?? null, file: meta.file ?? 'app.py', open: meta.open ?? null,
        as: meta.as ?? null,
        people: flags.has('people'), orders: flags.has('orders'), solo: flags.has('solo'), tryIt: '',
        checks: [], seen: [], no, group, deep, crash: !!meta.crash, read: !!meta.read, ask: null, append: {}, start, answer,
      };
      for (const section of sections.slice(1)) {
        const cut = section.indexOf('\n');
        const name = (cut < 0 ? section : section.slice(0, cut)).trim();
        const text = cut < 0 ? '' : section.slice(cut + 1);
        const [op, ...restWords] = name.split(' ');
        const arg = restWords.join(' ');
        switch (op) {
          case 'teach': step.teach.en = trimBlock(text); break;
          case 'teach.bn': step.teach.bn = trimBlock(text); break;
          case 'do': step.todo.en = trimBlock(text); break;
          case 'do.bn': step.todo.bn = trimBlock(text); break;
          case 'hint': step.hint = two(trimBlock(text)); break;
          case 'try': step.tryIt = trimBlock(text); break;
          case 'give': start[arg] = answer[arg] = trimBlock(text) + '\n'; break;
          case 'append': step.append[arg] = trimBlock(text) + '\n'; start[arg] = answer[arg] = (start[arg] ?? '') + step.append[arg]; break;
          case 'write':
            if (!(arg in start)) start[arg] = '';
            answer[arg] = trimBlock(text) + '\n';
            break;
          case 'add': answer[arg] = answer[arg].replace(/\s+$/, '') + '\n\n\n' + trimBlock(text) + '\n'; break;
          case 'edit': answer[arg] = applyEdits(idRaw, answer[arg] ?? '', text); break;
          case 'drop': delete start[arg]; delete answer[arg]; break;
          case 'from': Object.assign(answer, all.get(arg)); for (const f of Object.keys(answer)) if (!(f in start)) start[f] = ''; break;
          case 'check': step.checks.push({say: two(arg), code: trimBlock(text)}); break;
          case 'seen': {
            const [method, path, status, ...pairs] = trimBlock(text).split(/\s+/);
            step.seen.push({say: two(arg), method, path, status, form: Object.fromEntries(pairs.map((x) => { const i = x.indexOf('='); return [x.slice(0, i).replace(':', ''), x.slice(i + 1)]; })), strict: pairs.filter((x) => /^\w+:=/.test(x)).map((x) => x.slice(0, x.indexOf(':')))});
            break;
          }
          case 'ask': {
            const lines = trimBlock(text).split('\n');
            step.ask = {
              q: two(arg),
              options: lines.filter((l) => /^[*-] /.test(l)).map((l) => ({right: l[0] === '*', text: two(l.slice(2))})),
              why: two(lines.find((l) => l.startsWith('> '))?.slice(2) ?? ''),
            };
            break;
          }
          default: throw new Error(`${idRaw}: unknown section "${name}"`);
        }
      }
      files = answer;
      all.set(idRaw, answer);
      return step;
    });
    return {id: `part-${p + 1}`, title: two(titleLine), summary: two(summary), groups, steps};
  });
}

export function sawIt(want: Seen, got: {method: string; path: string; status: number; crashed: boolean; form: Record<string, string>}): boolean {
  for (const key of want.strict) {
    const need = want.form[key], have = (got.form[key] ?? '').trim();
    if (need.startsWith('<') ? !have.includes('<') : need !== have) return false;
  }
  if (want.method !== got.method) return false;
  if (want.path.endsWith('*') ? !got.path.startsWith(want.path.slice(0, -1)) : want.path !== got.path) return false;
  return want.status === 'crash' ? got.crashed : String(got.status) === want.status;
}

/* The first line that differs between the start and the answer: where to write. */
export function firstChange(start: string, answer: string): number {
  const a = start.split('\n');
  const b = answer.split('\n');
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return Math.min(i + 1, Math.max(a.length, 1));
}
