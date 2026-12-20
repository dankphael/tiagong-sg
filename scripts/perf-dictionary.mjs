// "Ready" is when the full dictionary is in the list (the count goes up
// after dictionary.json arrives),
// with the service worker and HTTP cache bypassed, i.e. a first visit.
//
// Measures the dictionary page the way a mid-range phone sees it: headless
// Chrome at 375×812, CPU slowed 4×, network at "Fast 4G". No packages
// needed: it talks to Chrome's DevTools protocol over Node's WebSocket.
//
// Run against a production server (npx next build && npx next start):
//   node scripts/perf-dictionary.mjs http://localhost:3000 [runs]
// macOS Chrome path by default; set CHROME=/path/to/chrome elsewhere.

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const BASE = process.argv[2] || "http://localhost:3000";
const RUNS = Number(process.argv[3] || 5);
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function cdpConnect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error("Chrome didn't start");
}

function client(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) {
      for (const l of listeners) l(msg);
    }
  };
  const ready = new Promise(r => { ws.onopen = r; });
  return {
    ready,
    send: (method, params = {}) => new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, { resolve, reject });
      ws.send(JSON.stringify({ id: n, method, params }));
    }),
    on: fn => listeners.push(fn),
    close: () => ws.close(),
  };
}

// Installed before any page script runs: collects long tasks and slow
// input events, and notes when the first result card appears.
const PROBE = `
  window.__perf = { longtasks: [], events: [], ready: null };
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.longtasks.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.events.push([e.name, e.duration]); }).observe({ type: "event", durationThreshold: 16, buffered: true });
  // "Ready" = the first moment after dictionary.json has arrived that the
  // result count goes up (lesson phrases are listed before it arrives).
  let before = null;
  const count = () => {
    let n = 0;
    for (const s of document.querySelectorAll("strong")) n = Math.max(n, Number(s.textContent) || 0);
    return n;
  };
  const poll = setInterval(() => {
    const done = performance.getEntriesByType("resource").find(e => e.name.includes("dictionary.json") && e.responseEnd > 0);
    if (!done) { before = count(); return; }
    if (count() > (before ?? 0)) { window.__perf.ready = performance.now(); window.__perf.dictResponseEnd = done.responseEnd; clearInterval(poll); }
  }, 10);
`;

async function evaluate(c, expr) {
  const r = await c.send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  return r.result.value;
}

async function oneRun(c) {
  let dictBytes = 0;
  const reqIds = new Set();
  c.on(msg => {
    if (msg.method === "Network.responseReceived" && msg.params.response.url.includes("dictionary.json")) reqIds.add(msg.params.requestId);
    if (msg.method === "Network.loadingFinished" && reqIds.has(msg.params.requestId)) dictBytes = msg.params.encodedDataLength;
  });
  await c.send("Network.clearBrowserCache");
  await c.send("Storage.clearDataForOrigin", { origin: new URL(BASE).origin, storageTypes: "all" });
  await c.send("Page.navigate", { url: `${BASE}/dictionary` });
  for (let i = 0; i < 300; i++) {
    await sleep(100);
    if (await evaluate(c, "!!(window.__perf && window.__perf.ready)")) break;
  }
  await sleep(1500); // let follow-up renders settle
  const load = await evaluate(c, `(() => {
    const p = window.__perf;
    const tbt = p.longtasks.filter(([s]) => s < p.ready + 1500).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
    const longest = Math.max(0, ...p.longtasks.map(([, d]) => d));
    const r = performance.getEntriesByType("resource"); const d = r.find(e => e.name.includes("dictionary.json")); window.__res = r.map(e => [e.name.replace(location.origin, "").slice(0, 60), Math.round(e.startTime), Math.round(e.responseEnd), e.encodedBodySize]); return { fileRequested: Math.round(d.startTime), ready: Math.round(p.ready), fileArrived: Math.round(p.dictResponseEnd), tbt: Math.round(tbt), longest: Math.round(longest) };
  })()`);

  // Type "rice" one key at a time, then clear it.
  await evaluate(c, `(() => { window.__perf.events = []; document.querySelector('input[placeholder^="Search"]').focus(); return true; })()`);
  for (const ch of "rice") {
    await c.send("Input.dispatchKeyEvent", { type: "keyDown", text: ch, key: ch, unmodifiedText: ch });
    await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: ch });
    await sleep(120);
  }
  await sleep(1500);
  const typing = await evaluate(c, `(() => {
    const keys = window.__perf.events.filter(([n]) => n === "keydown" || n === "keypress" || n === "input");
    const worst = Math.max(0, ...keys.map(([, d]) => d));
    return { worstKeystroke: Math.round(worst) };
  })()`);
  if (process.env.RESOURCES) console.log(JSON.stringify(await evaluate(c, "window.__res"), null, 0));
  return { dictKB: Math.round(dictBytes / 1024), ...load, ...typing };
}

const dir = mkdtempSync(path.join(tmpdir(), "perf-chrome-"));
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`,
  "--no-first-run", "--no-default-browser-check", "--window-size=375,812", "about:blank",
], { stdio: "ignore" });

try {
  const c = client(await cdpConnect());
  await c.ready;
  await c.send("Page.enable");
  await c.send("Network.enable");
  await c.send("Network.setCacheDisabled", { cacheDisabled: true });
  await c.send("Network.setBypassServiceWorker", { bypass: true });
  await c.send("Runtime.enable");
  await c.send("Page.addScriptToEvaluateOnNewDocument", { source: PROBE });
  await c.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  // Chrome DevTools "Fast 4G": 9 Mbps down, 1.5 Mbps up, 60 ms latency.
  await c.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });

  const runs = [];
  for (let i = 0; i < RUNS; i++) runs.push(await oneRun(c));
  const median = k => runs.map(r => r[k]).sort((a, b) => a - b)[Math.floor(runs.length / 2)];
  console.log(JSON.stringify(runs));
  console.log(`median of ${RUNS}: dictionary ${median("dictKB")} KB over the wire · file arrived ${median("fileArrived")} ms · full dictionary on screen ${median("ready")} ms · blocking time ${median("tbt")} ms (longest task ${median("longest")} ms) · worst keystroke ${median("worstKeystroke")} ms`);
  c.close();
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(dir, { recursive: true, force: true });
}
