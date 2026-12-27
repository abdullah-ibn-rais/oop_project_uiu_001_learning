# Orders || Order
> Freeze, accept, reject, cancel. An order moves through states, and coins follow. || আটকাও, মেনে নাও, ফিরিয়ে দাও, বাতিল করো। Order এক অবস্থা থেকে আরেক অবস্থায় যায়, coin-ও সাথে সাথে চলে।
flags: people

=== p8-01 || What is an order? || Order জিনিসটা কী?
file: orders.py
viz: orderstates
--- teach
Before code, draw the life of an order. It starts **pending**. From there it can go to accepted, rejected or cancelled. Those three are final. Click through the diagram and watch the coins.

One subtle rule: the order remembers price and cost **from the moment it was placed**. If the price changes tomorrow, yesterday's order must not. So we copy the numbers into the order row. This is a **snapshot**.
--- teach.bn
Code-এর আগে order-এর জীবনটা এঁকে ফেলো। শুরু **pending** দিয়ে। সেখান থেকে accepted, rejected বা cancelled হতে পারে। এই তিনটার পরে আর কোনো রাস্তা নেই। diagram-এ click করে করে দেখো, coin-এর কী হচ্ছে।

একটা সূক্ষ্ম নিয়ম: order মনে রাখে **যে মুহূর্তে দেওয়া হয়েছিল তখনকার** price আর cost। কাল চায়ের দাম বাড়লে গতকালের বিল তো আর বদলাবে না! তাই number-গুলো order-এর row-তে কপি করে রাখি। এর নাম **snapshot**, ছবি তুলে রাখার মতো।
--- do
1. `db.py`: table `orders` with `student_id`, `shop_id`, `food_id`, `quantity`, `price`, `cost`, `status` (default `'pending'`) and `created_at` (default now)
2. `orders.py`: `Order(Record)` storing `student_id`, `shop_id`, `food_id`, `quantity`, `price`, `cost`, `status`; a property `total` (price × quantity) and a property `food` (the Food object)
--- do.bn
১. `db.py`: `orders` table: `student_id`, `shop_id`, `food_id`, `quantity`, `price`, `cost`, `status` (default `'pending'`) আর `created_at` (default এখন)
২. `orders.py`: `Order(Record)`, রাখবে `student_id`, `shop_id`, `food_id`, `quantity`, `price`, `cost`, `status`; property `total` (price × quantity) আর property `food` (Food object-টা)
--- try
with get_db() as db:
    db.execute("INSERT INTO orders (student_id, shop_id, food_id, quantity, price, cost) VALUES (2, 1, 2, 3, 8, 4)")

