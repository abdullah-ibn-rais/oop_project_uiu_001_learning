# Coins that never go wrong || যে coin কখনো ভুল হয় না
> Wallets, freezing, sending, and a history of every change. || Wallet, জমাট coin, পাঠানো, আর প্রতিটা বদলের হিসাব।
flags: people

=== p6-01 || The Wallet || Wallet
file: models.py
viz: wallet
--- teach
A student has **total** coins. Some may be **frozen**: promised to an order that is not finished yet. What can be spent is **free = total − frozen**.

Never store `free`. It can always be calculated, and a stored copy would sooner or later be wrong. `@property` makes a method that you read like a plain value:

```
@property
def free(self):
    return self.total - self.frozen
```

You write `wallet.free`, without brackets. Hiding the calculation inside the object is called **encapsulation**.
--- teach.bn
একজন student-এর total coin হলো **total**। তার কিছু **frozen** থাকতে পারে, মানে কোনো অসমাপ্ত order-এর জন্য আটকে রাখা। খরচ করা যাবে শুধু **free = total − frozen**।

রেস্টুরেন্টে খাবার order দিয়ে টাকাটা টেবিলে আলাদা করে রেখেছ, এখনো দাওনি। টাকা তোমারই, কিন্তু ওটা দিয়ে আর কিছু কিনতে পারবে না। ওটাই frozen।

`free` কখনো আলাদা করে জমা রাখবে না। হিসাব করলেই তো পাওয়া যায়, আর জমা রাখলে একদিন না একদিন দুইটা আর মিলবে না। `@property` দিলে method-কে সাধারণ value-এর মতো পড়া যায়:

```
@property
def free(self):
    return self.total - self.frozen
```

লিখবে `wallet.free`, bracket ছাড়া। হিসাবটা object-এর ভেতরে লুকিয়ে রাখা, বাইরে শুধু ফলটা দেওয়া, এটাই **encapsulation**।
--- do
At the top of `models.py`, below the import, write a class `Wallet` with `total` and `frozen`, and a property `free`.
--- do.bn
`models.py`-এর উপরে, import-এর নিচে, `Wallet` class লেখো। এতে `total` আর `frozen` থাকবে, আর `free` নামে একটা property।
--- try
w = Wallet(100, 0)
w.free
w.frozen = 30
w.free
--- hint
Wallet is not a User. It is a separate small class that a Student will own. || Wallet কোনো User না। এটা আলাদা ছোট একটা class, যেটা Student-এর কাছে থাকবে।
--- edit models.py
<<<<
from abc import ABC, abstractmethod
====
from abc import ABC, abstractmethod


class Wallet:
    def __init__(self, total, frozen):
        self.total = total
        self.frozen = frozen

    @property
    def free(self):
        return self.total - self.frozen
>>>>
--- check `Wallet(100, 30).free` is 70 || `Wallet(100, 30).free` হলো 70
assert mod("models").Wallet(100, 30).free == 70
--- check `free` follows every change || কিছু বদলালে `free`-ও বদলায়
w = mod("models").Wallet(100, 0)
w.frozen = 45
assert w.free == 55

=== p6-02 || Give students a wallet || Student-কে wallet দাও
file: models.py
--- teach
A Student **is a** User, but **has a** Wallet. "Is a" means inheritance, "has a" means an attribute. When you are unsure, say the sentence out loud.

`Student` needs its own `__init__` now. If you write one, it replaces the parent's, so call the parent first: `super().__init__(row)`.

In the table, a `CHECK` is the last line of defence. Even a bug in your Python cannot make a balance negative.

On your own computer: `CREATE TABLE IF NOT EXISTS` does not change a table that already exists. Delete `campus.db` and restart whenever you change the schema.
--- teach.bn
Student **হলো** একজন User, কিন্তু Student-এর **আছে** একটা Wallet। "হলো" মানে inheritance, "আছে" মানে attribute। গুলিয়ে গেলে বাক্যটা মুখে বলে দেখো। "Student হলো একটা Wallet"? শুনতেই ভুল লাগে।

`Student`-এর এখন নিজের `__init__` লাগবে। নিজেরটা লিখলে parent-এরটা আর চলে না, তাই আগে parent-কে ডাকো: `super().__init__(row)`। নাহলে `id` আর `name` হারিয়ে যাবে।

Table-এ `CHECK` হলো শেষ দেয়াল। তোমার Python code-এ ভুল থাকলেও balance কখনো negative হবে না, SQLite নিজেই আটকে দেবে।

নিজের computer-এ চালালে একটা কথা: `CREATE TABLE IF NOT EXISTS` আগে থেকে থাকা table-কে বদলায় না। তাই schema বদলালে `campus.db` file-টা মুছে server আবার চালাও। এই একটা জিনিস না জানলে "no such column" দেখে ঘণ্টা পার হয়ে যায়।
--- do
1. In `SCHEMA`, add to `users`: `coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0)` and `frozen INTEGER NOT NULL DEFAULT 0 CHECK (frozen >= 0 AND frozen <= coins)`
2. Give `Student` an `__init__(self, row)`: call the parent, then set `self.wallet = Wallet(row["coins"], row["frozen"])`
--- do.bn
১. `SCHEMA`-র `users`-এ যোগ করো: `coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0)` আর `frozen INTEGER NOT NULL DEFAULT 0 CHECK (frozen >= 0 AND frozen <= coins)`
২. `Student`-এ `__init__(self, row)` দাও: আগে parent-কে ডাকো, তারপর `self.wallet = Wallet(row["coins"], row["frozen"])`
--- try
rafi = person("rafi")
rafi.wallet.total
rafi.wallet.free
--- hint
The status line needs a comma now, because more columns follow it. || status line-এর শেষে এখন comma লাগবে, কারণ পরে আরও column আসছে।
--- edit db.py
<<<<
    status TEXT NOT NULL DEFAULT 'pending'
