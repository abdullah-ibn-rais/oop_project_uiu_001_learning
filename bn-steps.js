/* ==========================================================================
   bn-steps.js — Natural, conversational Bengali for all 81 micro-steps
   Polite 'আপনি' tone, English technical keywords preserved cleanly.
   ========================================================================== */
window.STUDY_BN_STEPS = {
  // SQLite Mastery
  'sql-01-s1': {
    title: 'ধাপ ১: Constraint-সহ table তৈরি ও PRAGMA দিয়ে চেক',
    goal: 'id (PRIMARY KEY AUTOINCREMENT), username (UNIQUE NOT NULL) আর coins (DEFAULT 100 CHECK (coins >= 0)) দিয়ে members table তৈরি করুন এবং PRAGMA table_info(members); চালিয়ে দেখুন।',
    hint: 'ব্র্যাকেটের ভেতর username TEXT UNIQUE NOT NULL, আর coins INTEGER NOT NULL DEFAULT 100 CHECK (coins >= 0) বসিয়ে দিন।'
  },
  'sql-01-s2': {
    title: 'ধাপ ২: Row insert করা ও apostrophe escape করা',
    goal: 'items table-এ Rafi\'s Pen সেফভাবে insert করুন (raw SQL string-এ \'\' দিয়ে!) এবং Stationary shop-এর আইটেমগুলো দেখান।',
    hint: "'Rafi's Pen' না লিখে 'Rafi''s Pen' (পাশাপাশি দুটো single quote) লিখুন।"
  },
  'sql-01-s3': {
    title: 'ধাপ ৩: INSERT OR IGNORE দিয়ে ডুপ্লিকেট UNIQUE সামলানো',
    goal: 'আগে থেকে থাকা rafi ইউজারের জন্য crash এড়াতে INSERT OR IGNORE দিন, তারপর samira insert করে users তালিকা দেখান।',
    hint: 'প্রথম INSERT-এর ঠিক পরে OR IGNORE জুড়ে দিন।'
  },
  'sql-02-s1': {
    title: 'ধাপ ১: WHERE, LIKE ও LIMIT দিয়ে ফিল্টার',
    goal: 'items table থেকে price <= 20 আর name LIKE \'%a%\' শর্তে row বের করুন, price DESC করে সাজান আর LIMIT 2 দিন।',
    hint: "WHERE price <= 20 AND name LIKE '%a%' লিখে নিচে ORDER BY price DESC ও LIMIT 2; বসান।"
  },
  'sql-02-s2': {
    title: 'ধাপ ২: IS NULL ও IN দিয়ে open work খোঁজা',
    goal: 'works table থেকে taker_id IS NULL এবং category IN (\'Homework\', \'Design\') শর্তে title, category, reward তুলে আনুন।',
    hint: 'কখনো taker_id = NULL লিখবেন না — সবসময় taker_id IS NULL ব্যবহার করুন।'
  },
  'sql-02-s3': {
    title: 'ধাপ ৩: WHERE stock >= 2 দিয়ে UPDATE গার্ড রাখা',
    goal: 'Tea (id = 2)-এর stock থেকে 2 কমান শুধু stock >= 2 থাকলেই, তারপর items table চেক করে দেখুন।',
    hint: 'semicolon-এর আগে WHERE id = 2 AND stock >= 2 যোগ করুন।'
  },
  'sql-03-s1': {
    title: 'ধাপ ১: PRAGMA foreign_keys চালু করে দুটো table যুক্ত করা',
    goal: 'PRAGMA foreign_keys = ON; চালু করুন এবং snacks table-এ FOREIGN KEY (category_id) REFERENCES categories(id) যোগ করুন।',
    hint: 'সবার ওপরে PRAGMA foreign_keys = ON; লিখুন, আর NOT NULL-এর পরে কমা দিয়ে FOREIGN KEY (category_id) REFERENCES categories(id) দিন।'
  },
  'sql-03-s2': {
    title: 'ধাপ ২: ALTER TABLE দিয়ে লাইভ table-এ column বাড়ানো',
    goal: 'আগের ডেটা না মুছে items table-এ featured (INTEGER NOT NULL DEFAULT 0) column যোগ করুন এবং PRAGMA table_info(items); দিয়ে দেখে নিন।',
    hint: 'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0; লিখুন।'
  },
  'sql-03-s3': {
    title: 'ধাপ ৩: sales table-এর price snapshot দেখা',
    goal: 'Canteen shop-এর sales থেকে id, student_id, item_id, unit_price, quantity, total_price (LIMIT 5) বের করে দেখুন।',
    hint: 'SELECT লিস্টে unit_price, quantity, total_price যোগ করুন।'
  },
  'sql-04-s1': {
    title: 'ধাপ ১: এক query-তেই sales, users ও items JOIN করা',
    goal: '৩টা table-এর INNER JOIN শেষ করে buyer, item আর total_price বের করুন (s.id DESC LIMIT 5)।',
    hint: 'users JOIN-এর ঠিক নিচে INNER JOIN items i ON s.item_id = i.id যোগ করুন।'
  },
  'sql-04-s2': {
    title: 'ধাপ ২: LEFT JOIN + COALESCE দিয়ে বিক্রি না হওয়া আইটেমও রাখা',
    goal: 'INNER JOIN বদলে LEFT JOIN করুন এবং SUM(s.quantity)-কে COALESCE(..., 0) দিয়ে রাখুন যেন Ruler-ও 0 হিসেবে আসে।',
    hint: 'INNER JOIN-এর জায়গায় LEFT JOIN এবং SUM(s.quantity)-এর জায়গায় COALESCE(SUM(s.quantity), 0) লিখুন।'
  },
  'sql-04-s3': {
    title: 'ধাপ ৩: প্রতিটা student ও তার নেওয়া work দেখানো',
    goal: 'খালি w.title-এর বদলে COALESCE(w.title, \'No work taken\') AS assigned_work ব্যবহার করুন।',
    hint: "w.title-কে COALESCE(w.title, 'No work taken')-এর ভেতরে বসান।"
  },
  'sql-05-s1': {
    title: 'ধাপ ১: CASE WHEN দিয়ে approved বনাম pending গোনা',
    goal: 'role অনুযায়ী users গ্রুপ করে total_users, approved_users আর pending_users বের করুন।',
    hint: 'SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_users লিখুন, আর approved = 0-এর জন্যও একইভাবে দিন।'
  },
  'sql-05-s2': {
    title: 'ধাপ ২: shop-এর আয় সামারি করে HAVING দিয়ে ফিল্টার',
    goal: 'shop অনুযায়ী গ্রুপ করে orders, revenue আর ROUND(AVG(total_price), 2) বের করুন, যেখানে HAVING SUM(total_price) >= 100।',
    hint: 'GROUP BY shop-এর নিচে HAVING SUM(total_price) >= 100 জুড়ে দিন।'
  },
  'sql-05-s3': {
    title: 'ধাপ ৩: category অনুযায়ী reward রেঞ্জ রিপোর্ট',
    goal: 'category ধরে MIN(reward) AS min_r, ROUND(AVG(reward), 1) AS avg_r ও MAX(reward) AS max_r বের করুন (avg_r DESC)।',
    hint: 'SELECT-এ min_r, avg_r ও max_r বসান এবং শেষে ORDER BY avg_r DESC; লিখুন।'
  },
  'sql-06-s1': {
    title: 'ধাপ ১: strftime("%H") দিয়ে পিক সেলিং ঘণ্টা বের করা',
    goal: 'sales থেকে strftime(\'%H\', sold_at) AS sale_hour আর SUM(total_price) AS revenue বের করে চার্টটা দেখে নিন।',
    hint: "sold_at AS sale_hour বদলে strftime('%H', sold_at) AS sale_hour লিখুন।"
  },
  'sql-06-s2': {
    title: 'ধাপ ২: strftime("%Y-%m-%d") দিয়ে দৈনিক আয়ের লাইন চার্ট',
    goal: 'মাসের বদলে প্রতিদিন অনুযায়ী গ্রুপ করতে \'%Y-%m\' বদলে \'%Y-%m-%d\' দিন।',
    hint: "strftime('%Y-%m', ...) বদলে strftime('%Y-%m-%d', ...) করে দিন।"
  },
  'sql-06-s3': {
    title: 'ধাপ ৩: overdue work ধরা ও UPPERCASE লেবেল বানানো',
    goal: 'taken কাজের মধ্যে deadline < \'2026-03-05 00:00:00\' ফিল্টার করুন এবং UPPER(category) || \': \' || title AS label দেখান।',
    hint: "UPPER(category) || ': ' || title AS label এবং AND deadline < '2026-03-05 00:00:00' যোগ করুন।"
  },
  'sql-07-s1': {
    title: 'ধাপ ১: ৩ ধাপের atomic purchase transaction commit করা',
    goal: 'coin কাটা, stock কমানো আর receipt insert — তিনটাই BEGIN; ও COMMIT;-এর ভেতরে রেখে rafi-এর balance 120 থেকে 90 করুন।',
    hint: 'প্রথম UPDATE-এর আগে BEGIN; আর INSERT-এর পরে COMMIT; লিখুন।'
  },
  'sql-07-s2': {
    title: 'ধাপ ২: ROLLBACK দিয়ে ভুল পরিবর্তন ফিরিয়ে আনা',
    goal: 'ভুল করে 100 coin কাটার পর COMMIT; বদলে ROLLBACK; দিন যেন rafi-এর balance আবার 120-এ ফিরে আসে।',
    hint: 'COMMIT; সরিয়ে সেখানে ROLLBACK; লিখুন।'
  },
  'sql-07-s3': {
    title: 'ধাপ ৩: guarded UPDATE দিয়ে শূন্য stock রক্ষা করুন',
    goal: 'Pen-এর stock = 0। BEGIN ও COMMIT-এর ভেতরে `WHERE id = 5 AND stock >= 1` রেখে Pen-কে নেগেটিভ হওয়া থেকে আটকান।',
    hint: 'UPDATE items SET stock = stock - 1 WHERE id = 5 AND stock >= 1; ব্যবহার করে BEGIN; ... COMMIT; এর ভেতরে রাখুন।'
  },

  // Backend Basics
  'be-01-s1': {
    title: 'ধাপ ১: আপনার প্রথম /hello ব্যাকএন্ড route যোগ করুন',
    goal: '`@app.route("/hello")` ফাংশন যোগ করুন যা `"Hello backend!"` ফেরত দেয়।',
    hint: '`@app.route("/hello")` লিখে `def hello():` এর ভেতর `return "Hello backend!"` লিখুন।'
  },
  'be-01-s2': {
    title: 'ধাপ ২: /ping health-check route যোগ করুন',
    goal: '`/ping` route যোগ করুন যা স্পষ্টভাবে `"OK"` আর HTTP status code `200` ফেরত দেয়।',
    hint: 'body আর status একসাথে পাঠাতে `return "OK", 200` ব্যবহার করুন।'
  },
  'be-01-s3': {
    title: 'ধাপ ৩: /status থেকে HTML উত্তর পাঠান',
    goal: '`/status` route যোগ করুন যা `"<h1>Server Running</h1>"` ফেরত দেয়।',
    hint: '`def status():` ফাংশন থেকে `"<h1>Server Running</h1>"` return করুন।'
  },
  'be-02-s1': {
    title: 'ধাপ ১: URL query parameter (?q=) পড়ুন',
    goal: '`/search` route-এ `request.args.get("q", "all")` দিয়ে `q` পড়ে `f"Search: {query}"` ফেরত দিন।',
    hint: '`query = "all"` বদলে `query = request.args.get("q", "all")` লিখুন।'
  },
  'be-02-s2': {
    title: 'ধাপ ২: POST /items থেকে 201 Created ফেরত দিন',
    goal: '`POST /items` route যোগ করুন যা `"Item created", 201` ফেরত দেয়।',
    hint: '`@app.route("/items", methods=["POST"])` দিয়ে নতুন `create_item()` ফাংশন লিখুন।'
  },
  'be-02-s3': {
    title: 'ধাপ ৩: আইটেম না থাকলে 404 ফেরত দিন',
    goal: '`/price` route-এ `burger` বা `tea` হলে `200`, আর অজানা কিছু এলে `"Not found", 404` ফেরত দিন।',
    hint: 'শেষ লাইনে `return "Not found", 404` করে দিন।'
  },
  'be-03-s1': {
    title: 'ধাপ ১: /about এবং /menu route রেজিস্টার করুন',
    goal: '`/about`-এর পাশে নতুন `/menu` route যোগ করে `"<h1>Daily Menu</h1>"` ফেরত দিন।',
    hint: '`@app.route("/menu")` এর নিচে `def menu():` লিখে `"<h1>Daily Menu</h1>"` return করুন।'
  },
  'be-03-s2': {
    title: 'ধাপ ২: dynamic /greet/<name> route তৈরি করুন',
    goal: '`@app.route("/greet/<name>")` যোগ করুন যেন `/greet/Rafi`-তে গেলে `Hello, Rafi!` আসে।',
    hint: '`def greet(name):` ফাংশনের parameter নামটা `<name>`-এর সাথে হুবহু মিলিয়ে রাখুন।'
  },
  'be-03-s3': {
    title: 'ধাপ ৩: GET /notes আর POST /notes আলাদা করুন',
    goal: '`GET /notes`-এ `200` রেখে নতুন `POST /notes` route যোগ করুন যা `"Note saved", 201` ফেরত দেয়।',
    hint: 'আলাদা ফাংশন নাম (যেমন `def add_note():`) দিয়ে `@app.route("/notes", methods=["POST"])` লিখুন।'
  },
  'be-04-s1': {
    title: 'ধাপ ১: jsonify() দিয়ে JSON API উত্তর পাঠান',
    goal: '`GET /api/info` যোগ করুন যা `jsonify({"app": "School Shop", "version": 1})` ফেরত দেয়।',
    hint: '`def api_info():` থেকে `jsonify({"app": "School Shop", "version": 1})` return করুন।'
  },
  'be-04-s2': {
    title: 'ধাপ ২: এক route-এ HTML বনাম JSON বেছে নিন',
    goal: '`/menu`-তে `?format=json` এলে `jsonify({"featured": "Burger", "price": 30})`, নাহলে HTML ফেরত দিন।',
    hint: 'HTML return-এর আগে `if fmt == "json":` দিয়ে `jsonify(...)` return করুন।'
  },
  'be-04-s3': {
    title: 'ধাপ ৩: Flask session-এ ইউজার মনে রাখুন',
    goal: '`POST /login/<name>`-এ `session["user"] = name` সেভ করুন, আর `GET /whoami`-তে সেটা পড়ুন।',
    hint: '`login(name)` ফাংশনের ভেতর `session["user"] = name` লাইনটা যোগ করুন।'
  },

  // Phase 1
  'p1-01-s1': {
    title: 'ধাপ ১: আপনার প্রথম GET /shop route তৈরি করুন',
    goal: 'Flask-এ @app.route("/shop") route যোগ করুন যা "School Shop Catalog" আর HTTP 200 ফেরত দেয়।',
    hint: '@app.route("/shop")-এর নিচে def shop(): লিখে "School Shop Catalog" return করুন।'
  },
  'p1-01-s2': {
    title: 'ধাপ ২: route শুধু POST-এর জন্য সীমাবদ্ধ রাখুন',
    goal: '@app.route("/orders/create", methods=["POST"]) তৈরি করুন যেন POST দিলে 201 Created আর GET দিলে 405 Method Not Allowed আসে।',
    hint: 'methods=["POST"] পাস করুন এবং function থেকে ("Order created", 201) return করুন।'
  },
  'p1-01-s3': {
    title: 'ধাপ ৩: role অনুযায়ী 403 Forbidden গার্ড দিন',
    goal: 'GET /admin route-এ request.args.get("role") চেক করুন — "admin" না হলে 403, আর "admin" হলে "Admin Approvals" সহ 200 ফেরত দিন।',
    hint: 'if request.args.get("role") != "admin": return "Forbidden", 403 — এরপর "Admin Approvals", 200 return করুন।'
  },
  'p1-02-s1': {
    title: 'ধাপ ১: sqlite3.Row দিয়ে আইটেম পড়ে template-এ পাঠানো',
    goal: 'connection.row_factory = sqlite3.Row সেট করে items table থেকে ডেটা আনুন এবং render_template("shop.html", items=items) return করুন।',
    hint: 'sqlite3.Row সেট করে SELECT id, shop, name, price, stock FROM items ORDER BY id চালান।'
  },
  'p1-02-s2': {
    title: 'ধাপ ২: Jinja2 লুপে Out of Stock দেখানো',
    goal: '{% for item in items %} লুপের ভেতর item["stock"] == 0 হলে "Out of Stock", নাহলে "({{ item[\'stock\'] }} left)" দেখান।',
    hint: '{% if item["stock"] == 0 %}<span>Out of Stock</span>{% else %}<span>({{ item["stock"] }} left)</span>{% endif %} লিখুন।'
  },
  'p1-02-s3': {
    title: 'ধাপ ৩: খালি লিস্টের জন্য {% else %} ও | length যোগ',
    goal: 'heading-এ Open Works ({{ works | length }}) দেখান, আর works খালি থাকলে {% else %} ব্লকে "No open works right now." লিখুন।',
    hint: '{% for work in works %} ... {% else %}<li>No open works right now.</li>{% endfor %} ব্যবহার করুন।'
  },
  'p1-03-s1': {
    title: 'ধাপ ১: base.html থেকে লেআউট extend করা',
    goal: '{% extends "base.html" %} ব্যবহার করে {% block content %}-এর ভেতর "School Shop Catalog" heading দেখান।',
    hint: 'সবার ওপরে {% extends "base.html" %} দিয়ে {% block content %} ... {% endblock %}-এর ভেতর HTML লিখুন।'
  },
  'p1-03-s2': {
    title: 'ধাপ ২: hardcoded link-এর বদলে url_for() ব্যবহার',
    goal: 'navbar-এর লিংকগুলোতে {{ url_for("shop") }} এবং {{ url_for("work_board") }} বসান।',
    hint: 'href="{{ url_for(\'shop\') }}" এবং href="{{ url_for(\'work_board\') }}" ব্যবহার করুন।'
  },
  'p1-03-s3': {
    title: 'ধাপ ৩: url_for("static") দিয়ে CSS যুক্ত করা',
    goal: '<link rel="stylesheet"> tag-এ {{ url_for("static", filename="style.css") }} ব্যবহার করুন।',
    hint: '<link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}"> লিখুন।'
  },

  // Phase 2
  'p2-01-s1': {
    title: 'ধাপ ১: Query String (?category=) দিয়ে শপ ফিল্টার',
    goal: 'GET /shop route-এ request.args.get("category", "All") পড়ে "Shop Filter: <category>" return করুন।',
    hint: 'category = request.args.get("category", "All") লিখে f"Shop Filter: {category}" return করুন।'
  },
  'p2-01-s2': {
    title: 'ধাপ ২: Dynamic URL + flash() + PRG Redirect',
    goal: 'POST /items/<int:item_id>/buy route-এ flash() দিয়ে মেসেজ দেখিয়ে redirect(url_for("shop")) দিয়ে 302 redirect করুন।',
    hint: 'flash(f"Bought item #{item_id}") কল করে return redirect(url_for("shop")) লিখুন।'
  },
  'p2-01-s3': {
    title: 'ধাপ ৩: Topup form validate করে PRG শেষ করা',
    goal: 'POST /topups route-এ amount পজিটিভ সংখ্যা না হলে error flash করে /wallet-এ redirect করুন, আর ঠিক থাকলে সফল মেসেজ flash করে redirect করুন।',
    hint: 'amount.isdigit() এবং int(amount) > 0 চেক করে দুই ক্ষেত্রেই return redirect(url_for("wallet")) দিন।'
  },
  'p2-02-s1': {
    title: 'ধাপ ১: ক্লিন WHERE ফিল্টার query লেখা',
    goal: 'Stationary shop-এর সব আইটেম (Rafi\'s Pen সহ) query করে দেখান।',
    hint: "SELECT name, price, stock FROM items WHERE shop = 'Stationary' ORDER BY id; চালান।"
  },
  'p2-02-s2': {
    title: 'ধাপ ২: f-string বাদ দিয়ে ? Placeholder বসানো',
    goal: 'GET /search route-এ f-string সরিয়ে WHERE name LIKE ? আর (pattern,) tuple দিন যেন "Rafi\'s" search crash না করে।',
    hint: 'connection.execute("SELECT name, price FROM items WHERE name LIKE ?", (pattern,)).fetchall() ব্যবহার করুন।'
  },
  'p2-02-s3': {
    title: 'ধাপ ৩: Flask POST buy route-এ cursor.rowcount == 0 গার্ড দিন',
    goal: '`POST /items/5/buy`-এ Pen-এর stock = 0। `with connection:`-এর ভেতর `cursor.rowcount == 0` চেক করে `"Out of stock", 409` ফেরত দিন।',
    hint: '`execute()`-এর পর `if cursor.rowcount == 0:` দিয়ে `return "Out of stock", 409` লিখুন।'
  },
  'p2-03-s1': {
    title: 'ধাপ ১: Buy বাটনে আপনার প্রথম HTMX swap যোগ করুন',
    goal: 'বাটনে hx-post="/items/1/buy", hx-target="#item-row-1" এবং hx-swap="outerHTML" দিন, তারপর ক্লিক করে 0 reload দেখুন।',
    hint: '<button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML">Buy Burger</button> লিখুন।'
  },
  'p2-03-s2': {
    title: 'ধাপ ২: শুধু table-এর tbody বদলে Canteen ফিল্টার',
    goal: 'ফিল্টার বাটনে hx-get="/shop/items?category=Canteen", hx-target="#shop-table-body" আর hx-swap="innerHTML" যোগ করুন।',
    hint: 'hx-get, hx-target এবং hx-swap attribute তিনটা বাটনে বসিয়ে দিন।'
  },
  'p2-03-s3': {
    title: 'ধাপ ৩: Flask route থেকে শুধু একটা <tr> fragment পাঠানো',
    goal: 'POST /items/<int:item_id>/buy route-এ পুরো পেজের বদলে partials/_item_row.html render করুন যেন navbar দুবার না আসে।',
    hint: 'return render_template("partials/_item_row.html", item=updated_item) লিখুন।'
  },

  // Phase 3
  'p3-01-s1': {
    title: 'ধাপ ১: signup-এ password hash করে সেভ করা',
    goal: 'generate_password_hash(password) দিয়ে password hash করে users table-এ insert করুন এবং /login-এ redirect করুন।',
    hint: 'hashed = generate_password_hash(password) লিখে INSERT-এ plain password-এর বদলে hashed পাঠান।'
  },
  'p3-01-s2': {
    title: 'ধাপ ২: check_password_hash ও approved == 1 চেক করে login',
    goal: 'login route-এ check_password_hash() এবং user["approved"] == 1 যাচাই করে session["user_id"] সেট করুন ও /shop-এ redirect করুন।',
    hint: 'user and user["approved"] == 1 and check_password_hash(user["password"], password) চেক করুন।'
  },
  'p3-01-s3': {
    title: 'ধাপ ৩: POST /logout route-এ session ক্লিয়ার করা',
    goal: 'session.clear() কল করে logout করুন এবং /login-এ redirect করুন।',
    hint: 'session.clear() লিখে return redirect(url_for("login")) দিন।'
  },
  'p3-02-s1': {
    title: 'ধাপ ১: student-only /buy route-এ server-side guard',
    goal: 'login না থাকলে /login-এ 302 redirect, আর role != "student" হলে 403 Forbidden return করুন।',
    hint: 'প্রথমে if not session.get("role"): redirect("/login"), এরপর if session.get("role") != "student": return "Forbidden", 403 লিখুন।'
  },
  'p3-02-s2': {
    title: 'ধাপ ২: vendor শুধু নিজের shop-এর আইটেম বদলাতে পারবে',
    goal: 'UPDATE query-তে WHERE id = ? AND shop = ? দিয়ে cursor.rowcount == 0 হলে 403 Forbidden return করুন।',
    hint: 'WHERE id = ? AND shop = ? দিয়ে (item_id, session.get("shop")) পাস করুন এবং rowcount == 0 চেক করুন।'
  },
  'p3-02-s3': {
    title: 'ধাপ ৩: vendor-এর জন্য low-stock চেক query',
    goal: 'Stationary shop-এর যেসব আইটেমের stock < 10 সেগুলো stock অনুযায়ী সাজিয়ে দেখান।',
    hint: "SELECT name, shop, stock FROM items WHERE shop = 'Stationary' AND stock < 10 ORDER BY stock ASC;"
  },
  'p3-03-s1': {
    title: 'ধাপ ১: 300ms debounce-সহ HTMX live search',
    goal: 'search input-এ hx-get="/shop/search", hx-trigger="keyup changed delay:300ms" আর hx-target="#shop-results" যোগ করুন।',
    hint: '<input> tag-এ hx-get, hx-trigger এবং hx-target attribute তিনটা বসান।'
  },
  'p3-03-s2': {
    title: 'ধাপ ২: hx-confirm ও hx-swap="delete" দিয়ে safe reject',
    goal: 'Reject বাটনে hx-post="/admin/requests/4/reject", hx-confirm, hx-target="#req-row-4" আর hx-swap="delete" দিন।',
    hint: 'চারটা hx-* attribute বাটনে যোগ করে ক্লিক করে টেস্ট করুন।'
  },
  'p3-03-s3': {
    title: 'ধাপ ৩: {% include %} দিয়ে ডুপ্লিকেট table row সরানো',
    goal: 'hardcoded <tr> বাদ দিয়ে {% include "partials/_item_rows.html" %} লিখুন যেন full page আর HTMX search একই template ব্যবহার করে।',
    hint: '<tbody>-এর ভেতর শুধু {% include "partials/_item_rows.html" %} রাখুন।'
  },
  'p3-04-s1': {
    title: 'ধাপ ১: hx-swap-oob দিয়ে row আর navbar coin একসাথে আপডেট',
    goal: 'response fragment-এ <span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span> যোগ করুন।',
    hint: '</tr>-এর নিচে id="wallet-coins" আর hx-swap-oob="true" দিয়ে <span> বসিয়ে দিন।'
  },
  'p3-04-s2': {
    title: 'ধাপ ২: HX-Request header দেখে স্মার্ট Flask route',
    goal: 'GET /shop route-এ request.headers.get("HX-Request") থাকলে partials/_item_rows.html, না থাকলে পুরো shop.html return করুন।',
    hint: 'if request.headers.get("HX-Request"): return render_template("partials/_item_rows.html", items=items)'
  },
  'p3-04-s3': {
    title: 'ধাপ ৩: admin approval-এ OOB দিয়ে pending counter কমানো',
    goal: 'approve response-এ id="pending-count" আর hx-swap-oob="true" দিন যেন row সরার সাথে সাথেই badge কমে যায়।',
    hint: '<span id="pending-count" hx-swap-oob="true">{{ remaining }}</span> ব্যবহার করুন।'
  },

  // Phase 4
  'p4-01-s1': {
    title: 'ধাপ ১: Foreign Keys চালু করে sales-এ receipt যোগ',
    goal: 'PRAGMA foreign_keys = ON চালিয়ে rafi (id=2)-এর ২টা Burger কেনার receipt sales-এ insert করুন এবং SELECT করে দেখুন।',
    hint: "PRAGMA foreign_keys = ON;-এর পরে INSERT INTO sales (...) VALUES (2, 1, 'Canteen', 30, 2, 60, '2026-03-05 13:15:00'); চালান।"
  },
  'p4-01-s2': {
    title: 'ধাপ ২: sales, users ও items INNER JOIN করা',
    goal: 'buyer, item_name, quantity, total_price ও sold_at column নিয়ে সব receipt নতুন থেকে পুরোনো ক্রমে দেখান।',
    hint: 'INNER JOIN users ON sales.student_id = users.id এবং INNER JOIN items ON sales.item_id = items.id ব্যবহার করুন।'
  },
  'p4-01-s3': {
    title: 'ধাপ ৩: LEFT JOIN দিয়ে বিক্রি না হওয়া আইটেম খোঁজা',
    goal: 'items থেকে sales-এ LEFT JOIN করে WHERE sales.id IS NULL দিয়ে দেখুন কোন আইটেম এখনো বিক্রি হয়নি।',
    hint: 'LEFT JOIN sales ON items.id = sales.item_id WHERE sales.id IS NULL যোগ করুন।'
  },
  'p4-02-s1': {
    title: 'ধাপ ১: BEGIN ... COMMIT দিয়ে atomic purchase',
    goal: 'rafi-এর 30 coin কাটা, Burger-এর stock কমানো আর sales-এ receipt লেখা — তিনটাই BEGIN ... COMMIT ব্লকে চালান।',
    hint: 'শুরুতে BEGIN;, তিনটা SQL statement, তারপর COMMIT; এবং শেষে SELECT দিন।'
  },
  'p4-02-s2': {
    title: 'ধাপ ২: double-click আটকাতে atomic Topup approval',
    goal: 'UPDATE topups SET status = \'approved\' WHERE id = ? AND status = \'pending\' চালিয়ে cursor.rowcount == 0 হলে 409 ফেরত দিন।',
    hint: 'rowcount == 0 চেক করে তারপর users.coins বাড়ান এবং commit করুন।'
  },
  'p4-02-s3': {
    title: 'ধাপ ৩: লাইভ HTMX admin approval ও OOB counter',
    goal: 'Approve বাটনে hx-post, hx-target="#topup-row-2", hx-swap="delete" এবং #pending-count-এ hx-swap-oob="true" বসান।',
    hint: 'বাটনে তিনটা hx-* এবং নিচের <span>-এ hx-swap-oob="true" দিন।'
  },
  'p4-03-s1': {
    title: 'ধাপ ১: ডেটা না মুছে ALTER TABLE দিয়ে column যোগ',
    goal: 'works table-এ priority column যোগ করুন, work #1-কে "urgent" করুন এবং SELECT করে দেখে নিন।',
    hint: "ALTER TABLE works ADD COLUMN priority TEXT DEFAULT 'normal'; এরপর UPDATE ও SELECT চালান।"
  },
  'p4-03-s2': {
    title: 'ধাপ ২: কাজ post-এ reward coins থেকে due-তে রাখা',
    goal: 'POST /works/create route-এ coins >= ? চেক করে coins কমিয়ে due বাড়ান (rowcount == 0 হলে 400), তারপর works-এ insert করুন।',
    hint: 'UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ? লিখুন।'
  },
  'p4-03-s3': {
    title: 'ধাপ ৩: race-safe work claiming (এক কাজ দুজন নিতে পারবে না)',
    goal: 'POST /works/<int:work_id>/take route-এ WHERE id = ? AND status = \'open\' AND poster_id != ? চেক করে rowcount == 0 হলে 409 দিন।',
    hint: "UPDATE works SET status = 'taken', taker_id = ? WHERE id = ? AND status = 'open' AND poster_id != ? চালান।"
  },
  'p4-04-s1': {
    title: 'ধাপ ১: কাজ শেষে escrow settlement (confirm_work SQL)',
    goal: 'BEGIN...COMMIT ব্লকে work #2-কে done করুন, nadia-র due 40 কমান আর rafi-র coins 40 বাড়ান।',
    hint: 'তিনটা UPDATE statement BEGIN; আর COMMIT;-এর ভেতর রাখুন।'
  },
  'p4-04-s2': {
    title: 'ধাপ ২: check_late_works() দিয়ে 50% late penalty',
    goal: 'deadline পার হওয়া taken কাজগুলো late মার্ক করুন, poster-এর due ফেরত দিন এবং দেরি করা worker-এর reward // 2 coin কাটুন।',
    hint: 'overdue loop চালিয়ে penalty = work["reward"] // 2 হিসাব করে poster ও taker আপডেট করুন।'
  },
  'p4-04-s3': {
    title: 'ধাপ ৩: লাইভ HTMX Work Board (afterbegin ও filter)',
    goal: 'form-এ hx-post="/works/create", hx-target="#work-list", hx-swap="afterbegin" এবং dropdown-এ hx-get="/works/filter" যোগ করুন।',
    hint: 'form-এ afterbegin এবং <select>-এ hx-trigger="change" দিন।'
  },

  // Phase 5
  'p5-01-s1': {
    title: 'ধাপ ১: role অনুযায়ী মোট ও approved user গোনা',
    goal: 'users table-কে role দিয়ে GROUP BY করে user_count আর CASE WHEN দিয়ে approved_count বের করুন। চার্টটাও সাথে সাথে দেখুন!',
    hint: 'SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_count এবং ORDER BY user_count DESC যোগ করুন।'
  },
  'p5-01-s2': {
    title: 'ধাপ ২: সবচেয়ে বেশি বিক্রি হওয়া আইটেম র‍্যাংক করা',
    goal: 'sales ও items JOIN করে items.name ধরে units_sold (SUM quantity) এবং revenue (SUM total_price) বের করুন।',
    hint: 'GROUP BY items.name ORDER BY units_sold DESC, revenue DESC ব্যবহার করুন।'
  },
  'p5-01-s3': {
    title: 'ধাপ ৩: strftime() দিয়ে পিক সেলিং আওয়ার বের করা',
    goal: "strftime('%H', sold_at) AS sale_hour দিয়ে প্রতি ঘণ্টার orders ও revenue বের করে লাইভ লাইন চার্ট দেখুন।",
    hint: "SELECT strftime('%H', sold_at) AS sale_hour, COUNT(*) AS orders, SUM(total_price) AS revenue FROM sales GROUP BY sale_hour ORDER BY sale_hour ASC;"
  },
  'p5-02-s1': {
    title: 'ধাপ ১: প্রতিটা work category-র গড়, সর্বনিম্ন ও সর্বোচ্চ reward',
    goal: 'works table-কে category দিয়ে GROUP BY করে work_count, ROUND(AVG(reward), 1) AS avg_reward, min_reward আর max_reward বের করুন।',
    hint: 'ORDER BY avg_reward DESC দিলে সবচেয়ে বেশি reward-এর category ওপরে আসবে।'
  },
  'p5-02-s2': {
    title: 'ধাপ ২: category অনুযায়ী মোট পরিশোধিত coin (done works)',
    goal: "WHERE status = 'done' দিয়ে ফিল্টার করে প্রতিটা category-র মোট coins_paid বের করুন।",
    hint: 'SUM(reward) AS coins_paid এবং GROUP BY category ORDER BY coins_paid DESC ব্যবহার করুন।'
  },
  'p5-02-s3': {
    title: 'ধাপ ৩: এক query-তেই done বনাম late তুলনা',
    goal: 'CASE WHEN ব্যবহার করে প্রতিটা category-র জন্য done_count আর late_count পাশাপাশি দেখান।',
    hint: "SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count এবং status = 'late'-এর জন্য late_count লিখুন।"
  },
  'p5-03-s1': {
    title: 'ধাপ ১: shop filter-সহ Flask /analytics route',
    goal: 'request.args.get("shop", "All") পড়ে সব shop বা নির্দিষ্ট shop-এর revenue ও top items query করে return করুন।',
    hint: 'shop != "All" হলে WHERE sales.shop = ? ব্যবহার করে total_revenue বের করুন।'
  },
  'p5-03-s2': {
    title: 'ধাপ ২: |tojson দিয়ে Chart.js-এ সেফ ডেটা পাঠানো',
    goal: 'template-এ {{ total_revenue }} এবং JavaScript-এ {{ labels | tojson }} ও {{ revenues | tojson }} বসিয়ে দিন।',
    hint: 'const chartLabels = {{ labels | tojson }}; এবং const chartData = {{ revenues | tojson }}; লিখুন।'
  },
  'p5-03-s3': {
    title: 'ধাপ ৩: লাইভ HTMX dashboard shop filter (0 Reload)',
    goal: '<select name="shop"> dropdown-এ hx-get="/analytics/fragment", hx-target="#analytics-panel" আর hx-trigger="change" দিন।',
    hint: 'তিনটা hx-* attribute <select> tag-এ বসিয়ে shop বদলে টেস্ট করুন।'
  },

  // Phase 6
  'p6-01-s1': {
    title: 'ধাপ ১: আপনার প্রথম Flask Blueprint তৈরি ও register',
    goal: 'shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop") বানিয়ে @shop_blueprint.get("/items") দিন এবং app.register_blueprint() কল করুন।',
    hint: 'Blueprint বানান, route decorator যোগ করুন এবং নিচে app.register_blueprint(shop_blueprint) লিখুন।'
  },
  'p6-01-s2': {
    title: 'ধাপ ২: দুটো Blueprint একসাথে mount করা',
    goal: 'shop_blueprint-এর সাথে works_blueprint (url_prefix="/works") এবং @works_blueprint.get("/board") যোগ করে register করুন।',
    hint: 'works_blueprint তৈরি করে app.register_blueprint(works_blueprint) কল করুন।'
  },
  'p6-01-s3': {
    title: 'ধাপ ৩: navbar-এ Blueprint url_for() ব্যবহার',
    goal: 'hardcoded href বাদ দিয়ে url_for("shop.catalog"), url_for("works.board") এবং url_for("analytics.dashboard") বসান।',
    hint: 'blueprint_name.function_name ফরম্যাটে তিনটা href আপডেট করে দিন।'
  },
  'p6-02-s1': {
    title: 'ধাপ ১: server-side validation দিয়ে KeyError ও ValueError আটকানো',
    goal: 'request.form.get("quantity", "").strip() দিয়ে চেক করুন input-টা পজিটিভ integer কি না; না হলে ("Invalid quantity", 400) ফেরত দিন।',
    hint: 'if not raw_quantity.isdigit() or int(raw_quantity) < 1: return "Invalid quantity", 400'
  },
  'p6-02-s2': {
    title: 'ধাপ ২: কাস্টম 404 ও 403 Error Handler যোগ করা',
    goal: '@app.errorhandler(404) ও @app.errorhandler(403) দিয়ে ঠিক status code-সহ কাস্টম মেসেজ ফেরত দিন।',
    hint: 'return "Custom 404: Page not found", 404 এবং return "Custom 403: Access denied", 403 লিখুন।'
  },
  'p6-02-s3': {
    title: 'ধাপ ৩: নীরব HTMX hx-target bug-টা খুঁজে ঠিক করা',
    goal: 'বাটনের ভুল hx-target="#wrong-feedback-box" বদলে আসল element "#item-feedback" করে দিন।',
    hint: 'hx-target="#item-feedback" করে বাটনে ক্লিক করে দেখুন টেক্সট আপডেট হচ্ছে কি না।'
  },
  'p6-03-s1': {
    title: 'ধাপ ১: |safe সরিয়ে XSS ঝুঁকি দূর করা',
    goal: 'student_bio থেকে | safe filter সরিয়ে দিন যেন <script> tag সেফভাবে escape হয়ে যায়।',
    hint: '{{ student_bio | safe }} বদলে শুধু {{ student_bio }} লিখুন।'
  },
  'p6-03-s2': {
    title: 'ধাপ ২: jsonify() দিয়ে ক্লিন JSON API endpoint',
    goal: 'GET /api/v1/items route-এ items query করে jsonify({"count": len(items), "items": items}), 200 ফেরত দিন।',
    hint: 'items = [dict(row) for row in rows] লিখে jsonify({"count": len(items), "items": items}), 200 return করুন।'
  },
  'p6-03-s3': {
    title: 'ধাপ ৩: HTMX hx-headers দিয়ে CSRF token পাঠানো',
    goal: 'বাটনে hx-headers=\'{"X-CSRF-Token": "tok_school_99"}\' যোগ করুন যেন সার্ভার CSRF চেক পাস করে (0 Reload)।',
    hint: '<button> tag-এ hx-headers=\'{"X-CSRF-Token": "tok_school_99"}\' বসিয়ে দিন।'
  }
};
