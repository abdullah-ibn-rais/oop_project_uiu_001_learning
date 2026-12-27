# The admin and HTMX || Admin আর HTMX
> Guard pages by role, approve people, and update one piece of a page without reloading it. || Role দেখে page guard দাও, মানুষকে approve করো, আর পুরো page reload না করেই এক টুকরা বদলাও।
flags: people

=== p5-01 || Who is waiting? || কে কে অপেক্ষায়?
file: templates/admin.html
open: /admin
--- teach
The admin needs a list of pending people. You already know every piece: a route, a SELECT, a template with a loop.

New is only `fetchall()`, which gives a list of rows instead of one.
--- teach.bn
Admin-এর দরকার pending মানুষদের list। এর প্রতিটা টুকরা তুমি আগেই করেছ: route, SELECT, আর loop সহ template। শুধু জোড়া লাগানো বাকি।

নতুন শুধু `fetchall()`, এটা একটার বদলে সব row-র list দেয়।

ব্যাপারটা লক্ষ্য করো: backend-এর বেশিরভাগ page আসলে এই তিন line-এর গল্প। data আনো, template-কে দাও, পাঠিয়ে দাও।
--- do
1. Add `admin()` for `/admin`: select all users whose status is `pending`, pass them as `people`
2. Write `admin.html`: a heading `Approvals`, then a `<ul>` with one `<li>` per person showing name and role
--- do.bn
১. `/admin` এর জন্য `admin()` লেখো: যাদের status `pending` তাদের সবাইকে আনো, `people` নামে পাঠাও
২. `admin.html` লেখো: heading `Approvals`, তারপর `<ul>`, প্রতিটা মানুষের জন্য একটা `<li>`, তাতে নাম আর role
--- hint
In Jinja a row works with a dot too: {{ person.name }}. || Jinja-তে row-এর সাথে dot-ও চলে: {{ person.name }}।
--- write templates/admin.html
{% extends "base.html" %}

{% block content %}
<h1>Approvals</h1>
<ul>
  {% for person in people %}
  <li>{{ person.name }} ({{ person.role }})</li>
  {% endfor %}
</ul>
{% endblock %}
--- add app.py
@app.route("/admin")
def admin():
    people = get_db().execute("SELECT * FROM users WHERE status = 'pending'").fetchall()
    return render_template("admin.html", people=people)
--- check Pending people are listed || Pending মানুষদের দেখা যায়
make("tania", status="pending")
page = enter("admin").get("/admin")
assert "tania" in page and "student" in page
--- check Approved people are not || Approved-দের দেখা যায় না
make("rafi")
assert "rafi" not in enter("admin").get("/admin")

=== p5-02 || A guard at the door || দরজায় পাহারাদার
file: app.py
open: /admin
--- teach
Log in as rafi and open `/admin`. He sees it! Hiding a link is not protection.

You need a guard that many pages will share:

- not logged in → send to login
- wrong role → `abort(403)`, "I know you, but no"
- fine → return the user, ready to use

`abort(redirect(...))` stops the route at once and answers with that redirect.
--- teach.bn
rafi দিয়ে login করে address-এ `/admin` লেখো। ও তো দেখতে পাচ্ছে! Link লুকিয়ে রাখা মানে দরজা বন্ধ করা না, শুধু দরজার সামনে পর্দা টাঙানো।

দরকার একজন পাহারাদার, যাকে অনেক page ভাগ করে ব্যবহার করবে:

- login করা নেই → login page-এ পাঠাও
- role ঠিক না → `abort(403)`, মানে "তোমাকে চিনি, কিন্তু ঢুকতে দেব না"
- সব ঠিক → user-কে return করো, যাতে সাথে সাথে কাজে লাগানো যায়