====
    status TEXT NOT NULL DEFAULT 'pending',
    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
    frozen INTEGER NOT NULL DEFAULT 0 CHECK (frozen >= 0 AND frozen <= coins)
>>>>
--- edit models.py
<<<<
    role = "student"
====
    role = "student"

    def __init__(self, row):
        super().__init__(row)
        self.wallet = Wallet(row["coins"], row["frozen"])
>>>>
--- check A student has a working wallet || Student-এর wallet কাজ করে
make("rafi", coins=80, frozen=20)
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
assert u.wallet.free == 60 and u.name == "rafi"
--- check The table refuses impossible balances || অসম্ভব balance table নেয় না
make("rafi", coins=10)
assert raises("IntegrityError", run_sql, "UPDATE users SET coins = -5 WHERE name = 'rafi'")
assert raises("IntegrityError", run_sql, "UPDATE users SET frozen = 11 WHERE name = 'rafi'")
--- check Vendors have no wallet || Vendor-এর wallet নেই
make("karim", "vendor")
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'karim'")[0])
assert not hasattr(u, "wallet")

=== p6-03 || One door for all coins || সব coin-এর একটাই দরজা
file: coins.py
--- teach
Orders, gifts, jobs and top-ups will all change balances. If each does it in its own way, one of them will be wrong. So we build **one** function, and nothing else may touch coins:

```
move(db, user_id, note, coins=0, frozen=0)
```

The important trick is the guard inside the UPDATE:

```
UPDATE users SET coins = coins + :coins, frozen = frozen + :frozen
WHERE id = :id AND coins + :coins >= frozen + :frozen
```

If it would overspend, zero rows match, and `rowcount` is 0. Checking and changing happen in one single action, so nobody can slip in between.

`:coins` is like `?`, but with a name. You pass a dictionary.
--- teach.bn
Order, উপহার, কাজের reward, top-up, সবাই balance বদলাবে। একেকজন একেকভাবে করলে কোনো একজন ভুল করবেই। তাই **একটাই** function বানাব, আর coin ছোঁয়ার অধিকার শুধু তার। ব্যাংকে যেমন যে কেউ ভল্টে ঢুকতে পারে না, সবাইকে একই কাউন্টারে আসতে হয়।

```
move(db, user_id, note, coins=0, frozen=0)
```

আসল বুদ্ধিটা UPDATE-এর ভেতরের guard-এ:

```
UPDATE users SET coins = coins + :coins, frozen = frozen + :frozen
WHERE id = :id AND coins + :coins >= frozen + :frozen
```

খরচ বেশি হয়ে গেলে কোনো row-ই মিলবে না, `rowcount` হবে 0। আগে SELECT করে দেখে তারপর UPDATE করলে মাঝখানে কেউ ঢুকে পড়তে পারত। এখানে দেখা আর বদলানো একসাথেই হচ্ছে, ফাঁক নেই।

`:coins` হলো `?`-এর মতোই, শুধু নাম আছে। তাই value পাঠাবে dictionary দিয়ে।

`CoinError` আমাদের নিজের বানানো error। Coin-এর কোনো নিয়ম ভাঙলে এটা তুলব, পরে এক জায়গায় ধরব।
--- do
In `coins.py`:

1. Write `class CoinError(Exception)` with only a docstring
2. Write `move(...)`: run that UPDATE through `db`. If `rowcount` is 0, raise `CoinError("Not enough free coins.")`

`move` does not open its own connection. The caller gives it `db`, and you will see why in step 7.
--- do.bn
`coins.py`-তে:

১. `class CoinError(Exception)` লেখো, ভেতরে শুধু docstring
২. `move(...)` লেখো: `db` দিয়ে ওই UPDATE চালাও। `rowcount` 0 হলে `CoinError("Not enough free coins.")` raise করো

`move` নিজে connection খোলে না, যে ডাকে সে `db` দেয়। কেন, সেটা ৭ নম্বর step-এ বুঝবে।
--- try
rafi = person("rafi")
with get_db() as db:
    move(db, rafi.id, "Tea", coins=-8)

person("rafi").wallet.free
--- hint
done = db.execute(sql, {"id": user_id, "coins": coins, "frozen": frozen}), then look at done.rowcount. || done = db.execute(sql, {"id": user_id, "coins": coins, "frozen": frozen}), তারপর done.rowcount দেখো।
--- write coins.py
class CoinError(Exception):
    """A coin rule was broken. The message is safe to show to people."""


def move(db, user_id, note, coins=0, frozen=0):
    """The only place where a student's coins change."""
    data = {"id": user_id, "note": note, "coins": coins, "frozen": frozen}
    done = db.execute(
        """UPDATE users SET coins = coins + :coins, frozen = frozen + :frozen
           WHERE id = :id AND coins + :coins >= frozen + :frozen""",
        data,
    )
    if done.rowcount == 0:
        raise CoinError("Not enough free coins.")
--- check Coins can be added and frozen || Coin যোগ করা আর frozen যায়
uid = make("rafi", coins=100)
move = mod("coins").move
with mod("db").get_db() as db:
    move(db, uid, "gift", coins=20)
    move(db, uid, "order", frozen=50)
r = rows("SELECT coins, frozen FROM users WHERE id = ?", uid)[0]
assert (r["coins"], r["frozen"]) == (120, 50)
--- check Frozen coins cannot be spent || frozen coin খরচ করা যায় না
uid = make("rafi", coins=100, frozen=80)
def spend():
    with mod("db").get_db() as db:
        mod("coins").move(db, uid, "x", coins=-30)
assert raises("CoinError", spend), "It should raise CoinError. || CoinError ওঠা উচিত ছিল।"
assert one("SELECT coins FROM users WHERE id = ?", uid) == 100

