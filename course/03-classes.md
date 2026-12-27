# Three kinds of people: classes || তিন ধরনের মানুষ: class
> Student, Vendor and Admin share most things and differ in a few. || Student, Vendor আর Admin-এর বেশিরভাগ এক, অল্প কিছু আলাদা।

## A person as an object || মানুষ যখন object

=== a3-01 || An empty blueprint || ফাঁকা একটা blueprint
file: models.py
--- teach
A person is two loose variables now, `name` and `role`. Coins and a shop will follow. Loose things get lost, so we put them together.

A **class** is a blueprint. `pass` means "nothing here yet". Calling the class makes an **object**, one real thing.
--- teach.bn
এখন একজন মানুষ মানে দুইটা আলগা variable, `name` আর `role`। পরে coin আসবে, দোকান আসবে। আলগা জিনিস হারায়, তাই একসাথে বাঁধব।

**Class** হলো blueprint। `pass` মানে "এখানে এখনো কিছু নেই"। Class-কে call করলে তৈরি হয় একটা **object**, মানে আসল একটা জিনিস।
--- do
In `models.py`: `class User:` and under it, 4 spaces in, `pass`
--- do.bn
`models.py`-তে: `class User:`, তার নিচে ৪ space ভেতরে `pass`
--- hint
Class names start with a capital letter. || Class-এর নাম uppercase letter দিয়ে শুরু হয়।
--- try
User()
--- write models.py
class User:
    pass
--- check You can make a User || User বানানো যায়
assert mod("models").User()

=== a3-02 || Give it a name at birth || জন্মের সময়ই নাম দাও
file: models.py
viz: init
--- teach
`__init__` is a function inside the class that runs by itself at the moment an object is made. Whatever you put in the brackets arrives there. `self` is the new object, and `self.name = name` writes the name onto it.
--- teach.bn
`__init__` হলো class-এর ভেতরের একটা function, object তৈরি হওয়ার মুহূর্তে নিজে থেকেই চলে। Bracket-এ যা দেবে, সেটা এখানে এসে পৌঁছায়। `self` হলো সদ্য জন্মানো object-টা, আর `self.name = name` মানে নামটা তার গায়ে লিখে দেওয়া।
--- do
Replace `pass` with:

```
    def __init__(self, name):
        self.name = name
```
--- do.bn
`pass`-এর জায়গায়:

```
    def __init__(self, name):
        self.name = name
```
--- hint
You give one value, User("Rafi"). Python adds self on its own. || তুমি দেবে একটা value, User("Rafi")। self-টা Python নিজেই দেয়।
--- try
rafi = User("Rafi")
nadia = User("Nadia")
rafi.name
nadia.name
--- edit models.py
<<<<
    pass
====
    def __init__(self, name):
        self.name = name
>>>>
--- check Each user keeps their own name || প্রত্যেকে নিজের নাম রাখে
U = mod("models").User
a, b = U("A"), U("B")
assert (a.name, b.name) == ("A", "B")

=== > a3-03 || Forget `self.` || `self.` ভুলে যাও
file: models.py
--- teach
The trickiest line in every beginner's class. What if you write `name = name`?
--- teach.bn
Class শেখার সময় সবচেয়ে প্যাঁচানো line এটা। শুধু `name = name` লিখলে কী হয়?
--- do
Change the line to `name = name` and look at the result on the right.
--- do.bn
line-টা করো `name = name`, আর ডানপাশে ফল দেখো।
--- hint
Remove only self and the dot. || শুধু self আর dot মোছো।
--- try
rafi = User("Rafi")
rafi.name
--- edit models.py
<<<<
        self.name = name
====
        name = name
>>>>
--- check The user forgets the name || User নামটা ভুলে যায়
assert not hasattr(mod("models").User("A"), "name")

