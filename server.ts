import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);
const PROGRESS_FILE = path.resolve(ROOT_DIR, 'progress.txt');

if (!PROGRESS_FILE.startsWith(ROOT_DIR + path.sep)) {
  throw new Error('Resolved progress.txt path escapes root directory');
}

interface ProgressTxtApi {
  getValidStepIds(curriculum: unknown): Record<string, boolean>;
  computeProgressStats(curriculum: unknown, completedSteps: Record<string, boolean>): unknown;
  serializeProgressTxt(curriculum: unknown, completedSteps: Record<string, boolean>): string;
  parseProgressTxt(
    rawText: string,
    validIds: Record<string, boolean>
  ): {completedSteps: Record<string, boolean>; completedCount: number; validLineCount: number};
  sanitizeCompletedMap(rawMap: unknown, validIds: Record<string, boolean>): Record<string, boolean>;
}

function loadCurriculumAndProgressApi(): {
  curriculum: unknown;
  validIds: Record<string, boolean>;
  progressApi: ProgressTxtApi;
} {
  const sandbox: Record<string, unknown> = {
    window: {},
    console,
    Set,
    Object,
    Array,
    String,
    Math,
    Number,
    Boolean,
    JSON,
    parseInt,
    isNaN,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const scripts = [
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
  ];
  for (const filename of scripts) {
    const filePath = path.resolve(ROOT_DIR, filename);
    const code = fs.readFileSync(filePath, 'utf8');
    vm.runInNewContext(code, sandbox, {filename});
  }

  const curriculum = sandbox.STUDY_CURRICULUM;
  const progressApi = sandbox.StudyProgressTxt as ProgressTxtApi;
  const validIds = progressApi.getValidStepIds(curriculum);
  return {curriculum, validIds, progressApi};
}

const {curriculum, validIds, progressApi} = loadCurriculumAndProgressApi();

function writeProgressFileAtomic(content: string): number {
  const tempFile = path.resolve(ROOT_DIR, '.progress.txt.tmp');
  if (!tempFile.startsWith(ROOT_DIR + path.sep)) {
    throw new Error('Temp file path escapes root directory');
  }
  fs.writeFileSync(tempFile, content, 'utf8');
  fs.renameSync(tempFile, PROGRESS_FILE);
  return fs.statSync(PROGRESS_FILE).mtimeMs;
}

function ensureProgressFile(): {
  text: string;
  completedSteps: Record<string, boolean>;
  mtimeMs: number;
} {
  if (!fs.existsSync(PROGRESS_FILE)) {
    const initialText = progressApi.serializeProgressTxt(curriculum, {});
    const mtimeMs = writeProgressFileAtomic(initialText);
    return {text: initialText, completedSteps: {}, mtimeMs};
  }
  const text = fs.readFileSync(PROGRESS_FILE, 'utf8');
  const parsed = progressApi.parseProgressTxt(text, validIds);
  const mtimeMs = fs.statSync(PROGRESS_FILE).mtimeMs;
  return {text, completedSteps: parsed.completedSteps, mtimeMs};
}

/* ---------- Build track: progress and the learner's real project folder ---------- */

const BUILD_FILE = path.join(ROOT_DIR, 'build-progress.json');
const SAFE_NAME = /^([a-z_][a-z0-9_]*\.py|templates\/[a-z0-9_]+\.html|static\/[a-z0-9_]+\.css)$/;
const digest = (text: string) => createHash('sha256').update(text).digest('hex');

/* Only pages opened on this same computer may write files here. */
function isLocal(req: Request): boolean {
  const from = req.socket.remoteAddress ?? '';
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(from) && ['localhost', '127.0.0.1', '[::1]'].includes(host);
}

/* Writes the project. A file the learner changed outside the tutorial is copied to _my_edits first. */
function writeProject(files: Record<string, unknown>, solo: boolean): string[] {
  const dir = path.join(ROOT_DIR, solo ? 'campus_coin_solo' : 'campus_coin');
  const manifestPath = path.join(dir, '.tutorial.json');
  let manifest: Record<string, string> = {};
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { /* first save */ }
  const all: Record<string, string> = {'requirements.txt': 'flask\n'};
  for (const [name, text] of Object.entries(files)) {
    if (SAFE_NAME.test(name) && typeof text === 'string' && text.length < 400_000) all[name] = text;
  }
  const kept: string[] = [];
  for (const [name, text] of Object.entries(all)) {
    const target = path.join(dir, name);
    const now = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (now !== null && now !== text && manifest[name] !== digest(now)) {
      const copy = path.join(dir, '_my_edits', `${name}.${Date.now()}`);
      fs.mkdirSync(path.dirname(copy), {recursive: true});
      fs.writeFileSync(copy, now);
      kept.push(name);
    }
    if (now !== text) {
      fs.mkdirSync(path.dirname(target), {recursive: true});
      fs.writeFileSync(target, text);
    }
    manifest[name] = digest(text);
  }
  const htmx = path.join(dir, 'static', 'htmx.min.js');
  if (!fs.existsSync(htmx)) {
    fs.mkdirSync(path.dirname(htmx), {recursive: true});
    fs.copyFileSync(path.join(ROOT_DIR, 'public', 'py', 'htmx.min.js'), htmx);
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
  return kept;
}

/* ---------- Playground: the learner's own app, kept as plain files in playground/ ---------- */

const PLAY_DIR = path.join(ROOT_DIR, 'playground');
const PLAY_NAME = /^([a-z_][a-z0-9_]*\.py|templates\/([a-z0-9_-]+\/)?[a-z0-9_-]+\.html|static\/[a-z0-9_-]+\.(css|js))$/;
const DB_NAME = /^[a-z0-9_-]+\.db$/;

function listPlayground(): {files: Record<string, string>; dbs: Record<string, string>} {
  const files: Record<string, string> = {};
  const dbs: Record<string, string> = {};
  const walk = (dir: string, depth: number): void => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      const name = path.relative(PLAY_DIR, full).split(path.sep).join('/');
      if (entry.isDirectory()) { if (depth < 2 && /^(templates|static)(\/|$)/.test(name)) walk(full, depth + 1); }
      else if (!entry.isFile() || name === 'static/htmx.min.js') continue;
      else if (PLAY_NAME.test(name) && fs.statSync(full).size < 400_000) files[name] = fs.readFileSync(full, 'utf8');
      else if (DB_NAME.test(name) && fs.statSync(full).size < 6_000_000) dbs[name] = fs.readFileSync(full).toString('base64');
    }
  };
  walk(PLAY_DIR, 0);
  return {files, dbs};
}

