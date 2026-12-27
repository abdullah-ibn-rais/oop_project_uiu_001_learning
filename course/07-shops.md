# Shops and food || দোকান আর খাবার
> Shops with their own coins, food with stock, vendors who restock. From here you write more on your own. || নিজের coin-ওয়ালা দোকান, stock-ওয়ালা খাবার, আর vendor যে মাল তোলে। এখান থেকে নিজে বেশি লিখবে।
flags: people

=== p7-01 || Three new tables || তিনটা নতুন table
file: db.py
--- teach
Think in things before you think in code. A **shop** has a name and coins. A **food** belongs to one shop. And like students, shops need a history.

"Belongs to one" is always the same trick: the food row stores the id of its shop. That is a **foreign key**. The shop stores nothing about its foods. One shop, many foods, and the id sits on the "many" side.
--- teach.bn
Code ভাবার আগে জিনিসগুলো ভাবো। **Shop**-এর আছে নাম আর coin। **Food** থাকে একটা দোকানের অধীনে। আর student-দের মতো দোকানেরও একটা ledger লাগবে।

"একটার অধীনে" ব্যাপারটা সবসময় এক কায়দায় লেখা হয়: food-এর row-তে তার দোকানের id থাকে। এটাই **foreign key**। দোকান কিন্তু নিজের খাবারের কোনো list রাখে না। ছাত্রের খাতায় স্কুলের নাম থাকে, স্কুলের সাইনবোর্ডে সব ছাত্রের নাম থাকে না। মনে রাখার নিয়ম: যেদিকে "অনেক", id থাকবে সেদিকে।
--- do
Add three tables to `SCHEMA`, all with `id INTEGER PRIMARY KEY`:

- `shops`: `name` (unique, not null), `coins` (default 0, never below 0)
- `foods`: `shop_id` (references shops), `name`, `cost`, `price`, `stock` (default 0, never below 0)
- `shop_ledger`: `shop_id`, `kind` text, `coins`, `created_at` with the current time as default

Everything except defaults is `NOT NULL`.
--- do.bn
`SCHEMA`-তে তিনটা table যোগ করো, সবগুলোতে `id INTEGER PRIMARY KEY`:

- `shops`: `name` (unique, not null), `coins` (default 0, কখনো ০-র নিচে না)
- `foods`: `shop_id` (shops-কে নির্দেশ করে), `name`, `cost`, `price`, `stock` (default 0, কখনো ০-র নিচে না)
- `shop_ledger`: `shop_id`, `kind` text, `coins`, আর `created_at`, যার default এখনকার সময়

