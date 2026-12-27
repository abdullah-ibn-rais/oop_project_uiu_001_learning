(function () {
  'use strict';

  window.STUDY_SQLITE_SECTION = {
    id: 'sqlite',
    number: 0,
    shortTitle: 'SQLite',
    title: 'SQLite Mastery: Every Concept Used Across the App',
    tagline: 'Tables, constraints, queries, foreign keys, JOINs, aggregates, strftime() & atomic transactions',
    lessons: [
      /* ==================================================================
         LESSON 1 — Tables, Types, Constraints & PRAGMA table_info()
         ================================================================== */
      {
        id: 'sql-01',
        phase: 'sqlite',
        title: 'Tables, Types, Constraints & PRAGMA table_info()',
        summary: 'Design strict, bug-proof SQLite tables using storage types, PRIMARY KEY, UNIQUE, NOT NULL, DEFAULT, CHECK, and inspect live schemas.',
        stackBadges: ['SQLite', 'Schema', 'Constraints'],
        problem: {
          heading: 'Why Loose Tables Silently Corrupt App Data',
          paragraphs: [
            'If you create a table with no rules like `CREATE TABLE items (name TEXT, price INTEGER)`, SQLite happily lets duplicate usernames sign up, negative prices slip in, or missing stock values save as `NULL` — which later crashes Jinja2 templates and coin math.',
            'Strong schema constraints (`PRIMARY KEY AUTOINCREMENT`, `NOT NULL`, `UNIQUE`, `DEFAULT`, `CHECK`) act like built-in guards inside the database itself. Even if a Flask route has a bug, SQLite refuses bad data immediately.'
          ]
        },
        analogy: {
          title: 'A Printed School Admission Form With Required Boxes',
          paragraphs: [
            'A table is like a neat Excel sheet where every column has one job and every row is one record. Constraints are the rules printed on the form: `NOT NULL` means "do not leave blank", `UNIQUE` means "no two students can share the same username", and `DEFAULT 0` fills in a safe starting value automatically.',
            '`PRIMARY KEY AUTOINCREMENT` stamps every new row with its own permanent ID number (1, 2, 3...) that never gets confused even if two items share the same name.'
          ]
        },
        diagramId: 'sql-01',
        syntax: {
          intro: 'Define column types and rules once inside `CREATE TABLE IF NOT EXISTS`. Use `PRAGMA table_info(table_name);` anytime to inspect the exact columns, defaults, and primary keys.',
          blocks: [
            {
              lang: 'sql',
              label: 'Production-grade CREATE TABLE + Schema Inspection',
              code: [
                'CREATE TABLE IF NOT EXISTS users (',
                '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
                '    username TEXT UNIQUE NOT NULL,',
                '    role TEXT NOT NULL CHECK (role IN (\'student\', \'vendor\', \'admin\')),',
                '    approved INTEGER NOT NULL DEFAULT 0,',
                '    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),',
                '    created_at TEXT DEFAULT CURRENT_TIMESTAMP',
                ');',
                '',
                '-- Inspect columns, types, NOT NULL, defaults & PK',
                'PRAGMA table_info(users);'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'SQLite Types & Constraints Used Across Phases 1–6',
            headers: ['Keyword', 'What It Does', 'Where You See It Later'],
            rows: [
              ['INTEGER / TEXT / REAL', 'Whole numbers, strings (incl. ISO dates), decimals', 'All tables (`coins`, `name`, `sold_at`)'],
              ['PRIMARY KEY AUTOINCREMENT', 'Unique auto-incrementing row ID (`1, 2, 3...`)', '`users.id`, `items.id`, `sales.id`'],
              ['NOT NULL', 'Forbids blank (`NULL`) values in the column', '`username`, `price`, `status`'],
              ['UNIQUE', 'Rejects duplicate values right inside the table', 'Prevents duplicate usernames at signup'],
              ['DEFAULT val', 'Auto-fills value when omitted in `INSERT`', '`approved DEFAULT 0`, `status DEFAULT \'open\'`'],
              ['CHECK (rule)', 'Blocks invalid values (like negative coins)', '`coins >= 0`, `price > 0`'],
              ['IF NOT EXISTS / IF EXISTS', 'Makes `CREATE TABLE` & `DROP TABLE` safe to re-run', 'App startup `init_db()` script'],
              ['INSERT OR IGNORE', 'Skips duplicate rows instead of throwing an error', 'Safe seed data scripts'],
              ['PRAGMA table_info(tbl)', 'Lists every column, type, default & PK flag', 'Checking migrations in Phase 4']
            ]
          },
          compare: {
            beforeTitle: 'Weak Table (No Guards)',
            beforeLang: 'sql',
            beforeCode: [
              'CREATE TABLE items (',
              '    name TEXT,',
              '    price INTEGER,',
              '    stock INTEGER',
              ');',
              '-- Allows duplicate names, NULL price,',
              '-- and stock = -50!'
            ].join('\n'),
            afterTitle: 'Strict Table (Database Protects Itself)',
            afterLang: 'sql',
            afterCode: [
              'CREATE TABLE IF NOT EXISTS items (',
              '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
              '    shop TEXT NOT NULL,',
              '    name TEXT UNIQUE NOT NULL,',
              '    price INTEGER NOT NULL CHECK (price > 0),',
              '    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)',
              ');'
            ].join('\n')
          }
        },
        example: {
          title: 'Create, Seed (With Escaped Quotes), and Inspect a Table',
          files: [
            {
              filename: 'schema.sql',
              lang: 'sql',
              code: [
                'CREATE TABLE IF NOT EXISTS members (',
                '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
                '    username TEXT UNIQUE NOT NULL,',
                '    coins INTEGER NOT NULL DEFAULT 100 CHECK (coins >= 0),',
                '    approved INTEGER NOT NULL DEFAULT 0',
                ');',
                '',
                'INSERT INTO members (username, approved) VALUES',
                '    (\'rafi\', 1),',
                '    (\'o\'\'brien\', 0);',
                '',
                'INSERT OR IGNORE INTO members (username, approved)',
                'VALUES (\'rafi\', 1);',
                '',
                'PRAGMA table_info(members);'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'IF NOT EXISTS', text: 'Prevents an error if the schema script runs again later.' },
            { code: 'DEFAULT 100', text: 'When `INSERT` skips `coins`, SQLite automatically gives each new member 100 coins.' },
            { code: '\'o\'\'brien\'', text: 'Inside raw SQL strings, double a single quote (`\'\'`) to escape an apostrophe.' },
            { code: 'INSERT OR IGNORE', text: 'Skips the duplicate `rafi` row quietly instead of raising `UNIQUE constraint failed`.' },
            { code: 'PRAGMA table_info(members)', text: 'Returns one row per column showing `name`, `type`, `notnull`, `dflt_value`, and `pk`.' }
          ],
          expectedOutput: {
            caption: 'PRAGMA table_info(members) Output',
            output: 'cid | name     | type    | notnull | dflt_value | pk\n0   | id       | INTEGER | 0       | NULL       | 1\n1   | username | TEXT    | 1       | NULL       | 0\n2   | coins    | INTEGER | 1       | 100        | 0\n3   | approved | INTEGER | 1       | 0          | 0'
          }
        },
        steps: [
          {
            id: 'sql-01-s1',
            title: 'Create a constrained table & inspect it',
            goal: 'Create a `members` table with `id` (`PRIMARY KEY AUTOINCREMENT`), `username` (`UNIQUE NOT NULL`), and `coins` (`DEFAULT 100 CHECK (coins >= 0)`), then run `PRAGMA table_info(members);`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'schema.sql',
            starterCode: [
              'CREATE TABLE IF NOT EXISTS members (',
              '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
              '    -- Define username and coins columns with required rules here',
              '    ',
              ');',
              '',
              'PRAGMA table_info(members);'
            ].join('\n'),
            solutionCode: [
              'CREATE TABLE IF NOT EXISTS members (',
              '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
              '    username TEXT UNIQUE NOT NULL,',
              '    coins INTEGER NOT NULL DEFAULT 100 CHECK (coins >= 0)',
              ');',
              '',
              'PRAGMA table_info(members);'
            ].join('\n'),
            hint: 'Add `username TEXT UNIQUE NOT NULL,` and `coins INTEGER NOT NULL DEFAULT 100 CHECK (coins >= 0)` inside the parentheses.',
            labConfig: { useCanonicalSeed: false, seedSql: '' },
            checks: [
              { label: 'Table defines UNIQUE NOT NULL on username', type: 'codeMatches', pattern: 'username\\s+TEXT\\s+UNIQUE\\s+NOT\\s+NULL' },
              { label: 'Uses CHECK (coins >= 0) constraint', type: 'codeMatches', pattern: 'CHECK\\s*\\(\\s*coins\\s*>=\\s*0\\s*\\)' },
              { label: 'PRAGMA table_info returns 3 columns', type: 'sqlRowCount', min: 3, max: 3 }
            ]
          },
          {
            id: 'sql-01-s2',
            title: 'Insert multiple rows & escape apostrophes',
            goal: 'Insert both `Canteen` item `Burger` and `Stationary` item `Rafi\'s Pen` cleanly into `items` (remember `\'\'` inside raw SQL strings!) and `SELECT` Stationary items.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'insert_items.sql',
            starterCode: [
              '-- Fix the apostrophe in Rafi\'s Pen so SQLite parses the string cleanly',
              "INSERT INTO items (shop, name, price, stock) VALUES ('Stationary', 'Rafi's Pen', 15, 10);",
              "SELECT id, shop, name, price, stock FROM items WHERE shop = 'Stationary' ORDER BY id;"
            ].join('\n'),
            solutionCode: [
              "INSERT INTO items (shop, name, price, stock) VALUES ('Stationary', 'Rafi''s Pen', 15, 10);",
              "SELECT id, shop, name, price, stock FROM items WHERE shop = 'Stationary' ORDER BY id;"
            ].join('\n'),
            hint: 'Replace `\'Rafi\'s Pen\'` with `\'Rafi\'\'s Pen\'` (two single quotes side by side).',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Query executes without syntax errors', type: 'sqlOk' },
              { label: 'Result includes Rafi\'s Pen', type: 'sqlCellContains', column: 'name', value: "Rafi's Pen" },
              { label: 'Returns 4 Stationary items total', type: 'sqlRowCount', min: 4, max: 4 }
            ]
          },
          {
            id: 'sql-01-s3',
            title: 'Handle duplicate UNIQUE rows with INSERT OR IGNORE',
            goal: 'Use `INSERT OR IGNORE` so inserting the already-existing username `rafi` succeeds without error, then insert `samira` and list `users`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'safe_seed.sql',
            starterCode: [
              '-- Change INSERT INTO to INSERT OR IGNORE INTO on the duplicate row',
              "INSERT INTO users (username, email, password, role, approved, coins, due) VALUES ('rafi', 'rafi@school.edu', 'hash', 'student', 1, 120, 0);",
              "INSERT OR IGNORE INTO users (username, email, password, role, approved, coins, due) VALUES ('samira', 'samira@school.edu', 'hash', 'student', 1, 80, 0);",
              'SELECT id, username, role, coins FROM users ORDER BY id;'
            ].join('\n'),
            solutionCode: [
              "INSERT OR IGNORE INTO users (username, email, password, role, approved, coins, due) VALUES ('rafi', 'rafi@school.edu', 'hash', 'student', 1, 120, 0);",
              "INSERT OR IGNORE INTO users (username, email, password, role, approved, coins, due) VALUES ('samira', 'samira@school.edu', 'hash', 'student', 1, 80, 0);",
              'SELECT id, username, role, coins FROM users ORDER BY id;'
            ].join('\n'),
            hint: 'Add `OR IGNORE` right after the first `INSERT`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Runs cleanly without UNIQUE crash', type: 'sqlOk' },
              { label: 'Adds samira cleanly', type: 'sqlCellContains', column: 'username', value: 'samira' },
              { label: 'Total users is 9 (no duplicate rafi)', type: 'sqlRowCount', min: 9, max: 9 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Forgetting NOT NULL on required fields',
            wrongCode: 'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE);',
            fixedCode: 'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL);',
            symptom: 'Blank `NULL` usernames sneak into the table because SQLite treats `NULL` values as distinct even under `UNIQUE`.',
            why: 'Always pair `UNIQUE` with `NOT NULL` for columns like `username` or `email`.'
          },
          {
            title: 'Forgetting the trailing comma or adding an extra comma before )',
            wrongCode: 'CREATE TABLE t (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n);',
            fixedCode: 'CREATE TABLE t (\n  id INTEGER PRIMARY KEY,\n  name TEXT\n);',
            symptom: 'SQL syntax error: `near ")": syntax error`.',
            why: 'SQL does not allow trailing commas after the last column definition.'
          },
          {
            title: 'Writing raw \'Rafi\'s Pen\' in SQL strings',
            wrongCode: "INSERT INTO items (name) VALUES ('Rafi's Pen');",
            fixedCode: "INSERT INTO items (name) VALUES ('Rafi''s Pen');",
            symptom: 'Syntax error on the apostrophe because SQLite thinks the string ended early.',
            why: 'Inside standalone `.sql` files, double the single quote (`\'\'`) whenever text contains an apostrophe.'
          }
        ],
        practice: {
          prompt: 'Design a `notices` table with an auto-increment `id`, required `title`, `body`, `pinned` defaulting to `0`, and `created_at` defaulting to `CURRENT_TIMESTAMP`.',
          hint: 'Use `CREATE TABLE IF NOT EXISTS notices (...)` with `DEFAULT 0` and `DEFAULT CURRENT_TIMESTAMP`.',
          solutionLang: 'sql',
          solutionCode: [
            'CREATE TABLE IF NOT EXISTS notices (',
            '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
            '    title TEXT NOT NULL,',
            '    body TEXT NOT NULL,',
            '    pinned INTEGER NOT NULL DEFAULT 0,',
            '    created_at TEXT DEFAULT CURRENT_TIMESTAMP',
            ');'
          ].join('\n')
        },
        recap: [
          'Put `PRIMARY KEY AUTOINCREMENT`, `NOT NULL`, `UNIQUE`, `DEFAULT`, and `CHECK` inside `CREATE TABLE` so SQLite protects your data automatically.',
          'SQLite uses simple storage classes: `INTEGER`, `TEXT`, `REAL`, and `NULL` (booleans are stored as `0`/`1`).',
          'Use `PRAGMA table_info(table_name);` anytime to verify a table\'s exact columns and defaults.'
        ],
        quiz: [
          {
            question: 'Which SQLite constraint prevents duplicate usernames from being inserted?',
            options: ['DEFAULT', 'UNIQUE', 'AUTOINCREMENT'],
            correctIndex: 1,
            explanation: '`UNIQUE` enforces that no two non-NULL rows share the same value.'
          },
          {
            question: 'How do you inspect all columns, types, and defaults of the `users` table?',
            options: ['DESCRIBE users;', 'PRAGMA table_info(users);', 'SHOW COLUMNS users;'],
            correctIndex: 1,
            explanation: 'SQLite uses `PRAGMA table_info(table_name);` to inspect schema metadata.'
          },
          {
            question: 'How does SQLite store boolean flags like `approved`?',
            options: ['As INTEGER 0 or 1', 'As a native BOOLEAN type', 'As "TRUE"/"FALSE" strings'],
            correctIndex: 0,
            explanation: 'SQLite has no separate boolean class — it stores false as `0` and true as `1` inside `INTEGER`.'
          }
        ]
      },

      /* ==================================================================
         LESSON 2 — Core Queries, Filtering, Sorting & Safe UPDATE / DELETE
         ================================================================== */
      {
        id: 'sql-02',
        phase: 'sqlite',
        title: 'SELECT, Filtering, Sorting & Safe UPDATE / DELETE',
        summary: 'Master every clause used in real routes: DISTINCT, aliases (AS), LIKE, IN, BETWEEN, IS NULL, ORDER BY, LIMIT, and guarded UPDATE/DELETE.',
        stackBadges: ['SQLite', 'CRUD', 'Filtering'],
        problem: {
          heading: 'Fetching Everything Into Python Wastes Speed and Memory',
          paragraphs: [
            'A common beginner habit is running `SELECT * FROM items` and then looping in Python with `if` statements to filter, search, or find the top 3 items. On 10,000 rows that wastes memory and slows every page load.',
            'SQLite is built to filter (`WHERE`, `LIKE`, `IN`, `IS NULL`), deduplicate (`DISTINCT`), sort (`ORDER BY`), and cap (`LIMIT`) right inside the database engine — returning only the exact rows your Jinja2 template needs.'
          ]
        },
        analogy: {
          title: 'Asking a Librarian for the Exact 3 Books vs Carrying the Whole Shelf',
          paragraphs: [
            'Instead of pulling every book off the shelf onto your desk, `WHERE` tells the librarian which books match, `ORDER BY` sorts them by price or date, and `LIMIT 3` hands you only the top 3.',
            'For edits, `WHERE` is even more critical: `UPDATE items SET price = 20` with **no `WHERE` clause** changes the price of *every single item in the shop*! Always test your `WHERE` condition with `SELECT` first.'
          ]
        },
        diagramId: 'sql-02',
        syntax: {
          intro: 'SQLite reads a `SELECT` query in a logical order: `FROM` -> `WHERE` -> `ORDER BY` -> `LIMIT`. Write clauses in that exact sequence.',
          blocks: [
            {
              lang: 'sql',
              label: 'Everyday Filtering, Pattern Search & Sorting',
              code: [
                'SELECT DISTINCT shop FROM items ORDER BY shop ASC;',
                '',
                'SELECT name, price, (price * stock) AS stock_value',
                'FROM items',
                'WHERE shop = \'Canteen\' AND stock > 0 AND name LIKE \'%a%\'',
                'ORDER BY price DESC',
                'LIMIT 5;',
                '',
                'SELECT title, category, reward FROM works',
                'WHERE taker_id IS NULL AND category IN (\'Coding\', \'Design\');'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Filtering & Update Operators Used Across the Course',
            headers: ['Clause / Operator', 'Meaning', 'School Shop Example'],
            rows: [
              ['DISTINCT', 'Remove duplicate rows from output', '`SELECT DISTINCT category FROM works`'],
              ['expr AS label', 'Rename output column cleanly', '`(price * stock) AS stock_value`'],
              ['AND / OR / NOT', 'Combine or invert filter conditions', '`shop = \'Canteen\' AND price <= 20`'],
              ['LIKE \'%tea%\'', 'Case-insensitive text search (`%` = any chars, `_` = 1 char)', 'Live search bar in Phase 2 & 3'],
              ['IN (\'a\', \'b\')', 'Matches any value in the list', '`status IN (\'open\', \'taken\')`'],
              ['BETWEEN a AND b', 'Inclusive numeric or date range check', '`price BETWEEN 10 AND 30`'],
              ['IS NULL / IS NOT NULL', 'Check missing values (`= NULL` never works!)', '`WHERE taker_id IS NULL`'],
              ['ORDER BY col ASC/DESC', 'Sort lowest-first (`ASC`) or highest-first (`DESC`)', '`ORDER BY reward DESC`'],
              ['LIMIT n', 'Return at most `n` rows', '`LIMIT 3` for top items']
            ]
          },
          compare: {
            beforeTitle: 'Broken NULL Check & Unscoped UPDATE',
            beforeLang: 'sql',
            beforeCode: [
              'SELECT * FROM works WHERE taker_id = NULL;',
              '-- Returns 0 rows ALWAYS!',
              '',
              'UPDATE items SET stock = stock - 1;',
              '-- Disaster: reduces stock of EVERY item!'
            ].join('\n'),
            afterTitle: 'Correct IS NULL & Guarded Conditional UPDATE',
            afterLang: 'sql',
            afterCode: [
              'SELECT * FROM works WHERE taker_id IS NULL;',
              '-- Finds every unassigned work!',
              '',
              'UPDATE items SET stock = stock - 1',
              'WHERE id = 1 AND stock >= 1;'
            ].join('\n')
          }
        },
        example: {
          title: 'Find Affordable In-Stock Items & Update Stock Safely',
          files: [
            {
              filename: 'queries.sql',
              lang: 'sql',
              code: [
                'UPDATE items',
                'SET stock = stock - 1',
                'WHERE id = 1 AND stock >= 1;',
                '',
                'SELECT name, shop, price, stock, (price * stock) AS inventory_value',
                'FROM items',
                'WHERE stock > 0 AND price BETWEEN 10 AND 30',
                'ORDER BY inventory_value DESC',
                'LIMIT 4;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'WHERE id = 1 AND stock >= 1', text: 'Only subtracts 1 if the item actually exists AND has stock available (never goes negative!).' },
            { code: '(price * stock) AS inventory_value', text: 'Computes a derived value right inside SQL and gives the output column a clean name.' },
            { code: 'price BETWEEN 10 AND 30', text: 'Matches prices `>= 10` and `<= 30` inclusively.' },
            { code: 'ORDER BY inventory_value DESC LIMIT 4', text: 'Sorts highest stock value first and returns only the top 4 rows.' }
          ],
          expectedOutput: {
            caption: 'Top 4 In-Stock Items (10–30 Coins)',
            output: 'name     | shop       | price | stock | inventory_value\nBurger   | Canteen    | 30    | 11    | 330\nSamosa   | Canteen    | 15    | 20    | 300\nRuler    | Stationary | 12    | 15    | 180\nNotebook | Stationary | 20    | 8     | 160'
          }
        },
        steps: [
          {
            id: 'sql-02-s1',
            title: 'Filter with WHERE, LIKE & LIMIT',
            goal: 'Select `name`, `shop`, `price` from `items` where `price <= 20` and `name LIKE \'%a%\'`, sorted by `price DESC` with `LIMIT 2`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'filter_items.sql',
            starterCode: [
              'SELECT name, shop, price',
              'FROM items',
              '-- Add WHERE price <= 20 AND name LIKE \'%a%\', ORDER BY price DESC, LIMIT 2',
              'ORDER BY price ASC;'
            ].join('\n'),
            solutionCode: [
              'SELECT name, shop, price',
              'FROM items',
              "WHERE price <= 20 AND name LIKE '%a%'",
              'ORDER BY price DESC',
              'LIMIT 2;'
            ].join('\n'),
            hint: 'Write `WHERE price <= 20 AND name LIKE \'%a%\'`, then `ORDER BY price DESC`, then `LIMIT 2;`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses LIKE pattern match', type: 'codeMatches', pattern: 'LIKE\\s+\'%a%\'' },
              { label: 'Returns at most 2 rows (LIMIT 2)', type: 'sqlRowCount', min: 1, max: 2 },
              { label: 'Top match is Samosa', type: 'sqlCellContains', column: 'name', value: 'Samosa' }
            ]
          },
          {
            id: 'sql-02-s2',
            title: 'Find open unassigned works using IS NULL & IN',
            goal: 'Query `title`, `category`, `reward` from `works` where `taker_id IS NULL` AND `category IN (\'Homework\', \'Design\')`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'open_works.sql',
            starterCode: [
              'SELECT title, category, reward',
              'FROM works',
              '-- Add a WHERE filter for unassigned Homework or Design works',
              ';'
            ].join('\n'),
            solutionCode: [
              'SELECT title, category, reward',
              'FROM works',
              "WHERE taker_id IS NULL AND category IN ('Homework', 'Design');"
            ].join('\n'),
            hint: 'Never write `taker_id = NULL` — always write `taker_id IS NULL`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses WHERE taker_id IS NULL (not = NULL)', type: 'codeMatches', pattern: 'WHERE\\s+taker_id\\s+IS\\s+NULL' },
              { label: 'Uses IN (...) list filter', type: 'codeMatches', pattern: 'category\\s+IN\\s*\\(' },
              { label: 'Returns Math Sheet Summary', type: 'sqlCellContains', column: 'title', value: 'Math Sheet Summary' }
            ]
          },
          {
            id: 'sql-02-s3',
            title: 'Guard an UPDATE with WHERE stock >= 2',
            goal: 'Safely deduct 2 units from `Tea` (`id = 2`) only if `stock >= 2`, then verify `items.stock` never drops below zero.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'safe_update.sql',
            starterCode: [
              '-- Add WHERE id = 2 AND stock >= 2 so stock can never go negative',
              'UPDATE items SET stock = stock - 2;',
              'SELECT id, name, stock FROM items ORDER BY id;'
            ].join('\n'),
            solutionCode: [
              'UPDATE items SET stock = stock - 2 WHERE id = 2 AND stock >= 2;',
              'SELECT id, name, stock FROM items ORDER BY id;'
            ].join('\n'),
            hint: 'Append `WHERE id = 2 AND stock >= 2` right before the semicolon.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'UPDATE checks stock >= 2 in WHERE', type: 'codeMatches', pattern: 'WHERE\\s+id\\s*=\\s*2\\s+AND\\s+stock\\s*>=\\s*2' },
              { label: 'Tea stock becomes 0 cleanly', type: 'sqlCellContains', column: 'stock', value: '0' },
              { label: 'Burger stock stays untouched at 12', type: 'sqlCellContains', column: 'stock', value: '12' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Using = NULL instead of IS NULL',
            wrongCode: 'SELECT * FROM works WHERE completed_at = NULL;',
            fixedCode: 'SELECT * FROM works WHERE completed_at IS NULL;',
            symptom: 'Returns zero rows even though several works have `NULL` completion dates.',
            why: 'In SQL, `NULL` means "unknown", so `NULL = NULL` is never true — always use `IS NULL` or `IS NOT NULL`.'
          },
          {
            title: 'Forgetting WHERE on UPDATE or DELETE',
            wrongCode: 'DELETE FROM topups;',
            fixedCode: 'DELETE FROM topups WHERE id = 3;',
            symptom: 'Every single row in the entire table vanishes instantly!',
            why: 'Always write the `WHERE` condition first — or test it in a `SELECT` before deleting.'
          },
          {
            title: 'Mixing AND and OR without parentheses',
            wrongCode: "WHERE shop = 'Canteen' AND price = 10 OR price = 30",
            fixedCode: "WHERE shop = 'Canteen' AND (price = 10 OR price = 30)",
            symptom: 'Items from `Stationary` costing 30 leak into the Canteen results.',
            why: '`AND` binds tighter than `OR` — wrap `OR` conditions in `(...)`.'
          }
        ],
        practice: {
          prompt: 'Write a query to find the 2 highest-reward `done` works, showing `title`, `category`, and `reward`.',
          hint: 'Filter `WHERE status = \'done\'`, sort `ORDER BY reward DESC`, and finish with `LIMIT 2;`.',
          solutionLang: 'sql',
          solutionCode: [
            'SELECT title, category, reward',
            'FROM works',
            "WHERE status = 'done'",
            'ORDER BY reward DESC',
            'LIMIT 2;'
          ].join('\n')
        },
        recap: [
          'Filter with `WHERE` using `AND`, `OR` (with parentheses!), `LIKE`, `IN`, `BETWEEN`, and `IS NULL`.',
          'Sort results with `ORDER BY col ASC/DESC` and cap rows using `LIMIT`.',
          'Never run `UPDATE` or `DELETE` without a careful `WHERE` guard — adding `AND stock >= ?` stops race bugs.'
        ],
        quiz: [
          {
            question: 'Which condition correctly finds rows where `taker_id` is empty?',
            options: ['WHERE taker_id = NULL', 'WHERE taker_id IS NULL', 'WHERE taker_id == None'],
            correctIndex: 1,
            explanation: 'SQL requires `IS NULL` / `IS NOT NULL` to test for missing values.'
          },
          {
            question: 'What does `LIKE \'%tea%\'` match?',
            options: ['Only exact "tea"', 'Any text containing "tea" anywhere (case-insensitive in SQLite)', 'Only words ending in "tea"'],
            correctIndex: 1,
            explanation: '`%` matches zero or more characters on either side, and SQLite `LIKE` is case-insensitive for ASCII text.'
          },
          {
            question: 'Which order of SQL clauses is valid?',
            options: ['SELECT ... ORDER BY ... WHERE ...', 'SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT ...', 'SELECT ... LIMIT ... FROM ...'],
            correctIndex: 1,
            explanation: 'Always place `FROM`, then `WHERE`, then `ORDER BY`, then `LIMIT`.'
          }
        ]
      },

      /* ==================================================================
         LESSON 3 — Relational Design, FOREIGN KEY, PRAGMA & ALTER TABLE
         ================================================================== */
      {
        id: 'sql-03',
        phase: 'sqlite',
        title: 'Relational Tables, FOREIGN KEY & ALTER TABLE Migrations',
        summary: 'Connect tables cleanly with FOREIGN KEY + PRAGMA foreign_keys = ON, understand the full School Shop schema, and safely evolve tables with ALTER TABLE.',
        stackBadges: ['SQLite', 'Foreign Keys', 'Migrations'],
        problem: {
          heading: 'Why Copying Text Names Everywhere Breaks Your Data',
          paragraphs: [
            'If your `sales` table stores `student_name = "rafi"` and `item_name = "Burger"` instead of numeric IDs (`student_id = 2`, `item_id = 1`), renaming a product or student immediately breaks historical links — and typos like `"Buregr"` create ghost items.',
            'And there is a famous SQLite trap: **SQLite disables `FOREIGN KEY` checks by default!** You must run `PRAGMA foreign_keys = ON;` on every new connection, or invalid IDs (like `student_id = 999`) sneak right in.'
          ]
        },
        analogy: {
          title: 'Linking Student Roll Numbers Instead of Re-Writing Addresses',
          paragraphs: [
            'Every table holds one noun: `users` holds people, `items` holds shop products, `sales` holds receipts, `works` holds tasks. Instead of copying a student\'s email and role into every receipt, `sales` just stores `student_id` pointing to `users.id`.',
            'And when your app grows (like adding `frozen_coins` or `featured`), `ALTER TABLE ... ADD COLUMN` safely upgrades the live table without deleting a single student or sale!'
          ]
        },
        diagramId: 'sql-03',
        syntax: {
          intro: 'Always turn on `PRAGMA foreign_keys = ON;` at connection time, link child tables via `FOREIGN KEY (col) REFERENCES parent(id)`, and migrate live tables using `ALTER TABLE`.',
          blocks: [
            {
              lang: 'sql',
              label: 'Foreign Key Setup + Non-Destructive Schema Migration',
              code: [
                'PRAGMA foreign_keys = ON;',
                '',
                'CREATE TABLE IF NOT EXISTS sales (',
                '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
                '    student_id INTEGER NOT NULL,',
                '    item_id INTEGER NOT NULL,',
                '    unit_price INTEGER NOT NULL,   -- snapshot at purchase time!',
                '    quantity INTEGER NOT NULL DEFAULT 1,',
                '    total_price INTEGER NOT NULL,',
                '    sold_at TEXT DEFAULT CURRENT_TIMESTAMP,',
                '    FOREIGN KEY (student_id) REFERENCES users(id),',
                '    FOREIGN KEY (item_id) REFERENCES items(id)',
                ');',
                '',
                '-- Add a column safely to an existing live table',
                'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'The Full School Shop Schema Used Across This Entire Site',
            headers: ['Table', 'Key Columns', 'Relationships'],
            rows: [
              ['users', 'id, username, role, approved, coins, due, shop', 'Parent for sales, topups, works, requests'],
              ['items', 'id, shop, name, price, stock', 'Parent for sales.item_id'],
              ['sales', 'id, student_id, item_id, shop, unit_price, quantity, total_price, sold_at', 'FK -> users(id) & items(id)'],
              ['topups', 'id, student_id, amount, status', 'FK -> users(id)'],
              ['works', 'id, poster_id, taker_id, title, category, reward, deadline, status, created_at, completed_at', 'FK -> users(id)'],
              ['requests', 'id, vendor_id, kind, item_id, new_name, new_price, new_shop, status', 'Vendor edit/add queue']
            ]
          },
          compare: {
            beforeTitle: 'Dropping Tables to Add a Column (Data Loss!)',
            beforeLang: 'sql',
            beforeCode: [
              'DROP TABLE items;',
              'CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, featured INTEGER);',
              '-- Every existing item AND sale link is wiped out!'
            ].join('\n'),
            afterTitle: 'Safe Migration With ALTER TABLE',
            afterLang: 'sql',
            afterCode: [
              'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;',
              'PRAGMA table_info(items);',
              '-- All existing rows survive with featured = 0!'
            ].join('\n')
          }
        },
        example: {
          title: 'Create Linked Tables With PRAGMA foreign_keys = ON',
          files: [
            {
              filename: 'relations.sql',
              lang: 'sql',
              code: [
                'PRAGMA foreign_keys = ON;',
                '',
                'CREATE TABLE categories (',
                '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
                '    title TEXT UNIQUE NOT NULL',
                ');',
                '',
                'CREATE TABLE snacks (',
                '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
                '    name TEXT NOT NULL,',
                '    category_id INTEGER NOT NULL,',
                '    FOREIGN KEY (category_id) REFERENCES categories(id)',
                ');',
                '',
                'INSERT INTO categories (title) VALUES (\'Hot Food\'), (\'Drinks\');',
                'INSERT INTO snacks (name, category_id) VALUES (\'Burger\', 1), (\'Tea\', 2);',
                'SELECT * FROM snacks;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'PRAGMA foreign_keys = ON;', text: 'Activates foreign-key enforcement on the current SQLite connection (OFF by default!).' },
            { code: 'FOREIGN KEY (category_id) REFERENCES categories(id)', text: 'Guarantees every snack belongs to a real category ID; `category_id = 99` is rejected.' },
            { code: 'unit_price (Price Snapshot)', text: 'In `sales`, copying `unit_price` at purchase time prevents later price changes from rewriting past revenue.' },
            { code: 'ALTER TABLE ... ADD COLUMN', text: 'Adds a new column with a `DEFAULT` value while keeping every existing row intact.' }
          ],
          expectedOutput: {
            caption: 'snacks Table (Linked to categories.id)',
            output: 'id | name   | category_id\n1  | Burger | 1\n2  | Tea    | 2'
          }
        },
        steps: [
          {
            id: 'sql-03-s1',
            title: 'Turn on PRAGMA foreign_keys & link two tables',
            goal: 'Enable `PRAGMA foreign_keys = ON;` and add `FOREIGN KEY (category_id) REFERENCES categories(id)` to the `snacks` table.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'fk_setup.sql',
            starterCode: [
              '-- Enable foreign keys first!',
              '',
              'CREATE TABLE categories (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT UNIQUE NOT NULL);',
              'CREATE TABLE snacks (',
              '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
              '    name TEXT NOT NULL,',
              '    category_id INTEGER NOT NULL',
              '    -- Add FOREIGN KEY (category_id) REFERENCES categories(id)',
              ');',
              "INSERT INTO categories (title) VALUES ('Hot Food');",
              "INSERT INTO snacks (name, category_id) VALUES ('Burger', 1);",
              'SELECT * FROM snacks;'
            ].join('\n'),
            solutionCode: [
              'PRAGMA foreign_keys = ON;',
              'CREATE TABLE categories (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT UNIQUE NOT NULL);',
              'CREATE TABLE snacks (',
              '    id INTEGER PRIMARY KEY AUTOINCREMENT,',
              '    name TEXT NOT NULL,',
              '    category_id INTEGER NOT NULL,',
              '    FOREIGN KEY (category_id) REFERENCES categories(id)',
              ');',
              "INSERT INTO categories (title) VALUES ('Hot Food');",
              "INSERT INTO snacks (name, category_id) VALUES ('Burger', 1);",
              'SELECT * FROM snacks;'
            ].join('\n'),
            hint: 'Put `PRAGMA foreign_keys = ON;` at the top, add a comma after `NOT NULL`, then write `FOREIGN KEY (category_id) REFERENCES categories(id)`.',
            labConfig: { useCanonicalSeed: false, seedSql: '' },
            checks: [
              { label: 'Enables PRAGMA foreign_keys = ON', type: 'codeMatches', pattern: 'PRAGMA\\s+foreign_keys\\s*=\\s*ON' },
              { label: 'Defines FOREIGN KEY ... REFERENCES categories(id)', type: 'codeMatches', pattern: 'FOREIGN\\s+KEY\\s*\\(\\s*category_id\\s*\\)\\s+REFERENCES\\s+categories\\s*\\(\\s*id\\s*\\)' },
              { label: 'Inserts and returns Burger linked to category 1', type: 'sqlCellContains', column: 'name', value: 'Burger' }
            ]
          },
          {
            id: 'sql-03-s2',
            title: 'Migrate a live table with ALTER TABLE',
            goal: 'Add a `featured` column (`INTEGER NOT NULL DEFAULT 0`) to the existing `items` table without losing rows, and inspect with `PRAGMA table_info(items);`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'migrate.sql',
            starterCode: [
              '-- Add column featured (INTEGER NOT NULL DEFAULT 0) to items',
              '',
              'PRAGMA table_info(items);'
            ].join('\n'),
            solutionCode: [
              'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;',
              'PRAGMA table_info(items);'
            ].join('\n'),
            hint: 'Write `ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses ALTER TABLE items ADD COLUMN featured', type: 'codeMatches', pattern: 'ALTER\\s+TABLE\\s+items\\s+ADD\\s+(?:COLUMN\\s+)?featured' },
              { label: 'Schema now includes featured column', type: 'sqlCellContains', column: 'name', value: 'featured' },
              { label: 'items table now has 6 columns', type: 'sqlRowCount', min: 6, max: 6 }
            ]
          },
          {
            id: 'sql-03-s3',
            title: 'Inspect price snapshots in sales',
            goal: 'Query `id`, `student_id`, `item_id`, `unit_price`, `quantity`, `total_price` from `sales` for `Canteen` orders to see how foreign keys & snapshots work together.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'snapshots.sql',
            starterCode: [
              '-- Select id, student_id, item_id, unit_price, quantity, total_price from Canteen sales',
              'SELECT id, student_id, item_id',
              'FROM sales',
              "WHERE shop = 'Canteen'",
              'LIMIT 5;'
            ].join('\n'),
            solutionCode: [
              'SELECT id, student_id, item_id, unit_price, quantity, total_price',
              'FROM sales',
              "WHERE shop = 'Canteen'",
              'LIMIT 5;'
            ].join('\n'),
            hint: 'Add `unit_price, quantity, total_price` to the `SELECT` column list.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Includes unit_price column', type: 'sqlHasColumn', column: 'unit_price' },
              { label: 'Includes total_price column', type: 'sqlHasColumn', column: 'total_price' },
              { label: 'Returns 5 Canteen receipt rows', type: 'sqlRowCount', min: 5, max: 5 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Assuming SQLite enforces FOREIGN KEY automatically',
            wrongCode: '-- Missing PRAGMA on a fresh SQLite connection!\nINSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)\nVALUES (999, 1, \'Canteen\', 30, 1, 30, \'2026-03-05 12:00:00\');',
            fixedCode: 'PRAGMA foreign_keys = ON;\nINSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)\nVALUES (2, 1, \'Canteen\', 30, 1, 30, \'2026-03-05 12:00:00\');',
            symptom: 'Orphan rows (`student_id = 999`) insert without error.',
            why: 'For backward compatibility, SQLite leaves foreign keys OFF until you run `PRAGMA foreign_keys = ON;`.'
          },
          {
            title: 'Missing DEFAULT when adding a NOT NULL column',
            wrongCode: 'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL;',
            fixedCode: 'ALTER TABLE items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;',
            symptom: 'Error: `Cannot add a NOT NULL column with default value NULL`.',
            why: 'Existing rows need a value for the new column right away, so supply `DEFAULT`.'
          },
          {
            title: 'Not saving a unit_price snapshot on receipts',
            wrongCode: '-- Later joining items.price for old sales revenue!',
            fixedCode: '-- Save unit_price & total_price inside sales at checkout time',
            symptom: 'Changing Burger from 30 -> 35 silently changes last month\'s total revenue.',
            why: 'Historical facts (receipts) must snapshot prices when created, never recompute from live catalog prices.'
          }
        ],
        practice: {
          prompt: 'Write the SQL migration to add a `notes TEXT DEFAULT \'\'` column to `topups`, then check it with `PRAGMA table_info(topups);`.',
          hint: 'Use `ALTER TABLE topups ADD COLUMN notes TEXT DEFAULT \'\';`.',
          solutionLang: 'sql',
          solutionCode: "ALTER TABLE topups ADD COLUMN notes TEXT DEFAULT '';\nPRAGMA table_info(topups);"
        },
        recap: [
          'Split data into focused noun tables (`users`, `items`, `sales`, `works`, `topups`) connected by numeric IDs.',
          'Always run `PRAGMA foreign_keys = ON;` on every new SQLite connection.',
          'Use `ALTER TABLE ... ADD COLUMN ... DEFAULT ...` to evolve live databases without losing existing records.'
        ],
        quiz: [
          {
            question: 'What happens if you declare a `FOREIGN KEY` in SQLite but never run `PRAGMA foreign_keys = ON;`?',
            options: ['SQLite still enforces it automatically', 'SQLite ignores the foreign key rule on that connection', 'CREATE TABLE throws an error'],
            correctIndex: 1,
            explanation: 'Foreign key enforcement is OFF by default in SQLite and must be turned on per connection.'
          },
          {
            question: 'Why does the `sales` table store `unit_price` even though `items` already has `price`?',
            options: ['It is a mistake', 'So future price edits never rewrite historical receipts', 'JOIN cannot read numbers'],
            correctIndex: 1,
            explanation: 'Snapshotting the purchase-time price keeps historical revenue accurate forever.'
          },
          {
            question: 'Which command adds a new column to an existing table without deleting data?',
            options: ['DROP TABLE ...', 'ALTER TABLE ... ADD COLUMN ...', 'UPDATE SCHEMA ...'],
            correctIndex: 1,
            explanation: '`ALTER TABLE` upgrades live tables safely while keeping all existing rows.'
          }
        ]
      },

      /* ==================================================================
         LESSON 4 — Combining Tables With INNER JOIN, LEFT JOIN & COALESCE
         ================================================================== */
      {
        id: 'sql-04',
        phase: 'sqlite',
        title: 'INNER JOIN, LEFT JOIN, Aliases & COALESCE()',
        summary: 'Reconnect linked IDs back into readable names with table aliases, master INNER JOIN vs LEFT JOIN, and turn NULL gaps into clean 0s with COALESCE.',
        stackBadges: ['SQLite', 'JOIN', 'COALESCE'],
        problem: {
          heading: 'Raw Foreign Key IDs Mean Nothing to Humans',
          paragraphs: [
            'A receipt showing `student_id = 2, item_id = 1` is great for storage, but a student or admin wants to read `"rafi bought Burger for 30 coins"`. Running separate Python queries inside a loop for every receipt (the N+1 bug) makes pages crawl.',
            'With `JOIN`, SQLite stitches `sales`, `users`, and `items` together in **one fast query**. Choosing `LEFT JOIN` + `COALESCE()` also reveals items with *zero* sales (`Ruler`) instead of silently hiding them.'
          ]
        },
        analogy: {
          title: 'Matching Receipt Tickets to Name Lists',
          paragraphs: [
            'Think of `sales` as receipts with ticket numbers. **`INNER JOIN`** keeps ONLY rows that find a match in both tables (like receipts matching a real item).',
            '**`LEFT JOIN`** keeps **every row from the left table** even if there is no match on the right — filling the missing side with `NULL`. Then `COALESCE(value, 0)` swaps that ugly `NULL` for a clean `0`.'
          ]
        },
        diagramId: 'sql-04',
        syntax: {
          intro: 'Give every table a short alias (`s`, `u`, `i`), match primary key = foreign key in `ON`, and use `LEFT JOIN` + `COALESCE()` whenever zero-match rows still belong in your report.',
          blocks: [
            {
              lang: 'sql',
              label: '3-Table INNER JOIN vs Zero-Safe LEFT JOIN',
              code: [
                '-- 3-table receipt feed',
                'SELECT s.id, u.username, i.name AS item_name, s.quantity, s.total_price',
                'FROM sales s',
                'INNER JOIN users u ON s.student_id = u.id',
                'INNER JOIN items i ON s.item_id = i.id',
                'ORDER BY s.id DESC;',
                '',
                '-- Keep unsold items (like Ruler) visible with 0!',
                'SELECT i.name, COALESCE(SUM(s.quantity), 0) AS units_sold',
                'FROM items i',
                'LEFT JOIN sales s ON i.id = s.item_id',
                'GROUP BY i.id, i.name',
                'ORDER BY units_sold DESC;'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'JOIN & NULL Helpers Used Across Phases 4–5',
            headers: ['Pattern', 'What It Keeps', 'Typical Use'],
            rows: [
              ['INNER JOIN (or JOIN)', 'Only rows matching in BOTH tables', 'Completed sales receipts'],
              ['LEFT JOIN', 'ALL left rows + matches (`NULL` if none)', 'All items incl. unsold `Ruler`'],
              ['Table alias (`FROM sales s`)', 'Short prefix to prevent ambiguous `id` / `shop`', 'Multi-table queries'],
              ['COALESCE(expr, 0)', 'First non-NULL value (replaces `NULL` with `0`)', 'Safe sums & chart numbers'],
              ['IFNULL(expr, fallback)', 'SQLite 2-arg shorthand for `COALESCE`', 'Display labels like `"Unassigned"`']
            ]
          },
          compare: {
            beforeTitle: 'INNER JOIN (Silently Hides Zero-Sale Items)',
            beforeLang: 'sql',
            beforeCode: [
              'SELECT i.name, SUM(s.quantity) AS sold',
              'FROM items i',
              'INNER JOIN sales s ON i.id = s.item_id',
              'GROUP BY i.name;',
              '-- "Ruler" disappears completely!'
            ].join('\n'),
            afterTitle: 'LEFT JOIN + COALESCE (Shows Every Item Honestly)',
            afterLang: 'sql',
            afterCode: [
              'SELECT i.name, COALESCE(SUM(s.quantity), 0) AS sold',
              'FROM items i',
              'LEFT JOIN sales s ON i.id = s.item_id',
              'GROUP BY i.name;',
              '-- "Ruler" appears cleanly with sold = 0!'
            ].join('\n')
          }
        },
        example: {
          title: 'Full Readable Sales Feed + Unsold Items Report',
          files: [
            {
              filename: 'joins.sql',
              lang: 'sql',
              code: [
                'SELECT s.id, u.username AS buyer, i.name AS item, s.total_price',
                'FROM sales s',
                'INNER JOIN users u ON s.student_id = u.id',
                'INNER JOIN items i ON s.item_id = i.id',
                'ORDER BY s.id DESC',
                'LIMIT 5;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'FROM sales s', text: 'Aliases `sales` as `s` so every column reference stays crisp and unambiguous.' },
            { code: 'INNER JOIN users u ON s.student_id = u.id', text: 'Attaches the buyer\'s username from `users` to each receipt row.' },
            { code: 'INNER JOIN items i ON s.item_id = i.id', text: 'Attaches the item\'s current name from `items` to the same row.' },
            { code: 'u.username AS buyer', text: 'Gives clear column keys for Jinja2 (`row["buyer"]`, `row["item"]`).' }
          ],
          expectedOutput: {
            caption: 'Latest 5 Readable Receipts',
            output: 'id | buyer | item     | total_price\n14 | nadia | Notebook | 20\n13 | tarik | Tea      | 20\n12 | maya  | Burger   | 30\n11 | rafi  | Samosa   | 30\n10 | nadia | Samosa   | 30'
          }
        },
        steps: [
          {
            id: 'sql-04-s1',
            title: 'Join sales, users, and items in one query',
            goal: 'Complete the 3-table `INNER JOIN` returning `s.id`, `u.username AS buyer`, `i.name AS item`, and `s.total_price` ordered by `s.id DESC LIMIT 5`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'sales_feed.sql',
            starterCode: [
              'SELECT s.id, u.username AS buyer, i.name AS item, s.total_price',
              'FROM sales s',
              'INNER JOIN users u ON s.student_id = u.id',
              '-- Join the items table here so item names appear',
              'ORDER BY s.id DESC',
              'LIMIT 5;'
            ].join('\n'),
            solutionCode: [
              'SELECT s.id, u.username AS buyer, i.name AS item, s.total_price',
              'FROM sales s',
              'INNER JOIN users u ON s.student_id = u.id',
              'INNER JOIN items i ON s.item_id = i.id',
              'ORDER BY s.id DESC',
              'LIMIT 5;'
            ].join('\n'),
            hint: 'Add `INNER JOIN items i ON s.item_id = i.id` right below the `users` join.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Joins items with ON s.item_id = i.id', type: 'codeMatches', pattern: 'JOIN\\s+items\\s+i\\s+ON\\s+s\\.item_id\\s*=\\s*i\\.id' },
              { label: 'Returns 5 rows', type: 'sqlRowCount', min: 5, max: 5 },
              { label: 'Includes buyer nadia and item Notebook', type: 'sqlCellContains', column: 'item', value: 'Notebook' }
            ]
          },
          {
            id: 'sql-04-s2',
            title: 'Keep unsold items using LEFT JOIN + COALESCE',
            goal: 'Switch to `LEFT JOIN sales s` and wrap `SUM(s.quantity)` in `COALESCE(..., 0)` so `Ruler` shows `units_sold = 0` instead of disappearing or showing `NULL`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'all_items_sales.sql',
            starterCode: [
              'SELECT i.name, SUM(s.quantity) AS units_sold',
              'FROM items i',
              'INNER JOIN sales s ON i.id = s.item_id',
              'GROUP BY i.name',
              'ORDER BY units_sold DESC;'
            ].join('\n'),
            solutionCode: [
              'SELECT i.name, COALESCE(SUM(s.quantity), 0) AS units_sold',
              'FROM items i',
              'LEFT JOIN sales s ON i.id = s.item_id',
              'GROUP BY i.name',
              'ORDER BY units_sold DESC;'
            ].join('\n'),
            hint: 'Change `INNER JOIN` to `LEFT JOIN` and `SUM(s.quantity)` to `COALESCE(SUM(s.quantity), 0)`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses LEFT JOIN', type: 'codeMatches', pattern: 'LEFT\\s+JOIN' },
              { label: 'Uses COALESCE(..., 0)', type: 'codeMatches', pattern: 'COALESCE\\s*\\(' },
              { label: 'Returns all 6 items including Ruler', type: 'sqlRowCount', min: 6, max: 6 },
              { label: 'Ruler is preserved in result', type: 'sqlCellContains', column: 'name', value: 'Ruler' }
            ]
          },
          {
            id: 'sql-04-s3',
            title: 'Show every student & their assigned work (or None)',
            goal: 'Use `LEFT JOIN works w ON u.id = w.taker_id` for `u.role = \'student\'` and replace missing titles with `COALESCE(w.title, \'No work taken\') AS assigned_work`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'student_works.sql',
            starterCode: [
              'SELECT u.username, w.title AS assigned_work',
              'FROM users u',
              'LEFT JOIN works w ON u.id = w.taker_id',
              "WHERE u.role = 'student'",
              'ORDER BY u.username ASC;'
            ].join('\n'),
            solutionCode: [
              "SELECT u.username, COALESCE(w.title, 'No work taken') AS assigned_work",
              'FROM users u',
              'LEFT JOIN works w ON u.id = w.taker_id',
              "WHERE u.role = 'student'",
              'ORDER BY u.username ASC;'
            ].join('\n'),
            hint: 'Wrap `w.title` in `COALESCE(w.title, \'No work taken\')`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses COALESCE for NULL fallback text', type: 'codeMatches', pattern: 'COALESCE\\s*\\(\\s*w\\.title' },
              { label: 'Includes No work taken for karim', type: 'sqlCellContains', column: 'assigned_work', value: 'No work taken' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Forgetting the ON condition (Cartesian Explosion)',
            wrongCode: 'SELECT * FROM sales JOIN items;',
            fixedCode: 'SELECT * FROM sales s JOIN items i ON s.item_id = i.id;',
            symptom: 'Every single sale pairs with every single item (`14 * 6 = 84` nonsense rows!).',
            why: 'Always supply `ON child.fk_id = parent.id` so only matching rows connect.'
          },
          {
            title: 'Putting right-table filter in WHERE after a LEFT JOIN',
            wrongCode: 'FROM items i LEFT JOIN sales s ON i.id = s.item_id WHERE s.quantity > 0',
            fixedCode: 'FROM items i LEFT JOIN sales s ON i.id = s.item_id AND s.quantity > 0',
            symptom: '`LEFT JOIN` secretly turns back into `INNER JOIN` because `NULL > 0` is false!',
            why: 'Extra conditions on the optional right table belong inside the `ON` clause.'
          },
          {
            title: 'Ambiguous column name id or shop',
            wrongCode: 'SELECT id, name FROM sales JOIN items ON sales.item_id = items.id;',
            fixedCode: 'SELECT s.id, i.name FROM sales s JOIN items i ON s.item_id = i.id;',
            symptom: '`OperationalError: ambiguous column name: id`.',
            why: 'Both tables have an `id` column — always prefix with the table alias (`s.id`, `i.name`).'
          }
        ],
        practice: {
          prompt: 'List every `topups` row with the student\'s `username`, `amount`, and `status`, ordered newest `t.id DESC`.',
          hint: 'Use `FROM topups t INNER JOIN users u ON t.student_id = u.id`.',
          solutionLang: 'sql',
          solutionCode: [
            'SELECT t.id, u.username, t.amount, t.status',
            'FROM topups t',
            'INNER JOIN users u ON t.student_id = u.id',
            'ORDER BY t.id DESC;'
          ].join('\n')
        },
        recap: [
          'Use `INNER JOIN` when both sides must match, and `LEFT JOIN` to keep zero-match rows from the left table.',
          'Always prefix columns with table aliases (`s.id`, `u.username`, `i.name`) in multi-table queries.',
          'Wrap optional aggregates or labels in `COALESCE(val, 0)` so templates and charts never crash on `NULL`.'
        ],
        quiz: [
          {
            question: 'Which JOIN keeps an item like `Ruler` even when it has zero rows in `sales`?',
            options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN'],
            correctIndex: 1,
            explanation: '`LEFT JOIN` keeps every row from the left table (`items`) and fills missing right-table values with `NULL`.'
          },
          {
            question: 'What does `COALESCE(SUM(s.quantity), 0)` return if an item has no sales?',
            options: ['NULL', '0', 'An error'],
            correctIndex: 1,
            explanation: '`COALESCE` returns the first non-NULL value, safely turning `NULL` into `0`.'
          },
          {
            question: 'Why do we write `s.id` instead of just `id` after joining `sales` and `items`?',
            options: ['Shorter typing only', 'Both tables have an `id` column so bare `id` is ambiguous', 'SQLite requires aliases on all SELECTs'],
            correctIndex: 1,
            explanation: 'Table prefixes tell SQLite unambiguously which table\'s column you want.'
          }
        ]
      },

      /* ==================================================================
         LESSON 5 — GROUP BY, Aggregates, HAVING, CASE WHEN & ROUND()
         ================================================================== */
      {
        id: 'sql-05',
        phase: 'sqlite',
        title: 'GROUP BY, Aggregates, HAVING, CASE WHEN & ROUND()',
        summary: 'Collapse thousands of raw rows into clean KPI summaries using COUNT, SUM, AVG, MIN, MAX, HAVING, and single-pass CASE WHEN counters.',
        stackBadges: ['SQLite', 'Aggregates', 'CASE WHEN'],
        problem: {
          heading: 'Python Loops Cannot Match SQLite Summary Power',
          paragraphs: [
            'To power Phase 5\'s Analytics Dashboard ("approved vs pending users", "total revenue per shop", "average work reward per category"), fetching every row into Python and building manual dicts is slow and repetitive.',
            'SQLite\'s `GROUP BY` collapses rows into buckets, computes `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` in microseconds, filters whole buckets with `HAVING`, and splits sub-counts using `CASE WHEN` — all in one scan!'
          ]
        },
        analogy: {
          title: 'Sorting Coins Into Labeled Jars Before Counting',
          paragraphs: [
            'Imagine dumping 100 receipts on a table. **`WHERE`** throws away receipts you do not want *before* sorting. **`GROUP BY shop`** sorts the remaining receipts into separate jars (`Canteen` jar, `Stationary` jar).',
            'Then aggregates (`SUM`, `AVG`, `COUNT`) measure each jar, and **`HAVING`** removes any jar that doesn\'t meet a total rule (like "only show shops with revenue >= 100").'
          ]
        },
        diagramId: 'sql-05',
        syntax: {
          intro: 'Remember the golden rule: **`WHERE` filters rows BEFORE `GROUP BY`; `HAVING` filters groups AFTER `GROUP BY`.** Use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` to count sub-groups in one query.',
          blocks: [
            {
              lang: 'sql',
              label: 'Single-Pass KPIs With GROUP BY, CASE WHEN & HAVING',
              code: [
                'SELECT',
                '    role,',
                '    COUNT(*) AS total_users,',
                '    SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_users,',
                '    SUM(CASE WHEN approved = 0 THEN 1 ELSE 0 END) AS pending_users',
                'FROM users',
                'GROUP BY role',
                'ORDER BY total_users DESC;',
                '',
                'SELECT shop, COUNT(*) AS orders, SUM(total_price) AS revenue,',
                '       ROUND(AVG(total_price), 2) AS avg_order',
                'FROM sales',
                'GROUP BY shop',
                'HAVING SUM(total_price) >= 100;'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Aggregate Functions & Conditional Counting',
            headers: ['Function / Clause', 'What It Returns', 'Important Detail'],
            rows: [
              ['COUNT(*) / COUNT(col)', 'Row count / non-NULL values count', '`COUNT(DISTINCT col)` counts unique values'],
              ['SUM(col)', 'Total across the group', 'Returns `NULL` on empty sets — wrap in `COALESCE`'],
              ['AVG(col) / MIN / MAX', 'Average, smallest, largest value', 'Use `ROUND(AVG(col), 2)` for clean display'],
              ['GROUP BY col', 'One output row per unique value of `col`', 'Non-aggregated SELECT cols belong in `GROUP BY`'],
              ['HAVING cond', 'Filters **after** grouping', 'Can check `SUM(...)` / `COUNT(...)`'],
              ['CASE WHEN c THEN a ELSE b END', 'Inline SQL `if / else`', 'Great for approved/pending or done/late counts']
            ]
          },
          compare: {
            beforeTitle: 'Wrong: Filtering Aggregate Inside WHERE',
            beforeLang: 'sql',
            beforeCode: [
              'SELECT shop, SUM(total_price) AS rev',
              'FROM sales',
              'WHERE SUM(total_price) >= 100  -- ERROR!',
              'GROUP BY shop;'
            ].join('\n'),
            afterTitle: 'Right: Filtering Aggregate Inside HAVING',
            afterLang: 'sql',
            afterCode: [
              'SELECT shop, SUM(total_price) AS rev',
              'FROM sales',
              'GROUP BY shop',
              'HAVING SUM(total_price) >= 100;'
            ].join('\n')
          }
        },
        example: {
          title: 'Category Price Guide With MIN, AVG, MAX & Done Count',
          files: [
            {
              filename: 'aggregates.sql',
              lang: 'sql',
              code: [
                'SELECT',
                '    category,',
                '    COUNT(*) AS total_works,',
                '    MIN(reward) AS min_reward,',
                '    ROUND(AVG(reward), 1) AS avg_reward,',
                '    MAX(reward) AS max_reward,',
                "    SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count",
                'FROM works',
                'GROUP BY category',
                'ORDER BY avg_reward DESC;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'GROUP BY category', text: 'Creates one bucket per work category (`Coding`, `Design`, `Homework`, `Errand`).' },
            { code: 'ROUND(AVG(reward), 1)', text: 'Rounds messy decimals like `42.5000` into a tidy `42.5`.' },
            { code: 'SUM(CASE WHEN status = \'done\' THEN 1 ELSE 0 END)', text: 'Adds `1` only for done rows and `0` otherwise — counts a subset without a second query!' },
            { code: 'ORDER BY avg_reward DESC', text: 'Ranks categories from highest to lowest typical reward.' }
          ],
          expectedOutput: {
            caption: 'Work Category Analytics Summary',
            output: 'category | total_works | min_reward | avg_reward | max_reward | done_count\nCoding   | 2           | 50         | 55         | 60         | 1\nDesign   | 2           | 40         | 42.5       | 45         | 1\nHomework | 2           | 25         | 27.5       | 30         | 1\nErrand   | 2           | 15         | 17.5       | 20         | 1'
          }
        },
        steps: [
          {
            id: 'sql-05-s1',
            title: 'Count approved vs pending users with CASE WHEN',
            goal: 'Group `users` by `role` showing `COUNT(*) AS total_users`, `approved_users` (`approved = 1`), and `pending_users` (`approved = 0`).',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'users_by_role.sql',
            starterCode: [
              'SELECT',
              '    role,',
              '    COUNT(*) AS total_users,',
              '    -- Add approved_users and pending_users using SUM(CASE WHEN ... THEN 1 ELSE 0 END)',
              '    0 AS approved_users',
              'FROM users',
              'GROUP BY role',
              'ORDER BY total_users DESC;'
            ].join('\n'),
            solutionCode: [
              'SELECT',
              '    role,',
              '    COUNT(*) AS total_users,',
              '    SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_users,',
              '    SUM(CASE WHEN approved = 0 THEN 1 ELSE 0 END) AS pending_users',
              'FROM users',
              'GROUP BY role',
              'ORDER BY total_users DESC;'
            ].join('\n'),
            hint: 'Use `SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_users` and the same for `approved = 0`.',
            labConfig: {
              useCanonicalSeed: true,
              chart: { type: 'bar', labelCol: 'role', valueCol: 'total_users', title: 'Users by Role' }
            },
            checks: [
              { label: 'Uses CASE WHEN conditional sum', type: 'codeMatches', pattern: 'CASE\\s+WHEN\\s+approved\\s*=\\s*1' },
              { label: 'Includes approved_users & pending_users columns', type: 'sqlHasColumn', column: 'pending_users' },
              { label: 'Returns 3 roles (student, vendor, admin)', type: 'sqlRowCount', min: 3, max: 3 }
            ]
          },
          {
            id: 'sql-05-s2',
            title: 'Summarize shop revenue & filter with HAVING',
            goal: 'Group `sales` by `shop` computing `COUNT(*) AS orders`, `SUM(total_price) AS revenue`, and `ROUND(AVG(total_price), 2) AS avg_order`, keeping only shops with `HAVING SUM(total_price) >= 100`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'shop_revenue.sql',
            starterCode: [
              'SELECT shop, COUNT(*) AS orders, SUM(total_price) AS revenue, ROUND(AVG(total_price), 2) AS avg_order',
              'FROM sales',
              'GROUP BY shop',
              '-- Filter grouped shops whose revenue is at least 100',
              ';'
            ].join('\n'),
            solutionCode: [
              'SELECT shop, COUNT(*) AS orders, SUM(total_price) AS revenue, ROUND(AVG(total_price), 2) AS avg_order',
              'FROM sales',
              'GROUP BY shop',
              'HAVING SUM(total_price) >= 100;'
            ].join('\n'),
            hint: 'Add `HAVING SUM(total_price) >= 100` after `GROUP BY shop`.',
            labConfig: {
              useCanonicalSeed: true,
              chart: { type: 'bar', labelCol: 'shop', valueCol: 'revenue', title: 'Shops With Revenue >= 100' }
            },
            checks: [
              { label: 'Uses HAVING clause after GROUP BY', type: 'codeMatches', pattern: 'HAVING\\s+SUM\\s*\\(\\s*total_price\\s*\\)\\s*>=\\s*100' },
              { label: 'Uses ROUND(AVG(...), 2)', type: 'codeMatches', pattern: 'ROUND\\s*\\(\\s*AVG' },
              { label: 'Returns only Canteen (Stationary is 70)', type: 'sqlRowCount', min: 1, max: 1 }
            ]
          },
          {
            id: 'sql-05-s3',
            title: 'Build a category reward range report',
            goal: 'Group `works` by `category` showing `MIN(reward) AS min_r`, `ROUND(AVG(reward), 1) AS avg_r`, and `MAX(reward) AS max_r` sorted by `avg_r DESC`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'category_guide.sql',
            starterCode: [
              'SELECT',
              '    category,',
              '    -- Add min_r, avg_r (rounded to 1 decimal), and max_r',
              '    COUNT(*) AS total',
              'FROM works',
              'GROUP BY category',
              'ORDER BY category ASC;'
            ].join('\n'),
            solutionCode: [
              'SELECT',
              '    category,',
              '    MIN(reward) AS min_r,',
              '    ROUND(AVG(reward), 1) AS avg_r,',
              '    MAX(reward) AS max_r',
              'FROM works',
              'GROUP BY category',
              'ORDER BY avg_r DESC;'
            ].join('\n'),
            hint: 'Select `MIN(reward) AS min_r, ROUND(AVG(reward), 1) AS avg_r, MAX(reward) AS max_r` and order by `avg_r DESC`.',
            labConfig: {
              useCanonicalSeed: true,
              chart: { type: 'bar', labelCol: 'category', valueCol: 'avg_r', title: 'Average Work Reward by Category' }
            },
            checks: [
              { label: 'Includes min_r, avg_r, max_r columns', type: 'sqlHasColumn', column: 'avg_r' },
              { label: 'Returns all 4 categories', type: 'sqlRowCount', min: 4, max: 4 },
              { label: 'Coding average is 55', type: 'sqlCellContains', column: 'avg_r', value: '55' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Putting SUM() or COUNT() inside WHERE',
            wrongCode: 'SELECT shop, SUM(total_price) FROM sales WHERE SUM(total_price) > 100 GROUP BY shop;',
            fixedCode: 'SELECT shop, SUM(total_price) FROM sales GROUP BY shop HAVING SUM(total_price) > 100;',
            symptom: '`OperationalError: misuse of aggregate function SUM()`.',
            why: '`WHERE` runs before groups exist; use `HAVING` to filter grouped totals.'
          },
          {
            title: 'Forgetting ELSE 0 in SUM(CASE WHEN ...)',
            wrongCode: 'SUM(CASE WHEN approved = 0 THEN 1 END)',
            fixedCode: 'SUM(CASE WHEN approved = 0 THEN 1 ELSE 0 END)',
            symptom: 'Roles with zero pending users return `NULL` instead of `0`.',
            why: 'Adding `ELSE 0` guarantees a clean numeric `0` every single time.'
          },
          {
            title: 'Selecting raw ungrouped columns alongside SUM()',
            wrongCode: 'SELECT name, SUM(total_price) FROM sales;',
            fixedCode: 'SELECT shop, SUM(total_price) FROM sales GROUP BY shop;',
            symptom: 'SQLite silently picks an arbitrary row for `name` instead of meaningful per-group rows.',
            why: 'Every non-aggregated column in `SELECT` should appear in `GROUP BY`.'
          }
        ],
        practice: {
          prompt: 'Query `sales` grouped by `item_id` returning `item_id` and `SUM(quantity) AS total_units`, keeping only items with `total_units >= 4`.',
          hint: 'Use `GROUP BY item_id HAVING SUM(quantity) >= 4 ORDER BY total_units DESC;`.',
          solutionLang: 'sql',
          solutionCode: [
            'SELECT item_id, SUM(quantity) AS total_units',
            'FROM sales',
            'GROUP BY item_id',
            'HAVING SUM(quantity) >= 4',
            'ORDER BY total_units DESC;'
          ].join('\n')
        },
        recap: [
          'Use `GROUP BY` with `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, and `ROUND()` to turn raw rows into summaries.',
          '`WHERE` filters rows **before** grouping; `HAVING` filters buckets **after** grouping.',
          '`SUM(CASE WHEN cond THEN 1 ELSE 0 END)` computes multiple sub-counts in one fast database pass.'
        ],
        quiz: [
          {
            question: 'Which clause filters groups *after* `GROUP BY` has calculated `SUM()`?',
            options: ['WHERE', 'HAVING', 'LIMIT'],
            correctIndex: 1,
            explanation: '`HAVING` runs after `GROUP BY`, so it can inspect aggregate results like `SUM()` or `COUNT()`.'
          },
          {
            question: 'What does `SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END)` compute?',
            options: ['Total reward of late works', 'Count of rows where status is "late" (0 if none)', 'Syntax error'],
            correctIndex: 1,
            explanation: 'Each matching row contributes `1` and non-matching rows contribute `0`, giving a safe count.'
          },
          {
            question: 'Why wrap `AVG(reward)` inside `ROUND(AVG(reward), 1)`?',
            options: ['AVG only works inside ROUND', 'To format long decimals cleanly for tables and charts', 'To avoid NULLs'],
            correctIndex: 1,
            explanation: '`ROUND(num, decimals)` trims long floating-point averages into readable numbers.'
          }
        ]
      },

      /* ==================================================================
         LESSON 6 — Dates, Timestamps, Text Helpers & strftime()
         ================================================================== */
      {
        id: 'sql-06',
        phase: 'sqlite',
        title: 'ISO-8601 Dates, strftime() & Text Helpers',
        summary: 'Store dates correctly as sortable ISO-8601 TEXT, slice hours/days/months with strftime(), detect overdue deadlines, and format strings cleanly.',
        stackBadges: ['SQLite', 'strftime()', 'Dates'],
        problem: {
          heading: 'Messy Date Formats Break Sorting and Peak-Hour Charts',
          paragraphs: [
            'SQLite does not have a dedicated `DATETIME` storage class. Beginners often store dates like `"4/3/2026"` or `"Mar 4"`, and suddenly `"10/1/2026"` sorts *before* `"2/1/2026"` as text — making deadline checks and daily charts completely wrong!',
            'The universal fix is **ISO-8601 `TEXT`** (`YYYY-MM-DD HH:MM:SS`). Then alphabetical order equals chronological order, `<` / `>` accurately catch overdue work deadlines, and `strftime()` extracts any hour, day, or month in one call.'
          ]
        },
        analogy: {
          title: 'Big-to-Small Sorting: Year → Month → Day → Hour',
          paragraphs: [
            'ISO-8601 (`2026-03-04 13:45:00`) puts the biggest unit first, just like normal numbers (hundreds → tens → ones). That is why `"2026-03-04 09:15:00" < "2026-03-04 13:45:00"` works cleanly with plain string comparison.',
            '`strftime(\'%H\', sold_at)` works like a cookie cutter: give it a full timestamp and it stamps out just the hour (`"13"`) so you can group sales by hour of day!'
          ]
        },
        diagramId: 'sql-06',
        syntax: {
          intro: 'Store all timestamps using `YYYY-MM-DD HH:MM:SS` (or `DEFAULT CURRENT_TIMESTAMP`), then slice them with `strftime(format, column)`.',
          blocks: [
            {
              lang: 'sql',
              label: 'Peak Hour & Daily Trend Queries With strftime()',
              code: [
                '-- Peak selling hours (09, 10, 11, 13, 15)',
                "SELECT strftime('%H', sold_at) AS sale_hour,",
                '       SUM(total_price) AS revenue',
                'FROM sales',
                'GROUP BY sale_hour',
                'ORDER BY sale_hour ASC;',
                '',
                '-- String helpers & concatenation',
                "SELECT UPPER(shop) || ' — ' || name AS label, LENGTH(name) AS chars",
                'FROM items',
                'LIMIT 4;'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'strftime() Format Codes & SQLite Utility Functions',
            headers: ['Expression', 'Example Output', 'Use Case'],
            rows: [
              ["strftime('%H', sold_at)", `'13'`, 'Peak selling hour chart (Phase 5)'],
              ["strftime('%Y-%m-%d', sold_at)", `'2026-03-04'`, 'Daily sales trend line chart'],
              ["strftime('%Y-%m', sold_at)", `'2026-03'`, 'Monthly revenue summary'],
              ['CURRENT_TIMESTAMP', `'2026-03-15 10:00:00'`, 'Automatic `created_at` default'],
              ['UPPER(x) / LOWER(x)', `'CANTEEN' / 'canteen'`, 'Case normalization'],
              ['LENGTH(x) / ABS(x)', `6 / 20`, 'Validation & absolute values'],
              ['a || b', `'Canteen — Burger'`, 'Combine two text columns into a label']
            ]
          },
          compare: {
            beforeTitle: 'Broken Date Format (DD/MM/YYYY)',
            beforeLang: 'sql',
            beforeCode: [
              "INSERT INTO works (deadline) VALUES ('09/03/2026');",
              "INSERT INTO works (deadline) VALUES ('12/02/2026');",
              "-- '09/03/2026' < '12/02/2026' is TRUE even though",
              "-- March 9 is AFTER February 12!"
            ].join('\n'),
            afterTitle: 'ISO-8601 Date Format (YYYY-MM-DD HH:MM:SS)',
            afterLang: 'sql',
            afterCode: [
              "INSERT INTO works (deadline) VALUES ('2026-03-09 16:00:00');",
              "INSERT INTO works (deadline) VALUES ('2026-02-12 16:00:00');",
              "-- strftime('%Y-%m-%d', deadline) AND < / > work 100% accurately!"
            ].join('\n')
          }
        },
        example: {
          title: 'Daily Revenue Trend & Overdue Work Detection',
          files: [
            {
              filename: 'time_series.sql',
              lang: 'sql',
              code: [
                'SELECT',
                "    strftime('%Y-%m-%d', sold_at) AS sale_day,",
                '    COUNT(*) AS orders,',
                '    SUM(total_price) AS revenue',
                'FROM sales',
                'GROUP BY sale_day',
                'ORDER BY sale_day ASC;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: "strftime('%Y-%m-%d', sold_at)", text: 'Strips the time part so every sale from March 1 groups into `2026-03-01`.' },
            { code: 'GROUP BY sale_day', text: 'Buckets all receipts by calendar date.' },
            { code: 'ORDER BY sale_day ASC', text: 'Sorts chronologically from earliest to latest day for a clean line chart.' }
          ],
          expectedOutput: {
            caption: 'Daily Revenue Time-Series',
            output: 'sale_day   | orders | revenue\n2026-03-01 | 4      | 110\n2026-03-02 | 3      | 90\n2026-03-03 | 3      | 70\n2026-03-04 | 4      | 100'
          }
        },
        steps: [
          {
            id: 'sql-06-s1',
            title: 'Find peak selling hours with strftime("%H")',
            goal: 'Extract `strftime(\'%H\', sold_at) AS sale_hour` and `SUM(total_price) AS revenue` from `sales`, grouped and ordered by `sale_hour`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'peak_hours.sql',
            starterCode: [
              'SELECT',
              '    -- Slice only the 2-digit hour from sold_at',
              '    sold_at AS sale_hour,',
              '    SUM(total_price) AS revenue',
              'FROM sales',
              'GROUP BY sale_hour',
              'ORDER BY sale_hour ASC;'
            ].join('\n'),
            solutionCode: [
              'SELECT',
              "    strftime('%H', sold_at) AS sale_hour,",
              '    SUM(total_price) AS revenue',
              'FROM sales',
              'GROUP BY sale_hour',
              'ORDER BY sale_hour ASC;'
            ].join('\n'),
            hint: 'Replace `sold_at AS sale_hour` with `strftime(\'%H\', sold_at) AS sale_hour`.',
            labConfig: {
              useCanonicalSeed: true,
              chart: { type: 'bar', labelCol: 'sale_hour', valueCol: 'revenue', title: 'Revenue by Hour of Day' }
            },
            checks: [
              { label: 'Uses strftime(\'%H\', sold_at)', type: 'codeMatches', pattern: 'strftime\\s*\\(\\s*[\'"]%H[\'"]' },
              { label: 'Groups into 5 distinct hours', type: 'sqlRowCount', min: 5, max: 5 },
              { label: 'Peak hour 13 earned 230 coins', type: 'sqlCellContains', column: 'revenue', value: '230' }
            ]
          },
          {
            id: 'sql-06-s2',
            title: 'Plot daily revenue trend with strftime("%Y-%m-%d")',
            goal: 'Group `sales` by `strftime(\'%Y-%m-%d\', sold_at) AS sale_day` to render a 4-day revenue line chart.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'daily_trend.sql',
            starterCode: [
              'SELECT',
              "    strftime('%Y-%m', sold_at) AS sale_day,",
              '    SUM(total_price) AS revenue',
              'FROM sales',
              'GROUP BY sale_day',
              'ORDER BY sale_day ASC;'
            ].join('\n'),
            solutionCode: [
              'SELECT',
              "    strftime('%Y-%m-%d', sold_at) AS sale_day,",
              '    SUM(total_price) AS revenue',
              'FROM sales',
              'GROUP BY sale_day',
              'ORDER BY sale_day ASC;'
            ].join('\n'),
            hint: 'Change `\'%Y-%m\'` to `\'%Y-%m-%d\'` to group by individual day instead of month.',
            labConfig: {
              useCanonicalSeed: true,
              chart: { type: 'line', labelCol: 'sale_day', valueCol: 'revenue', title: 'Daily Revenue Trend (Coins)' }
            },
            checks: [
              { label: 'Uses strftime(\'%Y-%m-%d\', ...)', type: 'codeMatches', pattern: 'strftime\\s*\\(\\s*[\'"]%Y-%m-%d[\'"]' },
              { label: 'Produces 4 daily buckets', type: 'sqlRowCount', min: 4, max: 4 },
              { label: 'Includes 2026-03-01', type: 'sqlCellContains', column: 'sale_day', value: '2026-03-01' }
            ]
          },
          {
            id: 'sql-06-s3',
            title: 'Catch overdue works & format uppercase labels',
            goal: 'Find `taken` works whose ISO-8601 `deadline < \'2026-03-05 00:00:00\'`, formatting `UPPER(category) || \': \' || title AS label`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'overdue_check.sql',
            starterCode: [
              "SELECT title AS label, deadline",
              'FROM works',
              "WHERE status = 'taken'",
              '-- Filter overdue deadlines before 2026-03-05 and build the uppercase label',
              ';'
            ].join('\n'),
            solutionCode: [
              "SELECT UPPER(category) || ': ' || title AS label, deadline",
              'FROM works',
              "WHERE status = 'taken' AND deadline < '2026-03-05 00:00:00';"
            ].join('\n'),
            hint: 'Use `UPPER(category) || \': \' || title AS label` and `AND deadline < \'2026-03-05 00:00:00\'`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses UPPER() and || concatenation', type: 'codeMatches', pattern: 'UPPER\\s*\\(\\s*category\\s*\\)\\s*\\|\\|' },
              { label: 'Returns 1 overdue taken work (Python Quiz Helper)', type: 'sqlRowCount', min: 1, max: 1 },
              { label: 'Formats label as CODING: Python Quiz Helper', type: 'sqlCellContains', column: 'label', value: 'CODING: Python Quiz Helper' }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Putting the format string and column backwards in strftime()',
            wrongCode: "strftime(sold_at, '%H')",
            fixedCode: "strftime('%H', sold_at)",
            symptom: 'Returns `NULL` for every single row.',
            why: 'The format string (`\'%H\'`) always comes **first**, then the timestamp column.'
          },
          {
            title: 'Forgetting %H returns zero-padded text ("09", not 9)',
            wrongCode: "WHERE strftime('%H', sold_at) = 9",
            fixedCode: "WHERE strftime('%H', sold_at) = '09'",
            symptom: 'Morning 9 AM sales disappear from filtered results.',
            why: '`strftime()` always returns a text string — compare against `\'09\'`.'
          },
          {
            title: 'Using + instead of || to join strings',
            wrongCode: "SELECT shop + ': ' + name FROM items;",
            fixedCode: "SELECT shop || ': ' || name FROM items;",
            symptom: 'Returns `0` instead of `"Canteen: Burger"`!',
            why: 'In SQLite, `+` is math addition; `||` is string concatenation.'
          }
        ],
        practice: {
          prompt: 'Write a query counting how many sales happened per month using `strftime(\'%Y-%m\', sold_at) AS month`.',
          hint: 'Use `GROUP BY month` with `COUNT(*) AS total_orders`.',
          solutionLang: 'sql',
          solutionCode: [
            "SELECT strftime('%Y-%m', sold_at) AS month, COUNT(*) AS total_orders",
            'FROM sales',
            'GROUP BY month',
            'ORDER BY month ASC;'
          ].join('\n')
        },
        recap: [
          'Always store dates/timestamps as ISO-8601 `TEXT` (`YYYY-MM-DD HH:MM:SS`) so `<`, `>`, and `ORDER BY` stay accurate.',
          '`strftime(\'%H\' / \'%Y-%m-%d\' / \'%Y-%m\', col)` slices hours, days, or months — format string ALWAYS goes first.',
          'Use `||` (never `+`) to concatenate strings in SQLite, plus `UPPER()`, `LOWER()`, `LENGTH()`, and `ABS()`.'
        ],
        quiz: [
          {
            question: 'Which argument order is correct for `strftime()` in SQLite?',
            options: ["strftime(sold_at, '%H')", "strftime('%H', sold_at)", "sold_at.strftime('%H')"],
            correctIndex: 1,
            explanation: 'Format string comes first, timestamp column second.'
          },
          {
            question: 'Why should timestamps be stored as `2026-03-04 13:45:00` instead of `04/03/2026`?',
            options: ['ISO-8601 uses fewer bytes', 'Alphabetical order matches chronological order so `<`, `>`, `ORDER BY`, and `strftime()` work properly', 'SQLite rejects slashes'],
            correctIndex: 1,
            explanation: 'Year-month-day big-to-small ordering makes text comparisons chronologically exact.'
          },
          {
            question: 'Which operator joins two text values together in SQLite?',
            options: ['+', '||', '&'],
            correctIndex: 1,
            explanation: 'SQLite uses `||` for string concatenation; `+` tries numeric addition.'
          }
        ]
      },

      /* ==================================================================
         LESSON 7 — Atomic Transactions (Pure SQL: BEGIN, COMMIT, ROLLBACK)
         ================================================================== */
      {
        id: 'sql-07',
        phase: 'sqlite',
        title: 'Atomic Transactions (BEGIN, COMMIT & ROLLBACK)',
        summary: 'Protect multi-step coin, stock, and receipt writes in pure SQL using BEGIN, COMMIT, ROLLBACK, and guarded WHERE conditions — zero partial data.',
        stackBadges: ['SQLite', 'Transactions', 'ACID'],
        problem: {
          heading: 'Half-Finished Writes Create Free Coins and Negative Stock',
          paragraphs: [
            'Buying a Burger takes **three** SQL statements: deduct student coins, lower item stock, and insert a `sales` receipt. If something crashes or fails after step 1, the student loses 30 coins and gets *nothing*!',
            'Transactions wrap all three writes into one **all-or-nothing** block (`BEGIN` -> `COMMIT`, or `ROLLBACK` on error). Either every single write saves permanently, or zero writes happen.'
          ]
        },
        analogy: {
          title: 'A Bank Transfer Envelope That Seals Only When All Steps Pass',
          paragraphs: [
            '`BEGIN;` puts your changes inside a draft envelope. Nobody else sees half-done numbers. When every step succeeds, `COMMIT;` seals the changes permanently. If *anything* goes wrong, `ROLLBACK;` shreds the draft — leaving every table exactly as before!'
          ]
        },
        diagramId: 'sql-07',
        syntax: {
          intro: 'Wrap every multi-step write inside `BEGIN;` and `COMMIT;` — and use `ROLLBACK;` whenever a check fails or you need to undo. (You will connect this to Python `sqlite3` inside **Phase 2 & Phase 4**.)',
          blocks: [
            {
              lang: 'sql',
              label: 'All-or-Nothing Atomic Purchase Transaction (Pure SQL)',
              code: [
                'BEGIN;',
                '',
                'UPDATE users',
                'SET coins = coins - 30',
                'WHERE id = 2 AND coins >= 30;',
                '',
                'UPDATE items',
                'SET stock = stock - 1',
                'WHERE id = 1 AND stock >= 1;',
                '',
                "INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)",
                "VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 12:00:00');",
                '',
                'COMMIT;   -- Or ROLLBACK; to undo all 3 writes cleanly!'
              ].join('\n')
            }
          ],
          quickTable: {
            title: 'Pure SQL Transaction Keywords',
            headers: ['SQL Command', 'What It Does', 'When You Use It'],
            rows: [
              ['BEGIN;', 'Starts a grouped all-or-nothing transaction', 'Before multi-step money/stock edits'],
              ['COMMIT;', 'Saves every change in the block permanently', 'Only after every step succeeded'],
              ['ROLLBACK;', 'Undoes every change since `BEGIN;`', 'When a rule fails or mistake happens'],
              ['SAVEPOINT name;', 'Sets a mini checkpoint inside a transaction', 'Partial rollback inside big scripts'],
              ['ROLLBACK TO name;', 'Undoes only back to that checkpoint', 'Recover one step without losing all'],
              ['WHERE col >= amount', 'Guards `UPDATE` against negative balances', 'Preventing overselling & negative coins']
            ]
          },
          compare: {
            beforeTitle: 'Loose Auto-Commit Statements (Risky)',
            beforeLang: 'sql',
            beforeCode: [
              'UPDATE users SET coins = coins - 30 WHERE id = 2;',
              '-- Saved immediately! If next line fails,',
              '-- student loses 30 coins with no item or receipt.',
              'UPDATE items SET stock = stock - 1 WHERE id = 1;',
              'INSERT INTO sales (...) VALUES (...);'
            ].join('\n'),
            afterTitle: 'Atomic Guarded Transaction (Safe)',
            afterLang: 'sql',
            afterCode: [
              'BEGIN;',
              'UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;',
              'UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;',
              'INSERT INTO sales (...) VALUES (...);',
              'COMMIT;'
            ].join('\n')
          }
        },
        example: {
          title: 'Atomic Checkout Transaction in Pure SQL',
          files: [
            {
              filename: 'checkout_tx.sql',
              lang: 'sql',
              code: [
                'BEGIN;',
                'UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;',
                'UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;',
                "INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at)",
                "VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 12:00:00');",
                'COMMIT;',
                '',
                'SELECT username, coins FROM users WHERE id = 2;'
              ].join('\n')
            }
          ],
          lineByLine: [
            { code: 'BEGIN;', text: 'Starts a single atomic transaction — all statements below succeed together or fail together.' },
            { code: 'UPDATE users SET coins = coins - 30 ...', text: 'Deducts 30 coins safely (guarded by `AND coins >= 30`).' },
            { code: 'UPDATE items SET stock = stock - 1 ...', text: 'Lowers Burger stock inside the same transaction.' },
            { code: 'COMMIT;', text: 'Saves all three changes permanently in one instant.' }
          ],
          expectedOutput: {
            caption: 'rafi After Atomic Burger Purchase',
            output: 'username | coins\nrafi     | 90'
          }
        },
        steps: [
          {
            id: 'sql-07-s1',
            title: 'Commit a 3-step atomic purchase transaction',
            goal: 'Wrap coin deduction, stock update, and receipt insert between `BEGIN;` and `COMMIT;` so `rafi` drops cleanly from 120 to 90 coins.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'tx_commit.sql',
            starterCode: [
              '-- Start and finalize an atomic transaction around these 3 writes',
              'UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;',
              'UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;',
              "INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at) VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 12:00:00');",
              'SELECT username, coins FROM users WHERE id = 2;'
            ].join('\n'),
            solutionCode: [
              'BEGIN;',
              'UPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;',
              'UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;',
              "INSERT INTO sales (student_id, item_id, shop, unit_price, quantity, total_price, sold_at) VALUES (2, 1, 'Canteen', 30, 1, 30, '2026-03-05 12:00:00');",
              'COMMIT;',
              'SELECT username, coins FROM users WHERE id = 2;'
            ].join('\n'),
            hint: 'Add `BEGIN;` before the first `UPDATE` and `COMMIT;` after the `INSERT`.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Starts transaction with BEGIN', type: 'codeMatches', pattern: '\\bBEGIN\\s*;' },
              { label: 'Finalizes transaction with COMMIT', type: 'codeMatches', pattern: '\\bCOMMIT\\s*;' },
              { label: 'rafi balance drops cleanly to 90', type: 'sqlCellContains', column: 'coins', value: '90' }
            ]
          },
          {
            id: 'sql-07-s2',
            title: 'Undo a mistake cleanly with ROLLBACK',
            goal: 'Replace `COMMIT;` with `ROLLBACK;` after accidentally deducting 100 coins from `rafi`, confirming balance stays at `120`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'tx_rollback.sql',
            starterCode: [
              'BEGIN;',
              'UPDATE users SET coins = coins - 100 WHERE id = 2;',
              '-- Mistake! Change COMMIT to ROLLBACK below',
              'COMMIT;',
              'SELECT username, coins FROM users WHERE id = 2;'
            ].join('\n'),
            solutionCode: [
              'BEGIN;',
              'UPDATE users SET coins = coins - 100 WHERE id = 2;',
              'ROLLBACK;',
              'SELECT username, coins FROM users WHERE id = 2;'
            ].join('\n'),
            hint: 'Swap `COMMIT;` for `ROLLBACK;` so SQLite restores the pre-transaction snapshot.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Calls ROLLBACK;', type: 'codeMatches', pattern: '\\bROLLBACK\\s*;' },
              { label: 'rafi balance restored to 120', type: 'sqlCellContains', column: 'coins', value: '120' }
            ]
          },
          {
            id: 'sql-07-s3',
            title: 'Prevent negative stock with a guarded UPDATE inside BEGIN...COMMIT',
            goal: 'Pen (`id = 5`) has `stock = 0`. Add `AND stock >= 1` to the `UPDATE` inside `BEGIN; ... COMMIT;` so its stock stays safely at `0` instead of `-1`.',
            labMode: 'sqlite-analytics',
            editorLang: 'sql',
            fileLabel: 'tx_guarded_buy.sql',
            starterCode: [
              'BEGIN;',
              '-- Add AND stock >= 1 so Pen stock cannot go negative!',
              'UPDATE items SET stock = stock - 1 WHERE id = 5;',
              'COMMIT;',
              'SELECT id, name, stock FROM items WHERE id = 5;'
            ].join('\n'),
            solutionCode: [
              'BEGIN;',
              'UPDATE items SET stock = stock - 1 WHERE id = 5 AND stock >= 1;',
              'COMMIT;',
              'SELECT id, name, stock FROM items WHERE id = 5;'
            ].join('\n'),
            hint: 'Append `AND stock >= 1` before the semicolon on the `UPDATE items` line.',
            labConfig: { useCanonicalSeed: true },
            checks: [
              { label: 'Uses AND stock >= 1 guard', type: 'codeMatches', pattern: 'WHERE\\s+id\\s*=\\s*5\\s+AND\\s+stock\\s*>=\\s*1' },
              { label: 'Pen stock stays at 0 (never -1)', type: 'sqlCellContains', column: 'stock', value: '0' },
              { label: 'Returns 1 row for Pen', type: 'sqlRowCount', min: 1, max: 1 }
            ]
          }
        ],
        mistakes: [
          {
            title: 'Running multi-step money/stock updates without BEGIN...COMMIT',
            wrongCode: 'UPDATE users SET coins = coins - 30 WHERE id = 2;\nUPDATE items SET stock = stock - 1 WHERE id = 1;\nINSERT INTO sales (...) VALUES (...);',
            fixedCode: 'BEGIN;\nUPDATE users SET coins = coins - 30 WHERE id = 2 AND coins >= 30;\nUPDATE items SET stock = stock - 1 WHERE id = 1 AND stock >= 1;\nINSERT INTO sales (...) VALUES (...);\nCOMMIT;',
            symptom: 'If statement 2 or 3 fails, statement 1 stays permanently saved — leaving missing coins.',
            why: 'Without `BEGIN`, SQLite runs in auto-commit mode where every statement saves separately.'
          },
          {
            title: 'Forgetting COMMIT; at the end of a transaction',
            wrongCode: 'BEGIN;\nUPDATE users SET coins = coins - 30 WHERE id = 2;\n-- Script exits without COMMIT!',
            fixedCode: 'BEGIN;\nUPDATE users SET coins = coins - 30 WHERE id = 2;\nCOMMIT;',
            symptom: 'Changes appear temporarily inside the same session, then vanish when the connection closes.',
            why: 'SQLite automatically rolls back uncommitted transactions on disconnect.'
          },
          {
            title: 'Updating stock or coins without a >= guard in WHERE',
            wrongCode: 'UPDATE items SET stock = stock - 1 WHERE id = 5;',
            fixedCode: 'UPDATE items SET stock = stock - 1 WHERE id = 5 AND stock >= 1;',
            symptom: 'Out-of-stock items silently drop to `-1`, `-2`, `-3`!',
            why: 'Checking `stock >= 1` directly inside `WHERE` prevents impossible negative inventory atomically.'
          }
        ],
        practice: {
          prompt: 'Write a pure SQL atomic transaction (`BEGIN; ... COMMIT;`) that settles a completed work: marks work `#2` as `\'done\'`, subtracts `40` from `nadia` (`id = 3`) `due`, and adds `40` to `rafi` (`id = 2`) `coins`.',
          hint: 'Place all three `UPDATE` statements between `BEGIN;` and `COMMIT;`.',
          solutionLang: 'sql',
          solutionCode: [
            'BEGIN;',
            "UPDATE works SET status = 'done' WHERE id = 2 AND status = 'taken';",
            'UPDATE users SET due = due - 40 WHERE id = 3 AND due >= 40;',
            'UPDATE users SET coins = coins + 40 WHERE id = 2;',
            'COMMIT;'
          ].join('\n')
        },
        recap: [
          'Wrap multi-step writes (coins + stock + sales) inside `BEGIN; ... COMMIT;` so they succeed or fail as one unit.',
          'Use `ROLLBACK;` to undo every change inside an open transaction cleanly.',
          'Always guard balance/stock updates with `WHERE col >= amount` so values never go negative.'
        ],
        quiz: [
          {
            question: 'What happens when `ROLLBACK;` runs inside an open transaction?',
            options: ['Deletes the entire table', 'Undoes every change made since `BEGIN;`', 'Saves changes permanently'],
            correctIndex: 1,
            explanation: '`ROLLBACK;` cleanly discards all uncommitted changes made inside the transaction.'
          },
          {
            question: 'Why should coin deduction, stock decrease, and receipt insert share one `BEGIN...COMMIT` block?',
            options: ['To make the SQL file shorter', 'So a failure mid-way never leaves half-finished data', 'SQLite requires it for SELECT'],
            correctIndex: 1,
            explanation: 'Grouping related writes guarantees atomicity: all 3 commit together, or none do.'
          },
          {
            question: 'What stops `Pen` (`stock = 0`) from becoming `stock = -1` during an `UPDATE`?',
            options: ['Adding `AND stock >= 1` to the `WHERE` clause', 'Using `LIMIT 1`', 'Running `PRAGMA table_info`'],
            correctIndex: 0,
            explanation: 'A `WHERE stock >= 1` guard guarantees the update touches 0 rows when stock is already empty.'
          }
        ]
      }
    ]
  };
})();
