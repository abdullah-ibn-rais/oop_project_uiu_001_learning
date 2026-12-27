# Forms: the visitor talks back || Form: এবার ব্যবহারকারী কথা বলবে
> Read what a person types and answer it. || কেউ কিছু লিখলে সেটা পড়ো, আর উত্তর দাও।

## Build a login form || Login form বানাও

=== a2-01 || A new page || নতুন একটা page
open: /login
--- teach
You have done this before: a template with the frame, and a route that renders it. No new idea here, so both at once.
--- teach.bn
এটা তুমি আগেও করেছ: frame সহ একটা template, আর সেটা দেখানোর একটা route। নতুন কিছু নেই, তাই দুইটা একসাথে।
--- do
1. `login.html`: the frame, with `<h1>Log in</h1>` in the block
2. `login()` for `/login` that renders it
--- do.bn
১. `login.html`: frame, block-এ `<h1>Log in</h1>`
২. `/login` এর জন্য `login()`, যেটা এটা render করে
--- hint
Look at about.html and about() if you forgot. || ভুলে গেলে about.html আর about() দেখে নাও।
--- write templates/login.html
{% extends "base.html" %}

{% block content %}
<h1>Log in</h1>
{% endblock %}
--- add app.py
@app.route("/login")
def login():
    return render_template("login.html")
--- check `/login` opens inside the frame || `/login` ফ্রেমসহ খোলে
page = Browser().get("/login")
assert "log in" in page and "<nav>" in page.raw

=== a2-02 || A box to type in || লেখার ঘর
file: templates/login.html
open: /login
--- teach
`<form>` collects what people type. `<input>` is one box, and it has no closing tag. The word in `<label>` tells people what to type. With the input **inside** the label, clicking the word also jumps into the box.
--- teach.bn
মানুষ যা লেখে, `<form>` সেটা জড়ো করে। `<input>` একটা লেখার ঘর, এর closing tag নেই। কী লিখতে হবে সেটা বলে `<label>`। Input-টা label-এর **ভেতরে** রাখলে শব্দটায় click করলেও ঘরে চলে যায়।
--- do
Under the heading:

```
<form>
  <label>Name <input></label>
</form>
```
--- do.bn
heading-এর নিচে:

```
<form>
  <label>Name <input></label>
</form>
```
--- hint
All of it stays inside the content block. || সবটাই content block-এর ভেতরে।
--- edit templates/login.html
<<<<
<h1>Log in</h1>
====
<h1>Log in</h1>
<form>
  <label>Name <input></label>
</form>
>>>>
--- check There is a form with an input || Input সহ একটা form আছে
raw = Browser().get("/login").raw
assert re.search(r"<form[^>]*>.*<input.*</form>", raw, re.S)

=== a2-03 || A button to send || পাঠানোর button
file: templates/login.html
open: /login
--- teach
A `<button>` inside a form sends that form. Outside of it, the button does nothing.
--- teach.bn
Form-এর ভেতরের `<button>` চাপলে form-টা চলে যায়। বাইরে থাকলে চাপলেও কিছু হয় না।
--- do
Add `<button>Log in</button>` below the label. Then type a name in the browser and press it.
--- do.bn
label-এর নিচে `<button>Log in</button>` দাও। তারপর browser-এ একটা নাম লিখে সেটা চাপো।
--- hint
Before </form>. || </form>-এর আগে।
--- edit templates/login.html
<<<<
<input></label>
====
<input></label>
  <button>Log in</button>
>>>>
--- check The button is in the form || Button-টা form-এর ভেতরে
assert re.search(r"<button[^>]*>.*</button>\s*</form>", Browser().get("/login").raw, re.S)
--- seen You sent the form || Form-টা পাঠিয়েছ
GET /login* 200