`abort(redirect(...))` route-টাকে ওখানেই থামিয়ে redirect পাঠিয়ে দেয়। তাই প্রতিটা route-এ আলাদা করে if লিখতে হয় না।
--- do
1. Below `current_user()`, write `require(role)`: no user → `abort(redirect(url_for("login")))`; `user.role != role` → `abort(403)`; otherwise return the user
2. Make `require("admin")` the first line of `admin()`
--- do.bn
১. `current_user()`-এর নিচে `require(role)` লেখো: user না থাকলে `abort(redirect(url_for("login")))`; `user.role != role` হলে `abort(403)`; নাহলে user return করো
২. `admin()`-এর প্রথম line হোক `require("admin")`
--- hint
401/redirect means "who are you?", 403 means "I know who you are, and no". || Redirect মানে "আগে বলো তুমি কে?", 403 মানে "জানি তুমি কে, তবু না"।
--- edit app.py
<<<<
    return make_user(row)
====
    return make_user(row)


def require(role):
    """Return the logged-in user, or stop the request."""
    user = current_user()
    if user is None:
        abort(redirect(url_for("login")))
    if user.role != role:
        abort(403)
    return user
>>>>
<<<<
def admin():
====
def admin():
    require("admin")
>>>>
--- check A student gets 403 || Student গেলে 403
make("rafi")
assert enter("rafi").get("/admin").status == 403
--- check A stranger is sent to login || অচেনা কেউ গেলে login-এ যায়
page = Browser().get("/admin")
assert page.status == 302 and page.location == "/login"
--- check The admin gets in || Admin ঢুকতে পারে
assert enter("admin").get("/admin").status == 200

=== p5-03 || Approve someone || একজনকে approve করো
file: app.py
open: /admin
--- teach
Approving changes data, so it is a POST. Which person? Put the id in the address:

```
@app.post("/admin/users/<int:user_id>/approved")
```

`<int:...>` accepts only numbers and gives you a real `int`. In the template, every person gets a small form of their own, with their own id in `action`.
--- teach.bn
Approve করা মানে data বদলানো, তাই POST। কিন্তু কাকে? id-টা address-এর ভেতরে দিয়ে দাও:

```
@app.post("/admin/users/<int:user_id>/approved")
```

`<int:...>` শুধু number নেয়, আর তোমাকে দেয় আসল `int`। কেউ `/admin/users/abc/approved` লিখলে Flask নিজেই 404 দিয়ে দেবে, তোমার code পর্যন্ত আসবেই না।

Template-এ প্রতিটা মানুষের পাশে তার নিজের একটা ছোট form থাকবে, `action`-এ তার নিজের id। দশজন থাকলে দশটা form। শুনতে বেশি লাগে, কিন্তু loop তো একটাই!
--- do
1. Write `decide_user(user_id)` on that address: require the admin, set the status to `approved`, redirect to `admin`
2. In each `<li>`, add a POST form with an `Approve` button that posts to `/admin/users/{{ person.id }}/approved`

Approve tania, log out, and log in as her.
--- do.bn
১. ওই address-এ `decide_user(user_id)` লেখো: admin লাগবে, status করবে `approved`, তারপর `admin`-এ redirect
২. প্রতিটা `<li>`-তে একটা POST form দাও, `Approve` button সহ, যেটা `/admin/users/{{ person.id }}/approved`-এ যায়

tania-কে approve করো, logout করো, তারপর tania হয়ে login করে দেখো।
--- append static/style.css
nav form { margin-left: auto; }
li form, li button { display: inline-block; margin: 2px 4px; }
--- hint
UPDATE users SET status = 'approved' WHERE id = ?. Forgetting WHERE would approve the whole school. || UPDATE users SET status = 'approved' WHERE id = ?। WHERE ভুলে গেলে পুরো স্কুল approve হয়ে যাবে।
--- add app.py
@app.post("/admin/users/<int:user_id>/approved")
def decide_user(user_id):
    require("admin")
    with get_db() as db:
        db.execute("UPDATE users SET status = 'approved' WHERE id = ?", (user_id,))
    return redirect(url_for("admin"))