=== > a3-04 || Write it on the object || object-এর গায়েই লেখো
file: models.py
--- teach
"'User' object has no attribute 'name'". The plain `name` lives only while `__init__` runs, then it is gone. What is written on `self` stays as long as the object does.
--- teach.bn
"'User' object has no attribute 'name'"। শুধু `name` বেঁচে থাকে `__init__` যতক্ষণ চলে, তারপর শেষ। আর `self`-এর গায়ে যা লেখা, সেটা object যতদিন আছে ততদিন থাকে।
--- do
Bring back `self.name = name`.
--- do.bn
`self.name = name` ফিরিয়ে আনো।
--- hint
Left is the object's name, right is what came in. || বামে object-এর নাম, ডানে যেটা এলো।
--- try
rafi = User("Rafi")
rafi.name
--- edit models.py
<<<<
        name = name
====
        self.name = name
>>>>
--- check It remembers again || আবার মনে রাখছে
assert mod("models").User("A").name == "A"

=== a3-05 || Teach it to speak || কথা বলতে শেখাও
file: models.py
--- teach
A function inside a class is called a **method**. The object calls it with a dot: `rafi.greeting()`. Inside, `self` is whoever was before the dot.
--- teach.bn
Class-এর ভেতরের function-কে বলে **method**। Object সেটা dot দিয়ে ডাকে: `rafi.greeting()`। ভেতরে `self` হলো dot-এর আগে যে ছিল, সে।
--- do
Add a method:

```
    def greeting(self):
        return f"Hello {self.name}"
```
--- do.bn
একটা method যোগ করো:

```
    def greeting(self):
        return f"Hello {self.name}"
```
--- hint
def lines up with def __init__. || def-টা def __init__-এর সমান সারিতে।
--- try
User("Rafi").greeting()
User("Nadia").greeting()
--- edit models.py
<<<<
        self.name = name
====
        self.name = name

    def greeting(self):
        return f"Hello {self.name}"
>>>>
--- check Everyone greets with their own name || যার যার নামে হ্যালো
U = mod("models").User
assert U("A").greeting() == "Hello A" and U("B").greeting() == "Hello B"

## Children of User || User-এর সন্তানেরা

=== a3-06 || A Student is a User || Student-ও একজন User
file: models.py
--- teach
A student also has a name and a greeting. Don't copy: put the parent's name in brackets. This is **inheritance**. The child is empty and can still do everything the parent can.
--- teach.bn
Student-এরও নাম আছে, সে-ও হ্যালো বলে। Copy করবে না: bracket-এ parent-এর নাম লিখে দাও। এটাই **inheritance**। Child-এর ভেতরটা ফাঁকা, তবু parent যা পারে সে-ও তা পারে।
--- do
Below, with two blank lines between:

```
class Student(User):
    pass
```
--- do.bn
নিচে, মাঝে দুইটা blank line রেখে:

```
class Student(User):
    pass
```
--- hint
class starts at the very left again. || class আবার একদম বাম থেকে শুরু।
--- try
Student("Rafi").greeting()
isinstance(Student("Rafi"), User)
--- add models.py
class Student(User):
    pass
--- check A Student can greet || Student হ্যালো বলতে পারে
m = mod("models")
assert issubclass(m.Student, m.User) and m.Student("A").greeting() == "Hello A"

=== a3-07 || Something of its own || নিজের একটা জিনিস
file: models.py
--- teach
Each student has a different name, so `name` is on the object. But all students have the same role, so `role` is written directly in the class, once for all of them.
--- teach.bn
একেক student-এর নাম একেক রকম, তাই `name` থাকে object-এ। কিন্তু সবার role একই, তাই `role` লেখা হয় সরাসরি class-এ, সবার জন্য একবার।
--- do
Replace `pass` with `role = "student"`.
--- do.bn
`pass`-এর জায়গায় `role = "student"` লেখো।
--- hint
No self here. This line belongs to the class. || এখানে self নেই। line-টা class-এর।
--- try
Student("Rafi").role
Student("Nadia").role
--- edit models.py
<<<<
class Student(User):
    pass
====
class Student(User):
    role = "student"
>>>>
--- check A Student has the role `student` || Student-এর role `student`
assert mod("models").Student("A").role == "student"

