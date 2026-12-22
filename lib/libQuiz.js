// Tạo câu hỏi luyện tập từ dữ liệu bài của Thư viện sách (public/library/<sách>/<bài>.json)
const KANJI = /[㐀-鿿々]/;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const parts = (vi) => String(vi).toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;/]/).map((x) => x.trim()).filter(Boolean);
const sameVi = (a, b) => { const B = new Set(parts(b)); return parts(a).some((x) => B.has(x)); };

// 3 đáp án nhiễu, không trùng nghĩa/trùng chữ với đáp án đúng hoặc với nhau; ưu tiên độ dài gần nhau
function distract(pool, right, val, clash) {
  const out = [];
  const near = shuffle(pool).sort((a, b) => Math.abs(val(a).length - val(right).length) - Math.abs(val(b).length - val(right).length));
  const cand = [...shuffle(near.slice(0, 14)), ...near.slice(14)];
  for (const c of cand) {
    if (c === right || val(c) === val(right) || clash(c, right) || out.some((o) => val(o) === val(c) || clash(o, c))) continue;
    out.push(c);
    if (out.length === 3) return out;
  }
  return null;
}
// val: chữ hiện trên nút · why: vì sao đáp án đó đúng / sai (hiện sau khi trả lời)
const choice = (q, right, wrong, val, why) => { const all = shuffle([right, ...wrong]); return { ...q, opts: all.map(val), a: all.indexOf(right), why: all.map((x) => why(x, x === right)) }; };
const name = (v) => `${v.w}${v.r && v.r !== v.w ? `（${v.r}）` : ""}${v.ro ? ` ${v.ro}` : ""}`;
// câu trong bài có dùng từ này, để xem từ trong ngữ cảnh
const useOf = (L, v) => L.sents.find((s) => s.words.some((w) => w.w === v.w || w.base === v.w));

const sentencesOf = (L) => [...(L.grammar || []).flatMap((g) => (g.ex || []).map((s) => ({ ...s, gp: { p: g.p, vi: g.vi, use: g.use } }))), ...(L.dialog?.lines || []), ...(L.phrases || []).flatMap((p) => p.items || [])]
  .filter((s) => s.words?.length && s.vi);
const GLUE = /^(trợ từ|trợ động từ|dấu câu|hậu tố)/;
const isPunct = (w) => /^[\s、。！？!?「」『』（）()・…〜～]+$/.test(w.w);
export function chunksOf(s) {
  const out = [];
  for (const w of s.words) {
    if (isPunct(w)) { if (out.length) out[out.length - 1] += w.w; else out.push(w.w); }
    else if (out.length && GLUE.test(w.pos || "")) out[out.length - 1] += w.w;
    else out.push(w.w);
  }
  return out;
}

