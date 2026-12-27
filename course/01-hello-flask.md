# Hello, Flask || প্রথম Flask app
> Make a computer answer when a browser asks. || browser কিছু চাইলে computer যেন উত্তর দেয়।

## An empty server || একটা ফাঁকা server

=== a1-01 || Bring in Flask || Flask নিয়ে এসো
viz: trip
--- teach
You type an address. Your browser sends a question to another computer. A program there writes an answer and sends it back. That program is the **backend**.

Flask is a Python library that handles the sending and receiving. You write only the answers. Play the trip below once, then bring Flask into your file.
--- teach.bn
তুমি একটা address লিখলে। browser আরেকটা computer-এর কাছে একটা প্রশ্ন পাঠাল। সেখানে একটা প্রোগ্রাম উত্তর লিখে ফেরত পাঠাল। ওই প্রোগ্রামটাই **backend**।

পাঠানো আর ধরার ঝামেলা সামলায় Flask, এটা Python-এর একটা library। তুমি শুধু উত্তরগুলো লিখবে। নিচের যাত্রাটা একবার চালিয়ে দেখো, তারপর Flask-কে তোমার file-এ আনো।
--- do
Write one line: `from flask import Flask`
--- do.bn
একটা line লেখো: `from flask import Flask`
--- hint
Small f is the package, capital F is the class inside it. || lowercase f হলো প্যাকেজ, uppercase F হলো তার ভেতরের class।
--- write app.py
from flask import Flask
--- check `Flask` is imported || `Flask` import হয়েছে
assert mod("app").Flask is flask.Flask

=== a1-02 || Create the app || app বানাও
--- teach
`Flask` is a class, a blueprint. Calling it makes one object: your server. By habit everyone names it `app`, and Flask looks for that name.
--- teach.bn
`Flask` একটা class, মানে blueprint। একে call করলে একটা object তৈরি হয়, আর সেটাই তোমার server। সবাই এর নাম দেয় `app`, আর Flask নিজেও এই নামটাই খোঁজে।
--- do
Leave a blank line, then write `app = Flask(__name__)`
--- do.bn
একটা blank line রেখে লেখো `app = Flask(__name__)`
--- hint
Two underscores before name and two after. || name-এর আগে দুইটা underscore, পরেও দুইটা।
--- write app.py
from flask import Flask

app = Flask(__name__)
--- check `app` is a Flask app || `app` একটা Flask app
assert isinstance(app, flask.Flask)

=== > a1-03 || What is `__name__`? || `__name__` আবার কী?
--- teach
Strange looking, but it is an ordinary variable. Python fills it in for every file. Don't believe me: print it.
--- teach.bn
দেখতে অদ্ভুত, কিন্তু এটা সাধারণ একটা variable। প্রতিটা file-এ Python নিজেই এটা বসিয়ে রাখে। আমার কথা বিশ্বাস কোরো না, নিজে print করে দেখো।
--- do
At the bottom write `print(__name__)`, then check. Look at the printed output on the right.
--- do.bn
একদম নিচে লেখো `print(__name__)`, তারপর check করো। ডানপাশে কী ছাপা হলো দেখো।
--- hint
No quotes. With quotes you would print the word itself. || quote দেবে না। দিলে শব্দটাই ছাপা হবে।
--- edit app.py
<<<<
app = Flask(__name__)
====
app = Flask(__name__)
print(__name__)
>>>>
--- check It prints the name || নামটা ছাপা হচ্ছে
assert re.search(r"^print\(__name__\)", code("app.py"), re.M)

=== > a1-04 || Take it out again || এবার মুছে দাও
--- teach
It printed `app`, the name of your file `app.py`. Flask uses it to know where your project lives, so that it can find your other files later. That's all.

You don't need the print any more. Printing to look, then deleting, is something programmers do all day.
--- teach.bn
ছাপা হলো `app`, মানে তোমার file `app.py`-এর নাম। এটা দেখে Flask বোঝে project-টা কোথায় আছে, যাতে পরে বাকি file খুঁজে পায়। ব্যস, এটুকুই।

print-টা আর লাগবে না। print করে দেখা, তারপর মুছে ফেলা, programmer-রা সারাদিন এটাই করে।
--- do
Delete the `print` line.
--- do.bn
`print` line-টা মুছে দাও।
--- hint
Only two lines of code should remain. || শুধু দুই line code থাকবে।
--- edit app.py
<<<<
app = Flask(__name__)
print(__name__)
====
app = Flask(__name__)
>>>>
--- check The print is gone || print আর নেই
assert "print" not in code("app.py") and app

=== a1-05 || Knock on the door || দরজায় টোকা দাও
viz: status
--- teach
Your server is alive. Ask it something! Every answer comes with a number, the **status code**. 200 means fine. Your server has no pages yet, so guess what you will get.
--- teach.bn
তোমার server বেঁচে আছে। কিছু একটা চেয়ে দেখো! প্রতিটা উত্তরের সাথে একটা number আসে, **status code**। 200 মানে সব ঠিক। এখনো কোনো page বানাওনি, তাহলে কী আসবে আন্দাজ করো।
--- do
In the browser on the right, press **Open** with the address `/`.
--- do.bn
ডানপাশের browser-এ address `/` রেখে **Open** চাপো।
--- hint
You write no code in this step. || এই step-এ কোনো code লিখতে হবে না।
--- seen You asked for `/` and got 404 || `/` চেয়ে 404 পেয়েছ
GET / 404

## Your first page || প্রথম page

