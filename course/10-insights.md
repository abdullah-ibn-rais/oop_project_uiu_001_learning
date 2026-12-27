# Finding answers in the data || data থেকে উত্তর বের করো
> What sells, when, and where. Each question becomes one small class. || কী বিক্রি হয়, কখন, কোথায়। প্রতিটা প্রশ্ন হবে ছোট একটা class।
flags: people orders

=== p10-01 || A question is an object || প্রশ্নও একটা object
file: insights.py
viz: buckets
--- teach
You wanted to ask things like "which food do students buy most?" and "what sells at what hour?". Every such question has the same shape: a title, a SQL query that gives a **label** and a **value**, and a sentence that says what we learned.

Same shape, different content. You know what that means: an abstract parent.

The key SQL is `GROUP BY`. In the diagram, watch the rows drop into buckets, and then each bucket becomes one number.
--- teach.bn
তুমি জানতে চেয়েছিলে "student-রা কোন খাবার বেশি কেনে?", "কোন সময়ে কী বেশি চলে?"। এই ধরনের সব প্রশ্নের চেহারা একই: একটা heading, একটা SQL query যেটা দেয় **label** আর **value**, আর শেষে একটা বাক্য, যেটা বলে আমরা কী শিখলাম।

চেহারা এক, ভেতরটা আলাদা। এর মানে কী, তুমি জানো: একটা abstract parent!

SQL-এর আসল খেলোয়াড় `GROUP BY`। বাজার থেকে এসে আলু এক ঝুড়িতে, পেঁয়াজ আরেক ঝুড়িতে রাখলে, তারপর প্রতিটা ঝুড়ি ওজন করলে। `GROUP BY` ঠিক তাই। diagram-এ row-গুলো ঝুড়িতে পড়তে দেখো।
--- do
In `insights.py`, write `Question(ABC)`:

1. `title = ""`, `sql = ""` and `values = ()`
2. `rows(self)`: runs the SQL with the values, returns all rows
3. abstract `conclusion(self)`: one plain sentence
4. `top(self)`: the first row, or `None` when there are none
--- do.bn
`insights.py`-তে `Question(ABC)` লেখো:

১. `title = ""`, `sql = ""` আর `values = ()`
২. `rows(self)`: value সহ SQL চালিয়ে সব row দেয়
৩. abstract `conclusion(self)`: সহজ একটা বাক্য
৪. `top(self)`: প্রথম row, না থাকলে `None`
--- try
class Prices(Question):
    sql = "SELECT name AS label, price AS value FROM foods ORDER BY price DESC"
    def conclusion(self):
        return f"{self.top()['label']} is the most expensive."

Prices().conclusion()
--- hint
rows = self.rows(), then: return rows[0] if rows else None || rows = self.rows(), তারপর: return rows[0] if rows else None
--- write insights.py
from abc import ABC, abstractmethod

from db import get_db


class Question(ABC):
    """A question about the sales. The SQL must give two columns: label and value."""

    title = ""
    sql = ""
    values = ()

    def rows(self):
        return get_db().execute(self.sql, self.values).fetchall()

    def top(self):
        rows = self.rows()
        return rows[0] if rows else None

    @abstractmethod
    def conclusion(self):
        """What did we learn? One plain sentence."""
--- check A question without a conclusion cannot exist || conclusion ছাড়া প্রশ্ন হয় না
assert raises("TypeError", mod("insights").Question)
--- check A child only fills in the blanks || Child শুধু placeholder ভরে
seed()
class Names(mod("insights").Question):
    sql = "SELECT name AS label, price AS value FROM foods ORDER BY price DESC"
    def conclusion(self):
        return self.top()["label"]
class Empty(Names):
    sql = "SELECT name AS label, price AS value FROM foods WHERE price > ?"
    values = (999,)
assert Names().conclusion() == "Burger" and len(Names().rows()) == 5 and Empty().top() is None

=== p10-02 || What sells best? || সবচেয়ে বেশি কী চলে?
file: insights.py
--- teach
Build the query the way you would think it:

1. start with orders that were accepted
2. `JOIN foods` to get the name instead of an id
3. `GROUP BY foods.id`: one bucket per food
4. `SUM(quantity)`: how many in each bucket
5. `ORDER BY value DESC`: biggest first