function savePlayground(files: Record<string, unknown>, removed: unknown, dbs: Record<string, unknown> | null): void {
  for (const [name, text] of Object.entries(files)) {
    if (!PLAY_NAME.test(name) || typeof text !== 'string' || text.length > 400_000) continue;
    const target = path.join(PLAY_DIR, name);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== text) fs.writeFileSync(target, text);
  }
  // Only files the learner deleted by name in the Playground
  for (const name of Array.isArray(removed) ? removed : []) {
    if (typeof name === 'string' && PLAY_NAME.test(name) && !(name in files)) fs.rmSync(path.join(PLAY_DIR, name), {force: true});
  }
  for (const [name, data] of Object.entries(dbs ?? {})) {
    if (DB_NAME.test(name) && typeof data === 'string') fs.writeFileSync(path.join(PLAY_DIR, name), Buffer.from(data, 'base64'));
  }
  const htmx = path.join(PLAY_DIR, 'static', 'htmx.min.js');
  if (!fs.existsSync(htmx)) {
    fs.mkdirSync(path.dirname(htmx), {recursive: true});
    fs.copyFileSync(path.join(ROOT_DIR, 'public', 'py', 'htmx.min.js'), htmx);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(['/api/build', '/api/playground'], express.json({limit: '12mb'}));
  app.use(express.json({limit: '256kb'}));

  // Real Python for the browser, straight from the pyodide package
  app.use('/pyodide', express.static(path.join(ROOT_DIR, 'node_modules', 'pyodide')));

  app.get('/api/playground', (req: Request, res: Response) => {
    if (!isLocal(req)) { res.status(403).json({ok: false}); return; }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true, ...listPlayground()});
  });
  app.put('/api/playground', (req: Request, res: Response) => {
    if (!isLocal(req)) { res.status(403).json({ok: false}); return; }
    const {files, removed, dbs} = (req.body ?? {}) as {files?: Record<string, unknown>; removed?: unknown; dbs?: Record<string, unknown>};
    if (!files || typeof files !== 'object') { res.status(400).json({ok: false}); return; }
    try { savePlayground(files, removed, dbs ?? null); res.json({ok: true}); } catch (err) { res.status(500).json({ok: false, error: String(err)}); }
  });

  app.get('/api/build', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    let saved: unknown = null;
    try { saved = JSON.parse(fs.readFileSync(BUILD_FILE, 'utf8')); } catch { /* nothing saved yet */ }
    res.json({ok: true, saved});
  });

  app.put('/api/build', (req: Request, res: Response) => {
    if (!isLocal(req)) { res.status(403).json({ok: false, error: 'Saving works only on the computer that runs the tutorial.'}); return; }
    const {saved, project} = (req.body ?? {}) as {saved?: unknown; project?: {files?: Record<string, unknown>; solo?: boolean}};
    if (!saved || typeof saved !== 'object') { res.status(400).json({ok: false, error: 'saved is missing'}); return; }
    try {
      fs.writeFileSync(`${BUILD_FILE}.tmp`, JSON.stringify(saved));
      fs.renameSync(`${BUILD_FILE}.tmp`, BUILD_FILE);
      const kept = project?.files && typeof project.files === 'object' ? writeProject(project.files, project.solo === true) : [];
      res.json({ok: true, kept});
    } catch (err) {
      res.status(500).json({ok: false, error: err instanceof Error ? err.message : 'Could not save'});
    }
  });

  // Ensure progress.txt exists in the same directory as the code right on startup
  ensureProgressFile();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.get('/api/progress', (_req: Request, res: Response) => {
    try {
      const data = ensureProgressFile();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        file: 'progress.txt',
        mtimeMs: data.mtimeMs,
        completedSteps: data.completedSteps,
        stats: progressApi.computeProgressStats(curriculum, data.completedSteps),
        text: data.text,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to read progress.txt',
      });
    }
  });

  app.put('/api/progress', (req: Request, res: Response) => {
    try {
      const body = req.body as {completedSteps?: unknown} | null;
      if (
        !body ||
        typeof body !== 'object' ||
        !body.completedSteps ||
        typeof body.completedSteps !== 'object' ||
        Array.isArray(body.completedSteps)
      ) {
        res.status(400).json({ok: false, error: 'Invalid payload: completedSteps object required'});
        return;
      }

      const cleanCompleted = progressApi.sanitizeCompletedMap(body.completedSteps, validIds);
      const formattedText = progressApi.serializeProgressTxt(curriculum, cleanCompleted);
      const mtimeMs = writeProgressFileAtomic(formattedText);

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        file: 'progress.txt',
        mtimeMs,
        completedSteps: cleanCompleted,
        stats: progressApi.computeProgressStats(curriculum, cleanCompleted),
        text: formattedText,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to write progress.txt',
      });
    }
  });

  // Prevent stale browser/iframe caching of index.html after builds or dependency updates
  app.use((req: Request, res: Response, next) => {
    if (req.path === '/' || req.path === '/index.html' || req.path === '/notes.html') {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    }
    next();
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Zero to Flask server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
