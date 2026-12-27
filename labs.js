/* ==========================================================================
   labs.js — Canonical School Shop Dataset, 3-Mode Semantic Step Validator
   & Live Interactive SVG Bar/Line Chart Renderer for Phase 5 Analytics Labs.
   ========================================================================== */
(function (root) {
  'use strict';

  var SCHOOL_SHOP_SEED_SQL = [
    'PRAGMA foreign_keys = ON;',
    'CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, email TEXT, password TEXT NOT NULL, role TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0, coins INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL DEFAULT 0, shop TEXT);',
    'CREATE TABLE items (id INTEGER PRIMARY KEY AUTOINCREMENT, shop TEXT NOT NULL, name TEXT NOT NULL, price INTEGER NOT NULL, stock INTEGER NOT NULL DEFAULT 0);',
    'CREATE TABLE sales (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL, item_id INTEGER NOT NULL, shop TEXT NOT NULL, unit_price INTEGER NOT NULL, quantity INTEGER NOT NULL DEFAULT 1, total_price INTEGER NOT NULL, sold_at TEXT NOT NULL, FOREIGN KEY (student_id) REFERENCES users(id), FOREIGN KEY (item_id) REFERENCES items(id));',
    'CREATE TABLE topups (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT \'pending\', FOREIGN KEY (student_id) REFERENCES users(id));',
    'CREATE TABLE works (id INTEGER PRIMARY KEY AUTOINCREMENT, poster_id INTEGER NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL DEFAULT \'Other\', reward INTEGER NOT NULL, minutes INTEGER NOT NULL DEFAULT 60, taker_id INTEGER, deadline TEXT, status TEXT NOT NULL DEFAULT \'open\', created_at TEXT, completed_at TEXT, FOREIGN KEY (poster_id) REFERENCES users(id));',
    'CREATE TABLE requests (id INTEGER PRIMARY KEY AUTOINCREMENT, vendor_id INTEGER NOT NULL, kind TEXT NOT NULL, item_id INTEGER, new_name TEXT, new_price INTEGER, new_shop TEXT, status TEXT NOT NULL DEFAULT \'pending\');',
    "INSERT INTO users (id, username, email, password, role, approved, coins, due, shop) VALUES (1, 'admin', 'admin@school.edu', 'pbkdf2:sha256:admin123', 'admin', 1, 0, 0, NULL), (2, 'rafi', 'rafi@school.edu', 'pbkdf2:sha256:pass123', 'student', 1, 120, 25, NULL), (3, 'nadia', 'nadia@school.edu', 'pbkdf2:sha256:pass123', 'student', 1, 150, 40, NULL), (4, 'tarik', 'tarik@school.edu', 'pbkdf2:sha256:pass123', 'student', 1, 95, 0, NULL), (5, 'maya', 'maya@school.edu', 'pbkdf2:sha256:pass123', 'student', 1, 110, 0, NULL), (6, 'karim', 'karim@school.edu', 'pbkdf2:sha256:pass123', 'student', 0, 0, 0, NULL), (7, 'canteen_vendor', 'canteen@school.edu', 'pbkdf2:sha256:vendor123', 'vendor', 1, 0, 0, 'Canteen'), (8, 'stat_vendor', 'stat@school.edu', 'pbkdf2:sha256:vendor123', 'vendor', 1, 0, 0, 'Stationary');",
    "INSERT INTO items (id, shop, name, price, stock) VALUES (1, 'Canteen', 'Burger', 30, 12), (2, 'Canteen', 'Tea', 10, 2), (3, 'Canteen', 'Samosa', 15, 20), (4, 'Stationary', 'Notebook', 20, 8), (5, 'Stationary', 'Pen', 5, 0), (6, 'Stationary', 'Ruler', 12, 15);",
    "INSERT INTO sales (id, student_id, item_id, shop, unit_price, quantity, total_price, sold_at) VALUES (1, 2, 1, 'Canteen', 30, 1, 30, '2026-03-01 09:15:00'), (2, 3, 2, 'Canteen', 10, 2, 20, '2026-03-01 10:05:00'), (3, 4, 1, 'Canteen', 30, 1, 30, '2026-03-01 13:10:00'), (4, 5, 3, 'Canteen', 15, 2, 30, '2026-03-01 13:20:00'), (5, 2, 4, 'Stationary', 20, 2, 40, '2026-03-02 09:30:00'), (6, 3, 1, 'Canteen', 30, 1, 30, '2026-03-02 13:15:00'), (7, 4, 2, 'Canteen', 10, 2, 20, '2026-03-02 13:25:00'), (8, 5, 5, 'Stationary', 5, 2, 10, '2026-03-03 11:00:00'), (9, 2, 1, 'Canteen', 30, 1, 30, '2026-03-03 13:40:00'), (10, 3, 3, 'Canteen', 15, 2, 30, '2026-03-03 13:50:00'), (11, 2, 3, 'Canteen', 15, 2, 30, '2026-03-04 13:20:00'), (12, 5, 1, 'Canteen', 30, 1, 30, '2026-03-04 13:45:00'), (13, 4, 2, 'Canteen', 10, 2, 20, '2026-03-04 15:10:00'), (14, 3, 4, 'Stationary', 20, 1, 20, '2026-03-04 15:30:00');",
    "INSERT INTO topups (id, student_id, amount, status) VALUES (1, 2, 100, 'approved'), (2, 3, 50, 'pending'), (3, 4, 80, 'pending');",
    "INSERT INTO works (id, poster_id, title, category, reward, minutes, taker_id, deadline, status, created_at, completed_at) VALUES (1, 2, 'Math Sheet Summary', 'Homework', 25, 60, NULL, '2026-03-06 16:00:00', 'open', '2026-03-01 08:30:00', NULL), (2, 3, 'Science Fair Poster', 'Design', 40, 90, 2, '2026-03-06 18:00:00', 'taken', '2026-03-02 10:00:00', NULL), (3, 4, 'Fix Flask Bug', 'Coding', 60, 120, 5, '2026-03-02 15:00:00', 'done', '2026-03-02 11:00:00', '2026-03-02 14:30:00'), (4, 5, 'Club Logo Sketch', 'Design', 45, 60, 3, '2026-03-03 14:00:00', 'done', '2026-03-03 09:00:00', '2026-03-03 13:15:00'), (5, 2, 'History Timeline', 'Homework', 30, 45, 4, '2026-03-03 17:00:00', 'done', '2026-03-03 12:00:00', '2026-03-03 16:20:00'), (6, 3, 'Library Book Return', 'Errand', 15, 30, 2, '2026-03-04 11:00:00', 'done', '2026-03-04 09:30:00', '2026-03-04 10:40:00'), (7, 4, 'Print Lab Handouts', 'Errand', 20, 30, 5, '2026-03-04 12:00:00', 'late', '2026-03-04 10:00:00', NULL), (8, 5, 'Python Quiz Helper', 'Coding', 50, 90, 4, '2026-03-04 10:00:00', 'taken', '2026-03-04 08:00:00', NULL);",
    "INSERT INTO requests (id, vendor_id, kind, item_id, new_name, new_price, new_shop, status) VALUES (1, 7, 'edit_price', 2, 'Tea', 12, 'Canteen', 'pending'), (2, 8, 'add_item', NULL, 'Marker', 18, 'Stationary', 'pending');"
  ].join('\n');

  function getSeedSql(labConfig) {
    if (!labConfig) return SCHOOL_SHOP_SEED_SQL;
    if (labConfig.seedSql) {
      return Array.isArray(labConfig.seedSql) ? labConfig.seedSql.join('\n') : String(labConfig.seedSql);
    }
    if (labConfig.useCanonicalSeed) return SCHOOL_SHOP_SEED_SQL;
    return SCHOOL_SHOP_SEED_SQL;
  }

  function resolveUrlMap(labConfig) {
    var map = (labConfig && labConfig.urlMap) || (labConfig && labConfig.jinjaContext && labConfig.jinjaContext.url_map) || {
      shop: '/shop',
      work_board: '/works',
      works: '/works',
      analytics: '/analytics',
      login: '/login',
      'shop.catalog': '/shop/catalog',
      'works.board': '/works/board',
      'analytics.dashboard': '/analytics'
    };
    return function (endpoint, kwargs) {
      if (endpoint === 'static') return '/static/' + ((kwargs && kwargs.filename) || '');
      if (Object.prototype.hasOwnProperty.call(map, endpoint)) return map[endpoint];
      return '/' + String(endpoint || '').replace(/\./g, '/');
    };
  }

  function runStepPreview(step, code, customReq) {
    var sandbox = root.StudySandbox;
    var cfg = step.labConfig || {};
    var mode = step.labMode || 'flask-http';
    var editorLang = step.editorLang || (mode === 'sqlite-analytics' ? 'sql' : (mode === 'htmx' ? 'html' : 'python'));

    if (mode === 'sqlite-analytics' || editorLang === 'sql') {
      var db = sandbox.createSqliteEngine();
      try {
        var seed = getSeedSql(cfg);
        if (seed) db.runScript(seed);
        var results = db.runScript(code || '');
        var lastSelect = null;
        for (var i = results.length - 1; i >= 0; i--) {
          if (results[i] && results[i].type === 'select') {
            lastSelect = results[i];
            break;
          }
        }
        return {
          mode: 'sqlite-analytics',
          ok: true,
          error: null,
          results: results,
          lastSelect: lastSelect,
          schema: db.getSchemaSnapshot()
        };
      } catch (err) {
        return {
          mode: 'sqlite-analytics',
          ok: false,
          error: err.message,
          results: [],
          lastSelect: null,
          schema: db.getSchemaSnapshot()
        };
      }
    }

    if (mode === 'htmx') {
      var sim = sandbox.createHtmxSimulator(cfg.htmxScenario || 'shop-buy-row', code || '');
      var cfgStatus = sim.validateConfig();
      return {
        mode: 'htmx',
        ok: true,
        error: null,
        simulator: sim,
        configValid: cfgStatus.ok,
        configReason: cfgStatus.reason
      };
    }

    // Jinja2 template step inside flask-http mode
    if (editorLang === 'jinja' || cfg.renderTemplateMode) {
      try {
        var ctx = Object.assign({}, cfg.templateContext || cfg.context || cfg.jinjaContext || {});
        var extras = Object.assign({}, cfg.extraFiles || cfg.templates || cfg.extraTemplates || {});
        var rendered = sandbox.renderJinja(code || '', ctx, extras, {
          url_for: resolveUrlMap(cfg),
          flashes: cfg.flashes || [],
          session: cfg.session || {}
        });
        return {
          mode: 'jinja',
          ok: true,
          error: null,
          html: rendered
        };
      } catch (jErr) {
        return {
          mode: 'jinja',
          ok: false,
          error: jErr.message,
          html: ''
        };
      }
    }

    // Python Flask route step
    try {
      var seedSql = cfg.seedSql || cfg.useCanonicalSeed ? getSeedSql(cfg) : '';
      var tplFiles = Object.assign({}, cfg.extraFiles || {}, cfg.templates || {});
      var app = sandbox.compileFlaskApp(code || '', tplFiles, seedSql);
      var req = customReq || cfg.defaultRequest || {
        method: cfg.defaultMethod || 'GET',
        path: cfg.defaultPath || '/',
        headers: cfg.defaultHeaders || {}
      };
      if (req.session) app.setSession(req.session);
      var res = app.request(req.method || 'GET', req.path || '/', req.form || {}, req.headers || {}, { noFollow: Boolean(req.noFollow) });
      return {
        mode: 'flask-http',
        ok: true,
        error: null,
        response: res,
        routes: app.getRoutes()
      };
    } catch (fErr) {
      return {
        mode: 'flask-http',
        ok: false,
        error: fErr.message,
        response: null,
        routes: []
      };
    }
  }

  function stripLineCommentOutsideStrings(src, lineToken, allowBlockComment) {
    var out = '';
    var inSingle = false;
    var inDouble = false;
    var len = src.length;
    for (var i = 0; i < len; i++) {
      var ch = src[i];
      var next = i + 1 < len ? src[i + 1] : '';
      if (inSingle) {
        out += ch;
        if (ch === '\\' && next) {
          out += next;
          i++;
        } else if (ch === "'") {
          if (lineToken === '--' && next === "'") {
            out += next;
            i++;
          } else {
            inSingle = false;
          }
        }
        continue;
      }
      if (inDouble) {
        out += ch;
        if (ch === '\\' && next) {
          out += next;
          i++;
        } else if (ch === '"') {
          inDouble = false;
        }
        continue;
      }
      if (ch === "'") {
        inSingle = true;
        out += ch;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        out += ch;
        continue;
      }
      if (allowBlockComment && ch === '/' && next === '*') {
        i += 2;
        while (i < len && !(src[i] === '*' && src[i + 1] === '/')) {
          if (src[i] === '\n') out += '\n';
          i++;
        }
        i++;
        continue;
      }
      if (lineToken === '--' && ch === '-' && next === '-') {
        while (i < len && src[i] !== '\n') i++;
        if (i < len && src[i] === '\n') out += '\n';
        continue;
      }
      if (lineToken === '#' && ch === '#') {
        while (i < len && src[i] !== '\n') i++;
        if (i < len && src[i] === '\n') out += '\n';
        continue;
      }
      out += ch;
    }
    return out;
  }

  function stripCommentsForPattern(code, step) {
    var raw = String(code || '');
    var mode = step.labMode || 'flask-http';
    var lang = step.editorLang || (mode === 'sqlite-analytics' ? 'sql' : (mode === 'htmx' ? 'html' : 'python'));
    if (mode === 'htmx' || lang === 'html' || lang === 'jinja') {
      return raw.replace(/<!--[\s\S]*?-->/g, '').replace(/\{#[\s\S]*?#\}/g, '');
    }
    if (mode === 'sqlite-analytics' || lang === 'sql') {
      return stripLineCommentOutsideStrings(raw, '--', true);
    }
    if (lang === 'python') {
      return stripLineCommentOutsideStrings(raw, '#', false);
    }
    return raw;
  }

  function evaluateStep(step, code) {
    var sandbox = root.StudySandbox;
    var cfg = step.labConfig || {};
    var checks = Array.isArray(step.checks) ? step.checks : [];
    var preview = runStepPreview(step, code);
    var seedSql = cfg.seedSql || cfg.useCanonicalSeed ? getSeedSql(cfg) : '';
    var tplFiles = Object.assign({}, cfg.extraFiles || {}, cfg.templates || {});
    var codeForPattern = stripCommentsForPattern(code, step);

    function runFreshFlaskCheck(chk, noFollow) {
      var app = sandbox.compileFlaskApp(code || '', tplFiles, seedSql);
      var reqObj = chk.request || {};
      var baseReq = cfg.defaultRequest || { method: cfg.defaultMethod || 'GET', path: cfg.defaultPath || '/', headers: cfg.defaultHeaders || {} };
      var method = chk.method || reqObj.method || baseReq.method || 'GET';
      var path = chk.path || reqObj.path || baseReq.path || '/';
      var form = chk.form || reqObj.form || baseReq.form || {};
      var hasOwnReq = Boolean(chk.method || chk.path || chk.request);
      var headers = chk.headers || reqObj.headers || (hasOwnReq ? {} : (baseReq.headers || {}));
      var sess = chk.session || reqObj.session || baseReq.session || null;
      if (sess) app.setSession(sess);
      var res = app.request(method, path, form, headers, { noFollow: Boolean(noFollow) });
      return { app: app, res: res };
    }

    var results = checks.map(function (chk) {
      var passed = false;
      var detail = '';
      try {
        var t = chk.type;
        if (t === 'codeMatches') {
          passed = new RegExp(chk.pattern, 'i').test(codeForPattern);
        } else if (t === 'codeExcludes') {
          passed = !new RegExp(chk.pattern, 'i').test(codeForPattern);
        } else if (t === 'sqlOk') {
          passed = Boolean(preview.ok && preview.lastSelect);
        } else if (t === 'sqlRowCount') {
          var rows = (preview.lastSelect && preview.lastSelect.rows) || [];
          var minOk = chk.min === undefined || rows.length >= chk.min;
          var maxOk = chk.max === undefined || rows.length <= chk.max;
          passed = Boolean(preview.ok && preview.lastSelect && minOk && maxOk);
          detail = 'rows=' + rows.length;
        } else if (t === 'sqlHasColumn') {
          var cols = (preview.lastSelect && preview.lastSelect.columns) || [];
          var wantCol = String(chk.column || chk.col || '').toLowerCase();
          passed = Boolean(preview.ok && cols.some(function (c) { return String(c).toLowerCase() === wantCol; }));
        } else if (t === 'sqlCellContains') {
          var cRows = (preview.lastSelect && preview.lastSelect.rows) || [];
          var colName = String(chk.column || chk.col || '').toLowerCase();
          var wantVal = String(chk.value !== undefined ? chk.value : chk.text).toLowerCase();
          passed = Boolean(preview.ok && cRows.some(function (r) {
            return Object.keys(r).some(function (k) {
              return k.toLowerCase() === colName && String(r[k]).toLowerCase().indexOf(wantVal) !== -1;
            });
          }));
        } else if (t === 'sqlAllRowsMatch') {
          var aRows = (preview.lastSelect && preview.lastSelect.rows) || [];
          var aCol = String(chk.column || chk.col || '').toLowerCase();
          var aExp = String(chk.expected).toLowerCase();
          passed = Boolean(preview.ok && aRows.length > 0 && aRows.every(function (r) {
            var matchedKey = Object.keys(r).find(function (k) { return k.toLowerCase() === aCol; });
            return matchedKey && String(r[matchedKey]).toLowerCase() === aExp;
          }));
        } else if (t === 'jinjaContains') {
          var wantJ = String(chk.text !== undefined ? chk.text : chk.value);
          passed = Boolean(preview.ok && String(preview.html || '').indexOf(wantJ) !== -1);
        } else if (t === 'jinjaExcludes') {
          var exclJ = String(chk.text !== undefined ? chk.text : chk.value);
          passed = Boolean(preview.ok && String(preview.html || '').indexOf(exclJ) === -1);
        } else if (t === 'flaskStatus') {
          var fr1 = runFreshFlaskCheck(chk, chk.expected === 302);
          passed = fr1.res.status === chk.expected;
          detail = 'HTTP ' + fr1.res.status;
        } else if (t === 'flaskBodyContains') {
          var fr2 = runFreshFlaskCheck(chk, false);
          var needle = String(chk.text !== undefined ? chk.text : chk.value);
          passed = String(fr2.res.html || '').indexOf(needle) !== -1;
        } else if (t === 'flaskBodyExcludes') {
          var fr3 = runFreshFlaskCheck(chk, false);
          var bad = String(chk.text !== undefined ? chk.text : chk.value);
          passed = String(fr3.res.html || '').indexOf(bad) === -1;
        } else if (t === 'flaskRedirect') {
          var fr4 = runFreshFlaskCheck(chk, true);
          var loc = fr4.res.redirectLocation || fr4.res.redirectedTo || '';
          passed = fr4.res.status === 302 && (!chk.location || loc === chk.location);
          detail = 'HTTP ' + fr4.res.status + ' -> ' + loc;
        } else if (t === 'flaskFlashContains') {
          var fr5 = runFreshFlaskCheck(chk, true);
          var fText = String(chk.text !== undefined ? chk.text : chk.value).toLowerCase();
          var flList = fr5.res.flashes || [];
          passed = flList.some(function (fl) {
            var msg = Array.isArray(fl) ? String(fl[1] || '') : String(fl || '');
            return msg.toLowerCase().indexOf(fText) !== -1;
          });
        } else if (t === 'flaskSessionEquals') {
          var fr6 = runFreshFlaskCheck(chk, true);
          passed = fr6.res.session && fr6.res.session[chk.key] == chk.expected;
        } else if (t === 'flaskSessionMissing') {
          var fr7 = runFreshFlaskCheck(chk, true);
          passed = !fr7.res.session || fr7.res.session[chk.key] === undefined;
        } else if (t === 'flaskDbNotEquals') {
          var fr8 = runFreshFlaskCheck(chk, true);
          var qRes = fr8.app.queryDb(chk.sql);
          var firstRow = qRes && qRes.rows && qRes.rows[0];
          var firstVal = firstRow ? Object.values(firstRow)[0] : null;
          passed = firstVal !== null && firstVal !== undefined && String(firstVal) !== String(chk.forbidden) && String(firstVal).length > 6;
        } else if (t === 'flaskJsonKey') {
          var fr9 = runFreshFlaskCheck(chk, false);
          passed = Boolean(fr9.res.json && fr9.res.json[chk.key] == chk.expected);
        } else if (t === 'htmxSimPass') {
          var simCheck = sandbox.createHtmxSimulator(cfg.htmxScenario || 'shop-buy-row', code || '');
          var vRes = simCheck.validateConfig();
          passed = Boolean(vRes.ok && simCheck.state.fullPageReloads === 0);
        }
      } catch (err) {
        passed = false;
        detail = err.message;
      }
      return {
        label: chk.label,
        passed: passed,
        detail: detail
      };
    });

    var allPassed = results.length > 0 && results.every(function (r) { return r.passed; });
    return {
      passed: allPassed,
      checks: results,
      preview: preview
    };
  }

  function renderAnalyticsChart(selectResult, chartConfig) {
    if (!selectResult || !selectResult.rows || !selectResult.rows.length) return '';
    var cols = selectResult.columns || [];
    if (cols.length < 2) return '';

    var labelCol = (chartConfig && chartConfig.labelCol && cols.indexOf(chartConfig.labelCol) !== -1)
      ? chartConfig.labelCol
      : cols[0];
    var valueCol = (chartConfig && chartConfig.valueCol && cols.indexOf(chartConfig.valueCol) !== -1)
      ? chartConfig.valueCol
      : cols.find(function (c) {
          return c !== labelCol && typeof selectResult.rows[0][c] === 'number';
        });
    if (!valueCol) return '';

    var items = selectResult.rows.slice(0, 10).map(function (r) {
      return {
        label: String(r[labelCol] === null || r[labelCol] === undefined ? '—' : r[labelCol]),
        value: Number(r[valueCol] || 0)
      };
    });
    var rawMax = Math.max.apply(null, items.map(function (it) { return it.value; }).concat([1]));
    var rough = rawMax * 1.1;
    var step = rough <= 10 ? 2 : Math.pow(10, Math.floor(Math.log10(rough))) / 2;
    var maxVal = Math.max(2, Math.ceil(rough / (step * 2)) * (step * 2));
    var chartType = (chartConfig && chartConfig.type) || 'bar';
    var title = (chartConfig && chartConfig.title) || (valueCol + ' by ' + labelCol);
    var esc = root.StudySandbox.escapeHtml;

    var W = 520, H = 198, padL = 44, padR = 18, padT = 30, padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var inner = '';

    // Subtle horizontal gridlines
    for (var g = 0; g <= 2; g++) {
      var gy = padT + (plotH * g) / 2;
      var gVal = Math.round(maxVal * (1 - g / 2));
      inner += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1" />';
      inner += '<text x="' + (padL - 6) + '" y="' + (gy + 3.5) + '" text-anchor="end" fill="var(--subtext0)" font-size="10" font-family="var(--font-mono)">' + gVal + '</text>';
    }

    if (chartType === 'line') {
      var stepX = items.length > 1 ? plotW / (items.length - 1) : plotW / 2;
      var pts = items.map(function (it, idx) {
        var x = padL + (items.length > 1 ? idx * stepX : plotW / 2);
        var y = padT + plotH - (it.value / maxVal) * plotH;
        return { x: x, y: y, label: it.label, value: it.value };
      });
      var polyStr = pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
      inner += '<polyline fill="none" stroke="var(--cyan)" stroke-width="2.6" stroke-linejoin="round" points="' + polyStr + '" />';
      pts.forEach(function (p) {
        inner += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5" fill="var(--brand)" stroke="var(--panel)" stroke-width="1.5" />';
        inner += '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 9).toFixed(1) + '" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="700" font-family="var(--font-mono)">' + p.value + '</text>';
        inner += '<text x="' + p.x.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="var(--subtext1)" font-size="10" font-family="var(--font-mono)">' + esc(p.label) + '</text>';
      });
    } else {
      var barSlot = plotW / items.length;
      var barW = Math.min(46, Math.max(18, barSlot * 0.62));
      items.forEach(function (it, idx) {
        var bh = Math.max(3, (it.value / maxVal) * plotH);
        var bx = padL + idx * barSlot + (barSlot - barW) / 2;
        var by = padT + plotH - bh;
        var fill = idx === 0 ? 'var(--cyan)' : 'var(--brand)';
        inner += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + fill + '" />';
        inner += '<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (by - 6).toFixed(1) + '" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="700" font-family="var(--font-mono)">' + it.value + '</text>';
        inner += '<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="var(--subtext1)" font-size="10" font-family="var(--font-sans)">' + esc(it.label.slice(0, 11)) + '</text>';
      });
    }

    return (
      '<div class="analytics-chart-card">' +
      '<div class="analytics-chart-head"><span>' + esc(title) + '</span><span class="chart-type-label">' + esc(chartType.toUpperCase()) + '</span></div>' +
      '<svg class="analytics-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '">' +
      inner +
      '</svg>' +
      '</div>'
    );
  }

  root.StudyLabs = {
    SCHOOL_SHOP_SEED_SQL: SCHOOL_SHOP_SEED_SQL,
    runStepPreview: runStepPreview,
    evaluateStep: evaluateStep,
    renderAnalyticsChart: renderAnalyticsChart
  };
})(typeof window !== 'undefined' ? window : globalThis);
