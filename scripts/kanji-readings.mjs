// 🔤 Cách đọc cho chữ Nhật lẫn trong câu tiếng Việt của Thư viện (hiện kana/Latinh trên chữ, chạm vào để xem nghĩa và nghe)
//   build-library.mjs gọi readingsFor(L) cho từng trang → { rw: {từ: [kana, latinh, nghĩa]}, rd: {cụm: [từ, từ…]} }
//   node scripts/kanji-readings.mjs   → liệt kê từ chỉ có máy đoán (chưa có trong kho từ đã kiểm) để người xem lại
// Thứ tự ưu tiên: data/readings/library-fix.json (sửa tay) → từ vựng các bài → kuromoji
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const wanakana = require("wanakana"), kuromoji = require("kuromoji");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SRC = path.join(ROOT, "data", "library"), FIXF = path.join(ROOT, "data", "readings", "library-fix.json");
export const RUN = /[㐀-鿿々〆ヶぁ-ゖァ-ヺー][㐀-鿿々〆ヶぁ-ゖァ-ヺー・]*/g;
const KANJI = /[㐀-鿿々〆ヶ]/;
const VN = /[À-ỹđĐ]/;
const hira = (s) => (s || "").replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const EX = { ティ: "ti", ディ: "di", ファ: "fa", フィ: "fi", フェ: "fe", フォ: "fo", ヴェ: "ve", ウェ: "we", ウィ: "wi", ウォ: "wo", シェ: "she", チェ: "che", ジェ: "je", デュ: "dyu", トゥ: "tu", ヴァ: "va", ヴィ: "vi" };
const EXR = new RegExp(Object.keys(EX).join("|"), "g");
const roma = (r) => wanakana.toRomaji(wanakana.toKatakana(r).replace(EXR, (m) => ` ${EX[m]} `)).replace(/\s+/g, "").replace(/([aeiou])-/g, "$1$1").replace(/ou/g, "oo");
// chữ đếm đứng ngay sau số
const CNT = { 人: "にん", 名: "めい", 年: "ねん", 月: "がつ", 日: "にち", 時: "じ", 分: "ふん", 秒: "びょう", 回: "かい", 度: "ど", 割: "わり", 条: "じょう", 項: "こう", 号: "ごう", 級: "きゅう", 歳: "さい", 本: "ほん", 台: "だい", 階: "かい", 件: "けん", 枚: "まい", 個: "こ", 倍: "ばい", 円: "えん", 万: "まん", 段: "だん", 点: "てん", 章: "しょう", 課: "か", 版: "はん", 位: "い", 種: "しゅ", 類: "るい", 床: "しょう", 杯: "はい", 食: "しょく", 次: "じ", 番: "ばん", 以上: "いじょう", 時間: "じかん", 年間: "ねんかん", 日間: "にちかん", 週間: "しゅうかん", 人日: "にんにち", 人月: "にんげつ" };