=== a1-06 || Write an answer || একটা উত্তর লেখো
open: /
--- teach
404 means "nobody told me what to say here". An answer in Flask is simply what a function **returns**. So first write a completely normal function. No Flask in it at all.
--- teach.bn
404 মানে "এখানে কী বলব, কেউ আমাকে বলেনি"। Flask-এ উত্তর মানে একটা function যা **return** করে। তাই আগে একদম সাধারণ একটা function লেখো। এতে Flask-এর কিছুই নেই।
--- do
Write a function `home()` that returns `"Hello from my server"`.
--- do.bn
`home()` নামে একটা function লেখো, যেটা `"Hello from my server"` return করে।
--- hint
def home(): then a line with 4 spaces and return. || def home(): তারপর ৪টা space দিয়ে return-এর line।
--- try
home()
--- add app.py
def home():
    return "Hello from my server"
--- check `home()` returns your text || `home()` লেখাটা return করে
assert mod("app").home() == "Hello from my server"

=== a1-07 || Give it an address || address দাও
open: /
viz: decorator
--- teach
The function works, but `/` still gives 404, because Flask doesn't know they belong together. `@app.route("/")` is a label stuck on the function. It writes one line in Flask's list: `/` → `home`.

A function with such a label is called a **view function**. You never call it yourself. Flask does, when a request arrives.
--- teach.bn
Function-টা কাজ করে, কিন্তু `/` এখনো 404। কারণ দুইটা যে একসাথে, Flask সেটা জানে না। `@app.route("/")` হলো function-এর গায়ে লাগানো একটা label। এটা Flask-এর list-এ একটা line লিখে দেয়: `/` → `home`।

এমন label লাগানো function-কে বলে **view function**। একে তুমি নিজে call করো না। Request এলে Flask করে।
--- do
Directly above `def home():` write `@app.route("/")`
--- do.bn
ঠিক `def home():` এর উপরে লেখো `@app.route("/")`
--- hint
No blank line between the label and the function. || label আর function-এর মাঝে blank line থাকবে না।
--- edit app.py
<<<<
def home():
====
@app.route("/")
def home():
>>>>
--- check `/` answers with your text || `/` খুললে তোমার লেখা আসে
page = Browser().get("/")
assert page.status == 200 and "hello from my server" in page

=== > a1-08 || Forget the `return` || ইচ্ছা করে `return` ভুলে যাও
open: /
crash: yes
--- teach
Everybody makes this mistake, so make it now, on purpose, while you know the cause. Then you will recognise the message later.
--- teach.bn
এই ভুলটা সবাই করে। তাই এখনই একবার ইচ্ছা করে করো, যখন কারণটা জানো। পরে সত্যি সত্যি হলে দেখেই চিনে ফেলবে।
--- do
Delete only the word `return`, so the text stands alone. Open `/` and read the error.
--- do.bn
শুধু `return` শব্দটা মোছো, লেখাটা একা থাকুক। তারপর `/` খুলে error-টা পড়ো।
--- hint
The line becomes just the text in quotes. || line-এ শুধু quote-এর ভেতরের লেখাটা থাকবে।
--- edit app.py
<<<<
    return "Hello from my server"
====
    "Hello from my server"
>>>>
--- seen `/` crashed || `/` crash করেছে
GET / crash

=== > a1-09 || Repair it || ঠিক করে দাও
open: /
--- teach
"The function returned None". A function without `return` gives back `None`, and `None` is not an answer a browser can show. So whenever you see that message, look for a missing `return`.
--- teach.bn
"The function returned None"। `return` না থাকলে function চুপচাপ `None` ফেরত দেয়, আর `None` তো browser-কে দেখানোর মতো কিছু না। এই message দেখলেই বুঝবে, কোথাও `return` বাদ গেছে।
--- do
Put `return` back.
--- do.bn
`return` আবার বসাও।
--- hint
return, a space, then the text. || return, একটা space, তারপর লেখাটা।
--- edit app.py
<<<<
    "Hello from my server"
====
    return "Hello from my server"
>>>>
--- check `/` works again || `/` আবার কাজ করছে
assert "hello from my server" in Browser().get("/")

=== a1-10 || A second page || দ্বিতীয় page
open: /about
--- teach
Every page is the same three pieces: label, function, return. Write one without my example.

Then open the **What happened** tab and press Next a few times. That is the trip your request just took.
--- teach.bn
প্রতিটা page-এ সেই একই তিন টুকরা: label, function, return। এবার আমার উদাহরণ ছাড়াই একটা লেখো।

তারপর **What happened** tab খুলে কয়েকবার "Next" চাপো। তোমার request এইমাত্র এই পথ দিয়েই ঘুরে এলো।
--- do
Add a function `about` for the address `/about`. It returns `"Campus Coin is built by me"`.
--- do.bn
`/about` address-এর জন্য `about` function লেখো। Return করবে `"Campus Coin is built by me"`।
--- hint
Two pages need two different function names. || দুই page-এর function-এর নাম দুই রকম হতে হবে।
--- add app.py
@app.route("/about")
def about():
    return "Campus Coin is built by me"
--- check `/about` answers || `/about` উত্তর দেয়
assert "campus coin is built by me" in Browser().get("/about")
--- check `/` still works || `/` আগের মতোই চলে
assert "hello" in Browser().get("/")

