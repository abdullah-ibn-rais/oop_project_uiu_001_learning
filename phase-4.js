// Phase 4: Relational Integrity, Transactions & Real Business Logic (4 lessons, 12 micro-steps)
// Integrated spiral curriculum: Foreign Keys, JOINs, Atomic Money Flows, Schema Evolution, Deadlines & Live HTMX Boards.
window.STUDY_PHASE_4 = {
  id: 'phase-4',
  number: 4,
  shortTitle: 'Phase 4',
  title: 'Relational Integrity, Transactions & Real Business Logic',
  tagline: 'Link tables with foreign keys, make every coin move atomic, evolve schemas safely, and run a live work board.',
  lessons: [
    // =========================================================================
    // LESSON 11 — p4-01
    // =========================================================================
    {
      id: 'p4-01',
      phase: 'phase-4',
      title: 'Foreign Keys, JOINs & Designing a sales History Table',
      summary: 'Stop losing purchase history when items are bought. Create a relational sales table with FOREIGN KEY constraints and query across linked tables with INNER JOIN and LEFT JOIN.',
      stackBadges: ['SQLite'],
      problem: {
        heading: 'Our v0 Shop Throws Away Every Sale the Second It Happens',
        paragraphs: [
          'In our original School Shop v0, when a student buys a Burger, we subtract 30 coins from users and subtract 1 from items.stock — and that is it. Tomorrow, if the principal asks "Which item sold the most?" or "What hour is our canteen busiest?", the database has zero memory of any purchase.',
          'Even worse, without FOREIGN KEY rules, a typo could record a sale for item_id = 999 that does not exist, leaving broken orphan records that break dashboards later.'
        ]
      },
      analogy: {
        title: 'A Paper Receipt Book Linked to Your Catalog',
        paragraphs: [
          'Think of users and items as your master ID directory and product shelf. The sales table is the cashier\'s receipt book: every receipt writes down the student_id, item_id, unit_price at the time of purchase, quantity, total_price, and timestamp.',
          'Notice why we store unit_price on the receipt too: if Burger rises from 30 coins to 35 coins next week, last week\'s receipts still accurately show 30 coins. An INNER JOIN stitches receipts back to user and item names on demand; a LEFT JOIN reveals shelf items that never got a single receipt.'
        ]
      },
      diagramId: 'p4-01',
      syntax: {
        intro: 'Enable SQLite foreign keys per connection, declare REFERENCES columns, and combine tables with INNER JOIN or LEFT JOIN.',
        blocks: [
          {
            label: 'SQLite Foreign Keys + sales Schema',
            lang: 'sql',
            code: `PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    shop TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    total_price INTEGER NOT NULL,
    sold_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (item_id) REFERENCES items(id)
);`
          },
          {
            label: 'INNER JOIN vs LEFT JOIN',
            lang: 'sql',
            code: `-- INNER JOIN: only rows that match on BOTH sides
SELECT sales.id, users.username AS buyer, items.name AS item_name, sales.total_price
FROM sales
INNER JOIN users ON sales.student_id = users.id
INNER JOIN items ON sales.item_id = items.id
ORDER BY sales.sold_at DESC;

-- LEFT JOIN: keep EVERY item, even if sales.id is NULL (unsold items!)
SELECT items.name, items.shop, items.stock
FROM items
LEFT JOIN sales ON items.id = sales.item_id
WHERE sales.id IS NULL;`
          }
        ],
        quickTable: {
          title: 'Relational Join & Key Cheat-Sheet',
          headers: ['Clause / Rule', 'What It Guarantees', 'School Shop Use Case'],
          rows: [
            ['PRAGMA foreign_keys = ON', 'SQLite actually enforces REFERENCES on this connection', 'Run right after sqlite3.connect() in get_connection()'],
            ['FOREIGN KEY (item_id) REFERENCES items(id)', 'Blocks inserting a sale for a non-existent item', 'Prevents corrupt analytics and ghost receipts'],
            ['INNER JOIN', 'Returns only matching rows from both tables', 'Show buyer username + item name on each sale'],
            ['LEFT JOIN ... WHERE right.id IS NULL', 'Returns left rows with zero matches on the right', 'Find unsold items sitting on the shelf (Ruler)']
          ]
        },
        compare: {
          beforeTitle: 'Base v0 — No sales table, no history',
          beforeLang: 'python',
          beforeCode: `# v0 only mutated coins and stock
cursor.execute("UPDATE users SET coins = coins - ? WHERE id = ?", (price, student_id))
cursor.execute("UPDATE items SET stock = stock - 1 WHERE id = ?", (item_id,))
# Who bought what? At what hour? Gone forever!`,
          afterTitle: 'Upgraded — Relational sales table + JOIN queries',
          afterLang: 'sql',
          afterCode: `INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)
VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 13:15:00');

SELECT users.username, items.name, sales.total_price
FROM sales
JOIN users ON sales.student_id = users.id
JOIN items ON sales.item_id = items.id;`
        }
      },
      example: {
        title: 'Creating sales in database.py and Joining Receipts for a History Page',
        files: [
          {
            name: 'database.py',
            lang: 'python',
            code: `import sqlite3

def get_connection():
    connection = sqlite3.connect("school_shop.db")
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection

def init_sales_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS sales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                item_id INTEGER NOT NULL,
                shop TEXT NOT NULL,
                unit_price INTEGER NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                total_price INTEGER NOT NULL,
                sold_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id),
                FOREIGN KEY (item_id) REFERENCES items(id)
            )
        """)`
          },
          {
            name: 'recent_sales.sql',
            lang: 'sql',
            code: `SELECT
    sales.id,
    users.username AS student_name,
    items.name AS item_name,
    sales.quantity,
    sales.total_price,
    sales.sold_at
FROM sales
JOIN users ON sales.student_id = users.id
JOIN items ON sales.item_id = items.id
ORDER BY sales.sold_at DESC
LIMIT 5;`
          }
        ],
        lineByLine: [
          { line: 'connection.execute("PRAGMA foreign_keys = ON")', text: 'SQLite leaves foreign key checks OFF by default for backwards compatibility. Always turn it ON inside get_connection().' },
          { line: 'unit_price INTEGER NOT NULL', text: 'Snapshots the price at checkout time so future vendor price edits never rewrite historical revenue.' },
          { line: 'FOREIGN KEY (student_id) REFERENCES users(id)', text: 'Guarantees every sale points to a real user row.' },
          { line: 'JOIN users ON sales.student_id = users.id', text: 'Replaces raw integer IDs like student_id = 2 with readable usernames like rafi.' },
          { line: 'LEFT JOIN sales ... WHERE sales.id IS NULL', text: 'Keeps every item from items and filters down to the ones with zero matching sales.' }
        ],
        expectedOutput: `id | student_name | item_name | quantity | total_price | sold_at
12 | maya         | Burger    | 1        | 30          | 2026-03-04 13:45:00
11 | rafi         | Samosa    | 2        | 30          | 2026-03-04 13:20:00`
      },
      steps: [
        {
          id: 'p4-01-s1',
          title: 'Step 1: Enable Foreign Keys and Log a New Sale',
          goal: 'Turn on PRAGMA foreign_keys = ON, insert one new sale row into sales (student_id=2, item_id=1, shop=\'Canteen\', unit_price=30, quantity=2, total_price=60, sold_at=\'2026-03-05 13:15:00\'), and SELECT it back.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'log_sale.sql',
          starterCode: `-- Enable foreign keys, insert a valid sale for rafi (id=2) buying 2 Burgers (id=1),
-- then SELECT the new row from sales.
SELECT id, student_id, item_id, quantity, total_price
FROM sales
WHERE sold_at = '2026-03-05 13:15:00';`,
          solutionCode: `PRAGMA foreign_keys = ON;

INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)
VALUES (2, 1, 'Canteen', 30, 2, 60, '2026-03-05 13:15:00');

SELECT id, student_id, item_id, quantity, total_price
FROM sales
WHERE sold_at = '2026-03-05 13:15:00';`,
          hint: 'Start with PRAGMA foreign_keys = ON; then run INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at) VALUES (2, 1, \'Canteen\', 30, 2, 60, \'2026-03-05 13:15:00\'); before the SELECT.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'PRAGMA\\s+foreign_keys\\s*=\\s*ON', label: 'Enables PRAGMA foreign_keys = ON' },
            { type: 'codeMatches', pattern: 'INSERT\\s+INTO\\s+sales', label: 'Inserts a new receipt into sales' },
            { type: 'sqlOk', label: 'SQL runs cleanly without errors' },
            { type: 'sqlRowCount', min: 1, max: 1, label: 'Returns the newly inserted sale row' },
            { type: 'sqlCellContains', col: 'total_price', value: '60', label: 'Records total_price = 60 for 2 Burgers' }
          ]
        },
        {
          id: 'p4-01-s2',
          title: 'Step 2: Join sales with users and items',
          goal: 'Write a SELECT query that JOINs sales with users and items to return columns buyer, item_name, quantity, total_price, and sold_at, ordered by sold_at DESC.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'sales_receipts.sql',
          starterCode: `-- Join sales with users (as buyer) and items (as item_name)
SELECT sales.id, sales.student_id, sales.item_id, sales.total_price
FROM sales
ORDER BY sales.sold_at DESC;`,
          solutionCode: `SELECT
    users.username AS buyer,
    items.name AS item_name,
    sales.quantity,
    sales.total_price,
    sales.sold_at
FROM sales
INNER JOIN users ON sales.student_id = users.id
INNER JOIN items ON sales.item_id = items.id
ORDER BY sales.sold_at DESC;`,
          hint: 'Use INNER JOIN users ON sales.student_id = users.id and INNER JOIN items ON sales.item_id = items.id, aliasing users.username AS buyer and items.name AS item_name.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'JOIN\\s+users', label: 'Joins the users table' },
            { type: 'codeMatches', pattern: 'JOIN\\s+items', label: 'Joins the items table' },
            { type: 'sqlOk', label: 'Query executes cleanly' },
            { type: 'sqlHasColumn', column: 'buyer', label: 'Returns buyer column' },
            { type: 'sqlHasColumn', column: 'item_name', label: 'Returns item_name column' },
            { type: 'sqlRowCount', min: 10, label: 'Returns all linked sales receipts' }
          ]
        },
        {
          id: 'p4-01-s3',
          title: 'Step 3: Find Unsold Shelf Items with LEFT JOIN',
          goal: 'Use LEFT JOIN from items to sales with WHERE sales.id IS NULL to discover which product in our shop has zero sales so far.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'unsold_items.sql',
          starterCode: `-- Find every item that has NEVER been purchased using LEFT JOIN
SELECT items.name, items.shop, items.stock
FROM items
ORDER BY items.name ASC;`,
          solutionCode: `SELECT items.name, items.shop, items.stock
FROM items
LEFT JOIN sales ON items.id = sales.item_id
WHERE sales.id IS NULL
ORDER BY items.name ASC;`,
          hint: 'Add LEFT JOIN sales ON items.id = sales.item_id and filter with WHERE sales.id IS NULL.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'LEFT\\s+JOIN\\s+sales', label: 'Uses LEFT JOIN sales' },
            { type: 'codeMatches', pattern: 'sales\\.id\\s+IS\\s+NULL', label: 'Filters unmatched rows with IS NULL' },
            { type: 'sqlOk', label: 'Query runs without errors' },
            { type: 'sqlRowCount', min: 1, max: 1, label: 'Finds the single unsold item' },
            { type: 'sqlCellContains', col: 'name', value: 'Ruler', label: 'Identifies Ruler as unsold' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Forgetting PRAGMA foreign_keys = ON',
          wrongCode: `connection = sqlite3.connect("school_shop.db")
# No PRAGMA! Inserting student_id = 9999 silently succeeds.`,
          symptom: 'SQLite accepts broken IDs even though your CREATE TABLE clearly wrote FOREIGN KEY.',
          fixedCode: `connection = sqlite3.connect("school_shop.db")
connection.execute("PRAGMA foreign_keys = ON")`,
          why: 'SQLite resets foreign_keys to OFF on every new connection. Put the PRAGMA inside your get_connection() helper once.'
        },
        {
          title: 'Using INNER JOIN When Looking for Missing Rows',
          wrongCode: `SELECT items.name FROM items
INNER JOIN sales ON items.id = sales.item_id
WHERE sales.id IS NULL;`,
          symptom: 'Always returns 0 rows, even when Ruler has never been sold.',
          fixedCode: `SELECT items.name FROM items
LEFT JOIN sales ON items.id = sales.item_id
WHERE sales.id IS NULL;`,
          why: 'INNER JOIN drops unmatched items before WHERE ever runs. LEFT JOIN keeps every item and fills missing sales columns with NULL.'
        },
        {
          title: 'Not Snapshotting unit_price in sales',
          wrongCode: `-- Only storing item_id and joining items.price later
SELECT SUM(items.price * sales.quantity) FROM sales JOIN items ON ...`,
          symptom: 'Whenever a vendor updates Burger from 30 to 40 coins, last month\'s revenue magically inflates!',
          fixedCode: `-- Store unit_price & total_price at purchase time
SELECT SUM(sales.total_price) FROM sales;`,
          why: 'Prices change over time. Historical receipts must freeze the price paid on the day of the sale.'
        }
      ],
      practice: {
        title: 'Vendor Sales Feed Query',
        prompt: 'Write a SQL query showing only Canteen sales with buyer username, item name, and total_price, sorted from highest total_price to lowest.',
        hint: 'Join sales with users and items, add WHERE sales.shop = \'Canteen\', and ORDER BY sales.total_price DESC.',
        solutionLang: 'sql',
        solutionCode: `SELECT users.username AS buyer, items.name AS item_name, sales.total_price
FROM sales
INNER JOIN users ON sales.student_id = users.id
INNER JOIN items ON sales.item_id = items.id
WHERE sales.shop = 'Canteen'
ORDER BY sales.total_price DESC;`
      },
      recap: [
        'Always run PRAGMA foreign_keys = ON on every SQLite connection so FOREIGN KEY constraints are enforced.',
        'Store a dedicated sales receipt table with student_id, item_id, unit_price, quantity, total_price, and sold_at.',
        'Use INNER JOIN to combine matching rows across tables; use LEFT JOIN ... WHERE right.id IS NULL to find items with zero activity.',
        'Snapshot unit_price on each sale so future catalog price changes never corrupt past financial reports.'
      ],
      quiz: [
        {
          question: 'Why must you run PRAGMA foreign_keys = ON in get_connection()?',
          options: [
            'Because SQLite disables foreign key enforcement on every new connection by default',
            'Because SQLite deletes tables without it',
            'Because Jinja2 cannot read foreign keys without it'
          ],
          correctIndex: 0,
          explanation: 'SQLite parses FOREIGN KEY syntax in CREATE TABLE, but only enforces it if PRAGMA foreign_keys = ON is executed on that connection.'
        },
        {
          question: 'Which join finds items that have ZERO rows in the sales table?',
          options: [
            'INNER JOIN sales ON items.id = sales.item_id',
            'LEFT JOIN sales ON items.id = sales.item_id WHERE sales.id IS NULL',
            'CROSS JOIN sales'
          ],
          correctIndex: 1,
          explanation: 'LEFT JOIN preserves all rows from items and sets sales columns to NULL when no purchase exists.'
        },
        {
          question: 'Why does sales store unit_price instead of always reading items.price?',
          options: [
            'To make the database file larger',
            'So future price changes do not retroactively alter past revenue totals',
            'Because SQLite cannot join INTEGER columns'
          ],
          correctIndex: 1,
          explanation: 'A receipt must preserve the exact price paid at checkout even if the vendor updates the menu next week.'
        }
      ]
    },

    // =========================================================================
    // LESSON 12 — p4-02
    // =========================================================================
    {
      id: 'p4-02',
      phase: 'phase-4',
      title: 'Atomic Transactions: Money Flows & Live HTMX Admin Approvals',
      summary: 'Wrap multi-step coin transfers in atomic transactions so partial failures roll back completely, guard status transitions against double-clicks, and animate instant HTMX admin approvals.',
      stackBadges: ['SQLite', 'Flask', 'HTMX'],
      problem: {
        heading: 'Half-Finished Transfers and Double-Click Money Glitches',
        paragraphs: [
          'Buying an item runs three separate SQL statements: subtract coins from the student, subtract stock from the item, and insert a receipt into sales. If step 1 succeeds and step 2 crashes (out of stock, power loss, or error), the student loses coins and gets nothing!',
          'Similarly, in our v0 admin panel, if an admin clicks "Approve Topup" twice quickly, both requests read status = "pending" and add 100 coins TWICE — printing free money out of thin air.'
        ]
      },
      analogy: {
        title: 'An Envelope That Either Seals Completely or Tears Up',
        paragraphs: [
          'A database transaction (BEGIN ... COMMIT / ROLLBACK) works like putting all three money-moving steps inside one sealed envelope. Either every single step succeeds and the bank stamps COMMIT, or one step fails and ROLLBACK rewinds the entire database back to the exact state before the request started.',
          'And adding WHERE id = ? AND status = \'pending\' acts like a one-time stamp: only the first click changes the row (cursor.rowcount == 1). Any second click sees cursor.rowcount == 0 and does nothing.'
        ]
      },
      diagramId: 'p4-02',
      syntax: {
        intro: 'Use Python\'s with connection: context manager for automatic COMMIT / ROLLBACK, guard balance checks inside the WHERE clause, and combine HTMX row deletion with hx-swap-oob counter updates.',
        blocks: [
          {
            label: 'Atomic Transaction in Python sqlite3',
            lang: 'python',
            code: `with get_connection() as connection:
    cursor = connection.cursor()
    # 1. Conditional atomic update: only succeeds if still pending!
    cursor.execute(
        "UPDATE topups SET status = 'approved' WHERE id = ? AND status = 'pending'",
        (topup_id,)
    )
    if cursor.rowcount == 0:
        return "Already processed", 409

    # 2. Credit student coins in the SAME transaction
    cursor.execute(
        "UPDATE users SET coins = coins + ? WHERE id = ?",
        (topup["amount"], topup["student_id"])
    )
# Exiting the with-block cleanly runs COMMIT; any exception runs ROLLBACK!`
          },
          {
            label: 'HTMX Row Removal + Out-of-Band Counter Update',
            lang: 'html',
            code: `<!-- Admin approval button deletes this pending row with 0 page reloads -->
<tr id="topup-row-{{ pending_request.id }}">
  <td>{{ pending_request.username }}</td>
  <td>+{{ pending_request.amount }} coins</td>
  <td>
    <button
      hx-post="/admin/topups/{{ pending_request.id }}/approve"
      hx-target="#topup-row-{{ pending_request.id }}"
      hx-swap="delete">
      Approve
    </button>
  </td>
</tr>

<!-- Server response removes the row AND updates the badge via OOB -->
<span id="pending-count" hx-swap-oob="true">{{ remaining_pending }}</span>`
          }
        ],
        quickTable: {
          title: 'Transaction & Concurrency Safety Rules',
          headers: ['Pattern', 'Why It Matters', 'What Happens on Failure'],
          rows: [
            ['with connection:', 'Groups statements into one atomic unit', 'Automatic ROLLBACK if any exception occurs'],
            ['WHERE id = ? AND coins >= ?', 'Atomic balance check inside SQLite', 'rowcount == 0 prevents negative balance'],
            ['WHERE id = ? AND status = \'pending\'', 'Prevents double-approval race conditions', 'Second click sees rowcount == 0 (409 Conflict)'],
            ['hx-swap="delete" + hx-swap-oob="true"', 'Deletes row & updates sidebar/header count together', 'Zero page reloads; instant UI sync']
          ]
        },
        compare: {
          beforeTitle: 'Base v0 — Vulnerable Read-Then-Write',
          beforeLang: 'python',
          beforeCode: `# Unsafe: two clicks both read status == 'pending'!
row = cursor.execute("SELECT * FROM topups WHERE id = ?", (topup_id,)).fetchone()
if row["status"] == "pending":
    cursor.execute("UPDATE users SET coins = coins + ? WHERE id = ?", (row["amount"], row["student_id"]))
    cursor.execute("UPDATE topups SET status = 'approved' WHERE id = ?", (topup_id,))
    connection.commit()`,
          afterTitle: 'Upgraded — Atomic Guard + Rowcount Check',
          afterLang: 'python',
          afterCode: `with connection:
    cursor = connection.execute(
        "UPDATE topups SET status = 'approved' WHERE id = ? AND status = 'pending'",
        (topup_id,)
    )
    if cursor.rowcount == 0:
        return "Already approved", 409
    connection.execute(
        "UPDATE users SET coins = coins + ? WHERE id = ?",
        (topup["amount"], topup["student_id"])
    )`
        }
      },
      example: {
        title: 'Atomic Checkout + Live HTMX Topup Approval Route',
        files: [
          {
            name: 'routes/admin.py',
            lang: 'python',
            code: `@app.post("/admin/topups/<int:topup_id>/approve")
def approve_topup(topup_id):
    if session.get("role") != "admin":
        return "Forbidden", 403

    connection = get_connection()
    topup = connection.execute(
        "SELECT id, student_id, amount FROM topups WHERE id = ?",
        (topup_id,)
    ).fetchone()
    if topup is None:
        return "Topup not found", 404

    with connection:
        cursor = connection.execute(
            "UPDATE topups SET status = 'approved' WHERE id = ? AND status = 'pending'",
            (topup_id,)
        )
        if cursor.rowcount == 0:
            return "Already processed", 409

        connection.execute(
            "UPDATE users SET coins = coins + ? WHERE id = ?",
            (topup["amount"], topup["student_id"])
        )

    remaining = connection.execute(
        "SELECT COUNT(*) FROM topups WHERE status = 'pending'"
    ).fetchone()[0]
    return f'<span id="pending-count" hx-swap-oob="true">{remaining}</span>'`
          }
        ],
        lineByLine: [
          { line: 'if session.get("role") != "admin": return "Forbidden", 403', text: 'Always verify admin permissions on the server before touching money.' },
          { line: 'with connection:', text: 'Opens a transaction; both UPDATE statements commit together or roll back together.' },
          { line: 'WHERE id = ? AND status = \'pending\'', text: 'Claims the topup atomically. Only one request can ever transition pending -> approved.' },
          { line: 'if cursor.rowcount == 0: return "Already processed", 409', text: 'Stops duplicate clicks before any coins are added.' },
          { line: '<span id="pending-count" hx-swap-oob="true">', text: 'Tells HTMX to delete the clicked row (hx-swap="delete") while simultaneously updating the pending badge.' }
        ],
        expectedOutput: `Click #1 -> 200 OK | topup #2 approved | student coins +50 | #topup-row-2 deleted | #pending-count updated to 1 (Full Page Reloads: 0)
Click #2 -> 409 Conflict | "Already processed" | coins untouched`
      },
      steps: [
        {
          id: 'p4-02-s1',
          title: 'Step 1: Run an Atomic Purchase Transaction in SQL',
          goal: 'Wrap a Burger purchase for rafi (id=2, price=30, item_id=1) inside BEGIN ... COMMIT: deduct 30 coins WHERE coins >= 30, reduce Burger stock by 1 WHERE stock >= 1, insert the sale receipt, then SELECT rafi\'s remaining coins.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'atomic_buy.sql',
          starterCode: `-- Wrap all three purchase steps in BEGIN ... COMMIT
UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;
UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;
-- Add INSERT INTO sales here, then COMMIT

SELECT username, coins FROM users WHERE id = 2;`,
          solutionCode: `BEGIN;
UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;
UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;
INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)
VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 13:30:00');
COMMIT;

SELECT username, coins FROM users WHERE id = 2;`,
          hint: 'Start with BEGIN;, include the two guarded UPDATE statements plus INSERT INTO sales (...), end with COMMIT;, then run the final SELECT.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'BEGIN\\s*;', label: 'Starts an explicit transaction with BEGIN;' },
            { type: 'codeMatches', pattern: 'COMMIT\\s*;', label: 'Finalizes transaction with COMMIT;' },
            { type: 'codeMatches', pattern: 'INSERT\\s+INTO\\s+sales', label: 'Logs the receipt in the same transaction' },
            { type: 'sqlOk', label: 'Transaction executes cleanly' },
            { type: 'sqlCellContains', col: 'coins', value: '90', label: 'Rafi coins drop accurately from 120 to 90' }
          ]
        },
        {
          id: 'p4-02-s2',
          title: 'Step 2: Guard Admin Topup Approval Against Double-Clicks',
          goal: 'Complete POST /admin/topups/<int:topup_id>/approve so it updates status=\'approved\' WHERE id = ? AND status = \'pending\', returns 409 if cursor.rowcount == 0, and credits the student\'s coins.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/admin.py',
          starterCode: `from flask import Flask, session
import sqlite3

app = Flask(__name__)

@app.post("/admin/topups/<int:topup_id>/approve")
def approve_topup(topup_id):
    if session.get("role") != "admin":
        return "Forbidden", 403
    connection = get_connection()
    topup = connection.execute(
        "SELECT id, student_id, amount FROM topups WHERE id = ?",
        (topup_id,)
    ).fetchone()
    if topup is None:
        return "Not found", 404
    # Guard the status transition and check cursor.rowcount == 0
    return "Not implemented", 500`,
          solutionCode: `from flask import Flask, session
import sqlite3

app = Flask(__name__)

@app.post("/admin/topups/<int:topup_id>/approve")
def approve_topup(topup_id):
    if session.get("role") != "admin":
        return "Forbidden", 403
    connection = get_connection()
    topup = connection.execute(
        "SELECT id, student_id, amount FROM topups WHERE id = ?",
        (topup_id,)
    ).fetchone()
    if topup is None:
        return "Not found", 404
    cursor = connection.execute(
        "UPDATE topups SET status = 'approved' WHERE id = ? AND status = 'pending'",
        (topup_id,)
    )
    if cursor.rowcount == 0:
        return "Already processed", 409
    connection.execute(
        "UPDATE users SET coins = coins + ? WHERE id = ?",
        (topup["amount"], topup["student_id"])
    )
    connection.commit()
    return f"Approved +{topup['amount']} coins", 200`,
          hint: 'Run UPDATE topups SET status = \'approved\' WHERE id = ? AND status = \'pending\', return ("Already processed", 409) when cursor.rowcount == 0, then UPDATE users SET coins = coins + ? WHERE id = ?.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'POST',
              path: '/admin/topups/2/approve',
              session: { user_id: 1, username: 'admin', role: 'admin' }
            }
          },
          checks: [
            { type: 'codeMatches', pattern: "status\\s*=\\s*'pending'", label: 'Guards UPDATE with status = \'pending\'' },
            { type: 'codeMatches', pattern: 'rowcount\\s*==\\s*0', label: 'Checks cursor.rowcount == 0' },
            { type: 'flaskStatus', expected: 200, label: 'First approval succeeds with 200 OK' },
            { type: 'flaskBodyContains', value: 'Approved +50', label: 'Confirms +50 coins approved for pending topup #2' },
            {
              type: 'flaskStatus',
              request: { method: 'POST', path: '/admin/topups/1/approve', session: { user_id: 1, username: 'admin', role: 'admin' } },
              expected: 409,
              label: 'Already-approved topup #1 returns 409 Conflict'
            }
          ]
        },
        {
          id: 'p4-02-s3',
          title: 'Step 3: Live HTMX Admin Approval with OOB Counter',
          goal: 'Wire the Approve button with hx-post="/admin/topups/2/approve", hx-target="#topup-row-2", and hx-swap="delete", plus include the OOB span for #pending-count so the row vanishes and the badge drops with 0 page reloads.',
          labMode: 'htmx',
          editorLang: 'html',
          fileLabel: 'templates/admin_topups.html',
          starterCode: `<tr id="topup-row-2">
  <td>nadia</td>
  <td>+50 coins</td>
  <td>
    <button class="btn-approve">
      Approve
    </button>
  </td>
</tr>
<!-- Server OOB fragment example -->
<span id="pending-count">1</span>`,
          solutionCode: `<tr id="topup-row-2">
  <td>nadia</td>
  <td>+50 coins</td>
  <td>
    <button
      class="btn-approve"
      hx-post="/admin/topups/2/approve"
      hx-target="#topup-row-2"
      hx-swap="delete">
      Approve
    </button>
  </td>
</tr>
<span id="pending-count" hx-swap-oob="true">1</span>`,
          hint: 'Add hx-post="/admin/topups/2/approve", hx-target="#topup-row-2", and hx-swap="delete" on the button, and hx-swap-oob="true" on #pending-count.',
          labConfig: {
            htmxScenario: 'admin-approve-oob'
          },
          checks: [
            { type: 'codeMatches', pattern: 'hx-post="/admin/topups/2/approve"', label: 'Posts to /admin/topups/2/approve' },
            { type: 'codeMatches', pattern: 'hx-target="#topup-row-2"', label: 'Targets #topup-row-2' },
            { type: 'codeMatches', pattern: 'hx-swap="delete"', label: 'Removes the approved row with hx-swap="delete"' },
            { type: 'codeMatches', pattern: 'hx-swap-oob="true"', label: 'Updates #pending-count via hx-swap-oob="true"' },
            { type: 'htmxSimPass', label: 'HTMX simulator approves row & updates badge with 0 reloads' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Checking Balance in Python Instead of SQL WHERE',
          wrongCode: `if student["coins"] >= 30:
    connection.execute("UPDATE users SET coins = coins - 30 WHERE id = ?", (uid,))`,
          symptom: 'Two simultaneous requests can both pass the Python if-check and leave coins = -30.',
          fixedCode: `cursor = connection.execute(
    "UPDATE users SET coins = coins - ? WHERE id = ? AND coins >= ?",
    (price, uid, price)
)
if cursor.rowcount == 0:
    return "Not enough coins", 400`,
          why: 'Putting coins >= ? inside the UPDATE statement makes the check and deduction one atomic SQLite operation.'
        },
        {
          title: 'Forgetting commit() After a Successful UPDATE',
          wrongCode: `connection.execute("UPDATE topups SET status = 'approved' WHERE id = ?", (topup_id,))
return "Approved"`,
          symptom: 'The route says "Approved", but refreshing the page shows the topup is still pending!',
          fixedCode: `with connection:
    connection.execute("UPDATE topups SET status = 'approved' WHERE id = ?", (topup_id,))`,
          why: 'SQLite holds changes inside an uncommitted transaction until connection.commit() or exiting a with connection: block.'
        },
        {
          title: 'Returning Full HTML When Using hx-swap="delete"',
          wrongCode: `<button hx-post="/approve" hx-target="#row-2" hx-swap="delete">
<!-- And forgetting hx-swap-oob on the counter span -->`,
          symptom: 'The row deletes, but the pending count badge in the header stays stuck on the old number.',
          fixedCode: `<!-- Return an OOB element so HTMX deletes the target AND patches the badge -->
<span id="pending-count" hx-swap-oob="true">1</span>`,
          why: 'hx-swap="delete" removes the targeted element regardless of body text, while hx-swap-oob="true" patches any other ID on the page.'
        }
      ],
      practice: {
        title: 'Atomic Peer-to-Peer Coin Transfer',
        prompt: 'Write an atomic SQL transaction (BEGIN ... COMMIT) transferring 25 coins from rafi (id=2) to nadia (id=3) only if rafi has at least 25 coins.',
        hint: 'Subtract 25 from id=2 with WHERE id = 2 AND coins >= 25, add 25 to id=3, and wrap both in BEGIN; ... COMMIT;.',
        solutionLang: 'sql',
        solutionCode: `BEGIN;
UPDATE users SET coins = coins - 25 WHERE id = 2 AND coins >= 25;
UPDATE users SET coins = coins + 25 WHERE id = 3;
COMMIT;`
      },
      recap: [
        'Wrap every multi-step financial action in BEGIN...COMMIT (or Python\'s with connection:) so failures roll back cleanly.',
        'Put state and balance preconditions inside SQL WHERE clauses (WHERE id = ? AND status = \'pending\') and verify cursor.rowcount == 1.',
        'Never trust a two-step SELECT-then-UPDATE for money or approvals—double clicks will race past it.',
        'Combine hx-swap="delete" with hx-swap-oob="true" to remove processed admin rows and update header counters in one zero-reload request.'
      ],
      quiz: [
        {
          question: 'What happens when an exception is raised inside a Python `with connection:` block?',
          options: [
            'SQLite commits the first half and ignores the rest',
            'SQLite automatically runs ROLLBACK so none of the partial changes are saved',
            'SQLite deletes the database file'
          ],
          correctIndex: 1,
          explanation: 'The sqlite3 connection context manager commits on clean exit and rolls back automatically on any exception.'
        },
        {
          question: 'Why does `WHERE id = ? AND status = \'pending\'` followed by checking `cursor.rowcount == 0` prevent double approvals?',
          options: [
            'Because only the first request finds status = \'pending\' and modifies 1 row; the second sees rowcount == 0',
            'Because SQLite disables POST requests after 1 click',
            'Because rowcount counts total rows in the table'
          ],
          correctIndex: 0,
          explanation: 'SQLite executes the conditional UPDATE atomically, so only one request can ever claim the transition.'
        },
        {
          question: 'Which HTTP status code best fits trying to approve an already-approved topup?',
          options: ['200 OK', '409 Conflict', '302 Found'],
          correctIndex: 1,
          explanation: '409 Conflict signals that the request cannot be applied because of the resource\'s current state.'
        }
      ]
    },

    // =========================================================================
    // LESSON 13 — p4-03
    // =========================================================================
    {
      id: 'p4-03',
      phase: 'phase-4',
      title: 'Schema Evolution (ALTER TABLE), Freezing Coins & Race-Safe Work Taking',
      summary: 'Upgrade existing live tables without losing data using ALTER TABLE, escrow poster rewards from coins into due when posting work, and prevent two students from claiming the same task.',
      stackBadges: ['SQLite', 'OOP', 'Flask'],
      problem: {
        heading: 'Upgrading a Live Database & Protecting Escrow Coins',
        paragraphs: [
          'Our v0 works table had no category, no created_at, and no completed_at. If you just edit CREATE TABLE IF NOT EXISTS, existing databases ignore your new columns — and dropping the table would wipe every student\'s real work!',
          'Plus, our Work Board handles real escrow money: when a poster offers a 40-coin reward, those 40 coins must be frozen immediately (coins -> due) so the poster cannot spend them at the canteen before the worker finishes. And when two students click "Take Work" at the exact same second, only ONE must win.'
        ]
      },
      analogy: {
        title: 'Escrow Locker + Single Claim Ticket',
        paragraphs: [
          'Freezing coins works like a locked escrow box at school reception: when Nadia posts a Design task for 40 coins, reception moves 40 coins from her wallet (coins) into her locked box (due). She cannot spend locked coins on burgers, and the worker knows the reward is guaranteed.',
          'Race-safe taking is like a single physical claim ticket on the bulletin board: SQLite hands it to the first student whose UPDATE matches status = \'open\'. The second student gets cursor.rowcount == 0 and a polite "Already taken" message.'
        ]
      },
      diagramId: 'p4-03',
      syntax: {
        intro: 'Inspect columns with PRAGMA table_info, add missing columns safely with ALTER TABLE, freeze coins into due on post, and guard take_work with rowcount.',
        blocks: [
          {
            label: 'Safe Schema Evolution Helper',
            lang: 'python',
            code: `def migrate_works_table(connection):
    existing = {
        row["name"]
        for row in connection.execute("PRAGMA table_info(works)").fetchall()
    }
    if "category" not in existing:
        connection.execute("ALTER TABLE works ADD COLUMN category TEXT NOT NULL DEFAULT 'Other'")
    if "created_at" not in existing:
        connection.execute("ALTER TABLE works ADD COLUMN created_at TEXT DEFAULT CURRENT_TIMESTAMP")
    if "completed_at" not in existing:
        connection.execute("ALTER TABLE works ADD COLUMN completed_at TEXT")
    connection.commit()`
          },
          {
            label: 'Freeze Coins on Post + Race-Safe Take',
            lang: 'python',
            code: `# 1. Posting work freezes reward into due atomically
cursor = connection.execute(
    "UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ?",
    (reward, reward, poster_id, reward)
)
if cursor.rowcount == 0:
    return "Insufficient coins to post this reward", 400

# 2. Taking work only succeeds if still open AND taker != poster
cursor = connection.execute(
    """UPDATE works
       SET status = 'taken', taker_id = ?
       WHERE id = ? AND status = 'open' AND poster_id != ?""",
    (student_id, work_id, student_id)
)
if cursor.rowcount == 0:
    return "Work already taken or cannot take your own post", 409`
          }
        ],
        quickTable: {
          title: 'Work Escrow & Lifecycle Rules',
          headers: ['Action', 'Coins Movement', 'SQL Safety Guard'],
          rows: [
            ['Post Work', 'poster.coins - reward, poster.due + reward', 'WHERE id = ? AND coins >= ?'],
            ['Take Work', 'No coin move yet; status open -> taken', 'WHERE id = ? AND status = \'open\' AND poster_id != ?'],
            ['Confirm Work', 'poster.due - reward, taker.coins + reward', 'WHERE id = ? AND status = \'taken\' AND poster_id = ?'],
            ['Add Column', 'Data preserved in existing rows', 'Check PRAGMA table_info(works) before ALTER TABLE']
          ]
        },
        compare: {
          beforeTitle: 'Base v0 — Dropping table or skipping escrow check',
          beforeLang: 'python',
          beforeCode: `# v0: no category column, and taking work did not check poster_id or rowcount
cursor.execute("UPDATE works SET status = 'taken', taker_id = ? WHERE id = ?", (uid, work_id))`,
          afterTitle: 'Upgraded — Migration + Escrow + Race-Safe Claim',
          afterLang: 'python',
          afterCode: `cursor = connection.execute(
    "UPDATE works SET status = 'taken', taker_id = ? WHERE id = ? AND status = 'open' AND poster_id != ?",
    (student_id, work_id, student_id)
)
if cursor.rowcount == 0:
    return "Cannot claim this work", 409`
        }
      },
      example: {
        title: 'OOP Student.post_work() & Student.take_work() Using Escrowed Coins',
        files: [
          {
            name: 'models/student.py',
            lang: 'python',
            code: `class Student(User):
    def post_work(self, connection, title, category, reward, minutes):
        with connection:
            cursor = connection.execute(
                "UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ?",
                (reward, reward, self.id, reward)
            )
            if cursor.rowcount == 0:
                return False, "Not enough coins to freeze reward"

            connection.execute(
                """INSERT INTO works (poster_id, title, category, reward, minutes, status)
                   VALUES (?, ?, ?, ?, ?, 'open')""",
                (self.id, title, category, reward, minutes)
            )
        return True, "Work posted and reward frozen in escrow"

    def take_work(self, connection, work_id):
        with connection:
            cursor = connection.execute(
                """UPDATE works
                   SET status = 'taken', taker_id = ?
                   WHERE id = ? AND status = 'open' AND poster_id != ?""",
                (self.id, work_id, self.id)
            )
            if cursor.rowcount == 0:
                return False, "Already taken or you posted this work"
        return True, "Work claimed"`
          }
        ],
        lineByLine: [
          { line: 'SET coins = coins - ?, due = due + ?', text: 'Moves reward out of spendable coins and into locked due escrow in one statement.' },
          { line: 'WHERE id = ? AND coins >= ?', text: 'Guarantees a student can never post a 200-coin bounty when they only hold 50 coins.' },
          { line: 'AND poster_id != ?', text: 'Prevents students from taking their own work to game stats.' },
          { line: 'if cursor.rowcount == 0:', text: 'Catches both race conditions (already taken) and invalid self-takes cleanly.' }
        ],
        expectedOutput: `Nadia posts "Design Science Poster" (reward=40) -> coins: 150 -> 110, due: 0 -> 40
Rafi clicks Take -> 200 OK (status='taken', taker_id=2)
Tarik clicks Take 5ms later -> 409 Conflict ("Already taken")`
      },
      steps: [
        {
          id: 'p4-03-s1',
          title: 'Step 1: Evolve the works Schema with ALTER TABLE',
          goal: 'Use ALTER TABLE works ADD COLUMN priority TEXT DEFAULT \'normal\', update work id = 1 to priority = \'urgent\', and SELECT id, title, category, priority FROM works WHERE id = 1.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'migrate_works.sql',
          starterCode: `-- Add a priority column without dropping existing works rows,
-- mark work id = 1 as 'urgent', then inspect it.
SELECT id, title, category FROM works WHERE id = 1;`,
          solutionCode: `ALTER TABLE works ADD COLUMN priority TEXT DEFAULT 'normal';
UPDATE works SET priority = 'urgent' WHERE id = 1;
SELECT id, title, category, priority FROM works WHERE id = 1;`,
          hint: 'Run ALTER TABLE works ADD COLUMN priority TEXT DEFAULT \'normal\'; followed by UPDATE works SET priority = \'urgent\' WHERE id = 1; and SELECT id, title, category, priority FROM works WHERE id = 1;.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'ALTER\\s+TABLE\\s+works\\s+ADD\\s+COLUMN\\s+priority', label: 'Adds priority column with ALTER TABLE' },
            { type: 'sqlOk', label: 'Migration and SELECT succeed cleanly' },
            { type: 'sqlHasColumn', column: 'priority', label: 'Result includes new priority column' },
            { type: 'sqlCellContains', col: 'priority', value: 'urgent', label: 'Work #1 is updated to urgent' }
          ]
        },
        {
          id: 'p4-03-s2',
          title: 'Step 2: Freeze Coins into Escrow When Posting Work',
          goal: 'Complete POST /works/create to deduct reward from coins and add reward to due WHERE id = ? AND coins >= ?, returning 400 if rowcount == 0, then insert the new open work with its category.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/works.py',
          starterCode: `from flask import Flask, request, session
import sqlite3

app = Flask(__name__)

@app.post("/works/create")
def create_work():
    poster_id = session.get("user_id")
    title = request.form.get("title", "").strip()
    category = request.form.get("category", "Other")
    reward = int(request.form.get("reward", 0))
    connection = get_connection()
    # Freeze coins -> due atomically, then INSERT INTO works
    return "Not implemented", 500`,
          solutionCode: `from flask import Flask, request, session
import sqlite3

app = Flask(__name__)

@app.post("/works/create")
def create_work():
    poster_id = session.get("user_id")
    title = request.form.get("title", "").strip()
    category = request.form.get("category", "Other")
    reward = int(request.form.get("reward", 0))
    connection = get_connection()
    cursor = connection.execute(
        "UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ?",
        (reward, reward, poster_id, reward)
    )
    if cursor.rowcount == 0:
        return "Not enough coins", 400
    connection.execute(
        "INSERT INTO works (poster_id, title, category, reward, minutes, status) VALUES (?, ?, ?, ?, 60, 'open')",
        (poster_id, title, category, reward)
    )
    connection.commit()
    return f"Posted {title} ({category}) - {reward} coins frozen", 201`,
          hint: 'UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ?; return 400 if cursor.rowcount == 0; then INSERT INTO works (...) and return 201.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'POST',
              path: '/works/create',
              session: { user_id: 2, username: 'rafi', role: 'student' },
              form: { title: 'Fix Physics Graph', category: 'Homework', reward: '25' }
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'due\\s*=\\s*due\\s*\\+', label: 'Moves reward into due escrow' },
            { type: 'codeMatches', pattern: 'coins\\s*>=\\s*\\?', label: 'Guards balance in SQL WHERE' },
            { type: 'flaskStatus', expected: 201, label: 'Valid work post succeeds with 201 Created' },
            { type: 'flaskBodyContains', value: 'Fix Physics Graph', label: 'Confirms posted title and category' },
            {
              type: 'flaskStatus',
              request: { method: 'POST', path: '/works/create', session: { user_id: 2, role: 'student' }, form: { title: 'Too Big', category: 'Coding', reward: '9999' } },
              expected: 400,
              label: 'Rejects unaffordable reward with 400'
            }
          ]
        },
        {
          id: 'p4-03-s3',
          title: 'Step 3: Race-Safe Work Claiming',
          goal: 'Implement POST /works/<int:work_id>/take using WHERE id = ? AND status = \'open\' AND poster_id != ? and return 409 if cursor.rowcount == 0.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/works.py',
          starterCode: `from flask import Flask, session
import sqlite3

app = Flask(__name__)

@app.post("/works/<int:work_id>/take")
def take_work(work_id):
    student_id = session.get("user_id")
    connection = get_connection()
    # Claim work atomically only if open and not posted by this student
    return "Not implemented", 500`,
          solutionCode: `from flask import Flask, session
import sqlite3

app = Flask(__name__)

@app.post("/works/<int:work_id>/take")
def take_work(work_id):
    student_id = session.get("user_id")
    connection = get_connection()
    cursor = connection.execute(
        "UPDATE works SET status = 'taken', taker_id = ? WHERE id = ? AND status = 'open' AND poster_id != ?",
        (student_id, work_id, student_id)
    )
    if cursor.rowcount == 0:
        return "Cannot take this work", 409
    connection.commit()
    return f"Claimed work #{work_id}", 200`,
          hint: 'Use UPDATE works SET status = \'taken\', taker_id = ? WHERE id = ? AND status = \'open\' AND poster_id != ? and check cursor.rowcount == 0.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'POST',
              path: '/works/1/take',
              session: { user_id: 3, username: 'nadia', role: 'student' }
            }
          },
          checks: [
            { type: 'codeMatches', pattern: "status\\s*=\\s*'open'", label: 'Requires work status = \'open\'' },
            { type: 'codeMatches', pattern: 'poster_id\\s*!=\\s*\\?', label: 'Prevents poster from taking own work' },
            { type: 'flaskStatus', expected: 200, label: 'Nadia claims open work #1 (200 OK)' },
            {
              type: 'flaskStatus',
              request: { method: 'POST', path: '/works/1/take', session: { user_id: 2, username: 'rafi', role: 'student' } },
              expected: 409,
              label: 'Poster Rafi cannot take his own work #1 (409)'
            }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Running ALTER TABLE Twice Without Checking Existing Columns',
          wrongCode: `connection.execute("ALTER TABLE works ADD COLUMN category TEXT")`,
          symptom: 'App crashes on the second startup with sqlite3.OperationalError: duplicate column name: category.',
          fixedCode: `cols = {r["name"] for r in connection.execute("PRAGMA table_info(works)")}
if "category" not in cols:
    connection.execute("ALTER TABLE works ADD COLUMN category TEXT DEFAULT 'Other'")`,
          why: 'ALTER TABLE ADD COLUMN fails if the column already exists. Always inspect PRAGMA table_info first.'
        },
        {
          title: 'Forgetting to Freeze Coins When Posting a Work',
          wrongCode: `# Only inserts work; poster keeps all coins in wallet
connection.execute("INSERT INTO works (...) VALUES (...)")`,
          symptom: 'Poster spends all their coins on burgers, and when the worker finishes, the poster cannot pay.',
          fixedCode: `connection.execute(
    "UPDATE users SET coins = coins - ?, due = due + ? WHERE id = ? AND coins >= ?",
    (reward, reward, poster_id, reward)
)`,
          why: 'Escrowing coins into due guarantees the payout is already set aside.'
        },
        {
          title: 'Allowing Self-Claiming on the Work Board',
          wrongCode: `WHERE id = ? AND status = 'open'`,
          symptom: 'Students post fake tasks and claim them themselves to inflate analytics counts.',
          fixedCode: `WHERE id = ? AND status = 'open' AND poster_id != ?`,
          why: 'Adding poster_id != ? enforces the business rule right inside the atomic SQL update.'
        }
      ],
      practice: {
        title: 'Cancel an Open Work & Refund Escrow',
        prompt: 'Write the SQL statements (inside BEGIN...COMMIT) to cancel an open work #1 posted by rafi (id=2, reward=25): mark status = \'cancelled\' only if open, and move 25 coins from due back to coins.',
        hint: 'Update works WHERE id = 1 AND status = \'open\', and update users SET due = due - 25, coins = coins + 25 WHERE id = 2.',
        solutionLang: 'sql',
        solutionCode: `BEGIN;
UPDATE works SET status = 'cancelled' WHERE id = 1 AND status = 'open' AND poster_id = 2;
UPDATE users SET due = due - 25, coins = coins + 25 WHERE id = 2 AND due >= 25;
COMMIT;`
      },
      recap: [
        'Use PRAGMA table_info(table) + ALTER TABLE ADD COLUMN to evolve live SQLite schemas without deleting existing data.',
        'Escrow work rewards immediately (coins -> due) when a student posts a task.',
        'Enforce race-safe claiming with WHERE id = ? AND status = \'open\' AND poster_id != ? and verify cursor.rowcount == 1.',
        'Keep business methods like post_work() and take_work() clean and readable on your OOP Student class.'
      ],
      quiz: [
        {
          question: 'How do you check whether a column already exists before running ALTER TABLE in SQLite?',
          options: [
            'Drop the table and recreate it',
            'Query PRAGMA table_info(table_name) and check the column names',
            'Guess with try/except every time a user visits /'
          ],
          correctIndex: 1,
          explanation: 'PRAGMA table_info returns one row per existing column so migrations can run idempotently.'
        },
        {
          question: 'What happens to a poster\'s balances when they post a 30-coin work?',
          options: [
            'coins increases by 30',
            'coins decreases by 30 and due increases by 30 (escrow)',
            'Nothing changes until someone clicks Take'
          ],
          correctIndex: 1,
          explanation: 'Moving the reward into due locks it so it cannot be spent elsewhere before completion.'
        },
        {
          question: 'Why include `AND poster_id != ?` in the take_work UPDATE query?',
          options: [
            'To make the query slower',
            'To prevent a student from claiming their own posted work',
            'To allow admins to delete works'
          ],
          correctIndex: 1,
          explanation: 'Enforcing poster_id != ? in SQL guarantees nobody can self-claim even by crafting a custom POST request.'
        }
      ]
    },

    // =========================================================================
    // LESSON 14 — p4-04
    // =========================================================================
    {
      id: 'p4-04',
      phase: 'phase-4',
      title: 'Deadlines, Late Penalties (check_late_works) & Live HTMX Work Board',
      summary: 'Settle completed works from escrow, automatically enforce 50% late penalties when deadlines pass, and build a live HTMX Work Board that prepends new posts and filters by category with zero reloads.',
      stackBadges: ['Python', 'SQLite', 'HTMX', 'Jinja2'],
      problem: {
        heading: 'Unfinished Tasks & Clunky Full-Reload Job Boards',
        paragraphs: [
          'What happens if a student claims a 40-coin task with a 60-minute deadline and simply disappears? Without an automated deadline sweep (check_late_works), the poster\'s 40 coins stay frozen in due forever and the work stays stuck on "taken".',
          'And on the frontend, a student posting a new work, filtering by "Design" or "Coding", or clicking "Take" should see the board react instantly — not reload the entire page and lose their scroll position.'
        ]
      },
      analogy: {
        title: 'An Automatic Referees\' Whistle + Live Chalkboard',
        paragraphs: [
          'Think of check_late_works() as the school referee blowing the whistle whenever a deadline expires: the poster gets their escrowed reward back (due -> coins), the late worker pays a 50% penalty (reward // 2), and the work is stamped status = \'late\'.',
          'On the UI side, HTMX turns the work board into a live chalkboard: hx-swap="afterbegin" slides brand-new work cards right onto the top of #work-list, and the category filter replaces only #work-list.'
        ]
      },
      diagramId: 'p4-04',
      syntax: {
        intro: 'Combine clean SQL settlement, deterministic integer penalty math (reward // 2), and HTMX afterbegin + filter swaps.',
        blocks: [
          {
            label: 'check_late_works() Automatic Deadline Sweep',
            lang: 'python',
            code: `def check_late_works(connection, current_time):
    overdue_works = connection.execute(
        """SELECT id, poster_id, taker_id, reward
           FROM works
           WHERE status = 'taken' AND deadline < ?""",
        (current_time,)
    ).fetchall()

    penalized_count = 0
    with connection:
        for work in overdue_works:
            cursor = connection.execute(
                "UPDATE works SET status = 'late' WHERE id = ? AND status = 'taken'",
                (work["id"],)
            )
            if cursor.rowcount == 0:
                continue
            penalty = work["reward"] // 2
            # Refund poster's escrowed reward
            connection.execute(
                "UPDATE users SET due = due - ?, coins = coins + ? WHERE id = ?",
                (work["reward"], work["reward"], work["poster_id"])
            )
            # Charge late taker 50% penalty (never below 0 or track fine)
            connection.execute(
                "UPDATE users SET coins = coins - ? WHERE id = ?",
                (penalty, work["taker_id"])
            )
            penalized_count += 1
    return penalized_count`
          },
          {
            label: 'Live HTMX Work Board (Prepend New Post + Category Filter)',
            lang: 'html',
            code: `<!-- New Work Form prepends one card to top of #work-list -->
<form hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin">
  <input name="title" placeholder="Task title" required>
  <select name="category">
    <option value="Homework">Homework</option>
    <option value="Design">Design</option>
    <option value="Coding">Coding</option>
  </select>
  <button type="submit">Post Work</button>
</form>

<!-- Live Category Filter swaps #work-list with 0 reloads -->
<select name="category" hx-get="/works/filter" hx-target="#work-list" hx-trigger="change">
  <option value="All">All Categories</option>
  <option value="Homework">Homework</option>
  <option value="Design">Design</option>
  <option value="Coding">Coding</option>
</select>`
          }
        ],
        quickTable: {
          title: 'Work Settlement & HTMX Swap Modes',
          headers: ['Feature', 'Exact Rule / Attribute', 'Effect'],
          rows: [
            ['Confirm Work', 'poster.due - reward; taker.coins + reward; status = \'done\'', 'Releases escrow to the worker cleanly'],
            ['Late Penalty', 'penalty = work["reward"] // 2', 'Refunds poster escrow + fines late worker 50%'],
            ['hx-swap="afterbegin"', 'Inserts new HTML as the FIRST child of #work-list', 'New work card pops to the top without wiping existing cards'],
            ['hx-trigger="change"', 'Fires hx-get immediately when <select> changes', 'Instant category filtering without a Filter button']
          ]
        },
        compare: {
          beforeTitle: 'Base v0 — Full page reload after every work action',
          beforeLang: 'html',
          beforeCode: `<form method="POST" action="/works/create">
  <!-- Browser reloads entire page & resets category filter -->
</form>`,
          afterTitle: 'Upgraded — Live HTMX Work Board (0 Page Reloads)',
          afterLang: 'html',
          afterCode: `<form hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin">
  <!-- Server returns ONE _work_card.html partial; prepended live! -->
</form>`
        }
      },
      example: {
        title: 'Confirming a Completed Work & Returning an Updated Card Partial',
        files: [
          {
            name: 'routes/works.py',
            lang: 'python',
            code: `@app.post("/works/<int:work_id>/confirm")
def confirm_work(work_id):
    poster_id = session.get("user_id")
    connection = get_connection()
    work = connection.execute(
        "SELECT id, poster_id, taker_id, reward, title, category FROM works WHERE id = ?",
        (work_id,)
    ).fetchone()
    if work is None or work["poster_id"] != poster_id:
        return "Forbidden", 403

    with connection:
        cursor = connection.execute(
            """UPDATE works
               SET status = 'done', completed_at = CURRENT_TIMESTAMP
               WHERE id = ? AND status = 'taken' AND poster_id = ?""",
            (work_id, poster_id)
        )
        if cursor.rowcount == 0:
            return "Work cannot be confirmed", 409

        connection.execute(
            "UPDATE users SET due = due - ? WHERE id = ?",
            (work["reward"], work["poster_id"])
        )
        connection.execute(
            "UPDATE users SET coins = coins + ? WHERE id = ?",
            (work["reward"], work["taker_id"])
        )

    return render_template("partials/_work_card.html", work=work, status="done")`
          }
        ],
        lineByLine: [
          { line: 'if work is None or work["poster_id"] != poster_id:', text: 'Only the student who posted the work (and paid the escrow) can confirm it done.' },
          { line: "SET status = 'done', completed_at = CURRENT_TIMESTAMP", text: 'Records the exact completion timestamp for Phase 5 analytics.' },
          { line: 'due = due - ?', text: 'Clears the frozen escrow from the poster.' },
          { line: 'coins = coins + ?', text: 'Pays the worker their earned reward inside the exact same transaction.' },
          { line: 'render_template("partials/_work_card.html", ...)', text: 'Returns only the updated work card HTML so HTMX swaps that single card in place.' }
        ],
        expectedOutput: `Poster clicks Confirm on Work #2 (reward=40):
-> work #2 status='done' | poster due -40 | taker coins +40
-> Only #work-card-2 swaps to green "Done" badge (Full Page Reloads: 0)`
      },
      steps: [
        {
          id: 'p4-04-s1',
          title: 'Step 1: Settle Escrow When Confirming a Completed Work',
          goal: 'In one SQL transaction (BEGIN...COMMIT), mark taken work #2 (poster_id=3, taker_id=2, reward=40) as status = \'done\', release 40 from nadia\'s due (id=3), pay 40 coins to rafi (id=2), then SELECT id, username, coins, due for both users.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'confirm_work.sql',
          starterCode: `-- Settle work #2 (poster_id=3, taker_id=2, reward=40) inside BEGIN ... COMMIT
SELECT id, username, coins, due FROM users WHERE id IN (2, 3) ORDER BY id;`,
          solutionCode: `BEGIN;
UPDATE works SET status = 'done', completed_at = '2026-03-05 15:00:00' WHERE id = 2 AND status = 'taken';
UPDATE users SET due = due - 40 WHERE id = 3;
UPDATE users SET coins = coins + 40 WHERE id = 2;
COMMIT;

SELECT id, username, coins, due FROM users WHERE id IN (2, 3) ORDER BY id;`,
          hint: 'Inside BEGIN; ... COMMIT;, update works id=2 to status=\'done\', subtract 40 from users id=3 due, and add 40 to users id=2 coins.',
          labConfig: {
            useCanonicalSeed: true
          },
          checks: [
            { type: 'codeMatches', pattern: 'BEGIN\\s*;', label: 'Uses BEGIN transaction' },
            { type: 'codeMatches', pattern: "status\\s*=\\s*'done'", label: 'Marks work #2 as done' },
            { type: 'codeMatches', pattern: 'COMMIT\\s*;', label: 'Commits settlement atomically' },
            { type: 'sqlOk', label: 'SQL runs cleanly' },
            { type: 'sqlCellContains', col: 'coins', value: '160', label: 'Taker Rafi coins increase from 120 to 160' }
          ]
        },
        {
          id: 'p4-04-s2',
          title: 'Step 2: Implement check_late_works() 50% Penalty Sweep',
          goal: 'Complete POST /works/check-late so it finds taken works whose deadline < \'2026-03-05 12:00:00\', marks them status=\'late\', refunds poster due -> coins, deducts reward // 2 from taker coins, and returns the count.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/works.py',
          starterCode: `from flask import Flask
import sqlite3

app = Flask(__name__)

@app.post("/works/check-late")
def run_late_check():
    connection = get_connection()
    now_str = "2026-03-05 12:00:00"
    overdue = connection.execute(
        "SELECT id, poster_id, taker_id, reward FROM works WHERE status = 'taken' AND deadline < ?",
        (now_str,)
    ).fetchall()
    # Mark each overdue work 'late', refund poster, fine taker reward // 2
    return "0 late works processed", 200`,
          solutionCode: `from flask import Flask
import sqlite3

app = Flask(__name__)

@app.post("/works/check-late")
def run_late_check():
    connection = get_connection()
    now_str = "2026-03-05 12:00:00"
    overdue = connection.execute(
        "SELECT id, poster_id, taker_id, reward FROM works WHERE status = 'taken' AND deadline < ?",
        (now_str,)
    ).fetchall()
    penalized = 0
    for work in overdue:
        cursor = connection.execute(
            "UPDATE works SET status = 'late' WHERE id = ? AND status = 'taken'",
            (work["id"],)
        )
        if cursor.rowcount == 0:
            continue
        penalty = work["reward"] // 2
        connection.execute(
            "UPDATE users SET due = due - ?, coins = coins + ? WHERE id = ?",
            (work["reward"], work["reward"], work["poster_id"])
        )
        connection.execute(
            "UPDATE users SET coins = coins - ? WHERE id = ?",
            (penalty, work["taker_id"])
        )
        penalized += 1
    connection.commit()
    return f"{penalized} late works processed", 200`,
          hint: 'Loop over overdue, UPDATE works SET status = \'late\', compute penalty = work["reward"] // 2, refund poster due -> coins, subtract penalty from taker coins, and increment penalized.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'POST',
              path: '/works/check-late'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: '//\\s*2', label: 'Calculates 50% penalty with integer division (// 2)' },
            { type: 'codeMatches', pattern: "status\\s*=\\s*'late'", label: 'Marks overdue works as late' },
            { type: 'flaskStatus', expected: 200, label: 'Returns 200 OK' },
            { type: 'flaskBodyContains', value: '1 late works processed', label: 'Catches and penalizes the 1 overdue taken work' }
          ]
        },
        {
          id: 'p4-04-s3',
          title: 'Step 3: Wire the Live HTMX Work Board (Prepend + Category Filter)',
          goal: 'Add hx-post="/works/create", hx-target="#work-list", and hx-swap="afterbegin" to the post form, and add hx-get="/works/filter", hx-target="#work-list", and hx-trigger="change" to the category filter.',
          labMode: 'htmx',
          editorLang: 'html',
          fileLabel: 'templates/works.html',
          starterCode: `<form class="work-form">
  <input name="title" placeholder="New work title">
  <select name="category">
    <option value="Design">Design</option>
    <option value="Coding">Coding</option>
  </select>
  <button type="submit">Post Work</button>
</form>

<select name="filter_category">
  <option value="All">All</option>
  <option value="Design">Design</option>
  <option value="Coding">Coding</option>
</select>
<div id="work-list"></div>`,
          solutionCode: `<form class="work-form" hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin">
  <input name="title" placeholder="New work title">
  <select name="category">
    <option value="Design">Design</option>
    <option value="Coding">Coding</option>
  </select>
  <button type="submit">Post Work</button>
</form>

<select name="filter_category" hx-get="/works/filter" hx-target="#work-list" hx-trigger="change">
  <option value="All">All</option>
  <option value="Design">Design</option>
  <option value="Coding">Coding</option>
</select>
<div id="work-list"></div>`,
          hint: 'Add hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin" on <form>, and hx-get="/works/filter" hx-target="#work-list" hx-trigger="change" on the filter <select>.',
          labConfig: {
            htmxScenario: 'works-board-live'
          },
          checks: [
            { type: 'codeMatches', pattern: 'hx-post="/works/create"', label: 'Posts new work via hx-post="/works/create"' },
            { type: 'codeMatches', pattern: 'hx-swap="afterbegin"', label: 'Prepends new card with hx-swap="afterbegin"' },
            { type: 'codeMatches', pattern: 'hx-get="/works/filter"', label: 'Filters categories via hx-get="/works/filter"' },
            { type: 'codeMatches', pattern: 'hx-target="#work-list"', label: 'Targets #work-list container' },
            { type: 'htmxSimPass', label: 'Live Work Board prepends & filters with 0 page reloads' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Using innerHTML Instead of afterbegin When Prepending a Card',
          wrongCode: `<form hx-post="/works/create" hx-target="#work-list" hx-swap="innerHTML">`,
          symptom: 'Posting a new work wipes out all the other existing work cards on the board!',
          fixedCode: `<form hx-post="/works/create" hx-target="#work-list" hx-swap="afterbegin">`,
          why: 'afterbegin inserts the returned card right inside the top of #work-list while keeping every existing card intact.'
        },
        {
          title: 'Using Float Division (/) Instead of Integer Division (//) for Coins',
          wrongCode: `penalty = work["reward"] / 2  # 25 / 2 = 12.5!`,
          symptom: 'User coin balances turn into messy floats like 107.5 instead of clean integers.',
          fixedCode: `penalty = work["reward"] // 2  # 25 // 2 = 12`,
          why: 'Our School Shop coin columns are INTEGERs. Floor division // keeps every balance exact.'
        },
        {
          title: 'Forgetting to Guard status = \'taken\' Inside check_late_works',
          wrongCode: `connection.execute("UPDATE works SET status = 'late' WHERE id = ?", (work["id"],))`,
          symptom: 'If the poster confirmed the work a split-second earlier, the sweep accidentally penalizes a finished task!',
          fixedCode: `cursor = connection.execute(
    "UPDATE works SET status = 'late' WHERE id = ? AND status = 'taken'",
    (work["id"],)
)
if cursor.rowcount == 0:
    continue`,
          why: 'Checking status = \'taken\' and cursor.rowcount prevents double-settling a work that just completed.'
        }
      ],
      practice: {
        title: 'Store ISO Timestamps for Accurate Comparisons',
        prompt: 'Why should deadline columns in SQLite always be stored as ISO-8601 strings like "2026-03-05 14:30:00" instead of "5/3/2026 2:30 PM"? Write a SQL query selecting all open or taken works with deadline before "2026-03-06 00:00:00".',
        hint: 'ISO-8601 (YYYY-MM-DD HH:MM:SS) sorts alphabetically in exact chronological order, so < and ORDER BY work natively in SQLite.',
        solutionLang: 'sql',
        solutionCode: `SELECT id, title, status, deadline
FROM works
WHERE status IN ('open', 'taken')
  AND deadline < '2026-03-06 00:00:00'
ORDER BY deadline ASC;`
      },
      recap: [
        'Confirming a work releases poster.due, pays taker.coins, sets status = \'done\', and timestamps completed_at inside one transaction.',
        'check_late_works() sweeps overdue taken works, refunds poster escrow, and charges a clean integer penalty (reward // 2).',
        'Store dates as ISO-8601 strings (YYYY-MM-DD HH:MM:SS) so SQLite <, >, and strftime() work reliably.',
        'Use hx-swap="afterbegin" to prepend newly posted work cards and hx-trigger="change" on <select> for instant category filtering.'
      ],
      quiz: [
        {
          question: 'Which hx-swap mode inserts a newly created card at the TOP of #work-list without erasing existing cards?',
          options: ['innerHTML', 'afterbegin', 'delete'],
          correctIndex: 1,
          explanation: 'afterbegin inserts the fragment as the very first child inside the target element.'
        },
        {
          question: 'If a work reward is 35 coins and the worker misses the deadline, what is `35 // 2`?',
          options: ['17.5', '17', '18'],
          correctIndex: 1,
          explanation: 'Integer floor division (//) returns 17, keeping coin balances clean integers.'
        },
        {
          question: 'Why does ISO-8601 format ("2026-03-05 13:15:00") work so well in SQLite?',
          options: [
            'Alphabetical sorting matches exact chronological order, and strftime() parses it directly',
            'SQLite rejects any other string in TEXT columns',
            'HTML forms only accept ISO strings'
          ],
          correctIndex: 0,
          explanation: 'Year-Month-Day Hour:Minute:Second order makes string comparison identical to time comparison.'
        }
      ]
    }
  ]
};