=== a2-04 || Name the box || ঘরটার নাম দাও
file: templates/login.html
open: /login
viz: formdict
--- teach
The address became `/login` with nothing useful behind it. Your name was not sent! A browser sends only inputs that have a `name`. That word is the **key**, and what people type is the **value**. A dictionary, just like in Python.
--- teach.bn
address হলো শুধু `/login`, কাজের কিছুই গেল না। তোমার নামটা পাঠানোই হয়নি! যে input-এর `name` আছে, browser শুধু সেটাই পাঠায়। ওই শব্দটা **key**, মানুষ যা লেখে সেটা **value**। হুবহু Python-এর dictionary।
--- do
Make it `<input name="name">`. Submit the form again and read the address.
--- do.bn
করো `<input name="name">`। আবার form পাঠাও, আর address-টা পড়ো।
--- hint
The first name is the attribute, the second is your key. || প্রথম name হলো attribute, দ্বিতীয়টা তোমার key।
--- edit templates/login.html
<<<<
<input>
====
<input name="name">
>>>>
--- check The input has a name || Input-এর নাম আছে
assert re.search(r"<input[^>]*\bname=[\"']name[\"']", Browser().get("/login").raw)
--- seen The name travelled in the address || নামটা address-এ চলে গেছে
GET /login?name=* 200

## GET asks, POST sends || GET চায়, POST পাঠায়

=== a2-05 || Hide it from the address || address থেকে লুকাও
file: templates/login.html
open: /login
--- teach
`?name=Rafi` is visible to everyone and stays in the history. Imagine a password there.

**GET** means "give me", and its data sits in the address. **POST** means "take this", and its data travels inside the request. A postcard and an envelope.
--- teach.bn
`?name=Rafi` সবাই দেখতে পায়, history-তেও থেকে যায়। ওখানে password থাকলে কী হতো ভাবো।

**GET** মানে "দাও", তার data থাকে address-এ। **POST** মানে "নাও", তার data যায় request-এর ভেতরে। একটা পোস্টকার্ড, আরেকটা খাম।
--- do
Change the tag to `<form method="post">` and submit. It breaks. Read the number.
--- do.bn
Tag-টা করো `<form method="post">`, তারপর পাঠাও। এটা ভাঙবে। number-টা পড়ো।
--- hint
Only the opening tag changes. || শুধু শুরুর tag বদলাবে।
--- ask 405 is not 404. What is the difference? || 405 আর 404 এক না। তফাত কী?
* 405: right address, but this way of asking is not allowed || 405: address ঠিক, কিন্তু এভাবে চাওয়া যাবে না
- 405 means the server is off || 405 মানে server বন্ধ
> Your route exists, but by default a route accepts only GET. || Route-টা আছে, কিন্তু না বললে route শুধু GET নেয়।
--- edit templates/login.html
<<<<
<form>
====
<form method="post">
>>>>
--- check The form posts || Form POST করে
assert re.search(r"<form[^>]*method=[\"']post", Browser().get("/login").raw, re.I)
--- seen POST was refused with 405 || POST ফিরিয়ে দিয়েছে, 405
POST /login 405 name=Rafi

=== a2-06 || Accept both || দুইটাই নাও
open: /login
--- teach
One address, two jobs: GET shows the form, POST receives it. `methods` is a list of what you accept.
--- teach.bn
এক address, দুই কাজ: GET এলে form দেখাও, POST এলে সেটা হাতে নাও। কী কী নেবে, `methods` হলো তার list।
--- do
Change the label: `@app.route("/login", methods=["GET", "POST"])`. Submit again.
--- do.bn
label-টা করো: `@app.route("/login", methods=["GET", "POST"])`। আবার পাঠাও।
--- hint
methods, with an s, even for one. || methods, শেষে s, একটা হলেও।
--- edit app.py
<<<<
@app.route("/login")
====
@app.route("/login", methods=["GET", "POST"])
>>>>
--- check Both ways work || দুইভাবেই চলে
assert Browser().get("/login").status == 200 and Browser().post("/login", name="x").status == 200