const FIX = fs.existsSync(FIXF) ? JSON.parse(fs.readFileSync(FIXF, "utf8")) : {};
// riêng đề thi: bảng sửa và âm On cho chữ đứng một mình (kho Kanji của web + exam-fix.json)
const EXAM = /build-exams/.test(process.argv[1] || "") || process.env.YOMI_EXAM === "1";
const ON = {};
if (EXAM) {
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "readings", "exam-fix.json"), "utf8"));
  Object.assign(FIX, e.fix);
  const kd = path.join(ROOT, "data", "kanji");
  for (const f of fs.readdirSync(kd)) if (f.startsWith("lv-")) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(kd, f), "utf8")))) if (v.on?.[0]) ON[k] = [hira(v.on[0].replace(/[.\-]/g, "")), v.vi || ""];
  for (const k in e.on) ON[k] ||= [e.on[k], ""];
}
const OKF = path.join(ROOT, "data", "readings", "library-ok.json"); // từ máy đoán đã được xem lại: {từ: cách đọc}
export const OK = fs.existsSync(OKF) ? JSON.parse(fs.readFileSync(OKF, "utf8")) : {};
const V = new Map(), M = new Map(), AMB = new Map(); // từ → cách đọc / nghĩa (lấy lần gặp đầu) · từ có nhiều cách đọc
const note = (w, r, vi) => { w = w.replace(/（.*?）/g, ""); r = (r || "").replace(/（.*?）/g, ""); if (!r && !KANJI.test(w)) r = w; if (!KANJI.test(r) && r && !/[a-zA-Z0-9]/.test(r)) { if (!V.has(w)) V.set(w, r); else if (hira(V.get(w)) !== hira(r)) (AMB.get(w) || AMB.set(w, new Set([hira(V.get(w))])).get(w)).add(hira(r)); } if (vi && !M.has(w)) M.set(w, vi); if (vi && r && !M.has(`${w}|${hira(r)}`)) M.set(`${w}|${hira(r)}`, vi); };
const mean = (w, r) => M.get(`${w}|${hira(r)}`) || (AMB.has(w) ? "" : M.get(w)) || "";
const files = fs.readdirSync(SRC).filter((b) => !b.startsWith("_") && fs.statSync(path.join(SRC, b)).isDirectory()).flatMap((b) => fs.readdirSync(path.join(SRC, b)).filter((f) => f.endsWith(".json")).map((f) => path.join(SRC, b, f)));
const all = files.map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
for (const x of all) for (const v of [...(x.vocab || []), ...(x.terms || [])]) if (v.w) note(v.w, v.r, v.vi);
for (const x of all) for (const s of x.full || []) for (const k of s.key || []) note(k.w, k.r);
const words = (o) => { if (Array.isArray(o)) o.forEach(words); else if (o && typeof o === "object") { if (typeof o.w === "string" && o.r) note(o.w, o.r, typeof o.vi === "string" ? o.vi : ""); Object.values(o).forEach(words); } };
all.forEach(words);
// từ trong phần tách từ của đề thi và từ vựng các khóa (đã kiểm): chỉ dùng khi Thư viện chưa có và mọi nơi đọc giống nhau
const X = new Map();
const ex = (o) => { if (Array.isArray(o)) o.forEach(ex); else if (o && typeof o === "object") { if (typeof o.w === "string" && typeof o.r === "string" && KANJI.test(o.w) && !KANJI.test(o.r)) { const e = X.get(o.w) || X.set(o.w, { r: new Map(), vi: typeof o.vi === "string" ? o.vi : "" }).get(o.w), h = hira(o.r); e.r.set(h, (e.r.get(h) || 0) + 1); } Object.values(o).forEach(ex); } };
const dir = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) dir(p); else if (e.name.endsWith(".json")) ex(JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""))); } };
dir(path.join(ROOT, "data", "exams"));
for (const [w, e] of X) if (!V.has(w) && e.r.size === 1 && (EXAM || ([...w].length > 1 && !["済み", "切り", "施工", "盛り土"].includes(w)))) note(w, [...e.r.keys()][0], e.vi);

const tk = await new Promise((ok, no) => kuromoji.builder({ dicPath: path.join(ROOT, "node_modules", "kuromoji", "dict") }).build((e, t) => (e ? no(e) : ok(t))));
export const guessed = new Map();

