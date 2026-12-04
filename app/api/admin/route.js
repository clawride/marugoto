// API trang quản trị — POST { id, token, action, ... }. Mọi thao tác kiểm lại quyền quản trị trên máy chủ;
// người không phải quản trị (hoặc chưa cấu hình quản trị) nhận 404 như thể đường dẫn không tồn tại.
import { store, sha256 } from "@/lib/store";
import { requireAdmin, isAdminUser, adminConfigured, getSite, dropSiteCache } from "@/lib/admin";
import { normalizeSite } from "@/lib/siteCfg";
import { validateRecord, managedPath } from "@/lib/content";
import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/publishedContent";
import { correctablePath, changeCorrection, publicCorrections } from "@/lib/pageCorrections";
import { normalizeAppearance } from "@/lib/appearance";
import { hashPassword } from "@/lib/password";
import { ALL_BOARDS, boardLabel } from "@/lib/boards";
import { dayStartVN } from "@/lib/chat";
import { isGenshinCardId, normalizeShiki } from "@/lib/shikihime";
import { dropShikiConfigCache } from "@/lib/shikiConfig";

export const dynamic = "force-dynamic";
const NOPE = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
const bad = (msg, status = 400) => Response.json({ error: msg }, { status, headers: { "Cache-Control": "no-store" } });
const ok = (o = {}) => Response.json({ ok: true, ...o }, { headers: { "Cache-Control": "no-store" } });
const NAME_RE = /^[\p{L}\p{N} _.\-]{2,20}$/u;
const randPw = () => { const a = "abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRTUVWXYZ2345679"; return Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => a[x % a.length]).join(""); };

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (!store || !adminConfigured()) return NOPE();
  const me = await requireAdmin(b);
  if (!me) return NOPE();
  const log = (action, target, detail) => store.adminLog(me.username || me.id, action, target, detail).catch(() => {});
  const who = async (id) => (typeof id === "string" && id ? store.getProfile(id) : null);

  switch (b.action) {
    case "whoami":
      return ok({ admin: true, name: me.name, username: me.username });

    case "overview": {
      const [stats, site] = await Promise.all([store.adminStats(dayStartVN().toISOString()), getSite(true)]);
      return ok({ stats, site, storage: process.env.LB_MEMORY === "1" ? "memory" : "supabase", env: process.env.NODE_ENV });
    }

    // ——— người dùng ———
    case "users": {
      const r = await store.adminUsers({ q: String(b.q || "").slice(0, 60), limit: 40, offset: Math.max(0, Number(b.offset) || 0) });
      return ok({ ...r, rows: r.rows.map((u) => ({ ...u, admin: isAdminUser(u) })) });
    }
    case "user": {
      const d = await store.adminUserDetail(String(b.uid || ""));
      return d ? ok({ user: { ...d, admin: isAdminUser(d) } }) : bad("Không có người dùng này", 404);
    }
    case "userOp": {
      const uid = String(b.uid || ""), t = await who(uid);
      if (!t) return bad("Không có người dùng này", 404);
      const protectedAcc = isAdminUser(t);
      switch (b.op) {
        case "ban":
          if (protectedAcc) return bad("Không khóa được tài khoản quản trị");
          await store.adminUpdate(uid, { banned: true, reason: String(b.reason || "").slice(0, 200) });
          await store.adminUpdate(uid, { revoke: await sha256(crypto.randomUUID()) });
          await log("ban", uid, { name: t.name, reason: b.reason || null });
          return ok();
        case "unban": await store.adminUpdate(uid, { banned: false }); await log("unban", uid, { name: t.name }); return ok();
        case "unlock": await store.adminUpdate(uid, { unlock: true }); await log("unlock", uid, { name: t.name }); return ok();
        case "revoke": await store.adminUpdate(uid, { revoke: await sha256(crypto.randomUUID()) }); await log("revoke-sessions", uid, { name: t.name }); return ok();
        case "rename": {
          const name = String(b.name || "").normalize("NFC").replace(/\s+/g, " ").trim();
          if (!NAME_RE.test(name)) return bad("Tên cần 2–20 ký tự (chữ, số, khoảng trắng, _ . -)");
          const from = t.name;
          const r = await store.adminUpdate(uid, { name });
          if (r === "name") return bad("Tên này đã có người dùng", 409);
          await log("rename", uid, { from, to: name }); return ok();
        }
        case "resetPassword": {
          if (!t.username) return bad("Hồ sơ này chưa có tài khoản (tên đăng nhập)");
          if (protectedAcc && t.id !== me.id) return bad("Không đặt lại mật khẩu của quản trị khác");
          const pw = randPw();
          await store.adminUpdate(uid, { passwordHash: await hashPassword(pw) });
          await store.adminUpdate(uid, { revoke: await sha256(crypto.randomUUID()) }); // đăng xuất mọi thiết bị
          await log("reset-password", uid, { name: t.name });
          return ok({ password: pw });
        }
        case "clearScores": await store.adminClearUserScores(uid); await log("clear-scores", uid, { name: t.name }); return ok();
        case "delete":
          if (protectedAcc) return bad("Không xóa được tài khoản quản trị");
          if (b.confirm !== t.name) return bad("Gõ đúng tên hiển thị của người dùng để xác nhận xóa");
          await store.adminDeleteUser(uid); await log("delete-user", uid, { name: t.name, username: t.username }); return ok();
        default: return bad("Thao tác không hợp lệ");
      }
    }

    // ——— bảng xếp hạng ———
    case "board": {
      const board = String(b.board || "overall");
      if (!ALL_BOARDS.has(board)) return bad("Bảng không tồn tại");
      const lb = await store.leaderboard(board, null, 100);
      return ok({ board, label: boardLabel(board), rows: lb.rows.map((r) => ({ id: r.id, rank: r.rank, name: r.name, score: Number(r.score) })), count: Number(lb.count) });
    }
    case "boardOp": {
      const board = String(b.board || "");
      if (!ALL_BOARDS.has(board)) return bad("Bảng không tồn tại");
      if (b.op === "delete") { await store.adminDeleteScore(board, String(b.uid || "")); await log("delete-score", String(b.uid), { board }); return ok(); }
      if (b.op === "clear") { if (b.confirm !== board) return bad("Gõ đúng mã bảng để xác nhận xóa cả bảng"); await store.adminClearBoard(board); await log("clear-board", board); return ok(); }
      return bad("Thao tác không hợp lệ");
    }

    // ——— phòng chat ———
    case "chat": return ok({ messages: await store.adminChatList(dayStartVN().toISOString(), 200) });
    case "chatOp": {
      if (b.op === "delete") { await store.adminChatDelete(Number(b.mid)); await log("chat-delete", String(b.mid)); return ok(); }
      if (b.op === "clear") { if (b.confirm !== "XOA") return bad("Gõ XOA để xác nhận"); await store.adminChatClear(dayStartVN().toISOString()); await log("chat-clear"); return ok(); }
      return bad("Thao tác không hợp lệ");
    }

    // ——— cấu hình trang ———
    case "setSite": {
      const next = normalizeSite(b.site);
      delete next.appearance; // Published independently by the appearance editor.
      const prev = await getSite(true);
      for (const k of Object.keys(next)) if (JSON.stringify(next[k]) !== JSON.stringify(prev[k])) await store.setSetting(k, next[k]);
      dropSiteCache();
      await log("set-site", null, { changed: Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(prev[k])) });
      return ok({ site: await getSite(true) });
    }

    // ——— Khu thử nghiệm: ải đấu thẻ và chỉ số vũ khí ———
    case "getContent": {
      const saved = await store.getKV("content");
      return ok({ pages: saved?.pages || {}, rev: saved?.rev ?? null });
    }
    case "setContent": {
      if (!managedPath(b.path)) return bad("Trang không hợp lệ.");
      try {
        if (b.record !== null) {
          validateRecord(b.path, b.record);
          if (b.record.fields || b.record.listening) {
            const { checkSourceReferences } = await import("@/lib/contentSource");
            checkSourceReferences(b.path, b.record);
          }
        }
      }
      catch (error) { return bad(error.message); }
      const previous = await store.getKV("content");
      const conflict = () => bad("Một quản trị viên đã xuất bản trước. Tải lại bản đang dùng để tiếp tục.", 409);
      if ((previous?.rev ?? null) !== b.rev) return conflict();
      const pages = { ...previous?.pages };
      if (b.record && Object.keys(b.record).length) pages[b.path] = b.record;
      else delete pages[b.path];
      if (JSON.stringify(pages).length > 2000000) return bad("Tổng phần chỉnh sửa vượt 2 triệu ký tự.");
      const rev = crypto.randomUUID();
      if (!await store.replaceKV("content", { pages, rev }, previous)) return conflict();
      revalidateTag(CONTENT_TAG, { expire: 0 });
      await log("set-content", b.path, { rev });
      return ok({ pages, rev });
    }
    case "getPageText": {
      if (!correctablePath(b.path)) return bad("Trang không hợp lệ.");
      return ok({entries:publicCorrections(await store.getKV("page-text:"+b.path))});
    }
    case "editPageText": {
      if (!correctablePath(b.path)) return bad("Trang không hợp lệ.");
      const key = "page-text:" + b.path;
      for (let attempt = 0; attempt < 3; attempt++) {
        const previous = await store.getKV(key);
        const result = changeCorrection(previous,b);
        if (result.error) return bad(result.error,result.status);
        if (result.unchanged) return ok({entries:publicCorrections(previous)});
        if (await store.replaceKV(key,result.row,previous)) {
          await log("edit-page-text",b.path,{operation:b.operation,rev:result.row.rev});
          return ok({entries:publicCorrections(result.row)});
        }
      }
      return bad("Có thay đổi đồng thời. Hãy mở lại đoạn chữ và thử lại.",409);
    }
    case "getAppearance": {
      const saved = await store.getKV("appearance");
      return ok({ appearance: normalizeAppearance(saved), rev: saved?.rev ?? null });
    }
    case "setAppearance": {
      if (!b.appearance?.plain || !b.appearance?.game) return bad("Thiếu cấu hình giao diện");
      const appearance = normalizeAppearance(b.appearance);
      const rev = crypto.randomUUID();
      const saved = await store.replaceKV("appearance", { ...appearance, rev }, b.rev ? { rev: b.rev } : null);
      if (!saved) return bad("Giao diện đã được cập nhật. Hãy tải lại bản đang dùng trước khi chỉnh tiếp.", 409);
      dropSiteCache();
      await log("set-appearance", null, { rev });
      return ok({ appearance, rev });
    }
    case "getShiki": return ok({ shiki: normalizeShiki((await store.getSettings()).shiki) });
    case "setShiki": {
      const v = normalizeShiki(b.shiki);
      await store.setSetting("shiki", v);
      dropShikiConfigCache();
      await log("set-shiki", null, { cards: Object.keys(v.cards).length, weapons: Object.keys(v.weapons).length });
      return ok({ shiki: v });
    }

    // ——— Đấu thẻ: danh sách tài khoản kèm lượt rút thẻ còn lại ———
    case "shikiPlayers": {
      const r = await store.adminUsers({ q: String(b.q || "").slice(0, 60), limit: 40, offset: Math.max(0, Number(b.offset) || 0) });
      const data = await Promise.all(r.rows.map((u) => store.getKV("shiki:" + u.id).catch(() => null)));
      return ok({ count: r.count, rows: r.rows.map((u, i) => ({ id: u.id, name: u.name, username: u.username, avatar: u.avatar, createdAt: u.createdAt, draws: data[i]?.draws || 0, kinds: Object.keys(data[i]?.box || {}).filter(isGenshinCardId).length, starter: !!data[i]?.starter })) });
    }

    // ——— Đấu thẻ: lượt rút thẻ của người chơi (nhập tên đăng nhập hoặc id hồ sơ) ———
    case "shikiPlayer":
    case "shikiGrant": {
      const who = String(b.who || "").trim();
      if (!who) return bad("Nhập tên đăng nhập hoặc id người chơi");
      const acc = await store.findAccount(who.toLowerCase());
      const uid = acc?.id || (/^[A-Za-z0-9_-]{8,40}$/.test(who) ? who : null);
      if (!uid) return bad("Không tìm thấy người chơi");
      const key = "shiki:" + uid;
      for (let attempt = 0; attempt < 3; attempt++) {
        const prev = await store.getKV(key);
        const d = { box: {}, draws: 0, rec: { w: 0, l: 0, d: 0 }, ...(prev ? structuredClone(prev) : {}) };
        const info = () => ok({ player: { id: uid, name: acc?.name || acc?.username || null, draws: d.draws || 0, kinds: Object.keys(d.box || {}).filter(isGenshinCardId).length, starter: !!d.starter, rec: d.rec } });
        if (b.action === "shikiPlayer") return info();
        const n = Math.round(Number(b.n));
        if (!Number.isFinite(n) || n === 0 || Math.abs(n) > 1000) return bad("Số lượt phải từ -1000 đến 1000 (khác 0)");
        d.draws = Math.max(0, (d.draws || 0) + n);
        d.rev = crypto.randomUUID();
        if (await store.replaceKV(key, d, prev)) { await log("shiki-grant", uid, { n, draws: d.draws }); return info(); }
      }
      return bad("Người chơi đang thao tác, hãy thử lại", 409);
    }

    case "logs": return ok({ logs: await store.adminLogs(100) });
    default: return bad("Thao tác không hợp lệ");
  }
}

// Mọi phương thức khác (GET…) → như không có trang này
export const GET = NOPE, PUT = NOPE, DELETE = NOPE, PATCH = NOPE;
