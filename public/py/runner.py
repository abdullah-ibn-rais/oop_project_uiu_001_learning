"""Runs the learner's real Flask project, records what happens, and checks steps.

The same file runs inside the browser (Pyodide) and in tests/verify_course.py.
"""
import ast
import base64
import contextlib
import hashlib
import hmac
import html
import importlib
import io
import json
import linecache
import os
import re
import shutil
import sqlite3
import sys
import traceback

sys.dont_write_bytecode = True

if not hasattr(hashlib, "scrypt"):
    # Browser Python has no OpenSSL. This quick stand-in keeps the same output shape,
    # so werkzeug's generate_password_hash works in the lab. Real Python uses real scrypt.
    def _lab_scrypt(password, *, salt, n, r, p, maxmem=0, dklen=64):
        out, block = b"", b""
        while len(out) < dklen:
            block = hmac.new(password, block + salt + f"{n}:{r}:{p}".encode(), "sha512").digest()
            out += block
        return out[:dklen]

    hashlib.scrypt = _lab_scrypt

import flask  # noqa: E402
from werkzeug.exceptions import HTTPException, MethodNotAllowed, NotFound  # noqa: E402
from werkzeug.routing import RequestRedirect  # noqa: E402
from werkzeug.security import generate_password_hash  # noqa: E402

BASE = os.environ.get("CAMPUS_LAB", "/tmp/campus_lab")
LIVE = os.path.join(BASE, "live")
TEST = os.path.join(BASE, "test")
MAX_LINES = 220

_events = None
_real_connect = sqlite3.connect


def _connect(*args, **kwargs):
    db = _real_connect(*args, **kwargs)

    def seen(sql):
        if _events is not None and sql and not sql.startswith("--"):
            _events.append({"k": "sql", "sql": " ".join(sql.split())})

    db.set_trace_callback(seen)
    return db


sqlite3.connect = _connect


def show(value, depth=0):
    """A short, human view of a variable."""
    if isinstance(value, sqlite3.Row):
        return "row " + show(dict(value), depth)
    if isinstance(value, (list, tuple)) and depth < 2:
        inner = ", ".join(show(v, depth + 1) for v in list(value)[:4])
        if len(value) > 4:
            inner += ", …"
        return ("[%s]" if isinstance(value, list) else "(%s)") % inner
    if isinstance(value, dict) and depth < 2:
        inner = ", ".join(f"{k}: {show(v, depth + 1)}" for k, v in list(value.items())[:8])
        return "{" + inner + "}"
    text = repr(value)
    if re.match(r"^<.* at 0x[0-9a-f]+>$", text) or "object at 0x" in text:
        return f"{type(value).__name__} object"
    return text if len(text) < 70 else text[:67] + "…"


class Project:
    def __init__(self, home):
        self.home = home
        self.app = None
        self.client = None
        self.out = io.StringIO()

    def write(self, files):
        os.makedirs(self.home, exist_ok=True)
        for entry in os.listdir(self.home):
            if entry.endswith(".db"):
                continue
            path = os.path.join(self.home, entry)
            shutil.rmtree(path) if os.path.isdir(path) else os.remove(path)
        for name, text in files.items():
            path = os.path.join(self.home, name)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(text)

    def wipe_db(self):
        if os.path.isdir(self.home):
            for entry in os.listdir(self.home):
                if entry.endswith(".db") or ".db-" in entry:
                    os.remove(os.path.join(self.home, entry))

    def boot(self):
        for name, mod in list(sys.modules.items()):
            if (getattr(mod, "__file__", None) or "").startswith(BASE):
                del sys.modules[name]
        sys.path[:] = [p for p in sys.path if not p.startswith(BASE)]
        sys.path.insert(0, self.home)
        os.chdir(self.home)
        linecache.clearcache()
        importlib.invalidate_caches()
        self.app = None
        with contextlib.redirect_stdout(self.out):
            module = importlib.import_module("app")
        self.app = getattr(module, "app", None)
        if isinstance(self.app, flask.Flask):
            self.app.config["PROPAGATE_EXCEPTIONS"] = True
            self.client = self.app.test_client()
        else:
            self.app = None

    def mod(self, name):
        os.chdir(self.home)
        with contextlib.redirect_stdout(self.out):
            return importlib.import_module(name)


live = Project(LIVE)
test = Project(TEST)