// cắt cụm theo bản sửa tay trước (dài nhất trước), phần còn lại mới để máy tách
const FIXK = Object.keys(FIX).filter((w) => [...w].length > 1).sort((a, b) => b.length - a.length);
function split(run, before) {
  if (!KANJI.test(run)) return [[run, run, { は: "wa", へ: "e", を: "o" }[run]]]; // toàn kana: để nguyên cụm
  if (ON[run] && !V.has(run)) return [[run, ON[run][0], , ON[run][1]]]; // chữ đứng một mình trong đề: âm On
  if (FIX[run]) return [[run, FIX[run]]];
  // khóa 2 chữ chỉ khớp khi không dính chữ Hán khác hai bên (tránh 睡眠時|間)
  const at = (k) => { for (let i = run.indexOf(k); i >= 0; i = run.indexOf(k, i + 1)) if ([...k].length > 2 || !((KANJI.test(k[0]) && KANJI.test(run[i - 1] || "")) || (KANJI.test(k.at(-1)) && KANJI.test(run[i + k.length] || "")))) return i; return -1; };
  const w = V.has(run) ? null : FIXK.find((k) => at(k) >= 0);
  if (w) {
    const i = at(w), a = run.slice(0, i), b = run.slice(i + w.length);
    return [...(a ? split(a, before) : []), [w, FIX[w]], ...(b ? split(b, "") : [])];
  }
  return split1(run, before);
}
function split1(run, before) {
  const toks = tk.tokenize(run), out = [];
  const digit = /[0-9０-９]\s?$/.test(before);
  for (let i = 0; i < toks.length;) {
    let hit = 0, w = "";
    for (let j = toks.length; j > i; j--) {
      w = toks.slice(i, j).map((t) => t.surface_form).join("");
      if (i === 0 && digit && CNT[w]) { hit = j; break; }
      if (FIX[w] || (V.has(w) && !AMB.has(w) && ([...w].length > 1 || w === run))) { hit = j; break; }
    }
    if (hit) { out.push([w, (i === 0 && digit && CNT[w]) || FIX[w] || V.get(w), , , toks[i]]); i = hit; continue; }
    const t = toks[i], s = t.surface_form, prev = i ? toks[i - 1].surface_form : "";
    let r = t.reading && t.reading !== "*" ? hira(t.reading) : s;
    if (/^行(?!く|き|け|こ)/.test(s) && prev === "を") r = r.replace(/^(い|ゆ)(?=っ|う|い|わ|$)/, "おこな");
    if (!KANJI.test(s)) r = s;
    if (t.pos === "助詞" && (s === "は" || s === "へ")) r = s; // chữ viết giữ nguyên, Latinh xử lý riêng
    if (AMB.has(s) && !AMB.get(s).has(hira(r))) r = V.get(s);
    if (KANJI.test(s)) { const g = guessed.get(s) || { r, n: 0, in: run }; g.n++; guessed.set(s, g); }
    out.push([s, r, t.pos === "助詞" ? { は: "wa", へ: "e", を: "o" }[s] : undefined, mean(t.basic_form, ""), t]); i++;
  }
  // gộp đuôi chia động từ vào từ (行っ+て → 行って) và gộp các mảnh kana liền nhau cho dễ đọc
  const res = [];
  for (const x of out) {
    const l = res.at(-1), t = x[4], kana = !KANJI.test(x[0]);
    const tail = kana && t && (t.pos === "助動詞" || (t.pos === "助詞" && t.pos_detail_1 === "接続助詞" && /^[てでば]$/.test(x[0])) || (t.pos === "動詞" && t.pos_detail_1 !== "自立"));
    if (l && kana && KANJI.test(l[0]) && l[5] !== 1 && tail) { l[0] += x[0]; l[1] += x[1]; continue; }
    if (l && kana && !KANJI.test(l[0]) && !/[ァ-ヺ]/.test(l[0]) && !/[ァ-ヺ]/.test(x[0])) { l[0] += x[0]; l[1] += x[1]; l[3] = undefined; l[6].push(x[2] ? { ro: x[2] } : x[1]); continue; }
    res.push([x[0], x[1], x[2], x[3], x[4], x[5], [x[2] ? { ro: x[2] } : x[1]]]);
  }
  // Latinh: ghép các mảnh liền nhau rồi mới đổi (để っ, ゃ, ー không bị cắt), trợ từ は へ を đứng riêng
  for (const l of res) if (!KANJI.test(l[0]) && l[6].length > 1) { let b = ""; const a = []; for (const p of l[6]) { if (p.ro) { if (b) a.push(roma(b)); b = ""; a.push(p.ro); } else b += p; } if (b) a.push(roma(b)); l[2] = a.join(" "); }
  return res;
}

