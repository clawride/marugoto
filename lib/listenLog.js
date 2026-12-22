"use client";
// Lịch sử nghe audio sách trên máy này: "<thư viện>|<thư mục>/<tên file>" → { n: số lần, at: lần cuối, done: đã nghe hết, pos/len: giây }
const KEY = "listen_log", EMPTY = Object.freeze({});
const subs = new Set();
let log = null;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const logSnapshot = () => (log ||= typeof window === "undefined" ? EMPTY : read());
export const serverLogSnapshot = () => EMPTY;
export function subscribeLog(f) {
  const other = (e) => { if (e.key === KEY) { log = read(); f(); } }; // tab khác vừa nghe
  subs.add(f);
  window.addEventListener("storage", other);
  return () => { subs.delete(f); window.removeEventListener("storage", other); };
}
function patch(key, fn) {
  if (!key) return;
  const all = read(); // đọc lại để không ghi đè lịch sử từ tab khác
  all[key] = fn(all[key] || { n: 0 });
  log = all;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
  subs.forEach((f) => f());
}
export const logStart = (key) => patch(key, (r) => ({ ...r, n: r.n + 1, at: Date.now() }));
// dừng giữa chừng: nghe được ≥ 90% cũng tính là đã nghe
export const logPause = (key, pos, len) => { if (pos > 0 && len > 0) patch(key, (r) => ({ ...r, pos: Math.floor(pos), len: Math.floor(len), done: r.done || pos / len >= 0.9 })); };
export const logDone = (key) => patch(key, (r) => ({ ...r, done: true, pos: 0, at: Date.now() }));
export const logMark = (key, done) => patch(key, (r) => ({ ...r, done, pos: 0 }));
export const heardState = (r) => (r?.done ? "done" : r?.n ? "part" : "new");