--- edit templates/admin.html
<<<<
  <li>{{ person.name }} ({{ person.role }})</li>
====
  <li>
    {{ person.name }} ({{ person.role }})
    <form method="post" action="/admin/users/{{ person.id }}/approved"><button>Approve</button></form>
  </li>
>>>>
--- check Approving lets that person in || Approve করলে সে ঢুকতে পারে
uid = make("tania", status="pending")
b = enter("admin")
assert f"/admin/users/{uid}/approved" in b.get("/admin").raw, "No form with her id. || ওর id সহ কোনো form নেই।"
b.post(f"/admin/users/{uid}/approved")
assert "hello tania" in enter("tania").get("/")
--- check Only that one person changes || শুধু ওই একজনই বদলায়
a, b = make("tania", status="pending"), make("omar", status="pending")
enter("admin").post(f"/admin/users/{a}/approved")
assert one("SELECT status FROM users WHERE name = 'omar'") == "pending"
--- check A student cannot approve || Student approve করতে পারে না
uid = make("tania", status="pending"); make("rafi")
assert enter("rafi").post(f"/admin/users/{uid}/approved").status == 403
assert one("SELECT status FROM users WHERE name = 'tania'") == "pending"

=== p5-04 || Approve or reject || হ্যাঁ অথবা না
file: app.py
open: /admin
--- teach
Rejecting is the same work with another word. So make the word part of the address: `/admin/users/<int:user_id>/<decision>`.

But now a visitor chooses that word. Someone could post `/admin/users/5/banana`, and "banana" would become a status. Only accept words you know, everything else is a 404.

One more guard: add `AND status = 'pending'` to the UPDATE. Then a decision can be made only once.
--- teach.bn
Reject করা মানে একই কাজ, শুধু শব্দটা আলাদা। তাহলে শব্দটাকেই address-এর অংশ বানাও: `/admin/users/<int:user_id>/<decision>`।

কিন্তু এখন সেই শব্দটা আসছে বাইরে থেকে। কেউ `/admin/users/5/banana` পাঠালে status হয়ে যাবে "banana"! তাই শুধু চেনা শব্দ নাও, বাকি সব 404।

আরেকটা guard: UPDATE-এ `AND status = 'pending'` জুড়ে দাও। তাহলে একটা সিদ্ধান্ত একবারই নেওয়া যাবে। "এক কাজ দুইবার হবে না", project-এর এই নিয়মটা coin-এর সময় খুব জরুরি হয়ে উঠবে।
--- do
1. Change the route to use `<decision>`. If it is not `approved` or `rejected`, `abort(404)`
2. Write the decision with `?`, only where the status is still `pending`
3. Add a second form with a `Reject` button
--- do.bn
১. Route-এ `<decision>` ব্যবহার করো। `approved` বা `rejected` না হলে `abort(404)`
২. `?` দিয়ে decision-টা লেখো, আর শুধু যখন status এখনো `pending`
৩. `Reject` button সহ আরেকটা form দাও
--- hint
Two question marks now: (decision, user_id), in that order. || এখন দুইটা question mark: (decision, user_id), এই ক্রমে।
--- edit app.py
<<<<
@app.post("/admin/users/<int:user_id>/approved")
def decide_user(user_id):
    require("admin")
    with get_db() as db:
        db.execute("UPDATE users SET status = 'approved' WHERE id = ?", (user_id,))
====
@app.post("/admin/users/<int:user_id>/<decision>")
def decide_user(user_id, decision):
    require("admin")
    if decision not in ("approved", "rejected"):
        abort(404)
    with get_db() as db:
        db.execute("UPDATE users SET status = ? WHERE id = ? AND status = 'pending'", (decision, user_id))
>>>>
--- edit templates/admin.html
<<<<
<button>Approve</button></form>
====
<button>Approve</button></form>
    <form method="post" action="/admin/users/{{ person.id }}/rejected"><button>Reject</button></form>
