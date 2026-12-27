# Build Campus Coin, step by step

Learn Flask, Jinja, HTMX, SQLite and Python classes by building one real project (`target_project.md`) in 178 small steps, in English or Bengali. Your code runs in real Python and real Flask inside the browser.

## Start

Needs Node.js 22 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. **Learn** is the course, **Playground** is an empty Flask app of your own. Topics from the older notes are listed at the bottom of the sidebar.

## Where things are

- `campus_coin/`: your project. Every step you pass is written here as normal files. Run it with `flask run --debug`.
- `campus_coin_solo/`: the version you build alone in Part 11.
- `playground/`: your own app from the Playground, code and database.
- `build-progress.json`: which steps are done, and your code. Delete it (and clear the site data in the browser) to start over.
- `course/*.md`: all lessons, tasks, checks and answers. Edit the text here.
- `public/py/runner.py`: runs your Flask app in the browser and records each request.

After changing a lesson, `python3 tests/verify_course.py` (needs `pip install flask`) proves that every answer passes its checks.
