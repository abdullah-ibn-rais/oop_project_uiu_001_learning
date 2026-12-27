# Real signup and login || সত্যিকারের signup আর login
> Remember people, store them in SQLite, and check their password. || মানুষকে মনে রাখো, SQLite-এ জমা রাখো, password মেলাও।
flags: people

## The server forgets you || Server তোমাকে ভুলে যায়

=== a4-01 || See it forget || ভুলে যাওয়াটা দেখো
open: /login
viz: cookie
--- teach
Log in, and it greets you. Then open `/`. It greets Rafi, whoever you are, because that name is typed into your code. The server has no idea you just logged in. HTTP has no memory: every request is a stranger.

In the diagram, compare with and without a session.
--- teach.bn
Login করো, সে তোমাকে হ্যালো বলবে। তারপর `/` খোলো। তুমি যে-ই হও, সে Rafi-কে হ্যালো বলে, কারণ নামটা code-এই লেখা। তুমি যে এইমাত্র login করলে, server জানেই না। HTTP-র কোনো স্মৃতি নেই: প্রতিটা request অচেনা মানুষ।

diagram-এ session সহ আর ছাড়া মিলিয়ে দেখো।
--- do
Log in with any name, then open `/`.
--- do.bn
যেকোনো নামে login করো, তারপর `/` খোলো।
--- hint
Two actions in the browser, no code. || browser-এ দুইটা কাজ, code নেই।
--- seen You logged in || Login করেছ
POST /login 200 name=Zara role=student
--- seen You opened `/` afterwards || তারপর `/` খুলেছ
GET / 200

=== a4-02 || A note that travels with you || সাথে থাকা একটা চিরকুট
open: /login
crash: yes
--- teach
At a fair you get a wristband once, then you just show your hand. For the web the wristband is a **cookie**: a small note the browser keeps and shows with every request. Flask gives you `session`, a dictionary that is stored in that cookie.
--- teach.bn
মেলায় একবার হাতে band পরিয়ে দেয়, এরপর শুধু হাত দেখালেই হয়। Web-এ সেই band হলো **cookie**: ছোট্ট একটা চিরকুট, browser রেখে দেয় আর প্রতি request-এ দেখায়। Flask দেয় `session`, একটা dictionary যেটা ওই cookie-তে থাকে।
--- do
1. Import `session` too
2. In the `else` of `login()`, first line: `session["name"] = name`

Log in and read what happens.
--- do.bn
১. `session`-ও import করো
২. `login()`-এর `else`-এর প্রথম line: `session["name"] = name`

Login করে দেখো কী হয়।
--- hint
Above user = make_user(role, name). || user = make_user(role, name) এর উপরে।
--- edit app.py
<<<<
render_template, request
====
render_template, request, session
>>>>
<<<<
            user = make_user(role, name)
====
            session["name"] = name
            user = make_user(role, name)
>>>>
--- seen Login crashed || Login crash করেছে
POST /login crash name=Rafi role=student

=== a4-03 || The seal || সিলমোহর
open: /login
--- teach
"no secret key was set". The note sits in the visitor's browser, so they could change `rafi` to `admin`. Flask therefore stamps every note with a secret only your server knows. A changed note no longer fits its stamp and is thrown away.

The note is sealed, not hidden. People can read it, so never put a password in it.
--- teach.bn
"no secret key was set"। cookie-টা থাকে মানুষের নিজের browser-এ, সে তো `rafi` কেটে `admin` লিখে ফেলতে পারে! তাই Flask প্রতিটা cookie-তে সিল মারে, এমন একটা গোপন শব্দ দিয়ে যেটা শুধু তোমার server জানে। কেউ বদলালে সিল আর মেলে না, cookie বাতিল।

সিল মারা মানে লুকানো না। মানুষ পড়তে পারে, তাই এতে কখনো password রাখবে না।
--- do
Under `app = Flask(__name__)`: `app.secret_key = "change-me-later"`
--- do.bn
`app = Flask(__name__)` এর নিচে: `app.secret_key = "change-me-later"`
--- hint
A real site uses a long random key, kept out of the code. || আসল site-এ লম্বা এলোমেলো key থাকে, code-এর বাইরে।
--- edit app.py
<<<<
app = Flask(__name__)
====
app = Flask(__name__)
app.secret_key = "change-me-later"
>>>>
--- check Login works and the name is remembered || Login চলে, নামটাও মনে থাকে
b = Browser()
assert b.post("/login", name="Rafi", role="student").status == 200
with b.client.session_transaction() as s:
    assert s.get("name") == "Rafi"

=== a4-04 || Remember the role too || role-ও মনে রাখো
open: /login
--- teach
After logging in, look at **What happened**: the answer now carries a cookie.
--- teach.bn
Login করার পরে **What happened** tabে তাকাও: উত্তরের সাথে এখন একটা cookie আসছে।
--- do
Add `session["role"] = role` below the name.
--- do.bn
নামের নিচে `session["role"] = role` যোগ করো।
--- hint
The same pattern as the line above. || উপরের line-এর মতোই।
--- edit app.py
<<<<
            session["name"] = name
====
            session["name"] = name
            session["role"] = role
>>>>
--- check Name and role are both in the session || Session-এ নাম আর role দুইটাই আছে
b = Browser(); b.post("/login", name="Rafi", role="vendor")
with b.client.session_transaction() as s:
    assert s.get("name") == "Rafi" and s.get("role") == "vendor"

=== a4-05 || Send them home || Home-এ পাঠিয়ে দাও
open: /login
--- teach
Refresh the page after logging in and a real browser asks "send the form again?". With a money form that would pay twice. So after a successful POST, answer with a **redirect**: "now go and look at this other page".

`url_for("home")` gives the address of the **function** `home`.
--- teach.bn
Login-এর পরে page refresh করলে browser জিজ্ঞেস করে "form আবার পাঠাব?" টাকা পাঠানোর form হলে দুইবার টাকা চলে যেত। তাই সফল POST-এর পরে উত্তর দাও **redirect** দিয়ে: "এবার ওই page-টায় যাও"।

`url_for("home")` মানে `home` **function**-টার address।
--- do
1. Import `redirect` and `url_for`
2. Replace the last two lines of the `else` (`user = ...` and the return) with `return redirect(url_for("home"))`
--- do.bn
১. `redirect` আর `url_for` import করো
২. `else`-এর শেষ দুই line-এর (`user = ...` আর return) জায়গায়: `return redirect(url_for("home"))`
--- hint
url_for wants the function name, not "/". || url_for চায় function-এর নাম, "/" না।
--- edit app.py
<<<<
from flask import Flask, render_template, request, session
====
from flask import Flask, redirect, render_template, request, session, url_for
>>>>
<<<<
            user = make_user(role, name)
            return render_template("welcome.html", user=user)
====
            return redirect(url_for("home"))
>>>>
--- check Login answers "go home" || Login-এর উত্তর "home-এ যাও"
page = Browser().post("/login", name="Rafi", role="student")
assert page.status == 302 and page.location == "/"

## Who is asking? || কে চাইছে?

=== a4-06 || A helper of your own || নিজের একটা helper
open: /login
--- teach
Many pages will ask "who is this?", so the answer gets its own function. No `@app.route`: it is not a page, only a helper.

First the empty case. `in` asks whether a key exists.
--- teach.bn
অনেক page জানতে চাইবে "এ কে?" তাই উত্তরটার নিজের একটা function থাকুক। `@app.route` নেই: এটা page না, শুধু helper।

আগে ফাঁকা অবস্থাটা। `in` দিয়ে জানা যায় key-টা আছে কি না।
--- do
Above `@app.route("/")`:

```
def current_user():
    if "name" not in session:
        return None
```
--- do.bn
`@app.route("/")` এর উপরে:

```
def current_user():
    if "name" not in session:
        return None
```
--- hint
Two blank lines before and after a function. || Function-এর আগে-পরে দুইটা blank line।
--- edit app.py
<<<<
@app.route("/")
def home():
====
def current_user():
    if "name" not in session:
        return None


@app.route("/")
def home():
>>>>
--- check For a stranger it gives `None` || অচেনা হলে `None` দেয়
m = mod("app")
with app.test_request_context():
    assert m.current_user() is None

=== a4-07 || Turn the note into a person || চিরকুট থেকে মানুষ
open: /login
--- teach
If there is a name, build the object from what the session remembers. You wrote the maker in Part 3.
--- teach.bn
নাম থাকলে session যা মনে রেখেছে তা দিয়ে object বানাও। বানানোর function তো Part 3-এ লিখেছই।
--- do
Last line of `current_user()`: `return make_user(session["role"], session["name"])`
--- do.bn
`current_user()`-এর শেষ line: `return make_user(session["role"], session["name"])`
--- hint
Outside the if, so 4 spaces. || if-এর বাইরে, তাই ৪ space।
--- edit app.py
<<<<
        return None
====
        return None
    return make_user(session["role"], session["name"])
>>>>
--- check It returns the right object || ঠিক object ফেরত দেয়
m = mod("app")
with app.test_request_context():
    flask.session.update(name="Karim", role="vendor")
    assert m.current_user().greeting() == "Hello Karim, you are vendor"

=== a4-08 || Strangers go to login || অচেনারা login-এ যাক
open: /
--- teach
Now `home` becomes honest. `is None` is the proper way to ask for nothing.
--- teach.bn
এবার `home` সত্যি কথা বলবে। "কিছু নেই" কি না জানতে `is None` লেখাটাই নিয়ম।
--- do
First lines in `home()`:

```
    user = current_user()
    if user is None:
        return redirect(url_for("login"))
```
--- do.bn
`home()`-এর প্রথম line-গুলো:

```
    user = current_user()
    if user is None:
        return redirect(url_for("login"))
```
--- hint
Leave the old lines below for now. || পুরোনো line-গুলো আপাতত নিচে থাকুক।
--- edit app.py
<<<<
    foods = ["Samosa", "Tea", "Burger"]
====
    user = current_user()
    if user is None:
        return redirect(url_for("login"))
    foods = ["Samosa", "Tea", "Burger"]
>>>>
--- check A stranger is sent to login || অচেনা কেউ login-এ যায়
page = Browser().get("/")
assert page.status == 302 and page.location == "/login"

=== a4-09 || Everyone their own home || যার যার home
open: /
--- teach
You already built the perfect home page: it is `welcome.html`. No need to write it again, so I moved it into `home.html` for you. The practice version with Rafi and the foods is gone.
--- teach.bn
সুন্দর একটা home page তুমি আগেই বানিয়েছ: `welcome.html`। আবার লেখার মানে নেই, তাই আমি ওটাই `home.html`-এ সরিয়ে দিয়েছি। Rafi আর খাবারের practice page-টা আর নেই।
--- do
In `home()`: delete the `foods` line and return `render_template("home.html", user=user)`.
--- do.bn
`home()`-এ: `foods` line-টা মোছো, আর `render_template("home.html", user=user)` return করো।
--- hint
home() now has four lines inside. || home()-এর ভেতরে এখন চারটা line থাকবে।
--- drop templates/welcome.html
--- give templates/home.html
{% extends "base.html" %}

{% block content %}
<h1>{{ user.greeting() }}</h1>
<ul>
  {% for text, address in user.menu().items() %}
  <li><a href="{{ address }}">{{ text }}</a></li>
  {% endfor %}
</ul>
{% endblock %}
--- edit app.py
<<<<
    foods = ["Samosa", "Tea", "Burger"]
    return render_template("home.html", name="Rafi", role="student", foods=foods)
====
    return render_template("home.html", user=user)
>>>>
--- check It remembers you on every visit || প্রতিবার এলে তোমাকে চেনে
b = Browser()
assert "hello karim, you are vendor" in b.go("/login", name="Karim", role="vendor") and "hello karim" in b.get("/")

## Log out || বের হয়ে যাও

=== a4-10 || Tear the wristband || Band ছিঁড়ে ফেলো
open: /
--- teach
`session.clear()` empties the note. Logging out **changes** something, so it is a POST: GET only looks, POST changes. `@app.post` is short for `methods=["POST"]`.
--- teach.bn
`session.clear()` cookie-টা ফাঁকা করে দেয়। Logout কিছু একটা **বদলায়**, তাই এটা POST: GET শুধু দেখে, POST বদলায়। `@app.post` হলো `methods=["POST"]`-এর ছোট রূপ।
--- do
```
@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))
```
--- do.bn
```
@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))
```
--- hint
At the end of app.py. || app.py-র শেষে।
--- add app.py
@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))
--- check It forgets you || তোমাকে ভুলে যায়
b = Browser(); b.post("/login", name="Rafi", role="student"); b.post("/logout")
assert b.get("/").status == 302 and Browser().get("/logout").status == 405

=== a4-11 || A button in the bar || Bar-এ একটা button
file: templates/base.html
open: /
--- teach
`action` says where a form goes. Without it, a form goes to the page it is on, as your login form does.
--- teach.bn
Form কোথায় যাবে, সেটা বলে `action`। না দিলে যে page-এ আছে সেখানেই যায়, যেমন তোমার login form।
--- do
In `<nav>`, after the link:

```
    <form method="post" action="{{ url_for('logout') }}"><button>Log out</button></form>
```
--- do.bn
`<nav>`-এ, link-এর পরে:

```
    <form method="post" action="{{ url_for('logout') }}"><button>Log out</button></form>
```
--- hint
You may split nav over several lines. || nav-কে কয়েক line-এ ভাগ করে লিখতে পারো।
--- edit templates/base.html
<<<<
  <nav><a href="/">Campus Coin</a></nav>
====
  <nav>
    <a href="/">Campus Coin</a>
    <form method="post" action="{{ url_for('logout') }}"><button>Log out</button></form>
  </nav>
>>>>
--- check The button is on the page || Button-টা page-এ আছে
assert 'action="/logout"' in Browser().get("/login").raw

=== > a4-12 || Only when logged in || শুধু login থাকলে
file: templates/base.html
open: /login
--- teach
The login page now offers "Log out". Odd! Templates can always use `session`, you don't have to send it. An empty session counts as false.
--- teach.bn
Login page-এও এখন "Log out" দেখাচ্ছে। অদ্ভুত! Template-এ `session` এমনিতেই পাওয়া যায়, পাঠাতে হয় না। ফাঁকা session মানে false।
--- do
Put the form between `{% if session %}` and `{% endif %}`.
--- do.bn
Form-টা `{% if session %}` আর `{% endif %}`-এর মাঝে রাখো।
--- hint
The link to home stays outside the if. || Home-এর link if-এর বাইরে থাকবে।
--- edit templates/base.html
<<<<
    <form method="post" action="{{ url_for('logout') }}"><button>Log out</button></form>
====
    {% if session %}
    <form method="post" action="{{ url_for('logout') }}"><button>Log out</button></form>
    {% endif %}
>>>>
--- check Strangers don't see it, members do || অচেনারা দেখে না, login থাকলে দেখে
b = Browser()
assert "log out" not in b.get("/login")
b.post("/login", name="Rafi", role="student")
assert "log out" in b.get("/")