=== > a1-11 || Spell it wrong || ভুল বানানে খোলো
open: /
--- teach
Does Flask guess what you meant? Try it.
--- teach.bn
একটু ভুল লিখলে Flask কি বুঝে নেবে? দেখা যাক।
--- do
Open `/abuot` in the browser.
--- do.bn
browser-এ `/abuot` খোলো।
--- hint
Type it with the typo: a, b, u, o, t. || ভুল বানানেই লেখো: a, b, u, o, t।
--- ask So how does Flask compare addresses? || তাহলে Flask address কীভাবে মেলায়?
* Letter by letter. Almost right is wrong || অক্ষরে অক্ষরে। প্রায় ঠিক মানে ভুল
- It picks the closest one || সবচেয়ে কাছেরটা বেছে নেয়
> No match means 404, and none of your functions run. || না মিললে 404, আর তোমার কোনো function চলেই না।
--- seen `/abuot` gave 404 || `/abuot` খুলে 404 এসেছে
GET /abuot 404

## An address with a blank in it || address-এর ভেতর placeholder

=== a1-12 || Leave a blank || placeholder রাখো
open: /hello/Rafi
viz: url
--- teach
500 students can't mean 500 routes. Write `<name>` inside the address and that place becomes a blank. Anything fits there. Flask hands what it finds to your function, so the function needs an argument to catch it.
--- teach.bn
৫০০ ছাত্রের জন্য ৫০০টা route তো লেখা যাবে না। address-এর ভেতর `<name>` লিখলে ওই জায়গাটা placeholder হয়ে যায়, যা খুশি বসতে পারে। যা পাওয়া গেল, Flask সেটা তোমার function-কে দেয়। তাই সেটা ধরার জন্য function-এর একটা argument লাগে।
--- do
Add a function `hello(name)` for the address `/hello/<name>`. For now it returns just `"Hello"`.
--- do.bn
`/hello/<name>` address-এর জন্য `hello(name)` function লেখো। আপাতত শুধু `"Hello"` return করুক।
--- hint
@app.route("/hello/<name>") above def hello(name): || @app.route("/hello/<name>") এর নিচে def hello(name):
--- add app.py
@app.route("/hello/<name>")
def hello(name):
    return "Hello"
--- check `/hello/Rafi` and `/hello/Nadia` both answer || `/hello/Rafi` আর `/hello/Nadia` দুইটাই উত্তর দেয়
assert Browser().get("/hello/Rafi").status == 200 and Browser().get("/hello/Nadia").status == 200

=== a1-13 || Use what came in || যা এলো, সেটা কাজে লাগাও
open: /hello/Rafi
--- teach
`name` is now a normal variable holding a string. An **f-string** puts it into the text: the `f` before the quote switches it on, and `{name}` is the place.
--- teach.bn
`name` এখন সাধারণ একটা variable, ভেতরে একটা string। **f-string** দিয়ে সেটা লেখার ভেতর বসানো যায়: quote-এর আগে `f` দিলে চালু হয়, আর `{name}` হলো বসার জায়গা।
--- do
Return `f"Hello {name}"`. Then try your own name in the address bar.
--- do.bn
`f"Hello {name}"` return করো। তারপর address bar-এ নিজের নাম দিয়ে দেখো।
--- hint
Without the f you will see the curly brackets on the page. || f না দিলে page-এ { } সহই দেখা যাবে।
--- edit app.py
<<<<
    return "Hello"
====
    return f"Hello {name}"
>>>>
--- check It greets anyone || যে কাউকে নাম ধরে ডাকে
assert "hello rafi" in Browser().get("/hello/Rafi") and "hello nadia" in Browser().get("/hello/Nadia")

=== > a1-14 || Make the names disagree || দুই নাম দুই রকম করো
open: /hello/Rafi
crash: yes
--- teach
The word in `<name>` and the argument `name` are a pair. What if they differ?
--- teach.bn
`<name>` এর শব্দ আর argument `name`, দুইটা জোড়া। আলাদা হলে কী হয়?
--- do
Change only the argument: `def hello(person):`. Open `/hello/Rafi` and read the error.
--- do.bn
শুধু argument-টা বদলাও: `def hello(person):`। তারপর `/hello/Rafi` খুলে error পড়ো।
--- hint
Leave the route line alone. || route-এর line-এ হাত দেবে না।
--- edit app.py
<<<<
def hello(name):
====
def hello(person):
>>>>
--- seen `/hello/Rafi` crashed || `/hello/Rafi` crash করেছে
GET /hello/Rafi crash

=== > a1-15 || Make them agree || আবার মিলিয়ে দাও
open: /hello/Rafi
--- teach
"unexpected keyword argument 'name'": Flask called `hello(name="Rafi")`, and your function had no `name`. The blank's word decides the argument's word.
--- teach.bn
"unexpected keyword argument 'name'": মানে Flask ডেকেছিল `hello(name="Rafi")`, কিন্তু তোমার function-এ `name` নামে কিছু নেই। placeholder-এ যে শব্দ, argument-এও সেই শব্দ।
--- do
Change it back to `name`.
--- do.bn
আবার `name` করে দাও।
--- hint
def hello(name): || def hello(name):
--- edit app.py
<<<<
def hello(person):
====
def hello(name):
>>>>
--- check It greets again || আবার নাম ধরে ডাকছে
assert "hello rafi" in Browser().get("/hello/Rafi")

## Pages in their own files || page থাকবে আলাদা file-এ

=== a1-16 || Write a page || একটা page লেখো
file: templates/home.html
open: /
--- teach
Real pages are HTML. Python strings full of HTML become unreadable, so Flask keeps pages in a folder with exactly this name: `templates`. A page in there is called a **template**.

