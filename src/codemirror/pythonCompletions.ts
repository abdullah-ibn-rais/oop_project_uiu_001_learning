/* ==========================================================================
   pythonCompletions.ts — Pure logic for CodeMirror 6 language mapping,
   theme sync, Python/Flask autocomplete, dynamic symbol extraction,
   and 4-space smart indentation helpers (unit-testable via node:test).
   ========================================================================== */

export type EditorLangId = 'python' | 'sql' | 'html';
export type EditorThemeMode = 'dark' | 'light';

export type CompletionType =
  | 'keyword'
  | 'function'
  | 'class'
  | 'variable'
  | 'property'
  | 'text';

export interface CmCompletionSpec {
  label: string;
  apply?: string;
  type: CompletionType;
  detail: string;
  info?: string;
  boost: number;
}

export interface ExtractedSymbol {
  name: string;
  category: 'variable' | 'function' | 'parameter' | 'class';
}

export const PYTHON_KEYWORDS: readonly string[] = [
  'def',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'import',
  'from',
  'as',
  'class',
  'try',
  'except',
  'finally',
  'with',
  'pass',
  'break',
  'continue',
  'in',
  'not',
  'and',
  'or',
  'is',
  'lambda',
  'yield',
  'raise',
  'True',
  'False',
  'None',
  'global',
  'nonlocal',
  'assert',
  'del',
  'async',
  'await',
];

const PYTHON_KEYWORD_SET = new Set<string>(PYTHON_KEYWORDS);

export const PYTHON_BUILTINS: readonly { label: string; apply?: string; detail: string }[] = [
  { label: 'print', detail: 'built-in function' },
  { label: 'len', detail: 'built-in function' },
  { label: 'range', detail: 'built-in function' },
  { label: 'int', detail: 'built-in type' },
  { label: 'str', detail: 'built-in type' },
  { label: 'float', detail: 'built-in type' },
  { label: 'bool', detail: 'built-in type' },
  { label: 'list', detail: 'built-in type' },
  { label: 'dict', detail: 'built-in type' },
  { label: 'set', detail: 'built-in type' },
  { label: 'tuple', detail: 'built-in type' },
  { label: 'sum', detail: 'built-in function' },
  { label: 'min', detail: 'built-in function' },
  { label: 'max', detail: 'built-in function' },
  { label: 'sorted', detail: 'built-in function' },
  { label: 'enumerate', detail: 'built-in function' },
  { label: 'zip', detail: 'built-in function' },
  { label: 'isinstance', detail: 'built-in function' },
  { label: 'round', detail: 'built-in function' },
  { label: 'abs', detail: 'built-in function' },
  { label: 'any', detail: 'built-in function' },
  { label: 'all', detail: 'built-in function' },
  { label: 'open', detail: 'built-in function' },
  { label: 'super', detail: 'built-in function' },
];

