/* ==========================================================================
   bn-lessons.js — Natural, conversational Bengali for all 27 lessons
   Polite 'আপনি' tone, English technical keywords preserved the way
   native Bengali developers actually talk.
   ========================================================================== */
window.STUDY_BN_LESSONS = {
  'sql-01': {
    title: 'Tables, Types, Constraints ও PRAGMA table_info()',
    summary: 'PRIMARY KEY, UNIQUE, NOT NULL, DEFAULT আর CHECK দিয়ে ক্লিন SQLite table তৈরি করুন এবং PRAGMA table_info() চালিয়ে সাথে সাথে schema দেখে নিন।',
    problemHeading: 'নিয়ম ছাড়া table রাখলে ডেটা চুপচাপ নষ্ট হতে থাকে',
    problemParagraphs: [
      'কোনো rule ছাড়াই CREATE TABLE items (name TEXT, price INTEGER) লিখলে একই username দুবার ঢুকে যায়, দাম নেগেটিভ হতে পারে, বা stock ফাঁকা (NULL) রয়ে যায়। পরে Jinja2 বা coin হিসাব করতে গিয়ে এসব থেকেই bug শুরু হয়।',
      'Constraint (PRIMARY KEY AUTOINCREMENT, NOT NULL, UNIQUE, DEFAULT, CHECK) দিলে ভুল ডেটা database-এই আটকে যায়। Flask route-এ কোনো ভুল থাকলেও খারাপ ডেটা ভেতরে সেভ হতে পারবে না।'
    ],
    analogyTitle: 'সহজভাবে ভাবুন: Excel শিটের মতো, তবে rule-সহ',
    analogyParagraphs: [
      'প্রতিটা table একটা গোছানো Excel শিটের মতো — একেক column-এ একেক তথ্য, আর প্রতিটা row হলো একটা রেকর্ড। NOT NULL মানে ঘরটা খালি রাখা যাবে না, UNIQUE মানে একই মান দুবার নেওয়া যাবে না, আর DEFAULT 0 দিলে কিছু না পাঠালেও 0 বসে যাবে।',
      'PRIMARY KEY AUTOINCREMENT প্রতিটা নতুন row-কে একটা আলাদা সিরিয়াল নম্বর (1, 2, 3...) দেয়, যেটা আর কখনো বদলায় না।'
    ],
    syntaxIntro: 'CREATE TABLE IF NOT EXISTS লেখার সময়ই প্রতিটা column-এর type আর rule সেট করে দিন। পরে যেকোনো সময় PRAGMA table_info(table_name); চালিয়ে দেখে নিতে পারবেন।',
    recap: [
      'table তৈরির সময়ই PRIMARY KEY AUTOINCREMENT, NOT NULL, UNIQUE, DEFAULT আর CHECK দিয়ে রাখুন।',
      'SQLite-এ মূলত INTEGER, TEXT, REAL আর NULL থাকে — True/False সেভ হয় 1 আর 0 হিসেবে।',
      'PRAGMA table_info(table_name); চালিয়ে যেকোনো table-এর column ও default value চেক করে নিন।'
    ]
  },
  'sql-02': {
    title: 'SELECT, Filtering, Sorting ও Safe UPDATE / DELETE',
    summary: 'DISTINCT, alias (AS), LIKE, IN, BETWEEN, IS NULL, ORDER BY, LIMIT এবং WHERE guard দিয়ে নিরাপদ UPDATE/DELETE শিখুন।',
    problemHeading: 'সব ডেটা Python-এ টেনে এনে filter করলে অ্যাপ স্লো হয়',
    problemParagraphs: [
      'SELECT * FROM items চালিয়ে পুরো table Python-এ এনে if দিয়ে ছাঁকতে গেলে table বড় হলেই স্পিড কমে যাবে।',
      'filter (WHERE, LIKE, IN, IS NULL), sort (ORDER BY) আর limit (LIMIT) — এসব কাজ SQLite নিজেই অনেক দ্রুত করে শুধু আপনার দরকারি row-গুলো পাঠায়।'
    ],
    analogyTitle: 'পুরো শেলফ না ঘেঁটে দরকারের কয়টা বই নেওয়া',
    analogyParagraphs: [
      'WHERE ঠিক করে দেয় কোন row আসবে, ORDER BY সেগুলো সাজায়, আর LIMIT 3 দিলে শুধু ওপরের 3টা দেখাবে।',
      'UPDATE বা DELETE-এ WHERE দেওয়া আরও জরুরি। ভুল করে WHERE বাদ দিলে পুরো table-এর সব আইটেমের দাম বদলে যাবে!'
    ],
    syntaxIntro: 'SELECT query লেখার সময় এই ক্রমটা মনে রাখুন: FROM -> WHERE -> ORDER BY -> LIMIT।',
    recap: [
      'WHERE-এ AND, OR (bracket দিয়ে!), LIKE, IN, BETWEEN আর IS NULL ব্যবহার করুন।',
      'sort করতে ORDER BY col ASC/DESC এবং কম row আনতে LIMIT দিন।',
      'WHERE ছাড়া কখনো UPDATE বা DELETE চালাবেন না — stock বা coin কমাতে AND stock >= ? জুড়ে দিন।'
    ]
  },
  'sql-03': {
    title: 'Relational Tables, FOREIGN KEY ও ALTER TABLE Migrations',
    summary: 'FOREIGN KEY ও PRAGMA foreign_keys = ON দিয়ে table-গুলো কানেক্ট করুন, পুরো School Shop schema বুঝুন এবং ডেটা না মুছেই ALTER TABLE দিয়ে column বাড়ান।',
    problemHeading: 'নাম বারবার টেক্সট হিসেবে কপি করলে হিসাব এলোমেলো হয়ে যায়',
    problemParagraphs: [
      'sales table-এ student_id-এর বদলে "rafi" বা "Burger" লিখে রাখলে নাম বদলালে পুরোনো রেকর্ড মিলবে না, আর বানানে একটু ভুল ("Buregr") হলেই নতুন নকল আইটেম হয়ে যাবে।',
      'আরেকটা গুরুত্বপূর্ণ ব্যাপার: SQLite-এ default হিসেবে FOREIGN KEY বন্ধ থাকে। তাই প্রতিটা নতুন connection খুলেই PRAGMA foreign_keys = ON; চালাতে হয়।'
    ],
    analogyTitle: 'পুরো নাম না লিখে শুধু roll number ধরে রাখা',
    analogyParagraphs: [
      'users, items, sales, works — প্রতিটা table-এ এক ধরনের ডেটা রাখুন। sales-এ শুধু student_id আর item_id রাখলেই সব পরিষ্কার থাকে।',
      'পরে নতুন column দরকার হলে table DROP না করে ALTER TABLE ... ADD COLUMN চালান। আগের একটা ডেটাও মুছবে না।'
    ],
    syntaxIntro: 'connection খুলেই PRAGMA foreign_keys = ON; দিন, FOREIGN KEY (col) REFERENCES parent(id) দিয়ে লিংক করুন, আর নতুন column যোগ করতে ALTER TABLE ব্যবহার করুন।',
    recap: [
      'users, items, sales, works আর topups আলাদা table-এ রেখে numeric ID দিয়ে যুক্ত করুন।',
      'প্রতিটা নতুন SQLite connection-এ PRAGMA foreign_keys = ON; চালাতে ভুলবেন না।',
      'ডেটা ঠিক রেখে নতুন column যোগ করতে ALTER TABLE ... ADD COLUMN ... DEFAULT ... ব্যবহার করুন।'
    ]
  },
  'sql-04': {
    title: 'INNER JOIN, LEFT JOIN, Aliases ও COALESCE()',
    summary: 'table alias দিয়ে ID-এর বদলে আসল নাম তুলে আনুন, INNER JOIN আর LEFT JOIN-এর পার্থক্য বুঝুন এবং COALESCE() দিয়ে NULL-কে 0 বানিয়ে নিন।',
    problemHeading: 'শুধু ID নম্বর (student_id = 2, item_id = 1) দেখে কিছু বোঝা যায় না',
    problemParagraphs: [
      'অ্যাডমিন বা স্টুডেন্ট স্ক্রিনে দেখতে চায় "rafi 30 coin দিয়ে Burger কিনেছে" — সংখ্যা না। Python loop-এ প্রতিটা receipt-এর জন্য আলাদা query চালালে পেজ অনেক ধীর হয়ে যায়।',
      'একটা JOIN query-তেই SQLite তিনটা table একসাথে জুড়ে দেয়। আর LEFT JOIN + COALESCE() দিলে যে আইটেম এখনো একটাও বিক্রি হয়নি (যেমন Ruler), সেটাও 0 হয়ে লিস্টে থাকে।'
    ],
    analogyTitle: 'INNER JOIN বনাম LEFT JOIN-এর সহজ হিসাব',
    analogyParagraphs: [
      'INNER JOIN শুধু সেই row-গুলোই দেখায় যেগুলোর ম্যাচ দুই table-এই আছে।',
      'LEFT JOIN বাম দিকের table-এর সব row রাখে — ডান পাশে কিছু না থাকলে NULL বসিয়ে দেয়। COALESCE(val, 0) সেই NULL-টাকে 0 করে দেয়।'
    ],
    syntaxIntro: 'প্রতিটা table-কে ছোট alias (s, u, i) দিন, ON-এ PK = FK মেলান, আর বিক্রি না হওয়া row-ও রাখতে চাইলে LEFT JOIN + COALESCE() ব্যবহার করুন।',
    recap: [
      'দুই দিকেই ম্যাচ লাগলে INNER JOIN, আর 0-ম্যাচ row-ও দেখতে চাইলে LEFT JOIN নিন।',
      'একাধিক table থাকলে সবসময় alias prefix (s.id, u.username, i.name) লিখুন।',
      'COALESCE(val, 0) ব্যবহার করলে NULL এসে template বা chart ভাঙবে না।'
    ]
  },
  'sql-05': {
    title: 'GROUP BY, Aggregates, HAVING, CASE WHEN ও ROUND()',
    summary: 'COUNT, SUM, AVG, MIN, MAX, HAVING আর CASE WHEN দিয়ে এক query-তেই বড় table থেকে পরিষ্কার রিপোর্ট বের করুন।',
    problemHeading: 'Python loop দিয়ে হিসাব করা SQLite-এর চেয়ে অনেক ঝামেলার',
    problemParagraphs: [
      'Phase 5-এর ড্যাশবোর্ডে approved বনাম pending user, কোন shop-এ কত বিক্রি, বা কোন category-তে গড় reward কত — এসব Python dictionary দিয়ে করতে গেলে কোড বড় হয়, স্পিডও কমে।',
      'GROUP BY, HAVING আর CASE WHEN জানলে SQLite এক বারেই পুরো সামারি বানিয়ে দেবে।'
    ],
    analogyTitle: 'হিসাব করার আগে আলাদা আলাদা ভাগ করে নেওয়া',
    analogyParagraphs: [
      'WHERE হলো গ্রুপ করার আগেই অপ্রয়োজনীয় row বাদ দেওয়া। GROUP BY shop মানে Canteen আর Stationary আলাদা আলাদা করে রাখা।',
      'তারপর SUM/AVG/COUNT প্রতিটা গ্রুপের হিসাব করে, আর HAVING কম বিক্রির গ্রুপগুলো (যেমন 100-এর নিচে) বাদ দিয়ে দেয়।'
    ],
    syntaxIntro: 'মনে রাখবেন: WHERE চলে GROUP BY-এর আগে, HAVING চলে GROUP BY-এর পরে। এক query-তেই আলাদা আলাদা count করতে SUM(CASE WHEN ... THEN 1 ELSE 0 END) ব্যবহার করুন।',
    recap: [
      'row থেকে সামারি বের করতে GROUP BY-এর সাথে COUNT, SUM, AVG, MIN, MAX ও ROUND() ব্যবহার করুন।',
      'WHERE কাজ করে গ্রুপের আগে; HAVING কাজ করে গ্রুপের পরে।',
      'SUM(CASE WHEN cond THEN 1 ELSE 0 END) দিয়ে এক query-তেই একাধিক count তুলে আনতে পারবেন।'
    ]
  },
  'sql-06': {
    title: 'ISO-8601 Dates, strftime() ও Text Helpers',
    summary: 'ঠিকমতো sort হওয়ার জন্য ISO-8601 TEXT আকারে তারিখ সেভ করুন, strftime() দিয়ে ঘণ্টা/দিন/মাস বের করুন আর || দিয়ে টেক্সট জোড়া লাগান।',
    problemHeading: 'উল্টাপাল্টা ফরম্যাটে তারিখ রাখলে sorting আর chart দুটোই ভুল হয়',
    problemParagraphs: [
      'SQLite-এ আলাদা DATETIME type নেই। "4/3/2026" বা "Mar 4" লিখে রাখলে টেক্সট হিসেবে sort করার সময় "10/1/2026" ভুল করে "2/1/2026"-এর আগে চলে আসে।',
      'ISO-8601 (YYYY-MM-DD HH:MM:SS) ফরম্যাটে রাখলে সাধারণ < বা > তুলনাই ঠিকভাবে কাজ করে। আর strftime() দিয়ে এক লাইনে ঘণ্টা, দিন বা মাস আলাদা করে নেওয়া যায়।'
    ],
    analogyTitle: 'বড় থেকে ছোট ক্রম: বছর -> মাস -> দিন -> ঘণ্টা',
    analogyParagraphs: [
      'ISO-8601-এ সবচেয়ে বড় ইউনিট আগে বসে বলেই string তুলনা করলেও সময়ের ক্রম একদম ঠিক থাকে।',
      'strftime(\'%H\', sold_at) দিলে পুরো timestamp থেকে শুধু ঘণ্টাটুকু (যেমন "13") বের করে দেয়।'
    ],
    syntaxIntro: 'সব timestamp রাখুন YYYY-MM-DD HH:MM:SS (বা DEFAULT CURRENT_TIMESTAMP) আকারে, আর কাটার জন্য strftime(format, column) ব্যবহার করুন।',
    recap: [
      'তারিখ সবসময় ISO-8601 TEXT (YYYY-MM-DD HH:MM:SS) ফরম্যাটে সেভ করুন।',
      'strftime()-এ format string (\'%H\', \'%Y-%m-%d\', \'%Y-%m\') সবসময় প্রথম argument হিসেবে বসে।',
      'SQLite-এ টেক্সট জোড়া দিতে + নয়, || লাগে; সাথে UPPER(), LOWER(), LENGTH(), ABS()-ও ব্যবহার করতে পারবেন।'
    ]
  },
  'sql-07': {
    title: 'Atomic Transactions (BEGIN, COMMIT ও ROLLBACK)',
    summary: 'শুধু pure SQL দিয়েই coin আর stock-এর হিসাব একদম নিরাপদ রাখুন — BEGIN, COMMIT, ROLLBACK, SAVEPOINT আর guarded UPDATE।',
    problemHeading: 'মাঝপথে query আটকে গেলে coin আর stock-এর হিসাব মিলবে না',
    problemParagraphs: [
      'একটা Burger কিনতে তিনটা SQL কাজ হয়: coin কাটা, stock কমানো আর receipt সেভ করা। দ্বিতীয় ধাপের পর সমস্যা হলে student-এর coin কেটে যাবে, কিন্তু খাবার বা receipt কিছুই থাকবে না।',
      'Transaction তিনটা কাজকে এক গ্রুপে রাখে — হয় সবগুলো একসাথে সেভ হবে, নয়তো একটাও হবে না। আর এখানে শুধু pure SQL আছে; Flask-এর সাথে Python `sqlite3` জোড়া দেওয়ার কাজটা আমরা পরে Flask সেকশনে শিখব।'
    ],
    analogyTitle: 'হয় পুরোটা সেভ হবে, নয়তো কিছুই বদলাবে না',
    analogyParagraphs: [
      'BEGIN মানে কাজটা শুরু হলো, কিন্তু এখনো পাকা হয়নি। সব ঠিক থাকলে COMMIT দিয়ে স্থায়ীভাবে সেভ করে দিন। কোনো ভুল হলে ROLLBACK সব আগের অবস্থায় ফিরিয়ে আনবে।',
      'বড় transaction-এর মাঝখানে SAVEPOINT বসালে আগের সঠিক কাজগুলো না হারিয়েই শুধু পরের ভুল অংশটুকু বাতিল করতে পারবেন।'
    ],
    syntaxIntro: 'কয়েকটা লেখা বা আপডেটকে BEGIN ... COMMIT ব্লকে রাখুন, আর ভুল হলে ROLLBACK বা ROLLBACK TO ব্যবহার করুন।',
    recap: [
      'coin বা stock আপডেটের সব ধাপ BEGIN আর COMMIT-এর ভেতরে রাখুন।',
      'মাঝপথে কোনো ভুল হলে ROLLBACK দিয়ে পুরো পরিবর্তন আগের অবস্থায় ফিরিয়ে নিন।',
      'stock যেন কখনো নেগেটিভে না যায়, সেজন্য UPDATE-এ সবসময় `WHERE id = ... AND stock >= 1` শর্ত রাখুন।'
    ]
  },
  'be-01': {
    title: 'Backend Server কী? (Client ↔ Server ↔ Database)',
    summary: 'আপনার Python কোড আসলে কোথায় চলে, ব্রাউজার কেন সরাসরি SQLite ছুঁতে পারে না, আর localhost:5000 বলতে কী বোঝায় তা সহজভাবে বুঝে নিন।',
    problemHeading: 'HTML আর SQLite সরাসরি কথা বলতে পারে না কেন?',
    problemParagraphs: [
      'আপনি নিজের কম্পিউটারে `.db` ফাইলের সাথে SQL চালানো জানেন। কিন্তু আসল ওয়েবসাইটে ইউজারের ব্রাউজার চলে **তাঁর** ফোন বা ল্যাপটপে, আর আপনার `school_shop.db` থাকে **আপনার** সার্ভারে।',
      'ব্রাউজার যদি সরাসরি ডেটাবেস ছুঁতে পারত, তাহলে যে কেউ Chrome-এ F12 চেপে নিজের coin 999999 বানিয়ে ফেলত বা সব ডেটা মুছে দিত। তাই মাঝে একজন বিশ্বাসযোগ্য পাহারাদার লাগে — সেটিই আপনার **Backend Server (Flask)**।'
    ],
    analogyTitle: 'রেস্টুরেন্ট: ডাইনিং রুম, ওয়েটার/কিচেন আর স্টোররুম',
    analogyParagraphs: [
      '**Frontend (ব্রাউজার)** হলো কাস্টমারের হাতের মেনু। **Database (SQLite)** হলো তালাবদ্ধ স্টোররুম, যেখানে সব খাবার আর টাকা থাকে। কাস্টমারকে কখনো সরাসরি স্টোররুমে ঢুকতে দেওয়া হয় না।',
      '**Backend Server (Flask)** হলো ওয়েটার আর শেফ — সে নির্দিষ্ট একটা দরজা নম্বরে (**port**, যেমন `:5000`) অর্ডার শোনে, নিয়ম চেক করে, নিরাপদে SQLite আপডেট করে, আর ফলাফল (HTML বা JSON) ফিরিয়ে দেয়।'
    ],
    syntaxIntro: 'Backend server হলো এমন একটা Python প্রোগ্রাম যেটা বন্ধ না হয়ে চালু থাকে, একটা `host:port`-এ HTTP request শোনে, আর প্রতিটা ক্লিকের উত্তর দেয়।',
    recap: [
      'প্রতিটা আসল ওয়েব অ্যাপের ৩টা স্তর: **Browser (Client)** → **Backend Server (Flask)** → **Database (SQLite)**।',
      'ব্রাউজারকে কখনো সরাসরি বিশ্বাস করা যায় না — সব নিয়ম ও ডেটাবেস সুরক্ষা থাকে ব্যাকএন্ডে।',
      '`127.0.0.1:5000` (বা `localhost:5000`) মানে আপনার নিজের কম্পিউটার, আর দরজা নম্বর `5000`।',
      '`print()` শুধু টার্মিনালে লেখে; ব্রাউজারে উত্তর পাঠাতে হলে `return` করতে হবে।'
    ]
  },
  'be-02': {
    title: 'URL-এর গঠন, HTTP Request ও Response',
    summary: 'একটা URL-এর প্রতিটা অংশ চিনে নিন, HTTP request/response খাম কীভাবে কাজ করে দেখুন, আর GET/POST/PUT/DELETE ও status code বুঝুন।',
    problemHeading: 'URL আর Status Code-কে মুখস্থ জিনিস ভাবা বন্ধ করুন',
    problemParagraphs: [
      'অনেকেই না বুঝেই `request.args.get("q")` বা `return "Not found", 404` কপি-পেস্ট করেন। ফলে search ফাঁকা এলে বা `405` এরর দেখলে কী হয়েছে বোঝা মুশকিল হয়ে যায়।',
      'একটা URL-এর ৫টা অংশ আর HTTP মেসেজের ৩টা অংশ (start line, headers, body) একবার পরিষ্কার হয়ে গেলে Flask-এর প্রতিটা লাইন খুব সহজ মনে হবে।'
    ],
    analogyTitle: 'মুখ বন্ধ চিঠি পাঠানো আর উত্তর পাওয়া',
    analogyParagraphs: [
      '**HTTP Request** অনেকটা চিঠির মতো: **Method** (`GET`, `POST`) বলে কী চান, **Path** (`/shop`) হলো ঠিক কোন বিভাগ, **Headers** হলো খামের ওপরের লেবেল, আর **Body** হলো ভেতরের ফর্ম।',
      '**HTTP Response** হলো ফিরতি খাম: সামনের **Status Code** (`200`, `404`, `500`) দেখেই ব্রাউজার বুঝে নেয় কাজ হয়েছে, redirect করতে হবে, নাকি ভুল হয়েছে।'
    ],
    syntaxIntro: 'URL-এর `?` পরের মান পড়তে `request.args.get()`, আর POST ফর্মের ডেটা পড়তে `request.form.get()` ব্যবহার করুন। সাথে ঠিক status code ফেরত দিন।',
    recap: [
      'URL-এর ৫টা অংশ: **scheme** (`http`), **host** (`127.0.0.1`), **port** (`5000`), **path** (`/shop`), আর **query** (`?q=tea`)।',
      'URL-এর `?key=val` পড়ুন `request.args.get()` দিয়ে; POST ফর্ম পড়ুন `request.form.get()` দিয়ে।',
      'Status পরিবার: **2xx** সফল, **3xx** Redirect, **4xx** Client-এর ভুল, **5xx** সার্ভারের crash।',
      'পাসওয়ার্ড বা গোপন তথ্য কখনো `GET` query string-এ পাঠাবেন না।'
    ]
  },
  'be-03': {
    title: 'Routing কীভাবে কাজ করে ও Flask আসলে কী করে',
    summary: 'Flask কীভাবে URL দেখে সঠিক Python ফাংশন চালায়, <name> ধরনের dynamic URL নেয়, আর ফোল্ডারগুলো কীভাবে সাজানো থাকে তা জানুন।',
    problemHeading: 'Flask আসলে আমাদের কোন ঝামেলাটা কমিয়ে দেয়?',
    problemParagraphs: [
      'Flask ছাড়া raw Python দিয়ে ওয়েব বানাতে গেলে আপনাকে নিজেই HTTP টেক্সট ভাঙতে হতো, header আলাদা করতে হতো, URL মিলিয়ে দেখতে হতো, আর উত্তর সাজাতে হতো।',
      'Flask এই সব কাজ নিজেই করে। আপনি শুধু `@app.route(...)` দিয়ে **URL Map** সাজিয়ে দেবেন, HTML রাখবেন `templates/`-এ, আর CSS/JS/ছবি রাখবেন `static/`-এ।'
    ],
    analogyTitle: 'স্কুলের রিসেপশন ডিরেক্টরি',
    analogyParagraphs: [
      'Flask-এর ভেতরের **URL Map** হলো একটা তালিকার মতো: `GET /about` → `about()`, `GET /greet/<name>` → `greet(name)`, `POST /notes` → `add_note()`।',
      'কোনো request এলেই Flask তালিকাটা দেখে ঠিক ফাংশনটা চালায়, URL-এর `<name>` বা `<int:item_id>` মানটা বের করে দেয়, আর আপনার `return` করা উত্তরটা ব্রাউজারে পাঠিয়ে দেয়।'
    ],
    syntaxIntro: 'স্থায়ী পেজের জন্য static route আর আইডি বা নামের জন্য `<name>` / `<int:item_id>` dynamic route ব্যবহার করুন।',
    recap: [
      'Flask raw HTTP সামলে নেয় এবং **URL Map** দিয়ে ঠিক ফাংশনটা চালায়।',
      'শত শত আলাদা route না লিখে `<name>` বা `<int:item_id>` ব্যবহার করুন।',
      '`templates/` হলো প্রাইভেট Jinja2 HTML, `static/` হলো পাবলিক CSS/JS/ছবি — কখনো `.db` ফাইল `static/`-এ রাখবেন না।',
      'একই URL path-এ `GET` আর `POST` রাখা যায়, তবে ফাংশনের নাম দুটো আলাদা হতে হবে।'
    ]
  },
  'be-04': {
    title: 'Headers, Cookies, Stateless HTTP ও JSON বনাম HTML',
    summary: 'HTTP প্রতিবার আপনাকে ভুলে গেলে লগ-ইন মনে রাখে কীভাবে? Cookies, Flask session আর HTML বনাম jsonify()-এর পার্থক্য বুঝে নিন।',
    problemHeading: 'HTTP যদি সব ভুলে যায়, তাহলে লগ-ইন কাজ করে কীভাবে?',
    problemParagraphs: [
      'HTTP স্বভাবগতভাবেই **stateless** — একটা উত্তর পাঠিয়ে দিলেই সে আপনাকে ভুলে যায়। আপনি `/login` করার পর `/shop`-এ ক্লিক করলে HTTP ভাবে দুজন আলাদা মানুষ এসেছে।',
      'এই সমস্যা মেটাতেই **Cookie** (`Set-Cookie` → `Cookie` header) এসেছে। Flask এটাকে নিরাপদভাবে `session["user"]` দিয়ে সাইন করে দেয়, যাতে কেউ নকল করে অন্য কারও অ্যাকাউন্টে ঢুকতে না পারে।'
    ],
    analogyTitle: 'মেলায় ঢোকার সময় হাতের রিস্টব্যান্ড',
    analogyParagraphs: [
      'প্রবেশপথে আইডি দেখানোর পর (`POST /login`) স্টাফ আপনার হাতে একটা নকল-রোধী **রিস্টব্যান্ড** পরিয়ে দেয় (`Set-Cookie: session=...`)।',
      'এরপর প্রতিটা স্টলে (`/shop`, `/buy`) বারবার পাসওয়ার্ড দেখাতে হয় না — ব্রাউজার নিজেই রিস্টব্যান্ড দেখায় (`Cookie: session=...`)। আর মানুষ না হয়ে কোনো মোবাইল অ্যাপ এলে Flask HTML-এর বদলে **JSON** (`jsonify()`) পাঠায়।'
    ],
    syntaxIntro: 'Header প্রতিটা request/response-এর তথ্য বহন করে। সাইন করা `session` লগ-ইন মনে রাখে, আর `jsonify()` API-র জন্য JSON পাঠায়।',
    recap: [
      'HTTP **stateless** — পরের ক্লিকে আপনাকে চেনার জন্যই **Cookie** দরকার।',
      'Flask `session`-এ `app.secret_key` দিয়ে সাইন করা ছোট তথ্য (যেমন `user_id`) রাখুন।',
      'Signed মানে কিন্তু গোপন/encrypted নয় — তাই `session`-এ কখনো পাসওয়ার্ড রাখবেন না।',
      'ব্রাউজার আর HTMX-এর জন্য **HTML**, আর মোবাইল অ্যাপ/API-র জন্য **JSON** (`jsonify()`)।'
    ]
  },
  'p1-01': {
    title: 'HTTP সাইকেল ও আসল Multi-Route Flask',
    summary: 'একটা বড় "/" route-এ সবকিছু না রেখে প্রতিটা ফিচারের জন্য আলাদা route (/shop, /works, /admin) আর ঠিক HTTP method ও status code ব্যবহার করুন।',
    problemHeading: 'সবকিছু একটা "/" route-এ রাখলে কী ঝামেলা হয়?',
    problemParagraphs: [
      'আগের School Shop v0 অ্যাপে সব কাজই একটা "/" route-এর ভেতর লম্বা if/elif দিয়ে করা ছিল। নতুন কিছু যোগ করতে গেলেই কোড এলোমেলো হয়, আর ব্রাউজারের Back বাটন বা Bookmark-ও ঠিকমতো কাজ করে না।',
      'আসল web app-এ প্রতিটা পেজ আর কাজের আলাদা URL থাকে, সাথে ঠিক HTTP method (GET বনাম POST) এবং status code (200, 201, 403, 405)।'
    ],
    analogyTitle: 'এক টেবিলের বদলে আলাদা আলাদা কাউন্টার',
    analogyParagraphs: [
      'একজনকেই এক সাথে ক্যান্টিন, লাইব্রেরি আর অফিস সামলাতে দিলে যেমন বিশৃঙ্খলা হয়, একটা route-এ সবকিছু রাখলেও ঠিক তা-ই হয়।',
      'আলাদা route মানে আলাদা কাউন্টার: /shop শপের জন্য, /works কাজের বোর্ডের জন্য, /admin অনুমোদনের জন্য। GET মানে ডেটা দেখা, আর POST মানে ডেটা বদলানো।'
    ],
    syntaxIntro: 'Flask-এ @app.route বা @app.get/@app.post দিয়ে প্রতিটা URL-কে আলাদা Python function-এর সাথে যুক্ত করুন।',
    recap: [
      'প্রতিটা ফিচারের জন্য আলাদা route (/shop, /works, /admin) রাখুন — সব "/" এ ঢোকাবেন না।',
      'ডেটা পড়তে GET, আর কিছু তৈরি বা বদলাতে সবসময় POST ব্যবহার করুন।',
      'ঠিক HTTP status code (200 OK, 201 Created, 403 Forbidden, 405 Method Not Allowed) পাঠান।'
    ]
  },
  'p1-02': {
    title: 'SQLite sqlite3.Row ডেটা Jinja2 দিয়ে রেন্ডার করা',
    summary: 'row[0], row[1] না লিখে column-এর নাম (item["name"]) দিয়ে SQLite ডেটা সরাসরি Jinja2 template-এ দেখান।',
    problemHeading: 'row[2] ধরনের নম্বর দিয়ে কোড লিখলে সহজেই bug আসে',
    problemParagraphs: [
      'সাধারণ sqlite3 tuple-এ row[1], row[2] দেখে বোঝা যায় না কোনটা price আর কোনটা stock। পরে table-এ একটা column যোগ করলেই পুরো HTML উল্টাপাল্টা হয়ে যাবে।',
      'sqlite3.Row অন করে নিলে column-এর নাম ধরে (item["name"], item["price"]) ডেটা পড়া যায়, আর Jinja2 loop-এও খুব পরিষ্কারভাবে দেখানো যায়।'
    ],
    analogyTitle: 'নম্বরের বদলে নাম লেখা লেবেল',
    analogyParagraphs: [
      'row[2] মনে রাখা মানে মুখস্থ করে রাখা যে 3 নম্বর ঘরটা price। কিন্তু sqlite3.Row দিলে সরাসরি item["price"] বলেই ডেটা পাওয়া যায়।',
      'Jinja2 template সেই নাম ধরে {% for item in items %} loop চালিয়ে পুরো লিস্ট বানিয়ে ফেলে।'
    ],
    syntaxIntro: 'connection.row_factory = sqlite3.Row সেট করে render_template()-এ ডেটা পাঠিয়ে দিন, তারপর Jinja2-তে loop আর condition লিখুন।',
    recap: [
      'সবসময় connection.row_factory = sqlite3.Row সেট করুন, তাহলে column-এর নাম ধরে ডেটা পড়তে পারবেন।',
      'Jinja2-তে {{ ... }} দিয়ে মান দেখান, আর {% for %}, {% if %}, {% else %} দিয়ে logic লিখুন।',
      'লিস্ট খালি থাকলে {% else %} ব্লকে একটা পরিষ্কার মেসেজ দেখিয়ে দিন।'
    ]
  },
  'p1-03': {
    title: 'শেয়ার্ড লেআউট (base.html), url_for() ও Static CSS',
    summary: 'প্রতিটা HTML ফাইলে navbar আর CSS কপি না করে {% extends "base.html" %} আর url_for() দিয়ে ক্লিন template structure তৈরি করুন।',
    problemHeading: 'একই navbar ১০টা ফাইলে কপি করে রাখলে বদলাতে গিয়ে বিপদ হয়',
    problemParagraphs: [
      'প্রতিটা পেজে আলাদা করে <head>, CSS আর navbar কপি করলে নতুন একটা লিংক যোগ করতে গিয়ে ১০টা ফাইল খুলতে হবে।',
      'Jinja2 Template Inheritance (base.html) আর url_for() ব্যবহার করলে এক জায়গায় বদলালেই পুরো সাইটে আপডেট হয়ে যায়।'
    ],
    analogyTitle: 'কমন ফ্রেমের ভেতর পেজের মূল অংশ বসানো',
    analogyParagraphs: [
      'base.html-এ navbar, CSS আর footer এক জায়গায় সাজানো থাকে — মাঝে {% block content %} অংশটা শুধু প্রতিটা পেজের জন্য আলাদা।',
      'shop.html বা works.html শুধু ওই মাঝের অংশটুকু ভরে দেয়। আর url_for() থাকায় URL বদলালেও লিংক ভাঙে না।'
    ],
    syntaxIntro: 'base.html-এ {% block content %}{% endblock %} রেখে বাকি সব পেজে {% extends "base.html" %} লিখুন।',
    recap: [
      'সব পেজের কমন header, navbar আর footer একটাই base.html ফাইলে রাখুন।',
      '"/shop" বা "/static/style.css" এভাবে hardcode না করে সবসময় url_for() ব্যবহার করুন।',
      'যেকোনো পেজে আলাদা কিছু দেখাতে {% block title %} বা {% block content %} override করুন।'
    ]
  },
  'p2-01': {
    title: 'Dynamic URLs, Forms, Redirects ও flash() (PRG)',
    summary: 'dynamic URL (<int:item_id>), form handling আর Post-Redirect-Get (PRG) শিখে রিফ্রেশে ডাবল-চার্জ হওয়া বন্ধ করুন।',
    problemHeading: 'POST করার পর সরাসরি HTML রিটার্ন করলে রিফ্রেশেই সমস্যা হয়',
    problemParagraphs: [
      'কেউ Burger কিনে POST করার পর যদি সরাসরি HTML ফেরত দেন, আর সে ভুল করে Refresh (F5) চাপে — ব্রাউজার আবার POST পাঠিয়ে দ্বিতীয়বার coin কেটে নেবে!',
      'এর সমাধান হলো PRG: POST শেষ হলে flash() মেসেজ সেট করে 302 redirect(url_for(...)) পাঠিয়ে দিন, যেন ব্রাউজার একটা সেফ GET পেজে চলে যায়।'
    ],
    analogyTitle: 'অর্ডার জমা দিয়ে আলাদা রসিদ পেজে যাওয়া',
    analogyParagraphs: [
      'POST হলো কাউন্টারে পেমেন্ট করা, আর redirect হলো আপনাকে রসিদ পেজে নিয়ে যাওয়া। ওখানে দাঁড়িয়ে যতবারই রিফ্রেশ করুন, আর টাকা কাটবে না।',
      'flash() হলো এক-বারের মেসেজ — পরের পেজে একবার দেখিয়ে নিজে থেকেই চলে যায়।'
    ],
    syntaxIntro: 'dynamic parameter (<int:id>), request.form.get(), flash() আর redirect(url_for()) — এই চারটা একসাথে ব্যবহার করুন।',
    recap: [
      'URL থেকে ID নিতে <int:item_id> লিখুন — Flask নিজেই integer-এ নিয়ে নেয়।',
      'প্রতিটা সফল POST-এর শেষে flash() + redirect(url_for(...)) (PRG) ব্যবহার করুন।',
      'request.args হলো GET query (?q=)-এর জন্য, আর request.form হলো POST form-এর জন্য।'
    ]
  },
  'p2-02': {
    title: 'Python sqlite3 + Flask: ? Placeholder, row_factory ও rowcount',
    summary: 'Flask-এ নিরাপদে sqlite3 চালানোর পুরো নিয়ম এক জায়গায় শিখুন — ? tuple, sqlite3.Row, with connection:, cursor.rowcount ও IntegrityError।',
    problemHeading: 'f"SELECT ... WHERE name = \'{q}\'" কেন ব্যবহার করা যাবে না',
    problemParagraphs: [
      'সার্চ বক্সে কেউ "Rafi\'s Pen" লিখলেই f-string-এর SQL ভেঙে crash করবে। আর কেউ যদি "\' OR 1=1 --" লিখে দেয়, পুরো database বেরিয়ে যেতে বা মুছে যেতে পারে।',
      'SQLite-এ ? placeholder দিলে ইউজারের লেখাটা সবসময় সাধারণ টেক্সট হিসেবেই থাকে — আর Python-এ `with connection:`, `sqlite3.Row`, `cursor.rowcount == 0` এবং `IntegrityError` মিলেই কোডটাকে একদম নিরাপদ করে।'
    ],
    analogyTitle: 'command আর data আলাদা করে পাঠানো',
    analogyParagraphs: [
      'f-string লিখলে ইউজারের লেখাটা সরাসরি আপনার SQL query-র ভেতরে মিশে যায়। ? placeholder দিলে SQLite আগে query-র স্ট্রাকচার বুঝে নেয়, তারপর ডেটাটা আলাদাভাবে বসায়।',
      'তাই "Rafi\'s" বা যত quote-ই থাকুক, কোনো সমস্যা হয় না। আর মনে রাখবেন, `with connection:` অটো commit/rollback করে — কিন্তু `connection.close()` করে না!'
    ],
    syntaxIntro: 'SQL query-তে সবসময় ? বসিয়ে দ্বিতীয় argument-এ tuple (value,) পাঠান। একটা মান হলেও কমা দিতে ভুলবেন না!',
    recap: [
      'SQL query-র ভেতর কখনো f-string বা + দিয়ে user input জোড়া দেবেন না — সবসময় `?` ও `(val,)` ব্যবহার করুন।',
      '`connection.row_factory = sqlite3.Row` দিলে নাম ধরে পড়া যায়; `with connection:` অটো commit/rollback করে কিন্তু ফাইল close করে না।',
      'শর্তসহ UPDATE-এর পর `cursor.rowcount == 0` চেক করে 409 ফেরত দিন, আর নিয়ম ভাঙলে `sqlite3.IntegrityError` ধরুন।'
    ]
  },
  'p2-03': {
    title: 'HTMX-এর সাথে পরিচয়: পেজ রিলোড না করেই অংশ বদলানো',
    summary: 'বাড়তি JavaScript না লিখেই hx-post, hx-get, hx-target আর hx-swap দিয়ে 0-reload ওয়েব অ্যাপ বানান।',
    problemHeading: 'একটা ছোট বাটনে ক্লিকে পুরো পেজ আবার লোড হবে কেন?',
    problemParagraphs: [
      'সাধারণ HTML form-এ Burger কিনলে ব্রাউজার navbar, CSS, font, পুরো table সব আবার ডাউনলোড করে — স্ক্রিন ফ্ল্যাশ করে আর scroll position হারিয়ে যায়।',
      'HTMX থাকলে Flask শুধু ওই একটা <tr> পাঠিয়ে দেয়, আর ব্রাউজার পেজ রিলোড না করেই ঠিক ওই জায়গাটা বদলে নেয়।'
    ],
    analogyTitle: 'এক লাইন বদলাতে পুরো পেজ আবার প্রিন্ট না করা',
    analogyParagraphs: [
      'একটা আইটেমের stock 12 থেকে 11 হলে পুরো পেজ রিলোড করা মানে একটা সংখ্যা বদলাতে গিয়ে পুরো পাতাটা আবার আনা।',
      'HTMX শুধু #item-row-1 অংশটা সার্ভার থেকে এনে আপডেট করে দেয় — বাকি পুরো পেজ যেমন ছিল তেমনই থাকে।'
    ],
    syntaxIntro: 'HTML tag-এ hx-post বা hx-get, hx-target আর hx-swap দিন; আর Flask route থেকে শুধু ছোট HTML partial ফিরিয়ে দিন।',
    recap: [
      'hx-post / hx-get ব্যাকগ্রাউন্ডে Flask-এ রিকোয়েস্ট পাঠায় (HX-Request: true header সহ)।',
      'hx-target বলে দেয় কোন ID বদলাবে, আর hx-swap বলে দেয় কীভাবে বসবে (innerHTML, outerHTML, delete)।',
      'HTMX route থেকে পুরো base.html না, শুধু ছোট HTML partial ফিরিয়ে দেবেন।'
    ]
  },
  'p3-01': {
    title: 'Sessions, Cookies, Signup ও Hashed Passwords',
    summary: 'প্লেইন password-এর বদলে Werkzeug hashing (generate_password_hash / check_password_hash) আর signed Flask session cookie দিয়ে সেফ লগইন বানান।',
    problemHeading: 'password সরাসরি টেক্সট হিসেবে রাখা খুব ঝুঁকিপূর্ণ',
    problemParagraphs: [
      'আগের v0 অ্যাপে password সরাসরি "1234" হিসেবে সেভ থাকত। database ফাইলটা কারো হাতে পড়লেই সবার অ্যাকাউন্ট চলে যাবে।',
      'Werkzeug-এর generate_password_hash() password-কে একমুখী hash-এ বদলে দেয়। আর Flask-এর signed session cookie নিরাপদে user_id আর role মনে রাখে।'
    ],
    analogyTitle: 'আসল password না রেখে শুধু hash মিলিয়ে দেখা',
    analogyParagraphs: [
      'hash থেকে আসল password বের করা যায় না — কিন্তু লগইনের সময় check_password_hash() দিয়ে মিলিয়ে দেখা যায় যে ইউজার ঠিক password-ই দিয়েছে কি না।',
      'আর Flask session cookie SECRET_KEY দিয়ে sign করা থাকে, তাই কেউ ব্রাউজারে ওটা বদলালে সার্ভার সাথে সাথে ধরে ফেলে।'
    ],
    syntaxIntro: 'signup-এ generate_password_hash(), login-এ check_password_hash() + approved == 1 চেক, আর logout-এ session.clear() ব্যবহার করুন।',
    recap: [
      'কখনো database-এ plain password রাখবেন না — generate_password_hash() ব্যবহার করুন।',
      'login-এ hash মেলানোর সাথে user["approved"] == 1-ও চেক করুন।',
      'logout-এ session.clear() দিয়ে পুরো সেশন পরিষ্কার করে দিন।'
    ]
  },
  'p3-02': {
    title: 'OOP Roles (User -> Student/Vendor/Admin) ও সার্ভার গার্ড',
    summary: 'Python OOP inheritance-কে Flask session-এর সাথে জুড়ে দিন এবং প্রতিটা সেনসিটিভ route-এ server-side 403 ও shop ownership চেক বসান।',
    problemHeading: 'শুধু HTML বাটন লুকিয়ে রাখলেই অ্যাপ সেফ হয় না',
    problemParagraphs: [
      'অনেকে ভাবেন Jinja2-তে {% if role == "admin" %} দিয়ে বাটন হাইড করে দিলেই হলো। কিন্তু যে কেউ DevTools বা curl দিয়ে সরাসরি POST /admin পাঠাতে পারে, বা অন্য vendor-এর আইটেম বদলে দিতে পারে।',
      'আসল চেকটা থাকতে হবে Flask route-এ: session["role"] আর SQL-এ WHERE shop = ? দিয়ে প্রতিটা রিকোয়েস্ট যাচাই করতে হবে।'
    ],
    analogyTitle: 'শুধু লেখা সাইনবোর্ড নয়, দরজায় তালা লাগানো',
    analogyParagraphs: [
      'Jinja2-তে বাটন লুকানো শুধু দেখার সুবিধার জন্য। Flask route-এর 403 guard-ই হলো আসল নিরাপত্তা।',
      'vendor যেন শুধু নিজের shop-এর (Canteen বা Stationary) আইটেম এডিট করতে পারে, সেজন্য SQL-এ WHERE id = ? AND shop = ? যোগ করুন।'
    ],
    syntaxIntro: 'User base class থেকে Student, Vendor আর Admin বানান, আর প্রতিটা Flask route-এ role ও ownership চেক করুন।',
    recap: [
      'Jinja2-তে বাটন লুকানো শুধু UX-এর জন্য — আসল permission সবসময় Flask সার্ভারে চেক করুন।',
      'লগইন না থাকলে 302 (/login), আর ভুল role বা অন্যের ডেটা হলে 403 Forbidden পাঠান।',
      'vendor আপডেটে WHERE id = ? AND shop = ? দিয়ে cursor.rowcount == 0 চেক করতে ভুলবেন না।'
    ]
  },
  'p3-03': {
    title: 'Live Search, {% include %} Partials, hx-confirm ও Delete',
    summary: '300ms debounce-সহ live search বানান, {% include %} দিয়ে একই HTML পুনর্ব্যবহার করুন এবং hx-confirm + hx-swap="delete" দিয়ে নিরাপদে row মুছুন।',
    problemHeading: 'প্রতিটা অক্ষর চাপেই সার্ভার হিট আর একই HTML দুবার লেখা',
    problemParagraphs: [
      'live search-এ প্রতিটা key press-এ request পাঠালে সার্ভার অযথা ব্যস্ত হয়ে যায়। delay:300ms দিলে ইউজার টাইপ করা একটু থামালেই কেবল request যায়।',
      'আবার পুরো পেজ আর HTMX search-এর জন্য আলাদা HTML রাখলে ডিজাইন বদলাতে দুটো ফাইলই এডিট করতে হবে। {% include %} দিলে এই ঝামেলা থাকে না।'
    ],
    analogyTitle: 'একই টেবিল partial দুটো জায়গায় কাজে লাগানো',
    analogyParagraphs: [
      'partials/_item_rows.html একবার বানিয়ে রাখুন: পেজ লোডের সময় shop.html এটাকে {% include %} করে, আর search করার সময় Flask এই একই ফাইল HTMX-এ পাঠিয়ে দেয়।',
      'hx-confirm দিলে delete করার আগে একবার কনফার্মেশন নেবে, তারপর hx-swap="delete" দিয়ে ওই row সরিয়ে দেবে।'
    ],
    syntaxIntro: 'hx-trigger="keyup changed delay:300ms", {% include "partials/..." %} আর hx-swap="delete" একসাথে ব্যবহার করুন।',
    recap: [
      'live search-এ hx-trigger="keyup changed delay:300ms" ব্যবহার করে সার্ভারের চাপ কমান।',
      '{% include "partials/_item_rows.html" %} দিয়ে full-page আর HTMX-এর HTML এক রাখুন।',
      'delete বা reject বাটনে hx-confirm + hx-swap="delete" দিয়ে রাখুন।'
    ]
  },
  'p3-04': {
    title: 'Out-of-Band Swaps (hx-swap-oob) ও HX-Request স্মার্ট রুট',
    summary: 'একটা HTMX response-এই পেজের দুটো আলাদা জায়গা (যেমন table row আর navbar-এর coin badge) একসাথে আপডেট করুন এবং HX-Request header বুঝে route লিখুন।',
    problemHeading: 'Burger কেনার পর stock কমল, কিন্তু navbar-এর coin আগের মতোই রয়ে গেল!',
    problemParagraphs: [
      'hx-target একবারে শুধু একটা element (#item-row-1) বদলাতে পারে। অথচ Burger কিনলে ওপরের #wallet-coins ব্যাজও তো 120 থেকে 90 হওয়া দরকার!',
      'hx-swap-oob="true" থাকলে সার্ভার মূল HTML-এর সাথে বাড়তি একটা ছোট <span> পাঠিয়ে দেয়, আর HTMX একসাথেই দুটো জায়গা আপডেট করে ফেলে — কোনো রিলোড ছাড়াই।'
    ],
    analogyTitle: 'একই response-এ দুটো জায়গার আপডেট পাঠানো',
    analogyParagraphs: [
      'মূল অংশটা যায় #item-row-1-এ। আর সাথে থাকা id="wallet-coins" hx-swap-oob="true" এলিমেন্টটাকে HTMX নিজে থেকেই navbar-এ বসিয়ে দেয়।',
      'আবার Flask route-এ request.headers.get("HX-Request") চেক করলে একই URL (/shop) সাধারণ ভিজিটে পুরো পেজ আর HTMX ভিজিটে শুধু fragment ফিরিয়ে দিতে পারবে।'
    ],
    syntaxIntro: 'মূল HTML-এর সাথে hx-swap-oob="true" দেওয়া element পাঠান, আর Flask-এ request.headers.get("HX-Request") চেক করুন।',
    recap: [
      'hx-swap-oob="true" দিয়ে এক response-এই মূল target-এর বাইরের যেকোনো ID (যেমন navbar badge বা pending counter) আপডেট করতে পারবেন।',
      'OOB element-এর id অবশ্যই পেজে থাকা আসল element-এর id-এর সাথে হুবহু মিলতে হবে।',
      'request.headers.get("HX-Request") চেক করে একই route থেকে full page ও HTMX fragment দুটোই serve করুন।'
    ]
  },
  'p4-01': {
    title: 'Foreign Keys, JOIN ও sales হিস্ট্রি টেবিল ডিজাইন',
    summary: 'প্রতিটা বিক্রির হিসাব রাখতে FOREIGN KEY-সহ sales table বানান এবং INNER JOIN ও LEFT JOIN দিয়ে রিপোর্ট বের করুন।',
    problemHeading: 'আগের v0 শপে বিক্রির কোনো রেকর্ডই থাকত না',
    problemParagraphs: [
      'v0 অ্যাপে Burger কিনলে শুধু coin আর stock কমত — কে কিনল, কয়টা কিনল, কখন কিনল তার কোনো হিস্ট্রি থাকত না। ফলে analytics dashboard বানানোর উপায় ছিল না।',
      'sales table আর PRAGMA foreign_keys = ON যোগ করলে প্রতিটা কেনাকাটার একটা নির্ভরযোগ্য রেকর্ড তৈরি হয়।'
    ],
    analogyTitle: 'মাস্টার লিস্ট আলাদা রেখে sales-এ শুধু receipt রাখা',
    analogyParagraphs: [
      'users আর items হলো মূল লিস্ট, আর sales হলো receipt বই। কেনার সময়কার unit_price আলাদা করে সেভ রাখলে পরে দাম বদলালেও পুরোনো হিসাব ঠিক থাকে।',
      'INNER JOIN দিয়ে ক্রেতা আর আইটেমের নাম জোড়া লাগানো যায়, আর LEFT JOIN ... IS NULL দিয়ে দেখা যায় কোন আইটেম এখনো বিক্রি হয়নি।'
    ],
    syntaxIntro: 'প্রতিটা connection-এ PRAGMA foreign_keys = ON চালিয়ে FOREIGN KEY এবং INNER/LEFT JOIN ব্যবহার করুন।',
    recap: [
      'get_connection()-এ সবসময় PRAGMA foreign_keys = ON চালান, নাহলে SQLite foreign key চেক করবে না।',
      'sales table-এ কেনার সময়কার unit_price আর total_price আলাদা করে সেভ রাখুন।',
      'ম্যাচ করা row পেতে INNER JOIN, আর বিক্রি না হওয়া আইটেম খুঁজতে LEFT JOIN ... WHERE right.id IS NULL ব্যবহার করুন।'
    ]
  },
  'p4-02': {
    title: 'Atomic Transactions: টাকার লেনদেন ও Live HTMX অ্যাপ্রুভাল',
    summary: 'একাধিক SQL কাজকে transaction (BEGIN...COMMIT / with connection:) দিয়ে নিরাপদ করুন, double-click আটকান আর 0-reload HTMX admin approval বানান।',
    problemHeading: 'অর্ধেক লেনদেন আর double-click-এ ফ্রি coin তৈরি হওয়ার ঝুঁকি',
    problemParagraphs: [
      'coin কাটার পর stock কমাতে গিয়ে এরর এলে student-এর coin কেটে যাবে কিন্তু খাবার পাবে না। আবার admin পরপর দুবার Approve চাপলে দুবার coin ঢুকে যেতে পারে।',
      'with connection: transaction আর WHERE id = ? AND status = \'pending\' + cursor.rowcount == 0 — এই দুটো একসাথে ব্যবহার করলে এসব ঝামেলা আর হয় না।'
    ],
    analogyTitle: 'সব ঠিক থাকলে তবেই সেভ, আর এক ক্লিকেই লক',
    analogyParagraphs: [
      'transaction হলো একটা প্যাকেট: ভেতরের সব কাজ ঠিকঠাক হলেই COMMIT হয়, আর একটাও আটকে গেলে ROLLBACK হয়ে সব আগের মতো ফিরে যায়।',
      'WHERE status = \'pending\' থাকায় প্রথম ক্লিকে rowcount == 1 হয়, আর পরের ক্লিকে 0 হয়ে 409 Conflict ফিরে আসে।'
    ],
    syntaxIntro: 'SQL-এ BEGIN...COMMIT, Python-এ with connection:, আর HTMX-এ hx-swap="delete" + hx-swap-oob="true" ব্যবহার করুন।',
    recap: [
      'coin বা stock-এর সব মাল্টি-স্টেপ আপডেট BEGIN...COMMIT (বা with connection:)-এর ভেতরে রাখুন।',
      'balance ও status চেক Python-এ না করে SQL WHERE-এ দিন এবং cursor.rowcount == 0 যাচাই করুন।',
      'hx-swap="delete" আর OOB badge দিয়ে 0 reload-এই admin approval শেষ করুন।'
    ]
  },
  'p4-03': {
    title: 'Schema Evolution (ALTER TABLE), Coin Freeze ও Race-Safe Work Claim',
    summary: 'পুরোনো ডেটা না মুছে ALTER TABLE দিয়ে table আপগ্রেড করুন, কাজ post হলে coin-কে due-তে আটকে রাখুন এবং দুজন একসাথে একই কাজ নেওয়ার ঝামেলা আটকান।',
    problemHeading: 'চলমান database আপগ্রেড আর escrow coin সুরক্ষিত রাখা',
    problemParagraphs: [
      'লাইভ database-এ নতুন column (category, priority) যোগ করতে গিয়ে table DROP করলে সব ডেটা চলে যাবে। তাই PRAGMA table_info + ALTER TABLE দরকার।',
      'আবার Work Board-এ কাজ post করার সাথে সাথে reward coin-টা due-তে আটকে না রাখলে poster সেই টাকা ক্যান্টিনে খরচ করে ফেলতে পারে।'
    ],
    analogyTitle: 'আগেই টাকা আলাদা করে রাখা, আর একজনকেই কাজটা দেওয়া',
    analogyParagraphs: [
      'Nadia 40 coin-এর কাজ post করলে তার coins থেকে 40 কেটে due-তে জমা থাকে। এতে যে কাজটা নেবে সে নিশ্চিত থাকে যে কাজ শেষে পেমেন্ট পাবে।',
      'আর WHERE status = \'open\' AND poster_id != ? চেক থাকায় একই কাজ দুজন নিতে পারে না, কেউ নিজের কাজও নিজে নিতে পারে না।'
    ],
    syntaxIntro: 'ALTER TABLE দিয়ে নিরাপদে column বাড়ান, post করার সময় coins -> due সরিয়ে রাখুন এবং take করার সময় rowcount == 0 চেক করুন।',
    recap: [
      'নতুন column লাগলে PRAGMA table_info(table) দেখে ALTER TABLE ADD COLUMN চালান।',
      'কাজ post-এ coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ? দিয়ে escrow করুন।',
      'কাজ নেওয়ায় WHERE id = ? AND status = \'open\' AND poster_id != ? আর rowcount == 0 চেক করতে ভুলবেন না।'
    ]
  },
  'p4-04': {
    title: 'Deadlines, Late Penalties (check_late_works) ও Live HTMX Work Board',
    summary: 'কাজ শেষে escrow পেমেন্ট settle করুন, deadline পেরিয়ে গেলে 50% late penalty কাটুন এবং afterbegin + category filter সহ live HTMX Work Board বানান।',
    problemHeading: 'ডেডলাইন শেষ হওয়া কাজ আটকে থাকা আর স্লো board',
    problemParagraphs: [
      'কেউ কাজ নিয়ে deadline পার করে ফেললে check_late_works() না থাকলে poster-এর coin due-তেই আটকে থেকে যাবে।',
      'আবার নতুন কাজ post করলে বা category filter বদলালে পুরো পেজ রিলোড না করে HTMX দিয়ে সাথে সাথে board-এর ওপরে নতুন কার্ড আসাটাই ভালো UX।'
    ],
    analogyTitle: 'সময় শেষ হলে অটো হিসাব, আর নতুন কার্ড ওপরে যোগ হওয়া',
    analogyParagraphs: [
      'check_late_works() দেখে কোন কাজের সময় শেষ হয়েছে: poster-এর due ফেরত দেয়, আর দেরি করা worker-এর কাছ থেকে reward // 2 (50%) কেটে নেয়।',
      'hx-swap="afterbegin" দিলে আগের কার্ডগুলো না সরিয়েই #work-list-এর একদম শুরুতে নতুন কার্ড বসে যায়।'
    ],
    syntaxIntro: 'ISO-8601 deadline তুলনা, integer division (// 2) এবং hx-swap="afterbegin" ব্যবহার করুন।',
    recap: [
      'কাজ confirm হলে এক transaction-এ status="done", poster.due কমানো আর taker.coins বাড়ানো — সব একসাথে করুন।',
      'late penalty হিসাব করতে সবসময় integer division (reward // 2) ব্যবহার করুন।',
      'নতুন কার্ড ওপরে যোগ করতে hx-swap="afterbegin" আর filter dropdown-এ hx-trigger="change" দিন।'
    ]
  },
  'p5-01': {
    title: 'User, Sales ও Time-Series SQL Analytics',
    summary: 'GROUP BY, SUM(), COUNT(), CASE WHEN আর strftime() দিয়ে মোট user, সবচেয়ে বেশি বিক্রি হওয়া আইটেম এবং পিক সেলিং আওয়ার বের করুন।',
    problemHeading: 'হাজারটা receipt দেখে হাতে হিসাব করা সম্ভব না',
    problemParagraphs: [
      'প্রিন্সিপাল বা অ্যাডমিন জানতে চান: কতজন student ও vendor আছে? কোন আইটেম বেশি চলছে? আর কোন সময়টায় ক্যান্টিনে সবচেয়ে বেশি ভিড় হয়?',
      'সব row Python-এ নিয়ে লুপ চালানোর বদলে SQLite-এর GROUP BY আর strftime() খুব দ্রুত নিখুঁত রিপোর্ট বের করে দেয়।'
    ],
    analogyTitle: 'ঘণ্টা বা আইটেম ধরে আলাদা আলাদা হিসাব করা',
    analogyParagraphs: [
      'GROUP BY মানে প্রতিটা আইটেম বা প্রতিটা ঘণ্টার ("09", "13") আলাদা গ্রুপ বানানো। SQLite প্রতিটি গ্রুপের জন্য SUM() আর COUNT() করে দেয়।',
      'strftime(\'%H\', sold_at) দিয়ে পুরো তারিখ থেকে শুধু ঘণ্টাটুকু ("13") আলাদা করে নেওয়া যায়।'
    ],
    syntaxIntro: 'JOIN, GROUP BY, SUM(quantity), SUM(total_price), CASE WHEN আর strftime(\'%H\', sold_at) দিয়ে ড্যাশবোর্ডের ডেটা তৈরি করুন।',
    recap: [
      'order সংখ্যার জন্য COUNT(*) আর মোট কত পিস বিক্রি হলো তার জন্য SUM(quantity) ব্যবহার করুন।',
      'পিক আওয়ার বের করতে strftime(\'%H\', sold_at) আর মাসিক আয়ের জন্য strftime(\'%Y-%m\', sold_at) নিন।',
      'গ্রুপের হিসাবের ওপর শর্ত দিতে WHERE না, HAVING ব্যবহার করুন।'
    ]
  },
  'p5-02': {
    title: 'Work Board Price ও Category Analytics',
    summary: 'প্রতিটা work category-র গড়, সর্বনিম্ন ও সর্বোচ্চ reward, মোট পরিশোধিত coin এবং done বনাম late রেট এক সাথে বের করুন।',
    problemHeading: 'কত coin offer করা উচিত আর কোন category-তে বেশি দেরি হচ্ছে?',
    problemParagraphs: [
      'নতুন student-রা অনেক সময় বোঝে না Design বা Coding কাজের জন্য কত coin দেওয়া ঠিক হবে। আবার admin-ও জানতে চান কোন category-তে বেশি কাজ late হচ্ছে।',
      'ROUND(AVG(reward), 1), MIN, MAX আর CASE WHEN দিয়ে একটা query-তেই পুরো ছবি পরিষ্কার হয়ে যায়।'
    ],
    analogyTitle: 'ক্যাটাগরি অনুযায়ী দরদাম ও পারফরম্যান্স রিপোর্ট',
    analogyParagraphs: [
      'AVG/MIN/MAX হলো একটা কাজের প্রাইস গাইড। আর একই row-তে done_count আর late_count পাশাপাশি থাকলে সহজেই বোঝা যায় কোন category-তে কাজ ঠিকমতো শেষ হচ্ছে।',
      'COALESCE(SUM(...), 0) রাখলে কোনো category ফাঁকা থাকলেও None-এর বদলে 0 পাবেন।'
    ],
    syntaxIntro: 'ROUND(AVG(reward), 1), MIN/MAX, COALESCE এবং SUM(CASE WHEN status = ... THEN 1 ELSE 0 END) একসাথে ব্যবহার করুন।',
    recap: [
      'ড্যাশবোর্ডে পরিষ্কার সংখ্যা দেখাতে ROUND(AVG(reward), 1) ব্যবহার করুন।',
      'এক query-তেই done আর late আলাদা গুনতে WHERE না দিয়ে SUM(CASE WHEN ...) নিন।',
      'খালি রেজাল্টে error এড়াতে COALESCE(SUM(...), 0) দিয়ে রাখুন।'
    ]
  },
  'p5-03': {
    title: 'লাইভ Analytics Dashboard (|tojson + Chart.js + HTMX)',
    summary: 'SQLite analytics-কে Flask dashboard-এ কানেক্ট করুন, |tojson দিয়ে সেফভাবে Chart.js-এ ডেটা পাঠান এবং HTMX filter দিয়ে 0 reload-এ চার্ট আপডেট করুন।',
    problemHeading: 'SQL table থেকে পরিষ্কার ভিজ্যুয়াল dashboard বানানো',
    problemParagraphs: [
      'admin-রা তো আর SQL চালিয়ে দেখবেন না — তাঁদের দরকার KPI card, bar/line chart আর একটা সহজ shop filter dropdown।',
      'Python list সরাসরি <script>-এ বসিয়ে দিলে quote ভেঙে যায় এবং XSS-এর ঝুঁকিও থাকে। এজন্য Jinja2-এর |tojson filter ব্যবহার করা জরুরি।'
    ],
    analogyTitle: 'Python ডেটাকে সেফভাবে JavaScript-এ পাঠানো',
    analogyParagraphs: [
      'Python-এ single quote আর True চলে, কিন্তু JavaScript/JSON চায় double quote আর true। {{ labels | tojson }} ঠিক এই রূপান্তরটা সেফভাবে করে দেয়।',
      'আর HTMX <select> dropdown-এ shop বদলালেই শুধু #analytics-panel আপডেট হয় — পেজ রিলোড করতে হয় না।'
    ],
    syntaxIntro: 'sqlite3.Row থেকে সাধারণ Python list বানান, {{ labels | tojson }} দিয়ে Chart.js-এ পাঠান, আর hx-trigger="change" দিয়ে filter চালান।',
    recap: [
      '|tojson ব্যবহারের আগে sqlite3.Row-কে সাধারণ list বা dict-এ নিয়ে নিন।',
      '<script> ব্লকে ডেটা পাঠাতে সবসময় {{ data | tojson }} ব্যবহার করুন।',
      'HTMX filter <select>-এ name attribute আর hx-trigger="change" দিতে ভুলবেন না।'
    ]
  },
  'p6-01': {
    title: 'মডুলার আর্কিটেকচার ও Flask Blueprints',
    summary: 'বড় এক ফাইলের app.py ভেঙে auth, shop, works, admin আর analytics-এর জন্য আলাদা Flask Blueprint বানান এবং url_for("shop.catalog") দিয়ে লিংক করুন।',
    problemHeading: 'একটাই app.py ১০০০ লাইনের হয়ে গেলে কী সমস্যা হয়?',
    problemParagraphs: [
      'অ্যাপ একটু বড় হলেই সব route এক ফাইলে রাখা মুশকিল হয়ে পড়ে — কোড খুঁজে পাওয়া, bug ঠিক করা বা একসাথে কাজ করা সবই কঠিন লাগে।',
      'Flask Blueprint প্রতিটা ফিচারকে আলাদা ফাইলে (routes/shop.py, routes/works.py) রাখে, আর মূল app.py ৩০–৪০ লাইনেই একদম পরিষ্কার থাকে।'
    ],
    analogyTitle: 'আলাদা আলাদা ফাইলে ফিচার ভাগ করে রাখা',
    analogyParagraphs: [
      'যেমন একটা স্কুলে অফিস, লাইব্রেরি আর ল্যাব আলাদা থাকে, তেমনই shop, works আর analytics আলাদা Blueprint ফাইলে রাখলে গোছানো থাকে।',
      'app.py শুধু app.register_blueprint(...) দিয়ে সবগুলোকে যুক্ত করে দেয় — circular import-এর ঝামেলাও কমে যায়।'
    ],
    syntaxIntro: 'Blueprint("shop", __name__, url_prefix="/shop") বানিয়ে app.register_blueprint() কল করুন এবং url_for("shop.catalog") ব্যবহার করুন।',
    recap: [
      'ফিচার অনুযায়ী route-গুলো আলাদা Blueprint ফাইলে ভাগ করে রাখুন।',
      'Blueprint বানানোর পর app.py-তে app.register_blueprint() কল করতে ভুলবেন না, নাহলে 404 আসবে।',
      'template-এ Blueprint route-এর লিংক লিখতে url_for("blueprint_name.func_name") ব্যবহার করুন।'
    ]
  },
  'p6-02': {
    title: 'Validation, Traceback ডিবাগিং ও কাস্টম Error Pages',
    summary: 'ভুল form input (যেমন "abc" বা নেগেটিভ সংখ্যা) 400 error দিয়ে সেফভাবে সামলান, সাধারণ bug দ্রুত ডিবাগ করুন এবং কাস্টম 403/404 পেজ বানান।',
    problemHeading: 'খারাপ input দিলে 500 crash আর নীরব HTMX bug',
    problemParagraphs: [
      'কেউ quantity ঘরে "abc" লিখে পাঠালে int(request.form["quantity"]) সাথে সাথে 500 Internal Server Error দিয়ে crash করবে।',
      'আবার HTMX-এ hx-target-এর ID ভুল লিখলে কোনো error দেখায় না, বাটন ক্লিক করলেও কিছু হয় না। ঠিক validation, traceback পড়া আর @app.errorhandler জানা থাকলে এসব দ্রুত ধরা যায়।'
    ],
    analogyTitle: 'Traceback নিচ থেকে পড়া ও পরিষ্কার error মেসেজ দেওয়া',
    analogyParagraphs: [
      'server validation ভুল input দেখে 500 crash না করে পরিষ্কারভাবে বলে দেয় "পজিটিভ সংখ্যা দিন" (400)। আর কাস্টম 404 পেজ হারিয়ে যাওয়া ইউজারকে ঠিক রাস্তা দেখায়।',
      'Python Traceback সবসময় নিচ থেকে ওপর দিকে পড়ুন — একদম শেষ লাইনে error-এর আসল নাম, আর ঠিক ওপরে আপনার ফাইলের লাইন নম্বর থাকে।'
    ],
    syntaxIntro: 'request.form.get() + .isdigit() validation, abort(404/403) এবং @app.errorhandler(code) (status code সহ!) ব্যবহার করুন।',
    recap: [
      'শুধু HTML required attribute-এর ওপর ভরসা করবেন না — সার্ভারে validation অবশ্যই রাখুন।',
      '@app.errorhandler(404) থেকে সবসময় status code (..., 404) ফেরত দিন।',
      'HTMX ক্লিক কাজ না করলে আগে দেখুন hx-target-এর ID পেজে ঠিকমতো আছে কি না।'
    ]
  },
  'p6-03': {
    title: 'Production Security, Going Live ও JSON APIs বনাম HTMX',
    summary: 'XSS (|safe-এর ঝুঁকি) ও CSRF (HTMX hx-headers) ঠিক করুন, ENV SECRET_KEY + Gunicorn/Waitress দিয়ে লাইভ করুন এবং কখন jsonify() API নেবেন তা জানুন।',
    problemHeading: 'development setting নিয়ে লাইভ সার্ভারে যাওয়া নিরাপদ না',
    problemParagraphs: [
      'debug=True, hardcoded SECRET_KEY = "1234", বা user text-এ |safe রেখে লাইভ করলে অ্যাপ খুব সহজেই আক্রান্ত হতে পারে।',
      'আবার প্রজেক্ট বড় হলে এটাও বোঝা জরুরি কখন HTMX HTML fragment পাঠাবেন, আর কখন মোবাইল অ্যাপের জন্য jsonify() JSON API দেবেন।'
    ],
    analogyTitle: 'একই backend থেকে দুটো আউটপুট: HTML আর JSON',
    analogyParagraphs: [
      'লাইভ করার আগে বেসিক নিরাপত্তা ঠিক করে নিন: SECRET_KEY রাখুন environment variable-এ, debug=False রাখুন, |safe বাদ দিন আর hx-headers দিয়ে CSRF token পাঠান।',
      'একই Flask + SQLite backend দুভাবেই কাজ করতে পারে: ওয়েব ব্রাউজারের জন্য HTMX HTML, আর মোবাইল বা অন্য অ্যাপের জন্য /api/v1/* JSON।'
    ],
    syntaxIntro: 'os.environ.get("SECRET_KEY"), Jinja2 auto-escaping, hx-headers CSRF, Gunicorn/Waitress আর jsonify() ব্যবহার করুন।',
    recap: [
      'user input-এ কখনো |safe ব্যবহার করবেন না — Jinja2-এর auto-escaping নিজেই XSS আটকে রাখে।',
      '<body>-তে hx-headers দিয়ে সব HTMX request-এ X-CSRF-Token পাঠান এবং সার্ভারে চেক করুন।',
      'production-এ debug=False রেখে Gunicorn (Linux/macOS) বা Waitress (Windows) চালান।',
      'ওয়েব UI-এর জন্য HTMX এবং মোবাইল বা অন্য অ্যাপের জন্য jsonify() JSON API ব্যবহার করুন।'
    ]
  }
};
