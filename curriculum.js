/* ==========================================================================
   curriculum.js — Dynamic Integrated Spiral Curriculum Assembler
   Combines STUDY_SQLITE_SECTION + STUDY_BACKEND_SECTION + STUDY_PHASE_1..6 into window.STUDY_CURRICULUM (8 Sections · 31 Lessons · 93 Steps)
   Zero hardcoded totals — everything computed dynamically from loaded modules.
   ========================================================================== */
(function (root) {
  'use strict';

  var rawPhases = [
    root.STUDY_SQLITE_SECTION,
    root.STUDY_BACKEND_SECTION,
    root.STUDY_PHASE_1,
    root.STUDY_PHASE_2,
    root.STUDY_PHASE_3,
    root.STUDY_PHASE_4,
    root.STUDY_PHASE_5,
    root.STUDY_PHASE_6
  ].filter(Boolean);

  var sections = [];
  var allLessons = [];
  var lessonsById = {};
  var stepsById = {};
  var flatSteps = [];

  var KEY_TERMS_BY_LESSON = {
    'sql-01': [
      { term: 'PRIMARY KEY AUTOINCREMENT', en: 'Assigns every new row a unique permanent integer ID (1, 2, 3...) that never collides.', bn: 'প্রতিটা নতুন row-কে আলাদা একটা স্থায়ী ID নম্বর (1, 2, 3...) দেয়, যাতে দুটো row কখনো গুলিয়ে না যায়।' },
      { term: 'UNIQUE / NOT NULL / CHECK', en: 'Built-in table rules that reject duplicate, blank, or invalid values (like negative coins) right inside SQLite.', bn: 'টেবিলের ভেতরের নিয়ম—ডুপ্লিকেট, ফাঁকা, বা ভুল মান (যেমন নেগেটিভ coin) SQLite-ই ঢুকতে দেয় না।' },
      { term: 'PRAGMA table_info(tbl)', en: 'SQLite command that inspects a table\'s exact column names, types, NOT NULL flags, defaults, and primary key.', bn: 'কোনো টেবিলে কী কী column, type, default আর primary key আছে, সেটা দেখার কমান্ড।' }
    ],
    'sql-02': [
      { term: 'LIKE \'%text%\' & IN (...)', en: 'Case-insensitive wildcard search for partial text and concise matching against a list of allowed values.', bn: 'লেখার একটা অংশ দিয়ে খোঁজার জন্য LIKE, আর নির্দিষ্ট কয়েকটা মানের সাথে মেলানোর জন্য IN ব্যবহার হয়।' },
      { term: 'IS NULL / IS NOT NULL', en: 'The only valid way to check missing values in SQL — writing `= NULL` always evaluates to false.', bn: 'ফাঁকা (NULL) মান চেক করার একমাত্র সঠিক নিয়ম। `= NULL` লিখলে কখনোই কিছু পাবেন না।' },
      { term: 'Guarded UPDATE / DELETE', en: 'Always pairing UPDATE/DELETE with a strict WHERE clause (e.g., `WHERE id = ? AND stock >= 1`) to avoid wiping rows or going negative.', bn: 'UPDATE বা DELETE-এর সাথে সবসময় স্পষ্ট WHERE শর্ত রাখা, যাতে ভুল করে সব ডেটা নষ্ট না হয় বা stock নেগেটিভে না যায়।' }
    ],
    'sql-03': [
      { term: 'PRAGMA foreign_keys = ON', en: 'Required per-connection SQLite setting that activates FOREIGN KEY validation (SQLite leaves it OFF by default!).', bn: 'SQLite-এ FOREIGN KEY নিয়মটা ডিফল্টভাবে বন্ধ থাকে—প্রতিটা নতুন connection-এ এটা চালু করে নিতে হয়।' },
      { term: 'Price Snapshot (unit_price)', en: 'Saving the item\'s price inside `sales` at checkout time so future price changes never rewrite past revenue.', bn: 'কেনার সময় জিনিসের দাম `sales` টেবিলে আলাদা করে রেখে দেওয়া, যাতে পরে দাম বদলালেও আগের হিসাব ঠিক থাকে।' },
      { term: 'ALTER TABLE ... ADD COLUMN', en: 'Non-destructive migration that adds a new column with a DEFAULT value to a live table without losing rows.', bn: 'পুরনো ডেটা না মুছেই চালু টেবিলে নতুন column যোগ করার উপায়।' }
    ],
    'sql-04': [
      { term: 'INNER JOIN vs LEFT JOIN', en: 'INNER JOIN returns only rows matching in both tables; LEFT JOIN preserves every left row (filling missing right fields with NULL).', bn: 'INNER JOIN শুধু দুই টেবিলেই মেলে এমন row দেখায়; LEFT JOIN বাম পাশের সব row রাখে (ডান পাশে মিল না থাকলে NULL বসায়)।' },
      { term: 'Table Alias (sales s)', en: 'Short prefix (`s.id`, `u.username`, `i.name`) that keeps multi-table queries clean and prevents ambiguous column errors.', bn: 'একসাথে কয়েকটা টেবিল নিয়ে কাজ করার সময় ছোট নাম (`s`, `u`, `i`) দেওয়া, যাতে একই নামের column নিয়ে এরর না আসে।' },
      { term: 'COALESCE(value, fallback)', en: 'Returns the first non-NULL argument — replacing NULL sums with `0` or empty titles with `"No work taken"`.', bn: 'মানটা NULL হলে তার বদলে `0` বা অন্য একটা পরিষ্কার টেক্সট বসিয়ে দেয়, যাতে template বা chart ভেঙে না যায়।' }
    ],
    'sql-05': [
      { term: 'GROUP BY & HAVING', en: 'GROUP BY collapses rows into summary buckets; HAVING filters those buckets AFTER aggregates (unlike WHERE, which runs before).', bn: 'GROUP BY এক ধরনের row গুলোকে একসাথে করে; HAVING গ্রুপ হওয়ার পরে শর্ত বসায় (আর WHERE কাজ করে আগে)।' },
      { term: 'CASE WHEN Conditional Sum', en: '`SUM(CASE WHEN cond THEN 1 ELSE 0 END)` counts sub-groups (approved vs pending, done vs late) in one fast query.', bn: 'একটাই SQL query চালিয়ে আলাদা আলাদা শর্তে (যেমন approved কয়জন, pending কয়জন) গোনার সহজ কৌশল।' },
      { term: 'ROUND(AVG(col), 2)', en: 'Trims long floating-point averages into clean numbers ready for tables, KPIs, and charts.', bn: 'লম্বা দশমিক গড়টাকে ছোট করে পরিষ্কার সংখ্যায় দেখানোর ফাংশন।' }
    ],
    'sql-06': [
      { term: 'ISO-8601 Timestamp TEXT', en: 'Storing dates as `YYYY-MM-DD HH:MM:SS` so alphabetical order equals chronological order for `<`, `>`, and `ORDER BY`.', bn: 'তারিখটা `YYYY-MM-DD HH:MM:SS` ফরম্যাটে রাখা, যাতে `<`, `>` আর `ORDER BY` ঠিকমতো সময়ের ক্রম ধরে।' },
      { term: 'strftime(format, col)', en: 'SQLite date slicer (`\'%H\'` hour, `\'%Y-%m-%d\'` day, `\'%Y-%m\'` month) — format string always goes FIRST.', bn: 'তারিখ থেকে শুধু ঘণ্টা, দিন বা মাস বের করে আনার ফাংশন। ফরম্যাট স্ট্রিংটা সবসময় আগে বসবে।' },
      { term: 'String Concatenation (||)', en: 'In SQLite, `||` joins text values together (`shop || \': \' || name`), whereas `+` performs math addition.', bn: 'SQLite-এ দুটো টেক্সট জোড়া দিতে `||` লাগে। `+` দিলে সেটা যোগ করতে চাইবে।' }
    ],
    'sql-07': [
      { term: 'BEGIN / COMMIT / ROLLBACK', en: 'Groups multiple SQL writes into one all-or-nothing transaction: COMMIT saves permanently, ROLLBACK undoes everything cleanly.', bn: 'কয়েকটা SQL কাজকে একটা গ্রুপে রাখা—সব ঠিক থাকলে COMMIT করে সেভ হয়, আর মাঝপথে সমস্যা হলে ROLLBACK দিয়ে সব আগের অবস্থায় ফিরে যায়।' },
      { term: 'SAVEPOINT & ROLLBACK TO', en: 'Sets a mid-transaction bookmark so you can undo just one risky step without throwing away earlier valid writes.', bn: 'বড় transaction-এর মাঝখানে একটা বুকমার্ক—আগের কাজ না হারিয়ে শুধু পরের ভুল ধাপটা বাতিল করতে কাজে লাগে।' },
      { term: 'Guarded WHERE (stock >= 1)', en: 'Checks balance or stock directly inside UPDATE so concurrent or repeated writes never push numbers below zero.', bn: 'UPDATE-এর ভেতরেই stock বা balance চেক করে নেওয়া, যাতে দুবার চললেও সংখ্যা নেগেটিভে না যায়।' }
    ],
    'be-01': [
      { term: 'Client ↔ Server ↔ Database', en: 'The three-tier web model: browser (UI) sends HTTP requests to Flask (trusted logic), which safely queries SQLite.', bn: 'ওয়েবের ৩টা স্তর: ব্রাউজার (UI) HTTP request পাঠায় Flask (সার্ভার)-এ, আর Flask নিরাপদে SQLite ডেটাবেসের সাথে কথা বলে।' },
      { term: 'localhost (127.0.0.1)', en: 'Loopback address pointing back to your own computer while developing locally.', bn: 'এমন একটা ঠিকানা যেটা আপনার নিজের কম্পিউটারকেই বোঝায়—লোকালি কোড টেস্ট করার সময় ব্যবহার হয়।' },
      { term: 'Port (:5000 / :443)', en: 'Numbered door on a computer routing network traffic to one specific listening server program.', bn: 'কম্পিউটারে আলাদা আলাদা প্রোগ্রামের জন্য নির্দিষ্ট দরজা নম্বর—যেমন Flask-এর `:5000` বা HTTPS-এর `:443`।' }
    ],
    'be-02': [
      { term: 'URL Anatomy (5 Parts)', en: 'scheme://host:port/path?query=val — tells the browser how, where, which resource, and what filter to request.', bn: '`scheme://host:port/path?query=val`—কোন নিয়মে, কোন সার্ভারে, কোন পেজ এবং কী ফিল্টার দিয়ে request যাবে তা বলে দেয়।' },
      { term: 'request.args vs request.form', en: 'request.args reads ?key=value from the URL query string; request.form reads hidden fields from a POST body.', bn: '`request.args` URL-এর `?` পরের মান পড়ে, আর `request.form` POST ফর্মের ভেতরের ডেটা পড়ে।' },
      { term: 'Status Families (2xx–5xx)', en: '2xx OK, 3xx Redirect, 4xx Client/request mistake (400/403/404/405), 5xx Server bug/crash.', bn: '2xx মানে সফল, 3xx মানে redirect, 4xx মানে request-এ ভুল (400/403/404/405), আর 5xx মানে সার্ভারে এরর।' }
    ],
    'be-03': [
      { term: 'URL Map Dispatch', en: 'Flask\'s internal lookup table pairing HTTP method + URL pattern to one uniquely named Python view function.', bn: 'Flask-এর ভেতরের তালিকা, যা প্রতিটা HTTP method আর URL-কে আলাদা আলাদা Python ফাংশনের সাথে মিলিয়ে দেয়।' },
      { term: 'Dynamic Route (<int:id>)', en: 'Captures URL segments directly as Python arguments and auto-returns 404 when types don\'t match.', bn: 'URL-এর অংশ সরাসরি Python ফাংশনে পাঠিয়ে দেয়—ভুল টাইপ হলে Flask নিজেই 404 দিয়ে দেয়।' },
      { term: 'templates/ vs static/', en: 'templates/ stores private Jinja2 HTML files; static/ serves public CSS/JS/images — never put .db files in static/.', bn: '`templates/`-এ থাকে Jinja2 HTML ফাইল, আর `static/`-এ পাবলিক CSS/JS/ছবি—`.db` ফাইল কখনো `static/`-এ রাখবেন না।' }
    ],
    'be-04': [
      { term: 'Stateless HTTP & Cookies', en: 'HTTP forgets every client after replying; Set-Cookie / Cookie headers let browsers remember logins across clicks.', bn: 'প্রতিটা উত্তরের পর HTTP আপনাকে ভুলে যায়—তাই `Set-Cookie` আর `Cookie` header দিয়ে ব্রাউজার লগ-ইন মনে রাখে।' },
      { term: 'Signed Flask session', en: 'Stores tiny non-secret IDs (like user_id) signed with app.secret_key so users cannot forge their identity.', bn: '`app.secret_key` দিয়ে সাইন করা ছোট জায়গা—এখানে শুধু `user_id`-এর মতো ছোট তথ্য রাখুন, পাসওয়ার্ড নয়।' },
      { term: 'jsonify() vs HTML', en: 'HTML is for browsers/HTMX; jsonify() returns structured JSON with Content-Type: application/json for APIs.', bn: 'ব্রাউজার আর HTMX-এর জন্য HTML, আর মোবাইল অ্যাপ বা API-র জন্য `jsonify()` দিয়ে JSON পাঠানো হয়।' }
    ],
    'p1-01': [
      { term: 'HTTP Method (GET / POST)', en: 'The verb of a web request: GET only reads data safely, while POST submits or changes data on the server.', bn: 'request-এর ধরন: GET শুধু ডেটা পড়ার জন্য (কিছু বদলায় না), আর POST সার্ভারে নতুন ডেটা পাঠায় বা কিছু বদলায়।' },
      { term: 'Route & Endpoint', en: 'A URL pattern like /shop linked to one specific Python view function in Flask.', bn: 'একটা নির্দিষ্ট URL (যেমন `/shop`), যেটা Flask-এর নির্দিষ্ট একটা Python ফাংশনের সাথে যুক্ত।' },
      { term: 'HTTP Status Code', en: 'A 3-digit server reply number: 200 means OK, 302 means redirect, 403 means forbidden, 404 means not found, 405 means wrong method.', bn: 'সার্ভারের ৩-অঙ্কের উত্তর কোড: 200 মানে ঠিক আছে, 302 মানে redirect, 403 মানে অনুমতি নেই, 404 মানে পাওয়া যায়নি, 405 মানে ভুল method।' }
    ],
    'p1-02': [
      { term: 'sqlite3.Row', en: 'A SQLite row factory that lets you read columns by name (item["price"]) instead of fragile index numbers (item[2]).', bn: 'এমন একটা format যেখানে ইনডেক্স নম্বরের (`item[2]`) বদলে সরাসরি column-এর নাম (`item["price"]`) দিয়ে ডেটা পড়া যায়।' },
      { term: 'render_template()', en: 'Flask helper that loads an HTML file from templates/, fills in Jinja2 variables, and returns clean HTML.', bn: '`templates/` ফোল্ডার থেকে HTML ফাইল এনে Jinja2-র ডেটা বসিয়ে ব্রাউজারে পাঠায়।' },
      { term: 'Jinja2 Auto-Escaping', en: 'Automatic safety shield in {{ ... }} that turns <script> into harmless text so attackers cannot inject JavaScript (XSS).', bn: '`{{ ... }}`-এর নিজস্ব নিরাপত্তা, যা `<script>` ট্যাগকে সাধারণ টেক্সট বানিয়ে XSS অ্যাটাক আটকায়।' }
    ],
    'p1-03': [
      { term: 'Template Inheritance ({% extends %})', en: 'Sharing one base.html layout (navbar + CSS) across every page so you never copy-paste headers.', bn: 'একটাই `base.html` লেআউট (navbar + CSS) সব পেজে ব্যবহার করা, যাতে বারবার কপি-পেস্ট করতে না হয়।' },
      { term: 'url_for()', en: 'Flask helper that builds URLs from Python function names instead of hardcoded strings — changing a route never breaks links.', bn: 'হাতে URL না লিখে ফাংশনের নাম থেকে নিরাপদ URL বানিয়ে দেয়—পরে route বদলালেও লিংক ভাঙে না।' },
      { term: 'Static Assets (static/)', en: 'Files served directly to the browser like style.css, logos, or scripts, linked via url_for("static", filename=...).', bn: 'CSS, ছবি বা script ফাইল যেগুলো `static/` ফোল্ডার থেকে সরাসরি ব্রাউজারে পাঠানো হয়।' }
    ],
    'p2-01': [
      { term: 'Dynamic URL Parameter (<int:item_id>)', en: 'A typed variable slot inside a route path so one route handles /items/1, /items/2, and /items/99.', bn: 'URL-এর ভেতরেই variable অংশ, যাতে একটা route দিয়েই `/items/1`, `/items/2` সব হ্যান্ডেল করা যায়।' },
      { term: 'Post / Redirect / Get (PRG)', en: 'Always returning redirect() after a successful POST so hitting browser Refresh never submits a purchase twice.', bn: 'POST ঠিকমতো হলেই `redirect()` পাঠানো, যাতে কেউ পেজ refresh দিলেও একই অর্ডার দুবার না হয়।' },
      { term: 'flash() & get_flashed_messages()', en: 'One-time session notices (like "Bought Burger!") that survive a redirect and disappear right after being shown.', bn: 'একবার দেখানোর নোটিফিকেশন—redirect-এর পর পেজে দেখিয়েই নিজে থেকে মুছে যায়।' }
    ],
    'p2-02': [
      { term: 'Parameterized Query (?)', en: 'Passing user values separately via (?,) 1-item tuples blocks SQL injection and handles apostrophes automatically.', bn: 'query-তে `?` বসিয়ে `(val,)` tuple-এ মান পাঠালে SQL injection বন্ধ হয় আর apostrophe নিজে থেকেই হ্যান্ডেল হয়।' },
      { term: 'row_factory & with connection:', en: 'sqlite3.Row enables row["name"] access; `with connection:` commits/rolls back automatically (but does NOT close!).', bn: '`sqlite3.Row` দিলে `row["name"]` পড়া যায়; `with connection:` অটো commit/rollback করে (কিন্তু ফাইল close করে না!)।' },
      { term: 'cursor.rowcount & IntegrityError', en: '`rowcount == 0` catches failed guarded UPDATEs (return 409); `IntegrityError` catches UNIQUE/CHECK/FK violations.', bn: 'UPDATE-এ কোনো row না বদলালে `rowcount == 0` হয় (409 ফেরত দিন), আর নিয়ম ভাঙলে `IntegrityError` আসে।' }
    ],
    'p2-03': [
      { term: 'HTMX Fragment Swap', en: 'Fetching a tiny HTML snippet from Flask and replacing only one element on the page with zero full page reload.', bn: 'পুরো পেজ রিলোড না করে সার্ভার থেকে ছোট HTML অংশ এনে পেজের শুধু দরকারটুকু বদলে দেওয়া।' },
      { term: 'hx-post / hx-get', en: 'HTML attributes that tell HTMX which Flask route URL to call when a button is clicked or input changes.', bn: 'HTML attribute যেগুলো বলে দেয় বাটনে ক্লিক বা ইনপুটে Flask-এর কোন URL-এ request যাবে।' },
      { term: 'hx-target & hx-swap', en: 'hx-target picks which CSS selector (#item-row-1) receives the reply; hx-swap picks how (outerHTML, innerHTML, delete).', bn: '`hx-target` বলে কোথায় আপডেট বসবে, আর `hx-swap` বলে কীভাবে বসবে (`outerHTML`, `innerHTML`, `delete`)।' }
    ],
    'p3-01': [
      { term: 'Password Hash (Werkzeug)', en: 'A one-way cryptographic scramble (generate_password_hash) stored in SQLite so even admins cannot read plain passwords.', bn: 'পাসওয়ার্ডকে একমুখী হ্যাশ করে রাখা, যাতে ডেটাবেস দেখলেও আসল পাসওয়ার্ড পড়া না যায়।' },
      { term: 'Signed Session Cookie', en: 'A tamper-proof cookie signed with app.secret_key that remembers who is logged in (session["user_id"]) across requests.', bn: '`secret_key` দিয়ে সাইন করা cookie, যা ইউজার লগ-ইন করা আছে কি না সেটা নিরাপদে মনে রাখে।' },
      { term: 'Flask g Object', en: 'A fresh scratchpad created per HTTP request where @app.before_request stores g.user for every route to use.', bn: 'প্রতিটা request-এর জন্য আলাদা অস্থায়ী জায়গা, যেখানে `before_request`-এ `g.user` রেখে দেওয়া হয়।' }
    ],
    'p3-02': [
      { term: 'Authorization Decorator', en: 'A Python wrapper (@login_required, @role_required) that checks permissions before the route function ever runs.', bn: 'Python decorator, যেটা route ফাংশন চলার আগেই চেক করে ইউজার লগ-ইন করা আর সঠিক role-এ আছে কি না।' },
      { term: 'Polymorphic Role Classes', en: 'Student, Vendor, and Admin subclasses inheriting from User so role-specific actions stay neatly organized.', bn: '`User` ক্লাস থেকে `Student`, `Vendor` আর `Admin` সাবক্লাস বানিয়ে আলাদা কাজগুলো গুছিয়ে রাখা।' },
      { term: 'Ownership Check (AND shop = ?)', en: 'Scoping UPDATE/DELETE SQL to the logged-in owner so one vendor can never modify another vendor\'s inventory.', bn: 'SQL query-তে মালিকানা চেক করা (`AND shop = ?`), যাতে এক vendor অন্য vendor-এর জিনিস বদলাতে না পারে।' }
    ],
    'p3-03': [
      { term: 'Debounced Live Search', en: 'hx-trigger="keyup changed delay:300ms" waits 300ms after typing stops so the server is not flooded on every keystroke.', bn: 'টাইপ থামার ৩০০ মিলিসেকেন্ড পর search request পাঠানো, যাতে প্রতিটা অক্ষরে সার্ভারে চাপ না পড়ে।' },
      { term: 'Jinja2 Partial ({% include %})', en: 'A small reusable HTML fragment like _item_row.html shared by both full-page renders and HTMX replies.', bn: 'ছোট HTML অংশ (যেমন `_item_row.html`), যেটা পুরো পেজ আর HTMX দুটোতেই আবার ব্যবহার করা যায়।' },
      { term: 'hx-confirm & hx-swap="delete"', en: 'Shows a confirmation prompt before sending a destructive request and removes the target row smoothly on 200 OK.', bn: 'ডিলিট বা রিজেক্ট করার আগে একবার জিজ্ঞেস করে নেয়, আর সফল হলে row-টা পেজ থেকে সরিয়ে দেয়।' }
    ],
    'p3-04': [
      { term: 'Out-of-Band Swap (hx-swap-oob)', en: 'Letting one Flask reply update BOTH the main target row AND another element anywhere on screen (like #wallet-coins).', bn: 'একটা response-এই মূল row-এর সাথে পেজের অন্য জায়গার কোনো এলিমেন্ট (যেমন `#wallet-coins`) আপডেট করে দেওয়া।' },
      { term: 'HX-Request Header', en: 'A header HTMX automatically sends (HX-Request: true) so one Flask route can return a partial for HTMX or a full page for normal visits.', bn: 'HTMX নিজেই `HX-Request: true` header পাঠায়—এটা দেখে Flask ঠিক করে পুরো পেজ পাঠাবে নাকি শুধু ছোট অংশ।' }
    ],
    'p4-01': [
      { term: 'FOREIGN KEY Constraint', en: 'A database rule ensuring every sale references a real user_id and item_id — enabled in SQLite with PRAGMA foreign_keys = ON.', bn: 'ডেটাবেসের নিয়ম, যাতে প্রতিটা বিক্রির সাথে আসল `user_id` আর `item_id` যুক্ত থাকে (`PRAGMA foreign_keys = ON` লাগবে)।' },
      { term: 'INNER JOIN & Table Aliases', en: 'Combining rows from sales, users, and items in one query using short aliases like s, u, and i.', bn: '`sales`, `users` আর `items` টেবিল একসাথে জুড়ে একটা query-তেই পুরো রিপোর্ট বের করার উপায়।' },
      { term: 'Price Snapshot (unit_price)', en: 'Saving the item price inside sales at purchase time so future price edits never rewrite historical revenue.', bn: 'কেনার সময়কার দাম `sales`-এ রেখে দেওয়া, যাতে পরে দাম বদলালেও পুরনো হিসাব নষ্ট না হয়।' }
    ],
    'p4-02': [
      { term: 'Atomic Transaction (with connection:)', en: 'Grouping coin deduction, stock update, and sale insert into one all-or-nothing block — if any step fails, SQLite rolls everything back.', bn: 'coin কাটা, stock কমানো আর রসিদ সেভ করাকে এক ব্লকে রাখা—যেকোনো একটা আটকালে সব আগের অবস্থায় ফিরে যাবে।' },
      { term: 'Conditional UPDATE (WHERE stock >= ?)', en: 'Checking stock and coins directly inside the UPDATE statement so two simultaneous clicks can never drive balance below zero.', bn: 'UPDATE query-র ভেতরেই stock বা coin চেক করে নেওয়া, যাতে একসাথে দুবার ক্লিক করলেও নেগেটিভ না হয়।' },
      { term: 'cursor.rowcount', en: 'Tells Python how many rows an UPDATE matched — 0 means the guard condition failed (out of stock or not enough coins).', bn: 'UPDATE query-তে কয়টা row বদলেছে সেটা জানায়—`0` মানে stock বা coin যথেষ্ট ছিল না।' }
    ],
    'p4-03': [
      { term: 'Schema Migration (ALTER TABLE)', en: 'Safely adding new columns like frozen_coins to a live SQLite database without dropping existing student data.', bn: 'আগের ডেটা না মুছে চালু ডেটাবেসে নতুন column (যেমন `frozen_coins`) যোগ করার নিয়ম।' },
      { term: 'Escrow / Frozen Coins', en: 'Locking a reward amount in frozen_coins when a student posts a work so the payout is guaranteed upon completion.', bn: 'কাজ পোস্ট করার সময়ই পুরস্কারের coin আলাদা করে আটকে রাখা, যাতে কাজ শেষে পেমেন্ট নিয়ে ঝামেলা না হয়।' },
      { term: 'Self-Take Guard (poster_id != ?)', en: 'Preventing a student from claiming their own posted work to farm coins or bypass review.', bn: 'নিজের পোস্ট করা কাজ নিজে নিয়ে নেওয়ার রাস্তা বন্ধ করার শর্ত।' }
    ],
    'p4-04': [
      { term: 'ISO-8601 Timestamps', en: 'Storing dates as YYYY-MM-DD HH:MM:SS so SQLite text comparisons (<, >) sort chronologically and reliably.', bn: '`YYYY-MM-DD HH:MM:SS` ফরম্যাটে সময় রাখা, যাতে SQLite সহজেই আগে-পরে মিলিয়ে দেখতে পারে।' },
      { term: 'Idempotent Penalty Check', en: 'Marking a late work as "late_penalized" inside the same transaction so running check_late_works() twice never charges twice.', bn: 'জরিমানা কাটার সাথে সাথেই status বদলে দেওয়া, যাতে ফাংশনটা দুবার চললেও দুবার জরিমানা না কাটে।' },
      { term: 'hx-swap="afterbegin"', en: 'Inserts a newly created HTML card right at the top of #work-list without reloading or clearing existing cards.', bn: 'রিলোড ছাড়াই নতুন কার্ডটা `#work-list`-এর একদম উপরে বসিয়ে দেয়।' }
    ],
    'p5-01': [
      { term: 'GROUP BY & Aggregates', en: 'Collapsing many receipt rows into summary buckets using SUM(), COUNT(), AVG(), and ORDER BY.', bn: 'অনেকগুলো রসিদকে গ্রুপ করে `SUM()`, `COUNT()`, `AVG()` দিয়ে সারাংশ বের করা।' },
      { term: 'CASE WHEN Conditional Count', en: 'Counting sub-groups (like approved vs pending users) in one single SQL pass without running separate queries.', bn: 'একটাই SQL query চালিয়ে শর্ত ধরে আলাদা আলাদা গ্রুপ (যেমন approved বনাম pending) গোনা।' },
      { term: 'strftime("%H" / "%Y-%m")', en: 'SQLite date slicer that extracts the hour (peak selling hours) or year-month (monthly revenue trends) from created_at.', bn: 'তারিখ থেকে শুধু ঘণ্টা (`%H`) বা মাস (`%Y-%m`) বের করে peak hour ও মাসিক হিসাব দেখার ফাংশন।' }
    ],
    'p5-02': [
      { term: 'LEFT JOIN vs INNER JOIN', en: 'LEFT JOIN keeps every category or user even when their matching count is 0, while INNER JOIN hides zero-match rows.', bn: 'LEFT JOIN শূন্য-ম্যাচ থাকা row গুলোও রাখে, আর INNER JOIN শুধু মিল থাকা row দেখায়।' },
      { term: 'COALESCE(val, 0)', en: 'Replaces SQL NULL values from empty sums/averages with a clean 0 so Jinja templates and charts never crash.', bn: 'খালি গ্রুপের NULL মানটাকে `0` বানিয়ে দেয়, যাতে chart বা template ক্র্যাশ না করে।' },
      { term: 'HAVING Clause', en: 'Filters grouped buckets AFTER GROUP BY runs (whereas WHERE filters individual rows BEFORE grouping).', bn: 'GROUP BY হওয়ার পর গ্রুপগুলোর ওপর শর্ত বসায় (`WHERE` কাজ করে গ্রুপ করার আগে)।' }
    ],
    'p5-03': [
      { term: 'Jinja2 |tojson Filter', en: 'Safely converts Python lists/dicts into valid JavaScript JSON inside a template without breaking quotes or introducing XSS.', bn: 'Python লিস্ট বা dict-কে নিরাপদ JSON বানিয়ে template-এ JavaScript-এর হাতে তুলে দেয়।' },
      { term: 'HTMX Dashboard Filter', en: 'Swapping only the #analytics-panel fragment when a dropdown changes so KPIs and charts update seamlessly with 0 reloads.', bn: 'dropdown বদলালে পুরো পেজ রিলোড না করে শুধু `#analytics-panel` অংশটা আপডেট করে দেয়।' }
    ],
    'p6-01': [
      { term: 'Flask Blueprint', en: 'A modular mini-app (auth.py, shop.py, works.py, analytics.py) registered onto the main app via app.register_blueprint().', bn: 'বড় অ্যাপকে ছোট ছোট ফাইলে (`auth`, `shop`, `works`, `analytics`) ভাগ করে মূল app-এ জুড়ে দেওয়ার উপায়।' },
      { term: 'App Factory (create_app)', en: 'A function that builds and configures a fresh Flask instance on demand — making testing and production configs effortless.', bn: 'এমন একটা ফাংশন যেটা দরকারমতো নতুন Flask app বানিয়ে দেয়—testing আর production-এ খুব কাজে আসে।' },
      { term: 'Namespaced url_for("shop.catalog")', en: 'Prefixing endpoint names with the blueprint name so routes across separate files never collide.', bn: 'Blueprint-এর নামসহ `url_for` লেখা (যেমন `"shop.catalog"`), যাতে আলাদা ফাইলের route কখনো কনফ্লিক্ট না করে।' }
    ],
    'p6-02': [
      { term: 'Input Validation (try / ValueError)', en: 'Converting and range-checking form numbers before touching SQLite so bad input returns a clean 400 message instead of 500.', bn: 'SQLite-এ পাঠানোর আগেই ফর্মের সংখ্যা চেক করে নেওয়া, যাতে ভুল ইনপুটে ক্র্যাশ (500) না হয়ে পরিষ্কার 400 মেসেজ আসে।' },
      { term: '@app.errorhandler(404 / 500)', en: 'Custom friendly HTML pages when a URL does not exist or an unexpected error happens, hiding internal stack traces from users.', bn: 'ভুল URL বা সার্ভার এররে ইউজারকে সুন্দর পেজ দেখানো আর ভেতরের টেকনিক্যাল এরর লুকিয়ে রাখা।' },
      { term: 'HTMX Target Debugging', en: 'Checking that the hx-target CSS selector (#item-feedback) exactly matches an existing DOM id so swaps never fail silently.', bn: '`hx-target`-এর ID নামটা HTML-এর ID-র সাথে হুবহু মিলছে কি না, সেটা চেক করে নেওয়া।' }
    ],
    'p6-03': [
      { term: 'Environment Secret (os.environ)', en: 'Reading SECRET_KEY from server environment variables instead of committing real secrets into Git source code.', bn: '`SECRET_KEY` সরাসরি কোডে না লিখে সার্ভারের environment variable থেকে পড়া।' },
      { term: 'CSRF Token (X-CSRF-Token)', en: 'A per-session secret token sent via hidden form field or hx-headers to prove a state-changing request came from your own site.', bn: 'প্রতিটা session-এর গোপন token, যেটা প্রমাণ করে POST request-টা আসলেই আপনার নিজের সাইট থেকে এসেছে।' },
      { term: 'JSON API (jsonify) & WSGI', en: 'Returning clean JSON with jsonify() for mobile apps/scripts, and running Flask behind Gunicorn instead of debug=True in production.', bn: 'মোবাইল বা অন্য অ্যাপের জন্য `jsonify()` দিয়ে JSON পাঠানো, আর লাইভ সার্ভারে `debug=True` বন্ধ রেখে Gunicorn চালানো।' }
    ]
  };

  for (var pi = 0; pi < rawPhases.length; pi++) {
    var phase = rawPhases[pi];
    var phaseLessons = Array.isArray(phase.lessons) ? phase.lessons : [];
    var topics = [];

    for (var li = 0; li < phaseLessons.length; li++) {
      var lesson = phaseLessons[li];
      var lessonSteps = Array.isArray(lesson.steps) ? lesson.steps : [];
      var lessonIndex = allLessons.length + 1;

      var normalizedLesson = Object.assign({}, lesson, {
        number: lessonIndex,
        phaseId: phase.id,
        phaseNumber: phase.number,
        phaseTitle: phase.title,
        phaseShortTitle: phase.shortTitle,
        keyTerms: KEY_TERMS_BY_LESSON[lesson.id] || []
      });

      allLessons.push(normalizedLesson);
      lessonsById[lesson.id] = normalizedLesson;

      var enrichedSteps = lessonSteps.map(function (st, idx) {
        var enriched = Object.assign({}, st, {
          stepNumber: idx + 1,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonNumber: lessonIndex,
          phaseId: phase.id,
          phaseNumber: phase.number
        });
        stepsById[st.id] = enriched;
        flatSteps.push(enriched);
        return enriched;
      });

      topics.push({
        id: lesson.id,
        lessonId: lesson.id,
        number: lessonIndex,
        title: lesson.title,
        summary: lesson.summary,
        stackBadges: lesson.stackBadges || [],
        lesson: normalizedLesson,
        subtopics: [
          {
            id: lesson.id + '-lab',
            title: lesson.title,
            lessonId: lesson.id,
            steps: enrichedSteps
          }
        ]
      });
    }

    sections.push({
      id: phase.id,
      number: phase.number,
      shortTitle: phase.shortTitle,
      title: phase.title,
      tagline: phase.tagline,
      lessons: phaseLessons,
      topics: topics
    });
  }

  root.STUDY_CURRICULUM = {
    sections: sections,
    phases: sections,
    lessons: allLessons,
    lessonsById: lessonsById,
    stepsById: stepsById,
    flatSteps: flatSteps,
    totalPhases: sections.length,
    totalLessons: allLessons.length,
    totalSteps: flatSteps.length
  };
})(typeof window !== 'undefined' ? window : globalThis);