export const FLASK_HELPERS: readonly {
  label: string;
  apply?: string;
  type: CompletionType;
  detail: string;
  info: string;
}[] = [
  {
    label: 'Flask',
    apply: 'Flask(__name__)',
    type: 'class',
    detail: 'Flask app class',
    info: 'Create a Flask application instance: app = Flask(__name__)',
  },
  {
    label: 'request',
    type: 'variable',
    detail: 'Flask HTTP request',
    info: 'Access request.method, request.args, request.form, request.get_json(), request.headers.',
  },
  {
    label: 'jsonify',
    type: 'function',
    detail: 'Flask JSON response',
    info: 'Convert a Python dict or list into an application/json response.',
  },
  {
    label: 'redirect',
    type: 'function',
    detail: 'Flask HTTP redirect',
    info: 'Return a 302 redirect response to another route.',
  },
  {
    label: 'url_for',
    type: 'function',
    detail: 'Flask URL builder',
    info: 'Build a route URL dynamically from a view function name.',
  },
  {
    label: 'render_template',
    type: 'function',
    detail: 'Flask Jinja2 renderer',
    info: 'Render a template from templates/ with keyword variables.',
  },
  {
    label: 'session',
    type: 'variable',
    detail: 'Flask user session',
    info: 'Store signed per-user login state such as session["user_id"].',
  },
  {
    label: 'abort',
    type: 'function',
    detail: 'Flask HTTP error',
    info: 'Stop the request immediately with an HTTP status code (400, 403, 404, 409).',
  },
  {
    label: 'flash',
    type: 'function',
    detail: 'Flask flash message',
    info: 'Store a one-time status message for the next rendered page.',
  },
  {
    label: 'Blueprint',
    type: 'class',
    detail: 'Flask route group',
    info: 'Group related routes into a modular Flask Blueprint.',
  },
  {
    label: 'make_response',
    type: 'function',
    detail: 'Flask response builder',
    info: 'Create a Response object to attach custom headers or cookies.',
  },
  {
    label: 'app.route',
    apply: 'app.route("/")',
    type: 'function',
    detail: 'Flask route decorator',
    info: 'Bind a URL path to a Python view function: @app.route("/path")',
  },
  {
    label: 'methods=["GET", "POST"]',
    apply: 'methods=["GET", "POST"]',
    type: 'text',
    detail: 'Flask HTTP methods',
    info: 'Allow both GET and POST requests on a route.',
  },
  {
    label: 'request.args.get',
    apply: 'request.args.get("")',
    type: 'property',
    detail: 'Flask query param',
    info: 'Safely read a URL query parameter like ?q=burger.',
  },
  {
    label: 'request.form.get',
    apply: 'request.form.get("")',
    type: 'property',
    detail: 'Flask form input',
    info: 'Safely read a POST HTML form input value.',
  },
  {
    label: 'request.get_json',
    apply: 'request.get_json(silent=True)',
    type: 'property',
    detail: 'Flask JSON parser',
    info: 'Parse an incoming JSON request body into a Python dict.',
  },
  {
    label: 'sqlite3',
    type: 'variable',
    detail: 'Python SQLite module',
    info: 'Built-in Python library for SQLite databases.',
  },
  {
    label: 'sqlite3.connect',
    apply: 'sqlite3.connect("school.db")',
    type: 'function',
    detail: 'Open SQLite DB',
    info: 'Connect to a SQLite database file.',
  },
  {
    label: 'sqlite3.Row',
    type: 'class',
    detail: 'Dict-like SQLite row',
    info: 'Set connection.row_factory = sqlite3.Row to read columns by name.',
  },
];

export function resolveEditorLanguage(
  editorLang?: string | null,
  fileLabel?: string | null,
  labMode?: string | null
): EditorLangId {
  const lang = (editorLang || '').trim().toLowerCase();
  const file = (fileLabel || '').trim().toLowerCase();
  const mode = (labMode || '').trim().toLowerCase();

  if (lang === 'python' || lang === 'py' || file.endsWith('.py')) {
    return 'python';
  }
  if (lang === 'sql' || lang === 'sqlite' || file.endsWith('.sql') || mode === 'sqlite-analytics') {
    return 'sql';
  }
  if (
    lang === 'html' ||
    lang === 'jinja' ||
    lang === 'jinja2' ||
    file.endsWith('.html') ||
    file.endsWith('.htm') ||
    mode === 'htmx'
  ) {
    return 'html';
  }
  return 'python';
}

export function resolveEditorThemeMode(appTheme?: string | null): EditorThemeMode {
  const normalized = (appTheme || '').trim().toLowerCase();
  return normalized === 'dracula-light' || normalized === 'latte' || normalized === 'light'
    ? 'light'
    : 'dark';
}

function stripInlineComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble) {
      return line.slice(0, i);
    }
  }
  return line;
}