=== a3-08 || Two more children || আরও দুই সন্তান
file: models.py
--- teach
Same pattern twice, without my code.
--- teach.bn
একই কায়দা আরও দুইবার, আমার code ছাড়া।
--- do
Write `Vendor` with the role `"vendor"` and `Admin` with the role `"admin"`. Both are Users.
--- do.bn
`Vendor` লেখো, role `"vendor"`, আর `Admin`, role `"admin"`। দুইজনই User।
--- hint
class Vendor(User): || class Vendor(User):
--- try
[Student("Rafi").role, Vendor("Karim").role, Admin("Mina").role]
--- add models.py
class Vendor(User):
    role = "vendor"


class Admin(User):
    role = "admin"
--- check Vendor and Admin have their roles || Vendor আর Admin-এর role আছে
m = mod("models")
assert m.Vendor("a").role == "vendor" and m.Admin("a").role == "admin" and issubclass(m.Vendor, m.User) and issubclass(m.Admin, m.User)

=== a3-09 || One sentence, three answers || এক বাক্য, তিন উত্তর
file: models.py
viz: classes
--- teach
Now `greeting` should say the role too. You change it once, in the parent. `self` is the child, so `self.role` finds the child's role.

Python looks in the child first, then climbs up. Try it in the diagram.
--- teach.bn
এবার `greeting`-এ role-ও থাকবে। বদলাবে একবার, শুধু parent-এ। `self` তো child নিজে, তাই `self.role` child-এর role-ই পায়।

Python আগে child-এ খোঁজে, না পেলে উপরে ওঠে। diagram-এ চেষ্টা করে দেখো।
--- do
Return `f"Hello {self.name}, you are {self.role}"`
--- do.bn
return করো `f"Hello {self.name}, you are {self.role}"`
--- hint
Only the one line in User changes. || শুধু User-এর একটা line বদলাবে।
--- try
Student("Rafi").greeting()
Vendor("Karim").greeting()
--- edit models.py
<<<<
        return f"Hello {self.name}"
====
        return f"Hello {self.name}, you are {self.role}"
>>>>
--- check Each kind says its own role || যে যার role বলে
m = mod("models")
assert m.Student("A").greeting() == "Hello A, you are student" and m.Admin("B").greeting() == "Hello B, you are admin"

=== > a3-10 || And a plain User? || আর শুধু User হলে?
file: models.py
--- teach
`User("x").greeting()` crashes: nobody wrote a `role` in `User`. A parent should have everything its own methods use, so give it a default. Children cover it with their own.
--- teach.bn
`User("x").greeting()` crash করে: `User`-এ তো কেউ `role` লেখেনি। Parent-এর method যা যা ব্যবহার করে, সব তার নিজের কাছেও থাকা উচিত। তাই একটা default দাও। Child-রা নিজেরটা দিয়ে সেটা ঢেকে দেবে।
--- do
In `User`, above `__init__`: `role = "nobody"` and a blank line.
--- do.bn
`User`-এ, `__init__`-এর উপরে: `role = "nobody"`, তারপর একটা blank line।
--- hint
Same indentation as def. || def-এর সমান indentation।
--- try
User("x").greeting()
Student("Rafi").greeting()
--- edit models.py
<<<<
class User:
====
class User:
    role = "nobody"

>>>>
--- check User has a default, children keep theirs || User-এর default আছে, child-দের নিজেরটা আছে
m = mod("models")
assert m.User("x").role == "nobody" and m.Student("x").role == "student"

## Promises || কথা দেওয়া

=== a3-11 || Nobody is "just a User" || শুধু "User" কেউ নেই
file: models.py
--- teach
You see buses and rickshaws on the road, never "a vehicle". In the same way everyone here is a student, a vendor or an admin. `User` is only the shared part.

Python can forbid making one. First step: `ABC`, short for abstract base class.
--- teach.bn
রাস্তায় বাস দেখো, রিকশা দেখো, কিন্তু "যানবাহন" নামে কিছু দেখো না। তেমনি এখানে সবাই হয় student, নয় vendor, নয় admin। `User` শুধু মিলটুকু।

