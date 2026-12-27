(function () {
  'use strict';

  window.STUDY_BACKEND_SECTION = {
    id: 'backend',
    number: 0,
    shortTitle: 'Backend',
    title: 'Backend Basics: How the Web, HTTP & Flask Actually Work',
    tagline: 'Servers, Client ↔ DB flow, URLs, HTTP envelopes, routing, cookies & JSON — zero prior backend knowledge needed',
    lessons: [
      {
        id: 'be-01',
        phase: 'backend',
        title: 'What Is a Backend Server? (Client ↔ Server ↔ Database)',
        summary: 'Understand where your Python code actually runs, why browsers cannot touch SQLite directly, and what localhost:5000 means.',
        stackBadges: ['Web Basics', 'Client-Server', 'Ports'],
        problem: {
          heading: 'Why Can\'t HTML & SQLite Just Talk Directly?',
          paragraphs: [
            'You already know how to write basic SQL against a `.db` file on your own computer. When you build a real website, though, a visitor\'s browser (Chrome, Safari, Firefox on a phone or laptop) is running on **their** machine, while your `school_shop.db` sits safely on **your** server.',
            'Even if browsers *could* open your database file directly, it would be a security disaster: anyone can press F12 in Chrome, view frontend code, and run `UPDATE users SET coins = 999999;` or `DELETE FROM sales;`. That is why every real web app places a **backend server** (like Flask in Python) in the middle as a trusted gatekeeper.'
          ]
        },
        analogy: {
          title: 'A Restaurant: Dining Room, Waiter/Kitchen & Pantry',
          paragraphs: [
            'Think of the **Frontend (Browser)** as the dining room menu the customer sees. Think of the **Database (SQLite)** as the locked kitchen pantry holding all food and cash. Customers are never allowed to walk straight into the pantry.',
            'The **Backend Server (Flask)** is the waiter + chef inside the kitchen: it listens for orders at the counter (**a port** like `:5000`), checks if the order is allowed (enough coins? valid stock?), safely updates the pantry (SQLite), and brings back the finished plate (HTML or JSON).'
          ]
        },
        diagramId: 'be-01',
        syntax: {
          intro: 'A backend server is simply a Python program that stays running in a loop, listens on a network address (`host:port`), receives HTTP requests, and sends back HTTP responses.',
          blocks: [
            {
              lang: 'python',
              label: 'The smallest working backend server in Flask',
              code: [
                'from flask import Flask',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/hello")',
                'def hello():',
                '    return "Hello from the backend server!", 200',
                '',
                'if __name__ == "__main__":',
                '    app.run(host="127.0.0.1", port=5000, debug=True)'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Core Terms Every Backend Beginner Needs',
            headers: ['Term', 'What It Means in Plain English', 'School Shop Example'],
            rows: [
              ['Client (Frontend)', 'The browser or phone app the user interacts with', 'Chrome rendering HTML/CSS/HTMX'],
              ['Server (Backend)', 'Your always-on Python program making decisions safely', 'Flask running app.py'],
              ['Database', 'Structured persistent file/service storing all records', 'school_shop.db on disk'],
              ['localhost / 127.0.0.1', 'Special address meaning "this exact computer"', 'Only you can reach it during dev'],
              ['Port (:5000 / :443)', 'Door number on a computer for one specific program', ':5000 Flask dev, :443 HTTPS live'],
              ['6-Step Click Flow', 'Click -> Request -> Server -> SQL -> Response -> Screen', 'Clicking "Buy Burger" updates coins']
            ]
          },
          compare: {
            beforeTitle: 'Normal Python Script (Runs Once & Exits)',
            beforeLang: 'python',
            beforeCode: [
              'name = input("Your name? ")',
              'print(f"Hello, {name}!")',
              '# Program finishes immediately.'
            ].join('\n'),
            afterTitle: 'Backend Web Server (Stays Alive & Listens)',
            afterLang: 'python',
            afterCode: [
              'from flask import Flask',
              'app = Flask(__name__)',
              '',
              '@app.route("/hello")',
              'def hello():',
              '    return "Hello from Flask!", 200',
              '# Keeps waiting for the next browser click!'
            ].join('\n')
          }
        },
        example: {
          title: 'Your First Three-Endpoint Backend Server',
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
                '    return "<h1>School Shop Backend Is Live</h1>", 200',
                '',
                '@app.route("/hello")',
                'def hello():',
                '    return "Hello! Your browser talked to Python.", 200',
                '',
                '@app.route("/ping")',
                'def ping():',
                '    return "OK", 200'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'app = Flask(__name__)', text: 'Creates your backend server object and tells Flask which folder owns templates/ and static/.' },
            { code: '@app.route("/hello")', text: 'Registers a listener so whenever a browser asks for /hello, Flask runs hello().' },
            { code: 'return "...", 200', text: 'Sends back the response body text plus HTTP status code 200 (meaning success).' },
            { code: '@app.route("/ping")', text: 'Real production servers always expose a lightweight /ping or /health check returning "OK", 200.' }
          ],
          expectedOutput: {
            caption: 'Browser -> Flask -> Browser Round-Trip',
            output: 'GET /       -> 200 OK | <h1>School Shop Backend Is Live</h1>\nGET /hello  -> 200 OK | Hello! Your browser talked to Python.\nGET /ping   -> 200 OK | OK'
          }
        },
        steps: [
          {
            id: 'be-01-s1',
            title: 'Create your first /hello backend route',
            goal: 'Add a `@app.route("/hello")` function returning `"Hello backend!"` so the browser receives a real reply from Python.',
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
              '    return "<h1>Welcome</h1>"',
              '',
              '# Add @app.route("/hello") returning "Hello backend!" below'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/")',
              'def home():',
              '    return "<h1>Welcome</h1>"',
              '',
              '@app.route("/hello")',
              'def hello():',
              '    return "Hello backend!"'
            ].join('\n'),
            hint: 'Write `@app.route("/hello")`, then `def hello():`, then `return "Hello backend!"`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/hello',
              quickRequests: [
                { method: 'GET', path: '/' },
                { method: 'GET', path: '/hello' }
              ]
            },
            checks: [
              { label: 'GET /hello returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/hello', expected: 200 },
              { label: 'GET /hello returns greeting text', type: 'flaskBodyContains', method: 'GET', path: '/hello', text: 'Hello backend' }
            ]
          },
          {
            id: 'be-01-s2',
            title: 'Add a /ping health-check endpoint',
            goal: 'Add a `/ping` route that returns `"OK"` with explicit HTTP status code `200`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/hello")',
              'def hello():',
              '    return "Hello backend!"',
              '',
              '# Add @app.route("/ping") returning "OK", 200 below'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/hello")',
              'def hello():',
              '    return "Hello backend!"',
              '',
              '@app.route("/ping")',
              'def ping():',
              '    return "OK", 200'
            ].join('\n'),
            hint: 'In Flask, return a tuple `return "OK", 200` to send body and status code together.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/ping',
              quickRequests: [
                { method: 'GET', path: '/ping' },
                { method: 'GET', path: '/missing' }
              ]
            },
            checks: [
              { label: 'GET /ping returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/ping', expected: 200 },
              { label: 'GET /ping body contains OK', type: 'flaskBodyContains', method: 'GET', path: '/ping', text: 'OK' }
            ]
          },
          {
            id: 'be-01-s3',
            title: 'Send HTML back from /status',
            goal: 'Add a `/status` route returning `"<h1>Server Running</h1>"` so the browser can render styled HTML straight from your server.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/ping")',
              'def ping():',
              '    return "OK", 200',
              '',
              '# Add @app.route("/status") returning "<h1>Server Running</h1>"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/ping")',
              'def ping():',
              '    return "OK", 200',
              '',
              '@app.route("/status")',
              'def status():',
              '    return "<h1>Server Running</h1>"'
            ].join('\n'),
            hint: 'Return the string `"<h1>Server Running</h1>"` inside `def status():`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/status',
              quickRequests: [
                { method: 'GET', path: '/status' },
                { method: 'GET', path: '/ping' }
              ]
            },
            checks: [
              { label: 'GET /status returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/status', expected: 200 },
              { label: 'GET /status includes <h1>Server Running</h1>', type: 'flaskBodyContains', method: 'GET', path: '/status', text: '<h1>Server Running</h1>' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Opening index.html by double-clicking it (file://)',
            wrongLang: 'text',
            wrongCode: 'file:///C:/school_shop/templates/index.html',
            symptom: 'Jinja2 tags like {{ item["name"] }} show up literally as raw text and forms do nothing.',
            fixedLang: 'text',
            fixedCode: 'http://127.0.0.1:5000/',
            why: 'Double-clicking bypasses Flask completely. Always visit your server through `http://127.0.0.1:5000` so Python runs first and renders the HTML.'
          },
          {
            title: 'Forgetting to return anything from a view function',
            wrongLang: 'python',
            wrongCode: '@app.route("/hello")\ndef hello():\n    print("Hi!")',
            symptom: 'TypeError: The view function for "hello" did not return a valid response.',
            fixedLang: 'python',
            fixedCode: '@app.route("/hello")\ndef hello():\n    print("Hi!")\n    return "Hi!"',
            why: '`print()` only writes to your own terminal window. The browser stays empty unless the function uses `return`.'
          },
          {
            title: 'Using app.run(debug=True) on a public live server',
            wrongLang: 'python',
            wrongCode: 'app.run(host="0.0.0.0", port=80, debug=True)',
            symptom: 'Exposes an interactive debugger console that lets strangers execute Python code on your server.',
            fixedLang: 'text',
            fixedCode: '# Local learning only: app.run(debug=True)\n# Production server: gunicorn "app:create_app()"',
            why: 'Flask\'s built-in server is strictly for local development. Real deployments use Gunicorn or Waitress with `debug=False`.'
          }
        ],
        practice: {
          title: 'Trace a Full Button Click Without Code',
          prompt: 'Write out (in plain Python comments or text) the 6 steps that happen when a student clicks "Buy Burger" on `http://127.0.0.1:5000/shop`.',
          hint: 'Start at Chrome click, pass through HTTP POST, Flask check, SQLite transaction, HTTP Response, and finish at the updated screen.',
          solutionLang: 'text',
          solutionCode: [
            '1. User clicks "Buy Burger" button in the browser (Client).',
            '2. Browser sends HTTP POST /items/1/buy to 127.0.0.1:5000.',
            '3. Flask matches the URL and runs buy_item(1).',
            '4. Flask runs SQLite queries inside a transaction (check coins & stock, insert sale).',
            '5. Flask sends back an HTTP Response (302 redirect or 200 HTML fragment).',
            '6. Browser updates the screen with the new coin balance and stock count.'
          ].join('\n')
        },
        recap: [
          'Every real web app has three layers: **Browser (Client)** -> **Backend Server (Flask)** -> **Database (SQLite)**.',
          'The backend exists so untrusted browsers never touch your database or business rules directly.',
          '`127.0.0.1:5000` (or `localhost:5000`) means your own computer, door number `5000`.',
          '`print()` logs to your terminal; `return` actually replies to the browser.'
        ],
        quiz: [
          {
            question: 'Why must a browser talk to a Flask backend instead of opening school_shop.db directly?',
            options: [
              'SQLite cannot store text',
              'Anyone can inspect/modify client code, so the backend enforces rules and protects the database file',
              'Browsers can only read PNG images'
            ],
            correctIndex: 1,
            explanation: 'Never trust the client. Only your backend server checks passwords, coins, roles, and stock safely before touching SQLite.'
          },
          {
            question: 'What does ":5000" represent in http://127.0.0.1:5000/shop?',
            options: [
              'The number of users allowed online',
              'The TCP port number identifying which program on that computer should receive the request',
              'The SQLite version number'
            ],
            correctIndex: 1,
            explanation: 'One computer can run many servers at once (web, database, chat). The port directs each request to the right listening program.'
          },
          {
            question: 'What happens if a Flask view only calls print("Saved") and has no return statement?',
            options: [
              'The browser automatically displays "Saved"',
              'Flask raises a TypeError because every HTTP request needs a returned response',
              'SQLite deletes the table'
            ],
            correctIndex: 1,
            explanation: 'Every Flask view function must return a valid HTTP response (string, HTML, redirect, or JSON).'
          }
        ]
      },

      {
        id: 'be-02',
        phase: 'backend',
        title: 'Anatomy of a URL, HTTP Requests & Responses',
        summary: 'Decode every piece of a URL, read raw HTTP request/response envelopes, and master GET/POST/PUT/DELETE plus status code families.',
        stackBadges: ['URLs', 'HTTP', 'Status Codes'],
        problem: {
          heading: 'Stop Treating URLs & Status Codes Like Magic Strings',
          paragraphs: [
            'Most beginners copy-paste `request.args.get("q")` or `return "Not found", 404` without truly seeing what travels over the wire. When something breaks — a search returns empty, a form returns `405`, or a link goes to the wrong page — debugging feels like guessing.',
            'Once you know the exact 5 parts of a URL and the 3 parts of every HTTP message (start line, headers, body), every Flask line becomes completely transparent.'
          ]
        },
        analogy: {
          title: 'Mailing a Sealed Letter',
          paragraphs: [
            'An **HTTP Request** is like sending a letter: the **Method** (`GET`, `POST`) says what you want done, the **Path** (`/shop`) is the department name, **Headers** are labels on the envelope (language, cookie, content type), and the **Body** is the form paper folded inside.',
            'The **HTTP Response** is the reply envelope: the **Status Code** (`200`, `404`, `500`) stamps the result right on the front so the browser immediately knows whether things succeeded, redirected, or failed.'
          ]
        },
        diagramId: 'be-02',
        syntax: {
          intro: 'Read query parameters after `?` using `request.args.get()`, read form submissions from the POST body using `request.form.get()`, and always return the right status code.',
          blocks: [
            {
              lang: 'text',
              label: 'What actually travels over the wire (HTTP Envelope)',
              code: [
                '--- REQUEST (Browser -> Flask) ---',
                'GET /search?q=burger HTTP/1.1',
                'Host: 127.0.0.1:5000',
                'Accept: text/html',
                '',
                '--- RESPONSE (Flask -> Browser) ---',
                'HTTP/1.1 200 OK',
                'Content-Type: text/html; charset=utf-8',
                '',
                '<h1>Results for burger</h1>'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'HTTP Methods & Status Code Families',
            headers: ['Code / Verb', 'Meaning', 'When You Use It'],
            rows: [
              ['GET', 'Ask for data (safe, read-only)', 'Open /shop, run /search?q=pen'],
              ['POST', 'Send data to create/change something', 'Submit form, buy item, log in'],
              ['PUT / PATCH', 'Replace or partially update a record', 'Edit item price in an API'],
              ['DELETE', 'Remove a record', 'Delete a draft or pending request'],
              ['2xx (200, 201)', 'Success — request worked', '200 OK, 201 Created'],
              ['3xx (302)', 'Redirect — go look at this other URL', 'After POST, send user to /shop'],
              ['4xx (400, 403, 404, 405)', 'Client mistake — bad input, auth, missing URL', '404 no item, 405 wrong verb'],
              ['5xx (500)', 'Server crash — bug in your Python/SQL', 'Unhandled exception on backend']
            ]
          },
          compare: {
            beforeTitle: 'Query String (?q=pen) — Visible in URL',
            beforeLang: 'python',
            beforeCode: [
              '# URL: /search?q=pen',
              '@app.route("/search")',
              'def search():',
              '    q = request.args.get("q", "")',
              '    return f"Searching: {q}"'
            ].join('\n'),
            afterTitle: 'POST Body (form data) — Inside Envelope',
            afterLang: 'python',
            afterCode: [
              '# Hidden inside HTTP request body',
              '@app.route("/items", methods=["POST"])',
              'def create_item():',
              '    name = request.form.get("name", "")',
              '    return f"Created {name}", 201'
            ].join('\n')
          }
        },
        example: {
          title: 'Reading Query Params & Returning Honest Status Codes',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask, request',
                '',
                'app = Flask(__name__)',
                '',
                'MENU = {"burger": 30, "tea": 10, "pen": 15}',
                '',
                '@app.route("/search")',
                'def search():',
                '    query = request.args.get("q", "").strip().lower()',
                '    if not query:',
                '        return "Please pass ?q=item_name", 400',
                '    if query not in MENU:',
                '        return f"{query} not found", 404',
                '    return f"{query}: {MENU[query]} coins", 200',
                '',
                '@app.route("/items", methods=["POST"])',
                'def add_item():',
                '    return "Item created", 201'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'request.args.get("q", "")', text: 'Reads the value of ?q=... from the URL query string, safely falling back to "" if missing.' },
            { code: 'return "Please pass ?q=...", 400', text: '400 Bad Request tells the caller they forgot required input.' },
            { code: 'return f"{query} not found", 404', text: '404 Not Found means the item or page does not exist.' },
            { code: 'return "Item created", 201', text: '201 Created is the standard success code when a POST creates something new.' }
          ],
          expectedOutput: {
            caption: 'HTTP Inspector Results',
            output: 'GET /search?q=burger -> 200 OK | burger: 30 coins\nGET /search?q=pizza  -> 404 Not Found | pizza not found\nGET /search          -> 400 Bad Request | Please pass ?q=item_name\nPOST /items          -> 201 Created | Item created'
          }
        },
        steps: [
          {
            id: 'be-02-s1',
            title: 'Read a URL query parameter (?q=)',
            goal: 'Complete `/search` so it reads `q` from `request.args.get("q", "all")` and returns `f"Search: {query}"`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/search")',
              'def search():',
              '    # Read ?q= with default "all" using request.args.get',
              '    query = "all"',
              '    return f"Search: {query}"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/search")',
              'def search():',
              '    query = request.args.get("q", "all")',
              '    return f"Search: {query}"'
            ].join('\n'),
            hint: 'Replace `query = "all"` with `query = request.args.get("q", "all")`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/search?q=burger',
              quickRequests: [
                { method: 'GET', path: '/search?q=burger' },
                { method: 'GET', path: '/search' }
              ]
            },
            checks: [
              { label: 'GET /search?q=burger returns Search: burger', type: 'flaskBodyContains', method: 'GET', path: '/search?q=burger', text: 'Search: burger' },
              { label: 'GET /search (no query) defaults to Search: all', type: 'flaskBodyContains', method: 'GET', path: '/search', text: 'Search: all' }
            ]
          },
          {
            id: 'be-02-s2',
            title: 'Accept POST /items and return 201 Created',
            goal: 'Add `POST /items` returning `"Item created", 201` so creating data uses the right HTTP verb and status code.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items")',
              'def list_items():',
              '    return "Burger, Tea, Pen", 200',
              '',
              '# Add POST /items returning "Item created", 201 below'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/items")',
              'def list_items():',
              '    return "Burger, Tea, Pen", 200',
              '',
              '@app.route("/items", methods=["POST"])',
              'def create_item():',
              '    return "Item created", 201'
            ].join('\n'),
            hint: 'Decorate a new function `create_item()` with `@app.route("/items", methods=["POST"])`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/items',
              quickRequests: [
                { method: 'POST', path: '/items' },
                { method: 'GET', path: '/items' }
              ]
            },
            checks: [
              { label: 'POST /items returns HTTP 201', type: 'flaskStatus', method: 'POST', path: '/items', expected: 201 },
              { label: 'GET /items still returns HTTP 200', type: 'flaskStatus', method: 'GET', path: '/items', expected: 200 }
            ]
          },
          {
            id: 'be-02-s3',
            title: 'Return 404 when a requested item does not exist',
            goal: 'Update `/price` so known items (`burger`, `tea`) return `200`, while unknown items return `"Not found", 404`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/price")',
              'def get_price():',
              '    item = request.args.get("item", "")',
              '    if item == "burger":',
              '        return "30 coins", 200',
              '    if item == "tea":',
              '        return "10 coins", 200',
              '    # Fix status code below to 404',
              '    return "Not found", 200'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/price")',
              'def get_price():',
              '    item = request.args.get("item", "")',
              '    if item == "burger":',
              '        return "30 coins", 200',
              '    if item == "tea":',
              '        return "10 coins", 200',
              '    return "Not found", 404'
            ].join('\n'),
            hint: 'Change the final line to `return "Not found", 404`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/price?item=pizza',
              quickRequests: [
                { method: 'GET', path: '/price?item=burger' },
                { method: 'GET', path: '/price?item=pizza' }
              ]
            },
            checks: [
              { label: 'GET /price?item=pizza returns HTTP 404', type: 'flaskStatus', method: 'GET', path: '/price?item=pizza', expected: 404 },
              { label: 'GET /price?item=burger returns HTTP 200', type: 'flaskStatus', method: 'GET', path: '/price?item=burger', expected: 200 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Putting passwords inside URL query strings',
            wrongLang: 'text',
            wrongCode: 'GET /login?user=rafi&password=secret123',
            symptom: 'Passwords leak in browser history, Wi-Fi logs, server logs, and shoulder-surfing screenshots.',
            fixedLang: 'text',
            fixedCode: 'POST /login  (credentials inside request body over HTTPS)',
            why: 'Query strings are for non-sensitive filters (`?q=pen&page=2`). Secrets and logins always belong in a POST body.'
          },
          {
            title: 'Returning 200 OK for errors',
            wrongLang: 'python',
            wrongCode: 'return "Error: item not found", 200',
            symptom: 'HTMX, browsers, and monitoring tools think the request succeeded.',
            fixedLang: 'python',
            fixedCode: 'return "Error: item not found", 404',
            why: 'Status codes are machine-readable signals. Returning 404/403/400/409 lets frontend code react properly.'
          },
          {
            title: 'Confusing request.args and request.form',
            wrongLang: 'python',
            wrongCode: '# URL is /search?q=tea\nq = request.form.get("q")  # Always None!',
            symptom: 'Search always comes back empty even though ?q=tea is right in the URL bar.',
            fixedLang: 'python',
            fixedCode: 'q = request.args.get("q", "")',
            why: '`request.args` reads `?key=value` from the URL; `request.form` reads fields sent inside a POST form body.'
          }
        ],
        practice: {
          title: 'Label Every Part of a Real URL',
          prompt: 'Break down `https://schoolshop.edu:443/shop?category=canteen&sort=price` into its 5 URL parts.',
          hint: 'Look for scheme, host, port, path, and query string.',
          solutionLang: 'text',
          solutionCode: [
            'Scheme (Protocol): https',
            'Host (Domain):     schoolshop.edu',
            'Port:              443 (default HTTPS port)',
            'Path:              /shop',
            'Query String:      category=canteen&sort=price'
          ].join('\n')
        },
        recap: [
          'A URL has 5 parts: **scheme** (`http`), **host** (`127.0.0.1`), **port** (`5000`), **path** (`/shop`), and **query** (`?q=tea`).',
          'Read URL `?key=val` with `request.args.get()`; read POST form fields with `request.form.get()`.',
          'Remember status families: **2xx** OK, **3xx** Redirect, **4xx** Client error, **5xx** Server crash.',
          'Never send passwords or state changes via `GET` query strings.'
        ],
        quiz: [
          {
            question: 'Which Flask object holds values from `?q=notebook&sort=price` in the URL?',
            options: ['request.form', 'request.args', 'session'],
            correctIndex: 1,
            explanation: '`request.args` parses URL query parameters after `?`. `request.form` is for POST form bodies.'
          },
          {
            question: 'Which status code family signals a bug or crash inside your Python backend code?',
            options: ['2xx', '4xx', '5xx'],
            correctIndex: 2,
            explanation: '5xx (like 500 Internal Server Error) means the server threw an unhandled error.'
          },
          {
            question: 'What is the clearest status code to return when a POST request successfully creates a new item?',
            options: ['201 Created', '302 Found', '404 Not Found'],
            correctIndex: 0,
            explanation: '201 Created communicates both success and that a new resource was saved.'
          }
        ]
      },

      {
        id: 'be-03',
        phase: 'backend',
        title: 'How Routing Works & What Flask Actually Does',
        summary: 'See how Flask matches incoming URLs to Python functions, captures dynamic parameters like <name>, and organizes project folders.',
        stackBadges: ['Flask', 'URL Map', 'Folders'],
        problem: {
          heading: 'What Problem Does Flask Actually Solve?',
          paragraphs: [
            'Without a framework like Flask, you would have to write dozens of lines of low-level socket code just to parse raw HTTP text, split headers, decode URLs, figure out which function should run, and format a valid byte response.',
            'Flask does all that plumbing for you automatically. You simply declare a **route table (URL Map)** using `@app.route(...)` decorators, and organize HTML files inside `templates/` and CSS/JS/images inside `static/`.'
          ]
        },
        analogy: {
          title: 'A School Receptionist With a Routing Directory',
          paragraphs: [
            'Think of Flask\'s internal **URL Map** as a reception directory: `GET /about` → `about_page()`, `GET /greet/<name>` → `greet(name)`, `POST /notes` → `create_note()`.',
            'When a request arrives, Flask scans the directory from most specific match to dynamic pattern, pulls out variables like `<name>` or `<int:item_id>`, calls your Python function, and wraps whatever you `return` into a proper HTTP response.'
          ]
        },
        diagramId: 'be-03',
        syntax: {
          intro: 'Static routes match one exact path; dynamic routes capture parts of the URL right into your Python function arguments.',
          blocks: [
            {
              lang: 'python',
              label: 'Static, dynamic, and method-split Flask routes',
              code: [
                '@app.route("/about")',
                'def about():',
                '    return "<h1>About School Shop</h1>"',
                '',
                '@app.route("/greet/<name>")',
                'def greet(name):',
                '    return f"Hello, {name}!"',
                '',
                '@app.route("/items/<int:item_id>")',
                'def item_detail(item_id):',
                '    return f"Viewing item #{item_id}"'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Standard Flask Project Folder Layout',
            headers: ['File / Folder', 'What Lives Inside', 'Rule to Remember'],
            rows: [
              ['app.py', 'Main Flask app, routes, startup logic', 'One unique function name per route'],
              ['templates/', 'HTML files rendered with Jinja2', 'Flask looks here automatically'],
              ['static/', 'CSS, JavaScript, icons, images', 'Served directly at /static/...'],
              ['school_shop.db', 'SQLite database file on disk', 'Never put inside static/!'],
              ['<name>', 'Dynamic text segment in a URL', 'Passed as Python str argument'],
              ['<int:item_id>', 'Dynamic positive integer in a URL', 'Non-integers auto-return 404']
            ]
          },
          compare: {
            beforeTitle: 'Hardcoding 100 Separate Routes',
            beforeLang: 'python',
            beforeCode: [
              '@app.route("/items/1")\ndef item_1(): return "Item 1"\n',
              '@app.route("/items/2")\ndef item_2(): return "Item 2"\n',
              '# Impossible for 1,000 items!'
            ].join('\n'),
            afterTitle: 'One Dynamic Route Handles All IDs',
            afterLang: 'python',
            afterCode: [
              '@app.route("/items/<int:item_id>")',
              'def item_detail(item_id):',
              '    return f"Item #{item_id}"',
              '# Handles /items/1 .. /items/999999!'
            ].join('\n')
          }
        },
        example: {
          title: 'Static Pages, Dynamic Greeting & Same-Path GET/POST',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask',
                '',
                'app = Flask(__name__)',
                '',
                '@app.route("/about")',
                'def about():',
                '    return "<h1>About Our School Shop</h1>"',
                '',
                '@app.route("/greet/<name>")',
                'def greet(name):',
                '    return f"<h1>Welcome, {name}!</h1>"',
                '',
                '@app.route("/notes", methods=["GET"])',
                'def list_notes():',
                '    return "Notes list", 200',
                '',
                '@app.route("/notes", methods=["POST"])',
                'def add_note():',
                '    return "Note saved", 201'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: '@app.route("/greet/<name>")', text: 'Whatever text appears after /greet/ is passed straight into def greet(name).' },
            { code: 'def list_notes() vs def add_note()', text: 'The SAME path /notes can serve two totally different functions as long as the HTTP methods differ.' },
            { code: 'methods=["POST"]', text: 'Without methods=..., Flask defaults strictly to GET.' }
          ],
          expectedOutput: {
            caption: 'URL Map Dispatch Trace',
            output: 'GET  /about       -> about()      -> 200 OK | <h1>About Our School Shop</h1>\nGET  /greet/Nadia -> greet("Nadia") -> 200 OK | <h1>Welcome, Nadia!</h1>\nGET  /notes       -> list_notes() -> 200 OK | Notes list\nPOST /notes       -> add_note()   -> 201 Created | Note saved'
          }
        },
        steps: [
          {
            id: 'be-03-s1',
            title: 'Register static /about and /menu routes',
            goal: 'Add a `/menu` route alongside `/about` so both pages map to their own Python functions.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/about")',
              'def about():',
              '    return "<h1>About School Shop</h1>"',
              '',
              '# Add @app.route("/menu") returning "<h1>Daily Menu</h1>"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/about")',
              'def about():',
              '    return "<h1>About School Shop</h1>"',
              '',
              '@app.route("/menu")',
              'def menu():',
              '    return "<h1>Daily Menu</h1>"'
            ].join('\n'),
            hint: 'Add `@app.route("/menu")`, `def menu():`, and `return "<h1>Daily Menu</h1>"`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/menu',
              quickRequests: [
                { method: 'GET', path: '/about' },
                { method: 'GET', path: '/menu' }
              ]
            },
            checks: [
              { label: 'GET /menu returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/menu', expected: 200 },
              { label: 'GET /menu includes Daily Menu', type: 'flaskBodyContains', method: 'GET', path: '/menu', text: 'Daily Menu' },
              { label: 'GET /about still returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/about', expected: 200 }
            ]
          },
          {
            id: 'be-03-s2',
            title: 'Build a dynamic /greet/<name> route',
            goal: 'Add `@app.route("/greet/<name>")` so visiting `/greet/Rafi` returns `Hello, Rafi!`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '# Capture <name> from the URL and return f"Hello, {name}!"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/greet/<name>")',
              'def greet(name):',
              '    return f"Hello, {name}!"'
            ].join('\n'),
            hint: 'Make sure the parameter name in `def greet(name):` matches `<name>` inside the route.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/greet/Rafi',
              quickRequests: [
                { method: 'GET', path: '/greet/Rafi' },
                { method: 'GET', path: '/greet/Nadia' }
              ]
            },
            checks: [
              { label: 'GET /greet/Rafi returns Hello, Rafi!', type: 'flaskBodyContains', method: 'GET', path: '/greet/Rafi', text: 'Hello, Rafi!' },
              { label: 'GET /greet/Nadia returns Hello, Nadia!', type: 'flaskBodyContains', method: 'GET', path: '/greet/Nadia', text: 'Hello, Nadia!' }
            ]
          },
          {
            id: 'be-03-s3',
            title: 'Split GET /notes and POST /notes cleanly',
            goal: 'Keep `GET /notes` returning the list (`200`), and add `POST /notes` returning `"Note saved", 201`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/notes", methods=["GET"])',
              'def list_notes():',
              '    return "Notes list", 200',
              '',
              '# Add POST /notes with a unique function name returning "Note saved", 201'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/notes", methods=["GET"])',
              'def list_notes():',
              '    return "Notes list", 200',
              '',
              '@app.route("/notes", methods=["POST"])',
              'def add_note():',
              '    return "Note saved", 201'
            ].join('\n'),
            hint: 'Use a separate function name like `def add_note():` with `@app.route("/notes", methods=["POST"])`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/notes',
              quickRequests: [
                { method: 'GET', path: '/notes' },
                { method: 'POST', path: '/notes' }
              ]
            },
            checks: [
              { label: 'GET /notes returns HTTP 200', type: 'flaskStatus', method: 'GET', path: '/notes', expected: 200 },
              { label: 'POST /notes returns HTTP 201', type: 'flaskStatus', method: 'POST', path: '/notes', expected: 201 },
              { label: 'POST /notes returns Note saved', type: 'flaskBodyContains', method: 'POST', path: '/notes', text: 'Note saved' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Mismatched parameter name between route and function',
            wrongLang: 'python',
            wrongCode: '@app.route("/greet/<username>")\ndef greet(name):\n    return name',
            symptom: 'TypeError: greet() got an unexpected keyword argument "username".',
            fixedLang: 'python',
            fixedCode: '@app.route("/greet/<username>")\ndef greet(username):\n    return username',
            why: 'Flask passes URL variables by keyword name, so the placeholder name and Python parameter name must match identically.'
          },
          {
            title: 'Putting school_shop.db inside static/',
            wrongLang: 'text',
            wrongCode: 'project/static/school_shop.db',
            symptom: 'Anyone can visit /static/school_shop.db and download your entire database!',
            fixedLang: 'text',
            fixedCode: 'project/school_shop.db  (or project/instance/school_shop.db)',
            why: 'Every file inside `static/` is publicly downloadable by anyone on the internet. Only CSS, JS, and public images belong there.'
          },
          {
            title: 'Using the same Python function name for GET and POST routes',
            wrongLang: 'python',
            wrongCode: '@app.route("/notes", methods=["GET"])\ndef notes(): return "list"\n@app.route("/notes", methods=["POST"])\ndef notes(): return "saved"',
            symptom: 'AssertionError: View function mapping is overwriting an existing endpoint function: notes',
            fixedLang: 'python',
            fixedCode: 'def list_notes(): ...\ndef add_note(): ...',
            why: 'Endpoint names must be unique across your Flask app.'
          }
        ],
        practice: {
          title: 'Plan a Tiny Blog Folder & Route Tree',
          prompt: 'List the folders/files and 3 Flask routes you would create for a tiny personal blog (home page, single post by numeric ID, submit comment).',
          hint: 'Use `templates/`, `static/`, a dynamic `<int:post_id>` route, and `POST` for comments.',
          solutionLang: 'text',
          solutionCode: [
            'Folders: app.py, blog.db, templates/ (base.html, home.html, post.html), static/ (style.css)',
            'GET  /                         -> home()',
            'GET  /posts/<int:post_id>      -> show_post(post_id)',
            'POST /posts/<int:post_id>/comment -> add_comment(post_id)'
          ].join('\n')
        },
        recap: [
          'Flask handles raw HTTP parsing and dispatches requests through a **URL Map**.',
          'Use `<name>` or `<int:item_id>` for dynamic URLs instead of copy-pasting routes.',
          '`templates/` holds private Jinja2 HTML blueprints; `static/` holds public CSS/JS/images; **never** put `.db` files in `static/`.',
          'Same URL path can cleanly support both `GET` and `POST` with two differently named functions.'
        ],
        quiz: [
          {
            question: 'What happens when a visitor requests /items/abc on @app.route("/items/<int:item_id>")?',
            options: ['Flask passes "abc" as a string', 'Flask automatically returns 404 Not Found', 'Flask converts "abc" to 0'],
            correctIndex: 1,
            explanation: 'The `<int:...>` converter strictly requires a non-negative integer, rejecting "abc" with 404 automatically.'
          },
          {
            question: 'Which folder in a Flask project is publicly downloadable by anyone who knows the filename?',
            options: ['templates/', 'static/', 'The folder containing app.py'],
            correctIndex: 1,
            explanation: 'Everything in `static/` is served directly as a public file — never store secrets or `.db` files there.'
          },
          {
            question: 'Why must you name GET /notes and POST /notes view functions differently (list_notes vs add_note)?',
            options: ['Python forbids two functions inside one file', 'Flask registers each route under its function name (endpoint), which must be unique', 'SQLite requires different names'],
            correctIndex: 1,
            explanation: 'Two decorators with the exact same function name collide and raise an AssertionError at startup.'
          }
        ]
      },

      {
        id: 'be-04',
        phase: 'backend',
        title: 'Headers, Cookies, Stateless HTTP & JSON vs HTML',
        summary: 'Learn why HTTP forgets you after every reply, how cookies & Flask session remember logins, and when to send JSON instead of HTML.',
        stackBadges: ['Cookies', 'Sessions', 'JSON API'],
        problem: {
          heading: 'If HTTP Forgets Everything, How Does Login Work?',
          paragraphs: [
            'By design, HTTP is **stateless**: the instant Flask sends back a page, the connection closes and Flask forgets who you were. If you visit `/login` and then click `/shop`, HTTP treats both clicks like two complete strangers.',
            'To solve this, browsers and servers exchange tiny key-value notes called **Cookies** via HTTP headers (`Set-Cookie` → `Cookie`). Flask wraps this safely inside `session["user"]`, digitally signed so nobody can forge their identity.'
          ]
        },
        analogy: {
          title: 'A Wristband at a School Fair',
          paragraphs: [
            'When you verify your student ID at the entrance (`POST /login`), the staff puts a tamper-proof **wristband** on you (`Set-Cookie: session=...`).',
            'At every food stall afterward (`GET /shop`, `POST /buy`), you do not show your password again — your browser automatically shows the wristband (`Cookie: session=...`). And if a mobile app visits instead of a browser, Flask can hand it structured **JSON** data (`jsonify()`) instead of an HTML webpage.'
          ]
        },
        diagramId: 'be-04',
        syntax: {
          intro: 'Headers describe metadata about every request/response. `session` persists per-user info across clicks via signed cookies, and `jsonify()` returns structured JSON data.',
          blocks: [
            {
              lang: 'python',
              label: 'Remembering a user with session & returning JSON',
              code: [
                'from flask import Flask, jsonify, session',
                '',
                'app = Flask(__name__)',
                'app.secret_key = "change-me-in-production"',
                '',
                '@app.route("/api/info")',
                'def api_info():',
                '    return jsonify({"app": "School Shop", "version": 1})',
                '',
                '@app.route("/whoami")',
                'def whoami():',
                '    user = session.get("user", "guest")',
                '    return f"Logged in as: {user}"'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Key HTTP Headers & Response Formats',
            headers: ['Header / Tool', 'Direction', 'What It Does'],
            rows: [
              ['Content-Type', 'Server -> Browser', 'Tells browser if body is text/html or application/json'],
              ['Set-Cookie', 'Server -> Browser', 'Asks browser to store a cookie (like Flask session)'],
              ['Cookie', 'Browser -> Server', 'Sent back automatically on every next request'],
              ['Location', 'Server -> Browser', 'Destination URL paired with 302 redirect'],
              ['HX-Request: true', 'HTMX -> Server', 'Signals request wants a small HTML snippet, not full page'],
              ['jsonify({...})', 'Flask Helper', 'Turns Python dict/list into JSON + proper Content-Type']
            ]
          },
          compare: {
            beforeTitle: 'HTML Response (For Browsers)',
            beforeLang: 'python',
            beforeCode: [
              '@app.route("/menu")',
              'def menu():',
              '    return "<h1>Menu</h1><p>Burger: 30</p>"',
              '# Content-Type: text/html'
            ].join('\n'),
            afterTitle: 'JSON Response (For Apps / JS fetch)',
            afterLang: 'python',
            afterCode: [
              '@app.route("/api/menu")',
              'def api_menu():',
              '    return jsonify({"item": "Burger", "price": 30})',
              '# Content-Type: application/json'
            ].join('\n')
          }
        },
        example: {
          title: 'Branching HTML vs JSON and Saving Session State',
          files: [
            {
              filename: 'app.py',
              lang: 'python',
              code: [
                'from flask import Flask, jsonify, request, session',
                '',
                'app = Flask(__name__)',
                'app.secret_key = "dev-secret-key"',
                '',
                '@app.route("/api/info")',
                'def api_info():',
                '    return jsonify({"app": "School Shop", "version": 1})',
                '',
                '@app.route("/menu")',
                'def menu():',
                '    fmt = request.args.get("format", "html")',
                '    if fmt == "json":',
                '        return jsonify({"featured": "Burger", "price": 30})',
                '    return "<h1>Burger — 30 coins</h1>"',
                '',
                '@app.route("/login/<name>", methods=["POST"])',
                'def login(name):',
                '    session["user"] = name',
                '    return f"Welcome, {name}!"',
                '',
                '@app.route("/whoami")',
                'def whoami():',
                '    return f"User: {session.get(\'user\', \'guest\')}"'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'app.secret_key = "..."', text: 'Signs the session cookie cryptographically so users cannot edit their cookie to impersonate an admin.' },
            { code: 'jsonify({...})', text: 'Serializes a Python dictionary to JSON text and attaches Content-Type: application/json.' },
            { code: 'session["user"] = name', text: 'Saves the logged-in username into the signed cookie returned via Set-Cookie.' },
            { code: 'session.get("user", "guest")', text: 'Reads the cookie safely without crashing with KeyError if the visitor is logged out.' }
          ],
          expectedOutput: {
            caption: 'Stateless Request vs Signed Session Cookie',
            output: 'GET  /whoami              -> 200 OK | User: guest\nPOST /login/Rafi          -> 200 OK | Set-Cookie: session=... | Welcome, Rafi!\nGET  /whoami (w/ cookie)  -> 200 OK | User: Rafi\nGET  /api/info            -> 200 OK | {"app":"School Shop","version":1}'
          }
        },
        steps: [
          {
            id: 'be-04-s1',
            title: 'Return structured JSON with jsonify()',
            goal: 'Add `GET /api/info` returning `jsonify({"app": "School Shop", "version": 1})` so mobile apps or scripts can read your backend data.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, jsonify',
              '',
              'app = Flask(__name__)',
              '',
              '# Add @app.route("/api/info") returning jsonify({"app": "School Shop", "version": 1})'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, jsonify',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/api/info")',
              'def api_info():',
              '    return jsonify({"app": "School Shop", "version": 1})'
            ].join('\n'),
            hint: 'Return `jsonify({"app": "School Shop", "version": 1})` inside `def api_info():`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/api/info',
              quickRequests: [
                { method: 'GET', path: '/api/info' }
              ]
            },
            checks: [
              { label: 'GET /api/info returns HTTP 200 OK', type: 'flaskStatus', method: 'GET', path: '/api/info', expected: 200 },
              { label: 'JSON body contains School Shop', type: 'flaskBodyContains', method: 'GET', path: '/api/info', text: 'School Shop' },
              { label: 'Uses jsonify() helper', type: 'codeMatches', pattern: 'jsonify\\(' }
            ]
          },
          {
            id: 'be-04-s2',
            title: 'Branch one route between HTML and JSON',
            goal: 'Update `/menu` so `?format=json` returns `jsonify({"featured": "Burger", "price": 30})`, while default visits return HTML.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, jsonify, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/menu")',
              'def menu():',
              '    fmt = request.args.get("format", "html")',
              '    # If fmt == "json", return jsonify({"featured": "Burger", "price": 30})',
              '    return "<h1>Burger - 30 coins</h1>"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, jsonify, request',
              '',
              'app = Flask(__name__)',
              '',
              '@app.route("/menu")',
              'def menu():',
              '    fmt = request.args.get("format", "html")',
              '    if fmt == "json":',
              '        return jsonify({"featured": "Burger", "price": 30})',
              '    return "<h1>Burger - 30 coins</h1>"'
            ].join('\n'),
            hint: 'Add `if fmt == "json":` right before returning `jsonify(...)`.',
            labConfig: {
              defaultMethod: 'GET',
              defaultPath: '/menu?format=json',
              quickRequests: [
                { method: 'GET', path: '/menu' },
                { method: 'GET', path: '/menu?format=json' }
              ]
            },
            checks: [
              { label: 'GET /menu returns HTML heading', type: 'flaskBodyContains', method: 'GET', path: '/menu', text: '<h1>Burger' },
              { label: 'GET /menu?format=json returns JSON object', type: 'flaskBodyContains', method: 'GET', path: '/menu?format=json', text: '"featured"' }
            ]
          },
          {
            id: 'be-04-s3',
            title: 'Remember the user with Flask session',
            goal: 'Finish `POST /login/<name>` to store `session["user"] = name`, and read it safely inside `GET /whoami`.',
            labMode: 'flask-http',
            editorLang: 'python',
            fileLabel: 'app.py',
            starterCode: [
              'from flask import Flask, session',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login/<name>", methods=["POST"])',
              'def login(name):',
              '    # Save name inside session["user"]',
              '    return f"Logged in as {name}"',
              '',
              '@app.route("/whoami")',
              'def whoami():',
              '    user = session.get("user", "guest")',
              '    return f"User: {user}"'
            ].join('\n'),
            solutionCode: [
              'from flask import Flask, session',
              '',
              'app = Flask(__name__)',
              'app.secret_key = "dev-secret"',
              '',
              '@app.route("/login/<name>", methods=["POST"])',
              'def login(name):',
              '    session["user"] = name',
              '    return f"Logged in as {name}"',
              '',
              '@app.route("/whoami")',
              'def whoami():',
              '    user = session.get("user", "guest")',
              '    return f"User: {user}"'
            ].join('\n'),
            hint: 'Add `session["user"] = name` inside `login(name)`.',
            labConfig: {
              defaultMethod: 'POST',
              defaultPath: '/login/Rafi',
              quickRequests: [
                { method: 'GET', path: '/whoami' },
                { method: 'POST', path: '/login/Rafi' },
                { method: 'GET', path: '/whoami' }
              ]
            },
            checks: [
              { label: 'POST /login/Rafi returns HTTP 200', type: 'flaskStatus', method: 'POST', path: '/login/Rafi', expected: 200 },
              { label: 'Saves name into session["user"]', type: 'codeMatches', pattern: 'session\\[["\']user["\']\\]\\s*=' },
              { label: 'GET /whoami reads session safely', type: 'flaskBodyContains', method: 'GET', path: '/whoami', text: 'User:' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Storing passwords or huge objects inside Flask session',
            wrongLang: 'python',
            wrongCode: 'session["password"] = password\nsession["all_items"] = huge_list',
            symptom: 'Cookies are base64-encoded (readable by anyone!) and capped around 4 KB, so large data gets dropped.',
            fixedLang: 'python',
            fixedCode: 'session["user_id"] = user["id"]  # Only tiny IDs!',
            why: 'Flask signs session cookies so they cannot be **tampered with**, NOT encrypted so they are hidden. Store only `user_id` or tiny flags.'
          },
          {
            title: 'Forgetting app.secret_key when using session',
            wrongLang: 'python',
            wrongCode: 'app = Flask(__name__)\n# No secret_key set!\nsession["user"] = "Rafi"',
            symptom: 'RuntimeError: The session is unavailable because no secret key was set.',
            fixedLang: 'python',
            fixedCode: 'app.secret_key = os.environ.get("SECRET_KEY", "dev-only-secret")',
            why: 'Without a secret key, Flask cannot sign cookies against forgery.'
          },
          {
            title: 'Returning raw Python dict with wrong expectation on older code',
            wrongLang: 'python',
            wrongCode: 'return json.dumps({"ok": True})  # Content-Type stays text/html!',
            symptom: 'Frontends expecting JSON may treat the reply as plain HTML text.',
            fixedLang: 'python',
            fixedCode: 'return jsonify({"ok": True})  # Sets application/json header',
            why: '`jsonify()` guarantees valid JSON formatting **and** the proper `Content-Type: application/json` header.'
          }
        ],
        practice: {
          title: 'Add a Logout Route Clearing Session',
          prompt: 'Write a `POST /logout` route that wipes the current user\'s session cookie and confirms `"Logged out"`.',
          hint: 'Use `session.clear()` inside a `POST` route.',
          solutionLang: 'python',
          solutionCode: [
            '@app.route("/logout", methods=["POST"])',
            'def logout():',
            '    session.clear()',
            '    return "Logged out", 200'
          ].join('\n')
        },
        recap: [
          'HTTP is **stateless** — every request starts fresh unless the client sends back a **Cookie**.',
          'Flask `session` stores tiny signed values (like `user_id`) in a cookie using `app.secret_key`.',
          'Signed does **not** mean secret — never put passwords or secrets inside `session`.',
          'Return **HTML** for browsers/HTMX, and **JSON** (`jsonify()`) for APIs, mobile apps, and scripts.'
        ],
        quiz: [
          {
            question: 'Why does HTTP need cookies or sessions for logged-in apps?',
            options: [
              'HTTP forgets every client as soon as the response finishes (stateless)',
              'HTML cannot render links without cookies',
              'SQLite disconnects unless a cookie exists'
            ],
            correctIndex: 0,
            explanation: 'Because HTTP is stateless, the browser sends back its signed cookie on every next click to prove who is logged in.'
          },
          {
            question: 'What is safe to store inside Flask\'s default cookie-based session?',
            options: ['Plaintext user passwords', 'Small non-secret identifiers like user_id', 'Entire database tables'],
            correctIndex: 1,
            explanation: 'Flask signs session cookies against tampering, but users can decode and read their contents — and cookies have a ~4 KB limit.'
          },
          {
            question: 'What HTTP header does jsonify() automatically set on the response?',
            options: ['Content-Type: application/json', 'Location: /json', 'Set-Cookie: json=true'],
            correctIndex: 0,
            explanation: '`jsonify()` formats JSON and marks `Content-Type: application/json` so clients parse it automatically.'
          }
        ]
      }
    ]
  };
})();
