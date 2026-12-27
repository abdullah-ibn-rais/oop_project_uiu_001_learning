# Now without me || এবার আমাকে ছাড়া
> An empty folder and a checklist. Build it again, in your own way. || ফাঁকা folder আর একটা list। নিজের মতো করে আবার বানাও।
flags: solo

=== p11-01 || People || মানুষ
file: app.py
open: /
fresh: yes
--- teach
You followed every step so far. Following and building are different skills, so now the files are empty. This is where it really becomes yours.

Work from memory. When you are stuck for more than ten minutes, look at your old project, **close it**, and then write. The checks only look at the website from outside, so your files, classes and design can be completely different from mine.

This project is saved separately, in `campus_coin_solo`. You may add new files with the + button.
--- teach.bn
এতগুলো step তুমি আমার সাথে হেঁটেছ। কিন্তু কারও পেছনে হাঁটা আর একা রাস্তা চেনা এক জিনিস না। তাই এবার সব file ফাঁকা। Project-টা সত্যিকারের তোমার হবে এখানেই।

মনে করে লেখার চেষ্টা করো। দশ মিনিটের বেশি আটকে থাকলে পুরোনো project খুলে দেখো, তারপর **বন্ধ করো**, তারপর লেখো। দেখে দেখে copy করলে কিছুই থাকবে না।

Check-গুলো শুধু বাইরে থেকে website-টা দেখে। তাই তোমার file, class, blueprint আমার থেকে একদম আলাদা হতে পারে, কোনো সমস্যা নেই। আলাদা হলেই বরং ভালো, মানে নিজে ভেবেছ।

এটা আলাদা করে `campus_coin_solo` folder-এ জমা হবে। + button দিয়ে নতুন file বানাতে পারবে।

ঘাবড়ে যাওয়াটা স্বাভাবিক। একটা route দিয়ে শুরু করো, বাকিটা আসবে।
--- do
Build signup and login for three kinds of people:

- `/signup`: form with `name`, `password`, `role` (`student` or `vendor`, nothing else)
- `/login`: form with `name`, `password`. Pending people cannot get in
- a ready admin: `admin` / `admin123`
- `/`: shows `Hello rafi, you are student`, or redirects to `/login`
- `POST /logout`
- Users live in `campus.db`, in a table `users` with a `status` column; passwords are hashed
- Use an abstract `User` class with three children
--- do.bn
তিন ধরনের মানুষের জন্য signup আর login বানাও:

- `/signup`: form-এ `name`, `password`, `role` (`student` বা `vendor`, আর কিছু না)
- `/login`: form-এ `name`, `password`। Pending কেউ ঢুকতে পারবে না
- তৈরি একজন admin: `admin` / `admin123`
- `/`: দেখাবে `Hello rafi, you are student`, নাহলে `/login`-এ পাঠাবে
- `POST /logout`
- মানুষ থাকবে `campus.db`-তে, `users` table-এ, একটা `status` column সহ; password hash করা
- একটা abstract `User` class আর তার তিন child ব্যবহার করো
--- hint
A good order: a route that says hello, then templates, the User classes, the table, signup, login, session. Test after each one. || ভালো একটা ক্রম: hello বলা route, তারপর template, User class, table, signup, login, session। প্রতিটার পরে চালিয়ে দেখো।
--- from a4-44
--- check Signup stores a pending person with a hashed password || Signup করলে pending মানুষ জমা হয়, password hash করা
b = Browser()
b.post("/signup", name="sadia", password="mango99", role="student")
r = rows("SELECT * FROM users WHERE name = 'sadia'")
assert len(r) == 1 and r[0]["status"] == "pending" and "mango99" not in str(tuple(r[0]))
assert "hello" not in b.go("/login", name="sadia", password="mango99").text.lower()
--- check Nobody can sign up as admin || কেউ admin হয়ে signup করতে পারে না
Browser().post("/signup", name="evil", password="mango99", role="admin")
assert one("SELECT COUNT(*) FROM users WHERE name = 'evil'") == 0
--- check The three kinds each get their greeting || তিন ধরনের মানুষ যার যার হ্যালো পায়
for who, role in (("sadia", "student"), ("kamal", "vendor")):
    Browser().post("/signup", name=who, password="mango99", role=role)
run_sql("UPDATE users SET status = 'approved'")
for who, role, pw in (("sadia", "student", "mango99"), ("kamal", "vendor", "mango99"), ("admin", "admin", "admin123")):
    b = Browser()
    b.post("/login", name=who, password=pw)
    assert f"hello {who}, you are {role}" in b.get("/"), f"No greeting for {who} || {who}-এর জন্য হ্যালো নেই"
    b.post("/logout")
    assert b.get("/").status in (301, 302, 303)