শুধু User বানানো Python-কে দিয়ে নিষেধ করানো যায়। প্রথম step `ABC`, মানে abstract base class।
--- do
1. First line of the file: `from abc import ABC, abstractmethod`
2. Change to `class User(ABC):`
--- do.bn
১. file-এর প্রথম line: `from abc import ABC, abstractmethod`
২. বদলে করো `class User(ABC):`
--- hint
Two blank lines between the import and the class. || import আর class-এর মাঝে দুইটা blank line।
--- try
User("x").greeting()
--- edit models.py
<<<<
class User:
====
from abc import ABC, abstractmethod


class User(ABC):
>>>>
--- check User is an ABC || User একটা ABC
import abc
assert isinstance(mod("models").User, abc.ABCMeta)

=== a3-12 || A promise every child must keep || যে কথা সব সন্তানকে রাখতে হবে
file: models.py
--- teach
It still works, because nothing is abstract yet. Now the promise: every kind of person has a `menu`, their list of links. How it looks is not the parent's business.

`@abstractmethod` means "children **must** write this". A line in triple quotes says what it is for.
--- teach.bn
এখনো চলছে, কারণ abstract কিছু তো নেই। এবার আসল কথা: সব ধরনের মানুষের একটা `menu` থাকবে, মানে তার link-এর list। দেখতে কেমন হবে, সেটা parent-এর মাথাব্যথা না।

`@abstractmethod` মানে "child-কে এটা **লিখতেই হবে**"। triple quote-এর line-টা বলে জিনিসটা কীসের জন্য।
--- do
At the end of `User`:

```
    @abstractmethod
    def menu(self):
        """Links this person can see: {text: address}."""
```
--- do.bn
`User`-এর শেষে:

```
    @abstractmethod
    def menu(self):
        """Links this person can see: {text: address}."""
```
--- hint
Leave a blank line after greeting. || greeting-এর পরে একটা blank line।
--- try
User("x")
--- edit models.py
<<<<
        return f"Hello {self.name}, you are {self.role}"
====
        return f"Hello {self.name}, you are {self.role}"

    @abstractmethod
    def menu(self):
        """Links this person can see: {text: address}."""
>>>>
--- check A plain User can no longer be made || শুধু User আর বানানো যায় না
assert raises("TypeError", mod("models").User, "x")

=== a3-13 || Student keeps the promise || Student কথা রাখল
file: models.py
--- teach
`Student("Rafi")` is broken now too, because it hasn't written its `menu`. Good: Python found the forgotten work for you.

A menu is a dictionary, text → address. Those pages don't exist yet. See it as your to-do list.
--- teach.bn
`Student("Rafi")`-ও এখন ভাঙা, কারণ সে তার `menu` লেখেনি। ভালোই তো: কোন কাজ বাকি, Python নিজেই ধরিয়ে দিল।

Menu একটা dictionary, লেখা → address। page-গুলো এখনো নেই। ধরে নাও এটা তোমার to-do list।
--- do
In `Student`, after a blank line:

```
    def menu(self):
        return {"Shops": "/shops", "Work board": "/work", "My coins": "/coins", "My orders": "/orders"}
```
--- do.bn
`Student`-এ, একটা blank line-এর পরে:

```
    def menu(self):
        return {"Shops": "/shops", "Work board": "/work", "My coins": "/coins", "My orders": "/orders"}
```
--- hint
Without @abstractmethod this time: here is the real one. || এবার @abstractmethod ছাড়া, কারণ এটাই আসলটা।
--- try
Student("Rafi").menu()
Student("Rafi").menu()["My coins"]
--- edit models.py
<<<<
    role = "student"
====
    role = "student"

    def menu(self):
        return {"Shops": "/shops", "Work board": "/work", "My coins": "/coins", "My orders": "/orders"}
>>>>
--- check Students work again, with a menu || Student আবার চলে, menu সহ
m = mod("models").Student("A").menu()
assert m["Shops"] == "/shops" and m["Work board"] == "/work" and m["My coins"] == "/coins" and m["My orders"] == "/orders"

