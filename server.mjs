// Runners' Christmas bingo: serves the page and keeps live scores in memory. Node 18+, no packages.
import http from "node:http";
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("./index.html", import.meta.url));
const rooms = new Map(), TTL = 24 * 3600e3;
setInterval(() => { for (const [c, r] of rooms) if (Date.now() - r.at > TTL) rooms.delete(c); }, 600e3).unref();
const json = (res, code, o) => { res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(o)); };
const num = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : null;
http.createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (req.method === "GET" && (path === "/" || path === "/index.html")) {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" }); return res.end(page);
  }
  if (req.method === "GET" && path === "/api/time") return json(res, 200, { now: Date.now() });
  const m = path.match(/^\/api\/rooms\/([2-9A-HJ-NP-Z]{6})(?:\/([a-z0-9]{4,16}))?$/);
  if (!m) return json(res, 404, {});
  const [, code, id] = m, room = rooms.get(code);
  if (req.method === "GET" && !id) return json(res, 200, { players: room ? [...room.p.values()] : [] });
  if (req.method !== "PUT" || !id) return json(res, 405, {});
  let body = "", big = false;
  req.on("data", d => { if (big) return; body += d; if (body.length > 1000) { big = true; body = ""; json(res, 413, {}); } });
  req.on("end", () => {
    if (big) return;
    let o; try { o = JSON.parse(body); } catch { return json(res, 400, {}); }
    if (!o || typeof o.name !== "string" || !o.name.trim()) return json(res, 400, {});
    const r = rooms.get(code) || { p: new Map() };
    if (!rooms.has(code) && rooms.size >= 2000 || !r.p.has(id) && r.p.size >= 60) return json(res, 429, {});
    r.at = Date.now(); rooms.set(code, r);
    r.p.set(id, { id, name: o.name.slice(0, 18), mask: num(o.mask, 65535) ?? 0, miss: num(o.miss, 30) ?? 0, call: num(o.call, 30), t: num(o.t, 1e8), next: /^[2-9A-HJ-NP-Z]{6}$/.test(o.next) ? o.next : null });
    json(res, 200, {});
  });
}).listen(process.env.PORT || 3000, () => console.log("Bingo on port " + (process.env.PORT || 3000)));