=== a2-07 || Which one is it? || কোনটা এলো?
open: /login
--- teach
No error, but you just see the empty form again, because both do the same. Flask's `request` object describes the question you are answering right now. `request.method` is `"GET"` or `"POST"`.
--- teach.bn
Error নেই, কিন্তু আবার সেই ফাঁকা form, কারণ দুইটাতেই একই কাজ হচ্ছে। Flask-এর `request` object-এ থাকে এই মুহূর্তের প্রশ্নটার সব খবর। `request.method` হয় `"GET"` নয় `"POST"`।
--- do
1. Import `request` too
2. At the top of `login()`: if `request.method == "POST"`, return `"Got it"`
--- do.bn
১. `request`-ও import করো
২. `login()`-এর শুরুতে: `request.method == "POST"` হলে `"Got it"` return করো
--- hint
The old return stays below, for GET. || আগের return নিচে থাকবে, GET-এর জন্য।
--- edit app.py
<<<<
import Flask, render_template
====
import Flask, render_template, request
>>>>
<<<<
def login():
====
def login():
    if request.method == "POST":
        return "Got it"
>>>>
--- check POST gets a different answer || POST আলাদা উত্তর পায়
assert "got it" in Browser().post("/login", name="x") and "<form" in Browser().get("/login").raw

=== a2-08 || Open the envelope || খামটা খোলো
open: /login
--- teach
`request.form` is the dictionary of what was typed. The key is the `name` from your HTML. That word is the bridge between the two files.
--- teach.bn
যা লেখা হয়েছে, তার dictionary হলো `request.form`। Key হলো তোমার HTML-এর `name`। ওই শব্দটাই দুই file-এর মাঝের সেতু।
--- do
In the POST part, store it: `name = request.form["name"]`, and return `f"Hello {name}"` instead of `"Got it"`.
--- do.bn
POST-এর অংশে লেখো `name = request.form["name"]`, আর `"Got it"`-এর বদলে `f"Hello {name}"` return করো।
--- hint
Square brackets, because it is a dictionary. || Dictionary, তাই square bracket [ ]।
--- edit app.py
<<<<
        return "Got it"
====
        name = request.form["name"]
        return f"Hello {name}"
>>>>
--- check It greets the typed name || যে নাম লেখা, তাকেই ডাকে
assert "hello rafi" in Browser().post("/login", name="Rafi") and "hello zara" in Browser().post("/login", name="Zara")

=== > a2-09 || Break the bridge || সেতুটা ভাঙো
open: /login
crash: yes
--- teach
What if the two words are not the same?
--- teach.bn
দুই পাশের শব্দ না মিললে কী হয়?
--- do
In Python only, write `request.form["username"]`. Submit the form and read the error.
--- do.bn
শুধু Python-এ লেখো `request.form["username"]`। Form পাঠিয়ে error পড়ো।
--- hint
Leave login.html as it is. || login.html যেমন আছে থাকুক।
--- edit app.py
<<<<
request.form["name"]
====
request.form["username"]
>>>>
--- seen The form was refused with 400 || Form ফিরিয়ে দিয়েছে, 400
POST /login 400 name=Rafi

=== > a2-10 || Repair the bridge || সেতু মেরামত
open: /login
--- teach
**400 Bad Request**: "you didn't send what I need". When you see a 400 after a form, compare the word in the HTML with the word in Python.
--- teach.bn
**400 Bad Request**: "যা লাগবে, তা তো পাঠাওনি"। Form-এর পরে 400 দেখলেই HTML-এর শব্দ আর Python-এর শব্দ মিলিয়ে দেখবে।
--- do
Make it `"name"` again.
--- do.bn
আবার `"name"` করে দাও।
--- hint
Same word on both sides. || দুই পাশে একই শব্দ।
--- edit app.py
<<<<
request.form["username"]
====
request.form["name"]
>>>>
--- check The greeting is back || আবার নাম ধরে ডাকে
assert "hello rafi" in Browser().post("/login", name="Rafi")

