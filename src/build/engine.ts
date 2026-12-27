import type {Files} from './course.ts';

export interface PyError {type: string; message: string; file: string | null; line: number | null; code: string; trace: string}
export interface Table {name: string; cols: string[]; rows: unknown[][]}
export type Event =
  | {k: 'request'; method: string; path: string; form: Record<string, string>; session: Record<string, string> | null; htmx: boolean}
  | {k: 'match'; fn: string; rule: string; args: Record<string, string>; file: string; line: number}
  | {k: 'nomatch'; why: 404 | 405; methods?: string[]}
  | {k: 'line'; file: string; line: number; fn: string; vars: Record<string, string>; changed: string[]}
  | {k: 'sql'; sql: string}
  | {k: 'template'; name: string; data: Record<string, string>}
  | ({k: 'crash'} & PyError)
  | {k: 'response'; status: number; location: string | null; cookie: boolean; session: Record<string, string> | null; size: number};
export interface Visit {status: number; headers: Record<string, string>; body: string; error: PyError | null; events: Event[]; tables: Table[]; out: string}
export interface Loaded {ok: boolean; app?: boolean; error?: PyError; out: string; tables: Table[]}
export interface CheckResult {ok: boolean; note?: string; error?: PyError}

type Waiting = {resolve(v: unknown): void; reject(e: Error): void; timer: ReturnType<typeof setTimeout>};

export class TimeoutError extends Error {}

class Engine {
  private worker!: Worker;
  private waiting = new Map<number, Waiting>();
  private next = 1;
  private booted = false;
  onState: (s: 'loading' | 'ready' | 'failed', why?: string) => void = () => {};

  start(): void {
    this.booted = false;
    this.onState('loading');
    this.worker = new Worker(new URL('./engine.worker.ts', import.meta.url), {type: 'module'});
    this.worker.onmessage = (e: MessageEvent) => {
      const {id, res, failed, ready} = e.data;
      if (ready) { this.booted = true; this.onState('ready'); return; }
      if (id === undefined) { this.onState('failed', failed); return; }
      const w = this.waiting.get(id);
      if (!w) return;
      clearTimeout(w.timer);
      this.waiting.delete(id);
      if (failed) w.reject(new Error(failed)); else w.resolve(res);
    };
    this.worker.onerror = (e) => this.onState('failed', e.message);
  }

  private call<T>(msg: object): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const id = this.next++;
      // An endless loop in the learner's code must not hang the page.
      const timer = setTimeout(() => {
        this.worker.terminate();
        for (const w of this.waiting.values()) { clearTimeout(w.timer); w.reject(new TimeoutError('timeout')); }
        this.waiting.clear();
        this.start();
      }, this.booted ? 20000 : 90000);
      this.waiting.set(id, {resolve: resolve as (v: unknown) => void, reject, timer});
      this.worker.postMessage({id, msg});
    });
  }

  load(files: Files, o: {fresh: boolean; people: boolean; orders: boolean; dbs?: Record<string, string>}) { return this.call<Loaded>({op: 'load', files, ...o}); }
  check(files: Files, checks: string[]) { return this.call<{results: CheckResult[]}>({op: 'check', files, checks}); }
  dump() { return this.call<{dbs: Record<string, string>}>({op: 'dump'}); }
  tryIt(code: string) { return this.call<{out: string; error?: PyError; tables: Table[]}>({op: 'try', code}); }
  visit(method: string, path: string, form?: Record<string, string>, headers?: Record<string, string>) {
    return this.call<Visit>({op: 'visit', method, path, form, headers});
  }
}

export const engine = new Engine();