// từ dài: chia nhỏ cách đọc theo từng phần để xuống dòng được trên điện thoại (chỉ khi ghép lại đúng cách đọc đã kiểm)
function parts(w, r) {
  if ([...w].length < 5) return null;
  const ps = tk.tokenize(w).map((t) => [t.surface_form, KANJI.test(t.surface_form) ? hira(t.reading === "*" ? t.surface_form : t.reading) : t.surface_form]);
  return ps.length > 1 && hira(ps.map((p) => p[1]).join("")) === hira(r) ? ps : null;
}

export function readingsFor(L) {
  const rw = {}, rd = {};
  const go = (o, key) => {
    if (typeof o === "string") {
      if (!VN.test(o) && key !== "full") return;
      for (const m of o.matchAll(RUN)) {
        const run = m[0], b = o.slice(Math.max(0, m.index - 2), m.index), d = /[0-9０-９]\s?$/.test(b) && KANJI.test(run[0]);
        const id = (d ? "#" : "") + run;
        if (rd[id]) continue;
        const seg = split(run, b);
        // đáp án nhiễu là từ không có thật (商晶, 解認…): không bịa cách đọc
        if (EXAM && /^[㐀-鿿]{2}$/.test(run) && seg.length === 2 && !seg.some(([w]) => FIX[w] || /[一二三四五六七八九十百千万]/.test(w)) && !d) { rd[id] = [run]; continue; }
        rd[id] = seg.map((s) => s[0]);
        for (const [w, r, ro, vi] of seg) { const k = d && w === seg[0][0] ? "#" + w : w; if (!rw[k] && !KANJI.test(r)) { rw[k] = [r === w ? 0 : r, ro || roma(r), (k[0] === "#" ? "" : mean(w, r) || vi || "").slice(0, 90)]; const ps = parts(w, r); if (ps) rw[k].push(ps); } }
      }
    } else if (Array.isArray(o)) o.forEach((x) => go(x, key));
    else if (o && typeof o === "object") for (const [k, x] of Object.entries(o)) if (!["words", "vocab", "key", "img", "yomi"].includes(k) && !(o.words && ["jp", "ro"].includes(k))) go(x, k === "full" || k === "blocks" ? "full" : key);
  };
  go(L);
  for (const k in rd) if (rd[k].length === 1) delete rd[k];
  return { rw, rd };
}

// chữ cố định của giao diện (tên sách, bài, chương trình) → data/readings/ui.json, dùng ở mọi trang
export function writeUi() {
  const src = ["lib/library.js", "lib/chuyenmon.js", "components/exam/ProGuide.js"].map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  const strs = [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"|`([^`]*)`/g)].map((m) => m[1] ?? m[2]).filter((s) => KANJI.test(s));
  const idx = path.join(ROOT, "public", "exams", "index.json");
  if (fs.existsSync(idx)) for (const x of JSON.parse(fs.readFileSync(idx, "utf8"))) if (x.kind === "nghe") strs.push(x.title, ...x.learn.map((p) => p.vi));
  const lessons = strs.concat(["第1課", "第一章", "特定技能１号", "図書館"]);
  const y = readingsFor({ full: lessons });
  for (const k in y.rw) y.rw[k][2] = y.rw[k][2].slice(0, 60);
  const out = JSON.stringify(y), f = path.join(ROOT, "data", "readings", "ui.json");
  if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== out) fs.writeFileSync(f, out);
}

if (process.argv[1]?.endsWith("kanji-readings.mjs")) {
  for (const x of all) readingsFor(x);
  const g = [...guessed].filter(([w, x]) => OK[w] !== x.r).sort((a, b) => b[1].n - a[1].n);
  console.log(`kho đã kiểm ${V.size} từ · máy đoán, chưa xem lại ${g.length} từ`);
  console.log(g.map(([w, x]) => `${w}=${x.r}`).join(" "));
}
export const guessedWord = (w) => !FIX[w] && !V.has(w) || AMB.has(w); // từ không nằm trong kho đã kiểm