## Never trust typed text || type করা লেখাকে বিশ্বাস কোরো না

=== a2-11 || Attack your own site || নিজের site-এ আক্রমণ করো
open: /login
--- teach
You are the attacker now. A stranger can type anything, even HTML.
--- teach.bn
এবার তুমি আক্রমণকারী। অচেনা মানুষ যা খুশি লিখতে পারে, HTML-ও।
--- do
Log in with this as the name: `<h1>BIG</h1>`
--- do.bn
নামের ঘরে এটা লিখে login করো: `<h1>BIG</h1>`
--- hint
No code to write. Only the browser. || কোনো code লিখতে হবে না, শুধু browser-এ।
--- seen You sent HTML as a name || নামের জায়গায় HTML পাঠিয়েছ
POST /login 200 name:=<h1>BIG</h1>

=== a2-12 || A page for the welcome || Welcome-এর জন্য page
file: templates/welcome.html
open: /login
--- teach
Your site obeyed a stranger! With a `<script>` they could steal accounts. This is called **XSS**. Templates protect you: `{{ name }}` turns `<` into harmless text.
--- teach.bn
তোমার site একজন অচেনা মানুষের কথা মেনে নিল! `<script>` দিলে সে অন্যের account চুরি করতে পারত। এর নাম **XSS**। Template তোমাকে বাঁচায়: `{{ name }}`-এ `<` চিহ্নটা নিরীহ লেখা হয়ে যায়।
--- do
Write `welcome.html`: the frame, with `<h1>Hello {{ name }}</h1>` in the block.
--- do.bn
`welcome.html` লেখো: frame, block-এ `<h1>Hello {{ name }}</h1>`।
--- hint
The same shape as about.html. || about.html-এর মতোই।
--- write templates/welcome.html
{% extends "base.html" %}

{% block content %}
<h1>Hello {{ name }}</h1>
{% endblock %}
--- check The template is ready || Template তৈরি
with app.test_request_context():
    assert "Hello Zara" in flask.render_template("welcome.html", name="Zara")

=== a2-13 || Use it, then attack again || ব্যবহার করো, আবার আক্রমণ করো
open: /login
--- teach
The rule for the rest of your life: typed text goes through a template, never through an f-string that becomes a page.
--- teach.bn
সারাজীবনের নিয়ম: মানুষের লেখা জিনিস দেখাবে template দিয়ে, কখনো f-string দিয়ে page বানিয়ে না।
--- do
Instead of the f-string, return `render_template("welcome.html", name=name)`. Try `<h1>BIG</h1>` again.
--- do.bn
f-string-এর বদলে `render_template("welcome.html", name=name)` return করো। আবার `<h1>BIG</h1>` দিয়ে দেখো।
--- hint
Only the return line in the POST part changes. || শুধু POST-এর return line-টা বদলাবে।
--- edit app.py
<<<<
        name = request.form["name"]
        return f"Hello {name}"
====
        name = request.form["name"]
        return render_template("welcome.html", name=name)
>>>>
--- check HTML is shown as plain text || HTML এখন সাধারণ লেখা
page = Browser().post("/login", name="<b>x</b>")
assert "&lt;b&gt;" in page.raw and "hello rafi" in Browser().post("/login", name="Rafi")

## Who are you? || তুমি কে?

=== a2-14 || A choice || বেছে নেওয়ার ঘর
file: templates/login.html
open: /login
--- teach
`<select>` is a box with fixed choices, one `<option>` each. It is sent like an input: its `name` is the key, the chosen option is the value.

Yes, anyone can pick admin. You will close that hole in Part 4.
--- teach.bn
`<select>` হলো ঠিক করা কয়েকটা থেকে বেছে নেওয়ার ঘর, প্রতিটা একটা `<option>`। Input-এর মতোই যায়: `name` হলো key, যেটা বাছল সেটা value।

হ্যাঁ, এখন যে কেউ admin হতে পারে। এই ফাঁক Part 4-এ বন্ধ করবে।
--- do
Between the label and the button:

```
  <label>I am a
    <select name="role">
      <option>student</option>
      <option>vendor</option>
      <option>admin</option>
    </select>
  </label>
```
--- do.bn
label আর button-এর মাঝে:

```
  <label>I am a
    <select name="role">
      <option>student</option>
      <option>vendor</option>
      <option>admin</option>
    </select>
  </label>
```
--- hint
The name goes on select, not on the options. || name বসবে select-এ, option-এ না।
--- edit templates/login.html
<<<<
  <button>
====
  <label>I am a
    <select name="role">
      <option>student</option>
      <option>vendor</option>
      <option>admin</option>
    </select>
  </label>
  <button>
>>>>
--- check All three roles can be chosen || তিনটা role-ই বাছা যায়
raw = Browser().get("/login").raw
assert re.search(r"<select[^>]*name=[\"']role", raw) and all(f"<option>{r}" in raw for r in ("student", "vendor", "admin"))

=== a2-15 || Read the choice || পছন্দটা পড়ো
open: /login
--- teach
Same bridge, second key.
--- teach.bn
একই সেতু, আরেকটা key।
--- do
Under the `name` line write `role = request.form["role"]`, and send `role=role` to the template too.
--- do.bn
`name`-এর line-এর নিচে লেখো `role = request.form["role"]`, আর template-কে `role=role`-ও পাঠাও।
--- hint
render_template("welcome.html", name=name, role=role) || render_template("welcome.html", name=name, role=role)
--- edit app.py
<<<<
        return render_template("welcome.html", name=name)
====
        role = request.form["role"]
        return render_template("welcome.html", name=name, role=role)
>>>>
--- check The role is read and sent || role পড়া আর পাঠানো হচ্ছে
assert Browser().post("/login", name="Rafi", role="vendor").status == 200
assert Browser().post("/login", name="Rafi").status == 400, "role is not read from the form. || form থেকে role পড়া হচ্ছে না।"

=== a2-16 || Say it out loud || এবার বলে দাও
file: templates/welcome.html
open: /login
--- teach
The template already has `role`. It only has to print it.
--- teach.bn
Template-এর হাতে `role` আছেই। শুধু ছাপালেই হলো।
--- do
Heading: `Hello {{ name }}, you are {{ role }}`
--- do.bn
heading: `Hello {{ name }}, you are {{ role }}`
--- hint
Mind the comma and the spaces. || comma আর space খেয়াল করো।
--- edit templates/welcome.html
<<<<
Hello {{ name }}
====
Hello {{ name }}, you are {{ role }}
>>>>
--- check It says name and role || নাম আর role দুইটাই বলে
assert "hello karim, you are vendor" in Browser().post("/login", name="Karim", role="vendor")

## Say no politely || ভদ্রভাবে না বলো

=== a2-17 || Send nothing || কিছু না লিখে পাঠাও
open: /login
--- teach
What does your site say to someone without a name?
--- teach.bn
নাম ছাড়া কেউ এলে তোমার site কী বলে?
--- do
Submit the form with an empty name.
--- do.bn
নাম ফাঁকা রেখেই form পাঠাও।
--- hint
Just press the button. || শুধু button চাপো।
--- seen You sent an empty name || ফাঁকা নাম পাঠিয়েছ
POST /login 200 name:= role=student

=== a2-18 || Room for a message || message-এর জায়গা
open: /login
--- teach
"Hello , you are student". Silly. We need a message for the form page. `error = None` means "nothing is wrong so far". The template always receives it.
--- teach.bn
"Hello , you are student"। হাস্যকর। Form-এর page-এ একটা message দেখাতে হবে। `error = None` মানে "এখন পর্যন্ত সব ঠিক"। Template এটা সবসময় পাবে।
--- do
1. First line in `login()`: `error = None`
2. The last return: `render_template("login.html", error=error)`
--- do.bn
১. `login()`-এর প্রথম line: `error = None`
২. শেষের return: `render_template("login.html", error=error)`
--- hint
error = None goes above the if. || error = None বসবে if-এর উপরে।
--- edit app.py
<<<<
def login():
====
def login():
    error = None