সব column-ই `NOT NULL`।
--- try
[row["name"] for row in get_db().execute("SELECT * FROM foods")]
--- hint
Look at users for the CHECK and at ledger for created_at. Both patterns repeat here. || CHECK-এর জন্য users দেখো, created_at-এর জন্য ledger দেখো। দুইটা কায়দাই এখানে আবার লাগছে।
--- edit db.py
<<<<
    status TEXT NOT NULL DEFAULT 'pending'
);
"""
====
    status TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0)
);

CREATE TABLE IF NOT EXISTS foods (
    id INTEGER PRIMARY KEY,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    name TEXT NOT NULL,
    cost INTEGER NOT NULL,
    price INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE IF NOT EXISTS shop_ledger (
    id INTEGER PRIMARY KEY,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    kind TEXT NOT NULL,
    coins INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""
>>>>
--- check All three tables exist with their columns || তিনটা table-ই সব column সহ আছে
want = {"shops": {"id", "name", "coins"}, "foods": {"id", "shop_id", "name", "cost", "price", "stock"}, "shop_ledger": {"id", "shop_id", "kind", "coins", "created_at"}}
for table, cols in want.items():
    got = {r["name"] for r in rows(f"PRAGMA table_info({table})")}
    assert cols <= got, f"{table} is missing: {', '.join(cols - got)} || {table}-এ নেই: {', '.join(cols - got)}"
--- check Stock and shop coins cannot go below zero || Stock আর দোকানের coin ০-র নিচে নামে না
run_sql("INSERT INTO shops (name, coins) VALUES ('A', 5)")
run_sql("INSERT INTO foods (shop_id, name, cost, price) VALUES (1, 'T', 1, 2)")
assert raises("IntegrityError", run_sql, "UPDATE shops SET coins = -1") and raises("IntegrityError", run_sql, "UPDATE foods SET stock = -1")

=== p7-02 || One parent for every table || সব table-এর এক parent
file: record.py
--- teach
Shops, foods, orders and jobs all need the same thing: "find me number 5". Writing that four times is boring. Inheritance is not only for people:

```
class Record:
    table = ""

    @classmethod
    def find(cls, id):
        ...
```

A normal method needs an object first. But `find` **creates** the object, so it belongs to the class itself. That is a `@classmethod`, and `cls` is whichever class you called it on. `Food.find(5)` → `cls` is `Food`, so `cls.table` is `"foods"`.

A `?` cannot stand for a table name, so that goes in with an f-string. It is safe because `table` is your own word, never a visitor's.
--- teach.bn
দোকান, খাবার, order, কাজ, সবারই একটা জিনিস লাগবে: "৫ নম্বরটা খুঁজে দাও"। চারবার একই কথা লেখা বিরক্তিকর। Inheritance শুধু মানুষের জন্য না, এখানেও চলে:

```
class Record:
    table = ""

    @classmethod
    def find(cls, id):
        ...
```

সাধারণ method ডাকতে আগে একটা object লাগে। কিন্তু `find`-এর কাজই তো object **বানানো**! ডিম পাড়ার আগে তো মুরগিকে ডিমের ভেতর থেকে ডাকা যায় না। তাই এটা থাকে সরাসরি class-এর কাছে, এর নাম `@classmethod`। আর `cls` মানে, যে class-এর নাম ধরে ডেকেছ সেটা। `Food.find(5)` লিখলে `cls` হলো `Food`, তাই `cls.table` হলো `"foods"`।

`?` দিয়ে table-এর নাম দেওয়া যায় না, তাই ওটা f-string দিয়ে বসাতে হয়। এখানে নিরাপদ, কারণ `table` তোমার নিজের লেখা শব্দ, বাইরের কারও না।
--- do
In `record.py`, write `Record` with:

1. `table = ""` and `__init__(self, row)` that stores `self.id`
2. `find(cls, id)`: one row → `cls(row)`, or `None`
3. `where(cls, condition="1", values=())`: a list of objects for `SELECT * FROM table WHERE condition ORDER BY id`
--- do.bn
`record.py`-তে `Record` লেখো:

১. `table = ""` আর `__init__(self, row)`, যেটা `self.id` রাখে
২. `find(cls, id)`: একটা row পেলে `cls(row)`, না পেলে `None`
৩. `where(cls, condition="1", values=())`: `SELECT * FROM table WHERE condition ORDER BY id` চালিয়ে object-এর একটা list
--- try
class Food(Record):
    table = "foods"

Food.find(2)
len(Food.where("shop_id = ?", (1,)))
--- hint
WHERE 1 is true for every row, so where() without arguments gives everything. || WHERE 1 সব row-র জন্যই সত্যি। তাই কিছু না দিয়ে where() ডাকলে সব পাওয়া যায়।
--- write record.py
from db import get_db


class Record:
    """One row of one table. Children set `table`."""

    table = ""

    def __init__(self, row):
        self.id = row["id"]

    @classmethod
    def find(cls, id):
        row = get_db().execute(f"SELECT * FROM {cls.table} WHERE id = ?", (id,)).fetchone()
        return cls(row) if row else None

    @classmethod
    def where(cls, condition="1", values=()):
        rows = get_db().execute(f"SELECT * FROM {cls.table} WHERE {condition} ORDER BY id", values).fetchall()
        return [cls(row) for row in rows]
--- check A child finds its own rows || Child নিজের row খুঁজে পায়
seed()
R = mod("record").Record
class Thing(R):
    table = "foods"
t = Thing.find(2)
assert isinstance(t, Thing) and t.id == 2 and Thing.find(999) is None
--- check `where` filters, and gives all by default || `where` ছেঁকে দেয়, আর কিছু না বললে সব দেয়
seed()
class Thing(mod("record").Record):
    table = "foods"
assert len(Thing.where()) == 5 and [t.id for t in Thing.where("shop_id = ?", (2,))] == [4, 5]

=== p7-03 || Food and Shop || Food আর Shop
file: shop.py
--- teach
Now two short classes. All the finding is inherited. You only write what is special.

Objects can lead to other objects: `shop.foods()` gives Food objects. In a template, `{% for food in shop.foods() %}` then reads like a sentence.
--- teach.bn
এবার ছোট দুইটা class। খোঁজাখুঁজির সব কাজ parent থেকে এসে গেছে, তুমি শুধু যার যা বিশেষ সেটুকু লিখবে। এটাই inheritance-এর আসল আরাম।

এক object থেকে আরেক object-এ যাওয়া যায়: `shop.foods()` দেয় Food object-এর list। Template-এ তখন `{% for food in shop.foods() %}` পড়তে প্রায় সাধারণ বাক্যের মতো লাগে।
--- do
In `shop.py`:

1. `Food(Record)` with table `foods`; store `shop_id`, `name`, `cost`, `price`, `stock`; a property `profit` (price minus cost, for one piece)
2. `Shop(Record)` with table `shops`; store `name`, `coins`; a method `foods()` returning its Food objects
--- do.bn
`shop.py`-তে:

১. `Food(Record)`, table `foods`; রাখবে `shop_id`, `name`, `cost`, `price`, `stock`; আর property `profit` (একটায় লাভ: price বিয়োগ cost)
২. `Shop(Record)`, table `shops`; রাখবে `name`, `coins`; আর `foods()` method, যেটা তার Food object-গুলো দেয়
--- try
shop = Shop.find(1)
shop.name
[(food.name, food.profit) for food in shop.foods()]
--- hint
Both need super().__init__(row) for the id. foods() is one line with Food.where(...). || দুইটাতেই id-র জন্য super().__init__(row) লাগবে। foods() এক line-এর কাজ: Food.where(...)।
--- write shop.py
from record import Record


class Food(Record):
    table = "foods"

    def __init__(self, row):
        super().__init__(row)
        self.shop_id = row["shop_id"]
        self.name = row["name"]
        self.cost = row["cost"]
        self.price = row["price"]
        self.stock = row["stock"]

    @property
    def profit(self):
        return self.price - self.cost


class Shop(Record):
    table = "shops"

    def __init__(self, row):
        super().__init__(row)
        self.name = row["name"]
        self.coins = row["coins"]

    def foods(self):
        return Food.where("shop_id = ?", (self.id,))
--- check A food knows its profit || Food নিজের লাভ জানে
seed()
f = mod("shop").Food.find(1)
assert (f.name, f.profit) == ("Samosa", 4)
--- check A shop gives its own foods || দোকান শুধু নিজের খাবার দেয়
seed()
s = mod("shop").Shop.find(2)
assert s.name == "Stationery" and [f.name for f in s.foods()] == ["Notebook", "Pen"]

=== p7-04 || Shop pages || দোকানের page
file: app.py
open: /shops
--- teach
Two addresses you will see in almost every website: a list (`/shops`) and one item (`/shops/1`).

I wrote both templates. They already hold every button this part will need: join, restock, order. A button without a route gives 404 until you build it.

The templates decide what to show with `{% if "join" in user.actions %}`. So each class needs `actions`, a set of words. Again: ask the object, not its role.

All three roles may look at shops, so `require` must accept several roles: `def require(*roles)`. The star collects any number of arguments in a tuple.
--- teach.bn
প্রায় সব website-এই এই দুই রকম address থাকে: একটা list (`/shops`) আর একটা নির্দিষ্ট জিনিস (`/shops/1`)।

দুইটা template-ই আমি লিখে দিয়েছি। এই part-এ যত button লাগবে, join, restock, order, সব আগে থেকেই আছে। যেটার route এখনো বানাওনি, সেটা চাপলে 404 আসবে। একটা একটা করে জীবন্ত করবে।

কোন button কে দেখবে? Template দেখে `{% if "join" in user.actions %}`। তাই প্রতিটা class-এ `actions` নামে কিছু শব্দের একটা set লাগবে। আবারও সেই কথা: role জিজ্ঞেস না করে object-কে জিজ্ঞেস করো সে কী কী পারে।

তিন role-ই দোকান দেখতে পারে, তাই `require`-কে একাধিক role নিতে হবে: `def require(*roles)`। তারকাটা যতগুলো argument আসে সব একটা tuple-এ ভরে দেয়।
--- do
1. `models.py`: `actions = set()` on `User`; `{"join", "buy"}` for Student; `{"join", "sell"}` for Vendor; `{"manage"}` for Admin
2. `require(*roles)`: 403 if `user.role not in roles`
3. `shops()` for `/shops`: all three roles; pass `user` and `shops=Shop.where()` to `shops.html`
4. `shop_page(shop_id)` for `/shops/<int:shop_id>`: 404 if there is no such shop; pass `user` and `shop` to `shop.html`
--- do.bn
১. `models.py`: `User`-এ `actions = set()`; Student-এ `{"join", "buy"}`; Vendor-এ `{"join", "sell"}`; Admin-এ `{"manage"}`
২. `require(*roles)`: `user.role not in roles` হলে 403
৩. `/shops` এর জন্য `shops()`: তিন role-ই পারবে; `shops.html`-এ `user` আর `shops=Shop.where()` পাঠাও
৪. `/shops/<int:shop_id>` এর জন্য `shop_page(shop_id)`: দোকান না থাকলে 404; `shop.html`-এ `user` আর `shop` পাঠাও
--- hint
require("student", "vendor", "admin"). Old calls like require("admin") keep working. || require("student", "vendor", "admin")। আগের require("admin")-ও আগের মতোই চলবে।
--- give templates/shops.html
{% extends "base.html" %}

{% block content %}
<h1>Shops</h1>
<ul>
  {% for shop in shops %}
  <li><a href="/shops/{{ shop.id }}">{{ shop.name }}</a>{% if user.shop_id == shop.id %} (your shop){% endif %}</li>
  {% endfor %}
</ul>
{% if "manage" in user.actions %}
<h2>Open a new shop</h2>
<form method="post" action="/shops">
  <label>Name <input name="name"></label>
  <label>Starting coins <input name="coins" type="number" min="0"></label>
  <button>Open shop</button>
</form>
{% endif %}
{% endblock %}
--- give templates/shop.html
{% extends "base.html" %}

{% block content %}
<h1>{{ shop.name }}</h1>

{% if "join" in user.actions %}
  {% if user.shop_id == shop.id %}
  <form method="post" action="/shops/leave"><button>Leave this shop</button></form>
  {% else %}
  <form method="post" action="/shops/{{ shop.id }}/join"><button>Join this shop</button></form>
  {% endif %}
{% endif %}

{% set sells_here = "sell" in user.actions and user.shop_id == shop.id %}
{% if sells_here or "manage" in user.actions %}
<p>Shop coins: {{ shop.coins }}. <a href="/shops/{{ shop.id }}/report">Report</a></p>
{% endif %}

<table>
  <tr><th>Food</th><th>Price</th><th>Stock</th><th></th></tr>
  {% for food in shop.foods() %}
  <tr>
    <td>{{ food.name }}</td>
    <td>{{ food.price }}</td>
    <td>{{ food.stock }}</td>
    <td>
      {% if "buy" in user.actions %}
      <form method="post" action="/foods/{{ food.id }}/buy">
        <input name="quantity" type="number" min="1" value="1"><button>Order</button>
      </form>
      {% endif %}
      {% if sells_here %}
      <form method="post" action="/foods/{{ food.id }}/restock">
        <input name="quantity" type="number" min="1" placeholder="How many?"><button>Restock ({{ food.cost }} each)</button>
      </form>
      <form method="post" action="/foods/{{ food.id }}/price">
        <input name="price" type="number" min="1" placeholder="New price"><button>Ask to change price</button>
      </form>
      {% endif %}
    </td>
  </tr>
  {% endfor %}
</table>

{% if "manage" in user.actions %}
<h2>Add a food</h2>
<form method="post" action="/shops/{{ shop.id }}/foods">
  <label>Name <input name="name"></label>
  <label>Making cost <input name="cost" type="number" min="1"></label>
  <label>Selling price <input name="price" type="number" min="1"></label>
  <button>Add food</button>
</form>
{% endif %}
{% endblock %}
--- edit models.py
<<<<
    role = "nobody"
====
    role = "nobody"
    actions = set()
>>>>
<<<<
    role = "student"
====
    role = "student"
    actions = {"join", "buy"}
>>>>
<<<<
    role = "vendor"
====
    role = "vendor"
    actions = {"join", "sell"}
>>>>
<<<<
    role = "admin"
====
    role = "admin"
    actions = {"manage"}
>>>>
--- edit app.py
<<<<
def require(role):
====
def require(*roles):
>>>>
<<<<
    if user.role != role:
====
    if user.role not in roles:
>>>>
<<<<
from models import make_user
====
from models import make_user
from shop import Shop
>>>>
--- add app.py
@app.route("/shops")
def shops():
    user = require("student", "vendor", "admin")
    return render_template("shops.html", user=user, shops=Shop.where())


@app.route("/shops/<int:shop_id>")
def shop_page(shop_id):
    user = require("student", "vendor", "admin")
    shop = Shop.find(shop_id)
    if shop is None:
        abort(404)
    return render_template("shop.html", user=user, shop=shop)
--- check Everyone sees the shops || সবাই দোকান দেখতে পায়
seed()
for who in ("rafi", "karim", "admin"):
    assert "canteen" in enter(who).get("/shops"), f"{who} cannot see them. || {who} দেখতে পাচ্ছে না।"
--- check A shop page shows its food || দোকানের page-এ খাবার দেখা যায়
seed()
b = enter("rafi")
assert "samosa" in b.get("/shops/1") and "samosa" not in b.get("/shops/2") and b.get("/shops/99").status == 404
--- check Everyone gets their own buttons || যার যার button সে দেখে
seed()
assert "add a food" in enter("admin").get("/shops/1") and "add a food" not in enter("rafi").get("/shops/1")
assert "order" in enter("rafi").get("/shops/1") and enter("rafi").get("/admin").status == 403

=== p7-05 || The admin opens a shop || Admin দোকান খোলে
as: admin
file: shop.py
open: /shops
--- teach
Shop coins need the same discipline as student coins: one door, one guard, one history line. You wrote that before. Now write it again as a **method**, without looking back. If you get stuck, open `coins.py`.

Opening a shop is two writes (the shop, then its starting coins), so they share one transaction. `db.execute(...).lastrowid` gives you the id of the row you just inserted.
--- teach.bn
Student-এর coin-এ যে শৃঙ্খলা, দোকানের coin-এও তাই: একটাই দরজা, একটা guard, খাতায় একটা line। এটা তুমি আগেই লিখেছ। এবার **method** হিসেবে আবার লেখো, আগেরটা না দেখে। আটকে গেলে তখন `coins.py` খুলো। মনে করার চেষ্টা করাটাই শেখা, দেখে দেখে লেখাটা না।

দোকান খোলা মানে দুইবার লেখা (দোকান, তারপর শুরুর coin), তাই এক transaction-এ। `db.execute(...).lastrowid` দেয় এইমাত্র যে row insert করলে তার id।
--- do
1. In `Shop`, write `change(self, db, kind, coins)`: add `coins` to the shop, but never below 0. Otherwise raise `CoinError("The shop does not have enough coins.")`. Then record `kind` and `coins` in `shop_ledger`
2. In `app.py`, `open_shop()` with `@app.post("/shops")`: admin only. An empty name or negative coins → `CoinError`. Insert the shop with 0 coins, then `change` it with kind `"start"`. Redirect to `shops`
--- do.bn
১. `Shop`-এ `change(self, db, kind, coins)` লেখো: দোকানে `coins` যোগ করবে, কিন্তু কখনো ০-র নিচে না, নাহলে `CoinError("The shop does not have enough coins.")`। তারপর `shop_ledger`-এ `kind` আর `coins` লিখে রাখবে
২. `app.py`-তে `@app.post("/shops")` দিয়ে `open_shop()`: শুধু admin। নাম ফাঁকা বা coin negative হলে `CoinError`। ০ coin দিয়ে দোকান insert করো, তারপর `"start"` kind দিয়ে `change` ডাকো। `shops`-এ redirect
--- hint
WHERE id = :id AND coins + :coins >= 0. In the route, build a Shop object: Shop({"id": new_id, "name": name, "coins": 0}). || WHERE id = :id AND coins + :coins >= 0। Route-এ একটা Shop object বানাও: Shop({"id": new_id, "name": name, "coins": 0})।
--- edit shop.py
<<<<
from record import Record
====
from coins import CoinError
from record import Record
>>>>
<<<<
        return Food.where("shop_id = ?", (self.id,))
====
        return Food.where("shop_id = ?", (self.id,))

    def change(self, db, kind, coins):
        """The only place where a shop's coins change."""
        data = {"id": self.id, "kind": kind, "coins": coins}
        done = db.execute(
            "UPDATE shops SET coins = coins + :coins WHERE id = :id AND coins + :coins >= 0", data
        )
        if done.rowcount == 0:
            raise CoinError("The shop does not have enough coins.")
        db.execute("INSERT INTO shop_ledger (shop_id, kind, coins) VALUES (:id, :kind, :coins)", data)