def explain(exc, home):
    """Turn an exception into {type, message, file, line, code, trace}."""
    info = {"type": type(exc).__name__, "message": str(exc), "file": None, "line": None, "code": ""}
    if isinstance(exc, SyntaxError) and exc.filename:
        info.update(file=exc.filename, line=exc.lineno, code=(exc.text or "").strip(), message=exc.msg)
    elif type(exc).__name__ == "TemplateSyntaxError":
        info.update(file="templates/" + (exc.name or ""), line=exc.lineno)
    elif type(exc).__name__ == "TemplateNotFound":
        info["message"] = f"templates/{exc.name}"
    if info["file"] is None:
        for frame in reversed(traceback.extract_tb(exc.__traceback__)):
            if frame.filename.startswith(home):
                info.update(file=frame.filename, line=frame.lineno, code=(frame.line or "").strip())
                break
    if info["file"]:
        info["file"] = info["file"].replace(home + "/", "")
    lines = traceback.format_exception(type(exc), exc, exc.__traceback__)
    keep = [ln for ln in lines if home in ln or not ln.startswith("  File")]
    info["trace"] = "".join(keep).replace(home + "/", "")[-1800:]
    return info


def _tracer(home):
    seen = {}
    count = [0]

    def local(frame, event, arg):
        if event == "line" and count[0] < MAX_LINES and _events is not None:
            count[0] += 1
            now = {}
            for key, val in frame.f_locals.items():
                if not key.startswith("__") and key != "self":
                    try:
                        now[key] = show(val)
                    except Exception:
                        now[key] = "?"
            before = seen.get(id(frame), {})
            seen[id(frame)] = now
            _events.append({
                "k": "line",
                "file": frame.f_code.co_filename.replace(home + "/", ""),
                "line": frame.f_lineno,
                "fn": frame.f_code.co_name,
                "vars": now,
                "changed": [k for k in now if before.get(k) != now[k]],
            })
        return local

    def tracer(frame, event, arg):
        name = frame.f_code.co_filename
        if name.startswith(home) and name.endswith(".py") and not frame.f_code.co_name.startswith("<"):
            return local
        return None

    return tracer


def _session_of(app, client):
    cookie = client.get_cookie("session")
    if not cookie:
        return None
    try:
        data = app.session_interface.get_signing_serializer(app).loads(cookie.decoded_value)
        return {k: show(v) for k, v in data.items()}
    except Exception:
        return {}


def visit(method, path, form=None, headers=None):
    """One request against the live project, with everything that happened on the way."""
    global _events
    app, client = live.app, live.client
    if app is None:
        return {"status": 0, "error": {"type": "NoApp", "message": "", "file": "app.py", "line": None, "code": "", "trace": ""}, "events": [], "headers": {}, "body": ""}
    os.chdir(live.home)
    _events = events = []
    clean = path.split("?")[0]
    events.append({"k": "request", "method": method, "path": path, "form": form or {}, "session": _session_of(app, client), "htmx": bool((headers or {}).get("HX-Request"))})
    try:
        endpoint, args = app.url_map.bind("localhost").match(clean, method=method)
        view = app.view_functions[endpoint]
        code = getattr(view, "__wrapped__", view).__code__
        rule = next((str(r) for r in app.url_map.iter_rules(endpoint)), clean)
        events.append({"k": "match", "fn": endpoint, "rule": rule, "args": {k: show(v) for k, v in args.items()}, "file": code.co_filename.replace(live.home + "/", ""), "line": code.co_firstlineno})
    except MethodNotAllowed as exc:
        events.append({"k": "nomatch", "why": 405, "methods": sorted(set(exc.valid_methods or []) - {"HEAD", "OPTIONS"})})
    except NotFound:
        events.append({"k": "nomatch", "why": 404})
    except RequestRedirect:
        pass
    skip = {"g", "request", "session", "config", "url_for", "get_flashed_messages"}

    def on_template(sender, template, context, **_):
        data = {k: show(v) for k, v in context.items() if k not in skip}
        events.append({"k": "template", "name": template.name, "data": data})

    flask.before_render_template.connect(on_template, app)
    error, status, body, out_headers = None, 500, "", {}
    try:
        sys.settrace(_tracer(live.home))
        try:
            with contextlib.redirect_stdout(live.out):
                res = client.open(path, method=method, data=form or None, headers=headers or {})
        finally:
            sys.settrace(None)
        status, body = res.status_code, res.get_data(as_text=True)
        out_headers = {k: v for k, v in res.headers.items() if k in ("Location", "Content-Type")}
        cookie = bool(res.headers.getlist("Set-Cookie"))
    except Exception as exc:
        error = explain(exc, live.home)
        cookie = False
        events.append({"k": "crash", **error})
    events.append({"k": "response", "status": status, "location": out_headers.get("Location"), "cookie": cookie, "session": _session_of(app, client), "size": len(body)})
    _events = None
    return {"status": status, "headers": out_headers, "body": body, "error": error, "events": events}