>>>>
<<<<
    return render_template("login.html")
====
    return render_template("login.html", error=error)
>>>>
--- check `login()` sends `error` || `login()` থেকে `error` যাচ্ছে
assert re.search(r"error\s*=\s*None", code("app.py")) and re.search(r"login\.html[\"'],\s*error=error", code("app.py")) and Browser().get("/login").status == 200

=== a2-19 || Show it when there is one || থাকলে তবেই দেখাও
file: templates/login.html
open: /login
--- teach
`{% if error %}` without any comparison asks "is there something?". `None` and empty text count as no.
--- teach.bn
কোনো তুলনা ছাড়া `{% if error %}` মানে "কিছু আছে?" `None` আর ফাঁকা লেখা মানে নেই।
--- do
Under the heading:

```
{% if error %}
<p class="error">{{ error }}</p>
{% endif %}
```
--- do.bn
heading-এর নিচে:

```
{% if error %}
<p class="error">{{ error }}</p>
{% endif %}
```
--- hint
class="error" is a name for CSS. You use it soon. || class="error" হলো CSS-এর জন্য একটা নাম। একটু পরেই লাগবে।
--- edit templates/login.html
<<<<
<h1>Log in</h1>
====
<h1>Log in</h1>
{% if error %}
<p class="error">{{ error }}</p>
{% endif %}
>>>>
--- check The message appears only when needed || দরকার হলেই message আসে
with app.test_request_context():
    assert "Oops" in flask.render_template("login.html", error="Oops") and 'class="error"' not in flask.render_template("login.html", error=None)

=== a2-20 || Check the name || নামটা যাচাই করো
open: /login
--- teach
Empty? Set the message, and let the code fall through to the last line, which shows the form again. Otherwise: welcome. So the welcome return moves into an `else`.
--- teach.bn
ফাঁকা? message-টা বসাও, তারপর code নিজেই নেমে যাবে শেষ line-এ, যেটা form আবার দেখায়। নাহলে welcome। তাই welcome-এর return যাবে `else`-এর ভেতরে।
--- do
After reading `role`:

```
        if name == "":
            error = "Please type your name."
        else:
            return render_template(...)
```

The return is the one you already have.
--- do.bn
`role` পড়ার পরে:

```
        if name == "":
            error = "Please type your name."
        else:
            return render_template(...)
```

return-টা তোমার আগেরটাই।
--- hint
Move the existing return 4 spaces to the right. || আগের return-টাকে ৪ space ডানে সরাও।
--- edit app.py
<<<<
        return render_template("welcome.html", name=name, role=role)
====
        if name == "":
            error = "Please type your name."
        else:
            return render_template("welcome.html", name=name, role=role)
>>>>
--- check An empty name gets the message and the form || ফাঁকা নামে message আর form আসে
page = Browser().post("/login", name="", role="student")
assert "please type your name" in page and "<form" in page.raw
--- check A real name is still welcome || ঠিক নাম দিলে আগের মতোই
assert "hello rafi" in Browser().post("/login", name="Rafi", role="student")

=== > a2-21 || Only spaces || শুধু space
open: /login
--- teach
Try a name made of three spaces. It passes! For a computer a space is a character like any other. `.strip()` is a string method that removes spaces from both ends.
--- teach.bn
তিনটা space দিয়ে নাম লিখে দেখো। পার হয়ে গেল! computer-এর কাছে space-ও একটা অক্ষর। `.strip()` হলো string-এর একটা method, দুই পাশের space ফেলে দেয়।
--- do
`name = request.form["name"].strip()`
--- do.bn
`name = request.form["name"].strip()`
--- hint
A dot, the method name, and empty brackets. || একটা dot, method-এর নাম, আর ফাঁকা bracket।
--- edit app.py
<<<<
request.form["name"]
====
request.form["name"].strip()
>>>>
--- check Spaces count as empty || শুধু space মানে ফাঁকা
assert "please type your name" in Browser().post("/login", name="   ", role="student")