`<h1>` is the biggest heading. `</h1>` closes it.
--- teach.bn
আসল page হয় HTML-এ। Python-এর string-এ HTML লিখলে একটু পরেই আর পড়া যায় না। তাই Flask page রাখে ঠিক এই নামের একটা folder-এ: `templates`। এর ভেতরের page-কে বলে **template**।

`<h1>` হলো সবচেয়ে বড় heading, `</h1>` দিয়ে শেষ হয়।
--- do
In `templates/home.html` write `<h1>Hello from a template</h1>`
--- do.bn
`templates/home.html` file-এ লেখো `<h1>Hello from a template</h1>`
--- hint
The browser won't change yet. Nobody uses this file so far. || browser-এ এখনো কিছু বদলাবে না। file-টা তো কেউ ব্যবহারই করছে না।
--- write templates/home.html
<h1>Hello from a template</h1>
--- check `home.html` has a heading || `home.html`-এ heading আছে
assert re.search(r"<h1>.+</h1>", code("templates/home.html"))

=== a1-17 || Import the page opener || page খোলার function আনো
open: /
--- teach
`render_template` is a function from Flask that opens a file in `templates` and gives back its text. You can import several things in one line, separated by commas.
--- teach.bn
`render_template` হলো Flask-এর একটা function, যেটা `templates`-এর একটা file খুলে তার লেখাটা ফেরত দেয়। এক line-এ comma দিয়ে কয়েকটা জিনিস import করা যায়।
--- do
Change the first line to `from flask import Flask, render_template`
--- do.bn
প্রথম line-টা করো `from flask import Flask, render_template`
--- hint
A comma, then the new name. || একটা comma, তারপর নতুন নামটা।
--- edit app.py
<<<<
from flask import Flask
====
from flask import Flask, render_template
>>>>
--- check `render_template` is ready to use || `render_template` তৈরি
assert hasattr(mod("app"), "render_template")

=== a1-18 || Show the page || page-টা দেখাও
open: /
--- teach
Python decides **what** is shown, the template decides **how it looks**. `home` hands the job over.
--- teach.bn
**কী** দেখাবে ঠিক করে Python, **কেমন** দেখাবে ঠিক করে template। `home` এখন কাজটা template-এর হাতে তুলে দেবে।
--- do
Make `home()` return `render_template("home.html")`
--- do.bn
`home()` যেন `render_template("home.html")` return করে
--- hint
Only the file name. Flask already looks inside templates. || শুধু file-এর নাম। templates-এর ভেতরে Flask নিজেই খোঁজে।
--- edit app.py
<<<<
    return "Hello from my server"
====
    return render_template("home.html")
>>>>
--- check `/` shows the template || `/` খুললে template দেখায়
assert "hello from a template" in Browser().get("/")

## Data inside the page || page-এর ভেতর data

=== a1-19 || A blank in the page || page-এ ফাঁকা জায়গা
file: templates/home.html
open: /
--- teach
`{{ name }}` means "print the value of `name` here". This little language is **Jinja**, and it comes with Flask. Nobody sends a `name` yet. Watch what appears.
--- teach.bn
`{{ name }}` মানে "এখানে `name`-এর value বসাও"। এই ছোট্ট ভাষাটার নাম **Jinja**, Flask-এর সাথেই আসে। এখনো কেউ `name` পাঠাচ্ছে না। দেখো তো কী আসে।
--- do
Change the heading to `<h1>Hello {{ name }}</h1>`
--- do.bn
heading-টা করো `<h1>Hello {{ name }}</h1>`
--- hint
Two curly brackets on each side. || দুই পাশেই দুইটা করে { }।
--- edit templates/home.html
<<<<
<h1>Hello from a template</h1>
====
<h1>Hello {{ name }}</h1>
>>>>
--- check The template prints `name` || Template `name` ছাপায়
with app.app_context():
    assert "Hello Zara" in flask.render_template("home.html", name="Zara")

=== a1-20 || Send the value || value-টা পাঠাও
open: /
viz: mixer
--- teach
Just "Hello" and nothing after it. No error: Jinja prints an unknown name as nothing. Remember that when something is mysteriously missing from a page.

You send values as `name="Rafi"`. Left is what the template calls it, right is the value.
--- teach.bn
এলো শুধু "Hello", পরে কিছু নেই। কোনো error-ও নেই! অচেনা নাম পেলে Jinja চুপচাপ ফাঁকা রাখে। page-এ কিছু রহস্যজনকভাবে গায়েব হলে এই কথাটা মনে কোরো।

value পাঠাতে হয় `name="Rafi"` লিখে। বামেরটা template-এ ডাকার নাম, ডানেরটা আসল value।
--- do
In `home()` write `render_template("home.html", name="Rafi")`
--- do.bn
`home()`-এ লেখো `render_template("home.html", name="Rafi")`
--- hint
A comma after the file name. || file-এর নামের পরে একটা comma।
--- edit app.py
<<<<
    return render_template("home.html")
====
    return render_template("home.html", name="Rafi")
>>>>
--- check The page says Hello Rafi || page-এ Hello Rafi আসে
assert "hello rafi" in Browser().get("/")