export function extractPythonSymbols(code: string): ExtractedSymbol[] {
  const seen = new Map<string, ExtractedSymbol>();

  const addSymbol = (rawName: string, category: ExtractedSymbol['category']) => {
    const name = rawName.trim();
    if (!name || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return;
    if (PYTHON_KEYWORD_SET.has(name)) return;
    if (name === '_') return;
    if (!seen.has(name)) {
      seen.set(name, { name, category });
    }
  };

  const lines = String(code || '').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = stripInlineComment(rawLine);
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Class declarations
    const classMatch = trimmed.match(/^class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if (classMatch) {
      addSymbol(classMatch[1], 'class');
      continue;
    }

    // Function declarations & parameters
    const defMatch = trimmed.match(/^(?:async\s+)?def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)/);
    if (defMatch) {
      addSymbol(defMatch[1], 'function');
      const rawParams = defMatch[2].trim();
      if (rawParams) {
        const parts = rawParams.split(',');
        for (const part of parts) {
          const cleaned = part
            .trim()
            .replace(/^\*{1,2}/, '')
            .split('=')[0]
            .split(':')[0]
            .trim();
          if (cleaned && cleaned !== '/' && cleaned !== '*') {
            addSymbol(cleaned, 'parameter');
          }
        }
      }
      continue;
    }

    // for-loop targets
    const forMatch = trimmed.match(/^for\s+([A-Za-z0-9_,\s()]+?)\s+in\b/);
    if (forMatch) {
      const targets = forMatch[1].replace(/[()]/g, '').split(',');
      for (const t of targets) {
        addSymbol(t, 'variable');
      }
      continue;
    }

    // with / except / import aliases
    const asMatch = trimmed.match(/\bas\s+([A-Za-z_][A-Za-z0-9_]*)\b/);
    if (asMatch) {
      addSymbol(asMatch[1], 'variable');
    }

    // Variable assignments (single or tuple-unpacked)
    const assignMatch = trimmed.match(
      /^([A-Za-z_][A-Za-z0-9_]*(?:\s*,\s*[A-Za-z_][A-Za-z0-9_]*)*)(?:\s*:\s*[^=]+)?\s*(?:\+|-|\*|\/|%|\/\/)?=(?!=)/
    );
    if (assignMatch) {
      const targets = assignMatch[1].split(',');
      for (const t of targets) {
        addSymbol(t, 'variable');
      }
    }
  }

  return Array.from(seen.values());
}