>>>>
--- check Rejecting works || Reject কাজ করে
uid = make("tania", status="pending")
enter("admin").post(f"/admin/users/{uid}/rejected")
assert one("SELECT status FROM users WHERE name = 'tania'") == "rejected"
--- check Unknown words are refused || অচেনা শব্দ নেয় না
uid = make("tania", status="pending")
assert enter("admin").post(f"/admin/users/{uid}/banana").status == 404
--- check A decision cannot be changed later || সিদ্ধান্ত পরে বদলানো যায় না
uid = make("tania", status="pending")
b = enter("admin")
b.post(f"/admin/users/{uid}/rejected"); b.post(f"/admin/users/{uid}/approved")
assert one("SELECT status FROM users WHERE name = 'tania'") == "rejected"

=== p5-05 || Meet HTMX || HTMX-এর সাথে পরিচয়
file: templates/admin.html
open: /admin
viz: swap
--- teach
Click Approve and the whole page is thrown away and loaded again, just to remove one line. With 50 people you lose your place every time.

**HTMX** is a small script that gives HTML new powers. No JavaScript from you:

- `hx-post="/address"`: when clicked, send this request in the background
- `hx-target`: which element to change
- `hx-swap`: how to change it

First use only `hx-post` and look at the funny result. Then you will know what the other two are for.
--- teach.bn
Approve চাপলে পুরো page-টা ফেলে দিয়ে আবার নতুন করে আনা হচ্ছে, শুধু একটা line সরাতে! ৫০ জনের list-এ ৩০ নম্বরকে approve করলে আবার একদম উপরে চলে যাবে। বিরক্তিকর।

**HTMX** হলো ছোট্ট একটা script, যেটা HTML-কে বাড়তি ক্ষমতা দেয়। তোমাকে এক line-ও JavaScript লিখতে হবে না:

- `hx-post="/address"`: click করলে পেছনে পেছনে এই request পাঠাও
- `hx-target`: কোন জিনিসটা বদলাবে
- `hx-swap`: কীভাবে বদলাবে

ঘরের একটা বাল্ব ফিউজ হলে তুমি পুরো বাড়ি ভেঙে নতুন করে বানাও না, শুধু বাল্বটা বদলাও। HTMX ঠিক তাই করে।

আগে শুধু `hx-post` দিয়ে মজার কাণ্ডটা দেখো। তাহলে বাকি দুইটা কেন লাগে, নিজেই বুঝবে।
--- do
1. In the `<head>` of `base.html`, load the script: `<script src="{{ url_for('static', filename='htmx.min.js') }}"></script>`. I put the file in `static` for you
2. In `admin.html`, replace both forms with plain buttons: `<button hx-post="/admin/users/{{ person.id }}/approved">Approve</button>`, and the same for reject

Now click Approve.
--- do.bn
১. `base.html`-এর `<head>`-এ script-টা আনো: `<script src="{{ url_for('static', filename='htmx.min.js') }}"></script>`। file-টা আমি `static`-এ রেখে দিয়েছি
২. `admin.html`-এ দুইটা form সরিয়ে শুধু button দাও: `<button hx-post="/admin/users/{{ person.id }}/approved">Approve</button>`, reject-এর জন্যও একইভাবে

এবার Approve চাপো।
--- hint
No form tags remain in admin.html. The button carries hx-post itself. || admin.html-এ আর কোনো form tag থাকবে না। hx-post বসবে button-এর গায়েই।
--- ask The whole page appeared **inside the button**. Why? || পুরো page-টা **button-এর ভেতরে** ঢুকে গেল। কেন?
- HTMX is broken || HTMX নষ্ট
* The server sent a full page, and HTMX puts the answer inside the clicked element by default || Server পুরো page পাঠিয়েছে, আর HTMX না বললে উত্তরটা click করা জিনিসের ভেতরেই বসায়
- The button needs a form || Button-এর form লাগবে
> So two things must change: send back less, and say where it goes. That is the next step. || তাই দুইটা জিনিস বদলাতে হবে: কম পাঠাও, আর কোথায় বসবে বলে দাও। পরের step-এ সেটাই।
--- edit templates/base.html
<<<<
</head>
====
  <script src="{{ url_for('static', filename='htmx.min.js') }}"></script>