=== a1-21 || Send a second value || আরেকটা value পাঠাও
open: /
--- teach
You can send as many as you like. Next we want to know whether this person is a student.
--- teach.bn
যত খুশি পাঠানো যায়। এবার জানতে চাই মানুষটা student কি না।
--- do
Also send `role="student"`.
--- do.bn
`role="student"`-ও পাঠাও।
--- hint
Another comma, then role="student". The page looks the same for now. || আরেকটা comma, তারপর role="student"। page আপাতত একই দেখাবে।
--- edit app.py
<<<<
name="Rafi")
====
name="Rafi", role="student")
>>>>
--- check `role` is sent || `role` যাচ্ছে
assert re.search(r"role\s*=\s*[\"']student[\"']", code("app.py")) and Browser().get("/").status == 200

=== a1-22 || Only if || শর্ত মিললে তবেই
file: templates/home.html
open: /
--- teach
`{{ }}` prints. `{% %}` does something, like an `if`. Python knows where an `if` ends by the spaces. HTML has no such rule, so you must say it: `{% endif %}`.
--- teach.bn
`{{ }}` ছাপায়। `{% %}` কোনো কাজ করে, যেমন `if`। Python-এ if কোথায় শেষ, সেটা space দেখে বোঝা যায়। HTML-এ সেই নিয়ম নেই, তাই নিজে বলে দিতে হয়: `{% endif %}`।
--- do
Under the heading:

```
{% if role == "student" %}
<p>You can buy food.</p>
{% endif %}
```
--- do.bn
heading-এর নিচে:

```
{% if role == "student" %}
<p>You can buy food.</p>
{% endif %}
```
--- hint
Two equals signs compare. || তুলনা করতে দুইটা equals sign (=)।
--- edit templates/home.html
<<<<
<h1>Hello {{ name }}</h1>
====
<h1>Hello {{ name }}</h1>
{% if role == "student" %}
<p>You can buy food.</p>
{% endif %}
>>>>
--- check A student sees it, a vendor doesn't || Student দেখে, vendor দেখে না
with app.app_context():
    s = flask.render_template("home.html", role="student"); v = flask.render_template("home.html", role="vendor")
assert "buy food" in s and "buy food" not in v

=== a1-23 || Otherwise || নাহলে
file: templates/home.html
open: /
--- teach
A vendor sees nothing now. `{% else %}` goes between `if` and `endif`. When it passes, change the role in `app.py` to `"vendor"` for a moment and look.
--- teach.bn
Vendor এখন কিছুই দেখে না। `if` আর `endif`-এর মাঝখানে বসে `{% else %}`। পাশ করলে `app.py`-তে role একটু `"vendor"` করে দেখো।
--- do
Before `{% endif %}` add `{% else %}` and `<p>You sell food.</p>`
--- do.bn
`{% endif %}` এর আগে `{% else %}` আর `<p>You sell food.</p>` যোগ করো
--- hint
One endif is enough for both halves. || দুই ভাগের জন্য একটাই endif।
--- edit templates/home.html
<<<<
{% endif %}
====
{% else %}
<p>You sell food.</p>
{% endif %}
>>>>
--- check Each sees their own sentence || যার যার বাক্য সে দেখে
with app.app_context():
    s = flask.render_template("home.html", role="student"); v = flask.render_template("home.html", role="vendor")
assert "sell food" in v and "sell food" not in s and "buy food" not in v

=== a1-24 || Send a list || একটা list পাঠাও
open: /
--- teach
A shop has many foods. Send a whole Python list and print it, just to see what arrives.
--- teach.bn
দোকানে অনেক খাবার। পুরো একটা Python list পাঠাও, আর ছাপিয়ে দেখো কী আসে।
--- do
1. In `home()`, above the return: `foods = ["Samosa", "Tea", "Burger"]`
2. Send `foods=foods`
3. At the end of `home.html`: `<p>{{ foods }}</p>`
--- do.bn
১. `home()`-এ return-এর উপরে: `foods = ["Samosa", "Tea", "Burger"]`
২. `foods=foods` পাঠাও
৩. `home.html`-এর শেষে: `<p>{{ foods }}</p>`
--- hint
foods=foods looks silly: left is the template's name, right is your variable. || foods=foods দেখতে হাস্যকর: বামেরটা template-এর নাম, ডানেরটা তোমার variable।
--- edit app.py
<<<<
    return render_template("home.html", name="Rafi", role="student")
====
    foods = ["Samosa", "Tea", "Burger"]
    return render_template("home.html", name="Rafi", role="student", foods=foods)
>>>>
--- edit templates/home.html
<<<<
{% endif %}
====
{% endif %}
<p>{{ foods }}</p>
>>>>
--- check The foods are on the page || খাবারগুলো page-এ আছে
page = Browser().get("/")
assert all(f in page for f in ("samosa", "tea", "burger"))

=== a1-25 || One line for each || প্রতিটার জন্য এক line
file: templates/home.html
open: /
--- teach
`['Samosa', 'Tea', 'Burger']`: true, but ugly. `{% for food in foods %}` repeats everything up to `{% endfor %}`, once for each item. `<ul>` is a list, `<li>` is one line in it.

The `<ul>` stays outside the loop. You want one list with three lines, not three lists.
--- teach.bn
`['Samosa', 'Tea', 'Burger']`: ঠিক আছে, কিন্তু বিশ্রী। `{% for food in foods %}` থেকে `{% endfor %}` পর্যন্ত যা আছে, প্রতিটা জিনিসের জন্য একবার করে বসে। `<ul>` হলো list, `<li>` তার একটা line।

`<ul>` থাকবে loop-এর বাইরে। তুমি চাও এক list-এ তিন line, তিনটা list না।
--- do
Replace the `<p>{{ foods }}</p>` line with:

```
<ul>
  {% for food in foods %}
  <li>{{ food }}</li>
  {% endfor %}
</ul>
```
--- do.bn
`<p>{{ foods }}</p>` line-এর জায়গায় লেখো:

```
<ul>
  {% for food in foods %}
  <li>{{ food }}</li>
  {% endfor %}
</ul>
```
--- hint
foods is the whole list, food is the one we hold right now. || foods হলো পুরো list, food হলো এই মুহূর্তে হাতে থাকা একটা।
--- edit templates/home.html
<<<<
<p>{{ foods }}</p>
====
<ul>
  {% for food in foods %}
  <li>{{ food }}</li>
  {% endfor %}
</ul>
>>>>
--- check Four foods would make four lines || চারটা খাবার দিলে চার line হয়
with app.app_context():
    out = flask.render_template("home.html", foods=["A1", "B2", "C3", "D4"])
assert out.count("<li>") == 4 and out.count("<ul>") == 1

## One frame for every page || সব page-এর এক frame

=== a1-26 || Start the frame || frame শুরু করো
file: templates/base.html
open: /
--- teach
A complete HTML page has a skeleton: `<html>` around everything, `<head>` for information about the page, `<body>` for what people see. Every page of your site needs it, so write it once, in `base.html`.
--- teach.bn
পুরো একটা HTML page-এর একটা কঙ্কাল থাকে: সবকিছু ঘিরে `<html>`, page সম্পর্কে তথ্যের জন্য `<head>`, আর মানুষ যা দেখে তার জন্য `<body>`। সব page-এই এটা লাগে, তাই একবারই লেখো, `base.html`-এ।
--- do
Write:

```
<!doctype html>
<html lang="en">
<head>
</head>
<body>
</body>
</html>
```
--- do.bn
লেখো:

```
<!doctype html>
<html lang="en">
<head>
</head>
<body>
</body>
</html>
```
--- hint
Everything that opens must close, in reverse order. || যা খোলে, সেটা উল্টো ক্রমে বন্ধ হয়।
--- write templates/base.html
<!doctype html>
<html lang="en">
<head>
</head>
<body>
</body>
</html>
--- check The skeleton is complete || কঙ্কালটা পুরো হয়েছে
t = code("templates/base.html").lower()
assert all(x in t for x in ("<!doctype html>", "<html", "<head>", "</head>", "<body>", "</body>", "</html>"))

=== a1-27 || Fill the head || head ভরো
file: templates/base.html
open: /
--- teach
`<title>` is the text on the browser tab. `<meta charset="utf-8">` lets the page show every language, including বাংলা. Without it you can get garbage characters.
--- teach.bn
`<title>` হলো browser-এর tab-এ যে লেখা থাকে। `<meta charset="utf-8">` থাকলে page-এ সব ভাষা ঠিকমতো দেখায়, বাংলাও। না থাকলে হিজিবিজি আসতে পারে।
--- do
Inside `<head>` add `<meta charset="utf-8">` and `<title>Campus Coin</title>`
--- do.bn
`<head>`-এর ভেতরে `<meta charset="utf-8">` আর `<title>Campus Coin</title>` দাও
--- hint
meta has no closing tag. || meta-র কোনো closing tag নেই।
--- edit templates/base.html
<<<<
<head>
====
<head>
  <meta charset="utf-8">
  <title>Campus Coin</title>
>>>>
--- check Title and charset are set || title আর charset আছে
t = code("templates/base.html")
assert "<title>Campus Coin</title>" in t and re.search(r"charset=[\"']utf-8", t, re.I)

=== a1-28 || A bar on top || উপরে একটা bar
file: templates/base.html
open: /
--- teach
`<nav>` is for navigation. `<a>` is a link, and `href` says where it goes.
--- teach.bn
`<nav>` হলো পথ দেখানোর জায়গা। `<a>` হলো link, আর `href` বলে সেটা কোথায় যাবে।
--- do
Inside `<body>` write `<nav><a href="/">Campus Coin</a></nav>`
--- do.bn
`<body>`-র ভেতরে লেখো `<nav><a href="/">Campus Coin</a></nav>`
--- hint
/ is the address of your home page. || / হলো তোমার home page-এর address।
--- edit templates/base.html
<<<<
<body>
====
<body>
  <nav><a href="/">Campus Coin</a></nav>
>>>>
--- check The bar links home || bar থেকে home-এ যাওয়া যায়
assert re.search(r"<nav>\s*<a href=[\"']/[\"']>Campus Coin</a>\s*</nav>", code("templates/base.html"))

=== a1-29 || Cut a hole || একটা ফাঁকা জায়গা কাটো
file: templates/base.html
open: /
viz: extends
--- teach
The frame needs a hole where each page puts its own content. That is a **block**: a start, an end, and a name you choose. We call it `content`.
--- teach.bn
frame-এর মাঝে একটা ফাঁকা জায়গা লাগবে, যেখানে প্রতিটা page নিজের জিনিস বসাবে। এটাই **block**: একটা শুরু, একটা শেষ, আর তোমার দেওয়া একটা নাম। আমরা নাম দিচ্ছি `content`।
--- do
Under `</nav>`:

```
  <main>
    {% block content %}{% endblock %}
  </main>
```
--- do.bn
`</nav>`-এর নিচে:

```
  <main>
    {% block content %}{% endblock %}
  </main>
```
--- hint
<main> marks the main part of the page. || <main> মানে page-এর মূল অংশ।
--- edit templates/base.html
<<<<
Coin</a></nav>
====
Coin</a></nav>
  <main>
    {% block content %}{% endblock %}
  </main>
