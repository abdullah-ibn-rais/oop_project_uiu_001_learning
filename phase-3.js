(function () {
  'use strict';

  window.STUDY_PHASE_3 = {
    id: 'phase-3',
    number: 3,
    shortTitle: 'Phase 3',
    title: 'Phase 3: Auth, OOP Roles & Fluid HTMX Interactions',
    tagline: 'Sessions, hashed passwords, OOP role guards, live search, hx-confirm, delete & OOB swaps',
    lessons: [
      {
        id: 'p3-01',
        phase: 'phase-3',
        title: 'Sessions, Cookies, Signup & Hashed Passwords',
        summary: 'Replace plaintext passwords and hardcoded secrets with Werkzeug password hashing, signed sessions, and @app.before_request.',
        stackBadges: ['Flask', 'SQLite', 'Security'],
        problem: {
          heading: 'Why Plaintext Passwords & Hardcoded secret_key="12345" Are Critical Flaws',
          paragraphs: [
            'In School Shop v0, `users` stores passwords in plain text (`admin` / `admin`) and sets `app.secret_key = "12345"`. Anyone who reads `school.db` sees every student\'s real password — and anyone who knows `"12345"` can forge a Flask session cookie claiming `session["user_id"] = 1` (Admin)!',
            'Furthermore, HTTP is stateless: every request arrives with no built-in memory of who logged in unless you load the current user cleanly on every request via `@app.before_request` and `g.user`.'
          ]
        },
        analogy: {
          title: 'Tamper-Proof Festival Wristband + One-Way Password Fingerprint',
          paragraphs: [
            'A **password hash** (`generate_password_hash`) is like a fingerprint: you can verify a password matches it (`check_password_hash`), but nobody can turn the hash back into the original password.',
            'A Flask **signed session cookie** is a tamper-proof wristband holding `{"user_id": 2}` signed with `SECRET_KEY`. Users can read what\'s on the wristband, so never put secrets in `session` — but they CANNOT edit `user_id` to `1` because changing one letter breaks the cryptographic signature!'
          ]
        },
        diagramId: 'p3-01',
        syntax: {
          intro: 'Hash passwords before `INSERT`, verify with `check_password_hash()`, check `approved == 1`, store only `session["user_id"]`, and load `g.user` once per request using `@app.before_request`.',
          blocks: [
            {
              lang: 'python',
              label: 'Secure signup, login & @app.before_request loader',
              code: [
                'from flask import Flask, g, session, request, redirect, url_for, flash',
                'from werkzeug.security import generate_password_hash, check_password_hash',
                '',
                '@app.before_request',
                'def load_current_user():',
                '    user_id = session.get("user_id")',
                '    g.user = get_user(user_id) if user_id else None',
                '',
                '@app.route("/login", methods=["POST"])',
                'def login():',
                '    username = request.form.get("username", "").strip()',
                '    password = request.form.get("password", "")',
                '    user_row = fetch_user_by_username(username)',
                '    if not user_row or not check_password_hash(user_row["password"], password):',
                '        flash("Invalid username or password.", "error")',
                '        return redirect(url_for("login_page"))',
                '    if user_row["approved"] != 1:',
                '        flash("Account waiting for Admin approval.", "error")',
                '        return redirect(url_for("login_page"))',
                '    session.clear()',
                '    session["user_id"] = user_row["id"]',
                '    return redirect(url_for("shop"))'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Auth Building Blocks in Flask',
            headers: ['Tool', 'Responsibility', 'Security Rule'],
            rows: [
              ['generate_password_hash(pw)', 'Salts & hashes password on signup', 'Never store raw passwords in SQLite'],
              ['check_password_hash(hash, pw)', 'Verifies login attempt safely', 'Never compare hashes with =='],
              ['session["user_id"] = id', 'Persists login across requests', 'Store only user ID; keep SECRET_KEY private'],
              ['@app.before_request + g.user', 'Loads current user before every route', 'Avoids repeating get_user() in 20 routes'],
              ['UNIQUE(username, email)', 'Database rejects duplicate signups', 'Catch sqlite3.IntegrityError cleanly']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — Plaintext Password & Hardcoded Secret)',
            beforeLang: 'python',
            beforeCode: [
              'app.secret_key = "12345"',
              'rows = database(f"SELECT * FROM users WHERE username=\'{u}\' AND password=\'{p}\'")',
              '# Plaintext DB + SQL injection + forgeable cookie!'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Hashed Password + ? Query + Env Secret)',
            afterLang: 'python',
            afterCode: [
              'app.secret_key = os.environ.get("SECRET_KEY", "dev-random-key")',
              'user_row = connection.execute(',
              '    "SELECT * FROM users WHERE username = ?", (username,)',
              ').fetchone()',
              'if user_row and check_password_hash(user_row["password"], password):',
              '    session["user_id"] = user_row["id"]'
            ].join('\n')
          }
        },
        example: {
          title: 'Complete Signup & Login Flow With Approval Check',
          files: [
            {
              filename: 'auth.py',
              lang: 'python',
              code: [
                'import sqlite3',
                'from werkzeug.security import generate_password_hash, check_password_hash',
                '',
                'def register_student(connection, username, email, raw_password):',
                '    password_hash = generate_password_hash(raw_password)',
                '    try:',
                '        connection.execute(',
                '            """INSERT INTO users (username, email, password, role, approved, coins, due)',
                '               VALUES (?, ?, ?, \'student\', 0, 100, 0)""",',
                '            (username, email, password_hash)',
                '        )',
                '        return True, "Signup submitted! Wait for Admin approval."',
                '    except sqlite3.IntegrityError:',
                '        return False, "That username or email is already taken."'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'generate_password_hash(raw_password)', text: 'Creates a salted cryptographic hash (e.g., `scrypt:...`) so even identical passwords produce different hashes.' },
            { code: 'approved = 0, coins = 100', text: 'Preserves the School Shop business rule: new students start with 100 coins and await Admin approval.' },
            { code: 'except sqlite3.IntegrityError:', text: 'Cleanly handles `UNIQUE` constraint violations instead of crashing with a 500 traceback.' },
            { code: 'session.clear()', text: 'Wipes any old session keys on login/logout to prevent session fixation bugs.' }
          ],
          expectedOutput: {
            caption: 'Auth Route Verification Trace',
            output: 'POST /login (unapproved student) -> 302 /login (flash: "Account waiting for Admin approval.")\nPOST /login (approved student)   -> 302 /shop  (session: {"user_id": 2})'
          }
        },
        steps: [
          {
            id: 'p3-01-s1',
            title: 'Hash passwords with generate_password_hash() on signup',
            goal: 'Update `/signup` so it hashes `raw_password` with `generate_password_hash()` before saving into `users`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask, request, redirect, url_for, flash',
              'from werkzeug.security import generate_password_hash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/signup", methods=["POST"])',
              'def signup():',
              '    username = request.form.get("username", "").strip()',
              '    raw_password = request.form.get("password", "")',
              '    # Hash raw_password with generate_password_hash() instead of storing plaintext!',
              '    stored_password = raw_password',
              '    connection = sqlite3.connect("school.db")',
              '    connection.execute(',
              '        "INSERT INTO users (username, password, role, approved, coins) VALUES (?, ?, \'student\', 0, 100)",',
              '        (username, stored_password)',
              '    )',
              '    connection.commit()',
              '    connection.close()',
              '    flash("Signup submitted for Admin approval.", "success")',
              '    return redirect(url_for("login_page"))'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask, request, redirect, url_for, flash',
              'from werkzeug.security import generate_password_hash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/signup", methods=["POST"])',
              'def signup():',
              '    username = request.form.get("username", "").strip()',
              '    raw_password = request.form.get("password", "")',
              '    stored_password = generate_password_hash(raw_password)',
              '    connection = sqlite3.connect("school.db")',
              '    connection.execute(',
              '        "INSERT INTO users (username, password, role, approved, coins) VALUES (?, ?, \'student\', 0, 100)",',
              '        (username, stored_password)',
              '    )',
              '    connection.commit()',
              '    connection.close()',
              '    flash("Signup submitted for Admin approval.", "success")',
              '    return redirect(url_for("login_page"))'
            ].join('\n'),
            hint: 'Set `stored_password = generate_password_hash(raw_password)`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/signup',
              defaultForm: { username: 'tania', password: 'secret123' },
              seedSql: 'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, role TEXT, approved INTEGER, coins INTEGER);'
            },
            checks: [
              { label: 'Calls generate_password_hash(raw_password)', type: 'codeMatches', pattern: 'generate_password_hash\\s*\\(' },
              { label: 'POST /signup redirects cleanly to /login', type: 'flaskRedirect', method: 'POST', path: '/signup', form: { username: 'tania', password: 'secret123' }, location: '/login' },
              { label: 'Stored password in SQLite is hashed (not plaintext "secret123")', type: 'flaskDbNotEquals', method: 'POST', path: '/signup', form: { username: 'tania', password: 'secret123' }, sql: "SELECT password FROM users WHERE username = 'tania'", forbidden: 'secret123' }
            ]
          },
          {
            id: 'p3-01-s2',
            title: 'Verify password hash & approval flag on login',
            goal: 'Reject unapproved accounts (`approved != 1`) in `/login` and only set `session["user_id"]` when both password and approval pass.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask, request, session, redirect, url_for, flash',
              'from werkzeug.security import check_password_hash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop</h1>"',
              '',
              '@app.route("/login", methods=["POST"])',
              'def login():',
              '    username = request.form.get("username", "").strip()',
              '    password = request.form.get("password", "")',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    user_row = connection.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()',
              '    connection.close()',
              '    if not user_row or not check_password_hash(user_row["password"], password):',
              '        flash("Invalid credentials.", "error")',
              '        return redirect(url_for("login_page"))',
              '    # Add an approval check: if user_row["approved"] != 1, flash waiting message and redirect to login_page',
              '    session["user_id"] = user_row["id"]',
              '    return redirect(url_for("shop"))',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask, request, session, redirect, url_for, flash',
              'from werkzeug.security import check_password_hash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop</h1>"',
              '',
              '@app.route("/login", methods=["POST"])',
              'def login():',
              '    username = request.form.get("username", "").strip()',
              '    password = request.form.get("password", "")',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    user_row = connection.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()',
              '    connection.close()',
              '    if not user_row or not check_password_hash(user_row["password"], password):',
              '        flash("Invalid credentials.", "error")',
              '        return redirect(url_for("login_page"))',
              '    if user_row["approved"] != 1:',
              '        flash("Waiting for Admin approval.", "error")',
              '        return redirect(url_for("login_page"))',
              '    session["user_id"] = user_row["id"]',
              '    return redirect(url_for("shop"))',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"'
            ].join('\n'),
            hint: 'Add `if user_row["approved"] != 1:` -> `flash("Waiting for Admin approval.", "error")` -> `return redirect(url_for("login_page"))`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/login',
              defaultForm: { username: 'new_student', password: 'pass123' },
              seedSql: [
                'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT, approved INTEGER);',
                "INSERT INTO users VALUES (2, 'rafi', 'pbkdf2:sha256:pass123', 'student', 1), (3, 'new_student', 'pbkdf2:sha256:pass123', 'student', 0);"
              ].join('\n'),
              quickRequests: [
                { method: 'POST', path: '/login', form: { username: 'new_student', password: 'pass123' } },
                { method: 'POST', path: '/login', form: { username: 'rafi', password: 'pass123' } }
              ]
            },
            checks: [
              { label: 'Unapproved student is blocked and redirected to /login', type: 'flaskRedirect', method: 'POST', path: '/login', form: { username: 'new_student', password: 'pass123' }, location: '/login' },
              { label: 'Approved student logs in and redirects to /shop', type: 'flaskRedirect', method: 'POST', path: '/login', form: { username: 'rafi', password: 'pass123' }, location: '/shop' },
              { label: 'Session stores user_id = 2 for approved student', type: 'flaskSessionEquals', method: 'POST', path: '/login', form: { username: 'rafi', password: 'pass123' }, key: 'user_id', expected: 2 }
            ]
          },
          {
            id: 'p3-01-s3',
            title: 'Clear the session properly on POST /logout',
            goal: 'Implement `POST /logout` calling `session.clear()` and redirecting to `/login`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, session, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/logout", methods=["POST"])',
              'def logout():',
              '    # Clear the session, flash "Logged out.", and redirect to login_page',
              '    return "Still logged in"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, session, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/logout", methods=["POST"])',
              'def logout():',
              '    session.clear()',
              '    flash("Logged out.", "success")',
              '    return redirect(url_for("login_page"))'
            ].join('\n'),
            hint: 'Call `session.clear()`, `flash("Logged out.", "success")`, and `return redirect(url_for("login_page"))`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/logout',
              initialSession: { user_id: 2 }
            },
            checks: [
              { label: 'POST /logout redirects to /login', type: 'flaskRedirect', method: 'POST', path: '/logout', session: { user_id: 2 }, location: '/login' },
              { label: 'Removes user_id from session', type: 'flaskSessionMissing', method: 'POST', path: '/logout', session: { user_id: 2 }, key: 'user_id' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Comparing password hashes with == instead of check_password_hash()',
            wrongLang: 'python',
            wrongCode: 'if user_row["password"] == generate_password_hash(password):',
            symptom: 'Login ALWAYS fails even with the exact right password!',
            fixedLang: 'python',
            fixedCode: 'if check_password_hash(user_row["password"], password):',
            why: '`generate_password_hash()` adds a fresh random salt every time you call it, so two hashes of the same password never match with `==`.'
          },
          {
            title: 'Storing sensitive data like coins or role only in session without checking DB',
            wrongLang: 'python',
            wrongCode: 'session["coins"] = 100  # Gets stale when Admin approves a top-up!',
            symptom: 'Student balance in the navbar stays outdated or out of sync with SQLite.',
            fixedLang: 'python',
            fixedCode: 'session["user_id"] = user_row["id"]\n# Load fresh g.user from SQLite in @app.before_request',
            why: 'Keep only `user_id` in the cookie and load fresh balance/role from SQLite on every request.'
          },
          {
            title: 'Telling attackers whether the username or password was wrong',
            wrongLang: 'python',
            wrongCode: 'if not user_row:\n    flash("Username does not exist")\nelif not check_password_hash(...):\n    flash("Wrong password")',
            symptom: 'Attackers can enumerate which usernames exist in your school database.',
            fixedLang: 'python',
            fixedCode: 'if not user_row or not check_password_hash(user_row["password"], password):\n    flash("Invalid username or password.", "error")',
            why: 'One generic failure message protects user privacy while staying clear for legitimate users.'
          }
        ],
        practice: {
          title: 'Write @app.before_request to Load g.user Cleanly',
          prompt: 'Write a `@app.before_request` hook `load_logged_in_user()` that reads `session.get("user_id")`, sets `g.user = None` if logged out, or fetches the fresh user row from SQLite by `id`.',
          hint: 'Use `user_id = session.get("user_id")` and `if user_id is None: g.user = None`.',
          solutionLang: 'python',
          solutionCode: [
            '@app.before_request',
            'def load_logged_in_user():',
            '    user_id = session.get("user_id")',
            '    if user_id is None:',
            '        g.user = None',
            '        return',
            '    with get_connection() as connection:',
            '        g.user = connection.execute(',
            '            "SELECT id, username, role, approved, coins, due, shop FROM users WHERE id = ?",',
            '            (user_id,)',
            '        ).fetchone()'
          ].join('\n')
        },
        recap: [
          'Always hash passwords with `generate_password_hash()` and verify with `check_password_hash()`.',
          'Store only `session["user_id"]` in the signed cookie and load fresh `g.user` inside `@app.before_request`.',
          'Never hardcode `secret_key = "12345"` — load it from environment variables in production.',
          'Always call `session.clear()` on logout and enforce `approved == 1` before creating a session.'
        ],
        quiz: [
          {
            question: 'Why does `generate_password_hash("hello") == generate_password_hash("hello")` evaluate to False?',
            options: [
              'It is a bug in Werkzeug',
              'Each hash uses a unique random salt so identical passwords never look the same in the database',
              'Strings cannot be compared in Python'
            ],
            correctIndex: 1,
            explanation: 'Salting prevents rainbow-table attacks; always verify passwords with `check_password_hash(stored_hash, input_password)`.'
          },
          {
            question: 'Can a student edit their Flask session cookie in Chrome DevTools to change `user_id` from 2 to 1 (Admin)?',
            options: [
              'Yes, cookies are always editable freely',
              'No — Flask signs the cookie with SECRET_KEY and rejects any tampered cookie (unless SECRET_KEY is leaked/weak like "12345")',
              'Only in incognito mode'
            ],
            correctIndex: 1,
            explanation: 'Flask\'s signed cookie detects tampering immediately — which is exactly why keeping `SECRET_KEY` strong and private is critical.'
          },
          {
            question: 'Why is `@app.before_request` with `g.user` cleaner than calling `get_user(session.get("user_id"))` in every route?',
            options: [
              'It runs automatically before every route, preventing copy-paste bugs and making `g.user` available in every view and decorator',
              'It skips SQLite queries completely',
              'It encrypts HTML templates'
            ],
            correctIndex: 0,
            explanation: '`g` is Flask\'s per-request storage object; populating `g.user` once in `@app.before_request` keeps every route short and consistent.'
          }
        ]
      },

      {
        id: 'p3-02',
        phase: 'phase-3',
        title: 'OOP Roles (User → Student/Vendor/Admin) & Real Server Guards',
        summary: 'Combine clean OOP polymorphism with reusable @login_required and @role_required decorators to fix NoneType crashes and cross-shop authorization bugs.',
        stackBadges: ['OOP', 'Flask', 'Jinja2', 'Security'],
        problem: {
          heading: 'Three Real Security & Crash Bugs in the Base v0 App',
          paragraphs: [
            'Look closely at School Shop v0: (1) `elif action == "buy" and user.role == "student":` crashes with `AttributeError: \'NoneType\' object has no attribute \'role\'` if a logged-out user sends `POST action=buy`!',
            '(2) Hiding the Admin button with `{% if user.role == "admin" %}` in Jinja2 is ONLY UI — any student can send a `POST` directly to `/admin/approve` unless the server enforces role checks. (3) In `Vendor.add_stock(item_id, amount)`, v0 never checks `WHERE id = ? AND shop = ?`, so a Stationary vendor can edit a Canteen vendor\'s Burger stock!'
          ]
        },
        analogy: {
          title: 'Locked Staff Doors (Server Decorators) vs "Staff Only" Signs (Jinja UI)',
          paragraphs: [
            'Hiding a button in Jinja2 is just putting a polite "Staff Only" sign on an open hallway. Anyone who knows the URL (or sends a `POST` request with DevTools or `curl`) can walk straight past that sign if the server itself does not check who they are.',
            'Real security is the electronic keycard lock on every door: `@login_required` checks that you carry a valid badge (`g.user is not None`), `@role_required("vendor")` checks that your badge matches the room role (else `403 Forbidden`), and ownership SQL (`AND shop = ?`) ensures a Stationary vendor can only unlock the Stationary stockroom — never the Canteen.'
          ]
        },
        diagramId: 'p3-02',
        syntax: {
          intro: 'Keep your OOP class hierarchy (`User` -> `Student`, `Vendor`, `Admin`) clean with a factory `build_user(row)`, and protect routes cleanly with `@functools.wraps` decorators.',
          blocks: [
            {
              lang: 'python',
              label: 'Reusable @login_required and @role_required decorators',
              code: [
                'from functools import wraps',
                'from flask import g, redirect, url_for, flash',
                '',
                'def login_required(view_function):',
                '    @wraps(view_function)',
                '    def wrapped(*args, **kwargs):',
                '        if g.user is None:',
                '            flash("Please log in first.", "error")',
                '            return redirect(url_for("login_page"))',
                '        return view_function(*args, **kwargs)',
                '    return wrapped',
                '',
                'def role_required(*allowed_roles):',
                '    def decorator(view_function):',
                '        @wraps(view_function)',
                '        def wrapped(*args, **kwargs):',
                '            if g.user is None:',
                '                return redirect(url_for("login_page"))',
                '            if g.user.role not in allowed_roles:',
                '                return "Forbidden: insufficient role", 403',
                '            return view_function(*args, **kwargs)',
                '        return wrapped',
                '    return decorator'
              ].join('\n')
            }
          ],
          quickTable: {
            title: '3-Layer Authorization Defense',
            headers: ['Layer', 'Where It Lives', 'What It Prevents'],
            rows: [
              ['1. UI Visibility', 'Jinja2 {% if g.user.role == "admin" %}', 'Keeps interface clean for each role'],
              ['2. Route Guard', '@role_required("admin") -> 403', 'Stops students calling /admin or /vendor URLs'],
              ['3. Resource Ownership', 'WHERE id = ? AND shop = ?', 'Stops Stationary vendor editing Canteen items']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — NoneType Crash & Cross-Shop Bug)',
            beforeLang: 'python',
            beforeCode: [
              'elif action == "buy" and user.role == "student":',
              '    # Crashes if user is None!',
              '',
              'def add_stock(self, item_id, amount):',
              '    database(f"UPDATE items SET stock = stock + {amount} WHERE id = {item_id}")',
              '    # Any vendor can tamper with ANY shop\'s item!'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Decorators + Ownership-Scoped SQL)',
            afterLang: 'python',
            afterCode: [
              '@app.route("/vendor/items/<int:item_id>/stock", methods=["POST"])',
              '@role_required("vendor")',
              'def add_vendor_stock(item_id):',
              '    updated = g.user.add_stock(item_id, amount)',
              '    if not updated:',
              '        return "You can only restock your own shop items.", 403'
            ].join('\n')
          }
        },
        example: {
          title: 'Clean OOP Role Factory + Ownership-Safe Vendor Method',
          files: [
            {
              filename: 'models/users.py',
              lang: 'python',
              code: [
                'class User:',
                '    def __init__(self, row):',
                '        self.id = row["id"]',
                '        self.username = row["username"]',
                '        self.role = row["role"]',
                '        self.coins = row["coins"]',
                '        self.due = row["due"]',
                '        self.shop = row["shop"]',
                '',
                '    def badge_label(self):',
                '        return f"{self.username} ({self.role})"',
                '',
                'class Student(User):',
                '    def badge_label(self):',
                '        return f"{self.username} · {self.coins} coins"',
                '',
                'class Vendor(User):',
                '    def add_stock(self, connection, item_id, amount):',
                '        cursor = connection.execute(',
                '            "UPDATE items SET stock = stock + ? WHERE id = ? AND shop = ?",',
                '            (amount, item_id, self.shop)',
                '        )',
                '        return cursor.rowcount == 1',
                '',
                'class Admin(User):',
                '    def badge_label(self):',
                '        return f"Admin · {self.username}"',
                '',
                'ROLE_CLASSES = {"student": Student, "vendor": Vendor, "admin": Admin}',
                '',
                'def build_user(row):',
                '    if row is None:',
                '        return None',
                '    user_class = ROLE_CLASSES.get(row["role"], User)',
                '    return user_class(row)'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'ROLE_CLASSES = {"student": Student, ...}', text: 'A clean dictionary dispatch replaces repetitive `if role == ... elif ...` chains.' },
            { code: 'def badge_label(self):', text: 'Polymorphism: templates simply call `{{ g.user.badge_label() }}` without role `if` blocks.' },
            { code: 'WHERE id = ? AND shop = ?', text: 'Enforces resource ownership inside SQLite so a Stationary vendor can never modify a Canteen item.' },
            { code: 'return cursor.rowcount == 1', text: 'Tells the route immediately whether an owned row was actually updated or access should return `403`.' }
          ],
          expectedOutput: {
            caption: 'Server Authorization Verification',
            output: 'Logged-out POST /admin         -> 302 /login (no NoneType crash!)\nStudent    POST /admin         -> 403 Forbidden\nStationary POST /vendor/1/stock (Canteen Burger) -> 403 Forbidden'
          }
        },
        steps: [
          {
            id: 'p3-02-s1',
            title: 'Fix the logged-out NoneType crash with a guard check',
            goal: 'Guard `/buy` so logged-out visitors redirect cleanly to `/login` instead of crashing when accessing `user["role"]`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, session, redirect, url_for',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/buy", methods=["POST"])',
              'def buy_item():',
              '    role = session.get("role")',
              '    # If user is not logged in (role is None), redirect to login_page!',
              '    # If role != "student", return ("Students only", 403)',
              '    return f"Bought item as {role}", 200'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, session, redirect, url_for',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login")',
              'def login_page():',
              '    return "<h1>Login</h1>"',
              '',
              '@app.route("/buy", methods=["POST"])',
              'def buy_item():',
              '    role = session.get("role")',
              '    if role is None:',
              '        return redirect(url_for("login_page"))',
              '    if role != "student":',
              '        return "Students only", 403',
              '    return "Bought item as student", 200'
            ].join('\n'),
            hint: 'Check `if role is None: return redirect(url_for("login_page"))` first, then `if role != "student": return "Students only", 403`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/buy',
              quickRequests: [
                { method: 'POST', path: '/buy' },
                { method: 'POST', path: '/buy', session: { role: 'vendor' } },
                { method: 'POST', path: '/buy', session: { role: 'student' } }
              ]
            },
            checks: [
              { label: 'Logged-out POST /buy redirects to /login (302)', type: 'flaskRedirect', method: 'POST', path: '/buy', location: '/login' },
              { label: 'Vendor POST /buy is rejected with 403 Forbidden', type: 'flaskStatus', method: 'POST', path: '/buy', session: { role: 'vendor' }, expected: 403 },
              { label: 'Student POST /buy succeeds with 200 OK', type: 'flaskStatus', method: 'POST', path: '/buy', session: { role: 'student' }, expected: 200 }
            ]
          },
          {
            id: 'p3-02-s2',
            title: 'Block cross-shop vendor tampering with ownership SQL',
            goal: 'Add `AND shop = ?` to `/vendor/items/<int:item_id>/stock` so a `Stationary` vendor gets `403` when targeting a `Canteen` item.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask, session',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/vendor/items/<int:item_id>/stock", methods=["POST"])',
              'def add_stock(item_id):',
              '    vendor_shop = session.get("shop")',
              '    if session.get("role") != "vendor":',
              '        return "Vendors only", 403',
              '    connection = sqlite3.connect("school.db")',
              '    # Add AND shop = ? and pass (item_id, vendor_shop) so vendors can only update their own shop!',
              '    cursor = connection.execute(',
              '        "UPDATE items SET stock = stock + 5 WHERE id = ?",',
              '        (item_id,)',
              '    )',
              '    connection.commit()',
              '    connection.close()',
              '    if cursor.rowcount == 0:',
              '        return "Forbidden: not your shop item", 403',
              '    return "Stock updated", 200'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask, session',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/vendor/items/<int:item_id>/stock", methods=["POST"])',
              'def add_stock(item_id):',
              '    vendor_shop = session.get("shop")',
              '    if session.get("role") != "vendor":',
              '        return "Vendors only", 403',
              '    connection = sqlite3.connect("school.db")',
              '    cursor = connection.execute(',
              '        "UPDATE items SET stock = stock + 5 WHERE id = ? AND shop = ?",',
              '        (item_id, vendor_shop)',
              '    )',
              '    connection.commit()',
              '    connection.close()',
              '    if cursor.rowcount == 0:',
              '        return "Forbidden: not your shop item", 403',
              '    return "Stock updated", 200'
            ].join('\n'),
            hint: 'Update the SQL to `WHERE id = ? AND shop = ?` and pass `(item_id, vendor_shop)`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/vendor/items/1/stock',
              initialSession: { role: 'vendor', shop: 'Stationary' },
              seedSql: [
                'CREATE TABLE items (id INTEGER PRIMARY KEY, shop TEXT, name TEXT, price INTEGER, stock INTEGER);',
                "INSERT INTO items VALUES (1, 'Canteen', 'Burger', 30, 10), (3, 'Stationary', 'Notebook', 20, 8);"
              ].join('\n'),
              quickRequests: [
                { method: 'POST', path: '/vendor/items/1/stock', session: { role: 'vendor', shop: 'Stationary' } },
                { method: 'POST', path: '/vendor/items/3/stock', session: { role: 'vendor', shop: 'Stationary' } }
              ]
            },
            checks: [
              { label: 'Stationary vendor targeting Canteen item #1 gets 403', type: 'flaskStatus', method: 'POST', path: '/vendor/items/1/stock', session: { role: 'vendor', shop: 'Stationary' }, expected: 403 },
              { label: 'Stationary vendor targeting own item #3 succeeds (200)', type: 'flaskStatus', method: 'POST', path: '/vendor/items/3/stock', session: { role: 'vendor', shop: 'Stationary' }, expected: 200 }
            ]
          },
          {
            id: 'p3-02-s3',
            title: 'Verify ownership-scoped vendor query in SQLite',
            goal: 'Write a SQL query showing ONLY items belonging to the `Stationary` vendor whose stock is below 10.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'vendor_items.sql',
            starterCode: [
              '-- Fetch id, shop, name, stock for Stationary items with stock < 10',
              'SELECT id, shop, name, stock',
              'FROM items;'
            ].join('\n'),
            solutionCode: [
              'SELECT id, shop, name, stock',
              'FROM items',
              "WHERE shop = 'Stationary' AND stock < 10",
              'ORDER BY stock ASC;'
            ].join('\n'),
            hint: 'Add `WHERE shop = \'Stationary\' AND stock < 10 ORDER BY stock ASC;`.',
            labConfig: {},
            checks: [
              { label: 'Query runs cleanly', type: 'sqlOk' },
              { label: 'Every returned row belongs to Stationary', type: 'sqlAllRowsMatch', column: 'shop', expected: 'Stationary' },
              { label: 'Returns low-stock Stationary items', type: 'sqlRowCount', min: 1, max: 3 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Forgetting @wraps(view_function) inside a Flask decorator',
            wrongLang: 'python',
            wrongCode: 'def login_required(fn):\n    def wrapped(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapped',
            symptom: 'AssertionError: View function mapping is overwriting an existing endpoint function: wrapped',
            fixedLang: 'python',
            fixedCode: 'from functools import wraps\ndef login_required(fn):\n    @wraps(fn)\n    def wrapped(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapped',
            why: 'Without `@wraps`, Flask thinks every decorated route is named `wrapped`.'
          },
          {
            title: 'Putting @login_required ABOVE @app.route()',
            wrongLang: 'python',
            wrongCode: '@login_required\n@app.route("/shop")\ndef shop(): ...',
            symptom: 'Route runs completely unprotected because `@app.route` registered the unwrapped `shop` function!',
            fixedLang: 'python',
            fixedCode: '@app.route("/shop")\n@login_required\ndef shop(): ...',
            why: '`@app.route(...)` must always be the OUTERMOST (top) decorator so Flask registers the guarded wrapper.'
          },
          {
            title: 'Relying only on {% if g.user.role == "admin" %} in HTML',
            wrongLang: 'jinja',
            wrongCode: '{% if g.user.role == "admin" %}\n  <a href="/admin">Admin Panel</a>\n{% endif %}',
            symptom: 'Any student who types `/admin` directly into the URL bar can view and trigger Admin actions.',
            fixedLang: 'python',
            fixedCode: '@app.route("/admin")\n@role_required("admin")\ndef admin_panel(): ...',
            why: 'Client-side hiding is convenience UI; real access control must always execute on the server.'
          }
        ],
        practice: {
          title: 'Write a Reusable @role_required Decorator for Any Multi-Role App',
          prompt: 'Write `@role_required("vendor", "admin")` so a shared `/inventory` route allows both Vendors and Admins, redirects logged-out visitors to `/login`, and returns `403` to Students.',
          hint: 'Accept `*allowed_roles` and check `if g.user.role not in allowed_roles: return "Forbidden", 403`.',
          solutionLang: 'python',
          solutionCode: [
            'from functools import wraps',
            'from flask import g, redirect, url_for',
            '',
            'def role_required(*allowed_roles):',
            '    def decorator(view_function):',
            '        @wraps(view_function)',
            '        def wrapped(*args, **kwargs):',
            '            if g.user is None:',
            '                return redirect(url_for("login_page"))',
            '            if g.user.role not in allowed_roles:',
            '                return "Forbidden", 403',
            '            return view_function(*args, **kwargs)',
            '        return wrapped',
            '    return decorator'
          ].join('\n')
        },
        recap: [
          'Always check `g.user is None` before reading `.role` to prevent logged-out `AttributeError` crashes.',
          'Always place `@app.route(...)` ABOVE `@login_required` / `@role_required(...)` and use `@functools.wraps`.',
          'Hiding buttons in Jinja2 is UI; real security requires server-side role decorators AND ownership checks (`WHERE id = ? AND shop = ?`).',
          'Clean OOP subclasses (`Student`, `Vendor`, `Admin`) keep role-specific behavior organized and easy to test.'
        ],
        quiz: [
          {
            question: 'Which order of decorators is REQUIRED in Flask so the login guard actually protects the route?',
            options: [
              '@login_required on top, @app.route below',
              '@app.route on top, @login_required below',
              'Either order works identically'
            ],
            correctIndex: 1,
            explanation: '`@app.route` must be outermost so Flask registers the wrapped function rather than the raw view.'
          },
          {
            question: 'Why did the Stationary vendor successfully modify a Canteen Burger in School Shop v0?',
            options: [
              'SQLite does not support roles',
              'The SQL UPDATE checked only `WHERE id = ?` without verifying `AND shop = ?`',
              'The vendor used Chrome DevTools'
            ],
            correctIndex: 1,
            explanation: 'Checking `role == "vendor"` is not enough — you must also check resource ownership (`AND shop = ?`).'
          },
          {
            question: 'Why must custom Flask route decorators include `@wraps(view_function)`?',
            options: [
              'To preserve the original function name so Flask does not collide on endpoint name "wrapped"',
              'To enable Jinja2 auto-escaping',
              'To speed up SQLite queries'
            ],
            correctIndex: 0,
            explanation: 'Without `@wraps`, every decorated function reports `__name__ == "wrapped"`, causing Flask endpoint collisions.'
          }
        ]
      },

      {
        id: 'p3-03',
        phase: 'phase-3',
        title: 'Live Search, Reusable Partials ({% include %}), hx-confirm & hx-swap="delete"',
        summary: 'Add debounced live search as you type, share one partial between full pages and HTMX via {% include %}, and delete approved rows smoothly.',
        stackBadges: ['HTMX', 'Flask', 'Jinja2', 'SQLite'],
        problem: {
          heading: 'Eliminating Duplicated Row Markup & Clunky Search Submits',
          paragraphs: [
            'If you write the item `<tr>` HTML once inside `shop.html` and copy-paste it into `partials/_item_row.html`, the two files will drift apart within a week.',
            'And on real catalog or Admin screens, users expect search to filter automatically as they type (without pressing Enter and reloading the page) and expect clicking "Reject Request" to ask for confirmation before smoothly removing that single row.'
          ]
        },
        analogy: {
          title: 'One Lego Brick ({% include %}) Used Both at Build Time and Live Swaps',
          paragraphs: [
            'With `{% include "partials/_item_rows.html" %}`, your full `shop.html` page and your HTMX `/shop/search` route render the EXACT same partial file — zero duplication.',
            'Adding `hx-trigger="keyup changed delay:300ms"` waits 300 milliseconds after the student pauses typing before firing a quiet `GET /shop/search?q=...` that swaps only `<tbody>`, while `hx-confirm` + `hx-swap="delete"` gives every destructive action a clean safety check and instant row removal.'
          ]
        },
        diagramId: 'p3-03',
        syntax: {
          intro: 'Combine debounced live search (`hx-trigger`), reusable Jinja includes (`{% include %}`), confirmation dialogs (`hx-confirm`), loading spinners (`hx-indicator`), and clean DOM deletion (`hx-swap="delete"`).',
          blocks: [
            {
              lang: 'html',
              label: 'Debounced live search input + reusable {% include %}',
              code: [
                '<input type="search" name="q" placeholder="Search items..."',
                '       hx-get="/shop/search"',
                '       hx-trigger="keyup changed delay:300ms, search"',
                '       hx-target="#shop-results"',
                '       hx-indicator="#search-spinner">',
                '<span id="search-spinner" class="htmx-indicator">Searching...</span>',
                '',
                '<table>',
                '  <tbody id="shop-results">',
                '    {% include "partials/_item_rows.html" %}',
                '  </tbody>',
                '</table>'
              ].join('\n')
            },
            {
              lang: 'html',
              label: 'Safe delete/approve row with hx-confirm & hx-swap="delete"',
              code: [
                '<tr id="req-row-{{ pending_request[\'id\'] }}">',
                '  <td>{{ pending_request["vendor"] }}</td>',
                '  <td>',
                '    <button hx-post="/admin/requests/{{ pending_request[\'id\'] }}/reject"',
                '            hx-confirm="Reject this vendor request?"',
                '            hx-target="#req-row-{{ pending_request[\'id\'] }}"',
                '            hx-swap="delete">Reject</button>',
                '  </td>',
                '</tr>'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Everyday HTMX UX Polish Attributes',
            headers: ['Attribute', 'What It Does', 'Why Users Love It'],
            rows: [
              ['hx-trigger="keyup changed delay:300ms"', 'Debounces typing by 300ms', 'Live search without spamming SQLite on every keystroke'],
              ['hx-confirm="Are you sure?"', 'Shows confirmation before request fires', 'Prevents accidental deletes or rejections'],
              ['hx-swap="delete"', 'Removes hx-target element on 200 OK', 'Admin rows vanish cleanly after Approve/Reject'],
              ['hx-indicator="#spinner"', 'Adds .htmx-request class during fetch', 'Shows instant loading feedback on slow networks'],
              ['{% include "partials/_rows.html" %}', 'Reuses exact same Jinja partial', 'Single source of truth for full page + HTMX']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (Manual Search Submit + Copy-Pasted HTML)',
            beforeLang: 'html',
            beforeCode: [
              '<form method="GET" action="/shop">',
              '  <input name="q">',
              '  <button>Search</button>',
              '</form>',
              '<!-- Full page reload + lost input focus on every search! -->'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Live Debounced Search + Shared Partial)',
            afterLang: 'html',
            afterCode: [
              '<input type="search" name="q"',
              '       hx-get="/shop/search"',
              '       hx-trigger="keyup changed delay:300ms"',
              '       hx-target="#shop-results">',
              '<tbody id="shop-results">{% include "partials/_item_rows.html" %}</tbody>'
            ].join('\n')
          }
        },
        example: {
          title: 'Flask Live Search Route + Admin Row Deletion Partial',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                '@app.route("/shop/search")',
                'def search_shop():',
                '    keyword = request.args.get("q", "").strip()',
                '    pattern = f"%{keyword}%"',
                '    with get_connection() as connection:',
                '        items = connection.execute(',
                '            "SELECT id, shop, name, price, stock FROM items WHERE name LIKE ? ORDER BY name",',
                '            (pattern,)',
                '        ).fetchall()',
                '    return render_template("partials/_item_rows.html", items=items)',
                '',
                '@app.route("/admin/requests/<int:request_id>/reject", methods=["POST"])',
                '@role_required("admin")',
                'def reject_request(request_id):',
                '    with get_connection() as connection:',
                '        connection.execute("UPDATE requests SET status = \'rejected\' WHERE id = ?", (request_id,))',
                '    return "", 200'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'hx-trigger="keyup changed delay:300ms"', text: 'Only fires when the text actually changed and the user paused typing for 300ms.' },
            { code: 'return render_template("partials/_item_rows.html", items=items)', text: 'Returns only `<tr>...</tr>` rows that drop directly into `<tbody id="shop-results">`.' },
            { code: 'return "", 200', text: 'When a button uses `hx-swap="delete"`, returning an empty 200 response tells HTMX to remove the target row cleanly.' }
          ],
          expectedOutput: {
            caption: 'Live Search + Admin Row Removal Wire Trace',
            output: 'Type "Pen"  -> GET /shop/search?q=Pen [HX-Request: true] -> Only #shop-results updates (0 reloads)\nClick Reject -> Confirm OK -> POST /admin/requests/4/reject -> #req-row-4 removed smoothly (0 reloads)'
          }
        },
        steps: [
          {
            id: 'p3-03-s1',
            title: 'Wire debounced live search with hx-get & hx-trigger',
            goal: 'Add `hx-get="/shop/search"`, `hx-trigger="keyup changed delay:300ms"`, and `hx-target="#shop-results"` to the search input, then type in the Live HTMX Simulator!',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/shop.html',
            starterCode: [
              '<!-- Add hx-get="/shop/search", hx-trigger="keyup changed delay:300ms", and hx-target="#shop-results" -->',
              '<input type="search" name="q" placeholder="Search items (e.g. Tea, Pen)...">',
              '',
              '<table>',
              '  <tbody id="shop-results">',
              '    <tr><td>Burger</td><td>Canteen</td><td>30 coins</td></tr>',
              '    <tr><td>Tea</td><td>Canteen</td><td>10 coins</td></tr>',
              '    <tr><td>Pen</td><td>Stationary</td><td>5 coins</td></tr>',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            solutionCode: [
              '<input type="search" name="q" placeholder="Search items (e.g. Tea, Pen)..."',
              '       hx-get="/shop/search"',
              '       hx-trigger="keyup changed delay:300ms"',
              '       hx-target="#shop-results">',
              '',
              '<table>',
              '  <tbody id="shop-results">',
              '    <tr><td>Burger</td><td>Canteen</td><td>30 coins</td></tr>',
              '    <tr><td>Tea</td><td>Canteen</td><td>10 coins</td></tr>',
              '    <tr><td>Pen</td><td>Stationary</td><td>5 coins</td></tr>',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            hint: 'Add `hx-get="/shop/search" hx-trigger="keyup changed delay:300ms" hx-target="#shop-results"` inside `<input>`.',
            labConfig: {
              htmxScenario: 'shop-live-search',
              defaultTriggerLabel: 'Search "Pen"'
            },
            checks: [
              { label: 'Uses hx-get="/shop/search"', type: 'codeMatches', pattern: 'hx-get\\s*=\\s*["\']/shop/search["\']' },
              { label: 'Debounces input with delay:300ms', type: 'codeMatches', pattern: 'delay:\\s*\\d+ms' },
              { label: 'Targets #shop-results', type: 'codeMatches', pattern: 'hx-target\\s*=\\s*["\']#shop-results["\']' },
              { label: 'Live search filters items with 0 Full Page Reloads', type: 'htmxSimPass' }
            ]
          },
          {
            id: 'p3-03-s2',
            title: 'Remove an Admin row smoothly with hx-confirm & hx-swap="delete"',
            goal: 'Add `hx-post="/admin/requests/4/reject"`, `hx-confirm="..."`, `hx-target="#req-row-4"`, and `hx-swap="delete"` on the Reject button.',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/partials/_request_row.html',
            starterCode: [
              '<tr id="req-row-4">',
              '  <td>Stationary Vendor</td>',
              '  <td>Change Pen price to 8 coins</td>',
              '  <td>',
              '    <!-- Add hx-post="/admin/requests/4/reject", hx-confirm, hx-target="#req-row-4", hx-swap="delete" -->',
              '    <button type="button">Reject Request</button>',
              '  </td>',
              '</tr>'
            ].join('\n'),
            solutionCode: [
              '<tr id="req-row-4">',
              '  <td>Stationary Vendor</td>',
              '  <td>Change Pen price to 8 coins</td>',
              '  <td>',
              '    <button type="button"',
              '            hx-post="/admin/requests/4/reject"',
              '            hx-confirm="Reject this price change request?"',
              '            hx-target="#req-row-4"',
              '            hx-swap="delete">Reject Request</button>',
              '  </td>',
              '</tr>'
            ].join('\n'),
            hint: 'Add `hx-post="/admin/requests/4/reject"`, `hx-confirm="..."`, `hx-target="#req-row-4"`, and `hx-swap="delete"`.',
            labConfig: {
              htmxScenario: 'admin-delete-row',
              defaultTriggerLabel: 'Reject Request'
            },
            checks: [
              { label: 'Uses hx-post="/admin/requests/4/reject"', type: 'codeMatches', pattern: 'hx-post\\s*=\\s*["\']/admin/requests/4/reject["\']' },
              { label: 'Prompts user with hx-confirm', type: 'codeMatches', pattern: 'hx-confirm\\s*=' },
              { label: 'Removes row with hx-swap="delete"', type: 'codeMatches', pattern: 'hx-swap\\s*=\\s*["\']delete["\']' },
              { label: 'Live click removes #req-row-4 with 0 Full Page Reloads', type: 'htmxSimPass' }
            ]
          },
          {
            id: 'p3-03-s3',
            title: 'Share one partial via {% include %}',
            goal: 'Replace the inline table rows in `shop.html` with `{% include "partials/_item_rows.html" %}` so there is a single source of truth.',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/shop.html',
            starterCode: [
              '<h1>School Shop</h1>',
              '<table>',
              '  <tbody id="shop-results">',
              '    {# Replace this placeholder with {% include "partials/_item_rows.html" %} #}',
              '    <tr><td>Hardcoded duplicate row</td></tr>',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            solutionCode: [
              '<h1>School Shop</h1>',
              '<table>',
              '  <tbody id="shop-results">',
              '    {% include "partials/_item_rows.html" %}',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            hint: 'Write `{% include "partials/_item_rows.html" %}` inside `<tbody id="shop-results">`.',
            labConfig: {
              renderTemplateMode: true,
              extraFiles: {
                'partials/_item_rows.html': '{% for item in items %}<tr><td>{{ item["name"] }}</td><td>{{ item["price"] }} coins</td></tr>{% endfor %}'
              },
              templateContext: {
                items: [
                  { name: 'Burger', price: 30 },
                  { name: 'Tea', price: 10 }
                ]
              }
            },
            checks: [
              { label: 'Uses {% include "partials/_item_rows.html" %}', type: 'codeMatches', pattern: '\\{%\\s*include\\s+["\']partials/_item_rows\\.html["\']\\s*%\\}' },
              { label: 'Renders Burger and Tea from shared partial', type: 'jinjaContains', text: 'Burger' },
              { label: 'No hardcoded duplicate row remains', type: 'jinjaExcludes', text: 'Hardcoded duplicate row' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Omitting delay:300ms on keyup live search',
            wrongLang: 'html',
            wrongCode: '<input hx-get="/shop/search" hx-trigger="keyup" hx-target="#shop-results">',
            symptom: 'Typing "Notebook" fires 8 separate SQLite queries in half a second, causing flicker.',
            fixedLang: 'html',
            fixedCode: '<input hx-get="/shop/search" hx-trigger="keyup changed delay:300ms" hx-target="#shop-results">',
            why: '`changed` ignores arrow/shift keys and `delay:300ms` waits until the user pauses typing.'
          },
          {
            title: 'Returning 204 No Content with hx-swap="delete"',
            wrongLang: 'python',
            wrongCode: 'return "", 204',
            symptom: 'HTMX intentionally does NOT swap/delete on 204 No Content, leaving the deleted row stuck on screen!',
            fixedLang: 'python',
            fixedCode: 'return "", 200',
            why: 'By HTMX design, `204` means "do nothing to the DOM". Return `"", 200` when you want `hx-swap="delete"` to remove the element.'
          },
          {
            title: 'Forgetting name="q" on an hx-get search input',
            wrongLang: 'html',
            wrongCode: '<input type="search" hx-get="/shop/search" hx-target="#shop-results">',
            symptom: '`request.args.get("q")` is always empty on the server!',
            fixedLang: 'html',
            fixedCode: '<input type="search" name="q" hx-get="/shop/search" hx-target="#shop-results">',
            why: 'HTMX serializes input values using their HTML `name` attribute, just like standard HTML forms.'
          }
        ],
        practice: {
          title: 'Build a Live Work-Board Category Filter + Search Bar',
          prompt: 'Write an `<input name="q">` with `hx-get="/works/filter"`, `hx-trigger="keyup changed delay:300ms"`, `hx-target="#works-list"`, and `hx-indicator="#works-loading"`, plus a `<span>` loading indicator.',
          hint: 'Give the spinner `id="works-loading"` and `class="htmx-indicator"`.',
          solutionLang: 'html',
          solutionCode: [
            '<input type="search" name="q" placeholder="Search works..."',
            '       hx-get="/works/filter"',
            '       hx-trigger="keyup changed delay:300ms"',
            '       hx-target="#works-list"',
            '       hx-indicator="#works-loading">',
            '<span id="works-loading" class="htmx-indicator">Loading works...</span>'
          ].join('\n')
        },
        recap: [
          'Use `{% include "partials/..." %}` so full pages and HTMX endpoints render the exact same partial file.',
          'Always debounce live search with `hx-trigger="keyup changed delay:300ms"` and remember `name="q"`.',
          'Protect destructive buttons with `hx-confirm="..."` and remove finished rows with `hx-swap="delete"` + `return "", 200`.',
          'Use `hx-indicator` to show instant feedback whenever a background request is in flight.'
        ],
        quiz: [
          {
            question: 'Why did a row NOT disappear after Flask returned `("", 204)` to an `hx-swap="delete"` button?',
            options: [
              'HTMX treats 204 No Content as "make no DOM changes" — use `("", 200)` instead',
              'hx-swap="delete" only works with GET',
              'Flask cannot return empty strings'
            ],
            correctIndex: 0,
            explanation: 'HTMX skips swapping on 204 responses by specification; return empty string with status 200 for `hx-swap="delete"`.'
          },
          {
            question: 'What does `changed` inside `hx-trigger="keyup changed delay:300ms"` prevent?',
            options: [
              'It stops non-character keys like Shift, Tab, or Arrow keys from triggering redundant searches',
              'It blocks lowercase letters',
              'It disables backspace'
            ],
            correctIndex: 0,
            explanation: '`changed` ensures HTMX only fires when the input value actually differs from the previous request.'
          },
          {
            question: 'How do you avoid duplicating `<tr>` HTML between `shop.html` and `partials/_item_rows.html`?',
            options: [
              'Copy-paste carefully',
              'Use `{% include "partials/_item_rows.html" %}` inside `shop.html`',
              'Render HTML with JavaScript instead'
            ],
            correctIndex: 1,
            explanation: '`{% include %}` embeds the exact partial during initial page load while Flask returns that same partial for HTMX updates.'
          }
        ]
      },

      {
        id: 'p3-04',
        phase: 'phase-3',
        title: 'Out-of-Band Swaps (hx-swap-oob) & HX-Request Smart Routes',
        summary: 'Update TWO places on screen in one tiny response (item row + navbar coin badge) and serve both HTMX and direct visits from one smart route.',
        stackBadges: ['HTMX', 'Flask', 'Jinja2'],
        problem: {
          heading: 'Updating Stock AND Navbar Coin Balance Together',
          paragraphs: [
            'When a student clicks **Buy Burger (30 coins)** via HTMX, `#item-row-1` updates cleanly from `12 left` to `11 left` — but the student\'s **Coin Balance Badge** in the top navbar (`#wallet-coins`) is completely outside the table! Without updating both, the navbar still shows stale `100 coins` instead of `70 coins`.',
            'And what if a user bookmarks `/shop?category=Canteen` or pastes the link into a new tab? A route that ONLY returns a partial breaks direct browser visits unless it checks `request.headers.get("HX-Request")`.'
          ]
        },
        analogy: {
          title: 'Main Package + Bonus Sticky Note (hx-swap-oob="true")',
          paragraphs: [
            'When Flask responds to `POST /items/1/buy`, it returns the updated `<tr id="item-row-1">` (the main package for `hx-target`) PLUS a tiny second snippet marked `hx-swap-oob="true"`: `<span id="wallet-coins" hx-swap-oob="true">70 coins</span>`.',
            'HTMX swaps the main `<tr>` into the table AND automatically finds `#wallet-coins` anywhere else on the page and updates it in the exact same zero-reload response!'
          ]
        },
        diagramId: 'p3-04',
        syntax: {
          intro: 'Return one primary fragment plus any number of `hx-swap-oob="true"` elements (matched by `id`), and branch cleanly on `request.headers.get("HX-Request")` in shared GET routes.',
          blocks: [
            {
              lang: 'html',
              label: 'templates/partials/_buy_response.html (Primary row + Out-of-Band wallet badge)',
              code: [
                '{# 1. Primary swap -> replaces #item-row-1 #}',
                '{% include "partials/_item_row.html" %}',
                '',
                '{# 2. Out-of-Band swap -> updates #wallet-coins in the navbar! #}',
                '<span id="wallet-coins" hx-swap-oob="true">{{ student.coins }} coins</span>'
              ].join('\n')
            },
            {
              lang: 'python',
              label: 'Smart route serving HTMX partials OR full pages',
              code: [
                '@app.route("/shop")',
                'def shop():',
                '    category = request.args.get("category", "")',
                '    items = fetch_shop_items(category)',
                '    if request.headers.get("HX-Request"):',
                '        return render_template("partials/_item_rows.html", items=items)',
                '    return render_template("shop.html", items=items, category=category)'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Multi-Target & Progressive Enhancement Patterns',
            headers: ['Pattern', 'How It Works', 'Use Case'],
            rows: [
              ['hx-swap-oob="true"', 'Matches element by `id` anywhere on page', 'Buy item -> update row + navbar coin balance'],
              ['Multiple OOB tags', 'Include 2+ OOB tags in one response', 'Approve request -> delete row + update pending badge + toast'],
              ['request.headers.get("HX-Request")', 'Truthy ("true") only on HTMX calls', 'One `/shop` URL works for both HTMX & browser reload'],
              ['HX-Redirect header', 'Forces full navigation from HTMX POST', 'Redirecting to /shop after HTMX login']
            ]
          },
          compare: {
            beforeTitle: 'Naive HTMX (Stale Navbar Balance After Purchase)',
            beforeLang: 'html',
            beforeCode: [
              '<!-- Returns ONLY the row -->',
              '<tr id="item-row-1"><td>Burger</td><td>11 left</td></tr>',
              '<!-- Navbar #wallet-coins is still stuck at 100 coins! -->'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Row + hx-swap-oob Navbar Badge Together)',
            afterLang: 'html',
            afterCode: [
              '<tr id="item-row-1"><td>Burger</td><td>11 left</td></tr>',
              '<span id="wallet-coins" hx-swap-oob="true">70 coins</span>',
              '<!-- Both table row AND navbar update in 1 tiny response! -->'
            ].join('\n')
          }
        },
        example: {
          title: 'Smart /shop Route + Out-of-Band Purchase Response',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                '@app.route("/shop")',
                'def shop():',
                '    category = request.args.get("category", "").strip()',
                '    items = fetch_items(category)',
                '    if request.headers.get("HX-Request"):',
                '        return render_template("partials/_item_rows.html", items=items)',
                '    return render_template("shop.html", items=items, category=category)',
                '',
                '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
                '@role_required("student")',
                'def buy_item(item_id):',
                '    updated_item, updated_coins = complete_purchase(g.user.id, item_id)',
                '    return render_template(',
                '        "partials/_buy_response.html",',
                '        item=updated_item,',
                '        student_coins=updated_coins',
                '    )'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'if request.headers.get("HX-Request"):', text: 'Returns only table rows for HTMX filter clicks, and the full page extending `base.html` when someone visits `/shop` directly.' },
            { code: '<span id="wallet-coins" hx-swap-oob="true">', text: 'The `id` must match the existing navbar element (`id="wallet-coins"`) exactly.' },
            { code: 'hx-swap-oob="true"', text: 'HTMX strips OOB elements out of the main target swap and patches them into their matching IDs automatically.' }
          ],
          expectedOutput: {
            caption: 'Dual-Target HTMX Swap (Full Page Reloads: 0)',
            output: 'POST /items/1/buy -> 200 OK\n  • Main swap: #item-row-1 stock 12 -> 11 (flashes green)\n  • OOB swap:  #wallet-coins balance 100 -> 70 coins (flashes green)\n  • Full Page Reloads: 0'
          }
        },
        steps: [
          {
            id: 'p3-04-s1',
            title: 'Add hx-swap-oob="true" to update the navbar coin balance too',
            goal: 'Add `<span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span>` to the buy response partial and watch BOTH the row and navbar flash green!',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/partials/_buy_response.html',
            starterCode: [
              '<!-- Main swap target: #item-row-1 -->',
              '<tr id="item-row-1">',
              '  <td>Burger</td>',
              '  <td>30 coins</td>',
              '  <td>{{ stock }} left</td>',
              '  <td><button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML">Buy Burger</button></td>',
              '</tr>',
              '',
              '<!-- Add an Out-of-Band <span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span> below -->'
            ].join('\n'),
            solutionCode: [
              '<tr id="item-row-1">',
              '  <td>Burger</td>',
              '  <td>30 coins</td>',
              '  <td>{{ stock }} left</td>',
              '  <td><button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML">Buy Burger</button></td>',
              '</tr>',
              '',
              '<span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span>'
            ].join('\n'),
            hint: 'Add `<span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span>` at the bottom of the partial.',
            labConfig: {
              htmxScenario: 'shop-buy-oob',
              defaultTriggerLabel: 'Buy Burger (30 coins)'
            },
            checks: [
              { label: 'Includes id="wallet-coins" matching navbar badge', type: 'codeMatches', pattern: 'id\\s*=\\s*["\']wallet-coins["\']' },
              { label: 'Marks navbar badge with hx-swap-oob="true"', type: 'codeMatches', pattern: 'hx-swap-oob\\s*=\\s*["\']true["\']' },
              { label: 'Live Buy updates BOTH #item-row-1 and #wallet-coins with 0 reloads', type: 'htmxSimPass' }
            ]
          },
          {
            id: 'p3-04-s2',
            title: 'Branch on HX-Request header in a smart /shop route',
            goal: 'Update `/shop` to return `partials/_item_rows.html` when `request.headers.get("HX-Request")` is present and full `shop.html` otherwise.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    items = [{"id": 1, "name": "Burger", "price": 30}]',
              '    # Check request.headers.get("HX-Request") to return partials/_item_rows.html for HTMX',
              '    return render_template("shop.html", items=items)'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    items = [{"id": 1, "name": "Burger", "price": 30}]',
              '    if request.headers.get("HX-Request"):',
              '        return render_template("partials/_item_rows.html", items=items)',
              '    return render_template("shop.html", items=items)'
            ].join('\n'),
            hint: 'Add `if request.headers.get("HX-Request"): return render_template("partials/_item_rows.html", items=items)`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/shop',
              defaultHeaders: { 'HX-Request': 'true' },
              extraFiles: {
                'shop.html': '<nav>Full Page Shell</nav><table>{% for item in items %}<tr><td>{{ item["name"] }}</td></tr>{% endfor %}</table>',
                'partials/_item_rows.html': '{% for item in items %}<tr><td>{{ item["name"] }}</td></tr>{% endfor %}'
              },
              quickRequests: [
                { method: 'GET', path: '/shop', headers: { 'HX-Request': 'true' } },
                { method: 'GET', path: '/shop' }
              ]
            },
            checks: [
              { label: 'Direct GET /shop returns full page shell', type: 'flaskBodyContains', method: 'GET', path: '/shop', text: 'Full Page Shell' },
              { label: 'HTMX GET /shop returns Burger row without navbar', type: 'flaskBodyContains', method: 'GET', path: '/shop', headers: { 'HX-Request': 'true' }, text: 'Burger' },
              { label: 'HTMX GET /shop omits Full Page Shell', type: 'flaskBodyExcludes', method: 'GET', path: '/shop', headers: { 'HX-Request': 'true' }, text: 'Full Page Shell' }
            ]
          },
          {
            id: 'p3-04-s3',
            title: 'Update pending Admin counter via OOB on approval',
            goal: 'Add `<span id="pending-count" hx-swap-oob="true">{{ remaining }} pending</span>` so approving a request updates the Admin badge count live.',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/partials/_approve_response.html',
            starterCode: [
              '<!-- Row is deleted by hx-swap="delete"; add an OOB badge update for #pending-count -->',
              '<span id="pending-count">{{ remaining }} pending</span>'
            ].join('\n'),
            solutionCode: [
              '<span id="pending-count" hx-swap-oob="true">{{ remaining }} pending</span>'
            ].join('\n'),
            hint: 'Add `hx-swap-oob="true"` onto `<span id="pending-count">`.',
            labConfig: {
              htmxScenario: 'admin-approve-oob',
              defaultTriggerLabel: 'Approve Top-Up'
            },
            checks: [
              { label: 'Badge uses id="pending-count"', type: 'codeMatches', pattern: 'id\\s*=\\s*["\']pending-count["\']' },
              { label: 'Badge uses hx-swap-oob="true"', type: 'codeMatches', pattern: 'hx-swap-oob\\s*=\\s*["\']true["\']' },
              { label: 'Live Approve deletes row & decrements #pending-count with 0 reloads', type: 'htmxSimPass' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Mismatched ID between navbar element and OOB response',
            wrongLang: 'html',
            wrongCode: '<!-- Navbar: <span id="wallet-coins">100</span> -->\n<!-- OOB response: -->\n<span id="user-coins" hx-swap-oob="true">70</span>',
            symptom: 'Navbar balance silently stays at 100 because no `#user-coins` exists in the DOM.',
            fixedLang: 'html',
            fixedCode: '<span id="wallet-coins" hx-swap-oob="true">70 coins</span>',
            why: 'HTMX matches `hx-swap-oob="true"` strictly by exact `id` attribute.'
          },
          {
            title: 'Nesting an OOB element inside a <tr> wrapper',
            wrongLang: 'html',
            wrongCode: '<tr id="item-row-1"><td>Burger</td><span id="wallet-coins" hx-swap-oob="true">70</span></tr>',
            symptom: 'The browser HTML parser moves `<span>` outside `<table>` unpredictably.',
            fixedLang: 'html',
            fixedCode: '<tr id="item-row-1"><td>Burger</td></tr>\n<span id="wallet-coins" hx-swap-oob="true">70 coins</span>',
            why: 'Keep `hx-swap-oob="true"` elements at the top level of the partial response, separate from the `<tr>`.'
          },
          {
            title: 'Forgetting Vary: HX-Request when caching responses',
            wrongLang: 'python',
            wrongCode: '# If you add browser caching on a smart route without Vary: HX-Request\n# Pressing Back can show raw partial HTML!',
            symptom: 'Browser Back button displays an unstyled fragment instead of the full page.',
            fixedLang: 'python',
            fixedCode: 'response = make_response(html)\nresponse.headers["Vary"] = "HX-Request"\nreturn response',
            why: '`Vary: HX-Request` tells browser caches to store full-page and HTMX-fragment responses separately.'
          }
        ],
        practice: {
          title: 'Design a Dual-Update Response for Taking a Student Work',
          prompt: 'Write an HTMX response partial when a student clicks "Take Work #7" (reward 40 coins): replace `#work-card-7` showing status `"Taken"` AND update `#wallet-coins` in the navbar via `hx-swap-oob="true"`.',
          hint: 'Place the updated `<div id="work-card-7">` first and `<span id="wallet-coins" hx-swap-oob="true">` right below it.',
          solutionLang: 'html',
          solutionCode: [
            '<div id="work-card-7" class="work-card taken">',
            '  <strong>{{ work["title"] }}</strong> — Status: Taken',
            '</div>',
            '<span id="wallet-coins" hx-swap-oob="true">{{ student_coins }} coins</span>'
          ].join('\n')
        },
        recap: [
          'Use `hx-swap-oob="true"` to update secondary areas (navbar coins, pending counters, toast banners) in the same zero-reload response.',
          'Keep OOB elements at the top level of your Jinja partial with an `id` matching the target element in `base.html`.',
          'Check `request.headers.get("HX-Request")` so a single route URL works seamlessly for both HTMX swaps and direct browser visits/bookmarks.'
        ],
        quiz: [
          {
            question: 'How does HTMX know which element on the page an `hx-swap-oob="true"` snippet should update?',
            options: [
              'By matching the CSS class name',
              'By matching the exact `id` attribute of the OOB element to an existing element in the DOM',
              'By replacing the first `<span>` on the page'
            ],
            correctIndex: 1,
            explanation: 'Out-of-Band swaps look up the matching `id` anywhere in the document and replace it.'
          },
          {
            question: 'Why check `if request.headers.get("HX-Request"):` inside `/shop`?',
            options: [
              'To block Chrome users',
              'So HTMX requests receive a lightweight partial while direct visits or page refreshes receive the complete `base.html` page',
              'To turn on SQLite WAL mode'
            ],
            correctIndex: 1,
            explanation: 'Smart routes give you zero-reload HTMX UX without ever breaking direct URL visits or bookmarks.'
          },
          {
            question: 'Can a single Flask HTMX response include MORE than one `hx-swap-oob="true"` element?',
            options: [
              'Yes — for example, updating both `#wallet-coins` and `#toast-area` alongside the primary target',
              'No — HTMX allows only one element per response',
              'Only on GET requests'
            ],
            correctIndex: 0,
            explanation: 'HTMX processes all top-level `hx-swap-oob` elements in one response cleanly.'
          }
        ]
      }
    ]
  };
})();