>>>>
--- add app.py
@app.post("/shops")
def open_shop():
    require("admin")
    name = request.form["name"].strip()
    coins = request.form.get("coins", 0, type=int)
    if name == "" or coins < 0:
        raise CoinError("A shop needs a name and 0 or more coins.")
    try:
        with get_db() as db:
            new_id = db.execute("INSERT INTO shops (name) VALUES (?)", (name,)).lastrowid
            Shop({"id": new_id, "name": name, "coins": 0}).change(db, "start", coins)
    except sqlite3.IntegrityError:
        raise CoinError("A shop with that name already exists.")
    return redirect(url_for("shops"))
--- check The admin opens a shop with coins || Admin coin সহ দোকান খোলে
b = enter("admin")
assert "book corner" in b.go("/shops", name="Book Corner", coins="250")
assert one("SELECT coins FROM shops") == 250 and one("SELECT kind FROM shop_ledger") == "start"
--- check A shop cannot overspend || দোকান সাধ্যের বেশি খরচ করতে পারে না
seed()
s = mod("shop").Shop.find(1)
def spend():
    with mod("db").get_db() as db:
        s.change(db, "restock", -501)
assert raises("CoinError", spend) and one("SELECT coins FROM shops WHERE id = 1") == 500
--- check Only the admin, and only with a name || শুধু admin, আর নাম ছাড়া না
seed()
assert enter("rafi").post("/shops", name="X", coins="1").status == 403
enter("admin").post("/shops", name="  ", coins="5")
assert one("SELECT COUNT(*) FROM shops") == 2

