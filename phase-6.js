// Phase 6: Production Architecture, Debugging & Going Live (3 lessons, 9 micro-steps)
// Integrated spiral curriculum: Flask Blueprints, Validation & Error Handlers, Production Security, CSRF + HTMX, JSON APIs vs HTMX.
window.STUDY_PHASE_6 = {
  id: 'phase-6',
  number: 6,
  shortTitle: 'Phase 6',
  title: 'Production Architecture, Debugging & Going Live',
  tagline: 'Split big apps cleanly with Flask Blueprints, debug errors like a senior engineer, lock down XSS/CSRF, and know when to ship HTMX vs JSON APIs.',
  lessons: [
    // =========================================================================
    // LESSON 18 — p6-01
    // =========================================================================
    {
      id: 'p6-01',
      phase: 'phase-6',
      title: 'Modular Architecture & Flask Blueprints',
      summary: 'Break a giant 800-line app.py into clean feature modules (auth, shop, works, admin, analytics) using Flask Blueprints and Blueprint-scoped url_for().',
      stackBadges: ['Flask', 'Architecture'],
      problem: {
        heading: 'One Giant app.py Becomes Impossible to Maintain',
        paragraphs: [
          'Remember how our v0 School Shop stuffed login, buying items, admin approvals, and work posting into one massive app.py file? Once you add analytics, HTMX partials, and error handlers, a single file crosses 1,000 lines — finding one bug feels like searching a messy backpack.',
          'Flask Blueprints solve this cleanly: each feature area (shop, works, auth, admin, analytics) lives in its own focused file under routes/, with its own URL prefix, and app.py simply plugs them all together.'
        ]
      },
      analogy: {
        title: 'Departments in a School Building',
        paragraphs: [
          'Instead of one teacher handling math, lunch tickets, library books, and attendance in a single room, a school organizes rooms by department: /shop, /works, /admin, /analytics.',
          'Each Blueprint is a department handbook. In app.py, calling app.register_blueprint(shop_blueprint) attaches the entire Canteen & Stationary wing in one clean line.'
        ]
      },
      diagramId: 'p6-01',
      syntax: {
        intro: 'Define a Blueprint with a name and url_prefix, attach routes to it, register it on app, and link to it with url_for("blueprint.func_name").',
        blocks: [
          {
            label: 'Creating & Registering a Blueprint',
            lang: 'python',
            code: `# routes/shop.py
from flask import Blueprint, render_template
from database import get_connection

shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")

@shop_blueprint.get("/")
def catalog():
    connection = get_connection()
    items = connection.execute("SELECT * FROM items ORDER BY shop, name").fetchall()
    return render_template("shop.html", items=items)

# app.py
from flask import Flask
from routes.shop import shop_blueprint
from routes.works import works_blueprint

app = Flask(__name__)
app.register_blueprint(shop_blueprint)
app.register_blueprint(works_blueprint)`
          },
          {
            label: 'Blueprint-Scoped url_for() in Jinja2',
            lang: 'jinja',
            code: `<nav>
  <a href="{{ url_for('shop.catalog') }}">Shop</a>
  <a href="{{ url_for('works.board') }}">Work Board</a>
  <a href="{{ url_for('analytics.dashboard') }}">Analytics</a>
</nav>`
          }
        ],
        quickTable: {
          title: 'Clean Production Folder Layout',
          headers: ['File / Folder', 'Responsibility', 'Contains'],
          rows: [
            ['app.py', 'App factory & wiring', 'Config, SECRET_KEY, register_blueprint(), error handlers'],
            ['database.py', 'SQLite connection & migrations', 'get_connection(), PRAGMA foreign_keys, schema setup'],
            ['models/users.py', 'OOP domain classes', 'User, Student, Vendor, Admin business methods'],
            ['routes/shop.py', 'Shop Blueprint (/shop)', 'Catalog, live search, buy item routes'],
            ['routes/works.py', 'Works Blueprint (/works)', 'Board, post, take, confirm, check_late_works'],
            ['templates/partials/', 'HTMX HTML fragments', '_item_row.html, _work_card.html, _analytics_panel.html']
          ]
        },
        compare: {
          beforeTitle: 'Base v0 — Monolithic 1-File app.py',
          beforeLang: 'python',
          beforeCode: `# Everything jammed into app.py
@app.route("/", methods=["GET", "POST"])
def index():
    action = request.form.get("action")
    if action == "buy": ...
    elif action == "post_work": ...
    elif action == "approve_topup": ...`,
          afterTitle: 'Upgraded — Modular Blueprints',
          afterLang: 'python',
          afterCode: `# app.py stays ~35 lines and crystal clear!
app.register_blueprint(auth_blueprint)
app.register_blueprint(shop_blueprint)
app.register_blueprint(works_blueprint)
app.register_blueprint(admin_blueprint)
app.register_blueprint(analytics_blueprint)`
        }
      },
      example: {
        title: 'Two Blueprints Sharing One get_connection() Helper',
        files: [
          {
            name: 'app.py',
            lang: 'python',
            code: `from flask import Flask, Blueprint
from database import get_connection

shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")
works_blueprint = Blueprint("works", __name__, url_prefix="/works")

@shop_blueprint.get("/")
def catalog():
    connection = get_connection()
    count = connection.execute("SELECT COUNT(*) FROM items").fetchone()[0]
    return f"Shop Catalog ({count} items)"

@works_blueprint.get("/")
def board():
    connection = get_connection()
    count = connection.execute("SELECT COUNT(*) FROM works WHERE status = 'open'").fetchone()[0]
    return f"Open Works ({count})"

app = Flask(__name__)
app.register_blueprint(shop_blueprint)
app.register_blueprint(works_blueprint)`
          }
        ],
        lineByLine: [
          { line: 'Blueprint("shop", __name__, url_prefix="/shop")', text: 'Creates a reusable route group mounted under /shop.' },
          { line: '@shop_blueprint.get("/")', text: 'Because of url_prefix="/shop", this responds at GET /shop/.' },
          { line: 'app.register_blueprint(shop_blueprint)', text: 'Plugs all shop routes into the main Flask application.' },
          { line: "url_for('shop.catalog')", text: 'Uses "blueprint_name.function_name" so even if you change url_prefix to "/store", every link updates automatically.' }
        ],
        expectedOutput: `GET /shop/  -> 200 OK | "Shop Catalog (6 items)"
GET /works/ -> 200 OK | "Open Works (2)"`
      },
      steps: [
        {
          id: 'p6-01-s1',
          title: 'Step 1: Create and Register a Shop Blueprint',
          goal: 'Define shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop"), attach @shop_blueprint.get("/items") returning the item count from SQLite, and register it on app.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/shop.py',
          starterCode: `from flask import Flask, Blueprint
import sqlite3

app = Flask(__name__)

# Create shop_blueprint with url_prefix="/shop", add @shop_blueprint.get("/items"),
# and call app.register_blueprint(shop_blueprint).`,
          solutionCode: `from flask import Flask, Blueprint
import sqlite3

app = Flask(__name__)
shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")

@shop_blueprint.get("/items")
def list_items():
    connection = get_connection()
    count = connection.execute("SELECT COUNT(*) FROM items").fetchone()[0]
    return f"Shop has {count} items", 200

app.register_blueprint(shop_blueprint)`,
          hint: 'Create shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop"), decorate def list_items() with @shop_blueprint.get("/items"), and call app.register_blueprint(shop_blueprint).',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'GET',
              path: '/shop/items'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'Blueprint\\s*\\(\\s*["\']shop["\']', label: 'Defines the shop Blueprint' },
            { type: 'codeMatches', pattern: 'url_prefix\\s*=\\s*["\']/shop["\']', label: 'Sets url_prefix="/shop"' },
            { type: 'codeMatches', pattern: 'register_blueprint\\s*\\(', label: 'Registers blueprint on app' },
            { type: 'flaskStatus', expected: 200, label: 'GET /shop/items responds with 200 OK' },
            { type: 'flaskBodyContains', value: 'Shop has 6 items', label: 'Queries and renders live item count' }
          ]
        },
        {
          id: 'p6-01-s2',
          title: 'Step 2: Mount Two Feature Blueprints Together',
          goal: 'Add a second works_blueprint (url_prefix="/works") with @works_blueprint.get("/board") counting open works, and register BOTH shop_blueprint and works_blueprint.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'app.py',
          starterCode: `from flask import Flask, Blueprint
import sqlite3

app = Flask(__name__)
shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")

@shop_blueprint.get("/catalog")
def catalog():
    return "Shop Ready", 200

# Add works_blueprint with url_prefix="/works" and @works_blueprint.get("/board")
app.register_blueprint(shop_blueprint)`,
          solutionCode: `from flask import Flask, Blueprint
import sqlite3

app = Flask(__name__)
shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")
works_blueprint = Blueprint("works", __name__, url_prefix="/works")

@shop_blueprint.get("/catalog")
def catalog():
    return "Shop Ready", 200

@works_blueprint.get("/board")
def board():
    connection = get_connection()
    open_count = connection.execute("SELECT COUNT(*) FROM works WHERE status = 'open'").fetchone()[0]
    return f"Open Works: {open_count}", 200

app.register_blueprint(shop_blueprint)
app.register_blueprint(works_blueprint)`,
          hint: 'Define works_blueprint = Blueprint("works", __name__, url_prefix="/works"), add @works_blueprint.get("/board"), and call app.register_blueprint(works_blueprint).',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'GET',
              path: '/works/board'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'Blueprint\\s*\\(\\s*["\']works["\']', label: 'Defines works_blueprint' },
            { type: 'codeMatches', pattern: 'register_blueprint\\s*\\(\\s*works_blueprint', label: 'Registers works_blueprint on app' },
            { type: 'flaskStatus', expected: 200, label: 'GET /works/board returns 200 OK' },
            { type: 'flaskBodyContains', value: 'Open Works:', label: 'Returns open works count from SQLite' },
            {
              type: 'flaskStatus',
              request: { method: 'GET', path: '/shop/catalog' },
              expected: 200,
              label: 'GET /shop/catalog also stays working'
            }
          ]
        },
        {
          id: 'p6-01-s3',
          title: 'Step 3: Use Blueprint-Scoped url_for() in Navigation',
          goal: 'Update the hardcoded href links in templates/base.html to use {{ url_for("shop.catalog") }}, {{ url_for("works.board") }}, and {{ url_for("analytics.dashboard") }}.',
          labMode: 'flask-http',
          editorLang: 'jinja',
          fileLabel: 'templates/base.html',
          starterCode: `<nav class="main-nav">
  <a href="/old-shop">Shop</a>
  <a href="/old-works">Works</a>
  <a href="/old-stats">Analytics</a>
</nav>`,
          solutionCode: `<nav class="main-nav">
  <a href="{{ url_for('shop.catalog') }}">Shop</a>
  <a href="{{ url_for('works.board') }}">Works</a>
  <a href="{{ url_for('analytics.dashboard') }}">Analytics</a>
</nav>`,
          hint: 'Replace the three hardcoded hrefs with {{ url_for(\'shop.catalog\') }}, {{ url_for(\'works.board\') }}, and {{ url_for(\'analytics.dashboard\') }}.',
          labConfig: {
            jinjaContext: {
              url_map: {
                'shop.catalog': '/shop/catalog',
                'works.board': '/works/board',
                'analytics.dashboard': '/analytics'
              }
            }
          },
          checks: [
            { type: 'codeMatches', pattern: "url_for\\(\\s*['\"]shop\\.catalog['\"]\\s*\\)", label: "Links to shop.catalog via url_for()" },
            { type: 'codeMatches', pattern: "url_for\\(\\s*['\"]works\\.board['\"]\\s*\\)", label: "Links to works.board via url_for()" },
            { type: 'codeMatches', pattern: "url_for\\(\\s*['\"]analytics\\.dashboard['\"]\\s*\\)", label: "Links to analytics.dashboard via url_for()" },
            { type: 'jinjaContains', value: 'href="/shop/catalog"', label: 'Resolves /shop/catalog cleanly' },
            { type: 'jinjaContains', value: 'href="/works/board"', label: 'Resolves /works/board cleanly' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Creating a Blueprint and Forgetting app.register_blueprint()',
          wrongCode: `shop_blueprint = Blueprint("shop", __name__, url_prefix="/shop")
# Never registered in app.py!`,
          symptom: 'Every route under /shop/* returns 404 Not Found even though your function has zero syntax errors.',
          fixedCode: `app.register_blueprint(shop_blueprint)`,
          why: 'A Blueprint is just a blueprint on paper until register_blueprint() mounts it onto the Flask app.'
        },
        {
          title: 'Calling url_for("catalog") Without the Blueprint Prefix',
          wrongCode: `<a href="{{ url_for('catalog') }}">Shop</a>`,
          symptom: 'Flask throws werkzeug.routing.BuildError: Could not build url for endpoint \'catalog\'.',
          fixedCode: `<a href="{{ url_for('shop.catalog') }}">Shop</a>`,
          why: 'Once a view lives inside Blueprint("shop", ...), its endpoint name becomes "shop.catalog".'
        },
        {
          title: 'Circular Imports Between app.py and routes/shop.py',
          wrongCode: `# routes/shop.py tries: from app import app`,
          symptom: 'ImportError: cannot import name \'app\' from partially initialized module \'app\'.',
          fixedCode: `# routes/shop.py imports Blueprint from flask and get_connection from database.py`,
          why: 'Blueprints eliminate circular imports because route files never need to import app!'
        }
      ],
      practice: {
        title: 'Design an Admin Blueprint',
        prompt: 'Write a short admin_blueprint mounted at /admin with a GET /pending route that returns the count of pending topups.',
        hint: 'Use Blueprint("admin", __name__, url_prefix="/admin") and @admin_blueprint.get("/pending").',
        solutionLang: 'python',
        solutionCode: `admin_blueprint = Blueprint("admin", __name__, url_prefix="/admin")

@admin_blueprint.get("/pending")
def pending_topups():
    connection = get_connection()
    total = connection.execute("SELECT COUNT(*) FROM topups WHERE status = 'pending'").fetchone()[0]
    return f"Pending topups: {total}", 200`
      },
      recap: [
        'Use Flask Blueprints to organize routes by domain (auth, shop, works, admin, analytics) instead of one giant app.py.',
        'Always call app.register_blueprint(...) after defining or importing a Blueprint.',
        'Reference Blueprint routes in Jinja2 with url_for("blueprint_name.function_name").',
        'Blueprints eliminate circular imports because route files import Blueprint from Flask, not app from app.py.'
      ],
      quiz: [
        {
          question: 'If `works_blueprint = Blueprint("works", __name__, url_prefix="/works")` has `def board():`, what is its `url_for()` endpoint?',
          options: ['url_for("board")', 'url_for("works.board")', 'url_for("/works/board")'],
          correctIndex: 1,
          explanation: 'Blueprint endpoints always follow the pattern "<blueprint_name>.<view_function_name>".'
        },
        {
          question: 'Why does every route in a new Blueprint return 404 until one line is added to app.py?',
          options: [
            'You must call app.register_blueprint(my_blueprint)',
            'You must restart SQLite',
            'Blueprints only allow POST requests'
          ],
          correctIndex: 0,
          explanation: 'Routes attached to a Blueprint are inactive until registered on the Flask app.'
        },
        {
          question: 'How do Blueprints prevent circular import crashes?',
          options: [
            'Route modules attach decorators to a local Blueprint object instead of importing `app` from `app.py`',
            'Blueprints merge all Python files at runtime',
            'Blueprints disable Python imports'
          ],
          correctIndex: 0,
          explanation: 'app.py imports the Blueprints, and the Blueprints only import Flask and shared helpers like database.py.'
        }
      ]
    },

    // =========================================================================
    // LESSON 19 — p6-02
    // =========================================================================
    {
      id: 'p6-02',
      phase: 'phase-6',
      title: 'Validation, Debugging Tracebacks & Custom Error Pages',
      summary: 'Validate untrusted form input cleanly, decode the 5 most common Flask/SQLite/Jinja2/HTMX bugs in seconds, and serve friendly custom 403/404/500 error pages.',
      stackBadges: ['Flask', 'HTMX', 'Debugging'],
      problem: {
        heading: 'Raw 500 Crashes Scares Users and Leaks Internal Details',
        paragraphs: [
          'What happens if a user types "abc" into a quantity box and submits the form, or visits /items/99999? Without server-side validation and custom error handlers, Flask throws an ugly 500 Internal Server Error (or a raw traceback in debug mode).',
          'And when an HTMX button fails silently because hx-target="#typo-id" does not exist in the DOM, beginners can waste hours guessing unless they know exactly where to look.'
        ]
      },
      analogy: {
        title: 'A Polite Receptionist + Diagnostic Checklist',
        paragraphs: [
          'Server-side validation is a polite receptionist checking a form before handing it to the accountant: "Quantity must be a positive whole number." Custom @app.errorhandler(404) pages are friendly signposts instead of an unmarked dead-end hallway.',
          'Meanwhile, reading a traceback from the BOTTOM line up is a superpower: the very last line tells you WHAT broke (KeyError, OperationalError, UndefinedError), and the line above pointing to YOUR file tells you WHERE.'
        ]
      },
      diagramId: 'p6-02',
      syntax: {
        intro: 'Validate inputs with .get() + safe parsing, register @app.errorhandler(code) views, and verify HTMX target IDs match the DOM.',
        blocks: [
          {
            label: 'Safe Server-Side Form Validation',
            lang: 'python',
            code: `@app.post("/shop/buy")
def buy_item():
    raw_qty = request.form.get("quantity", "").strip()
    if not raw_qty.isdigit() or int(raw_qty) < 1:
        return "Quantity must be a positive whole number", 400
    quantity = int(raw_qty)
    return f"Validated quantity: {quantity}", 200`
          },
          {
            label: 'Custom Error Pages (@app.errorhandler)',
            lang: 'python',
            code: `@app.errorhandler(404)
def page_not_found(error):
    return "<h1>404 — Page Not Found</h1><a href='/'>Back to School Shop</a>", 404

@app.errorhandler(403)
def forbidden_page(error):
    return "<h1>403 — Access Denied</h1><p>You do not have permission for this page.</p>", 403`
          }
        ],
        quickTable: {
          title: '5 Classic Errors & Instant Fixes',
          headers: ['Error / Symptom', 'Root Cause', '10-Second Fix'],
          rows: [
            ['405 Method Not Allowed', 'Sent POST to a @app.get route (or GET to @app.post)', 'Match form/hx method to decorator'],
            ['KeyError: \'quantity\'', 'Used request.form["quantity"] when field was missing', 'Use request.form.get("quantity", "") + validate'],
            ['sqlite3.OperationalError: no such column', 'Typo in column name or missing ALTER TABLE migration', 'Check PRAGMA table_info(table)'],
            ['jinja2.exceptions.UndefinedError', 'Template used {{ user.name }} when variable wasn\'t passed', 'Check render_template(...) keyword arguments'],
            ['HTMX click does nothing', 'hx-target="#item-msg" does not match actual id="item-feedback"', 'Inspect DOM id & Network tab HX-Request response']
          ]
        },
        compare: {
          beforeTitle: 'Crash-Prone Code (500 on Bad Input)',
          beforeLang: 'python',
          beforeCode: `@app.post("/shop/buy")
def buy():
    qty = int(request.form["quantity"])  # KeyError or ValueError -> 500!
    return f"Bought {qty}"`,
          afterTitle: 'Upgraded — Validated 400 Response',
          afterLang: 'python',
          afterCode: `@app.post("/shop/buy")
def buy():
    raw_qty = request.form.get("quantity", "").strip()
    if not raw_qty.isdigit() or int(raw_qty) < 1:
        return "Quantity must be a positive whole number", 400
    return f"Bought {int(raw_qty)}", 200`
        }
      },
      example: {
        title: 'Validating Input + Returning Custom 404 & 403 Pages',
        files: [
          {
            name: 'app.py',
            lang: 'python',
            code: `from flask import Flask, request, abort

app = Flask(__name__)

@app.get("/items/<int:item_id>")
def item_detail(item_id):
    connection = get_connection()
    item = connection.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
    if item is None:
        abort(404)
    return f"Item: {item['name']} ({item['price']} coins)"

@app.errorhandler(404)
def not_found(error):
    return "<h1>404 Not Found</h1><p>That item does not exist.</p>", 404

@app.errorhandler(403)
def access_denied(error):
    return "<h1>403 Forbidden</h1><p>Admin role required.</p>", 403`
          }
        ],
        lineByLine: [
          { line: 'if item is None: abort(404)', text: 'Triggers Flask\'s 404 error handler cleanly instead of crashing on item["name"].' },
          { line: '@app.errorhandler(404)', text: 'Intercepts every 404 (missing URL or abort(404)) across the whole app.' },
          { line: 'return "<h1>404 Not Found</h1>...", 404', text: 'CRITICAL: always return the status code tuple (..., 404), otherwise browsers receive 200 OK!' },
          { line: '@app.errorhandler(403)', text: 'Renders a calm permission notice when a student hits an admin-only route.' }
        ],
        expectedOutput: `GET /items/999 -> 404 Not Found | "<h1>404 Not Found</h1><p>That item does not exist.</p>"
POST /shop/buy (quantity="abc") -> 400 Bad Request | "Quantity must be a positive whole number"`
      },
      steps: [
        {
          id: 'p6-02-s1',
          title: 'Step 1: Fix KeyError & ValueError with Server-Side Validation',
          goal: 'Fix POST /shop/buy so missing or non-positive quantities (like "" or "abc" or "0") never crash — return ("Invalid quantity", 400), and return 200 OK with the validated quantity when valid.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/shop.py',
          starterCode: `from flask import Flask, request

app = Flask(__name__)

@app.post("/shop/buy")
def buy_item():
    # Bug: crashes on missing field or non-numeric input!
    quantity = int(request.form["quantity"])
    return f"Order accepted: {quantity}", 200`,
          solutionCode: `from flask import Flask, request

app = Flask(__name__)

@app.post("/shop/buy")
def buy_item():
    raw_quantity = request.form.get("quantity", "").strip()
    if not raw_quantity.isdigit() or int(raw_quantity) < 1:
        return "Invalid quantity", 400
    quantity = int(raw_quantity)
    return f"Order accepted: {quantity}", 200`,
          hint: 'Read raw_quantity = request.form.get("quantity", "").strip() and return ("Invalid quantity", 400) if not raw_quantity.isdigit() or int(raw_quantity) < 1.',
          labConfig: {
            defaultRequest: {
              method: 'POST',
              path: '/shop/buy',
              form: { quantity: 'abc' }
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'request\\.form\\.get', label: 'Uses safe request.form.get()' },
            { type: 'flaskStatus', expected: 400, label: 'Rejects "abc" cleanly with 400 Bad Request' },
            { type: 'flaskBodyContains', value: 'Invalid quantity', label: 'Explains why input was rejected' },
            {
              type: 'flaskStatus',
              request: { method: 'POST', path: '/shop/buy', form: { quantity: '3' } },
              expected: 200,
              label: 'Accepts valid quantity "3" with 200 OK'
            }
          ]
        },
        {
          id: 'p6-02-s2',
          title: 'Step 2: Add Custom 404 & 403 Error Handlers',
          goal: 'Register @app.errorhandler(404) returning ("Custom 404: Page not found", 404) and @app.errorhandler(403) returning ("Custom 403: Access denied", 403).',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'app.py',
          starterCode: `from flask import Flask, abort

app = Flask(__name__)

@app.get("/secret-admin")
def secret_admin():
    abort(403)

# Register @app.errorhandler(404) and @app.errorhandler(403) below`,
          solutionCode: `from flask import Flask, abort

app = Flask(__name__)

@app.get("/secret-admin")
def secret_admin():
    abort(403)

@app.errorhandler(404)
def handle_not_found(error):
    return "Custom 404: Page not found", 404

@app.errorhandler(403)
def handle_forbidden(error):
    return "Custom 403: Access denied", 403`,
          hint: 'Decorate two functions with @app.errorhandler(404) and @app.errorhandler(403), returning (message, status_code).',
          labConfig: {
            defaultRequest: {
              method: 'GET',
              path: '/does-not-exist'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: '@app\\.errorhandler\\(\\s*404\\s*\\)', label: 'Registers @app.errorhandler(404)' },
            { type: 'codeMatches', pattern: '@app\\.errorhandler\\(\\s*403\\s*\\)', label: 'Registers @app.errorhandler(403)' },
            { type: 'flaskStatus', expected: 404, label: 'Unknown URL returns 404 status' },
            { type: 'flaskBodyContains', value: 'Custom 404', label: 'Renders custom 404 message' },
            {
              type: 'flaskStatus',
              request: { method: 'GET', path: '/secret-admin' },
              expected: 403,
              label: 'abort(403) triggers custom 403 handler'
            }
          ]
        },
        {
          id: 'p6-02-s3',
          title: 'Step 3: Debug a Silent HTMX Target Mismatch',
          goal: 'Fix the silent HTMX bug below: the button targets #wrong-feedback-box while the real DOM container is id="item-feedback". Point hx-target to "#item-feedback" with hx-swap="innerHTML".',
          labMode: 'htmx',
          editorLang: 'html',
          fileLabel: 'templates/shop_item.html',
          starterCode: `<button
  hx-post="/shop/ping"
  hx-target="#wrong-feedback-box"
  hx-swap="innerHTML">
  Check Stock Status
</button>
<div id="item-feedback">Waiting for check...</div>`,
          solutionCode: `<button
  hx-post="/shop/ping"
  hx-target="#item-feedback"
  hx-swap="innerHTML">
  Check Stock Status
</button>
<div id="item-feedback">Waiting for check...</div>`,
          hint: 'Change hx-target="#wrong-feedback-box" to hx-target="#item-feedback" so it matches the actual <div> id.',
          labConfig: {
            htmxScenario: 'htmx-debug-target'
          },
          checks: [
            { type: 'codeMatches', pattern: 'hx-target="#item-feedback"', label: 'Targets the real #item-feedback container' },
            { type: 'codeMatches', pattern: 'hx-post="/shop/ping"', label: 'Keeps hx-post="/shop/ping"' },
            { type: 'htmxSimPass', label: 'HTMX fragment lands in #item-feedback with 0 reloads' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Forgetting the Status Code in @app.errorhandler(404)',
          wrongCode: `@app.errorhandler(404)
def not_found(error):
    return render_template("404.html")  # Sends HTTP 200 OK!`,
          symptom: 'Your 404 page renders, but browsers, search engines, and HTMX think the request succeeded with 200 OK!',
          fixedCode: `@app.errorhandler(404)
def not_found(error):
    return render_template("404.html"), 404`,
          why: 'Always pass the status code as the second return value in error handlers.'
        },
        {
          title: 'Relying Only on HTML required / min="1" Validation',
          wrongCode: `<!-- Only validated in HTML; Flask blindly trusts request.form -->
<input type="number" name="quantity" min="1" required>`,
          symptom: 'Anyone using DevTools or curl can send quantity = -50 and steal coins!',
          fixedCode: `if not raw_qty.isdigit() or int(raw_qty) < 1:
    return "Invalid quantity", 400`,
          why: 'HTML attributes are a UX convenience; real security validation MUST run on the Flask server.'
        },
        {
          title: 'Reading a Python Traceback from the Top Down',
          wrongCode: `# Starting at line 1 inside flask/app.py internals`,
          symptom: 'You feel overwhelmed by framework internals and miss the 1-line bug in your own code.',
          fixedCode: `# Always read the LAST line first (error type + message), then the bottom-most frame in YOUR file!`,
          why: 'The bottom line names the exact exception; your file frame right above it gives the exact line number.'
        }
      ],
      practice: {
        title: 'Validate a Work Title & Positive Reward',
        prompt: 'Write a 6-line validation helper that returns an error string if title is shorter than 3 characters or reward is not an integer between 5 and 500, else returns None.',
        hint: 'Strip title, check len(title) < 3, check raw_reward.isdigit() and 5 <= int(raw_reward) <= 500.',
        solutionLang: 'python',
        solutionCode: `def validate_work_form(title, raw_reward):
    if len(title.strip()) < 3:
        return "Title must be at least 3 characters."
    if not raw_reward.isdigit() or not (5 <= int(raw_reward) <= 500):
        return "Reward must be between 5 and 500 coins."
    return None`
      },
      recap: [
        'Never trust browser-side validation alone—validate every input on the Flask server and return 400 Bad Request on invalid data.',
        'Read Python tracebacks from the bottom line up to find the error type and your exact line number in seconds.',
        'Register @app.errorhandler(404) and @app.errorhandler(403) and always include the numeric status code in the return tuple.',
        'When an HTMX click appears to do nothing, check that hx-target matches a real DOM id and inspect the Network response.'
      ],
      quiz: [
        {
          question: 'What HTTP status code does Flask send if your `@app.errorhandler(404)` returns `render_template("404.html")` without `, 404`?',
          options: ['404 Not Found', '200 OK', '500 Internal Server Error'],
          correctIndex: 1,
          explanation: 'Flask defaults every returned response to 200 OK unless you explicitly include `, 404`.'
        },
        {
          question: 'Why does `request.form["quantity"]` crash with KeyError if the field is missing?',
          options: [
            'Dictionary bracket indexing raises KeyError on missing keys; use request.form.get("quantity", "") instead',
            'Flask only supports JSON forms',
            'HTML forms cannot send numbers'
          ],
          correctIndex: 0,
          explanation: '.get(key, default) returns a safe fallback string instead of crashing the route.'
        },
        {
          question: 'An HTMX button returns 200 OK in the Network tab, yet nothing changes on screen. What is the #1 culprit?',
          options: [
            'SQLite is offline',
            'The hx-target selector does not match any element id currently in the DOM',
            'Flask Blueprints do not support HTMX'
          ],
          correctIndex: 1,
          explanation: 'If hx-target points to a typoed or missing ID, HTMX has nowhere to place the returned HTML fragment.'
        }
      ]
    },

    // =========================================================================
    // LESSON 20 — p6-03
    // =========================================================================
    {
      id: 'p6-03',
      phase: 'phase-6',
      title: 'Production Security, Going Live & JSON APIs vs HTMX',
      summary: 'Lock down XSS and CSRF (including HTMX hx-headers), configure environment SECRET_KEY + Gunicorn/Waitress, and know exactly when to ship a Flask JSON API (jsonify) vs HTMX fragments.',
      stackBadges: ['Security', 'Flask', 'API', 'Deployment'],
      problem: {
        heading: 'Localhost Dev Defaults Are Dangerous on the Public Internet',
        paragraphs: [
          'Running app.run(debug=True) with a hardcoded SECRET_KEY = "1234", using |safe on user text, or accepting state-changing POST requests without CSRF tokens is fine for a 10-minute prototype — and catastrophic in production.',
          'You will also face a real architectural choice on future projects: "Should this route return an HTMX HTML fragment or a JSON API response with jsonify()?" Knowing both makes you a versatile full-stack engineer.'
        ]
      },
      analogy: {
        title: 'Opening Day Inspection + Two Serving Windows',
        paragraphs: [
          'Going live is like passing a restaurant health & fire inspection before opening day: lock the secret key in environment variables, turn off the dev debugger (which gives attackers a Python shell!), keep Jinja2 auto-escaping ON (never |safe on user text), and stamp CSRF tokens onto every mutating form and HTMX request.',
          'And think of HTMX vs JSON API as two serving windows from the exact same kitchen (your SQLite + OOP service layer): the HTML/HTMX window serves ready-to-eat web pages to browsers, while the /api/v1/* JSON window serves structured data to mobile apps or external scripts.'
        ]
      },
      diagramId: 'p6-03',
      syntax: {
        intro: 'Load secrets from os.environ, keep Jinja2 auto-escaping active, attach CSRF headers to HTMX, run behind Gunicorn/Waitress, and use jsonify() for JSON endpoints.',
        blocks: [
          {
            label: 'Production Config + CSRF + JSON API Route',
            lang: 'python',
            code: `import os
from flask import Flask, jsonify, request, session

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

@app.get("/api/v1/items")
def api_items():
    connection = get_connection()
    rows = connection.execute("SELECT id, shop, name, price, stock FROM items").fetchall()
    return jsonify({
        "count": len(rows),
        "items": [dict(row) for row in rows]
    }), 200

# Run in production (NEVER app.run(debug=True)!)
# Linux/macOS: gunicorn -w 4 -b 0.0.0.0:8000 app:app
# Windows:     waitress-serve --port=8000 app:app`
          },
          {
            label: 'Passing CSRF Token on HTMX Requests',
            lang: 'html',
            code: `<!-- Put once on <body> so EVERY hx-post / hx-delete sends X-CSRF-Token automatically -->
<body hx-headers='{"X-CSRF-Token": "{{ csrf_token }}"}'>
  <button hx-post="/shop/buy/1" hx-target="#item-row-1" hx-swap="outerHTML">
    Buy Safely
  </button>
</body>`
          }
        ],
        quickTable: {
          title: 'Production Checklist & HTMX vs JSON API Decision Guide',
          headers: ['Topic', 'Production Rule', 'Why'],
          rows: [
            ['SECRET_KEY', 'os.environ["SECRET_KEY"] (random 32+ bytes)', 'Prevents forged session cookies'],
            ['XSS Protection', 'Use {{ bio }} — NEVER {{ bio | safe }} on user input', 'Jinja2 auto-escapes <script> tags safely'],
            ['CSRF + HTMX', 'Send X-CSRF-Token via hx-headers and verify on server', 'Stops malicious external sites from triggering POSTs'],
            ['Production Server', 'gunicorn (Linux) or waitress (Windows), debug=False', 'Dev server is single-threaded and exposes debugger'],
            ['HTMX Fragments', 'Use for server-rendered web apps & dashboards', 'Tiny HTML swaps, zero client-side state duplication'],
            ['jsonify() API', 'Use for mobile apps (iOS/Android), CLIs, or external partners', 'Clean machine-readable JSON contract (/api/v1/...)']
          ]
        },
        compare: {
          beforeTitle: 'Unsafe Dev Prototype',
          beforeLang: 'python',
          beforeCode: `app.secret_key = "1234"
# Template: {{ student.bio | safe }}  <-- XSS attack!
if __name__ == "__main__":
    app.run(debug=True)  # Exposes interactive debugger!`,
          afterTitle: 'Upgraded — Production-Ready Flask',
          afterLang: 'python',
          afterCode: `app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY")
app.config["SESSION_COOKIE_HTTPONLY"] = True
# Template: {{ student.bio }}  <-- Auto-escaped!
# Launch with: gunicorn -w 4 app:app`
        }
      },
      example: {
        title: 'Verified CSRF Guard + Clean JSON API Endpoint',
        files: [
          {
            name: 'routes/api.py',
            lang: 'python',
            code: `from flask import Blueprint, jsonify, request, session
from database import get_connection

api_blueprint = Blueprint("api", __name__, url_prefix="/api/v1")

@api_blueprint.get("/items")
def get_items_json():
    connection = get_connection()
    rows = connection.execute(
        "SELECT id, shop, name, price, stock FROM items ORDER BY id"
    ).fetchall()
    return jsonify({
        "count": len(rows),
        "items": [dict(row) for row in rows]
    }), 200

@app.post("/shop/secure-action")
def secure_action():
    sent_token = request.headers.get("X-CSRF-Token", "")
    if not sent_token or sent_token != session.get("csrf_token"):
        return "Invalid CSRF token", 403
    return "Action verified safely", 200`
          }
        ],
        lineByLine: [
          { line: '[dict(row) for row in rows]', text: 'Converts sqlite3.Row rows into plain JSON-serializable Python dictionaries.' },
          { line: 'return jsonify({"count": len(rows), "items": ...}), 200', text: 'Sets Content-Type: application/json automatically.' },
          { line: 'request.headers.get("X-CSRF-Token", "")', text: 'Reads the token automatically attached by HTMX\'s hx-headers.' },
          { line: 'sent_token != session.get("csrf_token")', text: 'Blocks forged cross-site POST requests with 403 Forbidden.' }
        ],
        expectedOutput: `GET /api/v1/items -> 200 OK | Content-Type: application/json
{"count": 6, "items": [{"id": 1, "shop": "Canteen", "name": "Burger", "price": 30, "stock": 12}, ...]}
POST /shop/secure-action (with X-CSRF-Token) -> 200 OK | "Action verified safely"`
      },
      steps: [
        {
          id: 'p6-03-s1',
          title: 'Step 1: Eliminate an XSS Vulnerability by Removing |safe',
          goal: 'Fix the student profile template by removing | safe from {{ student_bio | safe }} so a malicious <script> tag is safely HTML-escaped instead of executing in the browser.',
          labMode: 'flask-http',
          editorLang: 'jinja',
          fileLabel: 'templates/profile.html',
          starterCode: `<div class="profile-card">
  <h2>{{ username }}</h2>
  <p class="bio">{{ student_bio | safe }}</p>
</div>`,
          solutionCode: `<div class="profile-card">
  <h2>{{ username }}</h2>
  <p class="bio">{{ student_bio }}</p>
</div>`,
          hint: 'Remove `| safe` so Jinja2 auto-escapes {{ student_bio }} into harmless text.',
          labConfig: {
            jinjaContext: {
              username: 'rafi',
              student_bio: '<script>alert("hacked")</script>Math tutor'
            }
          },
          checks: [
            { type: 'codeExcludes', pattern: '\\|\\s*safe', label: 'Removes dangerous |safe filter on user input' },
            { type: 'jinjaContains', value: '&lt;script&gt;', label: 'Escapes <script> safely as &lt;script&gt;' },
            { type: 'jinjaExcludes', value: '<script>alert', label: 'No raw executable <script> tag in rendered HTML' }
          ]
        },
        {
          id: 'p6-03-s2',
          title: 'Step 2: Build a Clean JSON API Endpoint with jsonify()',
          goal: 'Complete GET /api/v1/items so it queries id, shop, name, price, stock from items and returns jsonify({"count": len(items), "items": items}) with status 200.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/api.py',
          starterCode: `from flask import Flask, jsonify
import sqlite3

app = Flask(__name__)

@app.get("/api/v1/items")
def api_items():
    connection = get_connection()
    # Query items and return jsonify({"count": ..., "items": ...})
    return "Not JSON yet", 500`,
          solutionCode: `from flask import Flask, jsonify
import sqlite3

app = Flask(__name__)

@app.get("/api/v1/items")
def api_items():
    connection = get_connection()
    rows = connection.execute(
        "SELECT id, shop, name, price, stock FROM items ORDER BY id"
    ).fetchall()
    items = [dict(row) for row in rows]
    return jsonify({"count": len(items), "items": items}), 200`,
          hint: 'Fetch rows from items, convert with [dict(row) for row in rows], and return jsonify({"count": len(items), "items": items}), 200.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'GET',
              path: '/api/v1/items'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'jsonify\\s*\\(', label: 'Uses Flask jsonify()' },
            { type: 'flaskStatus', expected: 200, label: 'Returns 200 OK' },
            { type: 'flaskJsonKey', key: 'count', expected: 6, label: 'JSON includes count: 6' },
            { type: 'flaskBodyContains', value: '"Burger"', label: 'JSON items array includes Burger' }
          ]
        },
        {
          id: 'p6-03-s3',
          title: 'Step 3: Send CSRF Header Automatically with HTMX hx-headers',
          goal: 'Add hx-headers=\'{"X-CSRF-Token": "tok_school_99"}\' to the HTMX action button alongside hx-post="/shop/secure-buy" and hx-target="#csrf-result" so the live simulator passes server CSRF verification with 0 page reloads.',
          labMode: 'htmx',
          editorLang: 'html',
          fileLabel: 'templates/secure_shop.html',
          starterCode: `<button
  hx-post="/shop/secure-buy"
  hx-target="#csrf-result">
  Confirm Secure Purchase
</button>
<div id="csrf-result">Ready</div>`,
          solutionCode: `<button
  hx-post="/shop/secure-buy"
  hx-target="#csrf-result"
  hx-headers='{"X-CSRF-Token": "tok_school_99"}'>
  Confirm Secure Purchase
</button>
<div id="csrf-result">Ready</div>`,
          hint: 'Add hx-headers=\'{"X-CSRF-Token": "tok_school_99"}\' on the <button>.',
          labConfig: {
            htmxScenario: 'htmx-csrf-action'
          },
          checks: [
            { type: 'codeMatches', pattern: 'hx-headers', label: 'Attaches hx-headers to HTMX request' },
            { type: 'codeMatches', pattern: 'X-CSRF-Token', label: 'Includes X-CSRF-Token header' },
            { type: 'codeMatches', pattern: 'hx-post="/shop/secure-buy"', label: 'Posts to /shop/secure-buy' },
            { type: 'htmxSimPass', label: 'Server verifies CSRF header and updates DOM with 0 reloads' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Deploying with app.run(debug=True)',
          wrongCode: `if __name__ == "__main__":
    app.run(host="0.0.0.0", debug=True)`,
          symptom: 'Anyone triggering an error can access Werkzeug\'s debugger, and the single-threaded dev server stalls under real traffic.',
          fixedCode: `# Run with a WSGI server:
# gunicorn -w 4 -b 0.0.0.0:8000 app:app`,
          why: 'Always keep debug=False in production and use Gunicorn (Linux/macOS) or Waitress (Windows).'
        },
        {
          title: 'Using |safe on User-Submitted Text',
          wrongCode: `<p>{{ work.title | safe }}</p>`,
          symptom: 'A student can post a title containing <script>...</script> that runs inside every admin\'s browser (Stored XSS).',
          fixedCode: `<p>{{ work.title }}</p>`,
          why: 'Jinja2 auto-escapes HTML by default. Never disable it on untrusted user strings.'
        },
        {
          title: 'Hardcoding SECRET_KEY Inside Git',
          wrongCode: `app.secret_key = "super-secret-school-key"`,
          symptom: 'Anyone who reads your repository can forge an admin session cookie in 10 seconds.',
          fixedCode: `app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]`,
          why: 'Keep secrets in environment variables (.env excluded from Git), never in source code.'
        }
      ],
      practice: {
        title: 'Your Upgraded School Shop Architecture Map',
        prompt: 'You have finished all 6 Phases! Write a quick Python snippet creating a JSON health/stats endpoint `/api/v1/summary` returning total_users, total_sales_revenue, and open_works via `jsonify()`.',
        hint: 'Run three COUNT/COALESCE(SUM(...), 0) queries and pass them into jsonify({...}).',
        solutionLang: 'python',
        solutionCode: `@app.get("/api/v1/summary")
def api_summary():
    connection = get_connection()
    total_users = connection.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    total_revenue = connection.execute("SELECT COALESCE(SUM(total_price), 0) FROM sales").fetchone()[0]
    open_works = connection.execute("SELECT COUNT(*) FROM works WHERE status = 'open'").fetchone()[0]
    return jsonify({
        "total_users": total_users,
        "total_revenue": total_revenue,
        "open_works": open_works
    }), 200`
      },
      recap: [
        'Load SECRET_KEY from os.environ, set SESSION_COOKIE_HTTPONLY = True, and run with Gunicorn or Waitress (debug=False).',
        'Never use |safe on user-provided text—rely on Jinja2\'s automatic HTML escaping to stop XSS.',
        'Protect every mutating route with CSRF tokens—in HTMX, attach hx-headers=\'{"X-CSRF-Token": "..."}\' once on <body>.',
        'Use HTMX fragments for fast server-rendered web UIs and jsonify() JSON APIs (/api/v1/...) when serving mobile apps or external clients.'
      ],
      quiz: [
        {
          question: 'Why is `{{ student_bio | safe }}` dangerous when `student_bio` comes from a form?',
          options: [
            'It turns off Jinja2 auto-escaping, allowing <script> tags to execute (XSS attack)',
            'It deletes the student from SQLite',
            'It slows down Gunicorn'
          ],
          correctIndex: 0,
          explanation: 'Auto-escaping converts <script> into harmless text. |safe bypasses that protection.'
        },
        {
          question: 'How do you automatically include a CSRF token header on every HTMX request on a page?',
          options: [
            'Add hx-headers=\'{"X-CSRF-Token": "{{ csrf_token }}"}\' to the <body> tag',
            'Put the CSRF token in the database password',
            'Disable cookies'
          ],
          correctIndex: 0,
          explanation: 'HTMX inherits hx-headers from parent elements like <body> and sends them on every request.'
        },
        {
          question: 'When is a `jsonify()` JSON API better than an HTMX HTML fragment?',
          options: [
            'When building a mobile app (iOS/Android) or public integration that consumes structured data rather than HTML',
            'Whenever you want to render a Flask Jinja2 table on a webpage',
            'Whenever you use SQLite'
          ],
          correctIndex: 0,
          explanation: 'HTMX shines for web pages rendered by Flask; JSON APIs shine for mobile apps and third-party consumers.'
        }
      ]
    }
  ]
};
