"use client";
// Cấu hình trang (do trang quản trị điều chỉnh) + kiểm tra "tài khoản này có phải quản trị không" — chỉ để ẩn/hiện giao diện;
// quyền thật luôn được máy chủ kiểm lại ở /api/admin.
import { useEffect, useState } from "react";
import { SITE_DEFAULTS, normalizeSite } from "@/lib/siteCfg";

let cache = null, at = 0, inflight = null;
export function loadSite(force) {
  if (!force && cache && Date.now() - at < 30000) return Promise.resolve(cache);
  inflight ||= fetch("/api/site", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => { cache = normalizeSite(j || SITE_DEFAULTS); at = Date.now(); return cache; })
    .catch(() => cache || SITE_DEFAULTS)
    .finally(() => { inflight = null; });
  return inflight;
}
export const dropSiteCache = () => { cache = null; at = 0; };

export function applyPublishedAppearance(appearance) {
  if (cache) cache = { ...cache, appearance };
  window.dispatchEvent(new CustomEvent("site-appearance", { detail: appearance }));
}

export function useSite() {
  const [s, set] = useState(cache || SITE_DEFAULTS);
  useEffect(() => {
    let on = true, latest;
    const published = ({ detail }) => { latest = detail; set((s) => ({ ...s, appearance: detail })); };
    window.addEventListener("site-appearance", published);
    loadSite().then((v) => { if (on) set(latest ? { ...v, appearance: latest } : v); });
    return () => { on = false; window.removeEventListener("site-appearance", published); };
  }, []);
  return s;
}

// Các thành phần đang kiểm tra cùng một phiên dùng chung yêu cầu đang chạy.
const pendingAdminChecks = new Map();
function checkAdmin(id, token) {
  const key = JSON.stringify([id, token]);
  if (pendingAdminChecks.has(key)) return pendingAdminChecks.get(key);
  const request = fetch("/api/admin", {
    method: "POST", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, token, action: "whoami" }),
  }).then(async r => r.ok && (await r.json()).admin === true)
    .catch(() => false)
    .finally(() => pendingAdminChecks.delete(key));
  pendingAdminChecks.set(key, request);
  return request;
}

export function useAdmin(S) {
  const { id, token, username } = S?.profile || {};
  const signedIn = Boolean(id && token && username);
  const [verified, setVerified] = useState(null);
  useEffect(() => {
    if (!signedIn) { setVerified(null); return; }
    let active = true;
    const verify = async () => {
      const admin = await checkAdmin(id, token);
      if (active) setVerified({ id, token, admin });
    };
    verify();
    window.addEventListener("focus", verify);
    return () => { active = false; window.removeEventListener("focus", verify); };
  }, [signedIn, id, token]);
  if (!S) return null;
  if (!signedIn) return false;
  return verified?.id === id && verified.token === token ? verified.admin : null;
}

export async function adminCall(profile, action, body = {}) {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: profile?.id, token: profile?.token, action, ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || (r.status === 404 ? "Không có quyền" : `Lỗi ${r.status}`));
  return j;
}