=== p7-06 || Add food to a shop || দোকানে খাবার যোগ করো
as: admin
file: app.py
open: /shops/1
--- teach
This one is a complete small task. You have built every piece of it before: a guarded POST route with an id in the address, reading numbers, an INSERT, a redirect.

New food starts with stock 0. Vendors fill it.
--- teach.bn
এটা পুরো একটা ছোট কাজ, পুরোটাই তোমার। প্রতিটা টুকরা আগে করেছ: guard দেওয়া POST route, address-এ id, number পড়া, INSERT, redirect।

নতুন খাবারের stock শুরু হয় ০ থেকে। ভরার কাজ vendor-এর।
--- do
`add_food(shop_id)` on `POST /shops/<shop_id>/foods`: admin only; 404 for an unknown shop; `CoinError` if the name is empty or cost or price is below 1. Then back to that shop's page.
--- do.bn
`POST /shops/<shop_id>/foods`-এ `add_food(shop_id)`: শুধু admin; অচেনা দোকান হলে 404; নাম ফাঁকা, বা cost বা price ১-এর কম হলে `CoinError`। শেষে সেই দোকানের page-এ ফেরত।
--- hint
url_for takes the address parts by name: url_for("shop_page", shop_id=shop_id) || url_for-কে address-এর অংশ নাম ধরে দিতে হয়: url_for("shop_page", shop_id=shop_id)
--- add app.py
@app.post("/shops/<int:shop_id>/foods")
def add_food(shop_id):
    require("admin")
    if Shop.find(shop_id) is None:
        abort(404)
    name = request.form["name"].strip()
    cost = request.form.get("cost", 0, type=int)
    price = request.form.get("price", 0, type=int)
    if name == "" or cost < 1 or price < 1:
        raise CoinError("A food needs a name, a cost and a price.")
    with get_db() as db:
        db.execute(
            "INSERT INTO foods (shop_id, name, cost, price) VALUES (?, ?, ?, ?)",
            (shop_id, name, cost, price),
        )
    return redirect(url_for("shop_page", shop_id=shop_id))