Group by the id and not the name, because two shops may both sell "Tea".
--- teach.bn
Query-টা সেভাবেই বানাও, যেভাবে মাথায় ভাবছ:

১. accepted order-গুলো নাও
২. id-র বদলে নাম পেতে `JOIN foods`
৩. `GROUP BY foods.id`: প্রতিটা খাবারের এক ঝুড়ি
৪. `SUM(quantity)`: ঝুড়িতে কয়টা
৫. `ORDER BY value DESC`: বড়টা আগে

নাম দিয়ে group করলে সমস্যা কী? দুই দোকানেই "Tea" থাকতে পারে, তখন দুইটা মিশে এক হয়ে যাবে। তাই id দিয়ে।

একবারে পুরোটা লিখতে যেও না। প্রথমে শুধু SELECT, চালাও, দেখো। তারপর JOIN, চালাও, দেখো। SQL-এ এভাবেই এগোতে হয়।
--- do
`BestSellers(Question)`: the title `What do students buy most?`, the SQL with columns `label` (food name) and `value` (total quantity), and a conclusion like `Samosa sells most: 16 sold.`. Without sales: `No sales yet.`
--- do.bn
`BestSellers(Question)`: title `What do students buy most?`, SQL-এ column `label` (খাবারের নাম) আর `value` (total number), আর conclusion যেমন `Samosa sells most: 16 sold.`। বিক্রি না থাকলে: `No sales yet.`
--- try
q = BestSellers()
[(row["label"], row["value"]) for row in q.rows()]
q.conclusion()
--- hint
SELECT foods.name AS label, SUM(orders.quantity) AS value FROM orders JOIN foods ON foods.id = orders.food_id ... || SELECT foods.name AS label, SUM(orders.quantity) AS value FROM orders JOIN foods ON foods.id = orders.food_id ...
--- add insights.py
class BestSellers(Question):
    title = "What do students buy most?"
    sql = """SELECT foods.name AS label, SUM(orders.quantity) AS value
             FROM orders JOIN foods ON foods.id = orders.food_id
             WHERE orders.status = 'accepted'
             GROUP BY foods.id ORDER BY value DESC"""

    def conclusion(self):
        top = self.top()
        if top is None:
            return "No sales yet."
        return f"{top['label']} sells most: {top['value']} sold."
--- check The totals are right, biggest first || যোগফল ঠিক, বড়টা আগে
seed(orders=True)
q = mod("insights").BestSellers()
got = [(r["label"], r["value"]) for r in q.rows()]
want = [("Samosa", 16), ("Tea", 9), ("Pen", 9), ("Notebook", 3), ("Burger", 3)]
assert sorted(got) == sorted(want) and [v for _, v in got] == [16, 9, 9, 3, 3], f"{got}"
assert "samosa" in q.conclusion().lower() and "16" in q.conclusion()
--- check Pending orders do not count || Pending order গোনায় ধরে না
seed()
enter("rafi").post("/foods/1/buy", quantity="2")
assert mod("insights").BestSellers().rows() == [] and mod("insights").BestSellers().conclusion() == "No sales yet."

=== p10-03 || Draw the bars || বার এঁকে দাও
file: app.py
open: /insights
--- teach
No chart library needed. A bar is a `<div>` with a width. `insights.html` calculates it in Jinja: this value, divided by the biggest, times 100.

The route passes a **list of question objects**. The page asks each one for its title, rows and conclusion, and never knows which question it is.
--- teach.bn
Chart বানাতে আলাদা library লাগে না। একটা বার মানে একটা `<div>`, যার চওড়া কম-বেশি। `insights.html` সেটা Jinja-তেই হিসাব করে: এই value ভাগ সবচেয়ে বড় value, গুণ ১০০।

Route শুধু **প্রশ্ন-object-এর একটা list** পাঠায়। page প্রতিটার কাছে title, rows আর conclusion চায়। কোনটা কোন প্রশ্ন, সে জানেও না, জানার দরকারও নেই।
--- do
1. In `insights.py`, at the bottom: `QUESTIONS = [BestSellers()]`
2. `insights()` for `/insights`: admin only, pass `questions=QUESTIONS` to `insights.html`