>>>>
--- check There is a block named `content` || `content` নামে block আছে
assert "content" in app.jinja_env.get_template("base.html").blocks

=== a1-30 || Use the frame || frame-টা ব্যবহার করো
file: templates/home.html
open: /
--- teach
`{% extends "base.html" %}` means "I am a page in that frame". It must be the very first line. Add it and nothing else. The result will surprise you.
--- teach.bn
`{% extends "base.html" %}` মানে "আমি ওই frame-এর একটা page"। এটা একদম প্রথম line-এ থাকতে হয়। শুধু এটুকু যোগ করো, আর কিছু না। ফল দেখে অবাক হবে।
--- do
Write `{% extends "base.html" %}` at the top of `home.html`, then a blank line.
--- do.bn
`home.html`-এর একদম উপরে `{% extends "base.html" %}` লেখো, তারপর একটা blank line।
--- hint
Don't delete anything below it. || নিচের কিছু মুছবে না।
--- edit templates/home.html
<<<<
<h1>Hello {{ name }}</h1>
====
{% extends "base.html" %}

<h1>Hello {{ name }}</h1>
>>>>
--- check The home page has the frame || Home page-এ frame এসেছে
assert "<nav>" in Browser().get("/").raw

=== a1-31 || Fill the hole || ফাঁকা জায়গাটা ভরো
file: templates/home.html
open: /
--- teach
The bar is there, but your heading vanished! Once a page extends a frame, only what is **inside a block** is shown. Jinja doesn't know where to put the rest, so it drops it.
--- teach.bn
Bar এসেছে, কিন্তু তোমার লেখা উধাও! কোনো page frame নিলে শুধু **block-এর ভেতরের** জিনিসই দেখায়। বাকিটা কোথায় বসবে Jinja জানে না, তাই ফেলে দেয়।
--- do
Wrap everything below the extends line: `{% block content %}` before the `<h1>`, `{% endblock %}` after the `</ul>`.
--- do.bn
extends line-এর নিচের সবকিছু মুড়ে দাও: `<h1>`-এর আগে `{% block content %}`, `</ul>`-এর পরে `{% endblock %}`।
--- hint
The name must be content, the same as in base.html. || নামটা content-ই হতে হবে, base.html-এ যেমন।
--- edit templates/home.html
<<<<
<h1>Hello {{ name }}</h1>
====
{% block content %}
<h1>Hello {{ name }}</h1>
>>>>
<<<<
</ul>
====
</ul>
{% endblock %}
>>>>
--- check Frame and content together || frame আর লেখা একসাথে
page = Browser().get("/")
assert "<nav>" in page.raw and "hello rafi" in page and "samosa" in page

=== a1-32 || The about page joins || about page-ও আসুক
file: templates/about.html
open: /about
--- teach
Now see why the frame was worth it: a whole new page takes four lines.
--- teach.bn
এবার দেখো frame বানানোর লাভ: নতুন একটা পুরো page মাত্র চার line-এ।
--- do
Write `about.html`: extends `base.html`, open the `content` block, an `<h1>` with `Campus Coin is built by me`, close the block.
--- do.bn
`about.html` লেখো: `base.html` extends, `content` block শুরু, একটা `<h1>`-এ `Campus Coin is built by me`, তারপর block শেষ।
--- hint
The first two lines and the last line are the same as in home.html. || প্রথম দুই line আর শেষ line home.html-এর মতোই।
--- write templates/about.html
{% extends "base.html" %}

{% block content %}
<h1>Campus Coin is built by me</h1>
{% endblock %}
--- check The file makes a full page || file-টা থেকে পুরো page হয়
with app.test_request_context():
    out = flask.render_template("about.html")
assert "<nav>" in out and "built by me" in out

=== a1-33 || Connect it || জোড়া লাগাও
open: /about
--- teach
The file exists, but `/about` still returns the old plain text.
--- teach.bn
file তৈরি, কিন্তু `/about` এখনো আগের সাদামাটা লেখাটাই দিচ্ছে।
--- do
Make `about()` render `about.html`.
--- do.bn
`about()` যেন `about.html` render করে।
--- hint
Same as in home, but with no values to send. || home-এর মতোই, শুধু কোনো value পাঠাতে হবে না।
--- edit app.py
<<<<
    return "Campus Coin is built by me"
====
    return render_template("about.html")
>>>>
--- check `/about` has the frame || `/about`-এ frame আছে
page = Browser().get("/about")
assert "<nav>" in page.raw and "built by me" in page

## Colours || রং

=== a1-34 || A style file || একটা style file
file: static/style.css
open: /
--- teach
CSS says how things look. It lives in a folder named `static`: files that go to the browser unchanged. A rule is: **who**, then in curly brackets **what**.
--- teach.bn
জিনিস দেখতে কেমন হবে, সেটা বলে CSS। এটা থাকে `static` folder-এ: এখানকার file যেমন আছে তেমনই browser-এ যায়। একটা নিয়মের দুই অংশ: **কে**, তারপর { } এর ভেতরে **কী**।
--- do
```
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: #26304a; background: #f5f6fa; }
```
--- do.bn
```
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: #26304a; background: #f5f6fa; }
```
--- hint
Each setting ends with a semicolon. || প্রতিটা setting-এর শেষে semicolon।
--- write static/style.css
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: #26304a; background: #f5f6fa; }
--- check `body` has a style || `body`-র style আছে
assert re.search(r"body\s*{[^}]*background", code("static/style.css"))