## A database || একটা database

=== a4-13 || Open the file || file-টা খোলো
file: db.py
--- teach
Anyone can still type any name. You need real accounts that survive a restart. A Python list dies with the server, a SQLite file stays.

`sqlite3.connect` opens the file, and creates it if it isn't there. This is a function and not a class: it remembers nothing and has one job.
--- teach.bn
এখনো যে কেউ যেকোনো নামে ঢুকতে পারে। দরকার আসল account, যেটা server বন্ধ হলেও থাকে। Python list server-এর সাথে মরে যায়, SQLite file থাকে।

`sqlite3.connect` file-টা খোলে, না থাকলে বানায়। এটা class না, function: মনে রাখার কিছু নেই, কাজও একটাই।
--- do
In `db.py`:

```
import sqlite3


def get_db():
    db = sqlite3.connect("campus.db")
    return db
```
--- do.bn
`db.py`-তে:

```
import sqlite3


def get_db():
    db = sqlite3.connect("campus.db")
    return db
```
--- hint
sqlite3 comes with Python. Nothing to install. || sqlite3 Python-এর সাথেই থাকে, install লাগে না।
--- try
row = get_db().execute("SELECT 'Rafi' AS name, 100 AS coins").fetchone()
row
row[0]
--- write db.py
import sqlite3


def get_db():
    db = sqlite3.connect("campus.db")
    return db
--- check `get_db()` opens a database || `get_db()` database খোলে
assert mod("db").get_db().execute("SELECT 2").fetchone()[0] == 2

=== a4-14 || Rows with names || নামওয়ালা row
file: db.py
viz: rowdict
--- teach
A row comes as `('Rafi', 100)`. Was the name 0 or 1? You will forget. `row_factory = sqlite3.Row` lets you ask by column name.
--- teach.bn
Row আসে `('Rafi', 100)` হয়ে। নাম কি 0 নম্বরে, নাকি 1? ভুলে যাবেই। `row_factory = sqlite3.Row` দিলে column-এর নাম ধরে চাওয়া যায়।
--- do
Between the two lines of `get_db`: `db.row_factory = sqlite3.Row`
--- do.bn
`get_db`-এর দুই line-এর মাঝে: `db.row_factory = sqlite3.Row`
--- hint
Row without brackets: you hand over the class itself. || Row-এর পরে bracket নেই: class-টাকেই দিচ্ছ।
--- try
row = get_db().execute("SELECT 'Rafi' AS name, 100 AS coins").fetchone()
row["name"]
row["coins"]
--- edit db.py
<<<<
    return db
====
    db.row_factory = sqlite3.Row
    return db
>>>>
--- check Rows answer by name || Row নাম ধরে উত্তর দেয়
assert mod("db").get_db().execute("SELECT 5 AS n").fetchone()["n"] == 5

=== a4-15 || Describe the table || Table-এর বর্ণনা
file: db.py
--- teach
A **table** has columns, and each person is one row. `INTEGER PRIMARY KEY` is a number SQLite gives out itself: 1, 2, 3. Triple quotes let a string run over several lines.
--- teach.bn
**Table**-এ থাকে column, আর একেকজন মানুষ একেকটা row। `INTEGER PRIMARY KEY` মানে একটা নম্বর, SQLite নিজেই দেয়: ১, ২, ৩। triple quote দিলে string কয়েক line ধরে লেখা যায়।
--- do
Below the import:

```
SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT
);
"""
```
--- do.bn
import-এর নিচে:

```
SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT
);
"""
```
--- hint
IF NOT EXISTS: if the table is there, do nothing. || IF NOT EXISTS: table থাকলে কিছু কোরো না।
--- edit db.py
<<<<
import sqlite3
====
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT
);
"""
>>>>
--- check The SQL creates `users` || এই SQL `users` বানায়
d = mod("db"); c = d.get_db(); c.executescript(d.SCHEMA)
assert {"id", "name"} <= {r["name"] for r in c.execute("PRAGMA table_info(users)")}

=== a4-16 || Build it when the app starts || app চালু হলেই বানাও
file: db.py
--- teach
The text alone does nothing. Someone has to run it. `executescript` runs SQL commands, and `with get_db() as db:` saves the changes at the end, or undoes them if something breaks inside.
--- teach.bn
শুধু লেখা থাকলে কিছু হয় না, কাউকে চালাতে হবে। `executescript` SQL চালায়। আর `with get_db() as db:` শেষে বদলগুলো save করে, ভেতরে কিছু ভাঙলে সব ফেরত নেয়।
--- do
1. `db.py`, at the end:

```
def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
```

2. `app.py`: `from db import init_db` above the models import, and `init_db()` below the secret key

Then open the **Database** tab.
--- do.bn
১. `db.py`-র শেষে:

```
def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
```

২. `app.py`: models import-এর উপরে `from db import init_db`, আর secret key-র নিচে `init_db()`

তারপর **Database** tab খোলো।
--- hint
In app.py you call it, so brackets: init_db(). || app.py-তে call করছ, তাই bracket সহ: init_db()।
--- add db.py
def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
--- edit app.py
<<<<
from models import make_user
====
from db import init_db
from models import make_user
>>>>
<<<<
app.secret_key = "change-me-later"
====
app.secret_key = "change-me-later"
init_db()
>>>>
--- check The table exists as soon as the app runs || app চললেই table থাকে
assert "name" in [r["name"] for r in rows("PRAGMA table_info(users)")]

=== a4-17 || Rules nobody can skip || যে নিয়ম কেউ এড়াতে পারে না
file: db.py
--- teach
Written into the table, a rule holds even when your Python has a bug. `UNIQUE`: no two people with the same name. `NOT NULL`: never empty.

The lab makes a fresh database when you change `db.py`. On your own computer, delete `campus.db` after changing the schema, because `IF NOT EXISTS` won't touch an old table.
--- teach.bn
Table-এ লেখা নিয়ম তোমার Python-এ bug থাকলেও টিকে থাকে। `UNIQUE`: এক নামে দুইজন না। `NOT NULL`: ফাঁকা না।

`db.py` বদলালে lab নতুন database বানায়। নিজের computer-এ schema বদলালে `campus.db` মুছে দিতে হবে, কারণ `IF NOT EXISTS` পুরোনো table ছোঁয় না।
--- do
Make the name line `name TEXT UNIQUE NOT NULL`
--- do.bn
name-এর line-টা করো `name TEXT UNIQUE NOT NULL`
--- hint
No commas between the rules of one column. || এক column-এর নিয়মগুলোর মাঝে comma নেই।
--- edit db.py
<<<<
    name TEXT
====
    name TEXT UNIQUE NOT NULL
>>>>
--- check Doubles and blanks are refused || একই নাম আর ফাঁকা নাম আটকায়
c = mod("db").get_db(); c.execute("INSERT INTO users (name) VALUES ('a')")
assert raises("IntegrityError", c.execute, "INSERT INTO users (name) VALUES ('a')") and raises("IntegrityError", c.execute, "INSERT INTO users (name) VALUES (NULL)")

=== a4-18 || Three more columns || আরও তিনটা column
file: db.py
--- teach
`DEFAULT` fills a column when you don't mention it. Every new account starts as `'pending'`, waiting for the admin. SQL text uses single quotes.
--- teach.bn
কোনো column-এর কথা না বললে `DEFAULT` সেটা ভরে দেয়। নতুন account শুরু হবে `'pending'` হয়ে, admin-এর অপেক্ষায়। SQL-এ লেখা দিতে হয় single quote-এ।
--- do
Below `name`:

```
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
```
--- do.bn
`name`-এর নিচে:

```
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
```
--- hint
name needs a comma now. The last column has none. || name-এর পরে এখন comma লাগবে। শেষ column-এ comma নেই।
--- edit db.py
<<<<
    name TEXT UNIQUE NOT NULL
====
    name TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
>>>>
--- check New people start as pending || নতুন মানুষ শুরুতে pending
run_sql("INSERT INTO users (name, password, role) VALUES ('a', 'b', 'student')")
assert one("SELECT status FROM users WHERE name = 'a'") == "pending"

## The signup page || Signup page

=== a4-19 || Start from what you have || যা আছে তা দিয়েই শুরু
file: templates/signup.html
open: /signup
--- teach
A signup page is almost your login page, so I copied it to `signup.html`. You change only what is different.
--- teach.bn
Signup page প্রায় login page-এর মতোই, তাই আমি ওটা `signup.html`-এ copy করে দিয়েছি। তুমি শুধু যা আলাদা তা বদলাবে।
--- do
1. In `signup.html`: heading and button say `Sign up`
2. Remove the admin option. Nobody signs up as admin
--- do.bn
১. `signup.html`-এ: heading আর button-এ `Sign up`
২. admin option-টা মোছো। Admin হয়ে কেউ signup করে না
--- hint
Two texts change, one line goes. || দুইটা লেখা বদলাবে, একটা line যাবে।
--- give templates/signup.html
{% extends "base.html" %}

{% block content %}
<h1>Log in</h1>
{% if error %}
<p class="error">{{ error }}</p>
{% endif %}
<form method="post">
  <label>Name <input name="name"></label>
  <label>I am a
    <select name="role">
      <option>student</option>
      <option>vendor</option>
      <option>admin</option>
    </select>
  </label>
  <button>Log in</button>
</form>
{% endblock %}
--- edit templates/signup.html
<<<<
<h1>Log in</h1>
====
<h1>Sign up</h1>
>>>>
<<<<
      <option>vendor</option>
      <option>admin</option>
====
      <option>vendor</option>
>>>>
<<<<
<button>Log in</button>
====
<button>Sign up</button>
>>>>
--- check It is a signup page without admin || এটা signup page, admin ছাড়া
t = code("templates/signup.html")
assert "Log in" not in t and t.count("Sign up") == 2 and "admin" not in t

=== a4-20 || A password box || Password-এর ঘর
file: templates/signup.html
open: /signup
--- teach
`type="password"` shows dots instead of letters. It only hides them on the screen, nothing more.
--- teach.bn
`type="password"` অক্ষরের জায়গায় ফোঁটা দেখায়। এটা শুধু পর্দায় লুকায়, আর কিছু না।
--- do
Below the name label: `<label>Password <input name="password" type="password"></label>`
--- do.bn
name label-এর নিচে: `<label>Password <input name="password" type="password"></label>`
--- hint
It needs a name too, or it is never sent. || এরও name লাগবে, নাহলে যাবেই না।
--- edit templates/signup.html
<<<<
  <label>Name <input name="name"></label>
====
  <label>Name <input name="name"></label>
  <label>Password <input name="password" type="password"></label>
>>>>
--- check There is a hidden-text password box || Password-এর ঘর আছে
assert re.search(r"<input[^>]*name=[\"']password[\"'][^>]*type=[\"']password", code("templates/signup.html"))

=== a4-21 || Its route || এর route
file: app.py
open: /signup
--- teach
The same start as login. You know every line.
--- teach.bn
শুরুটা login-এর মতোই। প্রতিটা line তোমার চেনা।
--- do
`signup()` for `/signup` with GET and POST: set `error = None`, render `signup.html` with `error=error`.
--- do.bn
`/signup` এর জন্য `signup()`, GET আর POST সহ: `error = None` দাও, তারপর `error=error` সহ `signup.html` render করো।
--- hint
Four lines including the label. || label সহ চার line।
--- add app.py
@app.route("/signup", methods=["GET", "POST"])
def signup():
    error = None
    return render_template("signup.html", error=error)
--- check `/signup` opens || `/signup` খোলে
page = Browser().get("/signup")
assert page.status == 200 and "sign up" in page and Browser().post("/signup").status == 200

=== a4-22 || Read three values || তিনটা value পড়ো
file: app.py
open: /signup
--- teach
When something was posted, read it, then send them to login. Nothing is saved yet.
--- teach.bn
POST এলে value-গুলো পড়ো, তারপর login-এ পাঠিয়ে দাও। এখনো কিছু save হচ্ছে না।
--- do
Below `error = None`:

```
    if request.method == "POST":
        name = request.form["name"].strip()
        password = request.form["password"]
        role = request.form["role"]
        return redirect(url_for("login"))
```
--- do.bn
`error = None`-এর নিচে:

```
    if request.method == "POST":
        name = request.form["name"].strip()
        password = request.form["password"]
        role = request.form["role"]
        return redirect(url_for("login"))
```
--- hint
No strip on the password: a space could belong to it. || password-এ strip না: space-ও password-এর অংশ হতে পারে।
--- edit app.py
<<<<
    error = None
    return render_template("signup.html", error=error)
====
    error = None
    if request.method == "POST":
        name = request.form["name"].strip()
        password = request.form["password"]
        role = request.form["role"]
        return redirect(url_for("login"))
    return render_template("signup.html", error=error)
>>>>
--- check Signing up leads to login || Signup করলে login-এ যায়
page = Browser().post("/signup", name="Sadia", password="abcd", role="student")
assert page.status == 302 and page.location == "/login"

## Save a person || মানুষ জমা রাখো

=== a4-23 || Your first INSERT || প্রথম INSERT
file: app.py
open: /signup
viz: inject
--- teach
Never glue typed text into SQL. Play the attacker in the diagram and you will see why. A `?` keeps a place free, and the values travel separately in a tuple. SQLite then knows they are data, never commands.
--- teach.bn
মানুষের লেখা কখনো SQL-এর সাথে আঠা দিয়ে জুড়বে না। diagram-এ আক্রমণকারী হয়ে দেখো, কারণটা বুঝবে। `?` শুধু জায়গা রাখে, আর value-গুলো যায় আলাদা, একটা tuple-এ। তখন SQLite জানে এগুলো data, আদেশ না।
--- do
1. Import `get_db` from `db` too
2. Above the redirect:

```
        with get_db() as db:
            db.execute(
                "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                (name, password, role),
            )
```

Sign up, then look at the **Database** tab.
--- do.bn
১. `db` থেকে `get_db`-ও import করো
২. redirect-এর উপরে:

```
        with get_db() as db:
            db.execute(
                "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                (name, password, role),
            )
```

Signup করো, তারপর **Database** tab দেখো।
--- hint
Three columns, three question marks, three values. || তিনটা column, তিনটা question mark, তিনটা value।
--- edit app.py
<<<<
from db import init_db
====
from db import get_db, init_db
>>>>
<<<<
        return redirect(url_for("login"))
    return render_template("signup.html", error=error)
====
        with get_db() as db:
            db.execute(
                "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                (name, password, role),
            )
        return redirect(url_for("login"))
    return render_template("signup.html", error=error)
>>>>
--- check Signing up adds one row || Signup করলে একটা row হয়
Browser().post("/signup", name="Sadia", password="abcd", role="student")
r = rows("SELECT * FROM users WHERE name = 'Sadia'")
assert len(r) == 1 and r[0]["role"] == "student" and r[0]["status"] == "pending"
--- check Odd names are safe || প্যাঁচানো নামও নিরাপদ
Browser().post("/signup", name="O'Neil", password="abcd", role="vendor")
assert one("SELECT COUNT(*) FROM users WHERE name = ?", "O'Neil") == 1

=== a4-24 || Scramble the password || Password ভর্তা করো
file: app.py
open: /signup
viz: hash
--- teach
The Database tab shows the password in plain sight. If that file leaks, everyone's password is out. So store a **hash**: easy to make from a password, impossible to turn back. Mashed potato never becomes a potato again.

Werkzeug came with Flask.
--- teach.bn
Database tab-এ password খোলা দেখা যাচ্ছে! file-টা কারও হাতে গেলে সবার password শেষ। তাই রাখো **hash**: password থেকে বানানো সহজ, কিন্তু ফেরত আনা যায় না। আলু ভর্তা থেকে কি আর আলু হয়?

Werkzeug Flask-এর সাথেই এসেছে।
--- do
1. Below the flask import: `from werkzeug.security import generate_password_hash`
2. In the tuple, `generate_password_hash(password)` instead of `password`
--- do.bn
১. flask import-এর নিচে: `from werkzeug.security import generate_password_hash`
২. Tuple-এ `password`-এর জায়গায় `generate_password_hash(password)`
--- hint
(name, generate_password_hash(password), role) || (name, generate_password_hash(password), role)
--- edit app.py
<<<<
from flask import Flask, redirect, render_template, request, session, url_for
====
from flask import Flask, redirect, render_template, request, session, url_for
from werkzeug.security import generate_password_hash
>>>>
<<<<
                (name, password, role),
====
                (name, generate_password_hash(password), role),
>>>>
--- check The real password is not in the table || Table-এ আসল password নেই
from werkzeug.security import check_password_hash
Browser().post("/signup", name="Sadia", password="mango99", role="student")
h = one("SELECT password FROM users WHERE name = 'Sadia'")
assert "mango99" not in h and check_password_hash(h, "mango99")

=== a4-25 || Refuse weak input || দুর্বল তথ্য ফিরিয়ে দাও
file: app.py
open: /signup
--- teach
You know this shape from login: set the message in one branch, do the work in the other. `len()` counts characters, and `or` means one of the two is enough.
--- teach.bn
এই গঠন login থেকেই চেনা: এক ভাগে message, আরেক ভাগে কাজ। `len()` অক্ষর গোনে, আর `or` মানে দুইটার একটা হলেই হলো।
--- do
Below `role`:

```
        if name == "" or len(password) < 4:
            error = "Name and a password of 4+ letters, please."
        else:
```

Move the `with` block and the redirect into the `else`.
--- do.bn
`role`-এর নিচে:

```
        if name == "" or len(password) < 4:
            error = "Name and a password of 4+ letters, please."
        else:
```

`with` block আর redirect-টা `else`-এর ভেতরে নাও।
--- hint
Select those lines and press Tab to move them together. || line-গুলো select করে Tab চাপলে একসাথে সরে।
--- edit app.py
<<<<
        with get_db() as db:
            db.execute(
                "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                (name, generate_password_hash(password), role),
            )
        return redirect(url_for("login"))
====
        if name == "" or len(password) < 4:
            error = "Name and a password of 4+ letters, please."
        else:
            with get_db() as db:
                db.execute(
                    "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                    (name, generate_password_hash(password), role),
                )
            return redirect(url_for("login"))
>>>>
--- check Empty names and short passwords are refused || ফাঁকা নাম আর ছোট password নেয় না
assert "please" in Browser().post("/signup", name=" ", password="abcd", role="student")
Browser().post("/signup", name="Tiny", password="ab", role="student")
assert one("SELECT COUNT(*) FROM users WHERE name IN ('', 'Tiny')") == 0
--- check Good ones still pass || ঠিকঠাক হলে নেয়
assert Browser().post("/signup", name="Sadia", password="abcd", role="student").status == 302

=== > a4-26 || Take a name twice || একই নাম দুইবার
file: app.py
open: /signup
crash: yes
--- teach
The table says `UNIQUE`. `rafi` already exists in the lab.
--- teach.bn
Table বলে `UNIQUE`। Lab-এ `rafi` আগে থেকেই আছে।
--- do
Sign up as `rafi` with any password of 4 or more letters. Read the error.
--- do.bn
`rafi` নামে signup করো, ৪ বা বেশি অক্ষরের যেকোনো password দিয়ে। Error-টা পড়ো।
--- hint
Small letters: rafi. || lowercase letter-এ: rafi।
--- seen Signup crashed || Signup crash করেছে
POST /signup crash name:=rafi password=abcd role=student

=== a4-27 || Try, and catch || চেষ্টা করো, ধরো
file: app.py
open: /signup
--- teach
`IntegrityError`: the table protected you, but the visitor sees an ugly crash. `try` means "attempt this", and `except X` means "if X happens, do this instead".

Always name the error. A bare `except:` would also hide your own bugs.
--- teach.bn
`IntegrityError`: table তোমাকে বাঁচিয়েছে, কিন্তু মানুষটা দেখল বিশ্রী crash। `try` মানে "এটা চেষ্টা করো", আর `except X` মানে "X হলে বরং এটা করো"।

Error-টার নাম সবসময় লেখো। খালি `except:` তোমার নিজের bug-ও লুকিয়ে ফেলবে।
--- do
1. First line of the file: `import sqlite3`, then a blank line
2. In the `else`, wrap the `with` block and the redirect:

```
            try:
                (your with block and the redirect)
            except sqlite3.IntegrityError:
                error = "That name is taken."
```
--- do.bn
১. file-এর প্রথম line: `import sqlite3`, তারপর একটা blank line
২. `else`-এর ভেতরে `with` block আর redirect-কে মুড়ে দাও:

```
            try:
                (তোমার with block আর redirect)
            except sqlite3.IntegrityError:
                error = "That name is taken."
```
--- hint
try and except line up. What is between moves right again. || try আর except এক সারিতে। মাঝের অংশ আবার ডানে সরবে।
--- edit app.py
<<<<
from flask import Flask, redirect
====
import sqlite3

from flask import Flask, redirect
>>>>
<<<<
            with get_db() as db:
                db.execute(
                    "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                    (name, generate_password_hash(password), role),
                )
            return redirect(url_for("login"))
====
            try:
                with get_db() as db:
                    db.execute(
                        "INSERT INTO users (name, password, role) VALUES (?, ?, ?)",
                        (name, generate_password_hash(password), role),
                    )
                return redirect(url_for("login"))
            except sqlite3.IntegrityError:
                error = "That name is taken."
>>>>
--- check A taken name gets a friendly message || নেওয়া নামে সুন্দর message আসে
make("rafi")
assert "that name is taken" in Browser().post("/signup", name="rafi", password="wxyz", role="student")

=== a4-28 || The form is not a wall || Form কোনো দেয়াল না
file: app.py
open: /signup
--- teach
You removed the admin option. Safe now? No! Anyone can press F12 and put it back. The browser belongs to the visitor.

**Every rule must be checked on the server.** `abort(400)` stops right there with "bad request".
--- teach.bn
Admin option তো মুছেছ। এখন নিরাপদ? না! যে কেউ F12 চেপে ওটা ফিরিয়ে আনতে পারে। browser তো তার নিজের।

**প্রতিটা নিয়ম server-এ যাচাই করতেই হবে।** `abort(400)` ওখানেই থামিয়ে দেয়: "ভুল request"।
--- do
1. Import `abort` from flask
2. Below `role = ...` in `signup()`:

```
        if role not in ("student", "vendor"):
            abort(400)
```
--- do.bn
১. flask থেকে `abort` import করো
২. `signup()`-এ `role = ...`-এর নিচে:

```
        if role not in ("student", "vendor"):
            abort(400)
```
--- hint
abort needs no return. It leaves the function by itself. || abort-এ return লাগে না, নিজেই function থেকে বেরিয়ে যায়।
--- edit app.py
<<<<
from flask import Flask, redirect
====
from flask import Flask, abort, redirect
>>>>
<<<<
        role = request.form["role"]
        if name == "" or len(password) < 4:
====
        role = request.form["role"]
        if role not in ("student", "vendor"):
            abort(400)
        if name == "" or len(password) < 4:
>>>>
--- check A sneaky admin is refused || চালাকি করে admin হওয়া যায় না
assert Browser().post("/signup", name="Hacker", password="abcd", role="admin").status == 400
assert one("SELECT COUNT(*) FROM users WHERE name = 'Hacker'") == 0 and Browser().post("/signup", name="V", password="abcd", role="vendor").status == 302

## Log in for real || এবার আসল login

=== a4-29 || Ask for the password || Password চাও
file: templates/login.html
open: /login
--- teach
The same line you wrote for signup. The role choice stays for a moment, or the page would break.
--- teach.bn
Signup-এ যে line লিখেছিলে, সেটাই। Role-এর ঘরটা আর একটু থাকুক, নাহলে page ভেঙে যাবে।
--- do
Add the password label to `login.html`, below the name.
--- do.bn
`login.html`-এ name-এর নিচে password-এর label যোগ করো।
--- hint
Copying one line is fine here. || এখানে এক line copy করলে দোষ নেই।
--- edit templates/login.html
<<<<
  <label>Name <input name="name"></label>
====
  <label>Name <input name="name"></label>
  <label>Password <input name="password" type="password"></label>
>>>>
--- check The login form has a password box || Login form-এ password-এর ঘর আছে
assert re.search(r"name=[\"']password", Browser().get("/login").raw)

=== a4-30 || Find the person || মানুষটাকে খোঁজো
file: app.py
open: /login
viz: sqlwhere
--- teach
`SELECT * FROM users` gives everybody. `WHERE name = ?` keeps only the matching rows. `fetchone()` hands you one row, or `None` if nobody matched.

`(name,)` has a strange comma. Without it, Python sees plain brackets and not a tuple.
--- teach.bn
`SELECT * FROM users` দেয় সবাইকে। `WHERE name = ?` শুধু মিলে যাওয়া row রাখে। `fetchone()` দেয় একটা row, আর কেউ না মিললে `None`।

`(name,)`-এর comma-টা অদ্ভুত লাগে। ওটা না দিলে Python ভাবে এমনি একটা bracket, tuple না।
--- do
In `login()`, below `role`:

```
        password = request.form["password"]
        row = get_db().execute("SELECT * FROM users WHERE name = ?", (name,)).fetchone()
```
--- do.bn
`login()`-এ, `role`-এর নিচে:

```
        password = request.form["password"]
        row = get_db().execute("SELECT * FROM users WHERE name = ?", (name,)).fetchone()
```
--- hint
Nothing visible changes yet. Look at What happened: there is SQL now. || চোখে কিছু বদলাবে না। "What happened" দেখো: এখন SQL আছে।
--- edit app.py
<<<<
        role = request.form["role"]
        if name == "":
====
        role = request.form["role"]
        password = request.form["password"]
        row = get_db().execute("SELECT * FROM users WHERE name = ?", (name,)).fetchone()
        if name == "":
>>>>
--- check Login looks the name up || Login নামটা খোঁজে
c = code("app.py")
assert re.search(r"SELECT \* FROM users WHERE name = \?", c) and "fetchone()" in c
assert Browser().post("/login", name="rafi", password="1234", role="student").status == 302

=== a4-31 || Nobody by that name || ওই নামে কেউ নেই
file: app.py
open: /login
--- teach
The question "is the name empty?" is no longer enough. The real one is "did we find somebody?".
--- teach.bn
"নামটা কি ফাঁকা?" এই প্রশ্নে আর চলছে না। আসল প্রশ্ন হলো "কাউকে কি পেলাম?"
--- do
Change the condition to `if row is None:` and the message to `"Wrong name or password."`
--- do.bn
শর্তটা করো `if row is None:`, আর message-টা `"Wrong name or password."`
--- hint
Two lines change. || দুইটা line বদলাবে।
--- edit app.py
<<<<
        if name == "":
            error = "Please type your name."
====
        if row is None:
            error = "Wrong name or password."
>>>>
--- check Unknown names are refused || অচেনা নাম আটকায়
make("rafi")
assert "wrong name or password" in Browser().post("/login", name="ghost", password="1234", role="student")
assert Browser().post("/login", name="rafi", password="1234", role="student").status == 302

=== a4-32 || Compare the password || Password মেলাও
file: app.py
open: /login
--- teach
You can't un-mash the hash. `check_password_hash` mashes the typed password the same way and compares.

The order matters. With `or`, Python stops at the first true part. So when `row` is `None`, `row["password"]` is never touched. The other way round would crash.
--- teach.bn
Hash থেকে তো আর password ফেরত আসে না। `check_password_hash` type করা password-টাকেও একইভাবে ভর্তা করে, তারপর মেলায়।

ক্রমটা জরুরি। `or`-এ প্রথম অংশ সত্যি হলে Python আর পরেরটা দেখে না। তাই `row` যদি `None` হয়, `row["password"]` ছোঁয়াই হয় না। উল্টো লিখলে crash করত।
--- do
1. Import `check_password_hash` too
2. `if row is None or not check_password_hash(row["password"], password):`
--- do.bn
১. `check_password_hash`-ও import করো
২. `if row is None or not check_password_hash(row["password"], password):`
--- hint
First the stored hash, then the typed password. || আগে জমা রাখা hash, পরে type করা password।
--- ask Why one message for both mistakes? || দুই ভুলের জন্য একই message কেন?
* Otherwise strangers learn which names exist || নাহলে অচেনা কেউ জেনে যাবে কোন নামে account আছে
- To save a line || একটা line বাঁচাতে
> "Wrong password" would tell an attacker that the name is right. || "Password ভুল" বললে আক্রমণকারী বুঝে যায়, নামটা ঠিক ছিল।
--- edit app.py
<<<<
import generate_password_hash
====
import check_password_hash, generate_password_hash
>>>>
<<<<
        if row is None:
            error
====
        if row is None or not check_password_hash(row["password"], password):
            error
>>>>
--- check Only the right password gets in || শুধু ঠিক password-এ ঢোকা যায়
make("rafi")
assert Browser().post("/login", name="rafi", password="1234", role="student").status == 302
assert "wrong name or password" in Browser().post("/login", name="rafi", password="nope", role="student")

=== a4-33 || The table knows the role || Role জানে table
file: app.py
open: /login
--- teach
A student can still pick "admin" on the login page! What somebody is, the database decides, not the form.
--- teach.bn
একজন student এখনো login page-এ "admin" বেছে নিতে পারে! কে কী, সেটা ঠিক করবে database, form না।
--- do
1. In the `else`: `session["name"] = row["name"]` and `session["role"] = row["role"]`
2. Delete the line `role = request.form["role"]` in `login()`
3. In `login.html`, delete the whole role label
--- do.bn
১. `else`-এ: `session["name"] = row["name"]` আর `session["role"] = row["role"]`
২. `login()`-এর `role = request.form["role"]` line-টা মোছো
৩. `login.html` থেকে পুরো role label-টা মোছো
--- hint
Leave the role line in signup() alone. || signup()-এর role line-এ হাত দেবে না।
--- edit app.py
<<<<
        role = request.form["role"]
        password = request.form["password"]
        row
====
        password = request.form["password"]
        row
>>>>
<<<<
            session["name"] = name
            session["role"] = role
====
            session["name"] = row["name"]
            session["role"] = row["role"]
>>>>
--- edit templates/login.html
<<<<
  <label>I am a
    <select name="role">
      <option>student</option>
      <option>vendor</option>
      <option>admin</option>
    </select>
  </label>
  <button>
====
  <button>
>>>>
--- check The role comes from the table || Role আসে table থেকে
make("rafi")
assert "you are student" in Browser().go("/login", name="rafi", password="1234", role="admin")
assert "<select" not in Browser().get("/login").raw

=== a4-34 || The way to signup || Signup-এর পথ
file: templates/login.html
open: /login
--- teach
New people need to find the signup page.
--- teach.bn
নতুন মানুষ signup page-টা খুঁজে পাবে কীভাবে?
--- do
Below `</form>`: `<p>New here? <a href="{{ url_for('signup') }}">Sign up</a></p>`
--- do.bn
`</form>`-এর নিচে: `<p>New here? <a href="{{ url_for('signup') }}">Sign up</a></p>`
--- hint
signup is the name of your function. || signup হলো তোমার function-এর নাম।
--- edit templates/login.html
<<<<
</form>
====
</form>
<p>New here? <a href="{{ url_for('signup') }}">Sign up</a></p>
>>>>
--- check The link leads to `/signup` || Link `/signup`-এ যায়
assert 'href="/signup"' in Browser().get("/login").raw

## Remember only the number || শুধু নম্বরটা মনে রাখো

=== a4-35 || Write down the id || id লিখে রাখো
file: app.py
open: /
--- teach
The session holds a **copy** of name and role. Copies grow old: if the admin changes something, your note still says the old thing. With only the **id**, you can always look up the fresh facts. Like a roll number.
--- teach.bn
Session-এ আছে নাম আর role-এর **কপি**। কপি পুরোনো হয়: admin কিছু বদলালেও তোমার cookie-তে আগের কথাই থাকে। শুধু **id** থাকলে প্রতিবার তাজা খবর পাওয়া যায়। Roll number-এর মতো।
--- do
In the `else` of `login()`, first line: `session["user_id"] = row["id"]`
--- do.bn
`login()`-এর `else`-এর প্রথম line: `session["user_id"] = row["id"]`
--- hint
Keep the other two for now. || বাকি দুইটা আপাতত থাকুক।
--- edit app.py
<<<<
            session["name"] = row["name"]
====
            session["user_id"] = row["id"]
            session["name"] = row["name"]
>>>>
--- check The session holds the id || Session-এ id আছে
uid = make("rafi"); b = enter("rafi")
with b.client.session_transaction() as s:
    assert s.get("user_id") == uid

=== a4-36 || Look them up || খুঁজে আনো
file: app.py
open: /
--- teach
Now `current_user` reads the row by its id. Nobody found means nobody is logged in.
--- teach.bn
এবার `current_user` id দিয়ে row পড়বে। কাউকে না পেলে মানে কেউ login করে নেই।
--- do
Rewrite the inside of `current_user()`:

```
    row = get_db().execute("SELECT * FROM users WHERE id = ?", (session["user_id"],)).fetchone()
    if row is None:
        return None
    return make_user(row["role"], row["name"])
```
--- do.bn
`current_user()`-এর ভেতরটা নতুন করে লেখো:

```
    row = get_db().execute("SELECT * FROM users WHERE id = ?", (session["user_id"],)).fetchone()
    if row is None:
        return None
    return make_user(row["role"], row["name"])
```
--- hint
The comma after session["user_id"] makes the tuple. || session["user_id"]-এর পরের comma-টাই tuple বানায়।
--- edit app.py
<<<<
    if "name" not in session:
        return None
    return make_user(session["role"], session["name"])
====
    row = get_db().execute("SELECT * FROM users WHERE id = ?", (session["user_id"],)).fetchone()
    if row is None:
        return None
    return make_user(row["role"], row["name"])
>>>>
--- check A change in the table shows at once || Table-এ বদলালে সাথে সাথে দেখা যায়
make("rafi"); b = enter("rafi")
run_sql("UPDATE users SET role = 'vendor' WHERE name = 'rafi'")
assert "you are vendor" in b.get("/")

=== > a4-37 || Come as a stranger || অচেনা হয়ে এসো
file: app.py
open: /
crash: yes
--- teach
You are logged in, so everything looks fine. But somebody who isn't?
--- teach.bn
তুমি login করা, তাই সব ঠিক লাগছে। কিন্তু যে login করেনি?
--- do
Press **Log out**, then open `/`.
--- do.bn
**Log out** চাপো, তারপর `/` খোলো।
--- hint
No code. The Log out button is in the bar of your page. || Code নেই। Log out button তোমার page-এর bar-এ।
--- seen `/` crashed for a stranger || অচেনার জন্য `/` crash করেছে
GET / crash

=== > a4-38 || Ask gently with `.get()` || `.get()` দিয়ে আস্তে চাও
file: app.py
open: /
--- teach
`KeyError: 'user_id'`. Square brackets **demand** a key and crash when it is missing. `.get("user_id")` **asks**, and gives `None` when it isn't there. No row has the id `None`, so `row` becomes `None` and the rest just works.
--- teach.bn
`KeyError: 'user_id'`। square bracket [ ] key-টা **দাবি** করে, না থাকলে crash। `.get("user_id")` শুধু **জিজ্ঞেস** করে, না থাকলে দেয় `None`। `None` id-র কোনো row নেই, তাই `row` হয় `None`, বাকিটা নিজেই চলে।
--- do
In `current_user()`, change `session["user_id"]` to `session.get("user_id")`
--- do.bn
`current_user()`-এ `session["user_id"]` বদলে করো `session.get("user_id")`
--- hint
Round brackets, and keep the comma after it. || round bracket ( ), আর পরের comma-টা রাখবে।
--- edit app.py
<<<<
(session["user_id"],)
====
(session.get("user_id"),)
>>>>
--- check Strangers go to login again || অচেনারা আবার login-এ যায়
page = Browser().get("/")
assert page.status == 302 and page.location == "/login"

=== a4-39 || Build people from rows || Row থেকে মানুষ
file: models.py
open: /
--- teach
Soon a person will have coins and a shop too, all in the same row. Instead of handing over each value, hand over the whole row. You change `__init__` only in the parent, and all three children follow.
--- teach.bn
সামনে মানুষের coin হবে, দোকান হবে, সব একই row-তে। একটা একটা value না দিয়ে পুরো row-টাই দাও। `__init__` বদলাবে শুধু parent-এ, তিন child নিজেই ঠিক হয়ে যাবে।
--- do
1. `User.__init__(self, row)`: `self.id = row["id"]` and `self.name = row["name"]`
2. `make_user(row)`: `return ROLES[row["role"]](row)`
3. In `app.py`: `return make_user(row)`
--- do.bn
১. `User.__init__(self, row)`: `self.id = row["id"]` আর `self.name = row["name"]`
২. `make_user(row)`: `return ROLES[row["role"]](row)`
৩. `app.py`-তে: `return make_user(row)`
--- hint
ROLES[row["role"]] finds the class, (row) makes the object. || ROLES[row["role"]] class খোঁজে, (row) object বানায়।
--- edit models.py
<<<<
    def __init__(self, name):
        self.name = name
====
    def __init__(self, row):
        self.id = row["id"]
        self.name = row["name"]
>>>>
<<<<
def make_user(role, name):
    return ROLES[role](name)
====
def make_user(row):
    return ROLES[row["role"]](row)
>>>>
--- edit app.py
<<<<
    return make_user(row["role"], row["name"])
====
    return make_user(row)
>>>>
--- check People have an id and a name || মানুষের id আর নাম আছে
u = mod("models").make_user({"id": 7, "name": "Karim", "role": "vendor"})
assert (u.id, u.name, u.role) == (7, "Karim", "vendor")
--- check The site still knows you || site এখনো তোমাকে চেনে
make("rafi")
assert "hello rafi, you are student" in enter("rafi").get("/")

=== a4-40 || Throw away the copies || কপিগুলো ফেলে দাও
file: app.py
open: /
--- teach
Nobody reads `session["name"]` and `session["role"]` any more. Code that nobody uses only confuses the next reader, who is usually you.
--- teach.bn
`session["name"]` আর `session["role"]` এখন আর কেউ পড়ে না। অকেজো code শুধু পরের পাঠককে ধাঁধায় ফেলে, আর সেই পাঠক সাধারণত তুমি নিজেই।
--- do
Delete those two lines in `login()`.
--- do.bn
`login()` থেকে ওই দুই line মোছো।
--- hint
Only user_id stays. || শুধু user_id থাকবে।
--- edit app.py
<<<<
            session["user_id"] = row["id"]
            session["name"] = row["name"]
            session["role"] = row["role"]
====
            session["user_id"] = row["id"]
>>>>
--- check Only the id is stored || শুধু id জমা থাকে
make("rafi"); b = enter("rafi")
with b.client.session_transaction() as s:
    assert set(s) == {"user_id"}
assert "hello rafi" in b.get("/")

## The admin decides || সিদ্ধান্ত admin-এর

=== a4-41 || Pending means wait || Pending মানে অপেক্ষা
file: app.py
open: /login
--- teach
`elif` is "otherwise, if". It sits between the refusal and the success. The password is checked first, or you would tell strangers about other people's accounts.
--- teach.bn
`elif` মানে "নাহলে, যদি"। এটা বসে ফিরিয়ে দেওয়া আর ঢুকতে দেওয়ার মাঝখানে। আগে password মেলাও, নাহলে অচেনা লোক অন্যের account-এর খবর পেয়ে যাবে।
--- do
Before the `else` in `login()`:

```
        elif row["status"] != "approved":
            error = "Your account is waiting for the admin."
```

Try `tania`, password `1234`.
--- do.bn
`login()`-এর `else`-এর আগে:

```
        elif row["status"] != "approved":
            error = "Your account is waiting for the admin."
```

`tania`, password `1234` দিয়ে দেখো।
--- hint
!= means "is not equal". || != মানে "সমান না"।
--- edit app.py
<<<<
            error = "Wrong name or password."
        else:
====
            error = "Wrong name or password."
        elif row["status"] != "approved":
            error = "Your account is waiting for the admin."
        else:
>>>>
--- check Pending people wait, approved people enter || Pending অপেক্ষা করে, approved ঢোকে
make("tania", status="pending"); make("rafi")
assert "waiting for the admin" in Browser().post("/login", name="tania", password="1234")
assert "waiting" not in Browser().post("/login", name="tania", password="bad") and "hello rafi" in enter("rafi").get("/")

=== a4-42 || The first admin || প্রথম admin
file: db.py
open: /login
--- teach
The admin approves everyone, but who approves the first admin? Nobody. `init_db` creates that one account.

`db.py` needs its own import. What `app.py` imported is not visible here.
--- teach.bn
Admin সবাইকে অনুমতি দেয়, কিন্তু প্রথম admin-কে দেবে কে? কেউ না। ওই একটা account বানাবে `init_db` নিজে।

`db.py`-র নিজের import লাগবে। `app.py` যা import করেছে, এখান থেকে সেটা দেখা যায় না।
--- do
1. Below `import sqlite3`, after a blank line: `from werkzeug.security import generate_password_hash`
2. In `init_db`, below `executescript`:

```
        db.execute(
            "INSERT INTO users (name, password, role, status) VALUES (?, ?, 'admin', 'approved')",
            ("admin", generate_password_hash("admin123")),
        )
```
--- do.bn
১. `import sqlite3`-এর নিচে, একটা blank line-এর পরে: `from werkzeug.security import generate_password_hash`
২. `init_db`-তে, `executescript`-এর নিচে:

```
        db.execute(
            "INSERT INTO users (name, password, role, status) VALUES (?, ?, 'admin', 'approved')",
            ("admin", generate_password_hash("admin123")),
        )
```
--- hint
Fixed words can stand in the SQL. Only values that change need a ?. || নির্দিষ্ট শব্দ SQL-এ সরাসরি থাকতে পারে। যেটা বদলায় শুধু সেটায় ? লাগে।
--- edit db.py
<<<<
import sqlite3

SCHEMA
====
import sqlite3

from werkzeug.security import generate_password_hash

SCHEMA
>>>>
<<<<
        db.executescript(SCHEMA)
====
        db.executescript(SCHEMA)
        db.execute(
            "INSERT INTO users (name, password, role, status) VALUES (?, ?, 'admin', 'approved')",
            ("admin", generate_password_hash("admin123")),
        )
>>>>
--- check The admin can log in || Admin login করতে পারে
assert "hello admin, you are admin" in enter("admin").get("/")

=== > a4-43 || And on the second start? || আর দ্বিতীয়বার চালু হলে?
file: db.py
open: /login
--- teach
`init_db` runs every time the server starts. The second time, `admin` already exists, and `UNIQUE` would stop your whole app from starting! `INSERT OR IGNORE` means: if it breaks a rule, quietly skip it.
--- teach.bn
Server যতবার চালু হয়, `init_db` ততবার চলে। দ্বিতীয়বার `admin` তো আগে থেকেই আছে, তাই `UNIQUE` তোমার পুরো app চালু হওয়াই আটকে দেবে! `INSERT OR IGNORE` মানে: নিয়ম ভাঙলে চুপচাপ বাদ দাও।
--- do
Change `INSERT INTO` in `init_db` to `INSERT OR IGNORE INTO`.
--- do.bn
`init_db`-র `INSERT INTO` বদলে করো `INSERT OR IGNORE INTO`।
--- hint
Two extra words. || বাড়তি দুইটা শব্দ।
--- edit db.py
<<<<
"INSERT INTO users
====
"INSERT OR IGNORE INTO users
>>>>
--- check Starting twice is fine, one admin || দুইবার চালু হলেও একজনই admin
mod("db").init_db(); mod("db").init_db()
assert one("SELECT COUNT(*) FROM users WHERE role = 'admin'") == 1

=== a4-44 || Hello, you are … || Hello, তুমি …
file: app.py
open: /login
--- teach
This is what you wanted at the very beginning: three kinds of people log in, and the page says who they are. You typed every line, and you have seen most of them break.
--- teach.bn
একদম শুরুতে তুমি এটাই চেয়েছিলে: তিন ধরনের মানুষ login করবে, আর page বলবে কে কে। প্রতিটা line তুমি নিজে লিখেছ, আর বেশিরভাগই একবার ভেঙেও দেখেছ।
--- do
Log in as all three and compare their pages: `admin` with `admin123`, then `rafi` and `karim` with `1234`.
--- do.bn
তিনজন হয়েই login করো, page মিলিয়ে দেখো: `admin`, password `admin123`; তারপর `rafi` আর `karim`, password `1234`।
--- hint
The "Log in as" menu above the page is a shortcut. || page-এর উপরের "Log in as" দিয়ে তাড়াতাড়ি হবে।
--- seen `admin` logged in || `admin` login করেছে
POST /login 302 name:=admin password=admin123
