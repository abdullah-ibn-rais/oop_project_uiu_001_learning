(function () {
  'use strict';

  window.STUDY_PHASE_2 = {
    id: 'phase-2',
    number: 2,
    shortTitle: 'Phase 2',
    title: 'Phase 2: Forms, Safe SQLite & First HTMX Swap',
    tagline: 'Dynamic URLs, PRG redirects & flash(), safe ? SQLite, and HTMX fragment swaps',
    lessons: [
      {
        id: 'p2-01',
        phase: 'phase-2',
        title: 'Dynamic URLs, Forms, Redirects & flash() (PRG Pattern)',
        summary: 'Read query parameters and form fields safely, use dynamic item URLs, and stop double-purchases on refresh with Post-Redirect-Get.',
        stackBadges: ['Flask', 'Jinja2', 'HTTP'],
        problem: {
          heading: 'The Double-Buy Bug When Users Hit Refresh',
          paragraphs: [
            'In the School Shop v0, `app.py` receives a `POST` request to buy a Burger, deducts 30 coins, and immediately calls `return render_template("index.html", msg="Bought Burger!")`.',
            'If the student presses **F5 / Refresh** on that page, the browser re-submits the exact same `POST` request — buying a second Burger and charging another 30 coins! Meanwhile, using raw `int(request.form["amount"])` crashes with `KeyError` or `ValueError` whenever a form field is missing or blank.'
          ]
        },
        analogy: {
          title: 'Cashier Receipt + Step Back to the Shelf (Post-Redirect-Get)',
          paragraphs: [
            'Imagine paying at the canteen counter and then standing right in front of the scanner. If someone taps "repeat", you get charged twice. Instead, the cashier hands you a short receipt (`flash("Bought Burger!")`) and points you back to the menu board (`redirect(url_for("shop"))`).',
            'Now the browser URL is a clean `GET /shop`. Pressing Refresh simply re-reads the catalog without charging a single coin again!'
          ]
        },
        diagramId: 'p2-01',
        syntax: {
          intro: 'Read optional URL filters via `request.args.get()`, read submitted form data via `request.form.get()`, capture IDs right in the route path (`/items/<int:item_id>/buy`), and always end normal `POST` routes with `flash()` + `redirect(url_for(...))`.',
          blocks: [
            {
              lang: 'python',
              label: 'Dynamic URL + safe form parsing + PRG redirect',
              code: [
                'from flask import Flask, request, redirect, url_for, flash, render_template',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    selected_category = request.args.get("category", "").strip()',
                '    return render_template("shop.html", selected_category=selected_category)',
                '',
                '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
                'def buy_item(item_id):',
                '    raw_quantity = request.form.get("quantity", "1").strip()',
                '    if not raw_quantity.isdigit() or int(raw_quantity) < 1:',
                '        flash("Quantity must be a positive whole number.", "error")',
                '        return redirect(url_for("shop"))',
                '    quantity = int(raw_quantity)',
                '    flash(f"Purchased {quantity}x item #{item_id}!", "success")',
                '    return redirect(url_for("shop"))'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Where Request Data Lives in Flask',
            headers: ['Source', 'Flask API', 'Example'],
            rows: [
              ['URL Path Variable', '@app.route("/items/<int:item_id>/buy")', 'item_id = 3 (already an int!)'],
              ['Query String (?key=val)', 'request.args.get("category", "")', '/shop?category=Canteen'],
              ['HTML Form POST Body', 'request.form.get("amount", "")', '<input name="amount">'],
              ['One-Time User Banner', 'flash("Saved!", "success")', 'Read once via get_flashed_messages()'],
              ['Post-Redirect-Get', 'return redirect(url_for("shop"))', 'Sends 302 -> browser makes clean GET']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — Direct Render After POST = Double-Buy!)',
            beforeLang: 'python',
            beforeCode: [
              'elif action == "buy":',
              '    item_id = int(request.form["item_id"])',
              '    message = student.buy(item_id)',
              '    return render_template("index.html", message=message)'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Dynamic URL + Safe Validation + PRG)',
            afterLang: 'python',
            afterCode: [
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    ok, message = student.buy(item_id)',
              '    flash(message, "success" if ok else "error")',
              '    return redirect(url_for("shop"))'
            ].join('\n')
          }
        },
        example: {
          title: 'Category Filtering + Dynamic Buy Route With PRG Flash Messages',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask, request, redirect, url_for, flash, render_template',
                '',
                'app = Flask(__name__)',
                'app.secret_key = "dev-secret-change-in-prod"',
                '',
                '@app.route("/shop")',
                'def shop():',
                '    category = request.args.get("category", "All")',
                '    return render_template("shop.html", category=category)',
                '',
                '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
                'def buy_item(item_id):',
                '    flash(f"Bought item #{item_id}!", "success")',
                '    return redirect(url_for("shop"))'
              ].join('\n')
            },
            {
              filename: 'templates/base.html',
              lang: 'jinja',
              code: [
                '{% with messages = get_flashed_messages(with_categories=true) %}',
                '  {% for category, message in messages %}',
                '    <div class="flash flash-{{ category }}">{{ message }}</div>',
                '  {% endfor %}',
                '{% endwith %}'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'app.secret_key = ...', text: '`flash()` stores one-time messages inside the signed session cookie, so `secret_key` is required.' },
            { code: 'request.args.get("category", "All")', text: 'Safely reads `?category=Canteen` from the URL and defaults to `"All"` if omitted.' },
            { code: '<int:item_id>', text: 'Flask validates that the URL segment is an integer (returns 404 for `/items/abc/buy`) and passes `item_id` as a Python `int`.' },
            { code: 'return redirect(url_for("shop"))', text: 'Responds with `302 Found` pointing to `/shop`, preventing duplicate POST submissions on browser Refresh.' }
          ],
          expectedOutput: {
            caption: 'HTTP Request-Response Trace for PRG',
            output: '1. POST /items/1/buy -> 302 Found (Location: /shop, flashes "Bought item #1!")\n2. GET  /shop        -> 200 OK (Displays green flash banner once; F5 safely reloads GET /shop)'
          }
        },
        steps: [
          {
            id: 'p2-01-s1',
            title: 'Read optional ?category= filter via request.args.get()',
            goal: 'Filter `/shop` by the `category` query parameter (defaulting to `"All"`) and display the active filter.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    # Read "category" from request.args with default "All"',
              '    selected_category = "All"',
              '    return f"<h1>Shop Filter: {selected_category}</h1>"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    selected_category = request.args.get("category", "All")',
              '    return f"<h1>Shop Filter: {selected_category}</h1>"'
            ].join('\n'),
            hint: 'Replace `"All"` with `request.args.get("category", "All")`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/shop?category=Canteen',
              quickRequests: [
                { method: 'GET', path: '/shop' },
                { method: 'GET', path: '/shop?category=Canteen' },
                { method: 'GET', path: '/shop?category=Stationary' }
              ]
            },
            checks: [
              { label: 'GET /shop defaults to All', type: 'flaskBodyContains', method: 'GET', path: '/shop', text: 'Shop Filter: All' },
              { label: 'GET /shop?category=Canteen displays Canteen', type: 'flaskBodyContains', method: 'GET', path: '/shop?category=Canteen', text: 'Shop Filter: Canteen' }
            ]
          },
          {
            id: 'p2-01-s2',
            title: 'Build a dynamic POST route /items/<int:item_id>/buy with PRG',
            goal: 'Convert `buy_item` to accept `<int:item_id>`, call `flash(...)`, and return `redirect(url_for("shop"))`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop</h1>"',
              '',
              '# Fix this route to use /items/<int:item_id>/buy, flash a confirmation, and redirect to shop',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    return f"Bought item #{item_id}"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/shop")',
              'def shop():',
              '    return "<h1>School Shop</h1>"',
              '',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    flash(f"Bought item #{item_id}!", "success")',
              '    return redirect(url_for("shop"))'
            ].join('\n'),
            hint: 'Call `flash(f"Bought item #{item_id}!", "success")` and `return redirect(url_for("shop"))`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/items/2/buy',
              quickRequests: [
                { method: 'POST', path: '/items/2/buy' },
                { method: 'GET', path: '/shop' }
              ]
            },
            checks: [
              { label: 'POST /items/2/buy redirects with HTTP 302 to /shop', type: 'flaskRedirect', method: 'POST', path: '/items/2/buy', location: '/shop' },
              { label: 'Flashes a confirmation message for item #2', type: 'flaskFlashContains', method: 'POST', path: '/items/2/buy', text: '2' }
            ]
          },
          {
            id: 'p2-01-s3',
            title: 'Safely validate request.form.get("amount") without crashing',
            goal: 'Validate `amount` from `request.form.get("amount", "")` so non-numeric or `<= 0` inputs flash an error and redirect instead of raising `ValueError`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/wallet")',
              'def wallet():',
              '    return "<h1>Student Wallet</h1>"',
              '',
              '@app.route("/topups", methods=["POST"])',
              'def request_topup():',
              '    raw_amount = request.form.get("amount", "").strip()',
              '    # Validate raw_amount is digits and > 0; flash error & redirect if invalid',
              '    amount = int(raw_amount)',
              '    flash(f"Requested {amount} coins.", "success")',
              '    return redirect(url_for("wallet"))'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request, redirect, url_for, flash',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/wallet")',
              'def wallet():',
              '    return "<h1>Student Wallet</h1>"',
              '',
              '@app.route("/topups", methods=["POST"])',
              'def request_topup():',
              '    raw_amount = request.form.get("amount", "").strip()',
              '    if not raw_amount.isdigit() or int(raw_amount) <= 0:',
              '        flash("Enter a positive whole coin amount.", "error")',
              '        return redirect(url_for("wallet"))',
              '    amount = int(raw_amount)',
              '    flash(f"Requested {amount} coins.", "success")',
              '    return redirect(url_for("wallet"))'
            ].join('\n'),
            hint: 'Check `if not raw_amount.isdigit() or int(raw_amount) <= 0:` before converting with `int(raw_amount)`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/topups',
              defaultForm: { amount: 'abc' },
              quickRequests: [
                { method: 'POST', path: '/topups', form: { amount: 'abc' } },
                { method: 'POST', path: '/topups', form: { amount: '50' } }
              ]
            },
            checks: [
              { label: 'Bad input ("abc") redirects cleanly (302) without crashing', type: 'flaskRedirect', method: 'POST', path: '/topups', form: { amount: 'abc' }, location: '/wallet' },
              { label: 'Bad input flashes an error message', type: 'flaskFlashContains', method: 'POST', path: '/topups', form: { amount: 'abc' }, text: 'positive' },
              { label: 'Valid input ("50") flashes Requested 50 coins', type: 'flaskFlashContains', method: 'POST', path: '/topups', form: { amount: '50' }, text: '50' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Accessing request.form["amount"] directly without .get()',
            wrongLang: 'python',
            wrongCode: 'amount = int(request.form["amount"])',
            symptom: '400 Bad Request (KeyError) if the field is missing, or 500 ValueError if the user submits an empty string or letters.',
            fixedLang: 'python',
            fixedCode: 'raw_amount = request.form.get("amount", "").strip()\nif not raw_amount.isdigit() or int(raw_amount) <= 0:\n    flash("Invalid amount.", "error")\n    return redirect(url_for("wallet"))',
            why: 'Always treat incoming form data as untrusted text and validate it before casting to `int`.'
          },
          {
            title: 'Calling flash() without setting app.secret_key',
            wrongLang: 'python',
            wrongCode: 'app = Flask(__name__)\n@app.route("/buy", methods=["POST"])\ndef buy():\n    flash("Bought!")',
            symptom: 'RuntimeError: The session is unavailable because no secret key was set.',
            fixedLang: 'python',
            fixedCode: 'app = Flask(__name__)\napp.secret_key = os.environ.get("SECRET_KEY", "dev-only-key")',
            why: 'Flash messages travel inside Flask\'s cryptographically signed session cookie.'
          },
          {
            title: 'Calling redirect("shop") instead of redirect(url_for("shop"))',
            wrongLang: 'python',
            wrongCode: 'return redirect("shop")',
            symptom: 'From `/items/1/buy`, browser redirects to `/items/1/shop` (404 Not Found!).',
            fixedLang: 'python',
            fixedCode: 'return redirect(url_for("shop"))',
            why: 'Without a leading slash or `url_for()`, relative redirect targets resolve against the current deep URL.'
          }
        ],
        practice: {
          title: 'Upgrade Vendor Stock Restock Route to Dynamic URL + PRG',
          prompt: 'Write `POST /vendor/items/<int:item_id>/restock` that reads `amount` from `request.form.get("amount", "")`, rejects anything `< 1`, flashes `"Added {amount} units to item #{item_id}"`, and redirects to `url_for("vendor_dashboard")`.',
          hint: 'Combine `<int:item_id>`, `.isdigit()`, `flash()`, and `redirect(url_for("vendor_dashboard"))`.',
          solutionLang: 'python',
          solutionCode: [
            '@app.route("/vendor/items/<int:item_id>/restock", methods=["POST"])',
            'def restock_item(item_id):',
            '    raw_amount = request.form.get("amount", "").strip()',
            '    if not raw_amount.isdigit() or int(raw_amount) < 1:',
            '        flash("Restock amount must be at least 1.", "error")',
            '        return redirect(url_for("vendor_dashboard"))',
            '    amount = int(raw_amount)',
            '    flash(f"Added {amount} units to item #{item_id}.", "success")',
            '    return redirect(url_for("vendor_dashboard"))'
          ].join('\n')
        },
        recap: [
          'Use `request.args.get()` for URL query filters (`?category=Canteen`) and `request.form.get()` for POST forms.',
          'Put resource IDs directly in the URL (`/items/<int:item_id>/buy`) instead of hidden `<input>` tags.',
          'Always follow Post-Redirect-Get (`flash()` + `redirect(url_for(...))`) on full-page POST routes so Refresh never duplicates actions.',
          'Validate every incoming string before converting with `int()` so malformed input never causes a 500 crash.'
        ],
        quiz: [
          {
            question: 'Why does the Post-Redirect-Get (PRG) pattern prevent buying an item twice when the user presses Refresh?',
            options: [
              'It disables the browser Refresh button',
              'The 302 redirect turns the final browser state into a safe GET request, so Refresh only re-reads the page',
              'SQLite ignores duplicate POST queries'
            ],
            correctIndex: 1,
            explanation: 'After a 302 redirect to `/shop`, the browser\'s last request is `GET /shop` instead of `POST /items/1/buy`.'
          },
          {
            question: 'What happens when a user visits `/items/burger/buy` on `@app.route("/items/<int:item_id>/buy", methods=["POST"])`?',
            options: [
              'item_id becomes the string "burger"',
              'Flask returns 404 Not Found automatically because "burger" is not an integer',
              'Flask crashes with ValueError'
            ],
            correctIndex: 1,
            explanation: 'The `<int:...>` URL converter only matches whole numbers and rejects non-numeric paths cleanly with 404.'
          },
          {
            question: 'Where does Flask read `?shop=Canteen` from?',
            options: ['request.form', 'request.args', 'session'],
            correctIndex: 1,
            explanation: 'Query string parameters after `?` are always stored in `request.args`.'
          }
        ]
      },

      {
        id: 'p2-02',
        phase: 'phase-2',
        title: 'Safe SQLite Upgrade: ? Placeholders & Proper Connections',
        summary: 'Replace unsafe f-string SQL and single-query helper calls with parameterized ? tuples and context-managed connections.',
        stackBadges: ['SQLite', 'Security'],
        problem: {
          heading: 'Why f-Strings Crash on "Rafi\'s Pen" and Invite SQL Injection',
          paragraphs: [
            'In School Shop v0, `database.py` runs `database(f"INSERT INTO works (title) VALUES (\'{title}\')")`. The moment a student posts a work titled `"Fix Rafi\'s Laptop"`, the single quote breaks out of the SQL string and crashes with `sqlite3.OperationalError: near "s": syntax error`!',
            'Worse, a malicious user can type `\' OR 1=1 --` into a login or search box to hijack your query. And because v0\'s `database(sql)` opens, commits, and closes a brand-new connection on every single statement, multi-step operations can never run together as one safe unit.'
          ]
        },
        analogy: {
          title: 'Locked Mail Slots (?) vs Gluing Raw User Text Into a Blueprint',
          paragraphs: [
            'Building SQL with f-strings pastes untrusted user text directly into SQL commands — SQLite cannot tell where your code ends and the user\'s input begins.',
            'Using `?` placeholders sends the SQL command structure first and passes user values separately as a Python tuple `(title, reward)`. SQLite treats every `?` slot strictly as inert data — quotes, semicolons, and `--` inside `"Rafi\'s Pen"` are stored literally and can never execute as SQL.'
          ]
        },
        diagramId: 'p2-02',
        syntax: {
          intro: 'Upgrade `database.py` with a clean `get_connection()` factory that turns on `sqlite3.Row` and `PRAGMA foreign_keys = ON`, and always pass query parameters as a tuple (`(value,)` for a single parameter!).',
          blocks: [
            {
              lang: 'python',
              label: 'Upgraded database.py helper',
              code: [
                'import sqlite3',
                '',
                'DATABASE_PATH = "school.db"',
                '',
                'def get_connection():',
                '    connection = sqlite3.connect(DATABASE_PATH)',
                '    connection.row_factory = sqlite3.Row',
                '    connection.execute("PRAGMA foreign_keys = ON")',
                '    return connection',
                '',
                'def fetch_items_by_shop(shop_name):',
                '    with get_connection() as connection:',
                '        return connection.execute(',
                '            "SELECT id, shop, name, price, stock FROM items WHERE shop = ? ORDER BY name",',
                '            (shop_name,)',
                '        ).fetchall()'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Python sqlite3 + Flask Cheat Sheet (Everything You Need)',
            headers: ['Python API', 'What It Does', 'Gotcha to Watch'],
            rows: [
              ['sqlite3.connect(path)', 'Opens DB file (creates if missing)', 'Always pair with `close()` / teardown `close_db()`'],
              ['connection.row_factory = sqlite3.Row', 'Access columns by name (`row["price"]`)', 'Set BEFORE running `execute()`'],
              ['PRAGMA foreign_keys = ON', 'Turns on FOREIGN KEY checks per connection', 'SQLite leaves it OFF by default!'],
              ['1 parameter: (item_name,)', 'Safe `?` tuple binding', 'Without trailing comma, it is just a string!'],
              ['LIKE search: (f"%{q}%",)', 'Wildcard search safely bound', 'Put `%` inside Python value, NOT around `?`'],
              ['fetchone() / fetchall()', 'One row (or `None`) / list of all rows', 'Check `if row is None:` before reading'],
              ['cursor.rowcount', 'How many rows an `UPDATE`/`DELETE` changed', '`0` means your `WHERE` guard blocked it'],
              ['with connection:', 'Auto `COMMIT` on success, `ROLLBACK` on error', 'Does NOT close connection — call `close()`!'],
              ['sqlite3.IntegrityError', 'Raised on `UNIQUE`, `NOT NULL`, `CHECK`, or `FK` failure', 'Catch cleanly -> return 400/409'],
              ['sqlite3.OperationalError', 'Raised on SQL typo or missing table/column', 'Verify schema with `PRAGMA table_info`']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — Vulnerable f-String & Auto-Closing Helper)',
            beforeLang: 'python',
            beforeCode: [
              'def database(sql):',
              '    conn = sqlite3.connect("school.db")',
              '    rows = conn.execute(sql).fetchall()',
              '    conn.commit()',
              '    conn.close()',
              '    return rows',
              '',
              '# Crashes on "Rafi\'s Pen" & allows SQL injection!',
              'database(f"UPDATE items SET name = \'{new_name}\' WHERE id = {item_id}")'
            ].join('\n'),
            afterTitle: 'Upgraded Way (Managed Connection + ? Parameter Tuple)',
            afterLang: 'python',
            afterCode: [
              'def get_connection():',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    connection.execute("PRAGMA foreign_keys = ON")',
              '    return connection',
              '',
              'with get_connection() as connection:',
              '    connection.execute(',
              '        "UPDATE items SET name = ? WHERE id = ?",',
              '        (new_name, item_id)',
              '    )'
            ].join('\n')
          }
        },
        example: {
          title: 'Inserting "Rafi\'s Special Burger" & Searching Safely With ?',
          files: [
            {
              filename: 'shop_queries.py',
              lang: 'python',
              code: [
                'import sqlite3',
                '',
                'def get_connection():',
                '    connection = sqlite3.connect("school.db")',
                '    connection.row_factory = sqlite3.Row',
                '    connection.execute("PRAGMA foreign_keys = ON")',
                '    return connection',
                '',
                'def rename_item(item_id, new_name, new_price):',
                '    with get_connection() as connection:',
                '        connection.execute(',
                '            "UPDATE items SET name = ?, price = ? WHERE id = ?",',
                '            (new_name, new_price, item_id)',
                '        )',
                '',
                'def search_items(keyword):',
                '    pattern = f"%{keyword}%"',
                '    with get_connection() as connection:',
                '        return connection.execute(',
                '            "SELECT id, shop, name, price, stock FROM items WHERE name LIKE ? ORDER BY price",',
                '            (pattern,)',
                '        ).fetchall()'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'with get_connection() as connection:', text: 'Automatically commits when the block finishes cleanly and rolls back immediately if an exception occurs.' },
            { code: '"UPDATE items SET name = ?, price = ? WHERE id = ?"', text: 'Uses three `?` slots so quotes inside `"Rafi\'s Special Burger"` never break SQL parsing.' },
            { code: 'pattern = f"%{keyword}%"', text: 'Wildcards `%` belong in the Python parameter string, while SQL stays strictly `WHERE name LIKE ?`.' },
            { code: '(pattern,)', text: 'The trailing comma turns `(pattern,)` into a real 1-element tuple required by `connection.execute()`.' }
          ],
          expectedOutput: {
            caption: 'SQLite Parameterized Execution Preview',
            output: 'Bound params: ("Rafi\'s Special Burger", 35, 1)\nUpdated 1 row cleanly — zero quote errors, zero SQL injection.'
          }
        },
        steps: [
          {
            id: 'p2-02-s1',
            title: 'Safely insert an item name containing an apostrophe',
            goal: 'Insert `"Rafi\'s Pen"` into `items` using properly escaped SQL / `?` parameters so quotes never break your query.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'query.sql',
            starterCode: [
              '-- Fix the broken INSERT below so "Rafi\'s Pen" (Stationary, 15 coins, 10 stock) inserts cleanly',
              '-- In SQLite string literals, double the single quote (or use ? params in Python)',
              "INSERT INTO items (shop, name, price, stock) VALUES ('Stationary', 'Rafi's Pen', 15, 10);",
              'SELECT id, shop, name, price, stock FROM items WHERE shop = \'Stationary\';'
            ].join('\n'),
            solutionCode: [
              "INSERT INTO items (shop, name, price, stock) VALUES ('Stationary', 'Rafi''s Pen', 15, 10);",
              "SELECT id, shop, name, price, stock FROM items WHERE shop = 'Stationary';"
            ].join('\n'),
            hint: 'Escape the apostrophe inside the SQL string as `\'Rafi\'\'s Pen\'` (in Python you never escape manually — `?` does it automatically).',
            labConfig: {
              paramPreview: "connection.execute('INSERT INTO items (shop, name, price, stock) VALUES (?, ?, ?, ?)', ('Stationary', \"Rafi's Pen\", 15, 10))"
            },
            checks: [
              { label: 'Query executes without SQL syntax error', type: 'sqlOk' },
              { label: 'Stationary results include Rafi\'s Pen', type: 'sqlCellContains', column: 'name', text: "Rafi's Pen" }
            ]
          },
          {
            id: 'p2-02-s2',
            title: 'Upgrade a Flask search route from f-string to ? placeholder',
            goal: 'Replace the vulnerable f-string SQL query in `/search` with a safe `LIKE ?` parameterized query.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/search")',
              'def search_items():',
              '    keyword = request.args.get("q", "").strip()',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    # Replace this vulnerable f-string with a ? parameter tuple!',
              '    rows = connection.execute(',
              '        f"SELECT name, price FROM items WHERE name LIKE \'%{keyword}%\'"',
              '    ).fetchall()',
              '    connection.close()',
              '    return ", ".join(row["name"] for row in rows) or "No matches"'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/search")',
              'def search_items():',
              '    keyword = request.args.get("q", "").strip()',
              '    pattern = f"%{keyword}%"',
              '    connection = sqlite3.connect("school.db")',
              '    connection.row_factory = sqlite3.Row',
              '    rows = connection.execute(',
              '        "SELECT name, price FROM items WHERE name LIKE ?",',
              '        (pattern,)',
              '    ).fetchall()',
              '    connection.close()',
              '    return ", ".join(row["name"] for row in rows) or "No matches"'
            ].join('\n'),
            hint: 'Use `connection.execute("SELECT name, price FROM items WHERE name LIKE ?", (f"%{keyword}%",)).fetchall()`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/search?q=Note',
              seedSql: [
                'CREATE TABLE items (id INTEGER PRIMARY KEY, shop TEXT, name TEXT, price INTEGER, stock INTEGER);',
                "INSERT INTO items VALUES (1, 'Canteen', 'Burger', 30, 12), (2, 'Stationary', 'Notebook', 20, 8), (3, 'Stationary', 'Rafi''s Pen', 15, 5);"
              ].join('\n'),
              quickRequests: [
                { method: 'GET', path: '/search?q=Note' },
                { method: 'GET', path: "/search?q=Rafi's" }
              ]
            },
            checks: [
              { label: 'Uses ? placeholder instead of f-string inside SQL', type: 'codeMatches', pattern: 'LIKE\\s+\\?' },
              { label: 'No f-string SQL interpolation remains', type: 'codeExcludes', pattern: 'f["\']SELECT' },
              { label: 'GET /search?q=Note finds Notebook', type: 'flaskBodyContains', method: 'GET', path: '/search?q=Note', text: 'Notebook' },
              { label: 'Apostrophe search (?q=Rafi\'s) succeeds cleanly', type: 'flaskBodyContains', method: 'GET', path: "/search?q=Rafi's", text: "Rafi's Pen" }
            ]
          },
          {
            id: 'p2-02-s3',
            title: 'Guard a Flask POST buy route with cursor.rowcount == 0',
            goal: 'In `POST /items/5/buy`, `Pen` has `stock = 0`. Check `cursor.rowcount == 0` inside `with connection:` and return `"Out of stock", 409`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'import sqlite3',
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    connection = sqlite3.connect("school_shop.db")',
              '    connection.row_factory = sqlite3.Row',
              '    with connection:',
              '        cursor = connection.execute(',
              '            "UPDATE items SET stock = stock - 1 WHERE id = ? AND stock >= 1",',
              '            (item_id,),',
              '        )',
              '        # Check if cursor.rowcount == 0 and return "Out of stock", 409',
              '    return "Bought item", 200'
            ].join('\n'),
            solutionCode: [
              'import sqlite3',
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    connection = sqlite3.connect("school_shop.db")',
              '    connection.row_factory = sqlite3.Row',
              '    with connection:',
              '        cursor = connection.execute(',
              '            "UPDATE items SET stock = stock - 1 WHERE id = ? AND stock >= 1",',
              '            (item_id,),',
              '        )',
              '        if cursor.rowcount == 0:',
              '            return "Out of stock", 409',
              '    return "Bought item", 200'
            ].join('\n'),
            hint: 'Add `if cursor.rowcount == 0:` followed by `return "Out of stock", 409` right after `connection.execute(...)`.',
            labConfig: {
              useCanonicalSeed: true,
              defaultMethod: 'POST',
              defaultPath: '/items/5/buy'
            },
            checks: [
              { label: 'Checks cursor.rowcount == 0', type: 'codeMatches', pattern: 'rowcount\\s*==\\s*0' },
              { label: 'POST /items/5/buy (0 stock) returns HTTP 409', type: 'flaskStatus', method: 'POST', path: '/items/5/buy', expected: 409 },
              { label: 'POST /items/1/buy (12 stock) returns HTTP 200', type: 'flaskStatus', method: 'POST', path: '/items/1/buy', expected: 200 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Forgetting the trailing comma in a 1-parameter tuple',
            wrongLang: 'python',
            wrongCode: 'connection.execute("SELECT * FROM users WHERE username = ?", (username))',
            symptom: 'sqlite3.ProgrammingError: Incorrect number of bindings supplied. The current statement uses 1, and there are 4 supplied.',
            fixedLang: 'python',
            fixedCode: 'connection.execute("SELECT * FROM users WHERE username = ?", (username,))',
            why: 'In Python, `("rafi")` is just the string `"rafi"` (4 characters!). The trailing comma `("rafi",)` makes it a 1-item tuple.'
          },
          {
            title: 'Putting quotes around the ? placeholder',
            wrongLang: 'python',
            wrongCode: 'connection.execute("SELECT * FROM items WHERE name = \'?\'", (item_name,))',
            symptom: 'sqlite3.ProgrammingError: Incorrect number of bindings supplied (SQLite sees literal text "?" instead of a parameter slot).',
            fixedLang: 'python',
            fixedCode: 'connection.execute("SELECT * FROM items WHERE name = ?", (item_name,))',
            why: 'Never wrap `?` in quotes — SQLite handles string quoting automatically when binding parameters.'
          },
          {
            title: 'Using ? for table or column names',
            wrongLang: 'python',
            wrongCode: 'connection.execute("SELECT * FROM items ORDER BY ?", (sort_column,))',
            symptom: 'Sorting silently does nothing because SQLite treats `?` as a constant string literal.',
            fixedLang: 'python',
            fixedCode: 'ALLOWED_SORTS = {"price": "price ASC", "name": "name ASC"}\norder_clause = ALLOWED_SORTS.get(sort_column, "id ASC")\nconnection.execute(f"SELECT * FROM items ORDER BY {order_clause}")',
            why: '`?` binds data values only. For dynamic column sorting, always validate against a strict Python dictionary allowlist.'
          }
        ],
        practice: {
          title: 'Write a Safe Helper for Vendor Item Price Updates',
          prompt: 'Write a Python function `update_item_price(item_id, vendor_shop, new_price)` using `with get_connection() as connection:` and `?` placeholders so a vendor can ONLY update items belonging to their own `vendor_shop`.',
          hint: 'Include `WHERE id = ? AND shop = ?` in your `UPDATE` statement.',
          solutionLang: 'python',
          solutionCode: [
            'def update_item_price(item_id, vendor_shop, new_price):',
            '    with get_connection() as connection:',
            '        cursor = connection.execute(',
            '            "UPDATE items SET price = ? WHERE id = ? AND shop = ?",',
            '            (new_price, item_id, vendor_shop)',
            '        )',
            '        return cursor.rowcount == 1'
          ].join('\n')
        },
        recap: [
          'Never build SQL with f-strings, `+`, or `.format()` — always use `?` placeholders and pass values in a tuple.',
          'Single-value parameter tuples in Python MUST have a trailing comma: `(student_id,)`.',
          'For `LIKE` queries, put `%` wildcards inside the Python string `(f"%{keyword}%",)` and keep SQL as `LIKE ?`.',
          'Use `with get_connection() as connection:` so transactions commit cleanly on success and roll back automatically on errors.'
        ],
        quiz: [
          {
            question: 'Why does `connection.execute("SELECT * FROM users WHERE username = ?", (username))` fail when `username = "nadia"`?',
            options: [
              'SQLite rejects lowercase usernames',
              'Without a trailing comma, `(username)` is a 5-character string instead of a 1-element tuple',
              'SELECT queries cannot use parameters'
            ],
            correctIndex: 1,
            explanation: 'Python iterates over the 5 characters of `"nadia"` as 5 separate bindings for a single `?`. Always write `(username,)`.'
          },
          {
            question: 'What happens if a student types `O\'Brien\'s Notes` into a `?`-parameterized INSERT?',
            options: [
              'SQLite crashes with a syntax error',
              'SQLite stores the exact text `O\'Brien\'s Notes` safely as data',
              'SQLite strips the apostrophes'
            ],
            correctIndex: 1,
            explanation: 'Parameterized values are never parsed as SQL syntax, so quotes and special characters are stored verbatim.'
          },
          {
            question: 'What does `with get_connection() as connection:` automatically do if an exception is raised inside the `with` block?',
            options: [
              'Commits the partial changes anyway',
              'Automatically rolls back the transaction so no half-finished writes corrupt the database',
              'Deletes the database file'
            ],
            correctIndex: 1,
            explanation: 'SQLite\'s connection context manager commits on normal exit and executes `ROLLBACK` on any uncaught exception.'
          }
        ]
      },

      {
        id: 'p2-03',
        phase: 'phase-2',
        title: 'Meet HTMX: Update One Fragment Instead of Reloading Everything',
        summary: 'Add HTMX to your Flask + Jinja2 app so clicking Buy swaps ONLY that single table row with zero full-page reloads.',
        stackBadges: ['HTMX', 'Flask', 'Jinja2'],
        problem: {
          heading: 'Why Full-Page Reloads Feel Clunky on Every Button Click',
          paragraphs: [
            'Even after fixing routing and PRG redirects, clicking "Buy Burger" still forces the browser to discard the entire HTML page, re-fetch CSS/fonts, re-render the navbar and every other item row, and jump your scroll position back to the top.',
            'Writing custom JavaScript `fetch()` + manual DOM building for every button works, but duplicates your Jinja2 HTML templates in two languages (Python and JS). **HTMX** gives you smooth, instant partial updates using plain HTML attributes and the exact same Jinja2 partials you already know.'
          ]
        },
        analogy: {
          title: 'Replacing One Lightbulb vs Rebuilding the Entire House',
          paragraphs: [
            'A normal HTML `<form>` submission tears down the entire house and rebuilds it just because Burger stock dropped from 12 to 11.',
            'With HTMX, you put three attributes right on the button: `hx-post="/items/1/buy"` (where to send the POST), `hx-target="#item-row-1"` (which exact element to update), and `hx-swap="outerHTML"` (replace that `<tr>` with the fresh `<tr>` partial Flask sends back). Full Page Reloads stays at **0**!'
          ]
        },
        diagramId: 'p2-03',
        syntax: {
          intro: 'Include one lightweight HTMX script in `base.html`, then wire `hx-post` (or `hx-get`), `hx-target`, and `hx-swap` on any button or form. Flask returns a tiny `_item_row.html` Jinja partial instead of a full page.',
          blocks: [
            {
              lang: 'html',
              label: 'templates/partials/_item_row.html (Swappable Jinja partial)',
              code: [
                '<tr id="item-row-{{ item[\'id\'] }}">',
                '  <td>{{ item["name"] }}</td>',
                '  <td>{{ item["price"] }} coins</td>',
                '  <td>{{ item["stock"] }} left</td>',
                '  <td>',
                '    <button',
                '      hx-post="/items/{{ item[\'id\'] }}/buy"',
                '      hx-target="#item-row-{{ item[\'id\'] }}"',
                '      hx-swap="outerHTML">',
                '      Buy',
                '    </button>',
                '  </td>',
                '</tr>'
              ].join('\n')
            },
            {
              lang: 'python',
              label: 'Flask route returning ONLY the updated <tr> fragment',
              code: [
                '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
                'def buy_item(item_id):',
                '    updated_item = purchase_item_and_fetch(item_id)',
                '    return render_template("partials/_item_row.html", item=updated_item)'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Core HTMX Attributes (Just 4 Attributes Cover 80% of Real Apps)',
            headers: ['Attribute', 'What It Controls', 'Example'],
            rows: [
              ['hx-get / hx-post', 'Which HTTP request to fire in the background', 'hx-post="/items/1/buy"'],
              ['hx-target', 'CSS selector of the DOM element to update', 'hx-target="#item-row-1"'],
              ['hx-swap="outerHTML"', 'Replace the entire target element itself', 'Swapping a <tr> with a fresh <tr>'],
              ['hx-swap="innerHTML"', 'Replace only the children inside the target', 'Updating <tbody> rows during search'],
              ['hx-swap="delete"', 'Remove the target element cleanly on 200 OK', 'Admin approving a pending row']
            ]
          },
          compare: {
            beforeTitle: 'Base Version (v0 — Full Page Wipe on Every Click)',
            beforeLang: 'html',
            beforeCode: [
              '<form method="POST" action="/">',
              '  <input type="hidden" name="action" value="buy">',
              '  <input type="hidden" name="item_id" value="1">',
              '  <button type="submit">Buy</button>',
              '</form>',
              '<!-- Browser destroys & reloads entire page! -->'
            ].join('\n'),
            afterTitle: 'Upgraded Way (HTMX Fragment Swap — 0 Page Reloads)',
            afterLang: 'html',
            afterCode: [
              '<tr id="item-row-1">',
              '  <td>Burger</td><td>30 coins</td><td>12 left</td>',
              '  <td>',
              '    <button hx-post="/items/1/buy"',
              '            hx-target="#item-row-1"',
              '            hx-swap="outerHTML">Buy</button>',
              '  </td>',
              '</tr>'
            ].join('\n')
          }
        },
        example: {
          title: 'Zero-Reload "Buy Burger" Row Update With Flask + HTMX',
          files: [
            {
              filename: 'templates/partials/_item_row.html',
              lang: 'html',
              code: [
                '<tr id="item-row-{{ item[\'id\'] }}">',
                '  <td>{{ item["name"] }}</td>',
                '  <td>{{ item["shop"] }}</td>',
                '  <td>{{ item["price"] }} coins</td>',
                '  <td>{{ item["stock"] }} left</td>',
                '  <td>',
                '    {% if item["stock"] > 0 %}',
                '      <button hx-post="/items/{{ item[\'id\'] }}/buy"',
                '              hx-target="#item-row-{{ item[\'id\'] }}"',
                '              hx-swap="outerHTML">Buy</button>',
                '    {% else %}',
                '      <span>Out of Stock</span>',
                '    {% endif %}',
                '  </td>',
                '</tr>'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'id="item-row-{{ item[\'id\'] }}"', text: 'Gives each row a unique CSS ID (`#item-row-1`, `#item-row-2`) so HTMX knows exactly which row to replace.' },
            { code: 'hx-post="/items/{{ item[\'id\'] }}/buy"', text: 'Sends a background POST request with `HX-Request: true` header when clicked — no `<form>` wrapper needed.' },
            { code: 'hx-target="#item-row-{{ item[\'id\'] }}"', text: 'Points HTMX to the exact `<tr>` element to update.' },
            { code: 'hx-swap="outerHTML"', text: 'Replaces the old `<tr>` with the new `<tr>` returned by Flask — avoiding nested `<tr><tr>` bugs!' }
          ],
          expectedOutput: {
            caption: 'HTMX Wire Trace (Full Page Reloads: 0)',
            output: 'Request:  POST /items/1/buy  [Header: HX-Request: true]\nResponse: 200 OK (186 bytes — ONLY the updated <tr id="item-row-1"> with 11 left!)\nDOM Diff: Only #item-row-1 flashes green and updates. Full Page Reloads: 0.'
          }
        },
        steps: [
          {
            id: 'p2-03-s1',
            title: 'Wire hx-post and hx-target on the Buy button',
            goal: 'Add `hx-post="/items/1/buy"`, `hx-target="#item-row-1"`, and `hx-swap="outerHTML"` to the Buy button, then click Buy in the Live HTMX Preview!',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/partials/_item_row.html',
            starterCode: [
              '<tr id="item-row-1">',
              '  <td>Burger</td>',
              '  <td>30 coins</td>',
              '  <td>12 left</td>',
              '  <td>',
              '    <!-- Add hx-post="/items/1/buy", hx-target="#item-row-1", and hx-swap="outerHTML" -->',
              '    <button type="button">Buy Burger</button>',
              '  </td>',
              '</tr>'
            ].join('\n'),
            solutionCode: [
              '<tr id="item-row-1">',
              '  <td>Burger</td>',
              '  <td>30 coins</td>',
              '  <td>12 left</td>',
              '  <td>',
              '    <button type="button"',
              '            hx-post="/items/1/buy"',
              '            hx-target="#item-row-1"',
              '            hx-swap="outerHTML">Buy Burger</button>',
              '  </td>',
              '</tr>'
            ].join('\n'),
            hint: 'Add `hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML"` inside the `<button>` tag.',
            labConfig: {
              htmxScenario: 'shop-buy-row',
              defaultTriggerLabel: 'Buy Burger'
            },
            checks: [
              { label: 'Button defines hx-post="/items/1/buy"', type: 'codeMatches', pattern: 'hx-post\\s*=\\s*["\']/items/1/buy["\']' },
              { label: 'Button targets #item-row-1', type: 'codeMatches', pattern: 'hx-target\\s*=\\s*["\']#item-row-1["\']' },
              { label: 'Uses hx-swap="outerHTML" to replace the whole <tr>', type: 'codeMatches', pattern: 'hx-swap\\s*=\\s*["\']outerHTML["\']' },
              { label: 'Live HTMX click updates #item-row-1 with 0 Full Page Reloads', type: 'htmxSimPass' }
            ]
          },
          {
            id: 'p2-03-s2',
            title: 'Use innerHTML swap to refresh a table body',
            goal: 'Configure the "Show Canteen Only" button with `hx-get="/shop/items?category=Canteen"`, `hx-target="#shop-table-body"`, and `hx-swap="innerHTML"`.',
            labMode: 'htmx',
            editorLang: 'html',
            fileLabel: 'templates/shop.html',
            starterCode: [
              '<!-- Wire hx-get="/shop/items?category=Canteen", hx-target="#shop-table-body", hx-swap="innerHTML" -->',
              '<button type="button">Show Canteen Only</button>',
              '',
              '<table>',
              '  <tbody id="shop-table-body">',
              '    <tr><td>Burger</td><td>Canteen</td><td>30 coins</td></tr>',
              '    <tr><td>Notebook</td><td>Stationary</td><td>20 coins</td></tr>',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            solutionCode: [
              '<button type="button"',
              '        hx-get="/shop/items?category=Canteen"',
              '        hx-target="#shop-table-body"',
              '        hx-swap="innerHTML">Show Canteen Only</button>',
              '',
              '<table>',
              '  <tbody id="shop-table-body">',
              '    <tr><td>Burger</td><td>Canteen</td><td>30 coins</td></tr>',
              '    <tr><td>Notebook</td><td>Stationary</td><td>20 coins</td></tr>',
              '  </tbody>',
              '</table>'
            ].join('\n'),
            hint: 'Add `hx-get="/shop/items?category=Canteen" hx-target="#shop-table-body" hx-swap="innerHTML"` to the button.',
            labConfig: {
              htmxScenario: 'shop-filter-tbody',
              defaultTriggerLabel: 'Show Canteen Only'
            },
            checks: [
              { label: 'Uses hx-get="/shop/items?category=Canteen"', type: 'codeMatches', pattern: 'hx-get\\s*=\\s*["\']/shop/items\\?category=Canteen["\']' },
              { label: 'Targets #shop-table-body with innerHTML swap', type: 'codeMatches', pattern: 'hx-target\\s*=\\s*["\']#shop-table-body["\']' },
              { label: 'Uses hx-swap="innerHTML"', type: 'codeMatches', pattern: 'hx-swap\\s*=\\s*["\']innerHTML["\']' },
              { label: 'Live click filters rows cleanly with 0 Full Page Reloads', type: 'htmxSimPass' }
            ]
          },
          {
            id: 'p2-03-s3',
            title: 'Return a tiny Jinja partial from Flask (NOT a full base.html page)',
            goal: 'Update the Flask `/items/<int:item_id>/buy` route so it renders `partials/_item_row.html` instead of `shop.html`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    updated_item = {"id": item_id, "name": "Burger", "price": 30, "stock": 11}',
              '    # Return ONLY the row partial "partials/_item_row.html" instead of full "shop.html"',
              '    return render_template("shop.html", item=updated_item)'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, render_template',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items/<int:item_id>/buy", methods=["POST"])',
              'def buy_item(item_id):',
              '    updated_item = {"id": item_id, "name": "Burger", "price": 30, "stock": 11}',
              '    return render_template("partials/_item_row.html", item=updated_item)'
            ].join('\n'),
            hint: 'Change `"shop.html"` to `"partials/_item_row.html"`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/items/1/buy',
              defaultHeaders: { 'HX-Request': 'true' },
              extraFiles: {
                'shop.html': '<!DOCTYPE html><html><body><nav>Full Navbar</nav><table><tr><td>Burger</td></tr></table></body></html>',
                'partials/_item_row.html': '<tr id="item-row-{{ item[\'id\'] }}"><td>{{ item["name"] }}</td><td>{{ item["price"] }} coins</td><td>{{ item["stock"] }} left</td></tr>'
              }
            },
            checks: [
              { label: 'POST /items/1/buy returns HTTP 200', type: 'flaskStatus', method: 'POST', path: '/items/1/buy', expected: 200 },
              { label: 'Returns updated <tr id="item-row-1"> with 11 left', type: 'flaskBodyContains', method: 'POST', path: '/items/1/buy', text: '11 left' },
              { label: 'Does NOT return a duplicate full-page <nav>', type: 'flaskBodyExcludes', method: 'POST', path: '/items/1/buy', text: 'Full Navbar' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Using hx-swap="innerHTML" when Flask returns a <tr>',
            wrongLang: 'html',
            wrongCode: '<tr id="item-row-1">\n  <button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="innerHTML">Buy</button>\n</tr>',
            symptom: 'Browser nests `<tr>` inside `<tr>`, breaking table columns completely.',
            fixedLang: 'html',
            fixedCode: '<tr id="item-row-1">\n  <button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML">Buy</button>\n</tr>',
            why: 'When the Flask partial includes the outer wrapper (`<tr id="item-row-1">`), always use `hx-swap="outerHTML"`.'
          },
          {
            title: 'Returning a full template that {% extends "base.html" %} to an HTMX swap',
            wrongLang: 'python',
            wrongCode: '@app.route("/items/<int:item_id>/buy", methods=["POST"])\ndef buy_item(item_id):\n    return render_template("shop.html", items=items)',
            symptom: 'A second navbar and entire page appear jammed inside one table cell!',
            fixedLang: 'python',
            fixedCode: '@app.route("/items/<int:item_id>/buy", methods=["POST"])\ndef buy_item(item_id):\n    return render_template("partials/_item_row.html", item=updated_item)',
            why: 'HTMX swaps literally whatever HTML Flask returns straight into `hx-target`. Return only the tiny fragment!'
          },
          {
            title: 'Typo in hx-target selector (forgetting #)',
            wrongLang: 'html',
            wrongCode: '<button hx-post="/items/1/buy" hx-target="item-row-1" hx-swap="outerHTML">Buy</button>',
            symptom: 'Request fires and succeeds, but nothing on the page updates because HTMX looks for an `<item-row-1>` HTML tag.',
            fixedLang: 'html',
            fixedCode: '<button hx-post="/items/1/buy" hx-target="#item-row-1" hx-swap="outerHTML">Buy</button>',
            why: '`hx-target` uses standard CSS selectors — IDs always start with `#`.'
          }
        ],
        practice: {
          title: 'Make Vendor Restock (+5 Stock) Work With Zero Page Reloads',
          prompt: 'Write the HTML for a vendor item row `<tr id="vendor-item-3">` with a `+5 Stock` button that sends `POST /vendor/items/3/restock` and replaces `#vendor-item-3` using `outerHTML`.',
          hint: 'Combine `hx-post`, `hx-target="#vendor-item-3"`, and `hx-swap="outerHTML"`.',
          solutionLang: 'html',
          solutionCode: [
            '<tr id="vendor-item-3">',
            '  <td>Notebook</td>',
            '  <td>8 in stock</td>',
            '  <td>',
            '    <button type="button"',
            '            hx-post="/vendor/items/3/restock"',
            '            hx-target="#vendor-item-3"',
            '            hx-swap="outerHTML">+5 Stock</button>',
            '  </td>',
            '</tr>'
          ].join('\n')
        },
        recap: [
          'HTMX upgrades ordinary HTML buttons and inputs into background HTTP requests that swap only tiny HTML fragments.',
          'Prefix fragment templates with an underscore (`partials/_item_row.html`) and never use `{% extends "base.html" %}` inside them.',
          'Use `hx-swap="outerHTML"` when replacing a full row (`<tr>`), and `hx-swap="innerHTML"` when replacing children inside a container (`<tbody>`).',
          'HTMX automatically attaches `HX-Request: true` so Flask always knows when a fragment was requested.'
        ],
        quiz: [
          {
            question: 'When Flask returns `<tr id="item-row-1">...</tr>` and `hx-target="#item-row-1"`, which `hx-swap` value should you use?',
            options: ['innerHTML', 'outerHTML', 'beforeend'],
            correctIndex: 1,
            explanation: '`outerHTML` replaces the existing `<tr id="item-row-1">` cleanly with the returned `<tr>`, preventing invalid nested rows.'
          },
          {
            question: 'What HTTP header does HTMX automatically send so Flask can recognize an HTMX request?',
            options: ['X-Flask-Partial: 1', 'HX-Request: true', 'Content-Type: htmx'],
            correctIndex: 1,
            explanation: 'HTMX always includes `HX-Request: true`, which Flask can inspect via `request.headers.get("HX-Request")`.'
          },
          {
            question: 'Why did a duplicate navbar suddenly appear inside a table after clicking an HTMX button?',
            options: [
              'HTMX had a browser bug',
              'The Flask route returned a full page extending base.html instead of a tiny partial template',
              'The table was missing a <thead>'
            ],
            correctIndex: 1,
            explanation: 'HTMX injects the exact HTML response into `hx-target` — returning a full page puts a whole page inside the target element.'
          }
        ]
      }
    ]
  };
})();
