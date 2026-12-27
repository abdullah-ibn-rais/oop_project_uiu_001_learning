/* Real Python (Pyodide) with the real Flask, off the main thread. */
/// <reference lib="webworker" />
type Py = {runPython(code: string): unknown; FS: {writeFile(p: string, d: Uint8Array | string): void; mkdirTree(p: string): void}; unpackArchive(b: ArrayBuffer, f: string, o: {extractDir: string}): void; globals: {get(n: string): (s: string) => string}};

const ctx = self as unknown as DedicatedWorkerGlobalScope;

async function get(url: string): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res;
}

const ready: Promise<(json: string) => string> = (async () => {
  const url = '/pyodide/pyodide.mjs';
  const [{loadPyodide}, pack, runner] = await Promise.all([
    import(/* @vite-ignore */ url) as Promise<{loadPyodide(o: {indexURL: string}): Promise<Py>}>,
    get('/py/flask-pack.zip').then((r) => r.arrayBuffer()),
    get('/py/runner.py').then((r) => r.text()),
  ]);
  const py = await loadPyodide({indexURL: '/pyodide/'});
  py.FS.mkdirTree('/lib/campus');
  py.unpackArchive(pack, 'zip', {extractDir: '/lib/campus'});
  py.FS.writeFile('/lib/campus/campus_runner.py', runner);
  py.runPython("import sys; sys.path.insert(0, '/lib/campus'); from campus_runner import handle");
  return py.globals.get('handle');
})();

ready.then(() => ctx.postMessage({ready: true}), (err) => ctx.postMessage({failed: String(err?.message ?? err)}));

ctx.onmessage = async (event: MessageEvent<{id: number; msg: unknown}>) => {
  const {id, msg} = event.data;
  try {
    const handle = await ready;
    ctx.postMessage({id, res: JSON.parse(handle(JSON.stringify(msg)))});
  } catch (err) {
    ctx.postMessage({id, failed: String((err as Error)?.message ?? err)});
  }
};