=== a3-14 || Vendor and Admin too || Vendor আর Admin-ও
file: models.py
--- teach
Same method name, their own content. That is **polymorphism**: one question, a different answer from each.
--- teach.bn
Method-এর নাম একই, ভেতরটা যার যার। এটাই **polymorphism**: প্রশ্ন এক, উত্তর একেকজনের একেক রকম।
--- do
- `Vendor`: `Shops` → `/shops`, `Orders` → `/orders`
- `Admin`: `Approvals` → `/admin`, `Shops` → `/shops`, `Insights` → `/insights`
--- do.bn
- `Vendor`: `Shops` → `/shops`, `Orders` → `/orders`
- `Admin`: `Approvals` → `/admin`, `Shops` → `/shops`, `Insights` → `/insights`
--- hint
Each class gets its own def menu(self): || প্রতিটা class-এ নিজের def menu(self):
--- try
for person in [Student("Rafi"), Vendor("Karim"), Admin("Mina")]:
    print(person.role, list(person.menu()))
--- edit models.py
<<<<
    role = "vendor"
====
    role = "vendor"

    def menu(self):
        return {"Shops": "/shops", "Orders": "/orders"}
>>>>
<<<<
    role = "admin"
====
    role = "admin"

    def menu(self):
        return {"Approvals": "/admin", "Shops": "/shops", "Insights": "/insights"}
>>>>
--- check Both have their own menu || দুইজনের নিজের menu আছে
m = mod("models")
assert m.Vendor("a").menu() == {"Shops": "/shops", "Orders": "/orders"} and m.Admin("a").menu()["Approvals"] == "/admin" and m.Admin("a").menu()["Insights"] == "/insights"

## From a word to an object || শব্দ থেকে object

=== a3-15 || A phone book of classes || Class-এর ফোনবুক
file: models.py
--- teach
The form sends the text `"vendor"`. You need the class `Vendor`. A dictionary can connect them, because in Python even a class is something you can put in a dictionary.

No brackets after the names: you store the blueprint, not a person.
--- teach.bn
Form থেকে আসে লেখা `"vendor"`। তোমার লাগবে class `Vendor`। একটা dictionary দুইটাকে জুড়তে পারে, কারণ Python-এ class-কেও dictionary-তে রাখা যায়।

নামের পরে bracket নেই: রাখছ blueprint-টা, মানুষ না।
--- do
At the bottom: `ROLES = {"student": Student, "vendor": Vendor, "admin": Admin}`
--- do.bn
একদম নিচে: `ROLES = {"student": Student, "vendor": Vendor, "admin": Admin}`
--- hint
Text on the left has quotes, classes on the right have none. || বামের লেখায় quote, ডানের class-এ নেই।
--- try
ROLES["vendor"]
ROLES["vendor"]("Karim").greeting()
--- add models.py
ROLES = {"student": Student, "vendor": Vendor, "admin": Admin}
--- check Words lead to classes || শব্দ থেকে class পাওয়া যায়
m = mod("models")
assert m.ROLES == {"student": m.Student, "vendor": m.Vendor, "admin": m.Admin}

=== a3-16 || The person maker || মানুষ বানানোর function
file: models.py
--- teach
`ROLES[role](name)` is a tricky line, so read it in two steps. `ROLES[role]` finds the class. Then `(name)` calls it and an object comes out. A function that builds the right object is called a **factory**.
--- teach.bn
`ROLES[role](name)` line-টা প্যাঁচানো, তাই দুই step-এ পড়ো। `ROLES[role]` class-টা খুঁজে আনে। তারপর `(name)` সেটাকে call করে, আর object বেরিয়ে আসে। যে function ঠিক object-টা বানিয়ে দেয়, তাকে বলে **factory**।
--- do
```
def make_user(role, name):
    return ROLES[role](name)
```
--- do.bn
```
def make_user(role, name):
    return ROLES[role](name)
```
--- hint
Not inside a class. It starts at the very left. || কোনো class-এর ভেতরে না। একদম বাম থেকে।
--- try
someone = make_user("vendor", "Karim")
someone.greeting()
--- add models.py
def make_user(role, name):
    return ROLES[role](name)