</head>
>>>>
--- edit templates/admin.html
<<<<
    <form method="post" action="/admin/users/{{ person.id }}/approved"><button>Approve</button></form>
    <form method="post" action="/admin/users/{{ person.id }}/rejected"><button>Reject</button></form>
====
    <button hx-post="/admin/users/{{ person.id }}/approved">Approve</button>
    <button hx-post="/admin/users/{{ person.id }}/rejected">Reject</button>
>>>>
--- check HTMX is loaded on every page || সব page-এ HTMX আছে
assert "htmx" in Browser().get("/login").raw
--- check The buttons use `hx-post` || Button-এ `hx-post` আছে
uid = make("tania", status="pending")
raw = enter("admin").get("/admin").raw
assert f'hx-post="/admin/users/{uid}/approved"' in raw and f'hx-post="/admin/users/{uid}/rejected"' in raw
assert "action=\"/admin/users" not in raw

=== p5-06 || Send back only a crumb || শুধু একটা টুকরা ফেরত দাও
file: app.py
open: /admin
--- teach
An HTMX answer is a **piece** of HTML, not a page. Here the piece is one new `<li>` that replaces the old one:

- the route returns `f"<li>User {decision}.</li>"`
- `hx-target="closest li"`: the `<li>` around this button
- `hx-swap="outerHTML"`: replace the whole element, not just its inside

Is that f-string safe? Yes, `decision` can only be one of two words you chose yourself. If you wanted to print the person's name here, you would use a template.
--- teach.bn
HTMX-এর উত্তর পুরো page না, HTML-এর একটা **টুকরা**। এখানে সেই টুকরা হলো নতুন একটা `<li>`, যেটা পুরোনোটার জায়গায় বসবে:

- route return করবে `f"<li>User {decision}.</li>"`
- `hx-target="closest li"`: এই button-টা যে `<li>`-র ভেতরে আছে, সেটা
- `hx-swap="outerHTML"`: শুধু ভেতরটা না, পুরো জিনিসটাই বদলে দাও

একটু আগে বলেছিলাম f-string-এ HTML বানাবে না। এখানে কেন চলছে? কারণ `decision` শুধু দুইটা শব্দের একটা হতে পারে, আর দুইটাই তুমি ঠিক করে দিয়েছ। মানুষের নাম দেখাতে চাইলে কিন্তু template লাগত।

**What happened** tabে উত্তরের সাইজটা দেখো। হাজার অক্ষরের জায়গায় মাত্র কয়েকটা।
--- do
1. Make `decide_user` return that small `<li>` instead of redirecting
2. Add `hx-target="closest li"` and `hx-swap="outerHTML"` to both buttons
--- do.bn
১. `decide_user` redirect না করে ওই ছোট `<li>` return করুক
২. দুই button-এই `hx-target="closest li"` আর `hx-swap="outerHTML"` দাও
--- hint
You can also write hx-target and hx-swap once, on the <ul>. Children inherit them. || hx-target আর hx-swap চাইলে একবারই <ul>-এ লিখতে পারো। ভেতরের সবাই সেটা পেয়ে যায়, inheritance-এর মতোই।
--- edit app.py
<<<<
WHERE id = ? AND status = 'pending'", (decision, user_id))
    return redirect(url_for("admin"))
====
WHERE id = ? AND status = 'pending'", (decision, user_id))
    return f"<li>User {decision}.</li>"