=== a1-35 || Tell the page about it || page-কে জানাও
file: templates/base.html
open: /
--- teach
Nothing changed, because no page asks for the file. A `<link>` in the head does. For the address, use `url_for`: you name the thing, Flask works out the address. If addresses change one day, your links still work.
--- teach.bn
কিছু বদলায়নি, কারণ কোনো page file-টা চায়নি। head-এর একটা `<link>` সেটা চায়। address-এর জন্য `url_for` ব্যবহার করো: তুমি জিনিসটার নাম বলবে, address Flask বের করবে। পরে address বদলালেও link ভাঙবে না।
--- do
Under the `<title>`:

`<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">`
--- do.bn
`<title>`-এর নিচে:

`<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">`
--- hint
Double quotes outside, single quotes inside. || বাইরে double quote, ভেতরে single।
--- edit templates/base.html
<<<<
  <title>Campus Coin</title>
====
  <title>Campus Coin</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
>>>>
--- check Pages ask for `/static/style.css` || page `/static/style.css` চায়
assert 'href="/static/style.css"' in Browser().get("/").raw and Browser().get("/static/style.css").status == 200

=== a1-36 || Give the text a width || লেখার চওড়া ঠিক করো
file: static/style.css
open: /
--- teach
`max-width` stops lines from becoming too long to read. `margin: 24px auto` means 24 pixels above and below, and equal space left and right, which puts it in the middle.
--- teach.bn
line বেশি লম্বা হলে পড়তে কষ্ট, `max-width` সেটা আটকায়। `margin: 24px auto` মানে উপরে-নিচে ২৪ পিক্সেল, আর দুই পাশে সমান ফাঁকা, তাই জিনিসটা মাঝখানে থাকে।
--- do
Add `main { max-width: 680px; margin: 24px auto; padding: 0 20px; }`
--- do.bn
যোগ করো `main { max-width: 680px; margin: 24px auto; padding: 0 20px; }`
--- hint
A new line below the body rule. || body-র নিয়মের নিচে নতুন line-এ।
--- edit static/style.css
<<<<
background: #f5f6fa; }
====
background: #f5f6fa; }
main { max-width: 680px; margin: 24px auto; padding: 0 20px; }
>>>>
--- check `main` has a maximum width || `main`-এর সর্বোচ্চ চওড়া আছে
assert re.search(r"main\s*{[^}]*max-width", code("static/style.css"))

=== a1-37 || Colour the bar || Bar-এ রং দাও
file: static/style.css
open: /
--- teach
`display: flex` puts things in one row. `nav a` means "links that are inside nav", so other links keep their colour.
--- teach.bn
`display: flex` জিনিসগুলো এক সারিতে সাজায়। `nav a` মানে "nav-এর ভেতরের link", তাই অন্য link-এর রং বদলাবে না।
--- do
Add two rules:

```
nav { display: flex; gap: 16px; align-items: center; padding: 12px 20px; background: #26304a; }
nav a { color: #fff; text-decoration: none; font-weight: 600; }
```
--- do.bn
দুইটা নিয়ম যোগ করো:

```
nav { display: flex; gap: 16px; align-items: center; padding: 12px 20px; background: #26304a; }
nav a { color: #fff; text-decoration: none; font-weight: 600; }
```
--- hint
Change #26304a to another colour if you like. It is your site. || চাইলে #26304a বদলে অন্য রং দাও। site তোমার।
--- edit static/style.css
<<<<
padding: 0 20px; }
====
padding: 0 20px; }
nav { display: flex; gap: 16px; align-items: center; padding: 12px 20px; background: #26304a; }
nav a { color: #fff; text-decoration: none; font-weight: 600; }
>>>>
--- check The bar and its links are styled || Bar আর তার link-এ style আছে
t = code("static/style.css")
assert re.search(r"nav\s*{[^}]*background", t) and re.search(r"nav a\s*{[^}]*color", t)

=== a1-38 || Run it on your own computer || নিজের computer-এ চালাও
open: /
read: yes
viz: folders
--- teach
Everything you pass is also saved as a real project in the `campus_coin` folder next to this tutorial. Open a terminal there:

```
python3 -m venv .venv
source .venv/bin/activate
pip install flask
flask run --debug
```

The first two lines make a private Python for this project. Then open `http://127.0.0.1:5000`. That address means "this same computer", door number 5000. `--debug` restarts the server whenever you save a file. Only use it on your own machine.
--- teach.bn
তুমি যা পাশ করছ, সব একটা আসল project হিসেবে জমা হচ্ছে, এই tutorial-এর পাশে `campus_coin` folder-এ। ওখানে terminal খোলো:

```
python3 -m venv .venv
source .venv/bin/activate
pip install flask
flask run --debug
```

প্রথম দুই line এই project-এর জন্য আলাদা একটা Python বানায়। তারপর খোলো `http://127.0.0.1:5000`। এর মানে "এই computer-টাই", দরজা নম্বর 5000। `--debug` দিলে file save করলেই server নিজে restart হয়। এটা শুধু নিজের computer-এ ব্যবহার করবে।
--- do
Try it now or later. Press the button to go on.
--- do.bn
এখনই করো বা পরে। এগোতে button চাপো।
--- hint
On Windows the second line is: .venv\Scripts\activate || Windows-এ দ্বিতীয় line-টা: .venv\Scripts\activate