## Make forms pleasant || Form সুন্দর করো

=== a2-22 || Boxes and labels || ঘর আর লেখা
file: static/style.css
open: /login
--- teach
`display: block` gives a thing its own line. One rule can serve several things: separate them with commas.
--- teach.bn
`display: block` দিলে জিনিসটা নিজের আলাদা line-এ বসে। এক নিয়ম কয়েকটা জিনিসের জন্যও লেখা যায়, মাঝে comma দিয়ে।
--- do
```
label { display: block; margin: 10px 0; }
input, select, textarea { display: block; box-sizing: border-box; width: 100%; max-width: 320px; padding: 8px 10px; margin-top: 4px; font: inherit; border: 1px solid #b9c0d4; border-radius: 6px; }
```
--- do.bn
```
label { display: block; margin: 10px 0; }
input, select, textarea { display: block; box-sizing: border-box; width: 100%; max-width: 320px; padding: 8px 10px; margin-top: 4px; font: inherit; border: 1px solid #b9c0d4; border-radius: 6px; }
```
--- hint
box-sizing: border-box keeps the padding inside the width. || box-sizing: border-box দিলে padding-টা চওড়ার ভেতরেই থাকে।
--- edit static/style.css
<<<<
nav a { color: #fff; text-decoration: none; font-weight: 600; }
====
nav a { color: #fff; text-decoration: none; font-weight: 600; }
label { display: block; margin: 10px 0; }
input, select, textarea { display: block; box-sizing: border-box; width: 100%; max-width: 320px; padding: 8px 10px; margin-top: 4px; font: inherit; border: 1px solid #b9c0d4; border-radius: 6px; }
>>>>
--- check Labels and inputs have styles || Label আর input-এর style আছে
t = code("static/style.css")
assert re.search(r"label\s*{", t) and re.search(r"input[^{]*{[^}]*display:\s*block", t)

=== a2-23 || Button and error || Button আর error
file: static/style.css
open: /login
--- teach
A dot means "everything with this class". So `.error` finds your `<p class="error">`.
--- teach.bn
Dot মানে "যাদের এই class আছে"। তাই `.error` খুঁজে পায় তোমার `<p class="error">`।
--- do
```
button { padding: 7px 14px; font: inherit; font-weight: 600; color: #fff; background: #3556c9; border: 0; border-radius: 6px; cursor: pointer; }
.error { padding: 8px 12px; color: #8c1d2f; background: #fde8ec; border-radius: 6px; }
```

Submit an empty name to see it.
--- do.bn
```
button { padding: 7px 14px; font: inherit; font-weight: 600; color: #fff; background: #3556c9; border: 0; border-radius: 6px; cursor: pointer; }
.error { padding: 8px 12px; color: #8c1d2f; background: #fde8ec; border-radius: 6px; }
```

ফাঁকা নাম পাঠিয়ে দেখে নাও।
--- hint
button has no dot, .error has one. || button-এর আগে dot নেই, .error-এর আগে আছে।
--- edit static/style.css
<<<<
border: 1px solid #b9c0d4; border-radius: 6px; }
====
border: 1px solid #b9c0d4; border-radius: 6px; }
button { padding: 7px 14px; font: inherit; font-weight: 600; color: #fff; background: #3556c9; border: 0; border-radius: 6px; cursor: pointer; }
.error { padding: 8px 12px; color: #8c1d2f; background: #fde8ec; border-radius: 6px; }
>>>>
--- check Button and error have styles || Button আর error-এর style আছে
t = code("static/style.css")
assert re.search(r"button\s*{[^}]*background", t) and re.search(r"\.error\s*{[^}]*background", t)
