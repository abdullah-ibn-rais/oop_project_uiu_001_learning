/* Small hands-on diagrams. Each one lets the learner change something and see the consequence. */
import React, {useEffect, useState} from 'react';
import {Code, useT} from './Text.tsx';

const Row = ({children, className = ''}: {children: React.ReactNode; className?: string}) => <div className={`w-row ${className}`}>{children}</div>;
function Pick<T extends string>({value, options, onChange, label}: {value: T; options: [NoInfer<T>, string][]; onChange: (v: NoInfer<T>) => void; label: string}) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map(([v, text]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}
    </div>
  );
}

function Routes() {
  const t = useT();
  const [path, setPath] = useState('/');
  const table: [string, string, string][] = [['/', 'home()', 'Hello'], ['/shops', 'shops()', 'Canteen, Stationery'], ['/coins', 'my_coins()', 'Free: 70']];
  const hit = table.find((r) => r[0] === path);
  return (
    <>
      <p>{t('Pick what the browser asks for:', 'browser কী চাইবে, বেছে নাও:')}</p>
      <Pick label={'Address'} value={path} onChange={setPath} options={[['/', '/'], ['/shops', '/shops'], ['/coins', '/coins'], ['/pizza', '/pizza']]} />
      <div className="flow3">
        <div className="node"><strong>{'Browser'}</strong><code>GET {path}</code></div>
        <span className="arrow" aria-hidden="true">→</span>
        <div className="node wide"><strong>{'Flask’s list of routes'}</strong>
          {table.map((r) => <div key={r[0]} className={`route ${r[0] === path ? 'hit' : ''}`}><code>{r[0]}</code><code>{r[1]}</code></div>)}
        </div>
        <span className="arrow" aria-hidden="true">→</span>
        <div className={`node ${hit ? 'ok' : 'fail'}`}><strong>{'Answer'}</strong><code>{hit ? `200 ${hit[2]}` : '404 Not Found'}</code></div>
      </div>
    </>
  );
}

function Mixer() {
  const t = useT();
  const [name, setName] = useState('Rafi');
  const [role, setRole] = useState<'student' | 'vendor'>('student');
  return (
    <>
      <Row>
        <label>name <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} /></label>
        <Pick label="role" value={role} onChange={setRole} options={[['student', 'student'], ['vendor', 'vendor']]} />
      </Row>
      <div className="cols">
        <div><h4>{'Your template, on the server'}</h4><Code lang="html" code={'<h1>Hello {{ name }}</h1>\n<p>You are {{ role }}</p>'} /></div>
        <div><h4>{'What the browser receives'}</h4><Code lang="html" code={`<h1>Hello ${name.replace(/</g, '&lt;')}</h1>\n<p>You are ${role}</p>`} /></div>
      </div>
    </>
  );
}

function FormDict() {
  const t = useT();
  const [attr, setAttr] = useState('name');
  const [typed, setTyped] = useState('Rafi');
  return (
    <>
      <Row>
        <label>{'The name attribute'} <input value={attr} maxLength={14} onChange={(e) => setAttr(e.target.value.replace(/[^\w-]/g, ''))} /></label>
        <label>{'What the person types'} <input value={typed} maxLength={20} onChange={(e) => setTyped(e.target.value)} /></label>
      </Row>
      <Code lang="html" code={attr ? `<input name="${attr}">` : '<input>'} />
      <p className={attr ? '' : 'bad'}>{attr ? t('Flask receives:', 'Flask পায়:') : t('No name, so the browser leaves it out. Flask receives:', 'name নেই, তাই browser এটা পাঠায়ই না। Flask পায়:')}</p>
      <Code lang="python" code={attr ? `request.form == {"${attr}": "${typed}"}` : 'request.form == {}'} />
    </>
  );
}