=== p6-04 || Write everything down || সব লিখে রাখো
file: coins.py
--- teach
"Where did my 30 coins go?" A balance alone cannot answer that. A **ledger** can: one row for every change, never edited, never deleted.

Because every coin passes through `move`, you add the recording in exactly one place. That is the reward for having one door.
--- teach.bn
"আমার ৩০ coin গেল কোথায়?" শুধু balance দেখে এর উত্তর দেওয়া যায় না। উত্তর দেয় **ledger**, মানে ledger। দোকানের বাকির খাতার মতো: প্রতিটা বদলের জন্য একটা line, কখনো কাটাকাটি নেই, কখনো পাতা ছেঁড়া নেই।

সব coin তো `move`-এর ভেতর দিয়েই যায়। তাই লেখার কাজটাও মাত্র এক জায়গায় জুড়লেই হলো। একটাই দরজা রাখার পুরস্কার এটা।
--- do
1. In `SCHEMA`, add a table `ledger`: `id`, `user_id` (not null, references users), `note` text, `coins`, `frozen` integers, and `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`
2. At the end of `move`, insert one row into it
--- do.bn
১. `SCHEMA`-তে `ledger` table যোগ করো: `id`, `user_id` (not null, users-কে নির্দেশ করে), `note` text, `coins` আর `frozen` integer, আর `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`
২. `move`-এর শেষে এতে একটা row insert করো
--- try
rafi = person("rafi")
with get_db() as db:
    move(db, rafi.id, "Tea", coins=-8)
    move(db, rafi.id, "Order", frozen=20)

[(row["note"], row["coins"], row["frozen"]) for row in get_db().execute("SELECT * FROM ledger")]
--- hint
The same data dictionary works again: VALUES (:id, :note, :coins, :frozen) || একই data dictionary আবার কাজে লাগবে: VALUES (:id, :note, :coins, :frozen)
--- edit db.py
<<<<
CHECK (frozen >= 0 AND frozen <= coins)
);
====
CHECK (frozen >= 0 AND frozen <= coins)
);

