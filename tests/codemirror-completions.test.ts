import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildPythonCompletions,
  computeBackspaceUnindentChars,
  computePythonEnterIndent,
  extractPythonSymbols,
  resolveEditorLanguage,
  resolveEditorThemeMode,
} from '../src/codemirror/pythonCompletions';

test('Monaco is completely removed from package.json and index.html with zero external editor CDN URLs', () => {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.equal(pkg.dependencies['@monaco-editor/react'], undefined);
  assert.equal(pkg.dependencies['monaco-editor'], undefined);
  assert.ok(pkg.dependencies['@uiw/react-codemirror']);
  assert.ok(pkg.dependencies['@codemirror/lang-python']);
  assert.ok(pkg.dependencies['@codemirror/lang-sql']);
  assert.ok(pkg.dependencies['@codemirror/autocomplete']);
  assert.ok(pkg.dependencies['@codemirror/theme-one-dark']);

  const html = fs.readFileSync('index.html', 'utf8');
  assert.equal(html.includes('monaco'), false);
  assert.equal(html.includes('jsdelivr'), false);
  assert.equal(html.includes('unpkg'), false);
  assert.equal(html.includes('cdnjs'), false);
});

test('resolveEditorLanguage maps python, sql, and html/jinja lessons accurately', () => {
  assert.equal(resolveEditorLanguage('python', 'app.py', 'flask-http'), 'python');
  assert.equal(resolveEditorLanguage(undefined, 'routes/shop.py', 'flask-http'), 'python');
  assert.equal(resolveEditorLanguage('sql', 'schema.sql', 'sqlite-analytics'), 'sql');
  assert.equal(resolveEditorLanguage(undefined, 'query.sql', 'flask-http'), 'sql');
  assert.equal(resolveEditorLanguage('jinja', 'templates/shop.html', 'flask-http'), 'html');
  assert.equal(resolveEditorLanguage('html', 'templates/partials/_item_row.html', 'htmx'), 'html');
});

test('resolveEditorThemeMode maps dark and light app themes cleanly', () => {
  assert.equal(resolveEditorThemeMode('dracula'), 'dark');
  assert.equal(resolveEditorThemeMode('dracula-light'), 'light');
  assert.equal(resolveEditorThemeMode('latte'), 'light');
  assert.equal(resolveEditorThemeMode('light'), 'light');
  assert.equal(resolveEditorThemeMode(undefined), 'dark');
});

test('extractPythonSymbols parses variables, functions, parameters, and classes from editor text', () => {
  const sample = `
from flask import Flask, request, jsonify

class StudentAccount:
    pass

shop_name = "Canteen"
coins, bonus = 100, 20

def buy_item(item_id: int, qty=1, *extra_args, **meta):
    total_cost = qty * 30
    for row in rows:
        pass
    with get_db() as connection:
        return total_cost
`;
  const symbols = extractPythonSymbols(sample);
  const byName = new Map(symbols.map((s) => [s.name, s.category]));

  assert.equal(byName.get('StudentAccount'), 'class');
  assert.equal(byName.get('shop_name'), 'variable');
  assert.equal(byName.get('coins'), 'variable');
  assert.equal(byName.get('bonus'), 'variable');
  assert.equal(byName.get('buy_item'), 'function');
  assert.equal(byName.get('item_id'), 'parameter');
  assert.equal(byName.get('qty'), 'parameter');
  assert.equal(byName.get('extra_args'), 'parameter');
  assert.equal(byName.get('meta'), 'parameter');
  assert.equal(byName.get('total_cost'), 'variable');
  assert.equal(byName.get('row'), 'variable');
  assert.equal(byName.get('connection'), 'variable');
  assert.equal(byName.has('def'), false);
  assert.equal(byName.has('return'), false);
});

test('buildPythonCompletions includes keywords, builtins, Flask helpers, and declared symbols without duplicates', () => {
  const code = `
student_balance = 80
def calculate_discount(price):
    return price
`;
  const { options } = buildPythonCompletions(code, '    ret');
  const labels = options.map((o) => o.label);

  assert.equal(new Set(labels).size, labels.length);
  assert.ok(labels.includes('student_balance'));
  assert.ok(labels.includes('calculate_discount'));
  assert.ok(labels.includes('price'));

  for (const kw of ['def', 'return', 'if', 'elif', 'else', 'for', 'while', 'import', 'from', 'class', 'try', 'except', 'True', 'False', 'None']) {
    assert.ok(labels.includes(kw), `Missing keyword ${kw}`);
  }
  for (const bi of ['print', 'len', 'range', 'int', 'str', 'list', 'dict']) {
    assert.ok(labels.includes(bi), `Missing builtin ${bi}`);
  }
  for (const fh of ['Flask', 'request', 'jsonify', 'redirect', 'url_for', 'app.route', 'methods=["GET", "POST"]', 'request.args.get', 'request.get_json']) {
    assert.ok(labels.includes(fh), `Missing Flask helper ${fh}`);
  }

  // Decorator context
  const dec = buildPythonCompletions(code, '@app');
  assert.ok(dec.options.some((o) => o.label === '@app.route'));

  // request. context
  const req = buildPythonCompletions(code, '    x = request.');
  const reqLabels = req.options.map((o) => o.label);
  assert.ok(reqLabels.includes('args.get'));
  assert.ok(reqLabels.includes('get_json'));

  // app. context
  const appCtx = buildPythonCompletions(code, '@app.');
  assert.ok(appCtx.options.some((o) => o.label === '@app.route'));
});

test('computePythonEnterIndent preserves indentation and adds 4 spaces after colon', () => {
  assert.deepEqual(computePythonEnterIndent('def greet(name):'), {
    indent: '    ',
    shouldExtraIndent: true,
  });
  assert.deepEqual(computePythonEnterIndent('    if coins >= price: # check'), {
    indent: '        ',
    shouldExtraIndent: true,
  });
  assert.deepEqual(computePythonEnterIndent('    total = price * 2'), {
    indent: '    ',
    shouldExtraIndent: false,
  });
  assert.deepEqual(computePythonEnterIndent('    msg = "a: b"'), {
    indent: '    ',
    shouldExtraIndent: false,
  });
});

test('computeBackspaceUnindentChars snaps leading spaces back by 4-space tab stops', () => {
  assert.equal(computeBackspaceUnindentChars('    ', 4), 4);
  assert.equal(computeBackspaceUnindentChars('        ', 4), 4);
  assert.equal(computeBackspaceUnindentChars('      ', 4), 2);
  assert.equal(computeBackspaceUnindentChars('  ', 4), 2);
  assert.equal(computeBackspaceUnindentChars('', 4), 0);
  assert.equal(computeBackspaceUnindentChars('    x = (', 4), 0);
  assert.equal(computeBackspaceUnindentChars('""', 4), 0);
});