=== p11-02 || Approvals and coins || অনুমোদন আর coin
file: app.py
open: /coins
--- teach
Same rules as before, your own code. Plan on paper first: which tables, which one function moves the coins, what belongs in one transaction?
--- teach.bn
নিয়ম আগের মতোই, code তোমার নিজের। আগে কাগজে একটু ভেবে নাও: কোন কোন table লাগবে, coin নড়াবে কোন একটা function, আর কোন কোন কাজ এক transaction-এ থাকবে?
--- do
- `/admin` lists pending people; `POST /admin/users/<id>/approved` or `/rejected` decides, only once, only by the admin
- An approved student starts with 100 coins
- `/coins` shows `Total: 100`, `Frozen: 0`, `Free: 100` and the history
- `POST /coins/send` with `to` and `amount`
- `POST /coins/topup` with `amount`; the admin decides at `POST /admin/requests/<id>/approved` or `/rejected`
- Breaking a rule never crashes and never changes a balance
--- do.bn
- `/admin`-এ pending মানুষের list; `POST /admin/users/<id>/approved` বা `/rejected` দিয়ে সিদ্ধান্ত, একবারই, শুধু admin
- Approved student ১০০ coin দিয়ে শুরু করে
- `/coins`-এ দেখাবে `Total: 100`, `Frozen: 0`, `Free: 100` আর ইতিহাস
- `POST /coins/send`, সাথে `to` আর `amount`
- `POST /coins/topup`, সাথে `amount`; admin সিদ্ধান্ত দেয় `POST /admin/requests/<id>/approved` বা `/rejected`-এ
- নিয়ম ভাঙলে কখনো crash হবে না, balance-ও বদলাবে না
--- hint
Build in this order: approve a person, give 100, show the page, send, top-up. || এই ক্রমে বানাও: মানুষ approve, ১০০ coin দেওয়া, page দেখানো, পাঠানো, top-up।
--- from p6-10
--- check From signup to 100 coins || Signup থেকে ১০০ coin পর্যন্ত
a = enter("admin")
Browser().post("/signup", name="sadia", password="mango99", role="student")
uid = one("SELECT id FROM users WHERE name = 'sadia'")
assert "sadia" in a.get("/admin")
a.post(f"/admin/users/{uid}/approved"); a.post(f"/admin/users/{uid}/approved")
b = Browser(); b.post("/login", name="sadia", password="mango99")
page = b.get("/coins")
assert "total: 100" in page and "frozen: 0" in page and "free: 100" in page
--- check Sending is exact, and refuses nonsense || পাঠানোর হিসাব ঠিক, আজেবাজে নেয় না
a, bs = enter("admin"), {}
for who in ("sadia", "omar"):
    Browser().post("/signup", name=who, password="mango99", role="student")
    a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', who)}/approved")
    bs[who] = Browser(); bs[who].post("/login", name=who, password="mango99")
s, o = bs["sadia"], bs["omar"]
s.post("/coins/send", to="omar", amount="30")
for to, n in (("omar", "71"), ("omar", "-5"), ("omar", "0"), ("sadia", "5"), ("ghost", "5"), ("omar", "abc")):
    assert s.post("/coins/send", to=to, amount=n).status < 500
assert "free: 70" in s.get("/coins") and "free: 130" in o.get("/coins")
--- check Top-ups wait for the admin and pay once || Top-up admin-এর অপেক্ষায় থাকে, একবারই আসে
a = enter("admin")
Browser().post("/signup", name="sadia", password="mango99", role="student")
a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', 'sadia')}/approved")
s = Browser(); s.post("/login", name="sadia", password="mango99")
s.post("/coins/topup", amount="50")
s.post("/admin/requests/1/approved")
assert "total: 100" in s.get("/coins")
a.post("/admin/requests/1/approved"); a.post("/admin/requests/1/approved")
assert "total: 150" in s.get("/coins")

