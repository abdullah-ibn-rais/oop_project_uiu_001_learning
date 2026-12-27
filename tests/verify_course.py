"""Proves every step of the course with real Flask:
the answer passes all checks, and the untouched start does not.
Run:  python3 tests/verify_course.py      (needs flask and node)
"""
import json, os, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__))
os.environ["CAMPUS_LAB"] = tempfile.mkdtemp()
sys.path.insert(0, os.path.join(here, "..", "public", "py"))
import runner

raw = subprocess.run(["npx", "tsx", os.path.join(here, "dump_course.ts")], capture_output=True, text=True, cwd=os.path.join(here, ".."))
if raw.returncode:
    sys.exit(raw.stderr[-1500:])
parts = json.loads(raw.stdout)
only = next((a for a in sys.argv[1:] if a != "-v"), "")
bad = total = 0
for part in parts:
    for step in part["steps"]:
        for key in ("title", "teach", "todo", "hint"):
            for lang in ("en", "bn"):
                if not step[key][lang]:
                    print("MISSING", step["id"], key, lang); bad += 1
        if not step["checks"] and not step["seen"] and not step["read"]:
            print("NO CHECKS", step["id"]); bad += 1
        if not step["id"].startswith(only):
            continue
        total += 1
        codes = [c["code"] for c in step["checks"]]
        for check, res in zip(step["checks"], runner.check(step["answer"], codes)):
            if not res["ok"]:
                bad += 1
                print("ANSWER FAILS", step["id"], check["say"]["en"], json.dumps(res)[:900])
        if codes and all(r["ok"] for r in runner.check(step["start"], codes)):
            bad += 1
            print("ALREADY PASSES", step["id"])
        res = runner.load(step["answer"], fresh=True, people=step["people"], orders=step["orders"])
        if res["ok"]:
            for want in step["seen"]:
                path = want["path"].rstrip("*")
                got = runner.visit(want["method"], path, want["form"] or None)
                word = "crash" if got["error"] else str(got["status"])
                if word != want["status"]:
                    bad += 1; print("SEEN", step["id"], want["path"], "wanted", want["status"], "got", word, got["error"] or "")
        if not res["ok"] or not (res["app"] or step["id"] == "a1-01"):
            bad += 1; print("DOES NOT BOOT", step["id"], res)
        if step["tryIt"]:
            out = runner.try_it(step["tryIt"])
            wanted = {"a3-03": "AttributeError", "a3-12": "TypeError", "p6-07": "CoinError", "p8-04": "CoinError"}.get(step["id"])
            if (out.get("error") or {}).get("type") != wanted or not (out["out"] or wanted):
                bad += 1; print("TRY BOX", step["id"], json.dumps(out)[:600])
            if "-v" in sys.argv: print(step["id"], out["out"].replace("\n", " ; "))
        if step["open"]:
            if step["people"]:
                who = step.get("as") or "rafi"
                runner.visit("POST", "/login", {"name": who, "password": "1234"})
            page = runner.visit("GET", step["open"])
            if page["error"] and not step["crash"]:
                bad += 1; print("OPEN CRASHES", step["id"], page["error"]["trace"][-600:])
print(f"{total} steps checked, {bad} problems")
sys.exit(bool(bad))