def tables(home=None):
    home = home or live.home
    result = []
    for name in sorted(os.listdir(home)) if os.path.isdir(home) else []:
        if not name.endswith(".db"):
            continue
        db = _real_connect(os.path.join(home, name))
        for (table,) in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").fetchall():
            cur = db.execute(f'SELECT * FROM "{table}" ORDER BY rowid DESC LIMIT 60')
            cols = [c[0] for c in cur.description]
            result.append({"name": table, "cols": cols, "rows": [list(r) for r in cur.fetchall()][::-1]})
        db.close()
    return result


# ---------- ready-made people, shops and orders ----------

def _cols(db, table):
    return [r[1] for r in db.execute(f"PRAGMA table_info({table})")]


def _put(db, table, **values):
    cols = _cols(db, table)
    if not cols:
        return None
    values = {k: v for k, v in values.items() if k in cols}
    marks = ", ".join("?" for _ in values)
    return db.execute(f"INSERT OR IGNORE INTO {table} ({', '.join(values)}) VALUES ({marks})", list(values.values())).lastrowid


_hash = {}


def make(name, role="student", home=None, password="1234", **extra):
    _hash.setdefault(password, generate_password_hash(password))
    db = _real_connect(os.path.join(home or test.home, "campus.db"))
    values = {"status": "approved", "coins": 100 if role == "student" else 0, **extra}
    new_id = _put(db, "users", name=name, password=_hash[password], role=role, **values)
    db.commit()
    db.close()
    return new_id


FOODS = [(1, 1, "Samosa", 6, 10, 20), (2, 1, "Tea", 4, 8, 30), (3, 1, "Burger", 25, 40, 5),
         (4, 2, "Notebook", 20, 30, 12), (5, 2, "Pen", 5, 8, 50)]
SALES = [(1, 1, 3, 9), (2, 1, 2, 9), (1, 2, 4, 10), (1, 1, 5, 13), (3, 2, 1, 13), (2, 2, 6, 13), (3, 1, 2, 13),
         (1, 2, 4, 13), (5, 1, 4, 11), (4, 2, 1, 11), (5, 2, 5, 15), (2, 1, 1, 15), (4, 1, 2, 16)]


def seed(home=None, orders=False):
    home = home or test.home
    path = os.path.join(home, "campus.db")
    if not os.path.exists(path):
        return
    db = _real_connect(path)
    has = bool(_cols(db, "users"))
    db.close()
    if not has:
        return
    rafi = make("rafi", home=home)
    nadia = make("nadia", home=home)
    make("karim", "vendor", home=home, shop_id=1)
    make("mitu", "vendor", home=home, shop_id=2)
    make("tania", home=home, status="pending", coins=0)
    db = _real_connect(path)
    _put(db, "shops", id=1, name="Canteen", coins=500)
    _put(db, "shops", id=2, name="Stationery", coins=300)
    for (fid, shop, name, cost, price, stock) in FOODS:
        _put(db, "foods", id=fid, shop_id=shop, name=name, cost=cost, price=price, stock=stock)
    if orders:
        food = {f[0]: f for f in FOODS}
        for day, (fid, who, qty, hour) in enumerate(SALES):
            _put(db, "orders", student_id=rafi if who == 1 else nadia, shop_id=food[fid][1], food_id=fid, quantity=qty,
                 price=food[fid][4], cost=food[fid][3], status="accepted", created_at=f"2026-03-{day % 5 + 1:02d} {hour:02d}:15:00")
    db.commit()
    db.close()


# ---------- what step checks can use ----------

class Page:
    def __init__(self, res, path):
        self.status = res.status_code
        self.raw = res.get_data(as_text=True)
        self.text = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", self.raw)).split())
        self.location = res.headers.get("Location")
        self.path = path

    def __contains__(self, word):
        return str(word).lower() in self.text.lower()


class Browser:
    """A pretend visitor with its own cookies."""

    def __init__(self):
        self.client = test.app.test_client()

    def _open(self, method, path, form=None, htmx=False, args=None):
        os.chdir(test.home)
        head = {"Referer": "http://localhost" + path}
        if htmx:
            head["HX-Request"] = "true"
        with contextlib.redirect_stdout(test.out):
            res = self.client.open(path, method=method, data=form, headers=head, query_string=args)
        return Page(res, path)

    def get(self, path, htmx=False, **args):
        return self._open("GET", path, htmx=htmx, args=args or None)

    def post(self, path, htmx=False, **form):
        return self._open("POST", path, form, htmx=htmx)

    def go(self, path, **form):
        """Post, then follow redirects like a real browser."""
        page = self.post(path, **form)
        return self.follow(page)

    def follow(self, page):
        for _ in range(5):
            if page.status not in (301, 302, 303) or not page.location:
                break
            page = self.get(page.location.replace("http://localhost", ""))
        return page

    def open(self, path):
        return self.follow(self.get(path))