=== p11-03 || Shops and orders || দোকান আর order
file: app.py
open: /shops
--- teach
The heart of Campus Coin. Take it in slices: first a shop you can see, then food, then joining, then restocking, then orders. Run it after each slice.
--- teach.bn
Campus Coin-এর হৃদপিণ্ড এটা। একবারে সব ধরতে যেও না, টুকরা করে নাও: আগে একটা দোকান দেখা যাক, তারপর খাবার, তারপর join, তারপর মাল তোলা, শেষে order। প্রতিটা টুকরার পরে চালিয়ে দেখো।
--- do
- `POST /shops` with `name`, `coins` (admin); `POST /shops/<id>/foods` with `name`, `cost`, `price` (admin)
- `/shops/<id>` shows the foods; `POST /shops/<id>/join`
- `POST /foods/<id>/restock` with `quantity`: the vendor's own shop only, and the shop pays
- `POST /foods/<id>/buy` with `quantity`: freezes the student's coins
- `POST /orders/<id>/accept`, `/reject` (vendor of that shop), `/cancel` (that student)
- `/shops/<id>/report` shows sales, cost and profit
--- do.bn
- `POST /shops`, সাথে `name`, `coins` (admin); `POST /shops/<id>/foods`, সাথে `name`, `cost`, `price` (admin)
- `/shops/<id>`-এ খাবার দেখা যায়; `POST /shops/<id>/join`
- `POST /foods/<id>/restock`, সাথে `quantity`: শুধু নিজের দোকানের vendor, দাম দেয় দোকান
- `POST /foods/<id>/buy`, সাথে `quantity`: student-এর coin আটকায়
- `POST /orders/<id>/accept`, `/reject` (ওই দোকানের vendor), `/cancel` (ওই student)
- `/shops/<id>/report`-এ বিক্রি, খরচ আর লাভ
--- hint
Accepting is the hard one. Write its four changes on paper before you open the file. || সবচেয়ে কঠিন হলো accept। file খোলার আগে কাগজে চারটা বদল লিখে নাও।
--- from p8-07
--- check A full day at the canteen || Canteen-এর পুরো একটা দিন
a, who = enter("admin"), {}
for name, role in (("sadia", "student"), ("kamal", "vendor"), ("lina", "vendor")):
    Browser().post("/signup", name=name, password="mango99", role=role)
    a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', name)}/approved")
    who[name] = Browser(); who[name].post("/login", name=name, password="mango99")
s, k, l = who["sadia"], who["kamal"], who["lina"]
a.post("/shops", name="Canteen", coins="200"); a.post("/shops", name="Books", coins="50")
a.post("/shops/1/foods", name="Tea", cost="4", price="10")
k.post("/shops/1/join"); l.post("/shops/2/join")
assert "tea" in s.get("/shops/1")
s.post("/foods/1/buy", quantity="1")
assert "frozen: 0" in s.get("/coins"), "Nothing is in stock yet. || এখনো stock-এ কিছু নেই।"
l.post("/foods/1/restock", quantity="5"); k.post("/foods/1/restock", quantity="10")
assert one("SELECT stock FROM foods") == 10 and one("SELECT coins FROM shops WHERE id = 1") == 160
s.post("/foods/1/buy", quantity="3")
assert "frozen: 30" in s.get("/coins")
l.post("/orders/1/accept"); s.post("/orders/1/accept")
assert "total: 100" in s.get("/coins"), "Only the right shop's vendor may accept. || শুধু ঠিক দোকানের vendor accept করতে পারবে।"
k.post("/orders/1/accept"); k.post("/orders/1/accept")
page = s.get("/coins")
assert "total: 70" in page and "frozen: 0" in page
assert one("SELECT coins FROM shops WHERE id = 1") == 190 and one("SELECT stock FROM foods") == 7
assert "18" in k.get("/shops/1/report"), "Profit should be 18. || লাভ হওয়ার কথা ১৮।"
--- check Rejecting and cancelling give coins back || Reject আর cancel করলে coin ফেরত
a, who = enter("admin"), {}
for name, role in (("sadia", "student"), ("kamal", "vendor")):
    Browser().post("/signup", name=name, password="mango99", role=role)
    a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', name)}/approved")
    who[name] = Browser(); who[name].post("/login", name=name, password="mango99")
s, k = who["sadia"], who["kamal"]
a.post("/shops", name="Canteen", coins="200"); a.post("/shops/1/foods", name="Tea", cost="4", price="10")
k.post("/shops/1/join"); k.post("/foods/1/restock", quantity="10")
s.post("/foods/1/buy", quantity="3"); s.post("/foods/1/buy", quantity="2")
k.post("/orders/1/reject"); s.post("/orders/2/cancel"); s.post("/orders/1/cancel")
assert "free: 100" in s.get("/coins") and one("SELECT stock FROM foods") == 10

=== p11-04 || The work board || কাজের board
file: app.py
open: /work
--- teach
The last piece. When this is green, you have built Campus Coin alone, from an empty file.