--- check The food appears in that shop, with stock 0 || খাবারটা সেই দোকানে আসে, stock ০
seed()
assert "singara" in enter("admin").go("/shops/1/foods", name="Singara", cost="5", price="9")
r = rows("SELECT * FROM foods WHERE name = 'Singara'")[0]
assert (r["shop_id"], r["cost"], r["price"], r["stock"]) == (1, 5, 9, 0)
--- check Bad input and other roles are refused || ভুল তথ্য আর অন্য role আটকায়
seed()
a = enter("admin")
a.post("/shops/1/foods", name="", cost="5", price="9"); a.post("/shops/1/foods", name="X", cost="0", price="9")
assert a.post("/shops/99/foods", name="X", cost="5", price="9").status == 404
assert enter("karim").post("/shops/1/foods", name="X", cost="5", price="9").status == 403
assert one("SELECT COUNT(*) FROM foods") == 5

=== p7-07 || Join, switch, leave || যোগ দাও, বদলাও, ছাড়ো
file: app.py
open: /shops/1
--- teach
"One shop at a time" sounds like a rule you must check. Choose the right place for the data and it checks itself: put `shop_id` on the **user**. One column holds one value, so nobody can be in two shops. Joining another shop simply overwrites it. Leaving sets it to `NULL`.

