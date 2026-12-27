(function () {
  'use strict';

  window.STUDY_PHASE_1 = {
    id: 'phase-1',
    number: 1,
    shortTitle: 'Phase 1',
    title: 'Phase 1: First Request to Clean Multi-Route App',
    tagline: 'HTTP cycle, multi-route Flask, Jinja2 rendering, base layouts & url_for()',
    lessons: [
      {
        id: 'p1-01',
        phase: 'phase-1',
        title: 'HTTP Cycle & Real Multi-Route Flask',
        summary: 'Break out of one giant "/" route with hidden action inputs and design clean HTTP routes for any web app.',
        stackBadges: ['HTTP', 'Flask', 'Routing'],
        problem: {
          heading: 'Why One Giant "/" Route Breaks Down Fast',
          paragraphs: [
            'In the rough School Shop v0, `app.py` has only ONE route: `@app.route("/", methods=["GET", "POST"])`. Every single button on the website submits a hidden `<input name="action" value="...">` to `/` and runs through a giant `if / elif` chain.',
            'Because every screen shares the same URL (`/`), users cannot bookmark `/shop` or `/works`, clicking the browser Back button breaks their flow, logs cannot tell which feature failed, and adding new features like an Analytics Dashboard turns one function into a 400-line maze. (If HTTP, ports, URLs, or Flask routing are still brand new, peek at the **Backend** tab right before this phase first!)'
          ]
        },
        analogy: {
          title: 'A School Building With Labeled Doors vs One Crowded Hallway',
          paragraphs: [
            'Stuffing every feature into `/` is like having one single door for the canteen, library, principal office, and playground, where visitors hand a sticky note saying `action=buy` to one receptionist.',
            'Real HTTP routing gives every resource its own clear door: `GET /shop` opens the shop catalog, `GET /works` opens the work board, `GET /admin` opens admin approvals, and `POST /works/create` creates a new work post. Flask reads the HTTP method + URL path and sends the request straight to the right Python function.'
          ]
        },
        diagramId: 'p1-01',
        syntax: {
          intro: 'Every web interaction follows the same Request -> Flask Route -> Response loop. Pair the right HTTP method with a clear noun-based URL and return an accurate HTTP status code.',
          blocks: [
            {
              lang: 'python',
              label: 'Clean multi-route Flask pattern',
              code: [
                'from flask import Flask',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/")',
                'def home():',
                '    return "<h1>School Shop Home</h1>"',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    return "<h1>School Shop Catalog</h1>"',
                '',
                '@app.route("/works", methods=["GET"])',
                'def work_board():',
                '    return "<h1>Student Work Board</h1>"'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'HTTP Methods & Status Codes You Use Every Day',
            headers: ['Method / Code', 'Meaning', 'Real App Example'],
            rows: [
              ['GET', 'Read data safely (never modifies DB)', 'GET /shop, GET /works, GET /admin'],
              ['POST', 'Create data or trigger state change', 'POST /items/1/buy, POST /works/create'],
              ['PUT / DELETE', 'Replace or delete a resource (APIs / HTMX)', 'DELETE /admin/requests/4'],
              ['200 OK', 'Request succeeded and returned content', 'Normal page load or HTMX fragment'],
              ['302 Found', 'Redirect browser to another URL', 'After POST buy -> redirect to /shop'],
              ['403 / 404', 'Forbidden role / Route or item not found', 'Student visits /admin -> 403'],
              ['405 / 500', 'Wrong HTTP method / Unhandled Python crash', 'GET on POST-only route -> 405']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — One Giant "/" Route)',
            beforeLang: 'python',
            beforeCode: [
              '@app.route("/", methods=["GET", "POST"])',
              'def index():',
              '    action = request.form.get("action")',
              '    if action == "buy":',
              '        ...',
              '    elif action == "post_work":',
              '        ...',
              '    elif action == "approve_user":',
              '        ...',
              '    return render_template("index.html")'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Dedicated Multi-Route URLs)',
            afterLang: 'python',
            afterCode: [
              '@app.route("/")',
              'def home():',
              '    return render_template("home.html")',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return render_template("shop.html")',
              '',
              '@app.route("/works")',
              'def work_board():',
              '    return render_template("works.html")',
              '',
              '@app.route("/admin")',
              'def admin_panel():',
              '    return render_template("admin.html")'
            ].join('\n')
          }
        },
        example: {
          title: 'Multi-Route School Shop Entrypoint With Explicit Status Codes',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/")',
                'def home():',
                '    return "<h1>Welcome to School Shop</h1><p>Visit /shop or /works</p>"',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    return "<h1>Canteen & Stationary Catalog</h1>"',
                '',
                '@app.route("/works")',
                'def work_board():',
                '    return "<h1>Student Work Board</h1>"',
                '',
                '@app.route("/admin")',
                'def admin_panel():',
                '    return "<h1>Admin Approvals</h1>", 200',
                '',
                '@app.route("/health")',
                'def health_check():',
                '    return "OK", 200'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'app = Flask(__name__)', text: 'Creates the Flask web application object that registers routes and handles HTTP requests.' },
            { code: '@app.route("/shop")', text: 'Maps incoming GET requests for /shop directly to the shop() view function (GET is the default method).' },
            { code: 'return "<h1>Admin Approvals</h1>", 200', text: 'Every Flask view returns a response body plus an optional HTTP status code (200 by default).' },
            { code: '@app.route("/health")', text: 'Adding a new URL never touches existing routes — each feature lives in its own focused function.' }
          ],
          expectedOutput: {
            caption: 'HTTP Route Inspector Responses',
            output: 'GET /        -> 200 OK | <h1>Welcome to School Shop</h1><p>Visit /shop or /works</p>\nGET /shop    -> 200 OK | <h1>Canteen & Stationary Catalog</h1>\nGET /works   -> 200 OK | <h1>Student Work Board</h1>\nGET /unknown -> 404 Not Found'
          }
        },
        steps: [
          {
            id: 'p1-01-s1',
            title: 'Create dedicated /shop and /works routes',
            goal: 'Add a `/works` route returning a heading so the Work Board has its own URL instead of sharing `/`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/")',
              'def home():',
              '    return "<h1>School Shop Home</h1>"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop Catalog</h1>"',
              '',
              '# Add a @app.route("/works") view function below returning "<h1>Student Work Board</h1>"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/")',
              'def home():',
              '    return "<h1>School Shop Home</h1>"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop Catalog</h1>"',
              '',
              '@app.route("/works")',
              'def work_board():',
              '    return "<h1>Student Work Board</h1>"'
            ].join('\n'),
            hint: 'Add `@app.route("/works")`, define `def work_board():`, and `return "<h1>Student Work Board</h1>"`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/works',
              quickRequests: [
                { method: 'GET', path: '/' },
                { method: 'GET', path: '/shop' },
                { method: 'GET', path: '/works' }
              ]
            },
            checks: [
              { label: 'GET /works returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/works', expected: 200 },
              { label: 'GET /works response includes Student Work Board', type: 'flaskBodyContains', method: 'GET', path: '/works', text: 'Work Board' },
              { label: 'GET /shop still returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/shop', expected: 200 }
            ]
          },
          {
            id: 'p1-01-s2',
            title: 'Restrict a route to POST only',
            goal: 'Create a `POST /orders/create` route so accidental `GET` visits return `405 Method Not Allowed`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop Catalog</h1>"',
              '',
              '# Change methods so /orders/create ONLY accepts POST requests',
              '@app.route("/orders/create", methods=["GET"])',
              'def create_order():',
              '    return "Order created", 201'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop Catalog</h1>"',
              '',
              '@app.route("/orders/create", methods=["POST"])',
              'def create_order():',
              '    return "Order created", 201'
            ].join('\n'),
            hint: 'Update `methods=["GET"]` to `methods=["POST"]` on `@app.route("/orders/create", ...)`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/orders/create',
              quickRequests: [
                { method: 'POST', path: '/orders/create' },
                { method: 'GET', path: '/orders/create' }
              ]
            },
            checks: [
              { label: 'POST /orders/create returns HTTP 201', type: 'flaskStatus', method: 'POST', path: '/orders/create', expected: 201 },
              { label: 'GET /orders/create is blocked with HTTP 405', type: 'flaskStatus', method: 'GET', path: '/orders/create', expected: 405 }
            ]
          },
          {
            id: 'p1-01-s3',
            title: 'Return explicit 403 Forbidden for restricted access',
            goal: 'Update `/admin` so non-admin visitors receive an explicit `403` status code instead of `200 OK`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/admin")',
              'def admin_panel():',
              '    role = request.args.get("role", "student")',
              '    if role != "admin":',
              '        # Return "Admin access only" with HTTP status 403',
              '        return "Admin access only", 200',
              '    return "<h1>Admin Approvals</h1>", 200'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/admin")',
              'def admin_panel():',
              '    role = request.args.get("role", "student")',
              '    if role != "admin":',
              '        return "Admin access only", 403',
              '    return "<h1>Admin Approvals</h1>", 200'
            ].join('\n'),
            hint: 'Change `return "Admin access only", 200` to `return "Admin access only", 403`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/admin?role=student',
              quickRequests: [
                { method: 'GET', path: '/admin?role=student' },
                { method: 'GET', path: '/admin?role=admin' }
              ]
            },
            checks: [
              { label: 'GET /admin?role=student returns HTTP 403 Forbidden', type: 'flaskStatus', method: 'GET', path: '/admin?role=student', expected: 403 },
              { label: 'GET /admin?role=admin returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/admin?role=admin', expected: 200 },
              { label: 'Admin response contains Admin Approvals', type: 'flaskBodyContains', method: 'GET', path: '/admin?role=admin', text: 'Admin Approvals' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Two view functions with the same Python name',
            wrongLang: 'python',
            wrongCode: '@app.route("/shop")\ndef page():\n    return "Shop"\n\n@app.route("/works")\ndef page():\n    return "Works"',
            symptom: 'AssertionError: View function mapping is overwriting an existing endpoint function: page',
            fixedLang: 'python',
            fixedCode: '@app.route("/shop")\ndef shop_page():\n    return "Shop"\n\n@app.route("/works")\ndef works_page():\n    return "Works"',
            why: 'Flask registers every route under its Python function name (called an endpoint). Every route needs a unique, descriptive function name.'
          },
          {
            title: 'Putting a state-changing action on a GET route',
            wrongLang: 'python',
            wrongCode: '@app.route("/items/1/buy")\ndef buy_item():\n    # Deducts coins on GET!',
            symptom: 'Browser prefetching, link previews, or accidental refreshes deduct coins without confirmation.',
            fixedLang: 'python',
            fixedCode: '@app.route("/items/1/buy", methods=["POST"])\ndef buy_item():\n    # Only explicit form / HTMX POST runs this',
            why: 'GET must always be read-only and safe to repeat. Any write (buy, send money, approve, delete) belongs on POST (or DELETE/PUT).'
          },
          {
            title: 'Forgetting the leading slash in @app.route()',
            wrongLang: 'python',
            wrongCode: '@app.route("shop")\ndef shop():\n    return "Shop"',
            symptom: 'ValueError: urls must start with a leading slash',
            fixedLang: 'python',
            fixedCode: '@app.route("/shop")\ndef shop():\n    return "Shop"',
            why: 'Flask URL rules always begin with `/` relative to the site root.'
          }
        ],
        practice: {
          title: 'Design a Clean Route Map for Any Future Web App',
          prompt: 'Suppose you are building a Campus Library app next month. Write 4 clean Flask route stubs: list books (`GET /books`), view one book (`GET /books/<int:book_id>`), borrow a book (`POST /books/<int:book_id>/borrow`), and librarian dashboard (`GET /librarian`).',
          hint: 'Use noun-based URLs and specify `methods=["POST"]` only on the borrow action.',
          solutionLang: 'python',
          solutionCode: [
            '@app.route("/books")',
            'def list_books():',
            '    return "All books"',
            '',
            '@app.route("/books/<int:book_id>")',
            'def book_detail(book_id):',
            '    return f"Book #{book_id}"',
            '',
            '@app.route("/books/<int:book_id>/borrow", methods=["POST"])',
            'def borrow_book(book_id):',
            '    return f"Borrowed book #{book_id}", 201',
            '',
            '@app.route("/librarian")',
            'def librarian_dashboard():',
            '    return "Librarian dashboard"'
          ].join('\n')
        },
        recap: [
          'Every browser click sends an HTTP Request (Method + Path + Headers/Body) and waits for an HTTP Response (Status Code + Headers + Body).',
          'Never cram an entire app into `/` with hidden `action` inputs — give every feature its own clean URL and view function.',
          'Use `GET` for reading pages/data and `POST` for actions that change database state.',
          'Return honest status codes (`200`, `201`, `302`, `403`, `404`, `405`) so both browsers and HTMX know what happened.'
        ],
        quiz: [
          {
            question: 'What HTTP status code does Flask return when a browser sends GET to a route decorated with methods=["POST"]?',
            options: ['404 Not Found', '405 Method Not Allowed', '500 Internal Server Error'],
            correctIndex: 1,
            explanation: 'The URL exists, so it is not 404 — the HTTP method is disallowed, which is specifically 405 Method Not Allowed.'
          },
          {
            question: 'Why should buying an item NEVER happen inside a GET route?',
            options: [
              'GET routes cannot connect to SQLite',
              'GET requests are meant to be safe and read-only — browser preloading or refreshing can re-run them unintentionally',
              'Flask forbids SQL inside GET views'
            ],
            correctIndex: 1,
            explanation: 'HTTP defines GET as safe and idempotent. Changing money or stock must require an explicit POST request.'
          },
          {
            question: 'What happens if two different @app.route decorators share the same Python function name `def dashboard():`?',
            options: [
              'Flask automatically merges them',
              'Flask raises AssertionError because endpoint names must be unique',
              'The second route silently ignores requests'
            ],
            correctIndex: 1,
            explanation: 'Flask indexes routes by function name (endpoint), so duplicate function names raise an AssertionError at startup.'
          }
        ]
      },

      {
        id: 'p1-02',
        phase: 'phase-1',
        title: 'Rendering SQLite sqlite3.Row Data with Jinja2',
        summary: 'Query SQLite rows using full variable names and render clean, dynamic HTML with Jinja2 loops, conditionals, and filters.',
        stackBadges: ['Flask', 'Jinja2', 'SQLite'],
        problem: {
          heading: 'Why Building HTML Strings in Python Turns Unreadable',
          paragraphs: [
            'Returning raw HTML strings like `return "<li>" + row["name"] + "</li>"` inside Python routes mixes business logic with HTML tags and breaks the moment you need tables, conditional badges, or escaping user input.',
            'Even worse, in the base `school.db` app, `templates/index.html` tried to handle every screen in one file and mixed index numbers (`row[2]`) or fragile checks without using clean `sqlite3.Row` column names and Jinja2 `{% for %}...{% else %}` blocks.'
          ]
        },
        analogy: {
          title: 'Kitchen Prep (Python + SQLite) vs Plating (Jinja2)',
          paragraphs: [
            'Your Flask view function prepares the ingredients: it queries SQLite (`sqlite3.Row`) and passes clean Python lists like `items=items` into `render_template("shop.html", items=items)`.',
            'Jinja2 is the plating layer: it never runs SQL queries itself. It loops over `items` with `{% for item in items %}`, formats values with `{{ item["name"] }}`, handles empty lists cleanly with `{% else %}`, and auto-escapes dangerous HTML characters automatically.'
          ]
        },
        diagramId: 'p1-02',
        syntax: {
          intro: 'Jinja2 has just three delimiters to remember: `{{ ... }}` prints a value, `{% ... %}` runs control flow (`for`, `if`), and `{# ... #}` writes comments hidden from the browser.',
          blocks: [
            {
              lang: 'python',
              label: 'Flask route fetching sqlite3.Row records',
              code: [
                '@app.route("/shop")',
                'def shop():',
                '    connection = sqlite3.connect("school.db")',
                '    connection.row_factory = sqlite3.Row',
                '    items = connection.execute(',
                '        "SELECT id, shop, name, price, stock FROM items ORDER BY shop, name"',
                '    ).fetchall()',
                '    connection.close()',
                '    return render_template("shop.html", items=items)'
              ].join('\n')
            },
            {
              lang: 'jinja',
              label: 'Jinja2 template rendering sqlite3.Row columns cleanly',
              code: [
                '{% for item in items %}',
                '  <tr>',
                '    <td>{{ item["name"] }}</td>',
                '    <td>{{ item["shop"] }}</td>',
                '    <td>{{ item["price"] }} coins</td>',
                '    <td>',
                '      {% if item["stock"] > 0 %}',
                '        <span>{{ item["stock"] }} left</span>',
                '      {% else %}',
                '        <span class="badge-danger">Out of Stock</span>',
                '      {% endif %}',
                '    </td>',
                '  </tr>',
                '{% else %}',
                '  <tr><td colspan="4">No items available yet.</td></tr>',
                '{% endfor %}'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Essential Jinja2 Expressions & Filters',
            headers: ['Syntax', 'Purpose', 'Example Output'],
            rows: [
              ['{{ item["name"] }}', 'Print column from sqlite3.Row safely', 'Burger'],
              ['{% for x in list %}...{% else %}...{% endfor %}', 'Loop items with built-in empty fallback', 'Table rows or "No items yet"'],
              ['{% if cond %}...{% elif %}...{% else %}...{% endif %}', 'Conditional UI state', 'Out of Stock badge when stock == 0'],
              ['{{ items | length }}', 'Count items in a list', '4'],
              ['{{ title | upper }} / {{ text | trim }}', 'Format text without changing Python code', 'CANTEEN'],
              ['{{ price | default(0) }}', 'Fallback when a value is undefined', '0']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (Tuple Indexes & String HTML)',
            beforeLang: 'python',
            beforeCode: [
              'rows = database("SELECT * FROM items")',
              'html = ""',
              'for r in rows:',
              '    html += f"<p>{r[2]} - {r[3]}</p>"',
              'return html'
            ].join('\n'),
            afterTitle: 'Upgraded Way (sqlite3.Row + render_template)',
            afterLang: 'python',
            afterCode: [
              'items = connection.execute(',
              '    "SELECT id, shop, name, price, stock FROM items ORDER BY name"',
              ').fetchall()',
              'return render_template("shop.html", items=items)'
            ].join('\n')
          }
        },
        example: {
          title: 'School Shop Catalog View + Stock-Aware Jinja2 Table',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'import sqlite3',
                'from flask import Flask, render_template',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    connection = sqlite3.connect("school.db")',
                '    connection.row_factory = sqlite3.Row',
                '    items = connection.execute(',
                '        "SELECT id, shop, name, price, stock FROM items ORDER BY shop, price"',
                '    ).fetchall()',
                '    connection.close()',
                '    return render_template("shop.html", items=items)'
              ].join('\n')
            },
            {
              filename: 'templates/shop.html',
              lang: 'jinja',
              code: [
                '<h1>School Shop ({{ items | length }} items)</h1>',
                '<table>',
                '  <thead>',
                '    <tr><th>Item</th><th>Shop</th><th>Price</th><th>Status</th></tr>',
                '  </thead>',
                '  <tbody>',
                '    {% for item in items %}',
                '      <tr>',
                '        <td>{{ item["name"] }}</td>',
                '        <td>{{ item["shop"] }}</td>',
                '        <td>{{ item["price"] }} coins</td>',
                '        <td>',
                '          {% if item["stock"] == 0 %}',
                '            <strong>Out of Stock</strong>',
                '          {% elif item["stock"] <= 3 %}',
                '            <span>Low Stock ({{ item["stock"] }})</span>',
                '          {% else %}',
                '            <span>In Stock ({{ item["stock"] }})</span>',
                '          {% endif %}',
                '        </td>',
                '      </tr>',
                '    {% else %}',
                '      <tr><td colspan="4">No items in catalog.</td></tr>',
                '    {% endfor %}',
                '  </tbody>',
                '</table>'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'connection.row_factory = sqlite3.Row', text: 'Lets you read columns by clear name (`item["name"]`) instead of brittle numbers (`item[2]`).' },
            { code: '{{ items | length }}', text: 'A Jinja2 filter computes the item count right in the heading without an extra variable.' },
            { code: '{% if item["stock"] == 0 %}', text: 'Renders clear human-readable stock states directly from the row value.' },
            { code: '{% else %} ... {% endfor %}', text: 'Jinja2 runs the `{% else %}` block inside `{% for %}` automatically whenever `items` is empty.' }
          ],
          expectedOutput: {
            caption: 'Rendered HTML from GET /shop',
            output: '<h1>School Shop (4 items)</h1>\nBurger   | Canteen    | 30 coins | In Stock (12)\nTea      | Canteen    | 10 coins | Low Stock (2)\nNotebook | Stationary | 20 coins | In Stock (8)\nPen      | Stationary | 5 coins  | Out of Stock'
          }
        },
        steps: [
          {
            id: 'p1-02-s1',
            title: 'Pass SQLite rows into render_template()',
            goal: 'Query all items from `items` in `/shop` and pass `items=items` to `render_template("shop.html", ...)`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    # Query id, shop, name, price, stock from items and pass items=items to shop.html',
              '    items = []',
              '    connection.close()',
              '    return render_template("shop.html", items=items)'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    items = connection.execute(',
              '        "SELECT id, shop, name, price, stock FROM items ORDER BY id"',
              '    ).fetchall()',
              '    connection.close()',
              '    return render_template("shop.html", items=items)'
            ].join('\n'),
            hint: 'Use `items = connection.execute("SELECT id, shop, name, price, stock FROM items ORDER BY id").fetchall()`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/shop',
              seedSql: [
                'CREATE TABLE items (id INTEGER PRIMARY KEY, shop TEXT, name TEXT, price INTEGER, stock INTEGER);',
                "INSERT INTO items VALUES (1, 'Canteen', 'Burger', 30, 12), (2, 'Canteen', 'Tea', 10, 2), (3, 'Stationary', 'Notebook', 20, 8), (4, 'Stationary', 'Pen', 5, 0);"
              ].join('\n'),
              extraFiles: {
                'shop.html': '<h1>Shop ({{ items | length }})</h1><ul>{% for item in items %}<li>{{ item["name"] }} - {{ item["price"] }} coins ({{ item["shop"] }})</li>{% else %}<li>No items yet</li>{% endfor %}</ul>'
              }
            },
            checks: [
              { label: 'GET /shop returns HTTP 200', type: 'flaskStatus', method: 'GET', path: '/shop', expected: 200 },
              { label: 'Renders Burger and Notebook from SQLite', type: 'flaskBodyContains', method: 'GET', path: '/shop', text: 'Burger' },
              { label: 'Renders all 4 seeded items', type: 'flaskBodyContains', method: 'GET', path: '/shop', text: 'Shop (4)' }
            ]
          },
          {
            id: 'p1-02-s2',
            title: 'Display Out of Stock badge with {% if %}',
            goal: 'Update `shop.html` so items with `stock == 0` display `Out of Stock` instead of `0 left`.',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/shop.html',
            starterCode: [
              '<h1>School Shop ({{ items | length }} items)</h1>',
              '<ul>',
              '{% for item in items %}',
              '  <li>',
              '    <strong>{{ item["name"] }}</strong> — {{ item["price"] }} coins',
              '    {# Add an {% if item["stock"] == 0 %} check to show "Out of Stock" #}',
              '    <span>({{ item["stock"] }} left)</span>',
              '  </li>',
              '{% else %}',
              '  <li>No items available.</li>',
              '{% endfor %}',
              '</ul>'
            ].join('\n'),
            solutionCode: [
              '<h1>School Shop ({{ items | length }} items)</h1>',
              '<ul>',
              '{% for item in items %}',
              '  <li>',
              '    <strong>{{ item["name"] }}</strong> — {{ item["price"] }} coins',
              '    {% if item["stock"] == 0 %}',
              '      <span>Out of Stock</span>',
              '    {% else %}',
              '      <span>({{ item["stock"] }} left)</span>',
              '    {% endif %}',
              '  </li>',
              '{% else %}',
              '  <li>No items available.</li>',
              '{% endfor %}',
              '</ul>'
            ].join('\n'),
            hint: 'Wrap the stock span in `{% if item["stock"] == 0 %}<span>Out of Stock</span>{% else %}<span>({{ item["stock"] }} left)</span>{% endif %}`.',
            labConfig: {
              renderTemplateMode: true,
              templateContext: {
                items: [
                  { id: 1, shop: 'Canteen', name: 'Burger', price: 30, stock: 12 },
                  { id: 4, shop: 'Stationary', name: 'Pen', price: 5, stock: 0 }
                ]
              }
            },
            checks: [
              { label: 'Shows Out of Stock for Pen (stock 0)', type: 'jinjaContains', text: 'Out of Stock' },
              { label: 'Still shows stock count for Burger (12 left)', type: 'jinjaContains', text: '12 left' },
              { label: 'Does not render "0 left"', type: 'jinjaExcludes', text: '0 left' }
            ]
          },
          {
            id: 'p1-02-s3',
            title: 'Handle empty lists cleanly with {% for %}...{% else %}',
            goal: 'Add a `{% else %}` fallback inside the `{% for %}` loop so an empty Work Board shows `No open works right now.`',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/works.html',
            starterCode: [
              '<h1>Open Works ({{ works | length }})</h1>',
              '<ul>',
              '{% for work in works %}',
              '  <li>{{ work["title"] }} — {{ work["reward"] }} coins</li>',
              '{# Add {% else %} below to show "No open works right now." #}',
              '{% endfor %}',
              '</ul>'
            ].join('\n'),
            solutionCode: [
              '<h1>Open Works ({{ works | length }})</h1>',
              '<ul>',
              '{% for work in works %}',
              '  <li>{{ work["title"] }} — {{ work["reward"] }} coins</li>',
              '{% else %}',
              '  <li>No open works right now.</li>',
              '{% endfor %}',
              '</ul>'
            ].join('\n'),
            hint: 'Insert `{% else %}` followed by `<li>No open works right now.</li>` right before `{% endfor %}`.',
            labConfig: {
              renderTemplateMode: true,
              templateContext: { works: [] }
            },
            checks: [
              { label: 'Displays Open Works (0)', type: 'jinjaContains', text: 'Open Works (0)' },
              { label: 'Renders fallback message when works is empty', type: 'jinjaContains', text: 'No open works right now.' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Forgetting connection.row_factory = sqlite3.Row',
            wrongLang: 'python',
            wrongCode: 'connection = sqlite3.connect("school.db")\nitems = connection.execute("SELECT name FROM items").fetchall()\n# In Jinja: {{ item["name"] }}',
            symptom: 'TypeError: tuple indices must be integers or slices, not str',
            fixedLang: 'python',
            fixedCode: 'connection = sqlite3.connect("school.db")\nconnection.row_factory = sqlite3.Row\nitems = connection.execute("SELECT name FROM items").fetchall()',
            why: 'By default sqlite3 returns plain tuples. Setting `row_factory = sqlite3.Row` enables readable key access like `item["name"]`.'
          },
          {
            title: 'Using {{ ... }} instead of {% ... %} for control flow',
            wrongLang: 'jinja',
            wrongCode: '{{ for item in items }}\n  <p>{{ item["name"] }}</p>\n{{ endfor }}',
            symptom: 'jinja2.exceptions.TemplateSyntaxError: expected token "end of print statement"',
            fixedLang: 'jinja',
            fixedCode: '{% for item in items %}\n  <p>{{ item["name"] }}</p>\n{% endfor %}',
            why: '`{{ ... }}` only prints expressions. Statements like `for`, `if`, `block`, and `extends` always use `{% ... %}`.'
          },
          {
            title: 'Not closing {% if %} or {% for %} blocks',
            wrongLang: 'jinja',
            wrongCode: '{% if item["stock"] == 0 %}\n  <span>Out of Stock</span>',
            symptom: 'jinja2.exceptions.TemplateSyntaxError: Unexpected end of template. Jinja was looking for the following tags: "elif" or "else" or "endif".',
            fixedLang: 'jinja',
            fixedCode: '{% if item["stock"] == 0 %}\n  <span>Out of Stock</span>\n{% endif %}',
            why: 'Unlike Python indentation, HTML ignores whitespace — Jinja2 requires explicit `{% endif %}` and `{% endfor %}` closing tags.'
          }
        ],
        practice: {
          title: 'Render Pending Top-Up Requests Safely',
          prompt: 'Write a Jinja2 snippet that loops over `pending_topups` (each row has `student_name`, `amount`, and `status`), displays the total count in an `<h2>`, highlights amounts `>= 100` as `Large Top-Up`, and shows `All top-ups cleared!` when empty.',
          hint: 'Combine `{{ pending_topups | length }}`, `{% for topup in pending_topups %}`, `{% if topup["amount"] >= 100 %}`, and `{% else %}`.',
          solutionLang: 'jinja',
          solutionCode: [
            '<h2>Pending Top-Ups ({{ pending_topups | length }})</h2>',
            '<ul>',
            '{% for topup in pending_topups %}',
            '  <li>',
            '    {{ topup["student_name"] }} requested {{ topup["amount"] }} coins',
            '    {% if topup["amount"] >= 100 %} — <strong>Large Top-Up</strong>{% endif %}',
            '  </li>',
            '{% else %}',
            '  <li>All top-ups cleared!</li>',
            '{% endfor %}',
            '</ul>'
          ].join('\n')
        },
        recap: [
          'Keep SQL queries in Python route functions and HTML presentation in Jinja2 templates.',
          'Always set `connection.row_factory = sqlite3.Row` so templates can read `item["name"]` cleanly.',
          'Use `{{ ... }}` to print values, `{% ... %}` for logic (`for`, `if`), and pipes (`| length`, `| default`) for formatting.',
          '`{% for %}...{% else %}...{% endfor %}` gives every table or list a clean empty state automatically.'
        ],
        quiz: [
          {
            question: 'What does `{% else %}` inside a Jinja2 `{% for item in items %}` loop do?',
            options: [
              'Runs after every single loop iteration',
              'Runs only when `items` is empty (0 elements)',
              'Catches SQL syntax errors'
            ],
            correctIndex: 1,
            explanation: 'In Jinja2, the `{% else %}` branch of a `for` loop executes only when the sequence has zero items.'
          },
          {
            question: 'Why is `{{ item["name"] }}` better than `{{ item[2] }}`?',
            options: [
              'It runs 10x faster in SQLite',
              'It stays readable and does not break if you add or reorder columns in your SELECT query',
              'Jinja2 does not support integer indexes'
            ],
            correctIndex: 1,
            explanation: 'Named column access via `sqlite3.Row` prevents silent bugs whenever table schemas evolve.'
          },
          {
            question: 'Which Jinja2 tag writes a comment that never appears in the browser HTML source?',
            options: ['<!-- comment -->', '{{ # comment }}', '{# comment #}'],
            correctIndex: 2,
            explanation: '`{# ... #}` is stripped by Jinja2 on the server before HTML is sent to the browser.'
          }
        ]
      },

      {
        id: 'p1-03',
        phase: 'phase-1',
        title: 'Shared Layouts (base.html), url_for() & Static CSS',
        summary: 'Eliminate duplicated HTML boilerplate with Jinja2 template inheritance and generate refactor-proof links with url_for().',
        stackBadges: ['Jinja2', 'Flask'],
        problem: {
          heading: 'Why Copy-Pasting Navbars Across 8 HTML Files Fails',
          paragraphs: [
            'Once you split one monolithic `index.html` into separate pages (`shop.html`, `works.html`, `admin.html`, `analytics.html`), copy-pasting `<!DOCTYPE html>`, `<head>`, CSS links, and the `<nav>` bar into every file creates a maintenance nightmare: adding one link means editing 8 files.',
            'Hardcoding raw URLs like `href="/shop"` or `href="/static/style.css"` also breaks the moment you rename a route URL or deploy behind a URL prefix.'
          ]
        },
        analogy: {
          title: 'A Picture Frame (base.html) With Swappable Artwork ({% block %})',
          paragraphs: [
            'Think of `base.html` as the permanent frame of your website: it holds the HTML shell, Catppuccin CSS stylesheet, HTMX script tag, top navbar, and flash message banner.',
            'Each child page (`shop.html`, `works.html`) simply says `{% extends "base.html" %}` and drops its unique content into `{% block content %}...{% endblock %}`. And `url_for("shop")` asks Flask for the exact URL of the `shop` Python function — so links update automatically if you ever change `/shop` to `/catalog`.'
          ]
        },
        diagramId: 'p1-03',
        syntax: {
          intro: 'Define named `{% block %}` slots in `base.html`, extend it from child templates, and always generate internal links and static asset URLs via `url_for()`.',
          blocks: [
            {
              lang: 'jinja',
              label: 'templates/base.html (Shared layout frame)',
              code: [
                '<!DOCTYPE html>',
                '<html lang="en">',
                '<head>',
                '  <meta charset="UTF-8">',
                '  <title>{% block title %}School Shop{% endblock %}</title>',
                '  <link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">',
                '</head>',
                '<body>',
                '  <nav class="navbar">',
                '    <a href="{{ url_for(\'shop\') }}">Shop</a>',
                '    <a href="{{ url_for(\'work_board\') }}">Work Board</a>',
                '    <a href="{{ url_for(\'admin_panel\') }}">Admin</a>',
                '  </nav>',
                '  <main>{% block content %}{% endblock %}</main>',
                '</body>',
                '</html>'
              ].join('\n')
            },
            {
              lang: 'jinja',
              label: 'templates/shop.html (Child page)',
              code: [
                '{% extends "base.html" %}',
                '{% block title %}Catalog — School Shop{% endblock %}',
                '{% block content %}',
                '  <h1>School Shop Catalog</h1>',
                '  <p>Browse Canteen & Stationary items.</p>',
                '{% endblock %}'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'url_for() Patterns Across Any Flask App',
            headers: ['Call', 'What Flask Generates', 'Why It Helps'],
            rows: [
              ['url_for("shop")', '/shop', 'Uses Python function name, not hardcoded path'],
              ['url_for("buy_item", item_id=3)', '/items/3/buy', 'Fills dynamic route parameters safely'],
              ['url_for("shop", category="Canteen")', '/shop?category=Canteen', 'URL-encodes query parameters automatically'],
              ['url_for("static", filename="style.css")', '/static/style.css', 'Loads CSS/JS from Flask static/ folder']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (One Giant index.html With Nested {% if %})',
            beforeLang: 'jinja',
            beforeCode: [
              '<html><body>',
              '{% if not user %} ...login... {% endif %}',
              '{% if user and user.role == "student" %} ...300 lines... {% endif %}',
              '{% if user and user.role == "vendor" %} ...200 lines... {% endif %}',
              '{% if user and user.role == "admin" %} ...200 lines... {% endif %}',
              '</body></html>'
            ].join('\n'),
            afterTitle: 'Upgraded Way (base.html + Focused Child Templates)',
            afterLang: 'jinja',
            afterCode: [
              '{% extends "base.html" %}',
              '{% block title %}Work Board{% endblock %}',
              '{% block content %}',
              '  <h1>Student Work Board</h1>',
              '  <!-- Only Work Board HTML lives here -->',
              '{% endblock %}'
            ].join('\n')
          }
        },
        example: {
          title: 'Connecting base.html, static/style.css, and shop.html',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask, render_template',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    return render_template("shop.html")',
                '',
                '@app.route("/works")',
                'def work_board():',
                '    return render_template("works.html")'
              ].join('\n')
            },
            {
              filename: 'templates/base.html',
              lang: 'jinja',
              code: [
                '<!DOCTYPE html>',
                '<html>',
                '<head>',
                '  <title>{% block title %}School Shop{% endblock %}</title>',
                '  <link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">',
                '</head>',
                '<body>',
                '  <header>',
                '    <a href="{{ url_for(\'shop\') }}">Shop</a>',
                '    <a href="{{ url_for(\'work_board\') }}">Work Board</a>',
                '  </header>',
                '  <main>{% block content %}{% endblock %}</main>',
                '</body>',
                '</html>'
              ].join('\n')
            },
            {
              filename: 'templates/works.html',
              lang: 'jinja',
              code: [
                '{% extends "base.html" %}',
                '{% block title %}Work Board — School Shop{% endblock %}',
                '{% block content %}',
                '  <h1>Student Work Board</h1>',
                '  <p>Post tasks or earn coins helping classmates.</p>',
                '{% endblock %}'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: '{% extends "base.html" %}', text: 'Must be the very first tag in a child template; tells Jinja2 to inherit the full layout from base.html.' },
            { code: '{% block title %}...{% endblock %}', text: 'Overrides only the page `<title>` while keeping the rest of `<head>` intact.' },
            { code: '{{ url_for(\'static\', filename=\'style.css\') }}', text: 'Points cleanly to `/static/style.css` without fragile relative paths like `../style.css`.' },
            { code: '{{ url_for(\'work_board\') }}', text: 'Generates `/works` by looking up the `work_board` function name in Flask.' }
          ],
          expectedOutput: {
            caption: 'Final Combined HTML Sent for GET /works',
            output: '<!DOCTYPE html><html><head><title>Work Board — School Shop</title><link rel="stylesheet" href="/static/style.css"></head><body><header><a href="/shop">Shop</a><a href="/works">Work Board</a></header><main><h1>Student Work Board</h1><p>Post tasks or earn coins helping classmates.</p></main></body></html>'
          }
        },
        steps: [
          {
            id: 'p1-03-s1',
            title: 'Extend base.html and fill {% block content %}',
            goal: 'Make `shop.html` inherit from `base.html` and place its heading inside `{% block content %}`.',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/shop.html',
            starterCode: [
              '{# Extend "base.html" and wrap the heading in {% block content %} ... {% endblock %} #}',
              '<h1>School Shop Catalog</h1>',
              '<p>Fresh Canteen snacks and Stationary supplies.</p>'
            ].join('\n'),
            solutionCode: [
              '{% extends "base.html" %}',
              '{% block title %}Catalog — School Shop{% endblock %}',
              '{% block content %}',
              '<h1>School Shop Catalog</h1>',
              '<p>Fresh Canteen snacks and Stationary supplies.</p>',
              '{% endblock %}'
            ].join('\n'),
            hint: 'Put `{% extends "base.html" %}` on line 1, then wrap the HTML inside `{% block content %}` and `{% endblock %}`.',
            labConfig: {
              renderTemplateMode: true,
              extraFiles: {
                'base.html': '<div class="app-frame"><nav><a href="/shop">Shop</a> | <a href="/works">Work Board</a></nav><main>{% block content %}{% endblock %}</main></div>'
              },
              templateContext: {}
            },
            checks: [
              { label: 'Template inherits the shared navbar from base.html', type: 'jinjaContains', text: 'Work Board' },
              { label: 'Renders the catalog heading inside <main>', type: 'jinjaContains', text: 'School Shop Catalog' },
              { label: 'Uses {% extends "base.html" %}', type: 'codeMatches', pattern: '\\{%\\s*extends\\s+["\']base\\.html["\']\\s*%\\}' }
            ]
          },
          {
            id: 'p1-03-s2',
            title: 'Replace hardcoded links with url_for()',
            goal: 'Update the navbar in `base.html` to use `url_for(\'shop\')` and `url_for(\'work_board\')` instead of hardcoded paths.',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/base.html',
            starterCode: [
              '<nav class="navbar">',
              '  {# Replace hardcoded href paths with url_for("shop") and url_for("work_board") #}',
              '  <a href="/old-shop-url">Shop</a>',
              '  <a href="/old-works-url">Work Board</a>',
              '</nav>',
              '<main>{% block content %}Welcome{% endblock %}</main>'
            ].join('\n'),
            solutionCode: [
              '<nav class="navbar">',
              '  <a href="{{ url_for(\'shop\') }}">Shop</a>',
              '  <a href="{{ url_for(\'work_board\') }}">Work Board</a>',
              '</nav>',
              '<main>{% block content %}Welcome{% endblock %}</main>'
            ].join('\n'),
            hint: 'Use `href="{{ url_for(\'shop\') }}"` and `href="{{ url_for(\'work_board\') }}"`.',
            labConfig: {
              renderTemplateMode: true,
              flaskGlobals: {
                endpoints: { shop: '/shop', work_board: '/works' }
              },
              templateContext: {}
            },
            checks: [
              { label: 'Uses url_for for shop endpoint', type: 'codeMatches', pattern: 'url_for\\(\\s*["\']shop["\']\\s*\\)' },
              { label: 'Uses url_for for work_board endpoint', type: 'codeMatches', pattern: 'url_for\\(\\s*["\']work_board["\']\\s*\\)' },
              { label: 'Rendered HTML links to /shop and /works', type: 'jinjaContains', text: 'href="/works"' }
            ]
          },
          {
            id: 'p1-03-s3',
            title: 'Link static CSS with url_for("static", filename=...)',
            goal: 'Add a `<link rel="stylesheet">` in `base.html` pointing to `static/style.css` via `url_for()`.',
            labMode: 'flask-http',
            editorLang: 'jinja',
            fileLabel: 'templates/base.html',
            starterCode: [
              '<head>',
              '  <title>{% block title %}School Shop{% endblock %}</title>',
              '  {# Add a <link rel="stylesheet" href="..."> using url_for("static", filename="style.css") #}',
              '</head>',
              '<body>{% block content %}Ready{% endblock %}</body>'
            ].join('\n'),
            solutionCode: [
              '<head>',
              '  <title>{% block title %}School Shop{% endblock %}</title>',
              '  <link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">',
              '</head>',
              '<body>{% block content %}Ready{% endblock %}</body>'
            ].join('\n'),
            hint: 'Add `<link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">` inside `<head>`.',
            labConfig: {
              renderTemplateMode: true,
              flaskGlobals: { endpoints: {} },
              templateContext: {}
            },
            checks: [
              { label: 'Calls url_for("static", filename="style.css")', type: 'codeMatches', pattern: 'url_for\\(\\s*["\']static["\']\\s*,\\s*filename\\s*=\\s*["\']style\\.css["\']\\s*\\)' },
              { label: 'Outputs /static/style.css stylesheet tag', type: 'jinjaContains', text: '/static/style.css' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Passing the URL path instead of the Python function name to url_for()',
            wrongLang: 'jinja',
            wrongCode: '<a href="{{ url_for(\'/works\') }}">Work Board</a>',
            symptom: 'werkzeug.routing.exceptions.BuildError: Could not build url for endpoint "/works". Did you mean "work_board" instead?',
            fixedLang: 'jinja',
            fixedCode: '<a href="{{ url_for(\'work_board\') }}">Work Board</a>',
            why: '`url_for()` looks up the Python view function name (`work_board`), never the URL string (`/works`).'
          },
          {
            title: 'Putting HTML outside {% block %} in a child template',
            wrongLang: 'jinja',
            wrongCode: '{% extends "base.html" %}\n<h1>This heading disappears!</h1>\n{% block content %}<p>Hello</p>{% endblock %}',
            symptom: 'The `<h1>` tag never renders on the page at all.',
            fixedLang: 'jinja',
            fixedCode: '{% extends "base.html" %}\n{% block content %}\n  <h1>Now it renders!</h1>\n  <p>Hello</p>\n{% endblock %}',
            why: 'When a template uses `{% extends %}`, Jinja2 ignores top-level HTML outside named `{% block %}` regions.'
          },
          {
            title: 'Using relative CSS paths like href="style.css"',
            wrongLang: 'html',
            wrongCode: '<link rel="stylesheet" href="style.css">',
            symptom: 'CSS works on `/` but completely breaks on `/items/1/edit` (404 `/items/1/style.css`).',
            fixedLang: 'jinja',
            fixedCode: '<link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">',
            why: 'Relative paths resolve against the current URL depth; `url_for("static", ...)` always generates an absolute `/static/...` URL.'
          }
        ],
        practice: {
          title: 'Build a Reusable base.html With Extra Head Scripts Block',
          prompt: 'Write a `base.html` that includes `{% block title %}`, `{% block head_extra %}` (so only Analytics pages load Chart.js!), a navbar using `url_for`, and `{% block content %}`.',
          hint: 'Place `{% block head_extra %}{% endblock %}` right before `</head>`.',
          solutionLang: 'jinja',
          solutionCode: [
            '<!DOCTYPE html>',
            '<html lang="en">',
            '<head>',
            '  <meta charset="UTF-8">',
            '  <title>{% block title %}School Shop{% endblock %}</title>',
            '  <link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">',
            '  {% block head_extra %}{% endblock %}',
            '</head>',
            '<body>',
            '  <nav>',
            '    <a href="{{ url_for(\'shop\') }}">Shop</a>',
            '    <a href="{{ url_for(\'work_board\') }}">Work Board</a>',
            '  </nav>',
            '  <main>{% block content %}{% endblock %}</main>',
            '</body>',
            '</html>'
          ].join('\n')
        },
        recap: [
          'Put shared HTML shell, CSS, HTMX scripts, and navigation once in `templates/base.html`.',
          'Child templates begin with `{% extends "base.html" %}` and only write their unique `{% block %}` content.',
          'Always pass the Python endpoint name to `url_for("work_board")`, never the raw URL path.',
          'Always load CSS/JS/images via `url_for("static", filename="...")` so deep nested routes never lose styling.'
        ],
        quiz: [
          {
            question: 'What argument does `url_for()` expect as its first parameter?',
            options: [
              'The URL string like "/works"',
              'The HTML filename like "works.html"',
              'The Python view function (endpoint) name like "work_board"'
            ],
            correctIndex: 2,
            explanation: '`url_for()` maps Python endpoint names to their registered URL paths.'
          },
          {
            question: 'Where does Flask look by default when you call `url_for("static", filename="style.css")`?',
            options: ['templates/style.css', 'static/style.css', 'root style.css'],
            correctIndex: 1,
            explanation: 'Flask serves all static assets (CSS, JS, images) from the `static/` directory.'
          },
          {
            question: 'What happens to HTML written outside of any `{% block %}` in a child template that uses `{% extends "base.html" %}`?',
            options: [
              'It renders above the navbar',
              'It is ignored by Jinja2 and does not appear in the output',
              'It raises a 500 error'
            ],
            correctIndex: 1,
            explanation: 'In an extending child template, only content inside matching `{% block %}` tags is injected into the parent layout.'
          }
        ]
      }
    ]
  };
})();