After this: put it on GitHub, show your teacher the abstract classes, and add something I never mentioned. A few ideas: a search box for food, a notification count in the top bar, a CSRF token on your forms (look up Flask-WTF), or splitting `app.py` with Flask **Blueprints** when it feels too long.
--- teach.bn
শেষ টুকরা। এটা সবুজ হলে তুমি একদম ফাঁকা file থেকে, একা, Campus Coin বানিয়ে ফেলেছ।

তারপর? GitHub-এ তোলো, স্যারকে abstract class-গুলো দেখাও, আর এমন কিছু যোগ করো যেটা আমি একবারও বলিনি। কয়েকটা idea: খাবার খোঁজার search box, উপরের bar-এ কয়টা অনুরোধ জমে আছে তার number, form-এ CSRF token (Flask-WTF লিখে খুঁজো), কিংবা `app.py` বেশি লম্বা লাগলে Flask-এর **Blueprint** দিয়ে ভাগ করা।

মনে আছে, শুরুতে বলেছিলে backend জিনিসটা টেরই পাও না? এখন তুমি জানো button চাপলে ঠিক কী কী হয়, কোন line-এ হয়, আর কেন হয়।
--- do
- `POST /work` with `title`, `details`, `reward`, `days`: freezes the reward
- `POST /work/<id>/take`: freezes half as deposit, never your own job
- `POST /work/<id>/submit`, then `POST /work/<id>/accept` by the poster or the admin
- Late and not submitted: the poster gets the deposit, status `failed`. Never taken: `expired`
- Keep the jobs in a table `jobs` with columns `status` and `deadline` (UTC text such as `2026-03-01 10:00:00`)
--- do.bn
- `POST /work`, সাথে `title`, `details`, `reward`, `days`: reward আটকায়
- `POST /work/<id>/take`: অর্ধেক deposit আটকায়, নিজের কাজ নেওয়া যায় না
- `POST /work/<id>/submit`, তারপর যে দিয়েছে সে বা admin করে `POST /work/<id>/accept`
- সময় শেষ, জমা পড়েনি: deposit পায় যে কাজ দিয়েছিল, status `failed`। কেউ নেয়নি: `expired`
- কাজগুলো রাখো `jobs` table-এ, `status` আর `deadline` column সহ (UTC সময়, লেখা হিসেবে, যেমন `2026-03-01 10:00:00`)
--- hint
Settle the deadlines in a before_request function. || deadline-এর হিসাব before_request-এর একটা function-এ মিটিয়ে ফেলো।
--- from p9-07
--- check From post to payment || কাজ দেওয়া থেকে reward
a, who = enter("admin"), {}
for name in ("sadia", "omar"):
    Browser().post("/signup", name=name, password="mango99", role="student")
    a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', name)}/approved")
    who[name] = Browser(); who[name].post("/login", name=name, password="mango99")
s, o = who["sadia"], who["omar"]
s.post("/work", title="Poster", details="A4", reward="40", days="2")
s.post("/work/1/take")
assert "frozen: 40" in s.get("/coins"), "Nobody may take their own job. || নিজের কাজ নেওয়া যাবে না।"
o.post("/work/1/take"); assert "frozen: 20" in o.get("/coins")
o.post("/work/1/submit"); o.post("/work/1/accept")
assert "total: 100" in o.get("/coins"), "The worker cannot accept their own work. || নিজের করা কাজ নিজে accept করা যাবে না।"
s.post("/work/1/accept"); s.post("/work/1/accept")
assert "free: 140" in o.get("/coins") and "free: 60" in s.get("/coins")
--- check Deadlines settle themselves || deadline-এর হিসাব নিজে নিজে মেটে
a, who = enter("admin"), {}
for name in ("sadia", "omar"):
    Browser().post("/signup", name=name, password="mango99", role="student")
    a.post(f"/admin/users/{one('SELECT id FROM users WHERE name = ?', name)}/approved")
    who[name] = Browser(); who[name].post("/login", name=name, password="mango99")
s, o = who["sadia"], who["omar"]
s.post("/work", title="A", details="x", reward="40", days="2"); s.post("/work", title="B", details="x", reward="10", days="2")
o.post("/work/1/take")
run_sql("UPDATE jobs SET deadline = '2020-01-01 00:00:00'")
assert "free: 120" in s.get("/coins") and "free: 80" in o.get("/coins")
assert [r["status"] for r in rows("SELECT status FROM jobs ORDER BY id")] == ["failed", "expired"]