Good table design makes wrong situations impossible to write down.
--- teach.bn
"একসাথে একটাই দোকান", শুনে মনে হয় এই নিয়ম code দিয়ে guard দিতে হবে। কিন্তু data ঠিক জায়গায় রাখলে নিয়ম নিজেই নিজেকে guard দেয়: `shop_id` রাখো **user**-এর row-তে। এক ঘরে একটাই value ধরে, তাই কেউ দুই দোকানে থাকতেই পারবে না। আরেকটায় যোগ দিলে আগেরটা মুছে নতুনটা বসে। ছাড়লে `NULL`।

ভালো table design মানে এমনভাবে সাজানো, যাতে ভুল অবস্থাটা লেখাই না যায়।
--- do
1. `db.py`: add `shop_id INTEGER REFERENCES shops(id)` to `users`
2. `models.py`: store `self.shop_id` in `User.__init__`
3. `join_shop(shop_id)` on `POST /shops/<shop_id>/join` and `leave_shop()` on `POST /shops/leave`, for students and vendors
--- do.bn
১. `db.py`: `users`-এ `shop_id INTEGER REFERENCES shops(id)` যোগ করো
২. `models.py`: `User.__init__`-এ `self.shop_id` রাখো
৩. `POST /shops/<shop_id>/join`-এ `join_shop(shop_id)`, আর `POST /shops/leave`-এ `leave_shop()`, student আর vendor দুইজনের জন্যই
--- hint
Python's None becomes NULL when you pass it for a ?. || ?-এর জায়গায় Python-এর None দিলে সেটা NULL হয়ে যায়।
--- edit db.py
<<<<
CHECK (frozen >= 0 AND frozen <= coins)
);
====
CHECK (frozen >= 0 AND frozen <= coins),
    shop_id INTEGER REFERENCES shops(id)
);
>>>>
--- edit models.py
<<<<
        self.name = row["name"]
====
        self.name = row["name"]
        self.shop_id = row["shop_id"]