CREATE TABLE IF NOT EXISTS ledger (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    note TEXT NOT NULL,
    coins INTEGER NOT NULL,
    frozen INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
>>>>
--- edit coins.py
<<<<
        raise CoinError("Not enough free coins.")
====
        raise CoinError("Not enough free coins.")
    db.execute(
        "INSERT INTO ledger (user_id, note, coins, frozen) VALUES (:id, :note, :coins, :frozen)",
        data,
    )
>>>>
--- check Every move leaves a line || প্রতিটা move একটা line রেখে যায়
uid = make("rafi", coins=100)
with mod("db").get_db() as db:
    mod("coins").move(db, uid, "Bought tea", coins=-8)
r = rows("SELECT * FROM ledger")
assert len(r) == 1 and (r[0]["user_id"], r[0]["note"], r[0]["coins"]) == (uid, "Bought tea", -8) and r[0]["created_at"]
--- check A refused move leaves nothing || ব্যর্থ move কিছু রাখে না
uid = make("rafi", coins=5)
def spend():
    with mod("db").get_db() as db:
        mod("coins").move(db, uid, "x", coins=-30)
raises("CoinError", spend)
assert one("SELECT COUNT(*) FROM ledger") == 0

=== p6-05 || The welcome gift || স্বাগত উপহার
as: admin
file: models.py
open: /admin
--- teach
An approved student starts with 100 coins. A vendor gets nothing. You could write `if role == "student"` in the route, but you know a better way: ask the object.

`User` gets a normal method `welcome(self, db)` that does nothing. `Student` overrides it. It is not abstract, because "do nothing" is a fine default.

In the route, only welcome someone when the UPDATE really changed a row (`rowcount == 1`). Otherwise clicking twice would pay twice.
--- teach.bn
Approve হওয়া student পায় ১০০ coin। Vendor কিছু পায় না। Route-এ `if role == "student"` লিখলেও হয়, কিন্তু তুমি এখন এর চেয়ে ভালো উপায় জানো: object-কেই জিজ্ঞেস করো।

`User`-এ থাকবে সাধারণ একটা method `welcome(self, db)`, যেটা কিছুই করে না। `Student` সেটা override করবে। এটা abstract করলাম না কেন? কারণ "কিছু না করা"-ও একটা ঠিকঠাক উত্তর, Vendor আর Admin-কে জোর করে লেখানোর দরকার নেই।

আর route-এ খেয়াল রাখবে: UPDATE সত্যিই একটা row বদলালে (`rowcount == 1`) তবেই welcome করবে। নাহলে admin দুইবার click করলে ২০০ coin!
--- do
1. `models.py`: import `move` from `coins`; add `welcome(self, db)` to `User` with `pass`; override it in `Student` to move 100 coins with the note `Welcome gift`
2. `app.py`, in `decide_user`: keep the UPDATE result as `done`. If `done.rowcount == 1` and the decision is `approved`, read the user's row using the same `db`, and call `make_user(row).welcome(db)`
--- do.bn
১. `models.py`: `coins` থেকে `move` import করো; `User`-এ `welcome(self, db)` দাও, ভেতরে `pass`; `Student`-এ override করে `Welcome gift` নোট সহ ১০০ coin move করো
২. `app.py`-র `decide_user`-এ: UPDATE-এর ফল `done`-এ রাখো। `done.rowcount == 1` আর decision `approved` হলে, একই `db` দিয়ে user-এর row পড়ো, তারপর `make_user(row).welcome(db)`
--- hint
Everything stays inside the same with block, so approval and gift succeed or fail together. || সব একই with block-এর ভেতরে থাকবে, যাতে approve আর উপহার হয় একসাথে হয়, নয় একসাথে বাতিল হয়।
--- edit models.py
<<<<
from abc import ABC, abstractmethod
====
from abc import ABC, abstractmethod

from coins import move
>>>>
<<<<
    @abstractmethod
    def menu(self):
        """Links this person can see: {text: address}."""
====
    @abstractmethod
    def menu(self):
        """Links this person can see: {text: address}."""

    def welcome(self, db):
        """Runs once, when the admin approves this person."""
        pass
>>>>
<<<<
        self.wallet = Wallet(row["coins"], row["frozen"])
====
        self.wallet = Wallet(row["coins"], row["frozen"])

    def welcome(self, db):
        move(db, self.id, "Welcome gift", coins=100)
>>>>
--- edit app.py
<<<<
        db.execute("UPDATE users SET status = ? WHERE id = ? AND status = 'pending'", (decision, user_id))
====
        done = db.execute("UPDATE users SET status = ? WHERE id = ? AND status = 'pending'", (decision, user_id))
        if done.rowcount == 1 and decision == "approved":
            row = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
            make_user(row).welcome(db)
>>>>
--- check A new student gets 100 coins, once || নতুন student ১০০ coin পায়, একবারই
uid = make("tania", status="pending", coins=0)
b = enter("admin")
b.post(f"/admin/users/{uid}/approved"); b.post(f"/admin/users/{uid}/approved")
assert one("SELECT coins FROM users WHERE id = ?", uid) == 100
assert one("SELECT note FROM ledger") == "Welcome gift"
--- check A vendor and a rejected student get nothing || Vendor আর reject হওয়া student কিছু পায় না
v, s = make("karim", "vendor", status="pending"), make("omar", status="pending", coins=0)
b = enter("admin")
b.post(f"/admin/users/{v}/approved"); b.post(f"/admin/users/{s}/rejected")
assert one("SELECT SUM(coins) FROM users") == 0
assert one("SELECT status FROM users WHERE id = ?", v) == "approved"

=== p6-06 || My coins || আমার coin
file: app.py
open: /coins
--- teach
Time to see it. The page shows total, frozen and free, and the ledger with the newest line first.

I wrote `coins.html`. Read it before you write the route. It tells you exactly which names it expects: `user` and `history`. Reading a template to learn what a route must provide is a real skill.
--- teach.bn
এবার চোখে দেখার পালা। page-এ থাকবে total, frozen, free, আর ledger, নতুন line-টা সবার উপরে।

`coins.html` আমি লিখে দিয়েছি। Route লেখার আগে file-টা পড়ো। ওটা নিজেই বলে দিচ্ছে কী কী নাম তার লাগবে: `user` আর `history`। অন্যের লেখা template পড়ে বুঝে নেওয়া যে route-কে কী দিতে হবে, এটা চাকরিতেও প্রতিদিন লাগে।
--- do
Add `my_coins()` for `/coins`: require a student, select their ledger rows newest first (`ORDER BY id DESC`), render `coins.html`.
--- do.bn
`/coins` এর জন্য `my_coins()` লেখো: student হতে হবে, তার ledger-এর row আনো নতুনটা আগে (`ORDER BY id DESC`), তারপর `coins.html` render করো।
--- append static/style.css
table { width: 100%; border-collapse: collapse; background: #fff; }
th, td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #dfe3ee; }
--- hint
user = require("student") gives you the object, so user.id is ready to use. || user = require("student") object-টা দিয়ে দেয়, তাই user.id সাথে সাথেই ব্যবহার করতে পারো।
--- give templates/coins.html
{% extends "base.html" %}

{% block content %}
<h1>My coins</h1>
<p>Total: {{ user.wallet.total }}</p>
<p>Frozen: {{ user.wallet.frozen }}</p>
<p><strong>Free: {{ user.wallet.free }}</strong></p>

<h2>Send coins</h2>
<form method="post" action="/coins/send">
  <label>To <input name="to"></label>
  <label>Amount <input name="amount" type="number" min="1"></label>
  <button>Send</button>
</form>

<h2>Ask for a top-up</h2>
<form method="post" action="/coins/topup">
  <label>Amount <input name="amount" type="number" min="1"></label>
  <button>Ask the admin</button>
</form>

<h2>History</h2>
<table>
  <tr><th>When</th><th>What</th><th>Coins</th><th>Frozen</th></tr>
  {% for line in history %}
  <tr><td>{{ line.created_at }}</td><td>{{ line.note }}</td><td>{{ line.coins }}</td><td>{{ line.frozen }}</td></tr>
  {% endfor %}
</table>
{% endblock %}
--- add app.py
@app.route("/coins")
def my_coins():
    user = require("student")
    history = get_db().execute("SELECT * FROM ledger WHERE user_id = ? ORDER BY id DESC", (user.id,)).fetchall()
    return render_template("coins.html", user=user, history=history)
--- check The page shows the balance || page-এ balance দেখা যায়
make("rafi", coins=90, frozen=25)
page = enter("rafi").get("/coins")
assert "total: 90" in page and "frozen: 25" in page and "free: 65" in page
--- check Only my own history, newest first || শুধু নিজের হিসাব, নতুনটা আগে
a, b = make("rafi"), make("nadia")
with mod("db").get_db() as db:
    for who, note in ((a, "first"), (a, "second"), (b, "secret")):
        mod("coins").move(db, who, note, coins=1)
text = enter("rafi").get("/coins").text
assert text.index("second") < text.index("first") and "secret" not in text
--- check Vendors have no coin page || Vendor-এর coin page নেই
make("karim", "vendor")
assert enter("karim").get("/coins").status == 403

=== p6-07 || All or nothing || হয় সব, নয় কিছুই না
file: coins.py
viz: crash
--- teach
Sending coins is two moves: minus here, plus there. What if the program dies in between? One student paid and nobody received. In the diagram, crash it on purpose.

A **transaction** solves it. Everything inside one `with get_db() as db:` counts as a single action. Any exception, including your own `CoinError`, undoes all of it.

That is why `move` takes `db` from outside. Two moves can then share one transaction.
--- teach.bn
Coin পাঠানো মানে দুইটা move: এখানে বিয়োগ, ওখানে যোগ। মাঝখানে বিদ্যুৎ চলে গেলে? একজনের coin গেল, কেউ পেল না! diagram-এ ইচ্ছা করে crash করিয়ে দেখো।

এর সমাধান **transaction**। একটা `with get_db() as db:` এর ভেতরের সবকিছু মিলে একটাই কাজ ধরা হয়। মাঝখানে যেকোনো exception হলে, এমনকি তোমার নিজের `CoinError` হলেও, সব আগের মতো হয়ে যায়। bKash-এ টাকা পাঠাতে গিয়ে failed হলে যেমন টাকাটা ফেরত থাকে।

এখন বুঝলে, `move` কেন বাইরে থেকে `db` নেয়? যাতে দুইটা move একই transaction-এর ভেতরে থাকতে পারে।
--- do
In `coins.py`, write `send_coins(sender, to_name, amount)`. `sender` is a Student object. Rules, each raising a `CoinError`:

1. `amount` must be above 0: `Send at least 1 coin.`
2. The receiver must be an approved student: `No student has that name.`
3. You cannot send to yourself: `You cannot send coins to yourself.`

Then two moves in one transaction, with the notes `Sent to nadia` and `Received from rafi`.
--- do.bn
`coins.py`-তে `send_coins(sender, to_name, amount)` লেখো। `sender` একজন Student object। নিয়মগুলো ভাঙলে `CoinError` তোলো:

১. `amount` ০-র বেশি হতে হবে: `Send at least 1 coin.`
২. যে পাবে তাকে approved student হতে হবে: `No student has that name.`
৩. নিজেকে পাঠানো যাবে না: `You cannot send coins to yourself.`

তারপর এক transaction-এ দুইটা move, নোট হবে `Sent to nadia` আর `Received from rafi`।
--- try
send_coins(person("rafi"), "nadia", 30)
person("rafi").wallet.free
person("nadia").wallet.free

# Now try to send too much:
send_coins(person("rafi"), "nadia", 500)
--- hint
coins.py needs: from db import get_db. A negative amount would steal coins, so rule 1 matters a lot. || coins.py-তে লাগবে: from db import get_db। negative amount পাঠালে উল্টো চুরি হয়ে যেত, তাই ১ নম্বর নিয়মটা খুব জরুরি।
--- edit coins.py
<<<<
class CoinError(Exception):
====
from db import get_db


class CoinError(Exception):
>>>>
--- add coins.py
def send_coins(sender, to_name, amount):
    if amount <= 0:
        raise CoinError("Send at least 1 coin.")
    with get_db() as db:
        to = db.execute(
            "SELECT id FROM users WHERE name = ? AND role = 'student' AND status = 'approved'",
            (to_name,),
        ).fetchone()
        if to is None:
            raise CoinError("No student has that name.")
        if to["id"] == sender.id:
            raise CoinError("You cannot send coins to yourself.")
        move(db, sender.id, f"Sent to {to_name}", coins=-amount)
        move(db, to["id"], f"Received from {sender.name}", coins=amount)
--- check Coins arrive || Coin পৌঁছায়
make("rafi"); make("nadia")
rafi = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
mod("coins").send_coins(rafi, "nadia", 30)
got = {r["name"]: r["coins"] for r in rows("SELECT * FROM users WHERE role = 'student'")}
assert got == {"rafi": 70, "nadia": 130}, str(got)
--- check Bad requests change nothing || ভুল অনুরোধে কিছু বদলায় না
make("rafi"); make("nadia"); make("tania", status="pending", coins=0); make("karim", "vendor")
rafi = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
send = mod("coins").send_coins
for to, n in (("nadia", 0), ("nadia", -20), ("nadia", 101), ("ghost", 5), ("rafi", 5), ("tania", 5), ("karim", 5)):
    assert raises("CoinError", send, rafi, to, n), f"Should be refused: {n} to {to} || এটা frozen উচিত ছিল: {to}-কে {n}"
assert one("SELECT SUM(coins) FROM users") == 200 and one("SELECT COUNT(*) FROM ledger") == 0
--- check If the second half fails, the first is undone || দ্বিতীয় অংশ ভাঙলে প্রথমটাও ফেরত আসে
make("rafi"); make("nadia")
c = mod("coins"); real, count = c.move, []
def broken(*a, **k):
    count.append(1)
    if len(count) == 2:
        raise RuntimeError("power cut")
    return real(*a, **k)
c.move = broken
rafi = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
raises("RuntimeError", c.send_coins, rafi, "nadia", 30)
assert one("SELECT coins FROM users WHERE name = 'rafi'") == 100, "Both moves must share one with block. || দুইটা move-কে একই with block-এ থাকতে হবে।"

=== p6-08 || Show the message, not a crash || Crash না, message দেখাও
file: app.py
open: /coins
--- teach
Your rules raise `CoinError`. Who catches it? You could write `try/except` in every route. Flask lets you catch it **once** for the whole site:

```
@app.errorhandler(CoinError)
def coin_error(error):
    flash(str(error))
    return redirect(request.referrer or url_for("home"))
```

`flash` leaves a note that is shown on the next page and then disappears. `request.referrer` is the page they came from.

Your routes stay tiny: call the rule, redirect. If the rule breaks, this handler takes over.
--- teach.bn
নিয়ম ভাঙলে `CoinError` ওঠে। ধরবে কে? প্রতিটা route-এ `try/except` লেখা যায়, কিন্তু Flask-এ পুরো site-এর জন্য **একবার** লিখলেই হয়:

```
@app.errorhandler(CoinError)
def coin_error(error):
    flash(str(error))
    return redirect(request.referrer or url_for("home"))
```

`flash` হলো ফ্রিজের গায়ে লাগানো চিরকুটের মতো: পরের page-এ একবার দেখা যায়, তারপর উধাও। আর `request.referrer` মানে মানুষটা যে page থেকে এসেছে।

এর ফলে route-গুলো একদম ছোট থাকে: নিয়মের function ডাকো, redirect করো। নিয়ম ভাঙলে বাকিটা এই handler সামলাবে। মজার ব্যাপার হলো, সামনে দোকান, order, কাজের board, সবখানে এই একটাই handler কাজ করবে।
--- do
1. Import `flash` from flask, and `CoinError`, `send_coins` from `coins`. Add the handler
2. Add `send()` with `@app.post("/coins/send")`: read `to` and `amount`, call `send_coins`, flash `Sent.`, redirect to `my_coins`
3. In `base.html`, at the top of `<main>`: loop over `get_flashed_messages()` and show each in `<p class="flash">`

Read the number with `request.form.get("amount", 0, type=int)`. Text that is not a number becomes 0, and your rule refuses 0.
--- do.bn
১. flask থেকে `flash`, আর `coins` থেকে `CoinError`, `send_coins` import করো। Handler-টা লেখো
২. `@app.post("/coins/send")` দিয়ে `send()` লেখো: `to` আর `amount` পড়ো, `send_coins` ডাকো, `Sent.` flash করো, `my_coins`-এ redirect করো
৩. `base.html`-এর `<main>`-এর শুরুতে `get_flashed_messages()`-এর উপর loop চালাও, প্রতিটা দেখাও `<p class="flash">`-এ

number-টা পড়বে `request.form.get("amount", 0, type=int)` দিয়ে। কেউ "abc" লিখলে সেটা 0 হয়ে যাবে, আর তোমার নিয়ম 0 এমনিতেই আটকায়।
--- append static/style.css
.flash { padding: 8px 12px; color: #8c1d2f; background: #fde8ec; border-radius: 6px; }
--- hint
{% for message in get_flashed_messages() %}<p class="flash">{{ message }}</p>{% endfor %} || {% for message in get_flashed_messages() %}<p class="flash">{{ message }}</p>{% endfor %}
--- edit app.py
<<<<
from flask import Flask, abort, redirect
====
from flask import Flask, abort, flash, redirect
>>>>
<<<<
from db import get_db, init_db
====
from coins import CoinError, send_coins
from db import get_db, init_db
>>>>
<<<<
@app.route("/")
def home():
====
@app.errorhandler(CoinError)
def coin_error(error):
    flash(str(error))
    return redirect(request.referrer or url_for("home"))


@app.route("/")
def home():
>>>>
--- add app.py
@app.post("/coins/send")
def send():
    user = require("student")
    send_coins(user, request.form["to"].strip(), request.form.get("amount", 0, type=int))
    flash("Sent.")
    return redirect(url_for("my_coins"))
--- edit templates/base.html
<<<<
    {% block content %}
====
    {% for message in get_flashed_messages() %}
    <p class="flash">{{ message }}</p>
    {% endfor %}
    {% block content %}
>>>>
--- check Sending works from the page || page থেকে পাঠানো যায়
make("rafi"); make("nadia")
page = enter("rafi").go("/coins/send", to="nadia", amount="25")
assert "sent" in page and "free: 75" in page
--- check A broken rule becomes a message || নিয়ম ভাঙলে message দেখায়
make("rafi"); make("nadia")
b = enter("rafi")
page = b.post("/coins/send", to="nadia", amount="999")
assert page.status == 302, "The handler should redirect. || Handler-এর redirect করা উচিত।"
assert "not enough free coins" in b.get("/coins")
assert "not enough" not in b.get("/coins"), "A flash should show only once. || Flash একবারই দেখানোর কথা।"
--- check Nonsense amounts are refused || আজেবাজে amount নেয় না
make("rafi"); make("nadia")
b = enter("rafi")
b.post("/coins/send", to="nadia", amount="abc")
assert "at least 1" in b.get("/coins")

=== p6-09 || Things that need approval || যেসব জিনিসে অনুমতি লাগে
file: approvals.py
--- teach
Students ask for top-ups. Later, vendors will ask for price changes. Both work the same: someone asks, the admin decides, and if the answer is yes, something happens. Only that **something** differs.

You know this shape! An abstract parent holds the shared work, children fill in the difference:

- `decide(decision)` in the parent: mark it as decided exactly once, then call `self.apply(db)`
- `apply(db)` is abstract: a TopUp adds coins, a PriceChange will set a price

The parent calls a method it has never seen. That is polymorphism doing real work.
--- teach.bn
Student top-up চায়। পরে vendor দাম বদলাতে চাইবে। দুইটার চেহারা একই: কেউ চাইল, admin সিদ্ধান্ত দিল, হ্যাঁ হলে কিছু একটা ঘটল। আলাদা শুধু ওই **কিছু একটা**।

এই ছাঁচটা তুমি চেনো! Abstract parent-এর কাছে মিলটুকু, আর child-রা নিজের অংশটা ভরে:

- parent-এর `decide(decision)`: একবারই সিদ্ধান্ত লেখে, তারপর `self.apply(db)` ডাকে
- `apply(db)` abstract: TopUp হলে coin যোগ করে, PriceChange হলে দাম বসাবে

দেখো, parent এমন একটা method ডাকছে যেটা সে নিজে জীবনেও দেখেনি, শুধু জানে child-এর কাছে আছেই। Class শেখার সময় animal-dog-cat এর উদাহরণে polymorphism কেন লাগে বোঝা যায় না। এখানে বোঝা যায়।
--- do
The table `approvals` is ready in `db.py`, and `approvals.py` has the start: `ask`, `waiting` and `find_approval`. Read them, then fill in the two classes:

1. `Approval(ABC)`: `__init__(self, row)` storing `id`, `user_id`, `name`, `amount`; abstract `text(self)` and `apply(self, db)`; and `decide(self, decision)`
2. `TopUp(Approval)`: `text` gives `rafi asks for 50 coins`; `apply` moves the coins with the note `Top-up`

`decide` opens one transaction, updates the status only while it is `pending`, raises `CoinError("Already decided.")` on rowcount 0, and calls `self.apply(db)` when approved.
--- do.bn
`approvals` table `db.py`-তে বানানো আছে, আর `approvals.py`-তে শুরুটা দেওয়া: `ask`, `waiting`, `find_approval`। আগে ওগুলো পড়ো, তারপর দুইটা class ভরো:

১. `Approval(ABC)`: `__init__(self, row)`-এ `id`, `user_id`, `name`, `amount` রাখো; abstract `text(self)` আর `apply(self, db)`; আর `decide(self, decision)`
২. `TopUp(Approval)`: `text` দেয় `rafi asks for 50 coins`; `apply` `Top-up` নোট দিয়ে coin move করে

`decide` একটা transaction খুলবে, status `pending` থাকলে তবেই বদলাবে, rowcount 0 হলে `CoinError("Already decided.")` তুলবে, আর approved হলে `self.apply(db)` ডাকবে।
--- try
ask(person("rafi"), "topup", 50)
item = waiting()[0]
item.text()
item.decide("approved")
person("rafi").wallet.total
--- hint
decide has the same guard you wrote in decide_user: UPDATE ... WHERE id = ? AND status = 'pending', then look at rowcount. || decide-এ সেই একই guard, যেটা decide_user-এ লিখেছিলে: UPDATE ... WHERE id = ? AND status = 'pending', তারপর rowcount।
--- give db.py
import sqlite3

from werkzeug.security import generate_password_hash

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
    frozen INTEGER NOT NULL DEFAULT 0 CHECK (frozen >= 0 AND frozen <= coins)
);

CREATE TABLE IF NOT EXISTS ledger (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    note TEXT NOT NULL,
    coins INTEGER NOT NULL,
    frozen INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS approvals (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id),
    food_id INTEGER,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
);
"""


def get_db():
    db = sqlite3.connect("campus.db")
    db.row_factory = sqlite3.Row
    return db


def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
        db.execute(
            "INSERT OR IGNORE INTO users (name, password, role, status) VALUES (?, ?, 'admin', 'approved')",
            ("admin", generate_password_hash("admin123")),
        )
--- give approvals.py
from abc import ABC, abstractmethod

from coins import CoinError, move
from db import get_db


class Approval(ABC):
    pass


class TopUp(Approval):
    pass


KINDS = {"topup": TopUp}
QUERY = "SELECT approvals.*, users.name FROM approvals JOIN users ON users.id = approvals.user_id"


def ask(user, kind, amount, food_id=None):
    if amount <= 0:
        raise CoinError("Ask for at least 1.")
    with get_db() as db:
        db.execute(
            "INSERT INTO approvals (kind, user_id, food_id, amount) VALUES (?, ?, ?, ?)",
            (kind, user.id, food_id, amount),
        )


def waiting():
    rows = get_db().execute(QUERY + " WHERE approvals.status = 'pending'").fetchall()
    return [KINDS[row["kind"]](row) for row in rows]


def find_approval(approval_id):
    row = get_db().execute(QUERY + " WHERE approvals.id = ?", (approval_id,)).fetchone()
    return KINDS[row["kind"]](row) if row else None
--- edit approvals.py
<<<<
class Approval(ABC):
    pass


class TopUp(Approval):
    pass
====
class Approval(ABC):
    def __init__(self, row):
        self.id = row["id"]
        self.user_id = row["user_id"]
        self.name = row["name"]
        self.amount = row["amount"]

    @abstractmethod
    def text(self):
        """What the admin reads."""

    @abstractmethod
    def apply(self, db):
        """What happens after a yes."""

    def decide(self, decision):
        with get_db() as db:
            done = db.execute(
                "UPDATE approvals SET status = ? WHERE id = ? AND status = 'pending'",
                (decision, self.id),
            )
            if done.rowcount == 0:
                raise CoinError("Already decided.")
            if decision == "approved":
                self.apply(db)


class TopUp(Approval):
    def text(self):
        return f"{self.name} asks for {self.amount} coins"

    def apply(self, db):
        move(db, self.user_id, "Top-up", coins=self.amount)
>>>>
--- check A bare `Approval` cannot be made || শুধু `Approval` বানানো যায় না
A = mod("approvals").Approval
assert {"text", "apply"} <= A.__abstractmethods__ and raises("TypeError", A, {})
--- check A yes adds the coins, only once || হ্যাঁ বললে coin আসে, একবারই
make("rafi")
a, m = mod("approvals"), mod("models")
rafi = m.make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
a.ask(rafi, "topup", 50)
item = a.waiting()[0]
assert item.text() == "rafi asks for 50 coins", item.text()
item.decide("approved")
assert raises("CoinError", item.decide, "approved")
assert one("SELECT coins FROM users WHERE name = 'rafi'") == 150
--- check A no changes nothing || না বললে কিছু বদলায় না
make("rafi")
a, m = mod("approvals"), mod("models")
a.ask(m.make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0]), "topup", 50)
a.waiting()[0].decide("rejected")
assert one("SELECT coins FROM users WHERE name = 'rafi'") == 100 and a.waiting() == []

=== p6-10 || Ask and decide on the site || site-এ চাওয়া আর সিদ্ধান্ত
as: rafi
file: app.py
open: /coins
--- teach
Connect it to the web. Two routes, both short, because the thinking already happened in the classes.

One detail: `coin_error` answers with a redirect. HTMX would follow it and squeeze a full page into your list. HTMX marks its requests with the header `HX-Request`, so the handler can answer those with a small `<li>`.
--- teach.bn
এবার web-এর সাথে জোড়া দাও। দুইটা route, দুইটাই ছোট, কারণ আসল চিন্তাটা class-গুলোই করে রেখেছে।

একটা খুঁটিনাটি: `coin_error` redirect পাঠায়। HTMX সেই redirect ধরে পুরো একটা page এনে তোমার list-এর ভেতর গুঁজে দেবে, আগের সেই button-এর কাণ্ডের মতো। HTMX তার প্রতিটা request-এ `HX-Request` নামে একটা header দেয়। Handler সেটা দেখে বুঝবে, "এ তো HTMX, একে একটা ছোট `<li>` দিলেই হবে"।
--- do
1. Import `ask`, `find_approval`, `waiting` from `approvals`
2. `@app.post("/coins/topup")` → `ask_topup()`: a student asks with kind `"topup"`, flash `Asked the admin.`, back to `my_coins`
3. In `admin()`, also pass `requests=waiting()`. In `admin.html`, add a second list: `item.text()` and two buttons posting to `/admin/requests/{{ item.id }}/approved` and `/rejected`
4. `decide_request(request_id, decision)` for `/admin/requests/<int:request_id>/<decision>`: check the word like before, 404 if nothing is found, `decide`, return `<li>Request approved.</li>`
5. In `coin_error`: if `request.headers.get("HX-Request")`, return `f"<li>{error}</li>"`
--- do.bn
১. `approvals` থেকে `ask`, `find_approval`, `waiting` import করো
২. `@app.post("/coins/topup")` → `ask_topup()`: student `"topup"` kind দিয়ে চাইবে, `Asked the admin.` flash করো, `my_coins`-এ ফেরত যাও
৩. `admin()`-এ `requests=waiting()`-ও পাঠাও। `admin.html`-এ দ্বিতীয় একটা list দাও: `item.text()` আর দুইটা button, যেগুলো যায় `/admin/requests/{{ item.id }}/approved` আর `/rejected`-এ
৪. `/admin/requests/<int:request_id>/<decision>` এর জন্য `decide_request(request_id, decision)`: আগের মতো শব্দটা যাচাই করো, কিছু না পেলে 404, তারপর `decide`, return করো `<li>Request approved.</li>`
৫. `coin_error`-এ: `request.headers.get("HX-Request")` থাকলে `f"<li>{error}</li>"` return করো
--- hint
decide_request has the same shape as decide_user. Put it right below and compare them. || decide_request-এর গঠন decide_user-এর মতোই। ওর ঠিক নিচে লিখে পাশাপাশি মিলিয়ে দেখো।
--- edit app.py
<<<<
from coins import CoinError, send_coins
====
from approvals import ask, find_approval, waiting
from coins import CoinError, send_coins
>>>>
<<<<
def coin_error(error):
====
def coin_error(error):
    if request.headers.get("HX-Request"):
        return f"<li>{error}</li>"
>>>>
<<<<
    return render_template("admin.html", people=people)
====
    return render_template("admin.html", people=people, requests=waiting())
>>>>
--- add app.py
@app.post("/coins/topup")
def ask_topup():
    user = require("student")
    ask(user, "topup", request.form.get("amount", 0, type=int))
    flash("Asked the admin.")
    return redirect(url_for("my_coins"))


@app.post("/admin/requests/<int:request_id>/<decision>")
def decide_request(request_id, decision):
    require("admin")
    item = find_approval(request_id)
    if item is None or decision not in ("approved", "rejected"):
        abort(404)
    item.decide(decision)
    return f"<li>Request {decision}.</li>"
--- edit templates/admin.html
<<<<
  {% endfor %}
</ul>
====
  {% endfor %}
</ul>

<h2>Requests</h2>
<ul hx-target="closest li" hx-swap="outerHTML">
  {% for item in requests %}
  <li>
    {{ item.text() }}
    <button hx-post="/admin/requests/{{ item.id }}/approved">Approve</button>
    <button hx-post="/admin/requests/{{ item.id }}/rejected">Reject</button>
  </li>
  {% endfor %}
</ul>
>>>>
--- check From asking to receiving || চাওয়া থেকে পাওয়া পর্যন্ত
make("rafi")
r, a = enter("rafi"), enter("admin")
r.post("/coins/topup", amount="40")
assert "free: 100" in r.get("/coins"), "Coins must wait for the admin. || Admin হ্যাঁ বলার আগে coin আসার কথা না।"
assert "rafi asks for 40 coins" in a.get("/admin")
page = a.post("/admin/requests/1/approved", htmx=True)
assert "approved" in page and "<html" not in page.raw
assert "free: 140" in r.get("/coins")
--- check Deciding twice gives a small message || দুইবার চাপলে ছোট একটা message
make("rafi")
r, a = enter("rafi"), enter("admin")
r.post("/coins/topup", amount="40")
a.post("/admin/requests/1/approved", htmx=True)
page = a.post("/admin/requests/1/approved", htmx=True)
assert page.status == 200 and "already decided" in page and "<html" not in page.raw
assert "free: 140" in r.get("/coins")
--- check Students cannot approve themselves || Student নিজেকে approve করতে পারে না
make("rafi")
r = enter("rafi")
r.post("/coins/topup", amount="40")
assert r.post("/admin/requests/1/approved").status == 403