export function buildPythonCompletions(code: string, linePrefix: string): {
  fromOffset: number;
  options: CmCompletionSpec[];
} {
  const options: CmCompletionSpec[] = [];
  const added = new Set<string>();

  const pushUnique = (spec: CmCompletionSpec) => {
    if (added.has(spec.label)) return;
    added.add(spec.label);
    options.push(spec);
  };

  // Context 1: Decorator (@ or @app...)
  const decMatch = linePrefix.match(/@[A-Za-z0-9_.]*$/);
  if (decMatch) {
    pushUnique({
      label: '@app.route',
      apply: '@app.route("/")',
      type: 'function',
      detail: 'Flask route decorator',
      info: 'Bind a URL path to a Python view function.',
      boost: 99,
    });
    pushUnique({
      label: '@app.route(..., methods=["GET", "POST"])',
      apply: '@app.route("/", methods=["GET", "POST"])',
      type: 'function',
      detail: 'Flask GET/POST route',
      info: 'Handle both GET and POST requests on this route.',
      boost: 95,
    });
    return { fromOffset: decMatch[0].length, options };
  }

  // Context 2: Member access on request.
  const reqMatch = linePrefix.match(/\brequest\.([A-Za-z0-9_.]*)$/);
  if (reqMatch) {
    const reqMembers: CmCompletionSpec[] = [
      {
        label: 'args.get',
        apply: 'args.get("")',
        type: 'property',
        detail: 'request.args.get',
        info: 'Read a URL query parameter like ?q=burger.',
        boost: 95,
      },
      {
        label: 'form.get',
        apply: 'form.get("")',
        type: 'property',
        detail: 'request.form.get',
        info: 'Read a POST form input value.',
        boost: 90,
      },
      {
        label: 'get_json',
        apply: 'get_json(silent=True)',
        type: 'function',
        detail: 'request.get_json',
        info: 'Parse an incoming JSON request body.',
        boost: 92,
      },
      {
        label: 'method',
        type: 'property',
        detail: 'request.method',
        info: 'HTTP verb such as "GET" or "POST".',
        boost: 88,
      },
      {
        label: 'headers.get',
        apply: 'headers.get("HX-Request")',
        type: 'property',
        detail: 'request.headers.get',
        info: 'Read an HTTP request header.',
        boost: 84,
      },
    ];
    for (const item of reqMembers) pushUnique(item);
    return { fromOffset: reqMatch[1].length, options };
  }

  // Context 3: Member access on app.
  const appMatch = linePrefix.match(/\bapp\.([A-Za-z0-9_]*)$/);
  if (appMatch) {
    pushUnique({
      label: 'route',
      apply: 'route("/")',
      type: 'function',
      detail: 'app.route',
      info: 'Register a Flask URL route.',
      boost: 95,
    });
    pushUnique({
      label: 'run',
      apply: 'run(debug=True)',
      type: 'function',
      detail: 'app.run',
      info: 'Start the Flask development server.',
      boost: 85,
    });
    return { fromOffset: appMatch[1].length, options };
  }

  // Context 4: General identifier / dotted expression
  const wordMatch = linePrefix.match(/[A-Za-z_][A-Za-z0-9_.]*$/);
  const fromOffset = wordMatch ? wordMatch[0].length : 0;

  // Dynamically declared symbols from current editor text (highest boost)
  const symbols = extractPythonSymbols(code);
  for (const sym of symbols) {
    pushUnique({
      label: sym.name,
      type:
        sym.category === 'function'
          ? 'function'
          : sym.category === 'class'
            ? 'class'
            : 'variable',
      detail:
        sym.category === 'function'
          ? 'declared function'
          : sym.category === 'parameter'
            ? 'parameter'
            : sym.category === 'class'
              ? 'declared class'
              : 'local variable',
      boost: 90,
    });
  }

  // Flask helpers & common snippets
  for (const helper of FLASK_HELPERS) {
    pushUnique({
      label: helper.label,
      apply: helper.apply,
      type: helper.type,
      detail: helper.detail,
      info: helper.info,
      boost: 70,
    });
  }

  // Standard Python built-ins
  for (const bi of PYTHON_BUILTINS) {
    pushUnique({
      label: bi.label,
      apply: bi.apply,
      type: 'function',
      detail: bi.detail,
      boost: 50,
    });
  }

  // Standard Python keywords
  for (const kw of PYTHON_KEYWORDS) {
    pushUnique({
      label: kw,
      type: 'keyword',
      detail: 'Python keyword',
      boost: 30,
    });
  }

  return { fromOffset, options };
}

export function computePythonEnterIndent(
  lineBeforeCursor: string,
  tabSize = 4
): { indent: string; shouldExtraIndent: boolean } {
  const leadingMatch = lineBeforeCursor.match(/^([ \t]*)/);
  const baseIndent = leadingMatch ? leadingMatch[1].replace(/\t/g, ' '.repeat(tabSize)) : '';
  const withoutComment = stripInlineComment(lineBeforeCursor).trimEnd();
  const shouldExtraIndent = withoutComment.endsWith(':');
  return {
    indent: shouldExtraIndent ? baseIndent + ' '.repeat(tabSize) : baseIndent,
    shouldExtraIndent,
  };
}

export function computeBackspaceUnindentChars(lineBeforeCursor: string, tabSize = 4): number {
  if (!lineBeforeCursor || lineBeforeCursor.length === 0) return 0;
  if (!/^ +$/.test(lineBeforeCursor)) return 0;
  const rem = lineBeforeCursor.length % tabSize;
  return rem === 0 ? tabSize : rem;
}