>>>>
--- edit templates/admin.html
<<<<
<ul>
====
<ul hx-target="closest li" hx-swap="outerHTML">
>>>>
--- check The answer is a small piece, not a page || উত্তরটা একটা ছোট টুকরা, page না
uid = make("tania", status="pending")
page = enter("admin").post(f"/admin/users/{uid}/approved", htmx=True)
assert page.status == 200 and "<li>" in page.raw and "<html" not in page.raw
--- check The page says where the piece goes || টুকরাটা কোথায় বসবে, page-এ বলা আছে
make("tania", status="pending")
raw = enter("admin").get("/admin").raw
assert re.search(r"hx-target=[\"']closest li", raw) and re.search(r"hx-swap=[\"']outerHTML", raw)

=== p5-07 || Is that name free? || নামটা কি খালি আছে?
file: templates/signup.html
open: /signup
--- teach
HTMX can also react while someone types. On the signup page we tell people early whether their name is taken:

- `hx-get="/check-name"`: ask this address, and send the input's own value along
- `hx-trigger="keyup changed delay:300ms"`: wait until they pause typing
- `hx-target="#name-note"`: put the answer in the element with that id

With GET the value arrives in `request.args`, not `request.form`. This is a comfort for people. The real protection is still `UNIQUE` in the table.
--- teach.bn
মানুষ type করতে করতেও HTMX কাজ করতে পারে। Signup page-এ আগেভাগেই বলে দিই নামটা কেউ নিয়েছে কি না, Gmail যেমন করে:

- `hx-get="/check-name"`: এই address-এ জিজ্ঞেস করো, input-এ যা লেখা আছে সেটা সাথে নিয়ে যাও
- `hx-trigger="keyup changed delay:300ms"`: type করা একটু থামলে তবে পাঠাও, নাহলে প্রতিটা অক্ষরে একটা করে request যাবে
- `hx-target="#name-note"`: ওই id-র জায়গায় উত্তরটা বসাও

GET-এ value আসে `request.args`-এ, `request.form`-এ না। কারণ GET-এর data থাকে address-এ, মনে আছে তো?

আর হ্যাঁ, এটা শুধু মানুষের আরামের জন্য। আসল guard এখনো table-এর `UNIQUE`।
--- do
1. Add `check_name()` for `/check-name`: read `request.args.get("name", "").strip()`, look it up, return `That name is taken.` or `That name is free.`
2. On the name input in `signup.html`, add the three `hx-` attributes, and put `<small id="name-note"></small>` below the label

Type `rafi` slowly.
--- do.bn
১. `/check-name` এর জন্য `check_name()` লেখো: `request.args.get("name", "").strip()` পড়ো, খুঁজে দেখো, তারপর `That name is taken.` বা `That name is free.` return করো
২. `signup.html`-এর name input-এ তিনটা `hx-` attribute দাও, আর label-এর নিচে `<small id="name-note"></small>` রাখো

আস্তে আস্তে `rafi` type করে দেখো।
--- hint
row = ...fetchone(), then: return "That name is taken." if row else "That name is free." || row = ...fetchone(), তারপর: return "That name is taken." if row else "That name is free."
--- add app.py
@app.route("/check-name")
def check_name():
    name = request.args.get("name", "").strip()
    row = get_db().execute("SELECT id FROM users WHERE name = ?", (name,)).fetchone()
    return "That name is taken." if row else "That name is free."
--- edit templates/signup.html
<<<<
  <label>Name <input name="name"></label>
====
  <label>Name
    <input name="name" hx-get="/check-name" hx-trigger="keyup changed delay:300ms" hx-target="#name-note">
  </label>
  <small id="name-note"></small>
>>>>
--- check The route knows taken and free names || কোন নাম নেওয়া, কোনটা খালি, route জানে
make("rafi")
assert "taken" in Browser().get("/check-name", name="rafi") and "free" in Browser().get("/check-name", name="zara")
--- check The input asks while you type || type করলে input জিজ্ঞেস করে
raw = Browser().get("/signup").raw
assert 'hx-get="/check-name"' in raw and 'hx-target="#name-note"' in raw and 'id="name-note"' in raw
