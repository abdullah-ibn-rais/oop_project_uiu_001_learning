/* ==========================================================================
   diagrams.js — 31 Bespoke Responsive Dracula HTML/CSS + SVG Connector Diagrams
   Zero fixed-pixel SVG text clipping · Zero raw \n in SVG <text> · Full EN + Polite বাংলা
   ========================================================================== */
(function (root) {
  'use strict';

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function arrow(label, tone, bidir) {
    var path = bidir
      ? '<path d="M5 12h14M9 8l-4 4 4 4M15 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M4 12h15M14 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    return '<div class="dg-arrow" data-tone="' + esc(tone || 'brand') + '" aria-hidden="true">'
      + (label ? '<span>' + esc(label) + '</span>' : '')
      + '<svg viewBox="0 0 24 24">' + path + '</svg>'
      + '</div>';
  }

  function forkConnector() {
    return '<svg class="dg-fork-connector" viewBox="0 0 440 24" preserveAspectRatio="none" aria-hidden="true">'
      + '<path d="M220 0v10M220 10H105v14M220 10h115v14" fill="none" stroke="var(--surface2)" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M100 18l5 6 5-6" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M330 18l5 6 5-6" fill="none" stroke="var(--red)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>';
  }

  function card(title, badge, body, note) {
    return '<div class="dg-card">'
      + '<div class="dg-head">'
      + '<span class="dg-title">' + esc(title) + '</span>'
      + (badge ? '<span class="dg-badge">' + esc(badge) + '</span>' : '')
      + '</div>'
      + body
      + (note ? '<div class="dg-note">' + esc(note) + '</div>' : '')
      + '</div>';
  }

  function node(kicker, title, sub, tone, code) {
    return '<div class="dg-node" data-tone="' + esc(tone || 'brand') + '">'
      + (kicker ? '<div class="dg-node-kicker"><span>' + esc(kicker) + '</span></div>' : '')
      + '<div class="dg-node-title">' + esc(title) + '</div>'
      + (sub ? '<div class="dg-node-sub">' + esc(sub) + '</div>' : '')
      + (code ? '<div class="dg-node-code">' + esc(code) + '</div>' : '')
      + '</div>';
  }

  function table(name, tone, cols) {
    var rows = cols.map(function (c) {
      var chips = (c.chips || []).map(function (ch) {
        return '<span class="dg-chip ' + esc(ch.cls || '') + '">' + esc(ch.text) + '</span>';
      }).join('');
      return '<div class="dg-col-row' + (c.hi ? ' is-hi' : '') + '">'
        + '<span class="dg-col-name">' + esc(c.name) + '</span>'
        + '<span class="dg-col-meta">' + chips + (c.type ? '<span class="dg-chip">' + esc(c.type) + '</span>' : '') + '</span>'
        + '</div>';
    }).join('');
    return '<div class="dg-table" data-tone="' + esc(tone || 'cyan') + '">'
      + '<div class="dg-table-name">' + esc(name) + '</div>'
      + rows
      + '</div>';
  }

  function envelope(head, status, tone, lines) {
    var body = lines.map(function (l) {
      return '<div class="dg-env-line' + (l.accent ? ' is-accent' : '') + '">' + esc(l.text) + '</div>';
    }).join('');
    return '<div class="dg-envelope" data-tone="' + esc(tone || 'cyan') + '">'
      + '<div class="dg-env-head"><span>' + esc(head) + '</span>' + (status ? '<span class="dg-chip">' + esc(status) + '</span>' : '') + '</div>'
      + '<div class="dg-env-body">' + body + '</div>'
      + '</div>';
  }

  function browser(url, slotsHtml) {
    return '<div class="dg-browser">'
      + '<div class="dg-browser-bar">'
      + '<div class="dg-dots"><span></span><span></span><span></span></div>'
      + '<div class="dg-browser-url">' + esc(url) + '</div>'
      + '</div>'
      + '<div class="dg-browser-body">' + slotsHtml + '</div>'
      + '</div>';
  }

  function slot(label, text, tone) {
    return '<div class="dg-slot" data-tone="' + esc(tone || 'cyan') + '">'
      + '<div class="dg-slot-label">' + esc(label) + '</div>'
      + '<div>' + esc(text) + '</div>'
      + '</div>';
  }

  function bars(items) {
    return '<div class="dg-bars">' + items.map(function (it) {
      return '<div class="dg-bar-row">'
        + '<span>' + esc(it.label) + '</span>'
        + '<div class="dg-bar-track"><div class="dg-bar-fill ' + esc(it.tone || '') + '" style="width:' + it.pct + '%"></div></div>'
        + '<span class="dg-bar-val">' + esc(it.val) + '</span>'
        + '</div>';
    }).join('') + '</div>';
  }

  var RENDERERS = {
    /* ==================== SQLITE MASTERY (PURE SQL) ==================== */
    'sql-01': function (bn) {
      return card(
        bn ? 'SQLite Schema ও Table Rules — ভুল ডেটা ঢোকার আগেই আটকায়' : 'SQLite Schema Guardrails — Stop Bad Data at the Gate',
        'Pure SQL',
        '<div class="dg-flow">'
          + node('1', bn ? 'নতুন INSERT' : 'Incoming INSERT', bn ? 'coins = -50 বা duplicate email' : 'coins = -50 or duplicate name', 'orange', "INSERT INTO users ...")
          + arrow(bn ? 'চেক' : 'CHECK', 'cyan')
          + table('users', 'green', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'username', type: 'TEXT', chips: [{ text: 'UQ', cls: 'uq' }, { text: 'NN', cls: 'nn' }] },
              { name: 'coins', type: 'INT', chips: [{ text: 'CHECK >= 0', cls: 'chk' }] },
              { name: 'status', type: 'TEXT', chips: [{ text: 'DEFAULT', cls: '' }] }
            ])
          + arrow(bn ? 'ফলাফল' : 'RESULT', 'green')
          + node('2', bn ? 'সঠিক হলে Save' : 'Valid → Saved', bn ? 'নিয়ম ভাঙলে SQLite নিজেই বাতিল করে' : 'Bad rows rejected automatically', 'pink', 'PRAGMA table_info(users);')
        + '</div>',
        bn ? 'শক্ত টেবিল নিয়ম থাকলে যেকোনো ভুল query থেকেও আপনার ডেটাবেস সুরক্ষিত থাকে।' : 'Strict column constraints protect your database even if an application query makes a mistake.'
      );
    },

    'sql-02': function (bn) {
      return card(
        bn ? 'একটা SELECT query কোন ক্রমে কাজ করে' : 'SQL Clause Pipeline (Filter → Sort → Page)',
        'CRUD',
        '<div class="dg-flow">'
          + node('FROM', bn ? 'পুরো টেবিল' : 'All Rows', bn ? 'items টেবিলের সব ডেটা' : 'Every row in items', 'brand', 'FROM items')
          + arrow('', 'brand')
          + node('WHERE', bn ? 'ছাঁকনি' : 'Filter', bn ? 'NULL-এর জন্য IS NULL, অংশের জন্য LIKE' : 'LIKE, IN, IS NULL', 'cyan', "WHERE name LIKE '%tea%'")
          + arrow('', 'cyan')
          + node('ORDER BY', bn ? 'সাজানো' : 'Sort', bn ? 'দাম কম→বেশি বা বেশি→কম' : 'ASC or DESC', 'green', 'ORDER BY price DESC')
          + arrow('', 'green')
          + node('LIMIT', bn ? 'পৃষ্ঠা ভাগ' : 'Paginate', bn ? 'প্রথম ৫টা বা পরের ৫টা' : 'Top N + OFFSET', 'orange', 'LIMIT 5 OFFSET 0')
        + '</div>'
        + '<div class="dg-split">'
          + node(bn ? 'বিপদ' : 'Danger', bn ? 'WHERE ছাড়া UPDATE/DELETE' : 'Unscoped UPDATE / DELETE', bn ? 'সব row একসাথে মুছে বা বদলে যেতে পারে!' : 'Silently overwrites or wipes every row', 'red', 'DELETE FROM items;')
          + node(bn ? 'নিরাপদ' : 'Guarded', bn ? 'শর্তসহ নিরাপদ পরিবর্তন' : 'Strict WHERE Guard', bn ? 'stock >= 1 থাকলে তবেই ১টা কমবে' : 'Only changes row when stock >= 1', 'green', 'WHERE id = 1 AND stock >= 1')
        + '</div>'
      );
    },

    'sql-03': function (bn) {
      return card(
        bn ? 'Relational Schema: Primary Key ও Foreign Key সংযোগ' : 'Relational Schema: Primary Key → Foreign Key Links',
        'PRAGMA FK = ON',
        '<div class="dg-er-3">'
          + table('users', 'cyan', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'username', type: 'TEXT', chips: [{ text: 'UQ', cls: 'uq' }] },
              { name: 'coins', type: 'INT', chips: [{ text: '>= 0', cls: 'chk' }] }
            ])
          + '<div class="dg-rel-badge"><span class="dg-rel-h">1 ─── N</span><span class="dg-rel-v" aria-hidden="true">↓ 1 : N</span><span class="dg-chip fk">FK</span></div>'
          + table('sales', 'pink', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'user_id', type: 'INT', hi: true, chips: [{ text: 'FK', cls: 'fk' }] },
              { name: 'item_id', type: 'INT', hi: true, chips: [{ text: 'FK', cls: 'fk' }] },
              { name: 'unit_price', type: 'INT', chips: [{ text: 'NN', cls: 'nn' }] }
            ])
          + '<div class="dg-rel-badge"><span class="dg-rel-h">N ─── 1</span><span class="dg-rel-v" aria-hidden="true">↓ N : 1</span><span class="dg-chip fk">FK</span></div>'
          + table('items', 'green', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'name', type: 'TEXT', chips: [{ text: 'NN', cls: 'nn' }] },
              { name: 'price', type: 'INT', chips: [{ text: '>= 0', cls: 'chk' }] }
            ])
        + '</div>',
        bn ? 'মনে রাখবেন: SQLite-এ ডিফল্টভাবে Foreign Key বন্ধ থাকে — প্রতিটা session-এ PRAGMA foreign_keys = ON দিন।' : 'Important: SQLite keeps Foreign Keys OFF by default — run PRAGMA foreign_keys = ON on each connection.'
      );
    },

    'sql-04': function (bn) {
      return card(
        bn ? 'INNER JOIN বনাম LEFT JOIN — কোন row থাকবে?' : 'INNER JOIN vs LEFT JOIN — Exact Row Matching',
        'JOIN',
        '<div class="dg-split">'
          + '<div class="dg-join-box">'
            + '<div class="dg-node-kicker" style="color:var(--green)"><span>INNER JOIN</span></div>'
            + '<div class="dg-join-pair is-match"><span>Rafi (id=1)</span><span>↔</span><span>Burger</span></div>'
            + '<div class="dg-join-pair is-match"><span>Nadia (id=2)</span><span>↔</span><span>Tea</span></div>'
            + '<div class="dg-join-pair is-drop"><span>Tanvir (id=3)</span><span>×</span><span>' + (bn ? 'বাদ পড়বে' : 'dropped') + '</span></div>'
          + '</div>'
          + '<div class="dg-join-box">'
            + '<div class="dg-node-kicker" style="color:var(--orange)"><span>LEFT JOIN + COALESCE</span></div>'
            + '<div class="dg-join-pair is-match"><span>Rafi (id=1)</span><span>↔</span><span>Burger</span></div>'
            + '<div class="dg-join-pair is-match"><span>Nadia (id=2)</span><span>↔</span><span>Tea</span></div>'
            + '<div class="dg-join-pair is-null"><span>Tanvir (id=3)</span><span>→</span><span>NULL → 0</span></div>'
          + '</div>'
        + '</div>',
        bn ? 'যার কোনো sale হয়নি তাকেও রিপোর্টে রাখতে চাইলে LEFT JOIN + COALESCE(..., 0) ব্যবহার করুন।' : 'Use LEFT JOIN + COALESCE(..., 0) whenever zero-activity users or items must still appear.'
      );
    },

    'sql-05': function (bn) {
      return card(
        bn ? 'WHERE, GROUP BY আর HAVING — কোনটা কখন চলে' : 'Aggregation Pipeline: WHERE → GROUP BY → HAVING',
        'Analytics SQL',
        '<div class="dg-flow">'
          + node('1', 'WHERE', bn ? 'গ্রুপ করার আগে এক-একটা row ছাঁকে' : 'Filters individual rows BEFORE grouping', 'cyan', "WHERE qty > 0")
          + arrow('', 'cyan')
          + node('2', 'GROUP BY', bn ? 'একই shop বা category-কে ঝুড়িতে রাখে' : 'Buckets matching rows together', 'brand', 'GROUP BY shop')
          + arrow('', 'brand')
          + node('3', 'SUM / COUNT / AVG', bn ? 'প্রতিটা ঝুড়ির যোগফল ও গড় বের করে' : 'Computes totals & CASE WHEN counts', 'green', 'SUM(total) AS rev')
          + arrow('', 'green')
          + node('4', 'HAVING', bn ? 'গ্রুপ হয়ে যাওয়ার পর শর্ত বসায়' : 'Filters grouped buckets AFTER math', 'orange', 'HAVING rev >= 100')
        + '</div>'
        + bars([
            { label: 'Canteen', pct: 86, val: '430', tone: 'green' },
            { label: 'Stationary', pct: 48, val: '240', tone: 'cyan' },
            { label: 'Library', pct: 24, val: '120', tone: 'pink' }
          ])
      );
    },

    'sql-06': function (bn) {
      return card(
        bn ? 'ISO-8601 তারিখ থেকে strftime() দিয়ে অংশ কেটে আনা' : 'ISO-8601 Timestamp Slicer — strftime(format, col)',
        'FORMAT FIRST',
        '<div class="dg-ruler">'
          + '<div class="dg-slice" data-tone="brand"><span class="dg-slice-val">2026</span><span class="dg-slice-fmt">%Y</span><span class="dg-slice-lbl">' + (bn ? 'বছর' : 'Year') + '</span></div>'
          + '<div class="dg-url-sep">-</div>'
          + '<div class="dg-slice" data-tone="cyan"><span class="dg-slice-val">12</span><span class="dg-slice-fmt">%m</span><span class="dg-slice-lbl">' + (bn ? 'মাস' : 'Month') + '</span></div>'
          + '<div class="dg-url-sep">-</div>'
          + '<div class="dg-slice" data-tone="green"><span class="dg-slice-val">21</span><span class="dg-slice-fmt">%d</span><span class="dg-slice-lbl">' + (bn ? 'দিন' : 'Day') + '</span></div>'
          + '<div class="dg-url-sep dg-url-sep-space" aria-label="space">␣</div>'
          + '<div class="dg-slice" data-tone="orange"><span class="dg-slice-val">14</span><span class="dg-slice-fmt">%H</span><span class="dg-slice-lbl">' + (bn ? 'ঘণ্টা' : 'Hour') + '</span></div>'
          + '<div class="dg-url-sep">:</div>'
          + '<div class="dg-slice" data-tone="pink"><span class="dg-slice-val">35</span><span class="dg-slice-fmt">%M</span><span class="dg-slice-lbl">' + (bn ? 'মিনিট' : 'Min') + '</span></div>'
        + '</div>'
        + '<div class="dg-split">'
          + node(bn ? 'মাসিক রিপোর্ট' : 'Monthly Trend', "strftime('%Y-%m', created_at)", '→ 2026-12', 'cyan')
          + node(bn ? 'টেক্সট জোড়া দেওয়া' : 'String Concat (||)', "shop || ': ' || name", bn ? 'SQLite-এ + নয়, || লাগে' : 'Use || in SQLite, not +', 'orange')
        + '</div>'
      );
    },

    'sql-07': function (bn) {
      return card(
        bn ? 'Atomic SQL Transaction — সব হবে, নাহলে কিছুই না' : 'Atomic SQL Transaction — All-or-Nothing Execution',
        'ACID · Pure SQL',
        '<div class="dg-fork">'
          + '<div class="dg-fork-root">'
            + node('BEGIN;', bn ? '৩টা SQL কাজ এক গ্রুপে' : '3-Step Purchase Inside One Group', bn ? 'coin কাটা → stock কমানো (WHERE stock >= 1) → sales row যোগ করা' : 'Deduct coins → Decrement stock (WHERE stock >= 1) → Insert sale row', 'brand', 'BEGIN; UPDATE users ...; UPDATE items ...; INSERT INTO sales ...;')
          + '</div>'
          + forkConnector()
          + '<div class="dg-fork-legs">'
            + node('COMMIT;', bn ? 'সব ধাপ সফল → স্থায়ী Save' : 'All Steps OK → Permanent Save', bn ? 'একসাথে ডেটাবেসে পাকা হয়ে সেভ হয়' : 'All 3 writes appear together at once', 'green', 'COMMIT;')
            + node('ROLLBACK;', bn ? 'ভুল হলে → পুরোটা বাতিল' : 'Any Error → Undo Everything', bn ? 'coin, stock, sales সব আগের অবস্থায় ফিরে যায়' : 'Coins, stock & sales stay untouched', 'red', 'ROLLBACK;')
          + '</div>'
        + '</div>',
        bn ? 'SAVEPOINT দিয়ে বড় transaction-এর মাঝখানে বুকমার্ক রেখে শুধু পরের ভুল অংশটুকুও ফিরিয়ে নিতে পারবেন।' : 'Use SAVEPOINT to place a checkpoint mid-transaction and roll back just one step safely.'
      );
    },

    /* ==================== BACKEND FUNDAMENTALS ==================== */
    'be-01': function (bn) {
      return card(
        bn ? 'ওয়েব অ্যাপ কীভাবে কাজ করে: Client ↔ Server ↔ Database' : 'Three-Tier Web Architecture: Client ↔ Server ↔ Database',
        'localhost:5000',
        '<div class="dg-flow">'
          + node(bn ? 'Frontend / ব্রাউজার' : 'Client (Browser)', bn ? 'আপনার Chrome / ফোন' : 'Chrome / Phone UI', bn ? 'HTML/CSS দেখায়, ক্লিক পাঠায় (অবিশ্বস্ত)' : 'Renders HTML/CSS, sends clicks (untrusted)', 'cyan', 'http://127.0.0.1:5000/shop')
          + arrow('HTTP', 'brand', true)
          + node(bn ? 'Backend / সার্ভার' : 'Backend (Flask)', bn ? 'Python লজিক ও নিরাপত্তা' : 'Trusted Python Gatekeeper', bn ? 'দরজা নম্বর :5000-এ শুনে নিয়ম চেক করে' : 'Listens on port :5000, checks rules & auth', 'pink', '@app.route("/shop")')
          + arrow('SQL', 'green', true)
          + node(bn ? 'Database / ফাইল' : 'Database (SQLite)', 'school_shop.db', bn ? 'ব্রাউজার এখানে সরাসরি ঢুকতে পারে না' : 'Safely locked on server disk only', 'green', 'SELECT * FROM items;')
        + '</div>'
        + '<div class="dg-steps">'
          + '<div class="dg-step-pill" data-tone="cyan"><span class="dg-step-num">1</span><span>' + (bn ? 'বাটনে ক্লিক' : 'User clicks button') + '</span></div>'
          + '<div class="dg-step-pill" data-tone="brand"><span class="dg-step-num">2</span><span>' + (bn ? 'HTTP Request যায়' : 'Browser sends HTTP request') + '</span></div>'
          + '<div class="dg-step-pill" data-tone="pink"><span class="dg-step-num">3</span><span>' + (bn ? 'Flask ফাংশন চলে' : 'Flask runs Python check') + '</span></div>'
          + '<div class="dg-step-pill" data-tone="green"><span class="dg-step-num">4</span><span>' + (bn ? 'SQLite ডেটা আপডেট' : 'SQLite reads/writes data') + '</span></div>'
          + '<div class="dg-step-pill" data-tone="orange"><span class="dg-step-num">5</span><span>' + (bn ? 'HTTP Response ফেরে' : 'Server returns HTTP reply') + '</span></div>'
          + '<div class="dg-step-pill" data-tone="cyan"><span class="dg-step-num">6</span><span>' + (bn ? 'স্ক্রিন আপডেট হয়' : 'Browser updates the screen') + '</span></div>'
        + '</div>'
      );
    },

    'be-02': function (bn) {
      return card(
        bn ? 'URL-এর ৫টা অংশ ও HTTP Request/Response খাম' : 'URL Anatomy (5 Parts) & HTTP Request / Response Envelopes',
        'HTTP/1.1',
        '<div class="dg-url-bar">'
          + '<div class="dg-url-seg" data-tone="brand"><span class="dg-url-val">http</span><span class="dg-url-lbl">' + (bn ? 'Scheme' : 'Scheme') + '</span></div>'
          + '<div class="dg-url-sep">://</div>'
          + '<div class="dg-url-seg" data-tone="cyan"><span class="dg-url-val">127.0.0.1</span><span class="dg-url-lbl">' + (bn ? 'Host' : 'Host') + '</span></div>'
          + '<div class="dg-url-sep">:</div>'
          + '<div class="dg-url-seg" data-tone="pink"><span class="dg-url-val">5000</span><span class="dg-url-lbl">' + (bn ? 'Port' : 'Port') + '</span></div>'
          + '<div class="dg-url-seg" data-tone="green"><span class="dg-url-val">/search</span><span class="dg-url-lbl">' + (bn ? 'Path' : 'Path') + '</span></div>'
          + '<div class="dg-url-seg" data-tone="orange"><span class="dg-url-val">?q=burger</span><span class="dg-url-lbl">' + (bn ? 'Query' : 'Query') + '</span></div>'
        + '</div>'
        + '<div class="dg-split">'
          + envelope(bn ? 'REQUEST (ব্রাউজার → Flask)' : 'REQUEST (Browser → Flask)', 'GET', 'cyan', [
              { text: 'GET /search?q=burger HTTP/1.1', accent: true },
              { text: 'Host: 127.0.0.1:5000' },
              { text: 'Accept: text/html' }
            ])
          + envelope(bn ? 'RESPONSE (Flask → ব্রাউজার)' : 'RESPONSE (Flask → Browser)', '200 OK', 'green', [
              { text: 'HTTP/1.1 200 OK', accent: true },
              { text: 'Content-Type: text/html; charset=utf-8' },
              { text: '<h1>Burger — 30 coins</h1>' }
            ])
        + '</div>',
        bn ? 'Status পরিবার: 2xx = সফল · 3xx = redirect · 4xx = আপনার request-এ ভুল · 5xx = সার্ভার কোডে crash।' : 'Status families: 2xx OK · 3xx Redirect · 4xx Client mistake · 5xx Server bug/crash.'
      );
    },

    'be-03': function (bn) {
      return card(
        bn ? 'Flask URL Map: ঠিক URL-এ ঠিক Python ফাংশন চালানো' : 'Flask URL Map — Routing Requests to Python Functions',
        'app.py',
        '<div class="dg-tree">'
          + '<div class="dg-tree-root">'
            + node('Flask', bn ? 'আগত HTTP Request' : 'Incoming HTTP Request', bn ? 'Method + Path মিলিয়ে দেখে' : 'Matches HTTP Method + URL Pattern', 'brand', 'GET /greet/Rafi · POST /notes')
          + '</div>'
          + '<div class="dg-tree-branches">'
            + node('Static', '/about', bn ? 'নির্দিষ্ট পেজ দেখায়' : 'Exact fixed URL match', 'cyan', 'def about():')
            + node('Dynamic', '/greet/<name>', bn ? 'URL থেকে মান নেয়' : 'Captures variable into Python', 'pink', 'def greet(name):')
            + node('POST', '/notes', bn ? 'একই path, আলাদা method' : 'Same path, distinct verb', 'green', 'def add_note():')
          + '</div>'
        + '</div>'
        + '<div class="dg-grid-4">'
          + node('Entry', 'app.py', bn ? 'route ও Flask app' : 'Routes & startup', 'brand')
          + node('Private', 'templates/', bn ? 'Jinja2 HTML ফাইল' : 'Jinja2 HTML files', 'cyan')
          + node('Public', 'static/', bn ? 'CSS, JS, ছবি' : 'Public CSS/JS/img', 'orange')
          + node('Locked', 'school_shop.db', bn ? 'কখনো static/-এ নয়!' : 'NEVER in static/!', 'red')
        + '</div>'
      );
    },

    'be-04': function (bn) {
      return card(
        bn ? 'Stateless HTTP, Cookie Wristband এবং HTML বনাম JSON' : 'Stateless HTTP, Session Cookie Loop & HTML vs JSON',
        'Cookies & API',
        '<div class="dg-flow">'
          + node('1', 'POST /login/Rafi', bn ? 'প্রথমবার পরিচয় যাচাই' : 'Proves identity once', 'cyan', 'session["user"] = "Rafi"')
          + arrow('Set-Cookie', 'pink')
          + node('2', bn ? 'ব্রাউজার Cookie রাখে' : 'Browser Stores Cookie', bn ? 'সাইন করা ছোট wristband' : 'Signed ~4KB cookie', 'pink', 'Cookie: session=eyJ...')
          + arrow('Cookie', 'green')
          + node('3', 'GET /whoami', bn ? 'পরের ক্লিকেই চিনে নেয়' : 'Recognized automatically', 'green', 'User: Rafi')
        + '</div>'
        + '<div class="dg-split">'
          + envelope(bn ? 'HTML উত্তর (ব্রাউজারের জন্য)' : 'HTML Reply (For Browsers)', 'text/html', 'orange', [
              { text: '<h1>Burger — 30 coins</h1>', accent: true },
              { text: bn ? 'মানুষ সরাসরি স্ক্রিনে পড়ে' : 'Styled UI rendered in browser' }
            ])
          + envelope(bn ? 'JSON উত্তর (API / মোবাইল অ্যাপ)' : 'JSON Reply (For Apps / JS)', 'application/json', 'cyan', [
              { text: '{"item":"Burger","price":30}', accent: true },
              { text: 'return jsonify(...)' }
            ])
        + '</div>'
      );
    },

    /* ==================== PHASE 1 ==================== */
    'p1-01': function (bn) {
      return card(
        bn ? 'একটা giant "/" route ভেঙে পরিষ্কার Multi-Route Flask' : 'Replacing One Giant "/" Route With Clean Multi-Route Flask',
        'Phase 1 · Routing',
        '<div class="dg-split">'
          + node(bn ? 'আগে (v0)' : 'Before (v0)', '1 route: /', bn ? 'hidden action=... দিয়ে সব if/elif' : 'Hidden action input + giant if/elif maze', 'red', 'POST / (action=buy|work|admin)')
          + '<div class="dg-grid-3" style="grid-template-columns:1fr;gap:6px">'
            + node(bn ? 'পরে (পরিষ্কার)' : 'After (Clean)', 'GET /shop · GET /works', bn ? 'প্রতিটা ফিচারের আলাদা URL' : 'Bookmarkable, clear URLs & status codes', 'green', 'POST /works/create → 201 / 302')
          + '</div>'
        + '</div>'
      );
    },

    'p1-02': function (bn) {
      return card(
        bn ? 'SQLite Row → Jinja2 Auto-Escape → নিরাপদ HTML' : 'Database Rows → Jinja2 Safe Auto-Escaping Pipeline',
        'XSS Shield',
        '<div class="dg-flow">'
          + node('SQLite', 'sqlite3.Row', bn ? 'column নাম দিয়ে পড়া' : 'Access by row["name"]', 'cyan', 'SELECT name, price FROM items')
          + arrow('rows', 'brand')
          + node('Jinja2', 'render_template()', bn ? '<script> নিরাপদ টেক্সটে বদলে যায়' : 'Escapes <script> automatically', 'green', '{{ item["name"] }}')
          + arrow('HTML', 'orange')
          + node('Browser', bn ? 'নিরাপদ পেজ' : 'Safe Rendered UI', bn ? 'XSS অ্যাটাক আটকানো থাকে' : 'Zero injected JS executes', 'pink', '&lt;script&gt; shown as text')
        + '</div>'
      );
    },

    'p1-03': function (bn) {
      return card(
        bn ? 'Template Inheritance: একটা base.html সব পেজে' : 'Template Inheritance — One base.html Layout Everywhere',
        '{% extends %}',
        browser('http://127.0.0.1:5000/shop',
          slot('base.html · Navbar (Shared)', 'School Shop | url_for("shop") | url_for("works") | static/style.css', 'brand')
          + slot('{% block content %} (Changes per page)', bn ? 'shop.html / works.html / admin.html এখানে বসে' : 'shop.html, works.html, or admin.html drops in here', 'green')
          + slot('base.html · Footer (Shared)', bn ? 'কপি-পেস্ট ছাড়াই সব পেজে একই ডিজাইন' : 'Zero duplicated header/CSS across templates', 'orange')
        )
      );
    },

    /* ==================== PHASE 2 ==================== */
    'p2-01': function (bn) {
      return card(
        bn ? 'Post / Redirect / Get (PRG) — Refresh দিলে দুবার অর্ডার হয় না' : 'Post / Redirect / Get (PRG) — Stops Duplicate Purchases',
        '302 + flash()',
        '<div class="dg-flow">'
          + node('1', 'POST /items/1/buy', bn ? 'ফর্ম সাবমিট + coin কাটা' : 'Submit form & update SQLite', 'pink', 'flash("Bought Burger!")')
          + arrow('302', 'orange')
          + node('2', 'Redirect → /shop', bn ? 'ব্রাউজারকে নতুন GET করতে বলে' : 'Tells browser to load /shop', 'orange', 'Location: /shop')
          + arrow('GET', 'green')
          + node('3', '200 OK · /shop', bn ? 'flash একবার দেখিয়েই মুছে যায়' : 'Refresh only re-runs safe GET', 'green', 'get_flashed_messages()')
        + '</div>'
      );
    },

    'p2-02': function (bn) {
      return card(
        bn ? 'SQL Injection বন্ধ করার একমাত্র উপায়: ? Placeholder' : 'Parameterized SQL (?) — Data vs Code Separation',
        'Python sqlite3',
        '<div class="dg-split">'
          + node(bn ? 'ভুল (বিপদ)' : 'Vulnerable (f-string)', bn ? 'ইউজার ইনপুট SQL কোড হয়ে যায়' : 'User text gets parsed as SQL commands', 'red', 'f"WHERE name LIKE \'%{q}%\'"')
          + node(bn ? 'সঠিক (নিরাপদ)' : 'Safe (? Tuple)', bn ? 'ইনপুটকে শুধু সাধারণ ডেটা হিসেবে ধরে' : 'SQLite treats (f"%{q}%",) strictly as data', 'green', 'execute("... LIKE ?", (pat,))')
        + '</div>'
        + '<div class="dg-grid-3">'
          + node('Row', 'sqlite3.Row', bn ? 'row["name"] পড়ার সুবিধা' : 'Read columns by name', 'cyan')
          + node('TX', 'with connection:', bn ? 'অটো commit/rollback (close নয়!)' : 'Commits/rolls back (does NOT close)', 'brand')
          + node('Guard', 'rowcount == 0', bn ? 'স্টক না থাকলে 409 ফেরত দিন' : 'Out of stock → return 409', 'orange')
        + '</div>'
      );
    },

    'p2-03': function (bn) {
      return card(
        bn ? 'পুরো পেজ রিলোড নয় — শুধু ছোট HTML অংশ বদলান (HTMX)' : 'HTMX Partial Swap — Update One Card With Zero Page Reload',
        'hx-post / hx-swap',
        browser('http://127.0.0.1:5000/shop  ·  Full Reloads: 0',
          '<div class="dg-split">'
            + slot('Static Navbar & Sidebar', bn ? 'একদম নড়ে না, রিলোড হয় না' : 'Stays untouched in the DOM', 'brand')
            + slot('#item-row-1 (hx-target)', bn ? 'Flask শুধু এই 1টা <li> পাঠায়' : 'Flask returns ONLY this <li> snippet', 'green')
          + '</div>'
        )
        + '<div class="dg-flow">'
          + node('Click', 'hx-post="/items/1/buy"', bn ? 'বাটনে ক্লিক' : 'User clicks button', 'pink')
          + arrow('AJAX', 'cyan')
          + node('Flask', 'render_template("_item_row.html")', bn ? 'ছোট partial পাঠায়' : 'Returns tiny HTML fragment', 'cyan')
          + arrow('outerHTML', 'green')
          + node('DOM', '#item-row-1', bn ? 'শুধু ওই row বদলে যায়' : 'Swaps only that row instantly', 'green')
        + '</div>'
      );
    },

    /* ==================== PHASE 3 ==================== */
    'p3-01': function (bn) {
      return card(
        bn ? 'Password Hash + Signed Session + Flask g Object' : 'Secure Auth Flow: Hashing, Signed Cookie & Flask g',
        'Auth',
        '<div class="dg-flow">'
          + node('Signup', 'generate_password_hash', bn ? 'একমুখী হ্যাশ SQLite-এ সেভ' : 'Stores scrypt/pbkdf2 hash only', 'cyan', 'pbkdf2:sha256:...')
          + arrow('Login', 'brand')
          + node('Verify', 'check_password_hash', bn ? 'ঠিক হলে session["user_id"] সেভ' : 'Sets signed session["user_id"]', 'pink', 'Set-Cookie: session=...')
          + arrow('Next Click', 'green')
          + node('before_request', 'g.user', bn ? 'প্রতিটা request-এ ইউজার লোড' : 'Loads current user onto g', 'green', 'g.user["role"]')
        + '</div>'
      );
    },

    'p3-02': function (bn) {
      return card(
        bn ? 'Role Guard Decorator ও OOP User সাবক্লাস' : 'Authorization Decorator & Polymorphic Role Hierarchy',
        'RBAC',
        '<div class="dg-tree">'
          + '<div class="dg-tree-root">'
            + node('Base Class', 'class User', bn ? 'id, username, role, can_buy()' : 'Shared identity & auth guard', 'brand', '@login_required · @role_required')
          + '</div>'
          + '<div class="dg-tree-branches">'
            + node('Role', 'Student', bn ? 'কেনাকাটা ও work board' : 'Shops & takes works', 'cyan', 'AND user_id = ?')
            + node('Role', 'Vendor', bn ? 'শুধু নিজের shop-এর item' : 'Edits own shop items only', 'orange', 'AND shop = ?')
            + node('Role', 'Admin', bn ? 'Approve ও Analytics' : 'Approvals & full analytics', 'green', 'role == "admin"')
          + '</div>'
        + '</div>'
      );
    },

    'p3-03': function (bn) {
      return card(
        bn ? 'Debounced Live Search ও hx-confirm Delete' : 'Debounced Live Search (300ms) & Partial List Refresh',
        'HTMX UX',
        '<div class="dg-flow">'
          + node('Input', 'keyup changed delay:300ms', bn ? 'টাইপ থামার ৩০০ms পর request' : 'Waits 300ms after last key', 'cyan', 'hx-get="/shop/search"')
          + arrow('GET', 'brand')
          + node('Flask', 'LIKE ? param query', bn ? 'নিরাপদ SQL search' : 'Safe parameterized SQL search', 'pink', 'render "_item_list.html"')
          + arrow('innerHTML', 'green')
          + node('DOM', '#item-list', bn ? 'তালিকা সঙ্গে সঙ্গে বদলে যায়' : 'Updates list smoothly in place', 'green', 'hx-confirm before delete')
        + '</div>'
      );
    },

    'p3-04': function (bn) {
      return card(
        bn ? 'একটা HTMX Reply-তেই দুই জায়গা আপডেট (hx-swap-oob)' : 'Out-of-Band (OOB) Dual-Zone Swap in One Response',
        'HX-Request: true',
        browser('http://127.0.0.1:5000/shop  ·  1 Request → 2 Updates',
          '<div class="dg-split">'
            + slot('1) Main Target: #item-row-1', bn ? 'Stock 12 → 11 আপডেট হয়' : 'Row stock updates 12 → 11', 'cyan')
            + slot('2) OOB Target: #wallet-coins', bn ? 'hx-swap-oob="true" দিয়ে navbar-ও বদলায়' : 'Navbar coins update 150 → 120', 'green')
          + '</div>'
        ),
        bn ? 'HX-Request header দেখে Flask বুঝে নেয় পুরো পেজ পাঠাবে নাকি ছোট partial।' : 'Inspecting HX-Request lets one route serve full HTML to normal visits and fragments to HTMX.'
      );
    },

    /* ==================== PHASE 4 ==================== */
    'p4-01': function (bn) {
      return card(
        bn ? 'বিক্রির সময় দাম Snapshot রাখা (unit_price)' : 'Historical Price Snapshot Inside Relational sales Table',
        'FK + Snapshot',
        '<div class="dg-er">'
          + table('items', 'green', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'name', type: 'TEXT' },
              { name: 'price', type: 'INT', chips: [{ text: 'NOW 35', cls: 'nn' }] }
            ])
          + '<div class="dg-rel-badge"><span class="dg-rel-h">1 ─── N</span><span class="dg-rel-v" aria-hidden="true">↓ 1 : N</span><span class="dg-chip fk">snapshot</span></div>'
          + table('sales', 'pink', [
              { name: 'id', type: 'INT', hi: true, chips: [{ text: 'PK', cls: 'pk' }] },
              { name: 'item_id', type: 'INT', hi: true, chips: [{ text: 'FK', cls: 'fk' }] },
              { name: 'unit_price', type: 'INT', hi: true, chips: [{ text: 'THEN 30', cls: 'chk' }] }
            ])
        + '</div>',
        bn ? 'দাম পরে 30 থেকে 35 হলেও পুরনো sales রসিদের unit_price 30-ই থেকে যায়।' : 'Even when Burger changes from 30 to 35 later, past receipts keep their original unit_price = 30.'
      );
    },

    'p4-02': function (bn) {
      return card(
        bn ? 'Race Condition-মুক্ত Checkout: with connection: + rowcount' : 'Race-Safe Atomic Checkout Transaction',
        'Double-Click Safe',
        '<div class="dg-fork">'
          + '<div class="dg-fork-root">'
            + node('with connection:', bn ? 'একসাথে দুবার ক্লিক করলেও নিরাপদ' : 'Conditional UPDATE checks right inside SQL', 'brand', 'UPDATE items SET stock = stock - 1 WHERE id = ? AND stock >= 1')
          + '</div>'
          + forkConnector()
          + '<div class="dg-fork-legs">'
            + node('rowcount == 1', bn ? 'সফল → coin কাটো + sale save' : 'Reserved → Charge & Save Sale', bn ? 'ব্লক শেষে নিজেই COMMIT হয়' : 'Auto-COMMIT when block exits cleanly', 'green', '200 OK · Updated')
            + node('rowcount == 0', bn ? 'Stock নেই → rollback + 409' : 'Out of Stock → Rollback & 409', bn ? 'Exception/rollback-এ কোনো coin কাটে না' : 'No coins deducted, no fake sale', 'red', '409 Conflict')
          + '</div>'
        + '</div>'
      );
    },

    'p4-03': function (bn) {
      return card(
        bn ? 'Work Board Escrow: frozen_coins কীভাবে নিরাপদ থাকে' : 'Work Board Escrow Lifecycle (coins → frozen_coins → payout)',
        'State Machine',
        '<div class="dg-flow">'
          + node('Post', 'open', bn ? 'reward coin frozen_coins-এ আটকে যায়' : 'Moves reward → frozen_coins', 'cyan', 'poster_id != taker_id')
          + arrow('Take', 'brand')
          + node('Claim', 'taken', bn ? 'অন্য student কাজটা নেয়' : 'Another student claims work', 'orange', 'SET status="taken"')
          + arrow('Approve', 'green')
          + node('Pay', 'done', bn ? 'frozen_coins কমে worker-এ যায়' : 'Escrow released to worker', 'green', 'worker.coins += reward')
        + '</div>'
      );
    },

    'p4-04': function (bn) {
      return card(
        bn ? 'Deadline পার হলে Idempotent জরিমানা চেক' : 'Idempotent Deadline Check (Never Double-Charge Penalties)',
        'ISO-8601',
        '<div class="dg-fork">'
          + '<div class="dg-fork-root">'
            + node('check_late_works()', bn ? 'due_at < now এবং status="taken"?' : 'Compare ISO-8601 due_at < now', 'brand', "WHERE status = 'taken' AND due_at < ?")
          + '</div>'
          + forkConnector()
          + '<div class="dg-fork-legs">'
            + node(bn ? 'সময়ের মধ্যে' : 'On Time', bn ? 'কোনো জরিমানা নেই' : 'No penalty applied', bn ? 'স্বাভাবিকভাবে জমা দিতে পারে' : 'Student submits normally', 'green')
            + node(bn ? 'দেরি হয়েছে' : 'Late → Charge Once', 'status = "late_penalized"', bn ? 'পরের বার চললে আর কাটে না' : 'Second run matches 0 rows!', 'red')
          + '</div>'
        + '</div>'
      );
    },

    /* ==================== PHASE 5 ==================== */
    'p5-01': function (bn) {
      return card(
        bn ? 'কাঁচা রসিদ থেকে KPI ও Peak Hour রিপোর্ট' : 'Raw Sales Rows → GROUP BY KPIs & Peak Hours',
        'SUM / CASE WHEN',
        '<div class="dg-flow">'
          + node('Rows', 'sales (1,000+)', bn ? 'প্রতিটা বিক্রির সময় ও দাম' : 'Timestamp + qty + unit_price', 'cyan')
          + arrow('SQL', 'brand')
          + node('Aggregate', 'GROUP BY + CASE WHEN', bn ? 'একই query-তে সব গণনা' : 'Single-pass SQL aggregation', 'pink', "strftime('%H', created_at)")
          + arrow('KPIs', 'green')
          + bars([
              { label: '12:00 PM', pct: 92, val: '46', tone: 'orange' },
              { label: '01:00 PM', pct: 68, val: '34', tone: 'green' },
              { label: '04:00 PM', pct: 39, val: '19', tone: 'cyan' }
            ])
        + '</div>'
      );
    },

    'p5-02': function (bn) {
      return card(
        bn ? 'LEFT JOIN + COALESCE + HAVING দিয়ে শূন্য-বিক্রি আইটেম ধরা' : 'Spotting Zero-Sale Items With LEFT JOIN + COALESCE',
        'No Missing Zeros',
        '<div class="dg-join-box">'
          + '<div class="dg-join-pair is-match"><span>Burger</span><span>→</span><span>SUM = 420</span></div>'
          + '<div class="dg-join-pair is-match"><span>Tea</span><span>→</span><span>SUM = 180</span></div>'
          + '<div class="dg-join-pair is-null"><span>Ruler (0 sales)</span><span>→</span><span>COALESCE(NULL, 0) = 0</span></div>'
        + '</div>'
      );
    },

    'p5-03': function (bn) {
      return card(
        bn ? 'Flask → |tojson → Chart + HTMX Filter Panel' : 'Live Analytics Dashboard Pipeline (|tojson + HTMX Filter)',
        'Zero Reload',
        '<div class="dg-flow">'
          + node('Filter', '<select hx-get>', bn ? 'মাস বা shop বদলান' : 'User picks range / shop', 'orange')
          + arrow('GET', 'cyan')
          + node('Flask', 'analytics_panel()', bn ? 'SQL aggregate করে partial বানায়' : 'Passes dicts via |tojson', 'brand', '{{ labels | tojson }}')
          + arrow('Swap', 'green')
          + node('Browser', '#analytics-panel', bn ? 'KPI ও চার্ট সাথে সাথে আপডেট' : 'KPIs & chart re-render live', 'green')
        + '</div>'
      );
    },

    /* ==================== PHASE 6 ==================== */
    'p6-01': function (bn) {
      return card(
        bn ? 'বড় Flask অ্যাপকে Blueprints-এ ভাগ করা' : 'Scaling Flask With App Factory & Blueprints',
        'create_app()',
        '<div class="dg-tree">'
          + '<div class="dg-tree-root">'
            + node('Factory', 'create_app()', bn ? 'register_blueprint() দিয়ে জোড়া লাগে' : 'Registers modular mini-apps cleanly', 'brand', 'app.register_blueprint(...)')
          + '</div>'
          + '<div class="dg-tree-branches cols-4">'
            + node('BP', 'auth.py', '/login · /register', 'cyan')
            + node('BP', 'shop.py', '/shop · /items', 'green')
            + node('BP', 'works.py', '/works · /claim', 'orange')
            + node('BP', 'analytics.py', '/analytics · /api', 'pink')
          + '</div>'
        + '</div>'
      );
    },

    'p6-02': function (bn) {
      return card(
        bn ? 'Validation ও Custom Error Handler — 500 Crash আটকানো' : 'Safe Validation Funnel & Custom Error Handlers',
        '400 / 404 / 500',
        '<div class="dg-flow">'
          + node('Input', 'request.form', bn ? 'খারাপ সংখ্যা বা খালি টেক্সট' : 'Raw text from browser', 'orange')
          + arrow('try/int', 'cyan')
          + node('Check', 'ValueError / Range', bn ? 'ভুল হলে 400 ফিরিয়ে দেয়' : 'Rejects early with 400', 'pink', 'price <= 0 → 400')
          + arrow('SQL', 'green')
          + node('Guard', '@errorhandler', bn ? 'ব্যবহারকারীকে পরিষ্কার পেজ দেখায়' : 'Friendly 404/500, no stack leak', 'green')
        + '</div>'
      );
    },

    'p6-03': function (bn) {
      return card(
        bn ? 'Production Security ও Deployment স্তর' : 'Production Readiness: Secrets, CSRF, JSON API & WSGI',
        'Deploy Safe',
        '<div class="dg-grid-4">'
          + node('1', 'os.environ', bn ? 'SECRET_KEY কোডে নয়' : 'Secrets outside Git', 'yellow', 'SECRET_KEY')
          + node('2', 'CSRF Token', bn ? 'নকল POST আটকায়' : 'Blocks forged POSTs', 'pink', 'X-CSRF-Token')
          + node('3', 'jsonify()', bn ? 'অন্য অ্যাপের জন্য API' : 'Clean API contract', 'cyan', '/api/v1/items')
          + node('4', 'Gunicorn', bn ? 'debug=False লাইভ সার্ভার' : 'debug=False in prod', 'green', 'WSGI Server')
        + '</div>'
      );
    }
  };

  function render(diagramId, lang) {
    var fn = RENDERERS[diagramId];
    if (!fn) {
      return card('Concept Flow', diagramId, node('Diagram', diagramId, 'Visual overview for this lesson.', 'brand'));
    }
    return fn(lang === 'bn');
  }

  root.STUDY_DIAGRAMS = {
    render: render,
    ids: Object.keys(RENDERERS)
  };
  root.DIAGRAMS = root.STUDY_DIAGRAMS;
})(typeof window !== 'undefined' ? window : globalThis);
