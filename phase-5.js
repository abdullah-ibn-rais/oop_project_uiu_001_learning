// Phase 5: Analytics & Interactive Dashboards (3 lessons, 9 micro-steps)
// Integrated spiral curriculum: User/Sales/Peak-Hour SQL Analytics, Work Board Category Analytics, Live Chart.js + HTMX Dashboard.
window.STUDY_PHASE_5 = {
  id: 'phase-5',
  number: 5,
  shortTitle: 'Phase 5',
  title: 'Analytics & Interactive Dashboards',
  tagline: 'Turn raw School Shop tables into real SQL insights — most selling items, peak hours, work prices — and render live interactive charts.',
  lessons: [
    // =========================================================================
    // LESSON 15 — p5-01
    // =========================================================================
    {
      id: 'p5-01',
      phase: 'phase-5',
      title: 'User, Sales & Time-Series SQL Analytics',
      summary: 'Aggregate users by role, rank top-selling products by units and revenue, compare shops, and pinpoint peak selling hours with GROUP BY and strftime().',
      stackBadges: ['SQLite', 'Analytics'],
      problem: {
        heading: 'Raw Receipts Cannot Answer Executive Questions by Themselves',
        paragraphs: [
          'Now that Phase 4 records every purchase in our sales table, the school principal wants real answers: "How many approved students vs vendors do we have?", "Which single item sells the most units and earns the most coins?", and "What hour of the day is our canteen busiest so we can add extra staff?"',
          'Fetching thousands of rows into Python loops and counting them manually is slow and bug-prone. SQLite can summarize tens of thousands of rows into a clean 5-row analytics report in under a millisecond using GROUP BY, aggregate functions, and strftime().'
        ]
      },
      analogy: {
        title: 'Sorting Receipts into Labeled Buckets',
        paragraphs: [
          'GROUP BY works like placing labeled buckets on a desk — one bucket per item, or one bucket per hour of the day ("09", "10", "13"). SQLite drops every matching sale into its bucket, then SUM(), COUNT(), and AVG() measure each bucket.',
          'Think of strftime(\'%H\', sold_at) as a pair of scissors that snips just the 2-digit hour ("13") out of "2026-03-02 13:25:00" so all lunch-hour orders land in the exact same bucket.'
        ]
      },
      diagramId: 'p5-01',
      syntax: {
        intro: 'Combine JOIN, GROUP BY, aggregate functions, CASE WHEN conditional sums, and strftime() to power every KPI card and chart.',
        blocks: [
          {
            label: 'Total Users by Role & Approval Status',
            lang: 'sql',
            code: `SELECT
    role,
    COUNT(*) AS user_count,
    SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_count
FROM users
GROUP BY role
ORDER BY user_count DESC;`
          },
          {
            label: 'Most Selling Items + Peak Selling Hours',
            lang: 'sql',
            code: `-- Top selling items by units & total revenue
SELECT
    items.name AS item_name,
    SUM(sales.quantity) AS units_sold,
    SUM(sales.total_price) AS revenue
FROM sales
INNER JOIN items ON sales.item_id = items.id
GROUP BY items.id, items.name
ORDER BY units_sold DESC, revenue DESC;

-- Peak selling hours (00..23)
SELECT
    strftime('%H', sold_at) AS sale_hour,
    COUNT(*) AS orders,
    SUM(total_price) AS revenue
FROM sales
GROUP BY sale_hour
ORDER BY sale_hour ASC;`
          }
        ],
        quickTable: {
          title: 'Core SQLite Analytics Functions',
          headers: ['Function / Pattern', 'What It Computes', 'Dashboard Metric'],
          rows: [
            ['COUNT(*)', 'Number of rows in each group', 'Total users, total orders per hour'],
            ['SUM(quantity)', 'Total items sold across receipts', '#1 Most Selling Item'],
            ['SUM(total_price)', 'Total coin revenue in each bucket', 'Shop revenue & monthly trend'],
            ['strftime(\'%H\', sold_at)', 'Extracts 2-digit hour ("09", "13")', 'Peak Selling Hours line chart'],
            ['strftime(\'%Y-%m\', sold_at)', 'Extracts Year-Month ("2026-03")', 'Revenue per Month report'],
            ['SUM(CASE WHEN cond THEN 1 ELSE 0 END)', 'Conditional count inside GROUP BY', 'Approved vs Pending users']
          ]
        },
        compare: {
          beforeTitle: 'Slow Python Loop Aggregation',
          beforeLang: 'python',
          beforeCode: `# Fetches EVERY row into memory and manually builds dicts
rows = connection.execute("SELECT * FROM sales").fetchall()
totals = {}
for row in rows:
    hour = row["sold_at"][11:13]
    totals[hour] = totals.get(hour, 0) + row["total_price"]`,
          afterTitle: 'Upgraded — One Crisp SQLite GROUP BY Query',
          afterLang: 'sql',
          afterCode: `SELECT
    strftime('%H', sold_at) AS sale_hour,
    COUNT(*) AS orders,
    SUM(total_price) AS revenue
FROM sales
GROUP BY sale_hour
ORDER BY sale_hour ASC;`
        }
      },
      example: {
        title: 'Comparing Shop Revenue & Finding Unsold Shelf Items',
        files: [
          {
            name: 'analytics_queries.sql',
            lang: 'sql',
            code: `-- 1. Canteen vs Stationary comparison
SELECT
    shop,
    COUNT(*) AS total_orders,
    SUM(quantity) AS total_units,
    SUM(total_price) AS total_revenue
FROM sales
GROUP BY shop
ORDER BY total_revenue DESC;

-- 2. Daily revenue trend
SELECT
    strftime('%Y-%m-%d', sold_at) AS sale_day,
    SUM(total_price) AS daily_revenue
FROM sales
GROUP BY sale_day
ORDER BY sale_day ASC;`
          }
        ],
        lineByLine: [
          { line: 'GROUP BY shop', text: 'Creates one summary bucket for Canteen and one for Stationary.' },
          { line: 'SUM(quantity) AS total_units', text: 'Uses a clear alias so Python (row["total_units"]) and charts get clean labels.' },
          { line: "strftime('%Y-%m-%d', sold_at)", text: 'Strips the clock time so all orders on the same calendar day group together.' },
          { line: 'ORDER BY sale_day ASC', text: 'Keeps time-series x-axis points moving left-to-right chronologically.' }
        ],
        expectedOutput: `shop       | total_orders | total_units | total_revenue
Canteen    | 9            | 14          | 300
Stationary | 3            | 6           | 70`
      },
      steps: [
        {
          id: 'p5-01-s1',
          title: 'Step 1: Count Total Users & Approved Users by Role',
          goal: 'Group the users table by role to return role, COUNT(*) AS user_count, and SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_count, ordered by user_count DESC. Watch the live bar chart render!',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'users_by_role.sql',
          starterCode: `-- Group users by role and count total users + approved users
SELECT role, COUNT(*) AS user_count
FROM users
GROUP BY role;`,
          solutionCode: `SELECT
    role,
    COUNT(*) AS user_count,
    SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_count
FROM users
GROUP BY role
ORDER BY user_count DESC;`,
          hint: 'Add SUM(CASE WHEN approved = 1 THEN 1 ELSE 0 END) AS approved_count and ORDER BY user_count DESC.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'bar', labelCol: 'role', valueCol: 'user_count', title: 'Users by Role' }
          },
          checks: [
            { type: 'codeMatches', pattern: 'CASE\\s+WHEN\\s+approved\\s*=\\s*1', label: 'Uses CASE WHEN for approved_count' },
            { type: 'codeMatches', pattern: 'GROUP\\s+BY\\s+role', label: 'Groups users by role' },
            { type: 'sqlOk', label: 'Query runs cleanly' },
            { type: 'sqlHasColumn', column: 'user_count', label: 'Includes user_count column' },
            { type: 'sqlHasColumn', column: 'approved_count', label: 'Includes approved_count column' },
            { type: 'sqlRowCount', min: 3, max: 3, label: 'Returns all 3 roles (student, vendor, admin)' }
          ]
        },
        {
          id: 'p5-01-s2',
          title: 'Step 2: Rank the Most Selling Items by Units & Revenue',
          goal: 'Join sales with items, group by items.name, compute SUM(sales.quantity) AS units_sold and SUM(sales.total_price) AS revenue, and order by units_sold DESC.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'top_items.sql',
          starterCode: `-- Rank items from most sold to least sold with total revenue
SELECT items.name AS item_name, sales.quantity
FROM sales
INNER JOIN items ON sales.item_id = items.id;`,
          solutionCode: `SELECT
    items.name AS item_name,
    SUM(sales.quantity) AS units_sold,
    SUM(sales.total_price) AS revenue
FROM sales
INNER JOIN items ON sales.item_id = items.id
GROUP BY items.name
ORDER BY units_sold DESC, revenue DESC;`,
          hint: 'Use SUM(sales.quantity) AS units_sold, SUM(sales.total_price) AS revenue, GROUP BY items.name, and ORDER BY units_sold DESC.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'bar', labelCol: 'item_name', valueCol: 'units_sold', title: 'Top Selling Items (Units Sold)' }
          },
          checks: [
            { type: 'codeMatches', pattern: 'SUM\\s*\\(.*quantity\\)', label: 'Sums sales.quantity into units_sold' },
            { type: 'codeMatches', pattern: 'SUM\\s*\\(.*total_price\\)', label: 'Sums sales.total_price into revenue' },
            { type: 'codeMatches', pattern: 'GROUP\\s+BY', label: 'Groups by item' },
            { type: 'sqlOk', label: 'Query runs cleanly' },
            { type: 'sqlHasColumn', column: 'units_sold', label: 'Returns units_sold column' },
            { type: 'sqlHasColumn', column: 'revenue', label: 'Returns revenue column' },
            { type: 'sqlRowCount', min: 4, label: 'Summarizes all sold products' }
          ]
        },
        {
          id: 'p5-01-s3',
          title: 'Step 3: Discover Peak Selling Hours with strftime()',
          goal: 'Group sales by strftime(\'%H\', sold_at) AS sale_hour to return sale_hour, COUNT(*) AS orders, and SUM(total_price) AS revenue, ordered chronologically by sale_hour ASC.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'peak_hours.sql',
          starterCode: `-- Extract the hour from sold_at and aggregate orders + revenue per hour
SELECT sold_at, total_price
FROM sales
ORDER BY sold_at ASC;`,
          solutionCode: `SELECT
    strftime('%H', sold_at) AS sale_hour,
    COUNT(*) AS orders,
    SUM(total_price) AS revenue
FROM sales
GROUP BY sale_hour
ORDER BY sale_hour ASC;`,
          hint: 'Use strftime(\'%H\', sold_at) AS sale_hour, COUNT(*) AS orders, SUM(total_price) AS revenue, GROUP BY sale_hour ORDER BY sale_hour ASC.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'line', labelCol: 'sale_hour', valueCol: 'revenue', title: 'Peak Selling Hours (Revenue by Hour)' }
          },
          checks: [
            { type: 'codeMatches', pattern: "strftime\\s*\\(\\s*'%H'", label: "Extracts hour using strftime('%H', sold_at)" },
            { type: 'codeMatches', pattern: 'GROUP\\s+BY\\s+sale_hour', label: 'Groups by sale_hour' },
            { type: 'sqlOk', label: 'Query executes cleanly' },
            { type: 'sqlHasColumn', column: 'sale_hour', label: 'Returns sale_hour column' },
            { type: 'sqlHasColumn', column: 'revenue', label: 'Returns revenue column' },
            { type: 'sqlCellContains', col: 'sale_hour', value: '13', label: 'Captures the peak 13:00 lunch hour' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Using WHERE Instead of HAVING to Filter Aggregates',
          wrongCode: `SELECT item_id, SUM(quantity) AS total
FROM sales
WHERE SUM(quantity) > 3
GROUP BY item_id;`,
          symptom: 'SQLite throws OperationalError: misuse of aggregate: SUM().',
          fixedCode: `SELECT item_id, SUM(quantity) AS total
FROM sales
GROUP BY item_id
HAVING SUM(quantity) > 3;`,
          why: 'WHERE filters individual rows BEFORE grouping; HAVING filters summary buckets AFTER GROUP BY.'
        },
        {
          title: 'Confusing COUNT(*) with SUM(quantity)',
          wrongCode: `-- One receipt buying 3 Pens counts as 1 if you use COUNT(*)!
SELECT items.name, COUNT(*) AS units_sold FROM sales JOIN items ...`,
          symptom: 'Multi-quantity orders are undercounted because COUNT(*) counts receipts, not total units.',
          fixedCode: `SELECT items.name, SUM(sales.quantity) AS units_sold FROM sales JOIN items ...`,
          why: 'Use COUNT(*) for number of orders and SUM(quantity) for total physical items sold.'
        },
        {
          title: 'Using Lowercase %h Instead of %H in strftime()',
          wrongCode: `SELECT strftime('%h', sold_at) AS sale_hour FROM sales;`,
          symptom: 'Returns NULL for every row because SQLite strftime uses uppercase %H for 24-hour clock.',
          fixedCode: `SELECT strftime('%H', sold_at) AS sale_hour FROM sales;`,
          why: 'SQLite format tokens are case-sensitive: %Y (year), %m (month), %d (day), %H (00–23 hour).'
        }
      ],
      practice: {
        title: 'Revenue per Month Report',
        prompt: 'Write a SQL query returning sale_month (YYYY-MM), orders, and monthly_revenue from sales, ordered from oldest month to newest.',
        hint: 'Use strftime(\'%Y-%m\', sold_at) AS sale_month, COUNT(*) AS orders, SUM(total_price) AS monthly_revenue.',
        solutionLang: 'sql',
        solutionCode: `SELECT
    strftime('%Y-%m', sold_at) AS sale_month,
    COUNT(*) AS orders,
    SUM(total_price) AS monthly_revenue
FROM sales
GROUP BY sale_month
ORDER BY sale_month ASC;`
      },
      recap: [
        'Use GROUP BY with COUNT(*), SUM(), AVG(), MIN(), and MAX() to let SQLite summarize data directly.',
        'Distinguish COUNT(*) (number of orders) from SUM(quantity) (total items sold).',
        'Use strftime(\'%H\', sold_at) for peak hours and strftime(\'%Y-%m\', sold_at) for monthly revenue.',
        'Use SUM(CASE WHEN condition THEN 1 ELSE 0 END) to count subsets inside the same GROUP BY query.'
      ],
      quiz: [
        {
          question: 'Which strftime format extracts the 2-digit hour (00–23) for a peak selling hours chart?',
          options: ["strftime('%h', sold_at)", "strftime('%H', sold_at)", "strftime('%M', sold_at)"],
          correctIndex: 1,
          explanation: '%H returns the 2-digit hour in 24-hour format ("09", "13", "16").'
        },
        {
          question: 'When should you use HAVING instead of WHERE?',
          options: [
            'When filtering on an aggregated value like SUM(total_price) > 100 after GROUP BY',
            'When filtering individual rows by shop name before grouping',
            'When sorting results alphabetically'
          ],
          correctIndex: 0,
          explanation: 'WHERE runs before grouping; HAVING runs after GROUP BY so it can evaluate SUM/COUNT/AVG.'
        },
        {
          question: 'Why does `SUM(sales.quantity)` give a better "most sold product" ranking than `COUNT(*)`?',
          options: [
            'Because a single receipt can have quantity = 3, which COUNT(*) would only count as 1',
            'Because COUNT(*) ignores integers',
            'Because SUM sorts rows automatically'
          ],
          correctIndex: 0,
          explanation: 'SUM(quantity) adds up every item unit sold across all receipts.'
        }
      ]
    },

    // =========================================================================
    // LESSON 16 — p5-02
    // =========================================================================
    {
      id: 'p5-02',
      phase: 'phase-5',
      title: 'Work Board Price & Category Analytics',
      summary: 'Analyze the student Work Board economy: average, minimum, and maximum reward per category, total coins paid out, and completion vs late-penalty rates.',
      stackBadges: ['SQLite', 'Analytics'],
      problem: {
        heading: 'Pricing Blindly Hurts Both Posters and Workers',
        paragraphs: [
          'Students keep asking: "How many coins should I offer for a Coding task vs a quick Errand?" and admins want to know: "Which category pays out the most coins overall, and which category suffers the most late penalties?"',
          'Because Phase 4 added category and status (\'open\', \'taken\', \'done\', \'late\') to our works table, we can answer every single pricing and reliability question using SQLite aggregates and conditional CASE WHEN math.'
        ]
      },
      analogy: {
        title: 'A School Freelance Market Price Guide',
        paragraphs: [
          'Think of AVG(reward), MIN(reward), and MAX(reward) grouped by category as a live price guide: before posting a Design task, a student sees "Design tasks average 42.5 coins (min 35, max 50)".',
          'Meanwhile, counting status = \'done\' vs status = \'late\' side-by-side inside the same query gives you a reliability scoreboard for every category in one clean table.'
        ]
      },
      diagramId: 'p5-02',
      syntax: {
        intro: 'Combine ROUND(AVG(...), 1), MIN, MAX, COALESCE, and CASE WHEN inside GROUP BY category.',
        blocks: [
          {
            label: 'Price Range per Work Category',
            lang: 'sql',
            code: `SELECT
    category,
    COUNT(*) AS work_count,
    ROUND(AVG(reward), 1) AS avg_reward,
    MIN(reward) AS min_reward,
    MAX(reward) AS max_reward
FROM works
GROUP BY category
ORDER BY avg_reward DESC;`
          },
          {
            label: 'Completion vs Late-Penalty Breakdown per Category',
            lang: 'sql',
            code: `SELECT
    category,
    COUNT(*) AS total_works,
    SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count,
    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count,
    COALESCE(SUM(CASE WHEN status = 'done' THEN reward ELSE 0 END), 0) AS coins_paid
FROM works
GROUP BY category
ORDER BY coins_paid DESC;`
          }
        ],
        quickTable: {
          title: 'Work Board Pricing & Reliability Expressions',
          headers: ['Expression', 'Purpose', 'Example Output'],
          rows: [
            ['ROUND(AVG(reward), 1)', 'Average reward rounded to 1 decimal', '45.0 coins'],
            ['MIN(reward) / MAX(reward)', 'Cheapest and highest bounty in category', '25 / 60'],
            ['SUM(CASE WHEN status = \'done\' THEN 1 ELSE 0 END)', 'Counts finished works without dropping other rows', '2 done'],
            ['SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END)', 'Counts missed-deadline works per category', '1 late'],
            ['COALESCE(SUM(reward), 0)', 'Turns NULL into 0 when no rows match', '0 instead of None']
          ]
        },
        compare: {
          beforeTitle: 'Running 3 Separate Queries per Category',
          beforeLang: 'python',
          beforeCode: `# Messy & slow: separate SQL queries for done, late, and totals
done = connection.execute("SELECT category, COUNT(*) FROM works WHERE status='done' GROUP BY category").fetchall()
late = connection.execute("SELECT category, COUNT(*) FROM works WHERE status='late' GROUP BY category").fetchall()
# Now you have to manually merge two lists in Python!`,
          afterTitle: 'Upgraded — One Pivot Query with CASE WHEN',
          afterLang: 'sql',
          afterCode: `SELECT
    category,
    SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count,
    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count
FROM works
GROUP BY category;`
        }
      },
      example: {
        title: 'Complete Work Board Economy Report',
        files: [
          {
            name: 'work_analytics.sql',
            lang: 'sql',
            code: `SELECT
    category,
    COUNT(*) AS total_works,
    ROUND(AVG(reward), 1) AS avg_reward,
    SUM(CASE WHEN status = 'done' THEN reward ELSE 0 END) AS coins_paid,
    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count
FROM works
GROUP BY category
ORDER BY avg_reward DESC;`
          }
        ],
        lineByLine: [
          { line: 'ROUND(AVG(reward), 1)', text: 'Prevents ugly repeating decimals like 33.333333333 in dashboard cards.' },
          { line: "SUM(CASE WHEN status = 'done' THEN reward ELSE 0 END)", text: 'Adds the reward ONLY when the work was actually completed and paid out.' },
          { line: "SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END)", text: 'Counts late penalties alongside done works in a single database scan.' },
          { line: 'ORDER BY avg_reward DESC', text: 'Highlights the highest-paying skill categories at the top of the chart.' }
        ],
        expectedOutput: `category | total_works | avg_reward | coins_paid | late_count
Coding   | 2           | 55.0       | 60         | 0
Design   | 2           | 42.5       | 45         | 0
Homework | 2           | 27.5       | 30         | 0
Errand   | 2           | 17.5       | 15         | 1`
      },
      steps: [
        {
          id: 'p5-02-s1',
          title: 'Step 1: Compute Avg, Min & Max Reward per Category',
          goal: 'Query works grouped by category to return category, COUNT(*) AS work_count, ROUND(AVG(reward), 1) AS avg_reward, MIN(reward) AS min_reward, and MAX(reward) AS max_reward, ordered by avg_reward DESC.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'work_prices.sql',
          starterCode: `-- Summarize work count and avg/min/max reward per category
SELECT category, reward
FROM works
ORDER BY category;`,
          solutionCode: `SELECT
    category,
    COUNT(*) AS work_count,
    ROUND(AVG(reward), 1) AS avg_reward,
    MIN(reward) AS min_reward,
    MAX(reward) AS max_reward
FROM works
GROUP BY category
ORDER BY avg_reward DESC;`,
          hint: 'Use COUNT(*) AS work_count, ROUND(AVG(reward), 1) AS avg_reward, MIN(reward) AS min_reward, MAX(reward) AS max_reward with GROUP BY category ORDER BY avg_reward DESC.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'bar', labelCol: 'category', valueCol: 'avg_reward', title: 'Average Work Reward by Category' }
          },
          checks: [
            { type: 'codeMatches', pattern: 'AVG\\s*\\(\\s*reward\\s*\\)', label: 'Computes AVG(reward)' },
            { type: 'codeMatches', pattern: 'MIN\\s*\\(\\s*reward\\s*\\)', label: 'Computes MIN(reward)' },
            { type: 'codeMatches', pattern: 'MAX\\s*\\(\\s*reward\\s*\\)', label: 'Computes MAX(reward)' },
            { type: 'sqlOk', label: 'Query runs cleanly' },
            { type: 'sqlHasColumn', column: 'avg_reward', label: 'Returns avg_reward column' },
            { type: 'sqlRowCount', min: 4, label: 'Covers all seeded work categories' }
          ]
        },
        {
          id: 'p5-02-s2',
          title: 'Step 2: Total Coins Paid Out per Category',
          goal: 'Filter works to status = \'done\', group by category, and return category, COUNT(*) AS completed_works, and SUM(reward) AS coins_paid ordered by coins_paid DESC.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'coins_paid.sql',
          starterCode: `-- Sum total coins actually paid out for completed ('done') works per category
SELECT category, reward
FROM works
WHERE status = 'done';`,
          solutionCode: `SELECT
    category,
    COUNT(*) AS completed_works,
    SUM(reward) AS coins_paid
FROM works
WHERE status = 'done'
GROUP BY category
ORDER BY coins_paid DESC;`,
          hint: 'Add COUNT(*) AS completed_works, SUM(reward) AS coins_paid, GROUP BY category, and ORDER BY coins_paid DESC.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'bar', labelCol: 'category', valueCol: 'coins_paid', title: 'Total Coins Paid by Category' }
          },
          checks: [
            { type: 'codeMatches', pattern: "status\\s*=\\s*'done'", label: "Filters to status = 'done'" },
            { type: 'codeMatches', pattern: 'SUM\\s*\\(\\s*reward\\s*\\)', label: 'Sums completed rewards' },
            { type: 'sqlOk', label: 'Query runs cleanly' },
            { type: 'sqlHasColumn', column: 'coins_paid', label: 'Returns coins_paid column' },
            { type: 'sqlRowCount', min: 3, label: 'Returns completed categories ranked by payout' }
          ]
        },
        {
          id: 'p5-02-s3',
          title: 'Step 3: Completion vs Late-Penalty Rate with CASE WHEN',
          goal: 'In one query over ALL works grouped by category, return category, COUNT(*) AS total_works, SUM(CASE WHEN status = \'done\' THEN 1 ELSE 0 END) AS done_count, and SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END) AS late_count.',
          labMode: 'sqlite-analytics',
          editorLang: 'sql',
          fileLabel: 'completion_vs_late.sql',
          starterCode: `-- Compare done_count vs late_count side by side for every category
SELECT category, COUNT(*) AS total_works
FROM works
GROUP BY category;`,
          solutionCode: `SELECT
    category,
    COUNT(*) AS total_works,
    SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count,
    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count
FROM works
GROUP BY category
ORDER BY total_works DESC, category ASC;`,
          hint: 'Add SUM(CASE WHEN status = \'done\' THEN 1 ELSE 0 END) AS done_count and SUM(CASE WHEN status = \'late\' THEN 1 ELSE 0 END) AS late_count.',
          labConfig: {
            useCanonicalSeed: true,
            chart: { type: 'bar', labelCol: 'category', valueCol: 'done_count', title: 'Completed Works by Category' }
          },
          checks: [
            { type: 'codeMatches', pattern: "CASE\\s+WHEN\\s+status\\s*=\\s*'done'", label: 'Counts done works with CASE WHEN' },
            { type: 'codeMatches', pattern: "CASE\\s+WHEN\\s+status\\s*=\\s*'late'", label: 'Counts late works with CASE WHEN' },
            { type: 'sqlOk', label: 'Query executes cleanly' },
            { type: 'sqlHasColumn', column: 'done_count', label: 'Returns done_count column' },
            { type: 'sqlHasColumn', column: 'late_count', label: 'Returns late_count column' },
            { type: 'sqlRowCount', min: 4, label: 'Includes all work categories' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Putting WHERE status = \'done\' When You Also Need late_count',
          wrongCode: `SELECT category,
  SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count,
  SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count
FROM works WHERE status = 'done' GROUP BY category;`,
          symptom: 'late_count is ALWAYS 0 because WHERE threw away all late rows first!',
          fixedCode: `SELECT category,
  SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_count,
  SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count
FROM works GROUP BY category;`,
          why: 'When comparing multiple statuses side by side, omit the restrictive WHERE and let CASE WHEN separate them.'
        },
        {
          title: 'Forgetting COALESCE Around SUM() on Potentially Empty Tables',
          wrongCode: `total = connection.execute("SELECT SUM(reward) FROM works WHERE status = 'done'").fetchone()[0]
# Returns None if no works are done yet -> crashes Python math!`,
          symptom: 'TypeError: unsupported operand type(s) for +: \'NoneType\' and \'int\'.',
          fixedCode: `total = connection.execute("SELECT COALESCE(SUM(reward), 0) FROM works WHERE status = 'done'").fetchone()[0]`,
          why: 'SUM() over 0 rows returns NULL (Python None). COALESCE(SUM(...), 0) safely returns 0.'
        },
        {
          title: 'Leaving Unrounded Averages in UI Cards',
          wrongCode: `SELECT category, AVG(reward) AS avg_reward FROM works GROUP BY category;`,
          symptom: 'Dashboard displays "36.666666666666664 coins" and overflows the card.',
          fixedCode: `SELECT category, ROUND(AVG(reward), 1) AS avg_reward FROM works GROUP BY category;`,
          why: 'ROUND(val, 1) formats clean human-friendly numbers right at the SQL layer.'
        }
      ],
      practice: {
        title: 'Most Expensive Open Tasks Right Now',
        prompt: 'Write a SQL query showing all currently open works (status = \'open\') with title, category, and reward, ordered from highest reward to lowest.',
        hint: 'Use WHERE status = \'open\' and ORDER BY reward DESC.',
        solutionLang: 'sql',
        solutionCode: `SELECT title, category, reward
FROM works
WHERE status = 'open'
ORDER BY reward DESC;`
      },
      recap: [
        'Use ROUND(AVG(reward), 1), MIN(reward), and MAX(reward) grouped by category to build pricing guides.',
        'Use SUM(CASE WHEN status = \'done\' THEN 1 ELSE 0 END) and status = \'late\' to compare outcomes in one query without losing rows.',
        'Wrap totals in COALESCE(SUM(...), 0) so empty filters return 0 instead of Python None.',
        'Let SQLite aggregate first so Flask only ships tiny summary arrays to your dashboard.'
      ],
      quiz: [
        {
          question: 'Why does `SUM(reward)` return NULL (Python `None`) when zero rows match your WHERE filter?',
          options: [
            'Because SQLite aggregates over an empty set return NULL unless wrapped in COALESCE(..., 0)',
            'Because reward is a TEXT column',
            'Because SQLite forbids SUM with WHERE'
          ],
          correctIndex: 0,
          explanation: 'COALESCE(SUM(reward), 0) guarantees you always receive a safe integer 0.'
        },
        {
          question: 'Why must you NOT add `WHERE status = \'done\'` when computing both `done_count` and `late_count` in one query?',
          options: [
            'Because WHERE removes all late rows before CASE WHEN can count them',
            'Because SQLite cannot use WHERE and GROUP BY together',
            'Because CASE WHEN only runs on open rows'
          ],
          correctIndex: 0,
          explanation: 'WHERE filters rows before aggregation; conditional CASE WHEN lets each column count its own subset.'
        },
        {
          question: 'What does `ROUND(AVG(reward), 1)` return for rewards 20, 30, and 35?',
          options: ['28.333333', '28.3', '28'],
          correctIndex: 1,
          explanation: '(20 + 30 + 35) / 3 = 28.333..., rounded to 1 decimal place is 28.3.'
        }
      ]
    },

    // =========================================================================
    // LESSON 17 — p5-03
    // =========================================================================
    {
      id: 'p5-03',
      phase: 'phase-5',
      title: 'Live Interactive Analytics Dashboard (|tojson + Chart.js + HTMX Filters)',
      summary: 'Connect your SQLite analytics queries to a real Flask dashboard, pass Python lists safely to Chart.js with |tojson, and swap KPI cards & charts live with HTMX filters.',
      stackBadges: ['Flask', 'Jinja2', 'HTMX', 'Chart.js'],
      problem: {
        heading: 'SQL Numbers Are Great — Interactive Visual Dashboards Are Unstoppable',
        paragraphs: [
          'Admins and vendors do not want to run raw SQL in a terminal. They want a clean dashboard page with KPI summary cards (Total Revenue, Total Orders, Active Users), a Top Products bar chart, a Peak Hours line chart, and a dropdown to filter by "All Shops", "Canteen", or "Stationary" instantly.',
          'The tricky bridge for beginners is passing Python lists from Flask into JavaScript Chart.js safely — and re-rendering the filtered dashboard via HTMX without reloading the entire page.'
        ]
      },
      analogy: {
        title: 'A Safe Translator Between Python and JavaScript (|tojson)',
        paragraphs: [
          'Python writes lists with single quotes like [\'Burger\', \'Tea\'] and booleans as True. JavaScript/JSON requires double quotes ["Burger", "Tea"] and lowercase true — and an item name with an apostrophe like "Chef\'s Special" would break raw string interpolation!',
          'Jinja2\'s built-in |tojson filter is a strict translator: {{ item_labels | tojson }} turns any Python list or dict into 100% valid, XSS-safe JSON that Chart.js can plot immediately.'
        ]
      },
      diagramId: 'p5-03',
      syntax: {
        intro: 'Query SQLite into plain Python lists, render them safely with |tojson inside Chart.js, and let HTMX swap #analytics-panel on filter change.',
        blocks: [
          {
            label: 'Flask Route Preparing Chart Lists',
            lang: 'python',
            code: `@app.get("/analytics")
def analytics_dashboard():
    shop = request.args.get("shop", "All")
    connection = get_connection()
    if shop == "All":
        rows = connection.execute("""
            SELECT items.name AS item_name, SUM(sales.total_price) AS revenue
            FROM sales JOIN items ON sales.item_id = items.id
            GROUP BY items.name ORDER BY revenue DESC
        """).fetchall()
    else:
        rows = connection.execute("""
            SELECT items.name AS item_name, SUM(sales.total_price) AS revenue
            FROM sales JOIN items ON sales.item_id = items.id
            WHERE sales.shop = ?
            GROUP BY items.name ORDER BY revenue DESC
        """, (shop,)).fetchall()

    labels = [row["item_name"] for row in rows]
    revenues = [row["revenue"] for row in rows]
    total_revenue = sum(revenues)
    return render_template(
        "analytics.html",
        shop=shop,
        labels=labels,
        revenues=revenues,
        total_revenue=total_revenue
    )`
          },
          {
            label: 'Jinja2 |tojson + Chart.js + HTMX Filter',
            lang: 'jinja',
            code: `<select name="shop" hx-get="/analytics/fragment" hx-target="#analytics-panel" hx-trigger="change">
  <option value="All">All Shops</option>
  <option value="Canteen">Canteen</option>
  <option value="Stationary">Stationary</option>
</select>

<div id="analytics-panel">
  <div class="kpi-card">Total Revenue: {{ total_revenue }} coins</div>
  <canvas id="revenueChart"></canvas>
  <script>
    new Chart(document.getElementById("revenueChart"), {
      type: "bar",
      data: {
        labels: {{ labels | tojson }},
        datasets: [{ label: "Revenue (Coins)", data: {{ revenues | tojson }} }]
      }
    });
  </script>
</div>`
          }
        ],
        quickTable: {
          title: 'Dashboard Bridge Cheat-Sheet',
          headers: ['Piece', 'Role', 'Key Rule'],
          rows: [
            ['[row["col"] for row in rows]', 'Converts sqlite3.Row list into plain Python lists', 'sqlite3.Row itself is not JSON-serializable'],
            ['{{ labels | tojson }}', 'Safely serializes Python list to valid JSON', 'Escapes quotes and </script> tags automatically'],
            ['hx-get="/analytics/fragment"', 'Fetches updated KPI cards & chart data', 'Swaps only #analytics-panel (0 page reloads)'],
            ['hx-trigger="change"', 'Runs filter automatically on dropdown selection', 'Zero manual Submit button needed']
          ]
        },
        compare: {
          beforeTitle: 'Fragile Raw Interpolation (Breaks on Quotes!)',
          beforeLang: 'jinja',
          beforeCode: `<script>
  // BAD: Python prints ['Rafi\'s Burger'] — invalid JS + XSS risk!
  const labels = {{ labels }};
</script>`,
          afterTitle: 'Upgraded — Safe {{ labels | tojson }}',
          afterLang: 'jinja',
          afterCode: `<script>
  // SAFE: valid JSON array ["Rafi's Burger", "Tea"]
  const labels = {{ labels | tojson }};
  const revenues = {{ revenues | tojson }};
</script>`
        }
      },
      example: {
        title: 'Smart /analytics Route Serving Full Page or HTMX Filter Partial',
        files: [
          {
            name: 'routes/analytics.py',
            lang: 'python',
            code: `@app.get("/analytics")
def analytics_page():
    shop = request.args.get("shop", "All")
    connection = get_connection()
    params = () if shop == "All" else (shop,)
    where_sql = "" if shop == "All" else "WHERE sales.shop = ?"

    top_items = connection.execute(f"""
        SELECT items.name AS item_name, SUM(sales.total_price) AS revenue
        FROM sales JOIN items ON sales.item_id = items.id
        {where_sql}
        GROUP BY items.name ORDER BY revenue DESC
    """, params).fetchall()

    context = {
        "shop": shop,
        "labels": [row["item_name"] for row in top_items],
        "revenues": [row["revenue"] for row in top_items],
        "total_revenue": sum(row["revenue"] for row in top_items)
    }
    if request.headers.get("HX-Request") == "true":
        return render_template("partials/_analytics_panel.html", **context)
    return render_template("analytics.html", **context)`
          }
        ],
        lineByLine: [
          { line: 'shop = request.args.get("shop", "All")', text: 'Reads the optional ?shop=Canteen query parameter.' },
          { line: 'labels = [row["item_name"] for row in top_items]', text: 'Unpacks sqlite3.Row objects into plain strings before calling |tojson.' },
          { line: 'if request.headers.get("HX-Request") == "true":', text: 'Returns only the KPI + chart partial when triggered by the HTMX dropdown.' },
          { line: 'return render_template("analytics.html", **context)', text: 'Returns the complete page with navbar & sidebar on normal browser visits.' }
        ],
        expectedOutput: `Normal GET /analytics -> Full dashboard page (All Shops: 370 coins)
HTMX GET /analytics?shop=Canteen (HX-Request: true) -> Swaps #analytics-panel to Canteen (300 coins) with 0 page reloads!`
      },
      steps: [
        {
          id: 'p5-03-s1',
          title: 'Step 1: Build the Flask /analytics Route with Optional Shop Filter',
          goal: 'Write GET /analytics that reads request.args.get("shop", "All"), queries sales joined with items (filtering by sales.shop = ? when shop != "All"), computes total_revenue, and returns a summary including shop and total_revenue.',
          labMode: 'flask-http',
          editorLang: 'python',
          fileLabel: 'routes/analytics.py',
          starterCode: `from flask import Flask, request
import sqlite3

app = Flask(__name__)

@app.get("/analytics")
def analytics():
    shop = request.args.get("shop", "All")
    connection = get_connection()
    # Query total revenue (all shops or filtered by shop)
    return "Not implemented", 500`,
          solutionCode: `from flask import Flask, request
import sqlite3

app = Flask(__name__)

@app.get("/analytics")
def analytics():
    shop = request.args.get("shop", "All")
    connection = get_connection()
    if shop == "All":
        rows = connection.execute(
            "SELECT items.name AS item_name, SUM(sales.total_price) AS revenue FROM sales JOIN items ON sales.item_id = items.id GROUP BY items.name ORDER BY revenue DESC"
        ).fetchall()
    else:
        rows = connection.execute(
            "SELECT items.name AS item_name, SUM(sales.total_price) AS revenue FROM sales JOIN items ON sales.item_id = items.id WHERE sales.shop = ? GROUP BY items.name ORDER BY revenue DESC",
            (shop,)
        ).fetchall()
    total_revenue = sum(row["revenue"] for row in rows)
    top_name = rows[0]["item_name"] if rows else "None"
    return f"Shop: {shop} | Revenue: {total_revenue} coins | Top: {top_name}", 200`,
          hint: 'Branch on shop == "All" vs WHERE sales.shop = ?, sum row["revenue"], and return Shop, Revenue, and Top item.',
          labConfig: {
            useCanonicalSeed: true,
            defaultRequest: {
              method: 'GET',
              path: '/analytics?shop=Canteen'
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'request\\.args\\.get', label: 'Reads shop filter from request.args' },
            { type: 'codeMatches', pattern: 'WHERE\\s+sales\\.shop\\s*=\\s*\\?', label: 'Uses safe ? placeholder for shop filter' },
            { type: 'flaskStatus', expected: 200, label: 'Returns 200 OK' },
            { type: 'flaskBodyContains', value: 'Shop: Canteen', label: 'Filters to Canteen' },
            { type: 'flaskBodyContains', value: '300 coins', label: 'Computes exact Canteen revenue (300 coins)' }
          ]
        },
        {
          id: 'p5-03-s2',
          title: 'Step 2: Render Chart.js Data Safely with |tojson',
          goal: 'Update the Jinja2 template so Chart.js receives {{ labels | tojson }} and {{ revenues | tojson }}, and display {{ total_revenue }} coins in the KPI card.',
          labMode: 'flask-http',
          editorLang: 'jinja',
          fileLabel: 'templates/analytics.html',
          starterCode: `<div class="kpi-card">
  <strong>Total Revenue:</strong> 0 coins
</div>
<script>
  const chartLabels = [];
  const chartData = [];
</script>`,
          solutionCode: `<div class="kpi-card">
  <strong>Total Revenue:</strong> {{ total_revenue }} coins
</div>
<script>
  const chartLabels = {{ labels | tojson }};
  const chartData = {{ revenues | tojson }};
</script>`,
          hint: 'Replace 0 with {{ total_revenue }}, and pass {{ labels | tojson }} and {{ revenues | tojson }} to the JS constants.',
          labConfig: {
            jinjaContext: {
              total_revenue: 370,
              labels: ['Burger', 'Samosa', 'Notebook', 'Tea', 'Pen'],
              revenues: [150, 90, 60, 60, 10]
            }
          },
          checks: [
            { type: 'codeMatches', pattern: 'labels\\s*\\|\\s*tojson', label: 'Uses |tojson filter for chart labels' },
            { type: 'codeMatches', pattern: 'revenues\\s*\\|\\s*tojson', label: 'Uses |tojson filter for chart values' },
            { type: 'jinjaContains', value: '370 coins', label: 'Displays dynamic KPI total_revenue' },
            { type: 'jinjaContains', value: '["Burger"', label: 'Emits valid JSON double-quoted array' }
          ]
        },
        {
          id: 'p5-03-s3',
          title: 'Step 3: Live HTMX Shop Filter for KPI Cards & Chart',
          goal: 'Wire the shop <select> dropdown with hx-get="/analytics/fragment", hx-target="#analytics-panel", and hx-trigger="change" so switching shops refreshes KPIs and the live bar chart with 0 page reloads.',
          labMode: 'htmx',
          editorLang: 'html',
          fileLabel: 'templates/analytics.html',
          starterCode: `<label for="shop-filter">Filter Dashboard:</label>
<select id="shop-filter" name="shop">
  <option value="All">All Shops</option>
  <option value="Canteen">Canteen</option>
  <option value="Stationary">Stationary</option>
</select>
<div id="analytics-panel"></div>`,
          solutionCode: `<label for="shop-filter">Filter Dashboard:</label>
<select id="shop-filter" name="shop" hx-get="/analytics/fragment" hx-target="#analytics-panel" hx-trigger="change">
  <option value="All">All Shops</option>
  <option value="Canteen">Canteen</option>
  <option value="Stationary">Stationary</option>
</select>
<div id="analytics-panel"></div>`,
          hint: 'Add hx-get="/analytics/fragment" hx-target="#analytics-panel" hx-trigger="change" directly on the <select> element.',
          labConfig: {
            htmxScenario: 'analytics-htmx-filter'
          },
          checks: [
            { type: 'codeMatches', pattern: 'hx-get="/analytics/fragment"', label: 'Fetches /analytics/fragment via HTMX' },
            { type: 'codeMatches', pattern: 'hx-target="#analytics-panel"', label: 'Targets #analytics-panel' },
            { type: 'codeMatches', pattern: 'hx-trigger="change"', label: 'Updates automatically on dropdown change' },
            { type: 'htmxSimPass', label: 'Live dashboard switches shops & updates chart with 0 reloads' }
          ]
        }
      ],
      mistakes: [
        {
          title: 'Passing sqlite3.Row Directly to |tojson',
          wrongCode: `rows = connection.execute("SELECT name, price FROM items").fetchall()
return render_template("analytics.html", rows=rows)
# Template: {{ rows | tojson }} -> TypeError: Object of type Row is not JSON serializable!`,
          symptom: 'Flask crashes with a 500 TypeError during template rendering.',
          fixedCode: `labels = [row["name"] for row in rows]
prices = [row["price"] for row in rows]
return render_template("analytics.html", labels=labels, prices=prices)`,
          why: 'Convert sqlite3.Row rows into plain Python lists or dicts (`dict(row)`) before serializing to JSON.'
        },
        {
          title: 'Omitting |tojson Inside <script> Blocks',
          wrongCode: `const labels = {{ labels }};`,
          symptom: 'Jinja2 HTML-escapes single quotes into &#39;, causing a JavaScript SyntaxError so the chart never renders!',
          fixedCode: `const labels = {{ labels | tojson }};`,
          why: '|tojson outputs clean double-quoted JSON without turning quotes into &#39;.'
        },
        {
          title: 'Forgetting name="shop" on an HTMX <select>',
          wrongCode: `<select hx-get="/analytics/fragment" hx-target="#analytics-panel">`,
          symptom: 'HTMX sends GET /analytics/fragment with NO query string, so the server always sees "All".',
          fixedCode: `<select name="shop" hx-get="/analytics/fragment" hx-target="#analytics-panel" hx-trigger="change">`,
          why: 'HTML inputs and selects only send their value in requests when they have a name attribute.'
        }
      ],
      practice: {
        title: 'Peak Hours Chart Context Helper',
        prompt: 'Write a 6-line Python helper function that converts SQLite peak-hour rows (sale_hour, revenue) into two Chart.js lists: hour_labels (formatted as "13:00") and hour_revenues.',
        hint: 'Use list comprehensions: [f"{row[\'sale_hour\']}:00" for row in rows] and [row["revenue"] for row in rows].',
        solutionLang: 'python',
        solutionCode: `def build_peak_hour_chart(rows):
    hour_labels = [f"{row['sale_hour']}:00" for row in rows]
    hour_revenues = [row["revenue"] for row in rows]
    return hour_labels, hour_revenues`
      },
      recap: [
        'Unpack sqlite3.Row query results into plain Python lists before passing them to Jinja2 |tojson.',
        'Always use {{ data | tojson }} inside <script> tags so quotes, booleans, and special characters produce valid, safe JSON.',
        'Give HTMX filter controls a name attribute + hx-trigger="change" so switching shops updates #analytics-panel with zero reloads.',
        'Reuse the same SQL helper for both the full /analytics page and the /analytics/fragment HTMX endpoint.'
      ],
      quiz: [
        {
          question: 'Why does `const labels = {{ labels }};` usually break Chart.js?',
          options: [
            'Because Jinja2 HTML-escapes Python single quotes into &#39;, causing a JS SyntaxError',
            'Because Chart.js cannot read arrays',
            'Because Flask forbids <script> tags'
          ],
          correctIndex: 0,
          explanation: 'Use {{ labels | tojson }} to emit valid, properly escaped JSON.'
        },
        {
          question: 'What happens if you pass raw `sqlite3.Row` objects directly to `|tojson`?',
          options: [
            'It works automatically',
            'It raises TypeError: Object of type Row is not JSON serializable',
            'It converts them to CSV'
          ],
          correctIndex: 1,
          explanation: 'Convert rows to plain lists or dicts (`[dict(r) for r in rows]`) first.'
        },
        {
          question: 'Why must an HTMX `<select>` filter include a `name` attribute?',
          options: [
            'So HTMX knows what query parameter key (e.g. ?shop=Canteen) to send to Flask',
            'So CSS can color the dropdown',
            'So SQLite knows the table name'
          ],
          correctIndex: 0,
          explanation: 'Without a name attribute, form controls are ignored when building query parameters.'
        }
      ]
    }
  ]
};