--- check It makes the right kind of person || ঠিক ধরনের মানুষ বানায়
m = mod("models")
assert isinstance(m.make_user("admin", "x"), m.Admin) and m.make_user("student", "Z").name == "Z"

## Objects on the website || website-এ object

=== a3-17 || Bring your class into the app || নিজের class app-এ আনো
file: app.py
open: /login
--- teach
Importing from your own file is the same as from Flask: the file name without `.py`.
--- teach.bn
নিজের file থেকে import করাও Flask-এর মতোই: file-এর নাম, `.py` ছাড়া।
--- do
Below the flask import, after a blank line: `from models import make_user`
--- do.bn
flask import-এর নিচে, একটা blank line-এর পরে: `from models import make_user`
--- hint
models, not models.py. || models, models.py না।
--- edit app.py
<<<<
from flask import Flask, render_template, request
====
from flask import Flask, render_template, request

from models import make_user
>>>>
--- check `app.py` knows `make_user` || `app.py` `make_user`-কে চেনে
assert hasattr(mod("app"), "make_user")

=== a3-18 || Send the whole person || পুরো মানুষটাকেই পাঠাও
file: app.py
open: /login
--- teach
So far you sent loose values. Now build one object and send that. Templates can call methods too: `{{ user.greeting() }}`.
--- teach.bn
এতদিন আলগা value পাঠাতে। এবার একটা object বানিয়ে সেটাই পাঠাও। Template-ও method ডাকতে পারে: `{{ user.greeting() }}`।
--- do
1. In the `else`, above the return: `user = make_user(role, name)`
2. Send only `user=user`
3. In `welcome.html`: `<h1>{{ user.greeting() }}</h1>`
--- do.bn
১. `else`-এ, return-এর উপরে: `user = make_user(role, name)`
২. শুধু `user=user` পাঠাও
৩. `welcome.html`-এ: `<h1>{{ user.greeting() }}</h1>`
--- hint
The template no longer knows name or role. It asks the object. || Template আর name বা role চেনে না। সে object-কে জিজ্ঞেস করে।
--- edit app.py
<<<<
            return render_template("welcome.html", name=name, role=role)
====
            user = make_user(role, name)
            return render_template("welcome.html", user=user)
>>>>
--- edit templates/welcome.html
<<<<
<h1>Hello {{ name }}, you are {{ role }}</h1>
====
<h1>{{ user.greeting() }}</h1>
>>>>
--- check The object speaks on the page || page-এ object নিজেই কথা বলে
assert "greeting()" in code("templates/welcome.html") and "hello karim, you are vendor" in Browser().post("/login", name="Karim", role="vendor")

=== a3-19 || Loop over the menu || Menu-র উপর loop
file: templates/welcome.html
open: /login
--- teach
A dictionary has pairs. `.items()` hands them out one by one, and `for text, address in` catches both halves of a pair at once.
--- teach.bn
Dictionary-তে থাকে জোড়া। `.items()` একটা একটা করে জোড়া দেয়, আর `for text, address in` জোড়ার দুই অংশ একসাথে ধরে।
--- do
Under the heading:

```
<ul>
  {% for text, address in user.menu().items() %}
  <li>{{ text }}</li>
  {% endfor %}
</ul>
```
--- do.bn
heading-এর নিচে:

```
<ul>
  {% for text, address in user.menu().items() %}
  <li>{{ text }}</li>
  {% endfor %}
</ul>
```
--- hint
You choose the words text and address. Their order matters. || text আর address তোমার দেওয়া নাম। ক্রমটা জরুরি।
--- edit templates/welcome.html
<<<<
<h1>{{ user.greeting() }}</h1>
====
<h1>{{ user.greeting() }}</h1>
<ul>
  {% for text, address in user.menu().items() %}
  <li>{{ text }}</li>
  {% endfor %}