>>>>
--- add app.py
@app.post("/shops/<int:shop_id>/join")
def join_shop(shop_id):
    user = require("student", "vendor")
    if Shop.find(shop_id) is None:
        abort(404)
    with get_db() as db:
        db.execute("UPDATE users SET shop_id = ? WHERE id = ?", (shop_id, user.id))
    return redirect(url_for("shop_page", shop_id=shop_id))


@app.post("/shops/leave")
def leave_shop():
    user = require("student", "vendor")
    with get_db() as db:
        db.execute("UPDATE users SET shop_id = NULL WHERE id = ?", (user.id,))
    return redirect(url_for("shops"))
--- check Join, switch and leave || যোগ, বদল আর ছাড়া, তিনটাই চলে
seed()
b = enter("rafi")
where = lambda: one("SELECT shop_id FROM users WHERE name = 'rafi'")
assert "leave this shop" in b.go("/shops/1/join") and where() == 1
b.post("/shops/2/join"); assert where() == 2
b.post("/shops/leave"); assert where() is None
--- check Unknown shops and admins are refused || অচেনা দোকান আর admin আটকায়
seed()
assert enter("rafi").post("/shops/99/join").status == 404 and enter("admin").post("/shops/1/join").status == 403

=== p7-08 || Restock || মাল তোলো
as: karim
file: shop.py
open: /shops/1
--- teach
The vendor adds stock and the **shop** pays cost × quantity. Two changes, one transaction: if the shop cannot pay, the stock must not grow.

And only a vendor of **this** shop may do it. Being a vendor is not enough. Checking "are you a vendor?" but forgetting "is it yours?" is one of the most common holes in real websites.
--- teach.bn
Vendor stock বাড়ায়, আর টাকা দেয় **দোকান**: cost × number। দুইটা বদল, এক transaction: দোকান দাম দিতে না পারলে stock-ও বাড়বে না।

আর করতে পারবে শুধু **এই** দোকানের vendor। শুধু vendor হলেই হবে না। "তুমি কি vendor?" দেখলাম, কিন্তু "দোকানটা কি তোমার?" দেখতে ভুলে গেলাম, আসল website-গুলোতে সবচেয়ে বেশি ফাঁক থাকে ঠিক এখানেই।
--- do
1. `Shop.restock(self, food, quantity)`: `CoinError` below 1; then in one transaction pay with kind `"restock"` and increase the stock
2. `restock_food(food_id)` on `POST /foods/<food_id>/restock`: vendor only; 404 for unknown food; 403 if `food.shop_id != user.shop_id`; back to the shop page
--- do.bn
১. `Shop.restock(self, food, quantity)`: ১-এর কম হলে `CoinError`; তারপর এক transaction-এ `"restock"` kind দিয়ে দাম দাও আর stock বাড়াও
২. `POST /foods/<food_id>/restock`-এ `restock_food(food_id)`: শুধু vendor; অচেনা খাবার হলে 404; `food.shop_id != user.shop_id` হলে 403; শেষে দোকানের page-এ ফেরত
--- hint
self.change(db, "restock", -food.cost * quantity). The minus sign is easy to forget. || self.change(db, "restock", -food.cost * quantity)। বিয়োগ চিহ্নটা ভুলে যাওয়া খুব সহজ।
--- add shop.py
    def restock(self, food, quantity):
        if quantity < 1:
            raise CoinError("Restock at least 1.")
        with get_db() as db:
            self.change(db, "restock", -food.cost * quantity)
            db.execute("UPDATE foods SET stock = stock + ? WHERE id = ?", (quantity, food.id))
--- edit shop.py
<<<<


    def restock
====
    def restock
>>>>
<<<<
from coins import CoinError
====
from coins import CoinError
from db import get_db
>>>>
--- edit app.py
<<<<
from shop import Shop
====
from shop import Food, Shop
>>>>
--- add app.py
def my_food(user, food_id):
    """The food with this id, but only if it is sold in this vendor's shop."""
    food = Food.find(food_id)
    if food is None:
        abort(404)
    if food.shop_id != user.shop_id:
        abort(403)
    return food


@app.post("/foods/<int:food_id>/restock")
def restock_food(food_id):
    user = require("vendor")
    food = my_food(user, food_id)
    Shop.find(food.shop_id).restock(food, request.form.get("quantity", 0, type=int))
    return redirect(url_for("shop_page", shop_id=food.shop_id))
--- check Stock goes up and the shop pays || Stock বাড়ে, দোকান দাম দেয়
seed()
enter("karim").post("/foods/1/restock", quantity="10")
assert one("SELECT stock FROM foods WHERE id = 1") == 30 and one("SELECT coins FROM shops WHERE id = 1") == 440
assert one("SELECT coins FROM shop_ledger WHERE kind = 'restock'") == -60
--- check A shop that cannot pay gets nothing || দাম দিতে না পারলে মালও আসে না
seed()
enter("karim").post("/foods/3/restock", quantity="100")
assert one("SELECT stock FROM foods WHERE id = 3") == 5 and one("SELECT coins FROM shops WHERE id = 1") == 500
--- check Another shop's vendor is refused || অন্য দোকানের vendor আটকায়
seed()
assert enter("mitu").post("/foods/1/restock", quantity="1").status == 403 and enter("rafi").post("/foods/1/restock", quantity="1").status == 403

