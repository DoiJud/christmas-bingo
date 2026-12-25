// Bingo de Crăciun: serves the page, keeps rooms in memory and decides who got bingo first. Node 18+, no packages.
import http from "node:http";
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("./index.html", import.meta.url));
const rooms = new Map(), TTL = 48 * 3600e3, CODE = /^[2-9A-HJ-NP-Z]{6}$/;
setInterval(() => { for (const [c, r] of rooms) if (Date.now() - r.at > TTL) rooms.delete(c); }, 600e3).unref();
const LINES = [0x000f, 0x00f0, 0x0f00, 0xf000, 0x1111, 0x2222, 0x4444, 0x8888, 0x8421, 0x1248];
const json = (res, code, o) => { res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(o)); };
const view = r => r ? { v: r.v, players: [...r.p.values()], winner: r.winner, next: r.next } : { v: 0, players: [], winner: null, next: null };
const MAX = 50; // players in one game
http.createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (["GET", "HEAD"].includes(req.method) && (path === "/" || path === "/index.html")) {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" }); return res.end(page);
  }
  const m = path.match(/^\/api\/rooms\/([2-9A-HJ-NP-Z]{6})(?:\/([a-z0-9]{4,16}))?$/);
  if (!m) return json(res, 404, {});
  const [, code, id] = m;
  if (req.method === "GET" && !id) {
    const r = rooms.get(code), seen = +new URLSearchParams(req.url.split("?")[1]).get("v");
    if (r) { r.at = Date.now(); if (seen === r.v) { res.writeHead(204, { "cache-control": "no-store" }); return res.end(); } } // nothing new
    return json(res, 200, view(r));
  }
  if (req.method !== "PUT" || !id) return json(res, 405, {});
  let body = "", big = false;
  req.on("data", d => { if (big) return; body += d; if (body.length > 1000) { big = true; body = ""; json(res, 413, {}); } });
  req.on("end", () => {
    if (big) return;
    let o; try { o = JSON.parse(body); } catch { return json(res, 400, {}); }
    if (!o || typeof o.name !== "string" || !o.name.trim()) return json(res, 400, {});
    const r = rooms.get(code) || { v: Date.now(), p: new Map(), winner: null, next: null };
    if (!rooms.has(code) && rooms.size >= 2000 || !r.p.has(id) && r.p.size >= MAX) return json(res, 429, {});
    r.at = Date.now(); rooms.set(code, r);
    const name = o.name.trim().slice(0, 18);
    // once somebody has won, cards are frozen
    const mask = r.winner ? r.p.get(id)?.mask ?? 0 : Number.isInteger(o.mask) ? o.mask & 0xffff : 0;
    r.p.set(id, { id, name, mask });
    if (!r.winner && LINES.some(l => (mask & l) === l)) r.winner = { id, name };
    if (r.winner && !r.next && CODE.test(o.next)) r.next = o.next;
    r.v++;
    json(res, 200, view(r));
  });
}).listen(process.env.PORT || 3000, () => console.log("Bingo on port " + (process.env.PORT || 3000)));