const MAKE = {
  meaning(L) {
    const v = rnd(L.pool), w = distract(L.pool, v, (x) => x.vi, (a, b) => sameVi(a.vi, b.vi));
    return w && choice({ k: "meaning", key: "m" + v.w, lab: "Từ này nghĩa là gì?", jp: v.w, sub: KANJI.test(v.w) ? v.r : "", say: v.r || v.w, note: `${v.w}${v.r && v.r !== v.w ? `（${v.r}）` : ""}: ${v.vi}`, s: useOf(L, v) }, v, w, (x) => x.vi, (x, ok) => (ok ? `${name(v)} có nghĩa là “${v.vi}”.` : `Đây là nghĩa của ${name(x)}.`));
  },
  word(L) {
    const v = rnd(L.pool), w = distract(L.pool, v, (x) => x.w, (a, b) => sameVi(a.vi, b.vi));
    return w && choice({ k: "word", key: "m" + v.w, lab: "Chọn từ tiếng Nhật", vi: v.vi, jpOpts: true, note: `${v.w}${v.r && v.r !== v.w ? `（${v.r}）` : ""}: ${v.vi}`, s: useOf(L, v) }, v, w, (x) => x.w, (x, ok) => (ok ? `${name(v)} có nghĩa là “${v.vi}”.` : `${name(x)} nghĩa là “${x.vi}”, không phải nghĩa đề hỏi.`));
  },
  reading(L) {
    const P = L.pool.filter((v) => /^[㐀-鿿々]+$/.test(v.w) && v.r); if (P.length < 8) return null;
    const v = rnd(P), w = distract(P, v, (x) => x.r, (a, b) => a.w === b.w);
    return w && choice({ k: "reading", key: "r" + v.w, lab: "Đọc chữ Hán này thế nào?", jp: v.w, vi: v.vi, jpOpts: true, note: `${v.w} = ${v.r} (${v.ro})`, s: useOf(L, v) }, v, w, (x) => x.r, (x, ok) => (ok ? `${v.w} đọc là ${v.r} (${v.ro}), nghĩa là “${v.vi}”.` : `${x.r} (${x.ro}) là cách đọc của ${x.w}, nghĩa là “${x.vi}”.`));
  },
  listen(L) {
    const P = L.sents.filter((s) => s.jp.length <= 32); if (P.length < 6) return null;
    const s = rnd(P), w = distract(P, s, (x) => x.vi, (a, b) => a.jp === b.jp);
    return w && choice({ k: "listen", key: "s" + s.jp, lab: "Nghe rồi chọn nghĩa đúng", hidden: s.jp, say: s.jp, note: `${s.jp} — ${s.vi}`, s }, s, w, (x) => x.vi, (x, ok) => (ok ? "Khớp với câu vừa nghe." : `Muốn nói ý này phải là: ${x.jp}`));
  },
  cloze(L) {
    const s = rnd(L.sents);
    const ok = (w) => /^(danh từ|động từ|tính từ)/.test(w.pos || "") && w.w.length >= 2 && !/^[ぁ-ん]+$/.test(w.w);
    const C = s.words.filter((w) => ok(w) && s.jp.split(w.w).length === 2); if (!C.length) return null;
    const t = rnd(C), pool = L.tokens.filter((w) => ok(w) && w.pos === t.pos && !s.jp.includes(w.w));
    const w = distract(pool, t, (x) => x.w, (a, b) => sameVi(a.vi, b.vi));
    return w && choice({ k: "cloze", key: "s" + s.jp, lab: "Chọn từ điền vào chỗ trống", jp: s.jp.replace(t.w, "＿＿＿"), vi: s.vi, jpOpts: true, note: s.jp, after: s.jp, s }, t, w, (x) => x.w, (x, ok) => (ok ? `${name(t)} nghĩa là “${t.vi}”, khớp với bản dịch của câu.` : `${name(x)} nghĩa là “${x.vi}”. Điền vào thì câu đổi ý, không còn khớp với bản dịch.`));
  },
  order(L) {
    const P = L.sents.map((s) => ({ s, c: chunksOf(s) })).filter((x) => x.c.length >= 3 && x.c.length <= 6 && new Set(x.c).size === x.c.length);
    if (!P.length) return null;
    const { s, c } = rnd(P); let m = shuffle(c); for (let i = 0; i < 8 && m.join() === c.join(); i++) m = shuffle(c);
    return { k: "order", key: "s" + s.jp, lab: "Xếp các cụm từ thành câu", vi: s.vi, chunks: c, mix: m, note: s.jp, after: s.jp, s };
  },
};
const PLAN = ["meaning", "reading", "listen", "cloze", "word", "order"];

function prepare(L) {
  const tm = new Set((L.terms || []).map((t) => t.w));
  const good = (L.vocab || []).filter((v) => v.vi && v.vi.length <= 70);
  const core = good.filter((v) => tm.has(v.w));
  const sents = sentencesOf(L);
  // từ trọng tâm xuất hiện nhiều hơn; bài có hàng trăm từ vẫn hỏi đủ rộng
  return { core, pool: good, sents, tokens: [...new Map(sents.flatMap((s) => s.words).map((w) => [w.w, w])).values()] };
}
// lessons: dữ liệu một hoặc nhiều bài · n: số câu · listen: có hỏi nghe không
export function makeQuiz(lessons, n, { listen = true } = {}) {
  const P = lessons.filter(Boolean).map(prepare).filter((x) => x.pool.length >= 8 && x.sents.length);
  if (!P.length) return [];
  const plan = PLAN.filter((k) => listen || k !== "listen"), order = shuffle(P), seen = new Set(), out = [];
  for (let i = 0, tries = 0; out.length < n && tries < n * 30; tries++) {
    const L = order[out.length % order.length], q = MAKE[plan[i++ % plan.length]](L);
    if (!q || seen.has(q.key)) continue;
    seen.add(q.key); out.push(q);
  }
  return shuffle(out);
}
