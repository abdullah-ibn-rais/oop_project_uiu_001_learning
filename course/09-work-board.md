# The work board || কাজের board
> Students pay each other for small tasks, with deposits and deadlines. || Student-রা একে অন্যকে ছোট কাজ দেয়, deposit আর deadline সহ।
flags: people

=== p9-01 || The life of a job || একটা কাজের জীবন
file: work.py
viz: jobstates
--- teach
A job has more states than an order, but it is the same idea. Walk through the diagram: post, take, submit, accept. Then find out what happens when the deadline passes.

The worker freezes a **deposit** of half the reward. It makes people serious about jobs they take. With whole coins, "half" is `reward // 2`.

`deposit` is calculated from `reward`, so it is a property and not a column.
--- teach.bn
কাজের অবস্থা order-এর চেয়ে বেশি, কিন্তু বুদ্ধিটা একই। diagram-এ হেঁটে দেখো: কাজ দেওয়া, নেওয়া, জমা দেওয়া, মেনে নেওয়া। তারপর দেখো সময় পার হয়ে গেলে কী হয়।

যে কাজ নেয়, সে reward-এর অর্ধেক **deposit** রাখে। কেন? যাতে কেউ মজা করে কাজ নিয়ে ফেলে না রাখে। Coin আস্ত number, তাই "অর্ধেক" হলো `reward // 2`।

`deposit` তো `reward` থেকেই বের করা যায়, তাই এটা column না, property।
--- do
1. `db.py`: table `jobs` with `poster_id`, `worker_id` (may be empty), `title`, `details`, `reward`, `deadline` text, `status` (default `'open'`)
2. `work.py`: `Job(Record)` storing all of those, plus a property `deposit`
--- do.bn
১. `db.py`: `jobs` table: `poster_id`, `worker_id` (ফাঁকা থাকতে পারে), `title`, `details`, `reward`, `deadline` text, `status` (default `'open'`)
২. `work.py`: `Job(Record)`, সবগুলো রাখবে, সাথে property `deposit`
--- try
with get_db() as db:
    db.execute("INSERT INTO jobs (poster_id, title, details, reward, deadline) VALUES (2, 'Poster', 'A4', 45, '2030-01-01 00:00:00')")

Job.find(1).deposit
--- hint
worker_id is the only column without NOT NULL, because an open job has no worker yet. || শুধু worker_id-তে NOT NULL থাকবে না, কারণ খোলা কাজের তো এখনো কেউ নেই।
--- edit db.py
<<<<
CREATE TABLE IF NOT EXISTS shop_ledger (
====
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY,
    poster_id INTEGER NOT NULL REFERENCES users(id),
    worker_id INTEGER REFERENCES users(id),
    title TEXT NOT NULL,
    details TEXT NOT NULL,
    reward INTEGER NOT NULL,
    deadline TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open'
);