def enter(name):
    who = Browser()
    who.go("/login", name=name, password="admin123" if name == "admin" else "1234")
    return who


def rows(sql, *args):
    db = _real_connect(os.path.join(test.home, "campus.db"))
    db.row_factory = sqlite3.Row
    out = db.execute(sql, args).fetchall()
    db.close()
    return out


def one(sql, *args):
    found = rows(sql, *args)
    return found[0][0] if found else None


def run_sql(sql, *args):
    db = _real_connect(os.path.join(test.home, "campus.db"))
    try:
        db.execute(sql, args)
        db.commit()
    finally:
        db.close()


def raises(kind, fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except Exception as exc:
        return kind in [c.__name__ for c in type(exc).__mro__]
    return False


def check(files, checks):
    results = []
    with open_quiet():
        for source in checks:
            test.write(files)
            test.wipe_db()
            space = {"Browser": Browser, "enter": enter, "make": make, "seed": seed, "rows": rows, "one": one,
                     "run_sql": run_sql, "raises": raises, "mod": test.mod, "re": re, "flask": flask,
                     "code": lambda name: files.get(name, "")}
            try:
                test.boot()
                space["app"] = test.app
                exec(compile(source, "<check>", "exec"), space)
                results.append({"ok": True})
            except AssertionError as exc:
                results.append({"ok": False, "note": str(exc)})
            except Exception as exc:
                results.append({"ok": False, "error": explain(exc, test.home)})
    return results


@contextlib.contextmanager
def open_quiet():
    global _events
    keep, _events = _events, None
    try:
        yield
    finally:
        _events = keep


def dump_db():
    out = {}
    for name in os.listdir(live.home) if os.path.isdir(live.home) else []:
        if name.endswith(".db"):
            with open(os.path.join(live.home, name), "rb") as fh:
                out[name] = base64.b64encode(fh.read()).decode()
    return out


def load(files, fresh=False, people=False, orders=False, dbs=None):
    live.out = io.StringIO()
    old = live.client.get_cookie("session") if live.client and not fresh else None
    live.write(files)
    if fresh:
        live.wipe_db()
    for name, data in (dbs or {}).items():
        with open(os.path.join(live.home, os.path.basename(name)), "wb") as fh:
            fh.write(base64.b64decode(data))
    try:
        with open_quiet():
            live.boot()
        if live.client and old:
            live.client.set_cookie("session", old.value)
        if fresh and people:
            seed(live.home, orders)
        return {"ok": True, "app": live.app is not None, "out": live.out.getvalue()}
    except BaseException as exc:
        return {"ok": False, "error": explain(exc, live.home), "out": live.out.getvalue()}


def try_it(source):
    """Run a few lines against the live project, like the Python prompt does."""
    live.out = out = io.StringIO()
    space = {"re": re}
    try:
        for name in sorted(os.listdir(live.home)):
            if name.endswith(".py"):
                mod = live.mod(name[:-3])
                space.update({k: v for k, v in vars(mod).items() if not k.startswith("__")})

        def person(name):
            row = space["get_db"]().execute("SELECT * FROM users WHERE name = ?", (name,)).fetchone()
            return space["make_user"](row)

        space["person"] = person
        tree = ast.parse(source, "<your lines>")
        with contextlib.redirect_stdout(out), open_quiet():
            for node in tree.body:
                if isinstance(node, ast.Expr):
                    value = eval(compile(ast.Expression(node.value), "<your lines>", "eval"), space)
                    if value is not None:
                        text = repr(value)
                        print(show(value) if " object at 0x" in text else text[:900])
                else:
                    exec(compile(ast.Module([node], []), "<your lines>", "exec"), space)
        return {"out": out.getvalue()}
    except BaseException as exc:
        return {"out": out.getvalue(), "error": explain(exc, live.home)}


def handle(message):
    """JSON in, JSON out. The web worker only ever calls this."""
    msg = json.loads(message)
    op = msg["op"]
    if op == "load":
        res = load(msg["files"], msg.get("fresh", False), msg.get("people", False), msg.get("orders", False), msg.get("dbs"))
        res["tables"] = tables()
    elif op == "visit":
        live.out = io.StringIO()
        res = visit(msg["method"], msg["path"], msg.get("form"), msg.get("headers"))
        res["tables"], res["out"] = tables(), live.out.getvalue()
    elif op == "dump":
        res = {"dbs": dump_db()}
    elif op == "try":
        res = try_it(msg["code"])
        res["tables"] = tables()
    elif op == "check":
        res = {"results": check(msg["files"], msg["checks"])}
    else:
        res = {"error": "unknown op"}
    return json.dumps(res, default=str)
