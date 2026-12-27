import React, {useEffect, useMemo, useRef} from 'react';
import type {Files} from './course.ts';

let htmxSource: Promise<string> | null = null;
export const loadHtmx = () => (htmxSource ??= fetch('/py/htmx.min.js').then((r) => (r.ok ? r.text() : '')));

/* Runs inside the preview frame: every link, form and HTMX call goes to the real Flask app in the worker. */
const BRIDGE = `
(function () {
  var send = function (m) { m.campus = true; parent.postMessage(m, '*'); };
  try { window.origin = 'http://localhost'; } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (href.charAt(0) === '/') send({kind: 'go', method: 'GET', path: href});
  });
  document.addEventListener('submit', function (e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    var form = {};
    new FormData(e.target, e.submitter).forEach(function (v, k) { form[k] = String(v); });
    send({kind: 'go', method: (e.target.getAttribute('method') || 'GET').toUpperCase(), path: e.target.getAttribute('action'), form: form});
  });
  var n = 0, open = {};
  window.addEventListener('message', function (e) {
    var x = open[e.data && e.data.xhr];
    if (!x) return;
    delete open[e.data.xhr];
    x.status = e.data.status; x.response = x.responseText = e.data.body; x.readyState = 4; x.responseURL = '';
    x._ct = e.data.type;
    ['load', 'loadend'].forEach(function (t) { var ev = new Event(t); x.dispatchEvent(ev); if (x['on' + t]) x['on' + t](ev); });
  });
  class LabXHR extends EventTarget {
    constructor() { super(); this.upload = new EventTarget(); this.readyState = 0; this.status = 0; this.response = ''; this._h = {}; }
    open(method, path) { this._m = method.toUpperCase(); this._p = path; }
    overrideMimeType() {}
    abort() {}
    setRequestHeader(k, v) { this._h[k] = String(v); }
    getAllResponseHeaders() { return 'content-type: ' + this._ct + '\\r\\n'; }
    getResponseHeader(k) { return k.toLowerCase() === 'content-type' ? this._ct : null; }
    send(body) {
      var form = {};
      if (body) new URLSearchParams(String(body)).forEach(function (v, k) { form[k] = v; });
      open[++n] = this;
      send({kind: 'xhr', id: n, method: this._m, path: this._p, form: form, headers: this._h});
    }
  }
  window.XMLHttpRequest = LabXHR;
})();`;

export interface FrameRequest {kind: 'go' | 'xhr'; id?: number; method: string; path: string | null; form?: Record<string, string>; headers?: Record<string, string>}

export function buildPage(body: string, files: Files, htmx: string): string {
  let page = body
    .replace(/<link[^>]*href="\/static\/([^"]+)"[^>]*>/g, (_, name) => `<style>${files[`static/${name}`] ?? ''}</style>`)
    .replace(/<script[^>]*src="[^"]*htmx[^"]*"[^>]*><\/script>/g, () => `<meta name="htmx-config" content='{"historyEnabled":false}'><script>${htmx}</script>`);
  page = page.replace(/<script[^>]*src="\/static\/([^"]+)"[^>]*><\/script>/g, (_, name) => `<script>${files[`static/${name}`] ?? ''}</script>`);
  const plain = !/<(html|body|head)\b/i.test(body);
  const head = `<script>${BRIDGE}</script>${plain ? '<style>body{font:18px/1.6 system-ui,sans-serif;margin:24px;color:#26304a;background:#fff}</style>' : ''}`;
  page = /<head[^>]*>/i.test(page) ? page.replace(/<head[^>]*>/i, (m) => m + head) : head + page;
  return page;
}

export function Frame({html, title, onRequest}: {html: string; title: string; onRequest(r: FrameRequest, reply: (status: number, body: string, type: string) => void): void}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const handler = useRef(onRequest);
  handler.current = onRequest;
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      const win = ref.current?.contentWindow;
      if (!win || e.source !== win || !e.data?.campus) return;
      const r = e.data as FrameRequest;
      handler.current(r, (status, body, type) => win.postMessage({xhr: r.id, status, body, type}, '*'));
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);
  // Sandboxed without same-origin: pages built by the learner cannot reach this tutorial.
  return useMemo(() => <iframe ref={ref} className="frame" title={title} sandbox="allow-scripts allow-forms" srcDoc={html} />, [html, title]);
}