CREATE TABLE IF NOT EXISTS shop_ledger (
>>>>
--- write work.py
from record import Record


class Job(Record):
    table = "jobs"

    def __init__(self, row):
        super().__init__(row)
        self.poster_id = row["poster_id"]
        self.worker_id = row["worker_id"]
        self.title = row["title"]
        self.details = row["details"]
        self.reward = row["reward"]
        self.deadline = row["deadline"]
        self.status = row["status"]

    @property
    def deposit(self):
        return self.reward // 2
--- check A job knows its deposit || কাজ তার deposit জানে
seed()
run_sql("INSERT INTO jobs (poster_id, title, details, reward, deadline) VALUES (1, 'Poster', 'A4', 45, '2030-01-01 00:00:00')")
j = mod("work").Job.find(1)
assert j.deposit == 22 and j.status == "open" and j.worker_id is None and j.title == "Poster"

=== p9-02 || Post a job || কাজ দাও
file: work.py
--- teach
Posting freezes the reward, so the worker can be sure it exists.

SQLite can calculate the deadline: `datetime('now', '+3 days')`. The part `'+3 days'` can come in through a `?`.
--- teach.bn
কাজ দিলে reward-টা আটকে যায়। তাহলে যে কাজ করবে সে নিশ্চিত থাকে যে টাকাটা সত্যিই আছে, শেষে "ভাই পরে দিচ্ছি" শুনতে হবে না।

deadline-এর হিসাব SQLite-ই করতে পারে: `datetime('now', '+3 days')`। `'+3 days'` অংশটা `?` দিয়ে পাঠানো যায়।
--- do
Classmethod `post(cls, poster, title, details, reward, days)`:

1. `CoinError` for an empty title or details, a reward below 2, or days outside 1 to 30
2. In one transaction: freeze the reward with a note, and insert the job
--- do.bn
Classmethod `post(cls, poster, title, details, reward, days)`:

১. title বা details ফাঁকা, reward ২-এর কম, বা days ১ থেকে ৩০-এর বাইরে হলে `CoinError`
২. এক transaction-এ: নোট সহ reward আটকাও, আর কাজটা insert করো
--- try
Job.post(person("rafi"), "Poster", "One A4 page", 40, 3)
Job.where()[-1].deadline
person("rafi").wallet.frozen
--- hint
VALUES (?, ?, ?, ?, datetime('now', ?)) and the last value is f"+{days} days". || VALUES (?, ?, ?, ?, datetime('now', ?)), আর শেষ value-টা f"+{days} days"।
--- edit work.py
<<<<
from record import Record
====
from coins import CoinError, move
from db import get_db
from record import Record
>>>>
<<<<
        return self.reward // 2
====
        return self.reward // 2

    @classmethod
    def post(cls, poster, title, details, reward, days):
        if title == "" or details == "" or reward < 2 or not 1 <= days <= 30:
            raise CoinError("A job needs a title, details, a reward of 2+ and 1 to 30 days.")
        with get_db() as db:
            move(db, poster.id, f"Reward for: {title}", frozen=reward)
            db.execute(
                """INSERT INTO jobs (poster_id, title, details, reward, deadline)
                   VALUES (?, ?, ?, ?, datetime('now', ?))""",
                (poster.id, title, details, reward, f"+{days} days"),
            )
>>>>
--- check Posting freezes the reward || কাজ দিলে reward আটকায়
seed()
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
mod("work").Job.post(u, "Poster", "One A4 page", 40, 3)
assert one("SELECT frozen FROM users WHERE name = 'rafi'") == 40
assert one("SELECT CAST(julianday(deadline) - julianday('now') + 0.5 AS INTEGER) FROM jobs") == 3
--- check Bad jobs are refused || ভুল কাজ নেয় না
seed()
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
P = mod("work").Job.post
for bad in (("", "d", 10, 3), ("t", "", 10, 3), ("t", "d", 1, 3), ("t", "d", -9, 3), ("t", "d", 10, 0), ("t", "d", 10, 31), ("t", "d", 101, 3)):
    assert raises("CoinError", P, u, *bad), f"{bad} was accepted || {bad} নিয়ে নিল"
assert one("SELECT COUNT(*) FROM jobs") == 0

=== p9-03 || Take a job || কাজ নাও
file: work.py
--- teach
Orders had `close(db, status)`: from pending to something. Jobs have several steps, so the helper gets both ends:

```
def change(self, db, before, after):
```

It only works if the job is really in state `before`. Every method from here on starts with it.
--- teach.bn
Order-এ ছিল `close(db, status)`: pending থেকে অন্য কিছু। কাজের step অনেকগুলো, তাই helper-কে দুই মাথাই বলে দাও:

```
def change(self, db, before, after):
```

কাজটা সত্যিই `before` অবস্থায় থাকলে তবেই এগোবে। এরপরের প্রতিটা method শুরু হবে এটা দিয়ে। দুইজন একসাথে একই কাজ নিতে গেলেও তাই শুধু একজনই পাবে।
--- do
1. `change(self, db, before, after)`: guarded UPDATE; `CoinError("Too late, this job has moved on.")` on rowcount 0
2. `take(self, worker)`: `CoinError("You cannot take your own job.")` if it is theirs; then `open` → `taken`, store the `worker_id`, freeze the deposit
--- do.bn
১. `change(self, db, before, after)`: guard দেওয়া UPDATE; rowcount 0 হলে `CoinError("Too late, this job has moved on.")`
২. `take(self, worker)`: নিজের কাজ হলে `CoinError("You cannot take your own job.")`; তারপর `open` → `taken`, `worker_id` লিখে রাখো, deposit আটকাও
--- try
Job.post(person("rafi"), "Poster", "One A4 page", 40, 3)
job = Job.where()[-1]
job.take(person("nadia"))
Job.find(job.id).status
person("nadia").wallet.frozen
--- hint
If the worker cannot afford the deposit, move raises, and the whole block is undone, including the status. || deposit-এর coin না থাকলে move নিজেই error তোলে, আর তখন পুরো block ফেরত যায়, status সহ।
--- add work.py
    def change(self, db, before, after):
        """Go from one state to the next, exactly once."""
        done = db.execute(
            "UPDATE jobs SET status = ? WHERE id = ? AND status = ?", (after, self.id, before)
        )
        if done.rowcount == 0:
            raise CoinError("Too late, this job has moved on.")

    def take(self, worker):
        if worker.id == self.poster_id:
            raise CoinError("You cannot take your own job.")
        with get_db() as db:
            self.change(db, "open", "taken")
            db.execute("UPDATE jobs SET worker_id = ? WHERE id = ?", (worker.id, self.id))
            move(db, worker.id, f"Deposit for: {self.title}", frozen=self.deposit)
--- edit work.py
<<<<


    def change
====
    def change
>>>>
--- check Taking freezes the deposit || কাজ নিলে deposit আটকায়
seed()
m, J = mod("models"), mod("work").Job
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
J.post(who("rafi"), "Poster", "A4", 40, 3)
J.find(1).take(who("nadia"))
j = J.find(1)
assert j.status == "taken" and j.worker_id == who("nadia").id and who("nadia").wallet.frozen == 20
--- check Not your own, not twice, not without coins || নিজেরটা না, দুইবার না, coin ছাড়া না
seed(); make("omar", coins=5); make("zara")
m, J = mod("models"), mod("work").Job
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
J.post(who("rafi"), "Poster", "A4", 40, 3)
j = J.find(1)
assert raises("CoinError", j.take, who("rafi")) and raises("CoinError", j.take, who("omar"))
assert J.find(1).status == "open", "A failed deposit must undo the status. || deposit না দিতে পারলে status-ও ফেরত যাবে।"
j.take(who("nadia"))
assert raises("CoinError", j.take, who("zara")) and who("zara").wallet.frozen == 0

=== p9-04 || Submit and get paid || জমা দাও, reward নাও
file: work.py
--- teach
Two short methods.

- `submit(worker)`: only the worker, `taken` → `submitted`. No coins move.
- `accept()`: `submitted` → `done`. The poster pays the reward out of their frozen coins. The worker receives it, and the deposit is free again.

Do the arithmetic on paper first. Poster: 100 total, 40 frozen. Worker: 100 total, 20 frozen. What should all four numbers be at the end?
--- teach.bn
ছোট দুইটা method।

- `submit(worker)`: শুধু যে কাজটা নিয়েছে সে, `taken` → `submitted`। কোনো coin নড়ে না।
- `accept()`: `submitted` → `done`। যে কাজ দিয়েছিল তার frozen coin থেকে reward যায়। যে করেছে সে reward পায়, আর তার deposit-ও free হয়।

আগে কাগজে হিসাব করো। যে দিয়েছে: total ১০০, frozen ৪০। যে করেছে: total ১০০, frozen ২০। শেষে চারটা number কত হওয়া উচিত? উত্তরটা লিখে রেখে তারপর code করো, check-এর সাথে মিলিয়ে নিও।
--- do
Write `submit(self, worker)`, with `CoinError("This is not your job.")` for anyone else, and `accept(self)`.
--- do.bn
`submit(self, worker)` লেখো, অন্য কেউ হলে `CoinError("This is not your job.")`, আর `accept(self)` লেখো।
--- try
Job.post(person("rafi"), "Poster", "One A4 page", 40, 3)
job = Job.where()[-1]
job.take(person("nadia"))
Job.find(job.id).submit(person("nadia"))
Job.find(job.id).accept()
(person("rafi").wallet.total, person("nadia").wallet.total)
--- hint
The worker's single move does two things: coins=self.reward, frozen=-self.deposit. || যে কাজ করেছে তার এক move-এই দুই কাজ: coins=self.reward, frozen=-self.deposit।
--- add work.py
    def submit(self, worker):
        if worker.id != self.worker_id:
            raise CoinError("This is not your job.")
        with get_db() as db:
            self.change(db, "taken", "submitted")

    def accept(self):
        with get_db() as db:
            self.change(db, "submitted", "done")
            move(db, self.poster_id, f"Paid for: {self.title}", coins=-self.reward, frozen=-self.reward)
            move(db, self.worker_id, f"Earned from: {self.title}", coins=self.reward, frozen=-self.deposit)
--- edit work.py
<<<<


    def submit
====
    def submit
>>>>
--- check Everybody ends with the right coins || সবার শেষ হিসাব ঠিক
seed()
m, J = mod("models"), mod("work").Job
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
J.post(who("rafi"), "Poster", "A4", 40, 3)
J.find(1).take(who("nadia")); J.find(1).submit(who("nadia")); J.find(1).accept()
r, n = who("rafi").wallet, who("nadia").wallet
got = (r.total, r.frozen, n.total, n.frozen)
assert got == (60, 0, 140, 0), f"rafi {got[:2]}, nadia {got[2:]} (total, frozen) || rafi {got[:2]}, nadia {got[2:]} (total, frozen)"
--- check The order of steps matters || step-এর ক্রম মানে হয়
seed()
m, J = mod("models"), mod("work").Job
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
J.post(who("rafi"), "Poster", "A4", 40, 3)
J.find(1).take(who("nadia"))
assert raises("CoinError", J.find(1).accept) and raises("CoinError", J.find(1).submit, who("rafi"))
assert who("nadia").wallet.total == 100

=== p9-05 || When time runs out || সময় শেষ হলে
file: work.py
viz: deadline
--- teach
Two things can happen after the deadline:

- still `open` → **expired**: the poster's reward is freed
- still `taken` → **failed**: the worker loses the deposit to the poster, and the reward is freed

A `submitted` job is safe, however long the poster takes to look at it.

This is about many jobs at once, not about one. So write a normal function in `work.py`, outside the class. `Job.where` finds the late ones.
--- teach.bn
সময় পার হলে দুই রকম হতে পারে:

- এখনো `open` → **expired**: কেউ নেয়নি, যে দিয়েছিল তার coin free
- এখনো `taken` → **failed**: নিয়ে শেষ করেনি। deposit চলে যাবে যে কাজ দিয়েছিল তার কাছে, আর তার reward-ও free

`submitted` কাজ নিরাপদ। সে সময়মতো জমা দিয়েছে, এখন অন্যজন দেখতে দেরি করলে তার কী দোষ? স্লাইডার টেনে তিনটা অবস্থাই দেখো।

এটা একটা কাজের ব্যাপার না, অনেকগুলো কাজের। তাই class-এর বাইরে সাধারণ একটা function লেখো। দেরি হওয়া কাজগুলো `Job.where`-ই খুঁজে দেবে।
--- do
Write `check_deadlines()`: for every job that is `open` or `taken` with `deadline < datetime('now')`, use `change` and `move` to settle it as described. One transaction per job.
--- do.bn
`check_deadlines()` লেখো: যেসব কাজ `open` বা `taken`, আর `deadline < datetime('now')`, প্রতিটার জন্য `change` আর `move` দিয়ে উপরের নিয়মে হিসাব চুকিয়ে দাও। প্রতি কাজের জন্য আলাদা transaction।
--- try
Job.post(person("rafi"), "Late job", "x", 40, 3)
with get_db() as db:
    db.execute("UPDATE jobs SET deadline = datetime('now', '-1 hour')")

check_deadlines()
Job.where()[-1].status
person("rafi").wallet.free
--- hint
Failed: worker coins=-deposit, frozen=-deposit. Poster coins=+deposit, frozen=-reward. || Failed হলে: যে নিয়েছিল coins=-deposit, frozen=-deposit। যে দিয়েছিল coins=+deposit, frozen=-reward।
--- add work.py
def check_deadlines():
    """Settle every job whose time ran out."""
    for job in Job.where("status IN ('open', 'taken') AND deadline < datetime('now')"):
        with get_db() as db:
            if job.status == "open":
                job.change(db, "open", "expired")
                move(db, job.poster_id, f"Nobody took: {job.title}", frozen=-job.reward)
            else:
                job.change(db, "taken", "failed")
                move(db, job.worker_id, f"Lost deposit: {job.title}", coins=-job.deposit, frozen=-job.deposit)
                move(db, job.poster_id, f"Not delivered: {job.title}", coins=job.deposit, frozen=-job.reward)
--- check Nobody took it: expired || কেউ নেয়নি: expired
seed()
m, w = mod("models"), mod("work")
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
w.Job.post(who("rafi"), "Poster", "A4", 40, 3)
run_sql("UPDATE jobs SET deadline = datetime('now', '-1 hour')")
w.check_deadlines(); w.check_deadlines()
assert w.Job.find(1).status == "expired" and (who("rafi").wallet.total, who("rafi").wallet.frozen) == (100, 0)
--- check Taken but not submitted: failed || নিয়ে জমা দেয়নি: failed
seed()
m, w = mod("models"), mod("work")
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
w.Job.post(who("rafi"), "Poster", "A4", 40, 3); w.Job.find(1).take(who("nadia"))
run_sql("UPDATE jobs SET deadline = datetime('now', '-1 hour')")
w.check_deadlines(); w.check_deadlines()
r, n = who("rafi").wallet, who("nadia").wallet
assert w.Job.find(1).status == "failed" and (r.total, r.frozen, n.total, n.frozen) == (120, 0, 80, 0)
--- check Submitted and still running jobs are left alone || জমা দেওয়া আর চলতি কাজে হাত দেয় না
seed()
m, w = mod("models"), mod("work")
who = lambda n: m.make_user(rows("SELECT * FROM users WHERE name = ?", n)[0])
w.Job.post(who("rafi"), "A", "x", 40, 3); w.Job.find(1).take(who("nadia")); w.Job.find(1).submit(who("nadia"))
run_sql("UPDATE jobs SET deadline = datetime('now', '-1 hour')")
w.Job.post(who("rafi"), "B", "x", 10, 3)
w.check_deadlines()
assert [j.status for j in w.Job.where()] == ["submitted", "open"]

=== p9-06 || The board on the site || site-এ board
file: app.py
open: /work
--- teach
Who calls `check_deadlines`? No button does. But whenever **anyone** opens a page, you can tidy up first:

```
@app.before_request
def tidy_up():
    check_deadlines()
```

Flask runs it before every request. Nobody can ever look at a stale job, because looking is what refreshes it. Big sites use a separate timer program, but the idea is the same.
--- teach.bn
`check_deadlines`-কে ডাকবে কে? এর তো কোনো button নেই। বুদ্ধিটা হলো, **যে কেউ** যেকোনো page খুললেই আগে একবার গোছগাছ করে নাও:

```
@app.before_request
def tidy_up():
    check_deadlines()
```

Flask প্রতিটা request-এর আগে এটা চালায়। তাই পুরোনো অবস্থা কেউ কোনোদিন দেখতেই পাবে না, কারণ দেখতে এলেই সব ঠিক হয়ে যাচ্ছে! বড় site-এ আলাদা ঘড়ি-প্রোগ্রাম থাকে, কিন্তু মূল কথা একই।
--- do
1. Import `Job` and `check_deadlines`, and add `tidy_up`
2. `work_board()` for `/work` (students and the admin): pass `user` and `jobs=Job.where()` to `work.html`
3. `post_job()` on `POST /work` (students): read `title`, `details`, `reward`, `days`; post; redirect to `work_board`
--- do.bn
১. `Job` আর `check_deadlines` import করো, `tidy_up` যোগ করো
২. `/work` এর জন্য `work_board()` (student আর admin): `work.html`-এ `user` আর `jobs=Job.where()` পাঠাও
৩. `POST /work`-এ `post_job()` (student): `title`, `details`, `reward`, `days` পড়ো; কাজ দাও; `work_board`-এ redirect
--- hint
strip() the two texts, and read both numbers with type=int and a default of 0. || দুইটা লেখায় strip() দাও, আর দুইটা number পড়ো type=int আর default 0 দিয়ে।
--- give templates/work.html
{% extends "base.html" %}

{% block content %}
<h1>Work board</h1>
<ul hx-target="closest li" hx-swap="outerHTML">
  {% for job in jobs %}
  {% include "_job.html" %}
  {% else %}
  <li>No jobs yet.</li>
  {% endfor %}
</ul>

{% if user.role == "student" %}
<h2>Post a job</h2>
<form method="post" action="/work">
  <label>Title <input name="title"></label>
  <label>Details <textarea name="details"></textarea></label>
  <label>Reward <input name="reward" type="number" min="2"></label>
  <label>Days <input name="days" type="number" min="1" max="30" value="3"></label>
  <button>Post</button>
</form>
{% endif %}
{% endblock %}
--- give templates/_job.html
<li>
  <strong>{{ job.title }}</strong>: {{ job.details }}<br>
  Reward {{ job.reward }}, deposit {{ job.deposit }}, until {{ job.deadline }} UTC: <strong>{{ job.status }}</strong>
  {% if job.status == "open" and user.role == "student" and job.poster_id != user.id %}
  <button hx-post="/work/{{ job.id }}/take">Take it</button>
  {% elif job.status == "taken" and job.worker_id == user.id %}
  <button hx-post="/work/{{ job.id }}/submit">Submit</button>
  {% elif job.status == "submitted" and (job.poster_id == user.id or user.role == "admin") %}
  <button hx-post="/work/{{ job.id }}/accept">Accept the work</button>
  {% endif %}
</li>
--- edit models.py
<<<<
        return {"Approvals": "/admin", "Shops": "/shops", "Insights": "/insights"}
====
        return {"Approvals": "/admin", "Shops": "/shops", "Work board": "/work", "Insights": "/insights"}
>>>>
--- edit app.py
<<<<
from shop import Food, Shop
====
from shop import Food, Shop
from work import Job, check_deadlines
>>>>
<<<<
@app.errorhandler(CoinError)
====
@app.before_request
def tidy_up():
    check_deadlines()


@app.errorhandler(CoinError)
>>>>
--- add app.py
@app.route("/work")
def work_board():
    user = require("student", "admin")
    return render_template("work.html", user=user, jobs=Job.where())


@app.post("/work")
def post_job():
    user = require("student")
    Job.post(
        user,
        request.form["title"].strip(),
        request.form["details"].strip(),
        request.form.get("reward", 0, type=int),
        request.form.get("days", 0, type=int),
    )
    return redirect(url_for("work_board"))
--- check Posting shows up on the board || কাজ দিলে board-এ আসে
seed()
page = enter("rafi").go("/work", title="Design a poster", details="One page", reward="30", days="2")
assert "design a poster" in page and "deposit 15" in page and "open" in page
assert "take it" in enter("nadia").get("/work") and "take it" not in enter("rafi").get("/work")
--- check Opening any page settles late jobs || যেকোনো page খুললেই দেরির হিসাব মেটে
seed()
b = enter("rafi")
b.post("/work", title="T", details="d", reward="30", days="2")
run_sql("UPDATE jobs SET deadline = datetime('now', '-1 hour')")
assert "free: 100" in b.get("/coins") and one("SELECT status FROM jobs") == "expired"

=== p9-07 || Take, submit, accept || নাও, জমা দাও, মেনে নাও
file: app.py
open: /work
--- teach
The last route of the main project. It is the twin of `act_on_order`. Write it without looking, then compare.

Think about who is allowed: take and submit are for students, and the class already checks **which** student. Accept is for the poster **or** the admin.
--- teach.bn
মূল project-এর শেষ route। এটা `act_on_order`-এর যমজ ভাই। না দেখে লেখো, তারপর মিলিয়ে নাও।

কে কী পারবে ভেবে নাও: take আর submit student-এর জন্য, আর **কোন** student সেটা class-ই দেখে নেয়। Accept করতে পারবে যে কাজ দিয়েছিল সে, **অথবা** admin।

এটা শেষ করলে `target_project.md`-এর প্রায় সবকিছু তোমার নিজের হাতে বানানো হয়ে যাবে। একবার থেমে পেছনে তাকাও, কোথা থেকে শুরু করেছিলে!
--- do
`act_on_job(job_id, action)` on `POST /work/<job_id>/<action>`, for students and the admin: 404 for an unknown job or action. `take` and `submit` → 403 for the admin. `accept` → 403 unless poster or admin. Return `_job.html` with a fresh job.
--- do.bn
`POST /work/<job_id>/<action>`-এ `act_on_job(job_id, action)`, student আর admin-এর জন্য: অচেনা কাজ বা action হলে 404। `take` আর `submit`-এ admin হলে 403। `accept`-এ যে দিয়েছে সে বা admin না হলে 403। শেষে নতুন করে আনা job দিয়ে `_job.html` return করো।
--- hint
allowed = user.role == "admin" or job.poster_id == user.id, for the accept case. || accept-এর বেলায়: allowed = user.role == "admin" or job.poster_id == user.id
--- add app.py
@app.post("/work/<int:job_id>/<action>")
def act_on_job(job_id, action):
    user = require("student", "admin")
    job = Job.find(job_id)
    if job is None or action not in ("take", "submit", "accept"):
        abort(404)
    if action == "accept":
        allowed = user.role == "admin" or job.poster_id == user.id
    else:
        allowed = user.role == "student"
    if not allowed:
        abort(403)
    if action == "take":
        job.take(user)
    elif action == "submit":
        job.submit(user)
    else:
        job.accept()
    return render_template("_job.html", user=user, job=Job.find(job_id))
--- check The whole story, from post to payment || কাজ দেওয়া থেকে reward পর্যন্ত পুরো গল্প
seed()
r, n = enter("rafi"), enter("nadia")
r.post("/work", title="T", details="d", reward="30", days="2")
assert "taken" in n.post("/work/1/take", htmx=True) and "submitted" in n.post("/work/1/submit", htmx=True)
page = r.post("/work/1/accept", htmx=True)
assert "done" in page and "<html" not in page.raw
assert "free: 130" in n.get("/coins") and "free: 70" in r.get("/coins")
--- check The admin may accept too || Admin-ও মেনে নিতে পারে
seed()
n = enter("nadia")
enter("rafi").post("/work", title="T", details="d", reward="30", days="2")
n.post("/work/1/take"); n.post("/work/1/submit")
assert enter("admin").post("/work/1/accept").status == 200 and "free: 130" in n.get("/coins")
--- check Others cannot || অন্যরা পারে না
seed()
n = enter("nadia")
enter("rafi").post("/work", title="T", details="d", reward="30", days="2")
n.post("/work/1/take"); n.post("/work/1/submit")
assert n.post("/work/1/accept").status == 403 and enter("admin").post("/work/1/take").status == 403 and enter("karim").post("/work/1/take").status == 403