</ul>
>>>>
--- check Different people see different lines || একেকজন একেক list দেখে
s = Browser().post("/login", name="A", role="student"); a = Browser().post("/login", name="B", role="admin")
assert "work board" in s and "approvals" in a and "approvals" not in s

=== a3-20 || Make them links || এগুলোকে link বানাও
file: templates/welcome.html
open: /login
--- teach
Notice what is missing here: no `if role == "student"` anywhere. The page only asks `user.menu()`. Add a fourth kind of person next year, and this file won't change.
--- teach.bn
খেয়াল করো কী নেই: কোথাও `if role == "student"` নেই। page শুধু বলে `user.menu()`। সামনের বছর চতুর্থ ধরনের মানুষ যোগ করলেও এই file-এ হাত দিতে হবে না।
--- do
Change the line to `<li><a href="{{ address }}">{{ text }}</a></li>`. Clicking gives 404 for now.
--- do.bn
line-টা করো `<li><a href="{{ address }}">{{ text }}</a></li>`। click করলে আপাতত 404 আসবে।
--- hint
address goes in href, text goes between the tags. || address যাবে href-এ, text যাবে দুই tag-এর মাঝে।
--- edit templates/welcome.html
<<<<
  <li>{{ text }}</li>
====
  <li><a href="{{ address }}">{{ text }}</a></li>
>>>>
--- check The links have addresses || Link-এ address আছে
assert 'href="/coins"' in Browser().post("/login", name="A", role="student").raw and 'href="/admin"' in Browser().post("/login", name="A", role="admin").raw

## Ask the parent || Parent-কে জিজ্ঞেস করো

=== a3-21 || Replace what the parent said || Parent-এর কথা বদলে দাও
file: models.py
open: /login
--- teach
The admin wants an extra remark. If a child writes a method that the parent also has, the child's version wins. That is **overriding**.
--- teach.bn
Admin বাড়তি একটা কথা চায়। Parent-এর যে method আছে, child সেটা আবার লিখলে child-এরটাই চলে। এটাই **overriding**।
--- do
In `Admin`, between `role` and `menu`:

```
    def greeting(self):
        return "(you approve everyone)"
```
--- do.bn
`Admin`-এ, `role` আর `menu`-র মাঝে:

```
    def greeting(self):
        return "(you approve everyone)"
```
--- hint
Blank lines before and after. || আগে-পরে blank line।
--- try
Admin("Mina").greeting()
Student("Rafi").greeting()
--- edit models.py
<<<<
    role = "admin"
====
    role = "admin"

    def greeting(self):
        return "(you approve everyone)"
>>>>
--- check Only the admin changed || শুধু admin বদলেছে
m = mod("models")
assert "approve everyone" in m.Admin("A").greeting() and m.Student("A").greeting() == "Hello A, you are student"

=== a3-22 || Keep both || দুইটাই রাখো
file: models.py
open: /login
--- teach
But now the "Hello" is lost! We wanted to **add**, not replace. `super()` means "my parent". Let it say its sentence first, then add yours.
--- teach.bn
কিন্তু "Hello" তো হারিয়ে গেল! আমরা চেয়েছিলাম **জুড়তে**, বদলাতে না। `super()` মানে "আমার parent"। আগে তাকে তার কথা বলতে দাও, তারপর নিজেরটা জোড়ো।
--- do
`return super().greeting() + " (you approve everyone)"`
--- do.bn
`return super().greeting() + " (you approve everyone)"`
--- hint
A space after the quote, or the words stick together. || quote-এর পরে একটা space, নাহলে শব্দ লেগে যাবে।
--- try
Admin("Mina").greeting()
--- edit models.py
<<<<
        return "(you approve everyone)"
====
        return super().greeting() + " (you approve everyone)"
>>>>
--- check The admin says both parts || Admin দুইটাই বলে
assert mod("models").Admin("A").greeting() == "Hello A, you are admin (you approve everyone)" and "super()" in code("models.py")