order = Order.find(1)
order.food.name
order.total
--- hint
total uses self.price, the snapshot, not the food's price today. || total-এ self.price ব্যবহার করবে, মানে snapshot-টা, খাবারের আজকের দাম না।
--- edit db.py
<<<<
CREATE TABLE IF NOT EXISTS shop_ledger (
====
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES users(id),
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    food_id INTEGER NOT NULL REFERENCES foods(id),
    quantity INTEGER NOT NULL,
    price INTEGER NOT NULL,
    cost INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shop_ledger (
>>>>
--- write orders.py
from record import Record
from shop import Food


class Order(Record):
    table = "orders"

    def __init__(self, row):
        super().__init__(row)
        self.student_id = row["student_id"]
        self.shop_id = row["shop_id"]
        self.food_id = row["food_id"]
        self.quantity = row["quantity"]
        self.price = row["price"]
        self.cost = row["cost"]
        self.status = row["status"]

    @property
    def total(self):
        return self.price * self.quantity

    @property
    def food(self):
        return Food.find(self.food_id)
--- check An order knows its total and its food || Order তার total দাম আর খাবার জানে
seed()
run_sql("INSERT INTO orders (student_id, shop_id, food_id, quantity, price, cost) VALUES (1, 1, 2, 3, 8, 4)")
o = mod("orders").Order.find(1)
assert o.total == 24 and o.food.name == "Tea" and o.status == "pending"
--- check A new price does not touch old orders || নতুন দামে পুরোনো order বদলায় না
seed()
run_sql("INSERT INTO orders (student_id, shop_id, food_id, quantity, price, cost) VALUES (1, 1, 2, 3, 8, 4)")
run_sql("UPDATE foods SET price = 99 WHERE id = 2")
assert mod("orders").Order.find(1).total == 24

=== p8-02 || Place an order || Order দাও
file: orders.py
--- teach
Placing an order **freezes** the total. The coins still belong to the student but cannot be spent twice.

With `move` that is one line: `coins=0, frozen=+total`. All rules about not having enough are already inside. This is why the one door was worth building.
--- teach.bn
Order দিলে total দামটা **আটকে** যায়। Coin এখনো student-এরই, কিন্তু একই coin দিয়ে দুইবার কেনা যাবে না।

`move` আছে বলে এটা এক line-এর কাজ: `frozen=+total`। যথেষ্ট coin আছে কি না, সেই হিসাব আগে থেকেই ভেতরে বসে আছে। Part 6-এ এক দরজা বানাতে যে কষ্টটা করেছিলে, এখন বারবার সেটার সুদ পাবে।
--- do
Write a classmethod `place(cls, student, food, quantity)`:

1. `CoinError` if quantity is below 1 (`Order at least 1.`) or above the stock (`Not enough in stock.`)
2. In one transaction: freeze the total with a note, and insert the order with the snapshot of price and cost
--- do.bn
`place(cls, student, food, quantity)` নামে classmethod লেখো:

১. quantity ১-এর কম হলে `CoinError` (`Order at least 1.`), stock-এর বেশি হলেও (`Not enough in stock.`)
২. এক transaction-এ: নোট সহ total দাম আটকাও, আর price ও cost-এর snapshot সহ order insert করো
--- try
Order.place(person("rafi"), Food.find(1), 3)
person("rafi").wallet.frozen
Order.where()[0].status
--- hint
The stock does not go down yet. That happens when the vendor accepts. || Stock এখনই কমবে না। কমবে vendor মেনে নিলে।
--- edit orders.py
<<<<
from record import Record
====
from coins import CoinError, move
from db import get_db
from record import Record
>>>>
<<<<
        return Food.find(self.food_id)
====
        return Food.find(self.food_id)

    @classmethod
    def place(cls, student, food, quantity):
        if quantity < 1:
            raise CoinError("Order at least 1.")
        if quantity > food.stock:
            raise CoinError("Not enough in stock.")
        with get_db() as db:
            move(db, student.id, f"Ordered {quantity} {food.name}", frozen=food.price * quantity)
            db.execute(
                """INSERT INTO orders (student_id, shop_id, food_id, quantity, price, cost)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (student.id, food.shop_id, food.id, quantity, food.price, food.cost),
            )
>>>>
--- check Ordering freezes coins and nothing else || Order দিলে শুধু coin আটকায়
seed()
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
mod("orders").Order.place(u, mod("shop").Food.find(1), 3)
r = rows("SELECT * FROM users WHERE name = 'rafi'")[0]
assert (r["coins"], r["frozen"]) == (100, 30) and one("SELECT stock FROM foods WHERE id = 1") == 20
o = rows("SELECT * FROM orders")[0]
assert (o["price"], o["cost"], o["quantity"], o["shop_id"], o["status"]) == (10, 6, 3, 1, "pending")
--- check Impossible orders are refused || অসম্ভব order নেয় না
seed()
u = mod("models").make_user(rows("SELECT * FROM users WHERE name = 'rafi'")[0])
place, F = mod("orders").Order.place, mod("shop").Food
for fid, n in ((1, 0), (1, -2), (1, 21), (3, 3)):
    assert raises("CoinError", place, u, F.find(fid), n), f"food {fid}, quantity {n} || খাবার {fid}, number {n}"
assert one("SELECT COUNT(*) FROM orders") == 0 and one("SELECT frozen FROM users WHERE name = 'rafi'") == 0

=== p8-03 || Order from the page || page থেকে order
file: app.py
open: /shops/1
--- teach
The Order button has been waiting in `shop.html` since Part 7. Give it a route.

Then an orders page. A student wants to see their own orders. A vendor wants the pending orders of their shop. Same page, same question: `user.orders()`. Two classes, two answers.
--- teach.bn
`shop.html`-এর Order button সেই Part 7 থেকে অপেক্ষা করছে। এবার তার route বানাও।

তারপর order-এর page। Student দেখতে চায় নিজের order, vendor দেখতে চায় তার দোকানের pending order। page একটাই, প্রশ্নও একটাই: `user.orders()`। দুই class, দুই উত্তর। কায়দাটা এখন নিশ্চয়ই মুখস্থ!
--- do
1. `buy(food_id)` on `POST /foods/<food_id>/buy`: students only, 404 for unknown food, place the order, redirect to `orders`
2. `models.py`: `Student.orders()` gives all of their orders; `Vendor.orders()` gives the **pending** ones of their shop
3. `orders()` for `/orders`: student or vendor; pass `user` to `orders.html`
--- do.bn
১. `POST /foods/<food_id>/buy`-এ `buy(food_id)`: শুধু student, অচেনা খাবারে 404, order দাও, `orders`-এ redirect
২. `models.py`: `Student.orders()` তার সব order দেয়; `Vendor.orders()` তার দোকানের **pending** গুলো দেয়
৩. `/orders` এর জন্য `orders()`: student বা vendor; `orders.html`-এ `user` পাঠাও
--- hint
Order.where("shop_id = ? AND status = 'pending'", (self.shop_id,)) || Order.where("shop_id = ? AND status = 'pending'", (self.shop_id,))
--- give templates/orders.html
{% extends "base.html" %}

{% block content %}
<h1>Orders</h1>
<ul hx-target="closest li" hx-swap="outerHTML">
  {% for order in user.orders() %}
  {% include "_order.html" %}
  {% else %}
  <li>Nothing here yet.</li>
  {% endfor %}
</ul>
{% endblock %}
--- give templates/_order.html
<li>
  {{ order.quantity }} × {{ order.food.name }}, {{ order.total }} coins: <strong>{{ order.status }}</strong>
  {% if order.status == "pending" %}
    {% if "sell" in user.actions %}
    <button hx-post="/orders/{{ order.id }}/accept">Accept</button>
    <button hx-post="/orders/{{ order.id }}/reject">Reject</button>
    {% else %}
    <button hx-post="/orders/{{ order.id }}/cancel">Cancel</button>
    {% endif %}
  {% endif %}
</li>
--- edit models.py
<<<<
from coins import move
====
from coins import move
from orders import Order
>>>>
<<<<
        return {"Shops": "/shops", "Work board": "/work", "My coins": "/coins", "My orders": "/orders"}
====
        return {"Shops": "/shops", "Work board": "/work", "My coins": "/coins", "My orders": "/orders"}

    def orders(self):
        return Order.where("student_id = ?", (self.id,))
>>>>
<<<<
        return {"Shops": "/shops", "Orders": "/orders"}
====
        return {"Shops": "/shops", "Orders": "/orders"}

    def orders(self):
        return Order.where("shop_id = ? AND status = 'pending'", (self.shop_id,))
>>>>
--- edit app.py
<<<<
from shop import Food, Shop
====
from orders import Order
from shop import Food, Shop
>>>>
--- add app.py
@app.post("/foods/<int:food_id>/buy")
def buy(food_id):
    user = require("student")
    food = Food.find(food_id)
    if food is None:
        abort(404)
    Order.place(user, food, request.form.get("quantity", 0, type=int))
    return redirect(url_for("orders"))


@app.route("/orders")
def orders():
    user = require("student", "vendor")
    return render_template("orders.html", user=user)
--- check A student orders and sees it || Student order দেয়, দেখতেও পায়
seed()
page = enter("rafi").go("/foods/1/buy", quantity="2")
assert "2 × samosa" in page and "20 coins" in page and "pending" in page
--- check Only the right shop sees it || শুধু ঠিক দোকান সেটা দেখে
seed()
enter("rafi").post("/foods/1/buy", quantity="2")
assert "samosa" in enter("karim").get("/orders") and "samosa" not in enter("mitu").get("/orders") and "samosa" not in enter("nadia").get("/orders")
--- check Too expensive gives a message || বেশি দামি হলে message আসে
seed()
b = enter("rafi")
b.post("/foods/3/buy", quantity="3")
assert "not enough free coins" in b.get("/shops/1") and enter("karim").post("/foods/1/buy", quantity="1").status == 403

=== p8-04 || Give the coins back || Coin ফেরত দাও
file: orders.py
--- teach
Rejected by the vendor, cancelled by the student: for the coins these are the same event. The frozen amount becomes free again. So write one method for both, `refuse(status)`.

First you need the lock that makes every ending final:

```
UPDATE orders SET status = ? WHERE id = ? AND status = 'pending'
```

If rowcount is 0, somebody closed it already. Put this in a helper `close(db, status)`, because `accept` will need it too.
--- teach.bn
Vendor ফিরিয়ে দিল, বা student নিজেই বাতিল করল, coin-এর চোখে দুইটা একই ঘটনা: frozen coin আবার free। তাই দুইটার জন্য একটাই method, `refuse(status)`।

তার আগে লাগবে একটা তালা, যাতে একবার শেষ হলে আর কিছু না করা যায়:

```
UPDATE orders SET status = ? WHERE id = ? AND status = 'pending'
```

rowcount 0 মানে অন্য কেউ আগেই বন্ধ করে দিয়েছে। Student cancel চাপল আর ঠিক তখনই vendor accept চাপল, এমন হলেও শুধু একজনই জিতবে। এটা `close(db, status)` নামে আলাদা helper-এ রাখো, `accept`-এরও লাগবে।
--- do
1. `close(self, db, status)`: that UPDATE; `CoinError("This order is already closed.")` on rowcount 0
2. `refuse(self, status)`: in one transaction, close it and unfreeze the total, with a note
--- do.bn
১. `close(self, db, status)`: ওই UPDATE; rowcount 0 হলে `CoinError("This order is already closed.")`
২. `refuse(self, status)`: এক transaction-এ order বন্ধ করো, আর নোট সহ frozen coin ছেড়ে দাও
--- try
Order.place(person("rafi"), Food.find(1), 3)
order = Order.where()[-1]
order.refuse("rejected")
person("rafi").wallet.free

# And a second time?
order.refuse("cancelled")
--- hint
Unfreezing is move(..., frozen=-self.total). Close first, so a second click stops before any coins move. || ছেড়ে দেওয়া মানে move(..., frozen=-self.total)। আগে close করো, যাতে দ্বিতীয় click-এ coin নড়ার আগেই থেমে যায়।
--- add orders.py
    def close(self, db, status):
        """Leave 'pending' exactly once."""
        done = db.execute(
            "UPDATE orders SET status = ? WHERE id = ? AND status = 'pending'", (status, self.id)
        )
        if done.rowcount == 0:
            raise CoinError("This order is already closed.")

    def refuse(self, status):
        """Rejected by the vendor or cancelled by the student."""
        with get_db() as db:
            self.close(db, status)
            move(db, self.student_id, f"Order {self.id} {status}", frozen=-self.total)
--- edit orders.py
<<<<


    def close
====
    def close
>>>>
--- check Refusing frees the coins || ফিরিয়ে দিলে coin free হয়
seed()
enter("rafi").post("/foods/1/buy", quantity="4")
mod("orders").Order.find(1).refuse("rejected")
r = rows("SELECT * FROM users WHERE name = 'rafi'")[0]
assert (r["coins"], r["frozen"]) == (100, 0) and one("SELECT status FROM orders") == "rejected"
--- check It works only once || একবারই কাজ করে
seed()
b = enter("rafi")
b.post("/foods/1/buy", quantity="4"); b.post("/foods/2/buy", quantity="5")
o = mod("orders").Order.find(1)
o.refuse("cancelled")
assert raises("CoinError", o.refuse, "rejected")
assert one("SELECT frozen FROM users WHERE name = 'rafi'") == 40 and one("SELECT status FROM orders WHERE id = 1") == "cancelled"

=== p8-05 || Accept || মেনে নাও
file: orders.py
--- teach
The big one. Four things happen together, or none of them:

1. the order closes as accepted
2. the stock goes down
3. the student pays: both total **and** frozen shrink
4. the shop receives the coins

Guard the stock inside the UPDATE as well (`AND stock >= ?`). When you ordered there was enough, but other orders may have been accepted since then.
--- teach.bn
এটাই সবচেয়ে বড়টা। চারটা জিনিস একসাথে হবে, নাহলে একটাও না:

১. order বন্ধ হবে accepted হয়ে
২. stock কমবে
৩. student দাম দেবে: total coin আর frozen coin, **দুইটাই** কমবে
৪. দোকান coin পাবে

Stock-এর guard-ও UPDATE-এর ভেতরে দাও (`AND stock >= ?`)। Order দেওয়ার সময় হয়তো ৫টা ছিল, কিন্তু এর মধ্যে আরেকজনের order মেনে নেওয়ায় এখন আছে ২টা।

লেখার আগে কাগজে একবার হিসাব করে নাও: ১০০ coin, ৩০ frozen। Accept-এর পরে কত থাকবে? ৭০ আর ০।
--- do
Write `accept(self)`: all four in one transaction. `CoinError("Not enough in stock.")` if the stock is too low. Use `Shop.change` with kind `"sale"`.
--- do.bn
`accept(self)` লেখো: চারটাই এক transaction-এ। Stock কম হলে `CoinError("Not enough in stock.")`। দোকানের জন্য `Shop.change`, kind `"sale"`।
--- try
Order.place(person("rafi"), Food.find(1), 3)
Order.where()[-1].accept()
(person("rafi").wallet.total, person("rafi").wallet.frozen)
Food.find(1).stock
Shop.find(1).coins
--- hint
move(..., coins=-self.total, frozen=-self.total). If the student only loses frozen, they got free food. || move(..., coins=-self.total, frozen=-self.total)। শুধু frozen কমালে student ফ্রিতে খেয়ে গেল!
--- add orders.py
    def accept(self):
        with get_db() as db:
            self.close(db, "accepted")
            done = db.execute(
                "UPDATE foods SET stock = stock - ? WHERE id = ? AND stock >= ?",
                (self.quantity, self.food_id, self.quantity),
            )
            if done.rowcount == 0:
                raise CoinError("Not enough in stock.")
            move(db, self.student_id, f"Paid for order {self.id}", coins=-self.total, frozen=-self.total)
            Shop.find(self.shop_id).change(db, "sale", self.total)
--- edit orders.py
<<<<


    def accept
====
    def accept
>>>>
<<<<
from shop import Food
====
from shop import Food, Shop
>>>>
--- check Everything moves together || সব একসাথে নড়ে
seed()
enter("rafi").post("/foods/1/buy", quantity="3")
mod("orders").Order.find(1).accept()
r = rows("SELECT * FROM users WHERE name = 'rafi'")[0]
assert (r["coins"], r["frozen"]) == (70, 0), f"coins {r['coins']}, frozen {r['frozen']} || coin {r['coins']}, frozen {r['frozen']}"
assert one("SELECT stock FROM foods WHERE id = 1") == 17 and one("SELECT coins FROM shops WHERE id = 1") == 530
--- check No stock, no change at all || Stock না থাকলে কিছুই বদলায় না
seed()
enter("rafi").post("/foods/1/buy", quantity="3")
run_sql("UPDATE foods SET stock = 1 WHERE id = 1")
assert raises("CoinError", mod("orders").Order.find(1).accept)
assert one("SELECT status FROM orders") == "pending" and one("SELECT coins FROM shops WHERE id = 1") == 500 and one("SELECT frozen FROM users WHERE name = 'rafi'") == 30
--- check Accepting twice pays once || দুইবার চাপলেও দাম একবার
seed()
enter("rafi").post("/foods/1/buy", quantity="3")
o = mod("orders").Order.find(1)
o.accept()
assert raises("CoinError", o.accept) and one("SELECT coins FROM shops WHERE id = 1") == 530

=== p8-06 || Buttons for both sides || দুই পক্ষের button
as: karim
file: app.py
open: /orders
--- teach
Now decide **who** may press what:

- cancel: only the student who placed it
- accept, reject: only a vendor of exactly that shop

After the action, send back the fresh row. You already have a template for one order, `_order.html`, which `orders.html` pulls in with `{% include %}`. Render the same file as your HTMX answer: one piece of HTML, two uses.
--- teach.bn
এবার ঠিক করো **কে** কোনটা চাপতে পারবে:

- cancel: শুধু যে student order দিয়েছিল
- accept, reject: শুধু ঠিক ওই দোকানের vendor

কাজ শেষে নতুন চেহারার row-টা ফেরত দাও। একটা order দেখানোর template তো আছেই, `_order.html`। `orders.html` সেটাকে `{% include %}` দিয়ে টেনে আনে। HTMX-এর উত্তরেও ওই একই file render করো। HTML-এর এক টুকরা, দুই জায়গায় ব্যবহার। নামের শুরুর underscore মানে "এটা পুরো page না, একটা অংশ"।
--- do
`act_on_order(order_id, action)` on `POST /orders/<order_id>/<action>`: 404 for an unknown order or action, 403 for the wrong person. Then `accept()`, `refuse("rejected")` or `refuse("cancelled")`, and return `_order.html` with the **freshly loaded** order.
--- do.bn
`POST /orders/<order_id>/<action>`-এ `act_on_order(order_id, action)`: অচেনা order বা action হলে 404, ভুল মানুষ হলে 403। তারপর `accept()`, `refuse("rejected")` বা `refuse("cancelled")`, শেষে **নতুন করে আনা** order দিয়ে `_order.html` return করো।
--- hint
The object in your hand still says "pending" after the change. Load it again with Order.find. || তোমার হাতের object-টা এখনো ভাবছে সে "pending"। Order.find দিয়ে আবার আনো।
--- add app.py
@app.post("/orders/<int:order_id>/<action>")
def act_on_order(order_id, action):
    user = require("student", "vendor")
    order = Order.find(order_id)
    if order is None or action not in ("accept", "reject", "cancel"):
        abort(404)
    if action == "cancel":
        allowed = user.role == "student" and order.student_id == user.id
    else:
        allowed = user.role == "vendor" and order.shop_id == user.shop_id
    if not allowed:
        abort(403)
    if action == "accept":
        order.accept()
    elif action == "reject":
        order.refuse("rejected")
    else:
        order.refuse("cancelled")
    return render_template("_order.html", user=user, order=Order.find(order_id))
--- check The right vendor accepts, and gets a fresh row || ঠিক vendor মেনে নেয়, নতুন row পায়
seed()
enter("rafi").post("/foods/1/buy", quantity="3")
page = enter("karim").post("/orders/1/accept", htmx=True)
assert "accepted" in page and "<html" not in page.raw and "hx-post" not in page.raw
assert one("SELECT coins FROM shops WHERE id = 1") == 530
--- check The student can cancel || Student বাতিল করতে পারে
seed()
b = enter("rafi")
b.post("/foods/1/buy", quantity="3")
assert "cancelled" in b.post("/orders/1/cancel", htmx=True) and "free: 100" in b.get("/coins")
--- check Everyone else gets 403 || বাকি সবাই 403 পায়
seed()
enter("rafi").post("/foods/1/buy", quantity="3")
for who, act in (("mitu", "accept"), ("rafi", "accept"), ("nadia", "cancel"), ("karim", "cancel")):
    assert enter(who).post(f"/orders/1/{act}").status == 403, f"{who} could {act} || {who} {act} করতে পারল"
assert enter("karim").post("/orders/1/eat").status == 404 and one("SELECT status FROM orders") == "pending"

=== p8-07 || How is the shop doing? || দোকান কেমন চলছে?
as: karim
file: shop.py
open: /shops/1/report
--- teach
You never stored "total sales" anywhere, and you don't need to. Every accepted order is still in the table, with its price and cost. SQL can add them up:

```
SELECT SUM(quantity), SUM(price * quantity) FROM orders
WHERE shop_id = ? AND status = 'accepted'
```

With no rows, `SUM` gives `NULL`, not 0. `COALESCE(SUM(...), 0)` means "or 0 if there is nothing".
--- teach.bn
"total বিক্রি" তুমি কোথাও জমা রাখোনি, রাখার দরকারও নেই। প্রতিটা accepted order তার price আর cost সহ table-এ পড়ে আছে। SQL যোগ করে দেবে:

```
SELECT SUM(quantity), SUM(price * quantity) FROM orders
WHERE shop_id = ? AND status = 'accepted'
```

একটা ফাঁদ: কোনো row না থাকলে `SUM` দেয় `NULL`, 0 না। নতুন দোকানের report তখন None দেখাবে বা crash করবে। `COALESCE(SUM(...), 0)` মানে "কিছু না থাকলে 0 ধরো"।
--- do
1. `Shop.report(self)` returns a dict with `sold`, `sales`, `cost`, `profit` and `restocked`. The last one comes from `shop_ledger` (kind `restock`), as a positive number
2. `shop_report(shop_id)` for `/shops/<shop_id>/report`: the admin, or a vendor of this shop. Pass `shop` and `report` to `report.html`
--- do.bn
১. `Shop.report(self)` একটা dict দেয়: `sold`, `sales`, `cost`, `profit` আর `restocked`। শেষেরটা আসবে `shop_ledger` থেকে (kind `restock`), positive number হিসেবে
২. `/shops/<shop_id>/report` এর জন্য `shop_report(shop_id)`: admin, বা এই দোকানের vendor। `report.html`-এ `shop` আর `report` পাঠাও
--- hint
profit = sales - cost, in Python. The restock lines are negative, so use -COALESCE(SUM(coins), 0). || profit = sales - cost, Python-এই করো। Restock-এর line-গুলো negative, তাই -COALESCE(SUM(coins), 0)।
--- give templates/report.html
{% extends "base.html" %}

{% block content %}
<h1>{{ shop.name }}: report</h1>
<table>
  <tr><th>Shop coins now</th><td>{{ shop.coins }}</td></tr>
  <tr><th>Items sold</th><td>{{ report.sold }}</td></tr>
  <tr><th>Total sales</th><td>{{ report.sales }}</td></tr>
  <tr><th>Making cost of sold items</th><td>{{ report.cost }}</td></tr>
  <tr><th>Profit</th><td>{{ report.profit }}</td></tr>
  <tr><th>Spent on restocking</th><td>{{ report.restocked }}</td></tr>
</table>
<h2>Stock</h2>
<ul>
  {% for food in shop.foods() %}<li>{{ food.name }}: {{ food.stock }}</li>{% endfor %}
</ul>
{% endblock %}
--- add shop.py
    def report(self):
        db = get_db()
        row = db.execute(
            """SELECT COALESCE(SUM(quantity), 0) AS sold,
                      COALESCE(SUM(price * quantity), 0) AS sales,
                      COALESCE(SUM(cost * quantity), 0) AS cost
               FROM orders WHERE shop_id = ? AND status = 'accepted'""",
            (self.id,),
        ).fetchone()
        restocked = db.execute(
            "SELECT -COALESCE(SUM(coins), 0) AS total FROM shop_ledger WHERE shop_id = ? AND kind = 'restock'",
            (self.id,),
        ).fetchone()["total"]
        return {
            "sold": row["sold"],
            "sales": row["sales"],
            "cost": row["cost"],
            "profit": row["sales"] - row["cost"],
            "restocked": restocked,
        }
--- edit shop.py
<<<<


    def report
====
    def report
>>>>
--- add app.py
@app.route("/shops/<int:shop_id>/report")
def shop_report(shop_id):
    user = require("vendor", "admin")
    shop = Shop.find(shop_id)
    if shop is None:
        abort(404)
    if user.role == "vendor" and user.shop_id != shop.id:
        abort(403)
    return render_template("report.html", shop=shop, report=shop.report())
--- check The numbers are right || number-গুলো ঠিক
seed()
enter("rafi").post("/foods/1/buy", quantity="3"); enter("nadia").post("/foods/2/buy", quantity="2"); enter("nadia").post("/foods/2/buy", quantity="1")
k = enter("karim")
k.post("/orders/1/accept"); k.post("/orders/2/accept"); k.post("/orders/3/reject"); k.post("/foods/1/restock", quantity="5")
r = mod("shop").Shop.find(1).report()
want = {"sold": 5, "sales": 46, "cost": 26, "profit": 20, "restocked": 30}
assert r == want, f"Got {r}, expected {want} || পাওয়া গেছে {r}, হওয়ার কথা {want}"
--- check A brand new shop shows zeros || একদম নতুন দোকানে সব ০
seed()
assert set(mod("shop").Shop.find(2).report().values()) == {0}
--- check Only its vendors and the admin || শুধু তার vendor আর admin
seed()
assert [enter(w).get("/shops/1/report").status for w in ("karim", "admin", "mitu", "rafi")] == [200, 200, 403, 403]