=== p7-09 || The new kind of request || নতুন ধরনের অনুরোধ
as: karim
file: approvals.py
open: /shops/1
--- teach
A vendor wants a new price and the admin must agree. Remember the `Approval` parent from Part 6? This is where it pays you back.

Write one small class, `PriceChange`, and register it in `KINDS`. The admin page, the route, the "only once" rule: none of them change. Not one line.

To name the food in the text, `apply` and `text` need `food_id`, so store that in the parent as well.
--- teach.bn
Vendor দাম বদলাতে চায়, admin রাজি হতে হবে। Part 6-এর `Approval` parent-টা মনে আছে? আজকে সে তোমার খাটনি শোধ করবে।

ছোট একটা class লেখো, `PriceChange`, আর `KINDS`-এ নামটা তুলে দাও। ব্যস। Admin page, route, "একবারই সিদ্ধান্ত" এর নিয়ম, কোনোটাতেই একটা line-ও বদলাতে হবে না।

এটাই OOP-র আসল মজা: পুরোনো code না ছুঁয়ে নতুন জিনিস যোগ করা।

`text` আর `apply`-এর জন্য `food_id` লাগবে, তাই parent-এ সেটাও রেখে দাও।
--- do
1. Store `self.food_id` in `Approval.__init__`
2. `PriceChange(Approval)`: `text` gives `karim wants Tea to cost 12`; `apply` updates the price. Register it as `"price"`
3. `ask_price(food_id)` on `POST /foods/<food_id>/price`: vendor of that shop only; uses `ask(user, "price", price, food_id)`; flash `Asked the admin.`; back to the shop

Then log in as the admin and look at the page you did not touch.
--- do.bn
১. `Approval.__init__`-এ `self.food_id` রাখো
২. `PriceChange(Approval)`: `text` দেয় `karim wants Tea to cost 12`; `apply` দাম বদলায়। `"price"` নামে `KINDS`-এ দাও
৩. `POST /foods/<food_id>/price`-এ `ask_price(food_id)`: শুধু ওই দোকানের vendor; `ask(user, "price", price, food_id)` ব্যবহার করবে; `Asked the admin.` flash; দোকানের page-এ ফেরত

তারপর admin হয়ে login করে সেই page-টা দেখো, যেটা তুমি ছুঁয়েও দেখোনি।
--- hint
from shop import Food in approvals.py, then Food.find(self.food_id).name. The my_food helper already checks the shop. || approvals.py-তে from shop import Food, তারপর Food.find(self.food_id).name। দোকান মেলানোর কাজ my_food helper আগেই করে।
--- edit approvals.py
<<<<
from db import get_db
====
from db import get_db
from shop import Food
>>>>
<<<<
        self.amount = row["amount"]
====
        self.amount = row["amount"]
        self.food_id = row["food_id"]
>>>>
<<<<
KINDS = {"topup": TopUp}
====
class PriceChange(Approval):
    def text(self):
        return f"{self.name} wants {Food.find(self.food_id).name} to cost {self.amount}"

    def apply(self, db):
        db.execute("UPDATE foods SET price = ? WHERE id = ?", (self.amount, self.food_id))


KINDS = {"topup": TopUp, "price": PriceChange}
>>>>
--- add app.py
@app.post("/foods/<int:food_id>/price")
def ask_price(food_id):
    user = require("vendor")
    food = my_food(user, food_id)
    ask(user, "price", request.form.get("price", 0, type=int), food.id)
    flash("Asked the admin.")
    return redirect(url_for("shop_page", shop_id=food.shop_id))
--- check The price changes only after a yes || হ্যাঁ বলার পরেই দাম বদলায়
seed()
enter("karim").post("/foods/2/price", price="12")
price = lambda: one("SELECT price FROM foods WHERE id = 2")
a = enter("admin")
assert price() == 8 and "karim wants tea to cost 12" in a.get("/admin")
a.post("/admin/requests/1/approved", htmx=True)
assert price() == 12
--- check Top-ups still work beside it || পাশাপাশি top-up-ও আগের মতো চলে
seed()
enter("rafi").post("/coins/topup", amount="10"); enter("karim").post("/foods/2/price", price="12")
page = enter("admin").get("/admin")
assert "rafi asks for 10 coins" in page and "tea to cost 12" in page
--- check Only the right shop's vendor may ask || শুধু ঠিক দোকানের vendor চাইতে পারে
seed()
assert enter("mitu").post("/foods/2/price", price="1").status == 403