Read the template to see how the bar gets its width.
--- do.bn
১. `insights.py`-এর নিচে: `QUESTIONS = [BestSellers()]`
২. `/insights` এর জন্য `insights()`: শুধু admin, `insights.html`-এ `questions=QUESTIONS` পাঠাও

বারের চওড়া কীভাবে ঠিক হচ্ছে, template পড়ে দেখো।
--- append static/style.css
.bar { height: 18px; background: #3556c9; border-radius: 4px; }
--- hint
from insights import QUESTIONS. The list holds objects, so there are brackets after BestSellers. || from insights import QUESTIONS। List-এ object থাকবে, তাই BestSellers-এর পরে bracket আছে।
--- give templates/insights.html
{% extends "base.html" %}

{% block content %}
<h1>Insights</h1>
{% for question in questions %}
<h2>{{ question.title }}</h2>
<p><strong>{{ question.conclusion() }}</strong></p>
{% set rows = question.rows() %}
{% set biggest = rows | map(attribute="value") | max if rows else 1 %}
<table>
  {% for row in rows %}
  <tr>
    <td>{{ row.label }}</td>
    <td style="width: 60%"><div class="bar" style="width: {{ (row.value / biggest * 100) | round }}%"></div></td>
    <td>{{ row.value }}</td>
  </tr>
  {% endfor %}
</table>
{% endfor %}
{% endblock %}
--- add insights.py
QUESTIONS = [BestSellers()]
--- edit app.py
<<<<
from models import make_user
====
from insights import QUESTIONS
from models import make_user
>>>>
--- add app.py
@app.route("/insights")
def insights():
    require("admin")
    return render_template("insights.html", questions=QUESTIONS)
--- check The admin sees the answer and the bars || Admin উত্তর আর বার দেখে
seed(orders=True)
page = enter("admin").get("/insights")
assert "samosa sells most: 16 sold" in page and "width: 100" in page.raw
--- check It works with no sales, and only for the admin || বিক্রি ছাড়াও চলে, আর শুধু admin-এর জন্য
seed()
assert "no sales yet" in enter("admin").get("/insights") and enter("rafi").get("/insights").status == 403

=== p10-04 || At what time? || কোন সময়ে?
file: insights.py
open: /insights
--- teach
Each order has `created_at`, for example `2026-03-01 13:15:00`. `strftime('%H', created_at)` cuts out only the hour: `13`. Group by that, and you see the rush hours.

Sort by hour this time, not by size, so that the chart reads like a day. That means the busiest hour is no longer the first row. Use Python's `max` to find it.

One honest detail: `CURRENT_TIMESTAMP` is UTC. For Dhaka use `strftime('%H', created_at, '+6 hours')` in your real project. The practice data here is already local time.
--- teach.bn
প্রতিটা order-এ আছে `created_at`, যেমন `2026-03-01 13:15:00`। `strftime('%H', created_at)` সেখান থেকে শুধু ঘণ্টাটা কেটে নেয়: `13`। সেটা দিয়ে group করলেই ভিড়ের সময় ধরা পড়ে।

এবার বড়-ছোট দিয়ে না, ঘণ্টা দিয়ে সাজাও, যাতে chart-টা সকাল থেকে বিকেল পড়া যায়। কিন্তু তাহলে সবচেয়ে ব্যস্ত ঘণ্টাটা আর প্রথম row-তে থাকবে না। Python-এর `max` দিয়ে খুঁজে নাও।

একটা জিনিস মনে রেখো: `CURRENT_TIMESTAMP` দেয় UTC সময়, মানে ঢাকার চেয়ে ৬ ঘণ্টা পেছনে। নিজের আসল project-এ লিখবে `strftime('%H', created_at, '+6 hours')`। নাহলে দুপুর ১টার ভিড় দেখাবে সকাল ৭টায়, আর তুমি ভাববে সবাই এত ভোরে সিঙ্গারা খায়! এখানকার practice data-তে সময়টা এমনিতেই স্থানীয়।
--- do
`BusyHours(Question)`: the title `When are the shops busy?`, label = hour like `13:00`, value = items sold, ordered by hour. Conclusion: `Busiest hour: 13:00, with 18 items.` Add it to `QUESTIONS`.
--- do.bn
`BusyHours(Question)`: title `When are the shops busy?`, label = ঘণ্টা, যেমন `13:00`, value = কয়টা বিক্রি, ঘণ্টা দিয়ে সাজানো। conclusion: `Busiest hour: 13:00, with 18 items.` `QUESTIONS`-এ যোগ করো।
--- hint
strftime can include text: strftime('%H:00', created_at). And max(rows, key=lambda row: row["value"]). || strftime-এ লেখাও দেওয়া যায়: strftime('%H:00', created_at)। আর max(rows, key=lambda row: row["value"])।
--- edit insights.py
<<<<
QUESTIONS = [BestSellers()]
====
class BusyHours(Question):
    title = "When are the shops busy?"
    sql = """SELECT strftime('%H:00', created_at) AS label, SUM(quantity) AS value
             FROM orders WHERE status = 'accepted'
             GROUP BY label ORDER BY label"""

    def conclusion(self):
        rows = self.rows()
        if not rows:
            return "No sales yet."
        top = max(rows, key=lambda row: row["value"])
        return f"Busiest hour: {top['label']}, with {top['value']} items."


QUESTIONS = [BestSellers(), BusyHours()]
>>>>
--- check Hours are grouped and in order || ঘণ্টা ধরে group করা, ক্রমে সাজানো
seed(orders=True)
q = mod("insights").BusyHours()
got = {r["label"]: r["value"] for r in q.rows()}
assert list(got) == ["09:00", "10:00", "11:00", "13:00", "15:00", "16:00"] and got["13:00"] == 18, f"{got}"
assert "13:00" in q.conclusion()
--- check It is on the page || page-এ দেখা যাচ্ছে
seed(orders=True)
assert "busiest hour: 13:00" in enter("admin").get("/insights")

=== p10-05 || One class, many shops || এক class, অনেক দোকান
file: insights.py
open: /insights
--- teach
"Which **stationery** is bought most?" is the best-seller question for one shop. You could write `StationerySellers`, then `CanteenSellers`... no. The shop name is just data, so give it to `__init__`:

```
ShopFavourites("Stationery")
ShopFavourites("Canteen")
```

One class, two objects, two answers. When only a value differs, make objects. When the **behaviour** differs, make a new class.
--- teach.bn
"কোন **stationery** সবচেয়ে বেশি বিক্রি হয়?" এটা তো আগের প্রশ্নটাই, শুধু একটা দোকানের জন্য। `StationerySellers` লিখবে, তারপর `CanteenSellers`, তারপর নতুন দোকান খুললে আরেকটা? না। দোকানের নাম শুধু একটা data, সেটা `__init__`-কে দাও:

```
ShopFavourites("Stationery")
ShopFavourites("Canteen")
```

এক class, দুই object, দুই উত্তর। কখন কোনটা করবে, এই নিয়মটা মনে রাখো: শুধু **value** আলাদা হলে নতুন object বানাও, **আচরণ** আলাদা হলে নতুন class।
--- do
`ShopFavourites(Question)` whose `__init__(self, shop_name)` sets `self.title` (`What sells most at Stationery?`) and `self.values`. The SQL joins `shops` too and uses `?` for the name. Conclusion: `Pen leads at Stationery with 9 sold.` Add one for `Stationery` and one for `Canteen`.
--- do.bn
`ShopFavourites(Question)`, যার `__init__(self, shop_name)` বসায় `self.title` (`What sells most at Stationery?`) আর `self.values`। SQL-এ `shops`-ও join করো, নামের জায়গায় `?`। conclusion: `Pen leads at Stationery with 9 sold.` `Stationery` আর `Canteen`, দুইটার জন্যই যোগ করো।
--- hint
self.values = (shop_name,). An attribute set on self covers the empty one from the class. || self.values = (shop_name,)। self-এ বসানো value-টা class-এর ফাঁকাটাকে ঢেকে দেয়।
--- edit insights.py
<<<<
QUESTIONS = [BestSellers(), BusyHours()]
====
class ShopFavourites(Question):
    sql = """SELECT foods.name AS label, SUM(orders.quantity) AS value
             FROM orders
             JOIN foods ON foods.id = orders.food_id
             JOIN shops ON shops.id = orders.shop_id
             WHERE orders.status = 'accepted' AND shops.name = ?
             GROUP BY foods.id ORDER BY value DESC"""

    def __init__(self, shop_name):
        self.shop_name = shop_name
        self.title = f"What sells most at {shop_name}?"
        self.values = (shop_name,)

    def conclusion(self):
        top = self.top()
        if top is None:
            return f"No sales at {self.shop_name} yet."
        return f"{top['label']} leads at {self.shop_name} with {top['value']} sold."


QUESTIONS = [BestSellers(), BusyHours(), ShopFavourites("Stationery"), ShopFavourites("Canteen")]
>>>>
--- check Each shop gets its own answer || প্রতিটা দোকানের নিজের উত্তর
seed(orders=True)
S = mod("insights").ShopFavourites
s, c = S("Stationery"), S("Canteen")
assert [r["label"] for r in s.rows()] == ["Pen", "Notebook"] and "pen" in s.conclusion().lower() and "samosa" in c.conclusion().lower()
--- check Both are on the page || দুইটাই page-এ আছে
seed(orders=True)
page = enter("admin").get("/insights")
assert "at stationery?" in page and "at canteen?" in page

=== p10-06 || Your own question || তোমার নিজের প্রশ্ন
file: insights.py
open: /insights
--- teach
No instructions for the inside this time. Ask something you really want to know. Some ideas:

- Which food earns the most **profit**, not just the most sales? `SUM((price - cost) * quantity)`
- Who are the most loyal customers?
- Which food is bought at 13:00?
- Which day sells most? `date(created_at)`

Start with a small SELECT, look at the result, grow it. Any question passes, as long as it gives `label`, `value` and a conclusion.
--- teach.bn
এবার ভেতরে কী লিখবে, সেটা আমি বলব না। নিজে সত্যিই জানতে চাও এমন কিছু জিজ্ঞেস করো। কয়েকটা idea:

- কোন খাবারে **লাভ** সবচেয়ে বেশি? বেশি বিক্রি মানেই বেশি লাভ না। `SUM((price - cost) * quantity)`
- সবচেয়ে নিয়মিত customer কে?
- দুপুর ১টায় কোন খাবারটা বেশি চলে?
- কোন দিন বিক্রি বেশি? `date(created_at)`

ছোট একটা SELECT দিয়ে শুরু করো, ফল দেখো, তারপর বাড়াও। যেকোনো প্রশ্নই পাশ করবে, শুধু `label`, `value` আর একটা conclusion থাকলেই হলো।

ভুল হলে হোক। এখানে ভাঙলে কারও কিছু যায় আসে না।
--- do
Write one more `Question` class of your own and add an object of it to `QUESTIONS`.
--- do.bn
নিজের একটা নতুন `Question` class লেখো, আর তার একটা object `QUESTIONS`-এ যোগ করো।
--- hint
Copy BestSellers, change the title first, then the SUM. That alone already answers the profit question. || BestSellers থেকে শুরু করো। আগে title বদলাও, তারপর SUM। এটুকুতেই লাভের প্রশ্নের উত্তর হয়ে যায়।
--- edit insights.py
<<<<
QUESTIONS = [BestSellers(), BusyHours(), ShopFavourites("Stationery"), ShopFavourites("Canteen")]
====
class BestProfit(Question):
    title = "Which food earns the most?"
    sql = """SELECT foods.name AS label, SUM((orders.price - orders.cost) * orders.quantity) AS value
             FROM orders JOIN foods ON foods.id = orders.food_id
             WHERE orders.status = 'accepted'
             GROUP BY foods.id ORDER BY value DESC"""

    def conclusion(self):
        top = self.top()
        if top is None:
            return "No sales yet."
        return f"{top['label']} earns the most: {top['value']} coins of profit."


QUESTIONS = [
    BestSellers(),
    BusyHours(),
    ShopFavourites("Stationery"),
    ShopFavourites("Canteen"),
    BestProfit(),
]
>>>>
--- check There is a new kind of question with an answer || নতুন ধরনের একটা প্রশ্ন আছে, উত্তর সহ
seed(orders=True)
m = mod("insights")
known = {"BestSellers", "BusyHours", "ShopFavourites"}
mine = [q for q in m.QUESTIONS if type(q).__name__ not in known]
assert mine, "Add an object of your own class to QUESTIONS. || নিজের class-এর একটা object QUESTIONS-এ যোগ করো।"
for q in mine:
    r = q.rows()
    assert r and "label" in r[0].keys() and "value" in r[0].keys(), "The SQL must give label and value. || SQL-এ label আর value থাকতে হবে।"
    assert q.title and q.conclusion()
--- check The page still opens || page এখনো খোলে
seed(orders=True)
assert enter("admin").get("/insights").status == 200

=== p10-07 || See everything || সবকিছু এক নজরে
as: admin
file: app.py
open: /admin/everything
--- teach
The last line of the project: the admin sees a complete list of users, shops, orders, jobs and coin changes. Five pages? No, one page and one loop over table names.

The names come from **your** list, never from the visitor, so the f-string is safe. And one column must never be shown to anyone, not even to an admin. Name the user columns yourself instead of writing `*`.
--- teach.bn
Project-এর শেষ line: admin সব দেখতে পাবে: মানুষ, দোকান, order, কাজ, coin-এর হিসাব। পাঁচটা page? না, এক page, আর table-এর নামের উপর একটা loop।

নামগুলো আসছে **তোমার** list থেকে, বাইরের কারও কাছ থেকে না, তাই f-string নিরাপদ। আর একটা column কাউকেই দেখানো যাবে না, admin-কেও না। কোনটা বলো তো? ঠিক, password-এর hash। তাই users-এর বেলায় `*` না লিখে column-এর নাম ধরে ধরে লেখো।
--- do
`everything()` for `/admin/everything`, admin only. Build a dict `tables`: the title → the list of rows, for `users` (without the password), `shops`, `orders`, `jobs`, `ledger`. Pass it to `everything.html`. Then add `"Everything": "/admin/everything"` to the admin's menu.
--- do.bn
`/admin/everything` এর জন্য `everything()`, শুধু admin। `tables` নামে একটা dict বানাও: নাম → row-এর list, এগুলোর জন্য: `users` (password ছাড়া), `shops`, `orders`, `jobs`, `ledger`। `everything.html`-এ পাঠাও। তারপর admin-এর menu-তে `"Everything": "/admin/everything"` যোগ করো।
--- hint
Start with the users entry by hand, then loop over the other four names. || আগে users-এরটা হাতে লেখো, তারপর বাকি চারটা নামের উপর loop চালাও।
--- give templates/everything.html
{% extends "base.html" %}

{% block content %}
<h1>Everything</h1>
{% for name, rows in tables.items() %}
<h2>{{ name }} ({{ rows | length }})</h2>
{% if rows %}
<table>
  <tr>{% for column in rows[0].keys() %}<th>{{ column }}</th>{% endfor %}</tr>
  {% for row in rows %}
  <tr>{% for value in row %}<td>{{ value }}</td>{% endfor %}</tr>
  {% endfor %}
</table>
{% endif %}
{% endfor %}
{% endblock %}
--- edit models.py
<<<<
"Work board": "/work", "Insights": "/insights"}
====
"Work board": "/work", "Insights": "/insights", "Everything": "/admin/everything"}
>>>>
--- add app.py
@app.route("/admin/everything")
def everything():
    require("admin")
    db = get_db()
    tables = {
        "users": db.execute("SELECT id, name, role, status, coins, frozen, shop_id FROM users").fetchall(),
    }
    for name in ("shops", "orders", "jobs", "ledger"):
        tables[name] = db.execute(f"SELECT * FROM {name} ORDER BY id DESC").fetchall()
    return render_template("everything.html", tables=tables)
--- check All five lists are there || পাঁচটা list-ই আছে
seed(orders=True)
page = enter("admin").open("/admin/everything")
assert page.status == 200 and all(w in page for w in ("rafi", "canteen", "accepted", "orders (13)", "jobs (0)"))
assert "/admin/everything" in enter("admin").get("/").raw
--- check No password hash leaks, and only admins get in || Hash ফাঁস হয় না, আর শুধু admin ঢোকে
seed()
raw = enter("admin").get("/admin/everything").raw
assert "scrypt" not in raw and "pbkdf2" not in raw and "password" not in raw
assert enter("karim").get("/admin/everything").status == 403