function Classes() {
  const t = useT();
  const [who, setWho] = useState<'Student' | 'Vendor' | 'Admin'>('Student');
  const [what, setWhat] = useState<'greeting()' | 'role' | 'menu()'>('greeting()');
  const [at, setAt] = useState(2);
  const own = {role: true, 'menu()': true, 'greeting()': false}[what];
  useEffect(() => {
    setAt(0);
    const a = setTimeout(() => setAt(1), 700);
    const b = setTimeout(() => setAt(2), 1500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [who, what]);
  const role = who.toLowerCase();
  const result = {role: `"${role}"`, 'menu()': {Student: '{"Shops": …, "My coins": …}', Vendor: '{"Shops": …, "Orders": …}', Admin: '{"Approvals": …}'}[who], 'greeting()': `"Hello Rafi, you are ${role}"`}[what];
  const parent = what === 'role' ? 'role = "nobody"' : what === 'menu()' ? '@abstractmethod' : 'greeting(), __init__()';
  return (
    <>
      <Row>
        <Pick label={'Person'} value={who} onChange={setWho} options={[['Student', 'Student'], ['Vendor', 'Vendor'], ['Admin', 'Admin']]} />
        <Pick label={'Ask for'} value={what} onChange={setWhat} options={[['greeting()', 'greeting()'], ['role', 'role'], ['menu()', 'menu()']]} />
      </Row>
      <div className="tree">
        <div className={`node ${at >= 1 && !own ? 'ok' : ''}`}><strong>User</strong><code>{parent}</code></div>
        <div className="branches">
          {(['Student', 'Vendor', 'Admin'] as const).map((c) => (
            <div key={c} className={`node ${c === who ? (own ? 'ok' : 'look') : 'dim'}`}><strong>{c}</strong><code>role, menu()</code></div>))}
        </div>
      </div>
      <ol className="trail">
        <li>{own ? t(`Look in ${who}: found here.`, `${who}-এ খুঁজল: এখানেই পেল।`) : t(`Look in ${who}: not here.`, `${who}-এ খুঁজল: এখানে নেই।`)}</li>
        {!own && at >= 1 && <li>{t('Climb to User: found.', 'উপরে User-এ গেল: পাওয়া গেল।')} {t(`But self is still the ${who}, so self.role is "${role}".`, `কিন্তু self এখনো ${who}, তাই self.role হলো "${role}"।`)}</li>}
        {at >= 2 && <li><code>{result}</code></li>}
      </ol>
    </>
  );
}

function Cookie() {
  const t = useT();
  const [on, setOn] = useState<'no' | 'yes'>('no');
  const [cookie, setCookie] = useState(false);
  const [log, setLog] = useState<{me: string; it: string; ok: boolean}[]>([]);
  const add = (me: string, it: string, ok: boolean) => setLog((l) => [...l.slice(-3), {me, it, ok}]);
  return (
    <>
      <Pick label="session" value={on} onChange={(v) => { setOn(v); setCookie(false); setLog([]); }} options={[['no', 'Without session'], ['yes', 'With session']]} />
      <Row>
        <button onClick={() => { if (on === 'yes') setCookie(true); add('POST /login  name=Rafi', on === 'yes' ? t('Welcome. Wear this cookie.', 'স্বাগতম। এই cookie-টা পরে থাকো।') : t('Welcome, Rafi.', 'স্বাগতম, Rafi।'), true); }}>{'Log in'}</button>
        <button onClick={() => add(cookie ? 'GET /  🍪 name=Rafi' : 'GET /', cookie ? t('Hello Rafi again!', 'আবার এলে, Rafi!') : t('Who are you?', 'তুমি কে?'), cookie)}>{'Open the home page'}</button>
        {cookie && <button onClick={() => { setCookie(false); add('POST /logout', t('Cookie removed.', 'Cookie খুলে নিলাম।'), true); }}>{'Log out'}</button>}
      </Row>
      <ul className="chat">
        {log.length === 0 && <li className="hintline">{t('Log in, then open the home page twice.', 'Login করো, তারপর দুইবার home page খোলো।')}</li>}
        {log.map((l, i) => <li key={i}><code>{l.me}</code><span className={l.ok ? 'good' : 'bad'}>{l.it}</span></li>)}
      </ul>
    </>
  );
}

function Inject() {
  const t = useT();
  const evil = "x' OR '1'='1";
  const [name, setName] = useState('rafi');
  const [safe, setSafe] = useState<'bad' | 'good'>('bad');
  const attack = /'\s*or\s*'?(\w*)'?\s*=\s*'?\1/i.test(name);
  const broken = !attack && (name.match(/'/g)?.length ?? 0) % 2 === 1;
  const people = ['admin', 'rafi', 'nadia'];
  const got = safe === 'bad' ? (attack ? people : broken ? null : people.filter((p) => p === name)) : people.filter((p) => p === name);
  return (
    <>
      <Pick label={'How the SQL is built'} value={safe} onChange={setSafe} options={[['bad', 'f-string'], ['good', '?']]} />
      <Row>
        <label>{'Name typed by a visitor'} <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
        <button onClick={() => setName(evil)}>{'Type like an attacker'}</button>
      </Row>
      <Code lang="sql" code={safe === 'bad' ? `SELECT * FROM users\nWHERE name = '${name}'` : `SELECT * FROM users\nWHERE name = ?      -- value: ${JSON.stringify(name)}`} />
      <p className={got === null || got.length > 1 ? 'bad' : ''}>
        {got === null ? t('The quote broke the query. Crash.', 'quote-এ query ভেঙে গেল। Crash!')
          : got.length > 1 ? t(`Everyone came back: ${got.join(', ')}. The visitor changed your question.`, `সবাই চলে এলো: ${got.join(', ')}। বাইরের লোক তোমার প্রশ্নটাই পাল্টে দিয়েছে।`)
          : got.length ? t(`Found: ${got[0]}`, `পাওয়া গেছে: ${got[0]}`) : t('Nobody has that name. Correct!', 'এই নামে কেউ নেই। একদম ঠিক উত্তর!')}
      </p>
    </>
  );
}

function Hash() {
  const t = useT();
  const [pw, setPw] = useState('mango99');
  const [salt, setSalt] = useState('k3Fq');
  const [out, setOut] = useState('');
  useEffect(() => {
    let live = true;
    crypto.subtle?.digest('SHA-256', new TextEncoder().encode(salt + pw)).then((b) => live && setOut([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')));
    return () => { live = false; };
  }, [pw, salt]);
  return (
    <>
      <Row>
        <label>{'Password (invent one)'} <input value={pw} maxLength={24} onChange={(e) => setPw(e.target.value)} /></label>
        <button onClick={() => setSalt(Math.random().toString(36).slice(2, 6))}>{'Another person, same password'}</button>
      </Row>
      <p>{t('Stored in the table:', 'Table-এ যা জমা থাকে:')}</p>
      <p className="hash"><code>{salt}${out}</code></p>
      <p>{t('Change one letter and everything changes. The first part is random “salt”, so two people with the same password still get different hashes. (A simplified picture. Werkzeug’s method is also slow on purpose, which makes guessing expensive.)', 'একটা অক্ষর বদলালে পুরোটাই বদলে যায়। প্রথম অংশটা এলোমেলো "salt", তাই দুইজনের password এক হলেও hash আলাদা। (এটা সহজ করে দেখানো। আসল Werkzeug ইচ্ছা করেই ধীরে কাজ করে, যাতে কেউ লাখ লাখ password আন্দাজ করে দেখতে না পারে।)')}</p>
    </>
  );
}

function Swap() {
  const t = useT();
  const [mode, setMode] = useState<'page' | 'htmx'>('page');
  const [rows, setRows] = useState(['tania', 'omar', 'zara']);
  const [flash, setFlash] = useState<'none' | 'all' | string>('none');
  const [sent, setSent] = useState<number | null>(null);
  const click = (n: string) => {
    setSent(mode === 'page' ? 2140 - n.length : 27);
    setFlash(mode === 'page' ? 'all' : n);
    setTimeout(() => { setRows((r) => r.filter((x) => x !== n)); setFlash('none'); }, 650);
  };
  return (
    <>
      <Pick label={'Mode'} value={mode} onChange={(m) => { setMode(m); setRows(['tania', 'omar', 'zara']); setSent(null); }} options={[['page', 'Normal form'], ['htmx', 'HTMX']]} />
      <div className={`mini ${flash === 'all' ? 'wipe' : ''}`}>
        <div className="mini-bar">Campus Coin</div>
        {rows.map((r) => <div key={r} className={`mini-row ${flash === r ? 'wipe' : ''}`}><span>{r}</span><button disabled={flash !== 'none'} onClick={() => click(r)}>Approve</button></div>)}
        {rows.length === 0 && <div className="mini-row"><span>{'Nobody is waiting'}</span><button onClick={() => setRows(['tania', 'omar', 'zara'])}>{'Again'}</button></div>}
      </div>
      <p>{sent === null ? t('Press Approve and watch which part is redrawn.', 'Approve চাপো, দেখো কোন অংশটা নতুন করে আঁকা হয়।')
        : mode === 'page' ? t(`Everything was redrawn. The server sent about ${sent} characters.`, `সবকিছু নতুন করে আঁকা হলো। Server পাঠাল প্রায় ${sent} অক্ষর।`)
        : t(`Only that row changed. The server sent ${sent} characters.`, `শুধু ওই line-টা বদলাল। Server পাঠাল মাত্র ${sent} অক্ষর।`)}</p>
    </>
  );
}

function Bar({total, frozen, name}: {total: number; frozen: number; name: string}) {
  const t = useT();
  return (
    <div className="wallet">
      <strong>{name}</strong>
      <div className="wbar" role="img" aria-label={`${name}: total ${total}, frozen ${frozen}, free ${total - frozen}`}>
        <span className="free" style={{width: `${(total - frozen) / 1.5}%`}} /><span className="ice" style={{width: `${frozen / 1.5}%`}} />
      </div>
      <span>{'total'} {total} · {'frozen'} {frozen} · <b>{'free'} {total - frozen}</b></span>
    </div>
  );
}

function WalletBox() {
  const t = useT();
  const [w, setW] = useState({total: 100, frozen: 0});
  const [say, setSay] = useState('');
  const free = w.total - w.frozen;
  return (
    <>
      <Bar name="rafi" {...w} />
      <Row>
        <button onClick={() => { if (free < 30) setSay(t('Refused: not enough free coins. The total looks fine, but the rest is promised.', 'হবে না: free coin যথেষ্ট নেই। total দেখে মনে হয় আছে, কিন্তু বাকিটা frozen।')); else { setW({...w, frozen: w.frozen + 30}); setSay(t('Ordered. 30 coins are frozen, still his.', 'Order হলো। ৩০ coin আটকে গেল, এখনো ওরই।')); } }}>{'Order for 30'}</button>
        <button disabled={w.frozen < 30} onClick={() => { setW({total: w.total - 30, frozen: w.frozen - 30}); setSay(t('Accepted. Now the coins are really gone.', 'মেনে নিল। এবার coin সত্যিই চলে গেল।')); }}>{'Vendor accepts'}</button>
        <button disabled={w.frozen < 30} onClick={() => { setW({...w, frozen: w.frozen - 30}); setSay(t('Rejected. The coins are free again.', 'ফিরিয়ে দিল। Coin আবার free।')); }}>{'Vendor rejects'}</button>
        <button onClick={() => { setW({total: 100, frozen: 0}); setSay(''); }}>{'Start over'}</button>
      </Row>
      <p aria-live="polite">{say || t('Order four times in a row. Why does the last one fail?', 'পরপর চারবার order দাও। শেষেরটা কেন হয় না?')}</p>
    </>
  );
}

function Crash() {
  const t = useT();
  const [mode, setMode] = useState<'off' | 'on'>('off');
  const [s, setS] = useState({a: 100, b: 100, step: 0});
  const [msg, setMsg] = useState('');
  const run = (crash: boolean) => {
    setS({a: 100, b: 100, step: 0}); setMsg('');
    setTimeout(() => setS({a: 70, b: 100, step: 1}), 500);
    setTimeout(() => {
      if (!crash) { setS({a: 70, b: 130, step: 2}); setMsg(t('Both moves are done. 200 coins in total, as before.', 'দুইটা move-ই হলো। total ২০০, আগের মতোই।')); }
      else if (mode === 'on') { setS({a: 100, b: 100, step: 3}); setMsg(t('Crash, then ROLLBACK. The first move was undone. Still 200 coins.', 'Crash, তারপর ROLLBACK। প্রথম move-টাও ফেরত গেল। total এখনো ২০০।')); }
      else { setS({a: 70, b: 100, step: 3}); setMsg(t('Crash in between. 30 coins have vanished from the world.', 'মাঝখানে crash। ৩০ coin দুনিয়া থেকেই উধাও!')); }
    }, 1500);
  };
  return (
    <>
      <Pick label="transaction" value={mode} onChange={(m) => { setMode(m); setS({a: 100, b: 100, step: 0}); setMsg(''); }} options={[['off', 'No transaction'], ['on', 'with get_db() as db:']]} />
      <Bar name="rafi" total={s.a} frozen={0} /><Bar name="nadia" total={s.b} frozen={0} />
      <Row>
        <button onClick={() => run(false)}>{'Send 30'}</button>
        <button className="danger" onClick={() => run(true)}>{'Send 30, and cut the power'}</button>
      </Row>
      <p className={s.step === 3 && mode === 'off' ? 'bad' : ''} aria-live="polite">{msg || t(`Total in the system: ${s.a + s.b}`, `total coin আছে: ${s.a + s.b}`)}</p>
    </>
  );
}

type Machine = Record<string, {en: string; bn: string; go: [string, string, string][]}>;
function States({machine, start, name}: {machine: Machine; start: string; name: string}) {
  const t = useT();
  const [path, setPath] = useState([start]);
  const now = path[path.length - 1];
  const s = machine[now];
  return (
    <>
      <div className="states" role="img" aria-label={`${name}: ${path.join(' → ')}`}>
        {Object.keys(machine).map((k) => <span key={k} className={`state ${k === now ? 'now' : path.includes(k) ? 'been' : ''} ${machine[k].go.length ? '' : 'end'}`}>{k}</span>)}
      </div>
      <p aria-live="polite">{t(s.en, s.bn)}</p>
      <Row>
        {s.go.map(([to, en, bn]) => <button key={to} onClick={() => setPath([...path, to])}>{en} → {to}</button>)}
        {path.length > 1 && <button className="quiet" onClick={() => setPath([start])}>{'Start over'}</button>}
      </Row>
    </>
  );
}

const ORDER: Machine = {
  pending: {en: '30 coins are frozen. The stock has not changed. Who acts next?', bn: '৩০ coin frozen। Stock এখনো আগের মতোই। এবার কে কী করবে?', go: [['accepted', 'Vendor accepts', 'Vendor মেনে নেয়'], ['rejected', 'Vendor rejects', 'Vendor ফিরিয়ে দেয়'], ['cancelled', 'Student cancels', 'Student বাতিল করে']]},
  accepted: {en: 'The student paid 30, the shop received 30, the stock went down. This is final.', bn: 'Student ৩০ দিল, দোকান ৩০ পেল, stock কমল। এর পরে আর কিছু নেই।', go: []},
  rejected: {en: 'The 30 coins are free again. Nothing else changed. This is final.', bn: '৩০ coin আবার free। আর কিছু বদলায়নি। এখানেই শেষ।', go: []},
  cancelled: {en: 'The same for the coins as rejected: free again. This is final.', bn: 'Coin-এর হিসাবে rejected-এর মতোই: আবার free। এখানেই শেষ।', go: []},
};
const JOB: Machine = {
  open: {en: 'The poster’s 40 coins are frozen. Anyone else may take the job.', bn: 'যে কাজ দিয়েছে তার ৪০ coin frozen। অন্য যে কেউ কাজটা নিতে পারে।', go: [['taken', 'Someone takes it', 'কেউ একজন নেয়'], ['expired', 'Deadline passes', 'সময় শেষ']]},
  taken: {en: 'The worker’s deposit of 20 is frozen too.', bn: 'যে নিয়েছে তার ২০ coin deposit-ও frozen।', go: [['submitted', 'Worker submits', 'কাজ জমা দেয়'], ['failed', 'Deadline passes', 'সময় শেষ']]},
  submitted: {en: 'Handed in on time. The deadline can no longer hurt the worker.', bn: 'সময়মতো জমা পড়েছে। deadline আর কোনো ক্ষতি করতে পারবে না।', go: [['done', 'Poster accepts', 'কাজ মেনে নেয়']]},
  done: {en: 'The worker got 40 and the deposit back. Final.', bn: 'যে কাজ করেছে সে ৪০ পেল, deposit-ও ফেরত। শেষ।', go: []},
  failed: {en: 'The worker lost the deposit of 20 to the poster. The reward is free again. Final.', bn: 'deposit-এর ২০ চলে গেল যে কাজ দিয়েছিল তার কাছে। Reward-ও free। শেষ।', go: []},
  expired: {en: 'Nobody came. The poster’s 40 coins are free again. Final.', bn: 'কেউ আসেনি। ৪০ coin আবার free। শেষ।', go: []},
};

function Deadline() {
  const t = useT();
  const [day, setDay] = useState(0);
  const [kind, setKind] = useState<'open' | 'taken' | 'submitted'>('taken');
  const late = day > 3;
  const status = !late ? (kind === 'submitted' && day < 2 ? 'taken' : kind === 'taken' && day < 1 ? 'open' : kind) : {open: 'expired', taken: 'failed', submitted: 'submitted'}[kind];
  const c = !late ? {a: [100, 40], b: [100, status === 'open' ? 0 : 20]} : {open: {a: [100, 0], b: [100, 0]}, taken: {a: [120, 0], b: [80, 0]}, submitted: {a: [100, 40], b: [100, 20]}}[kind];
  return (
    <>
      <Pick label={'What happens'} value={kind} onChange={setKind} options={[['open', 'Nobody takes it'], ['taken', 'Taken, never submitted'], ['submitted', 'Submitted on day 2']]} />
      <label className="slide">{`Day ${day}. The deadline is the end of day 3.`}
        <input type="range" min={0} max={6} value={day} onChange={(e) => setDay(+e.target.value)} /></label>
      <p>{'Status'}: <strong className={late && kind === 'taken' ? 'bad' : ''}>{status}</strong></p>
      <Bar name={'poster'} total={c.a[0]} frozen={c.a[1]} /><Bar name={'worker'} total={c.b[0]} frozen={c.b[1]} />
    </>
  );
}

function Buckets() {
  const t = useT();
  const data: [string, string, number][] = [['Samosa', '09', 3], ['Tea', '09', 2], ['Pen', '11', 4], ['Samosa', '13', 5], ['Tea', '13', 2], ['Samosa', '13', 4]];
  const [by, setBy] = useState<'food' | 'hour'>('food');
  const [n, setN] = useState(data.length);
  useEffect(() => { if (n >= data.length) return; const id = setTimeout(() => setN(n + 1), 550); return () => clearTimeout(id); }, [n]);
  const key = (r: (typeof data)[0]) => (by === 'food' ? r[0] : `${r[1]}:00`);
  const keys = [...new Set(data.map(key))];
  return (
    <>
      <Row>
        <Pick label="GROUP BY" value={by} onChange={(v) => { setBy(v); setN(0); }} options={[['food', 'GROUP BY food'], ['hour', 'GROUP BY hour']]} />
        <button onClick={() => setN(0)}>{'Drop the rows again'}</button>
      </Row>
      <div className="cols">
        <div><h4>orders</h4>{data.map((r, i) => <div key={i} className={`order ${i < n ? 'gone' : ''}`}>{r[1]}:00 · {r[0]} × {r[2]}</div>)}</div>
        <div><h4>{'Buckets'}</h4>
          {keys.map((k) => {
            const inside = data.slice(0, n).filter((r) => key(r) === k);
            return <div key={k} className="bucket"><strong>{k}</strong><span>{inside.map((r) => r[2]).join(' + ') || '…'}</span>{n === data.length && <b>= {inside.reduce((a, r) => a + r[2], 0)}</b>}</div>;
          })}
        </div>
      </div>
    </>
  );
}

/* A short film the learner can play, pause and step through. */
function Film({lines, children}: {stops?: string[]; lines: [string, string][]; children?: (at: number) => React.ReactNode}) {
  const t = useT();
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => (at < lines.length - 1 ? setAt(at + 1) : setOn(false)), 1700);
    return () => clearTimeout(id);
  }, [on, at]);
  return (
    <>
      {children?.(at)}
      <p aria-live="polite" className="film-line">{t(...lines[at])}</p>
      <Row>
        <button onClick={() => { if (at === lines.length - 1) setAt(0); setOn(!on); }}>{on ? 'Pause' : at === lines.length - 1 ? 'Again' : 'Play'}</button>
        <button disabled={at === 0} onClick={() => { setOn(false); setAt(at - 1); }}>{'Back'}</button>
        <button disabled={at === lines.length - 1} onClick={() => { setOn(false); setAt(at + 1); }}>{'Next'}</button>
        <span className="count">{at + 1} / {lines.length}</span>
      </Row>
    </>
  );
}

function Trip() {
  const t = useT();
  const names = ['You', 'Browser', 'Server (Flask)', 'Database'];
  const stops = ['0|/shops', '1|GET /shops', '2|GET /shops', '3|SELECT', '2|3 rows', '1|200 + HTML', '0|👀'];
  return (
    <Film stops={stops} lines={[
      ['You type an address and press Enter.', 'তুমি একটা address লিখে Enter চাপলে।'],
      ['The browser packs it into a request.', 'browser সেটা একটা request-এ ভরল।'],
      ['The request reaches the server. Your Python function wakes up.', 'Request server-এ পৌঁছাল। তোমার Python function জেগে উঠল।'],
      ['It needs facts, so it asks the database. The browser can never do that itself.', 'তার তথ্য লাগবে, তাই database-কে জিজ্ঞেস করল। browser নিজে কখনো এটা পারে না।'],
      ['The rows come back, and your code turns them into a page.', 'Row ফেরত এলো, তোমার code তা দিয়ে page বানাল।'],
      ['The answer travels back: a number (200) and the HTML.', 'উত্তর ফিরছে: একটা number (200) আর HTML।'],
      ['The browser draws it. All this takes less than a blink.', 'browser সেটা এঁকে দেখাল। চোখের পলকের চেয়েও কম সময়ে।'],
    ]}>{(at) => {
      const [col, load] = stops[at].split('|');
      return (
        <div className="lane"><div className="track"><span style={{left: `${Number(col) * 25 + 12.5}%`}}>{load}</span></div>
          <div className="lane-row">{names.map((n, i) => <div key={n} className={`node ${i === Number(col) ? 'look' : ''}`}><strong>{n}</strong></div>)}</div></div>);
    }}</Film>
  );
}

function Status() {
  const t = useT();
  const all: [string, string, string, string][] = [
    ['200', 'ok', 'Fine. Here is your page.', 'সব ঠিক। এই নাও page।'],
    ['302', 'look', 'Go to another address.', 'অন্য একটা address-এ যাও।'],
    ['400', 'fail', 'You sent something wrong or incomplete.', 'তুমি ভুল বা অসম্পূর্ণ কিছু পাঠিয়েছ।'],
    ['403', 'fail', 'I know you, but you may not enter.', 'তোমাকে চিনি, কিন্তু ঢুকতে দেব না।'],
    ['404', 'fail', 'There is nothing at this address.', 'এই address-এ কিছু নেই।'],
    ['405', 'fail', 'Right address, wrong way of asking.', 'address ঠিক, চাওয়ার ধরন ভুল।'],
    ['500', 'fail', 'The server’s own code crashed.', 'Server-এর নিজের code ভেঙে গেছে।'],
  ];
  const [n, setN] = useState('200');
  const one = all.find((a) => a[0] === n)!;
  return (
    <>
      <Pick label={'Status code'} value={n} onChange={setN} options={all.map((a) => [a[0], a[0]])} />
      <div className={`node ${one[1]}`}><strong>{one[0]}</strong><span>{t(one[2], one[3])}</span></div>
      <p>{t('The first digit tells you whose turn it is: 2 all good, 3 go elsewhere, 4 the visitor’s mistake, 5 your mistake.', 'প্রথম অঙ্কটা দেখলেই বোঝা যায়: 2 সব ঠিক, 3 অন্য কোথাও যাও, 4 যে চেয়েছে তার ভুল, 5 তোমার ভুল।')}</p>
    </>
  );
}

function Url() {
  const t = useT();
  const parts: [string, string, string][] = [
    ['http://', 'How to talk. https is the same, but encrypted.', 'কোন ভাষায় কথা হবে। https একই জিনিস, শুধু তালা মারা।'],
    ['127.0.0.1', 'Which computer. This one means “this same machine”.', 'কোন computer। এটার মানে "এই computer-টাই"।'],
    [':5000', 'Which door of that computer. Flask waits at 5000.', 'ওই computer-এর কোন দরজা। Flask বসে থাকে 5000-এ।'],
    ['/hello/Rafi', 'The path. This is what your route looks at.', 'Path। তোমার route এটাই দেখে।'],
    ['?lang=bn', 'Extra wishes, after a question mark. Read them with request.args.', 'বাড়তি অনুরোধ, question mark-এর পরে। পড়তে হয় request.args দিয়ে।'],
  ];
  const [at, setAt] = useState(3);
  return (
    <>
      <div className="url" role="group" aria-label={'Parts of an address'}>{parts.map((p, i) => <button key={p[0]} aria-pressed={i === at} onClick={() => setAt(i)}>{p[0]}</button>)}</div>
      <p aria-live="polite">{t(parts[at][1], parts[at][2])}</p>
    </>
  );
}

function Decorator() {
  return (
    <Film stops={['0|', '1|', '2|', '3|', '4|']} lines={[
      ['Python reads your file from top to bottom. The list of routes is empty.', 'Python তোমার file উপর থেকে নিচে পড়ছে। Route-এর list ফাঁকা।'],
      ['It meets @app.route("/") and keeps the label in its hand.', '@app.route("/") পেল, label-টা হাতে রাখল।'],
      ['Next comes def home(). The label is stuck on it: one new line in the list. home has not run!', 'এরপর এলো def home()। label-টা তার গায়ে লাগল: list-এ নতুন একটা line। home কিন্তু চলেনি!'],
      ['Later a request for / arrives. Flask looks in the list.', 'পরে / এর জন্য request এলো। Flask list-এ খুঁজল।'],
      ['Only now does Flask call home(), and what it returns goes to the browser.', 'এইবার Flask home()-কে ডাকল, আর সে যা return করল তা browser-এ গেল।'],
    ]}>{(at) => (
      <div className="cols">
        <Code lang="python" code={'@app.route("/")\ndef home():\n    return "Hello"'} lines={(i) => ([[], [0], [1], [], [1, 2]][at].includes(i) ? 'now' : undefined)} />
        <div className={`node ${at >= 3 ? 'look' : ''}`}><strong>app.url_map</strong><div className={`route ${at >= 3 ? 'hit' : ''}`}>{at >= 2 ? <><code>/</code><code>home</code></> : <span>…</span>}</div></div>
      </div>)}</Film>
  );
}

function Folders() {
  const t = useT();
  const files: [string, string, string][] = [
    ['app.py', 'The routes. Flask looks for this name.', 'Route-গুলো। Flask এই নামটাই খোঁজে।'],
    ['templates/', 'Pages. Jinja fills them in. Never sent as they are.', 'page। Jinja এগুলো ভরে। সরাসরি কখনো পাঠানো হয় না।'],
    ['templates/base.html', 'The frame all pages share.', 'সব page-এর একটাই frame।'],
    ['static/', 'Sent to the browser unchanged. Anyone can open these, so nothing secret here.', 'যেমন আছে তেমনই browser-এ যায়। যে কেউ খুলতে পারে, তাই গোপন কিছু রাখবে না।'],
    ['.venv/', 'The private Python of this project. Don’t edit it, don’t upload it.', 'এই project-এর নিজের Python। হাত দেবে না, আপলোডও করবে না।'],
  ];
  const [at, setAt] = useState(0);
  return <><div className="tree-list">{files.map((f, i) => <button key={f[0]} aria-pressed={i === at} onClick={() => setAt(i)}>{f[0]}</button>)}</div><p aria-live="polite">{t(files[at][1], files[at][2])}</p></>;
}

function Extends() {
  const t = useT();
  const [page, setPage] = useState<'home' | 'about'>('home');
  const [inside, setInside] = useState(true);
  return (
    <>
      <Row><Pick label={'Page'} value={page} onChange={setPage} options={[['home', 'home.html'], ['about', 'about.html']]} />
        <label className="tickbox"><input type="checkbox" checked={inside} onChange={(e) => setInside(e.target.checked)} /> {'text is inside the block'}</label></Row>
      <div className="mini"><div className="mini-bar">Campus Coin <small>base.html</small></div>
        <div className={`hole ${inside ? 'full' : ''}`}>{inside ? (page === 'home' ? 'Hello Rafi' : 'Built by me') : 'empty hole'}</div></div>
      <p>{inside ? t('The frame comes from base.html, the middle from the page.', 'frame এসেছে base.html থেকে, মাঝখানটা page থেকে।') : t('Text outside the block has no place in the frame, so Jinja drops it.', 'Block-এর বাইরের লেখার frame-এ কোনো জায়গা নেই, তাই Jinja ফেলে দেয়।')}</p>
    </>
  );
}

function Init() {
  const [name, setName] = useState('Rafi');
  const n = name || '…';
  return (
    <>
      <Row><label>name <input value={name} maxLength={14} onChange={(e) => setName(e.target.value)} /></label></Row>
      <Film stops={['0|', '1|', '2|', '3|']} lines={[
        [`You write User("${n}").`, `তুমি লিখলে User("${n}")।`],
        ['Python makes an empty object first. That is self.', 'Python আগে একটা ফাঁকা object বানাল। এটাই self।'],
        [`It calls __init__(self, "${n}"). Now name holds "${n}".`, `তারপর ডাকল __init__(self, "${n}")। এখন name-এর ভেতরে "${n}"।`],
        ['self.name = name writes it onto the object. __init__ ends, the object stays.', 'self.name = name সেটা object-এর গায়ে লিখে দিল। __init__ শেষ, object থেকে গেল।'],
      ]}>{(at) => (
        <div className="cols">
          <Code lang="python" code={`class User:\n    def __init__(self, name):\n        self.name = name\n\nrafi = User("${n}")`} lines={(i) => (i === [4, 0, 1, 2][at] ? 'now' : undefined)} />
          <div className={`node ${at === 0 ? 'dim' : at === 3 ? 'ok' : 'look'}`}><strong>{at === 0 ? '' : 'User object'}</strong><code>{at === 3 ? `name = "${n}"` : at === 0 ? ' ' : '( )'}</code></div>
        </div>)}</Film>
    </>
  );
}

function RowDict() {
  const t = useT();
  const [mode, setMode] = useState<'tuple' | 'row'>('tuple');
  const cols = ['id', 'name', 'coins'], vals = ['7', "'Rafi'", '100'];
  const [at, setAt] = useState(1);
  return (
    <>
      <Pick label="row_factory" value={mode} onChange={setMode} options={[['tuple', 'Without row_factory'], ['row', 'sqlite3.Row']]} />
      <div className="cells">{vals.map((v, i) => <button key={v} aria-pressed={i === at} onClick={() => setAt(i)}><small>{mode === 'row' ? cols[i] : i}</small>{v}</button>)}</div>
      <Code lang="python" code={mode === 'row' ? `row["${cols[at]}"]` : `row[${at}]`} />
      <p>{mode === 'row' ? t('You can read it aloud. Adding a column later breaks nothing.', 'পড়লেই বোঝা যায়। পরে column যোগ করলেও কিছু ভাঙে না।') : t('Works, but you must remember which number is what.', 'চলে, কিন্তু কোন নম্বরে কী, সেটা মুখস্থ রাখতে হবে।')}</p>
    </>
  );
}

function SqlWhere() {
  const t = useT();
  const people = [['admin', 'admin', 'approved'], ['rafi', 'student', 'approved'], ['tania', 'student', 'pending'], ['karim', 'vendor', 'approved']];
  const [q, setQ] = useState<'all' | 'name' | 'student' | 'both'>('all');
  const where = {all: '', name: "\nWHERE name = 'rafi'", student: "\nWHERE role = 'student'", both: "\nWHERE role = 'student' AND status = 'approved'"}[q];
  const keep = (p: string[]) => q === 'all' || (q === 'name' ? p[0] === 'rafi' : p[1] === 'student' && (q === 'student' || p[2] === 'approved'));
  return (
    <>
      <Pick label="WHERE" value={q} onChange={setQ} options={[['all', 'everybody'], ['name', 'name'], ['student', 'role'], ['both', 'role AND status']]} />
      <Code lang="sql" code={`SELECT * FROM users${where}`} />
      {people.map((p) => <div key={p[0]} className={`order ${keep(p) ? 'kept' : 'gone'}`}>{p.join(' · ')}</div>)}
      <p>{t(`${people.filter(keep).length} row(s) pass the filter.`, `${people.filter(keep).length}টা row ছাঁকনি পার হলো।`)}</p>
    </>
  );
}

const ALL: Record<string, [string, string, React.FC]> = {
  trip: ['The trip of one click', 'একটা click-এর যাত্রা', Trip],
  status: ['What the numbers say', 'number-গুলো কী বলে', Status],
  url: ['Take an address apart', 'একটা address খুলে দেখো', Url],
  decorator: ['How a label becomes a route', 'label কীভাবে route হয়', Decorator],
  folders: ['What lives where', 'কোথায় কী থাকে', Folders],
  extends: ['The frame and the hole', 'frame আর ফাঁকা জায়গা', Extends],
  init: ['The birth of an object', 'একটা object-এর জন্ম', Init],
  rowdict: ['Number or name?', 'নম্বর, নাকি নাম?', RowDict],
  sqlwhere: ['WHERE is a filter', 'WHERE হলো ছাঁকনি', SqlWhere],
  routes: ['Who answers?', 'কে উত্তর দেয়?', Routes],
  mixer: ['Template + data = page', 'Template + data = page', Mixer],
  formdict: ['From HTML to Python', 'HTML থেকে Python', FormDict],
  classes: ['How Python finds a method', 'Python কীভাবে method খোঁজে', Classes],
  cookie: ['Does the server remember?', 'Server কি মনে রাখে?', Cookie],
  inject: ['Attack your own query', 'নিজের query-কে আক্রমণ করো', Inject],
  hash: ['Scramble a password', 'Password ভর্তা করো', Hash],
  swap: ['Whole page or one piece?', 'পুরো page, নাকি এক টুকরা?', Swap],
  wallet: ['Total, frozen, free', 'total, frozen, free', WalletBox],
  crash: ['Crash it on purpose', 'ইচ্ছা করে crash করাও', Crash],
  orderstates: ['The life of an order', 'একটা order-এর জীবন', () => <States machine={ORDER} start="pending" name="order" />],
  jobstates: ['The life of a job', 'একটা কাজের জীবন', () => <States machine={JOB} start="open" name="job" />],
  deadline: ['Drag the calendar', 'ক্যালেন্ডার টেনে দেখো', Deadline],
  buckets: ['Rows into buckets', 'Row যায় ঝুড়িতে', Buckets],
};

export function Widget({id}: {id: string}) {
  const t = useT();
  const w = ALL[id];
  if (!w) return null;
  const Body = w[2];
  return <section className="widget" aria-label={w[0]}><h3>{w[0]}</h3><Body /></section>;
}
