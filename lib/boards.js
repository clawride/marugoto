// Danh sách bảng xếp hạng — dùng chung cho client và server
import VOCAB from "@/data/vocab.json";
import { rankActivity, activityTotal } from "@/lib/rankActivity";

// cấp thi thử: id bảng → nhãn; id đề → cấp (n3-de-02 → N3, kyu2-de-01 → K2; bỏ đề mẫu rút gọn)
const JL_LEVELS = [["N5", "JLPT N5"], ["N4", "JLPT N4"], ["N3", "JLPT N3"], ["N2", "JLPT N2"], ["N1", "JLPT N1"], ["K4", "Đề cũ 4級 (quy đổi N5)"], ["K3", "Đề cũ 3級 (quy đổi N4)"], ["K2", "Đề cũ 2級 (quy đổi N2)"], ["K1", "Đề cũ 1級 (quy đổi N1)"]];
export const examLevelOf = (id) => {
  if (/mau/.test(id)) return "";
  const m = String(id).match(/^n([1-5])-/) || String(id).match(/^kyu([1-4])-/);
  return m ? (id.startsWith("kyu") ? "K" : "N") + m[1] : "";
};

const SEC_VI = { all: "Toàn bộ Topic", prep: "Chuẩn bị", p1: "Part 1", p2: "Part 2", p3: "Part 3", p4: "Part 4", p5: "Part 5", out: "Ra ngoài lớp" };

export const BOARD_GROUPS = [
  { key: "overall", label: "🏆 Tổng", boards: [{ id: "overall", label: "Điểm Mạo Hiểm" }] },
  {
    key: "vq", label: "📖 Từ vựng B1-1",
    boards: VOCAB.flatMap((T) => ["all", ...T.sections.map((s) => s.key)].map((k) => ({ id: `vq:${T.n}:${k}`, label: `Topic ${T.n} · ${SEC_VI[k] || k}` }))),
  },
  { key: "vqn", label: "📖 Từ vựng A1–B1-2", boards: [["a1", "A1"], ["a21", "A2-1"], ["a22", "A2-2"], ["ab1", "A2/B1"], ["b12", "B1-2"]].flatMap(([b, nm]) => Array.from({ length: 9 }, (_, i) => ({ id: `vq:${b}-${i + 1}:all`, label: `${nm} · Topic ${i + 1}` }))) },
  { key: "bs", label: "⚔️ Boss A2-1", boards: Array.from({ length: 18 }, (_, i) => ({ id: `bs:${i + 1}`, label: `Boss bài ${i + 1}` })) },
  { key: "ex", label: "🎓 Chứng chỉ B1-1", boards: [1, 2, 3].map((n) => ({ id: `ex:${n}`, label: `Kỳ thi Cấp ${"I".repeat(n)} (Topic ${n * 3 - 2}–${n * 3})` })) },
  { key: "b22", label: "🌱 Boss A2-2", boards: Array.from({ length: 9 }, (_, i) => ({ id: `b22:${i + 1}`, label: `Boss Topic ${i + 1}` })) },
  { key: "x22", label: "🎓 Chứng chỉ A2-2", boards: [1, 2].map((n) => ({ id: `x22:${n}`, label: `Kỳ thi Cấp ${"I".repeat(n)} (${n === 1 ? "Bài 1–10" : "Bài 11–18"})` })) },
  { key: "bb1", label: "🌊 Boss A2/B1", boards: Array.from({ length: 9 }, (_, i) => ({ id: `bb1:${i + 1}`, label: `Boss Topic ${i + 1}` })) },
  { key: "xb1", label: "🎓 Chứng chỉ A2/B1", boards: [1, 2].map((n) => ({ id: `xb1:${n}`, label: `Kỳ thi Cấp ${"I".repeat(n)} (${n === 1 ? "Topic 1–5" : "Topic 6–9"})` })) },
  { key: "b01", label: "🍃 Boss A1", boards: Array.from({ length: 9 }, (_, i) => ({ id: `b01:${i + 1}`, label: `Boss Topic ${i + 1}` })) },
  { key: "x01", label: "🎓 Chứng chỉ A1", boards: [1, 2].map((n) => ({ id: `x01:${n}`, label: `Kỳ thi Cấp ${"I".repeat(n)} (${n === 1 ? "Bài 1–10" : "Bài 11–18"})` })) },
  { key: "kn", label: "あ Bảng chữ cái", boards: [["h", "Kiểm tra chữ mềm"], ["k", "Kiểm tra chữ cứng"], ["all", "Kiểm tra cả hai bảng"]].map(([k, l]) => ({ id: "kn:" + k, label: l })) },
  { key: "b21", label: "⚡ Boss A2-1 (khóa đầy đủ)", boards: Array.from({ length: 9 }, (_, i) => ({ id: "b21:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "x21", label: "🎓 Chứng chỉ A2-1", boards: [1, 2].map((n) => ({ id: "x21:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) + (n === 1 ? " (Bài 1–10)" : " (Bài 11–18)") })) },
  { key: "b12", label: "🔥 Boss B1-2", boards: Array.from({ length: 9 }, (_, i) => ({ id: "b12:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "bm1", label: "🔥 Boss Minna - Genshin Sơ cấp 1", boards: Array.from({ length: 5 }, (_, i) => ({ id: "bm1:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "xm1", label: "🎓 Chứng chỉ Minna - Genshin Sơ cấp 1", boards: [1, 2, 3].map((n) => ({ id: "xm1:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) })) },
  { key: "bm2", label: "❄️ Boss Minna - Genshin Sơ cấp 2", boards: Array.from({ length: 5 }, (_, i) => ({ id: "bm2:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "xm2", label: "🎓 Chứng chỉ Minna - Genshin Sơ cấp 2", boards: [1, 2, 3].map((n) => ({ id: "xm2:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) })) },
  { key: "bmc1", label: "🌹 Boss Minna - Genshin Trung cấp 1", boards: Array.from({ length: 3 }, (_, i) => ({ id: "bmc1:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "xmc1", label: "🎓 Chứng chỉ Minna - Genshin Trung cấp 1", boards: [1, 2, 3].map((n) => ({ id: "xmc1:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) })) },
  { key: "bmc2", label: "⚖️ Boss Minna - Genshin Trung cấp 2", boards: Array.from({ length: 3 }, (_, i) => ({ id: "bmc2:" + (i + 1), label: "Boss Topic " + (i + 1) })) },
  { key: "xmc2", label: "🎓 Chứng chỉ Minna - Genshin Trung cấp 2", boards: [1, 2, 3].map((n) => ({ id: "xmc2:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) })) },
  { key: "x12", label: "🎓 Chứng chỉ B1-2", boards: [1, 2, 3].map((n) => ({ id: "x12:" + n, label: "Kỳ thi Cấp " + "I".repeat(n) + " (Topic " + (n * 3 - 2) + "–" + n * 3 + ")" })) },
  { key: "kj", label: "漢 Kiểm tra Kanji B1", boards: [...Array.from({ length: 9 }, (_, i) => ({ id: `kj:b1:${i + 1}`, label: `B1-1 · Topic ${i + 1}` })), ...Array.from({ length: 18 }, (_, i) => ({ id: `kj:b12:${i + 1}`, label: `B1-2 · Bài ${i + 1}` }))] },
  // Thi thử JLPT: mỗi cấp một bảng, lấy điểm cao nhất (/180) trong các đề luyện của cấp đó; đề cũ 級 dùng điểm quy đổi
  { key: "jl", label: "📝 Thi thử JLPT", boards: JL_LEVELS.map(([k, l]) => ({ id: `jl:${k}`, label: l })) },
  { key: "ls", label: "🎧 Nghe A2-1", boards: [...Array.from({ length: 18 }, (_, i) => ({ id: `ls:${i + 1}`, label: `Bài nghe ${i + 1}` })), { id: "ls:final", label: "Ronova (boss cuối)" }] },
];
export const ALL_BOARDS = new Set(BOARD_GROUPS.flatMap((g) => g.boards.map((b) => b.id)));
export const boardLabel = (id) => BOARD_GROUPS.flatMap((g) => g.boards).find((b) => b.id === id)?.label || id;

// Điểm của một thử thách: tỉ lệ đúng trước, số câu sau (bằng tỉ lệ thì làm nhiều câu hơn xếp trên)
export const encode = (pct, total) => Math.round(pct) * 10000 + Math.min(9999, Math.max(0, Math.round(total)));
// Chứng chỉ đã đỗ: B1-1 "1"…"3", A2-2 "A1"/"A2", A2/B1 "C1"/"C2", A1 "E1"/"E2" (thêm * nếu Xuất sắc)
const passedOf = (ex, pre = "") => Object.entries(ex || {}).filter(([, e]) => e.passed).map(([n, e]) => `${pre}${n}${e.excellent ? "*" : ""}`);
export const certsOf = (S) => [...passedOf(S.b1?.ex), ...passedOf(S.a22?.ex, "A"), ...passedOf(S.ab1?.ex, "C"), ...passedOf(S.a1?.ex, "E"), ...passedOf(S.a21?.ex, "D"), ...passedOf(S.b12?.ex, "F"), ...passedOf(S.mn2?.ex, "G"), ...passedOf(S.mn1?.ex, "H"), ...passedOf(S.mnc2?.ex, "I"), ...passedOf(S.mnc1?.ex, "J")];
export const decode = (score) => ({ pct: Math.floor(score / 10000), total: score % 10000 });

export const overallOf = S => activityTotal(rankActivity(S));

// Gom mọi kỷ lục đang có trên máy thành danh sách gửi lên server
export function entriesOf(S) {
  const out = [];
  Object.entries(S.best || {}).forEach(([k, b]) => { const m = k.match(/^t(\d+)_(\w+)$/); if (m) out.push({ board: `vq:${m[1]}:${m[2]}`, pct: b.pct, total: b.t }); });
  Object.entries(S.best || {}).forEach(([k, b]) => { const m = k.match(/^t((?:a1|a21|a22|ab1|b12)-\d)_all$/); if (m) out.push({ board: `vq:${m[1]}:all`, pct: b.pct, total: b.t }); });
  Object.entries(S.bossPct || {}).forEach(([l, b]) => out.push({ board: `bs:${l}`, pct: b.pct, total: b.total }));
  Object.entries(S.listenPct || {}).forEach(([l, b]) => out.push({ board: `ls:${l}`, pct: b.pct, total: b.total }));
  Object.entries(S.b1?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: `ex:${n}`, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.a22?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: `b22:${t}`, pct: b.pct, total: b.total }); });
  Object.entries(S.a22?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: `x22:${n}`, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.ab1?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: `bb1:${t}`, pct: b.pct, total: b.total }); });
  Object.entries(S.ab1?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: `xb1:${n}`, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.a1?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: `b01:${t}`, pct: b.pct, total: b.total }); });
  Object.entries(S.a1?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: `x01:${n}`, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.kana?.p || {}).forEach(([k, p]) => { const m = k.match(/^test:(h|k|all)$/); if (m && p.total > 0) out.push({ board: "kn:" + m[1], pct: p.pct, total: p.total }); });
  Object.entries(S.a21?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "b21:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.a21?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "x21:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.b12?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "b12:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.b12?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "x12:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.mn1?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "bm1:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.mn1?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "xm1:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.mn2?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "bm2:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.mn2?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "xm2:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.mnc1?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "bmc1:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.mnc1?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "xmc1:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  Object.entries(S.mnc2?.boss || {}).forEach(([t, b]) => { if (b.total > 0) out.push({ board: "bmc2:" + t, pct: b.pct, total: b.total }); });
  Object.entries(S.mnc2?.ex || {}).forEach(([n, e]) => { if (e.best > 0) out.push({ board: "xmc2:" + n, pct: Math.round((e.best / 180) * 100), total: e.best }); });
  // Kiểm tra Kanji: B1-1 theo Topic (tab "Chữ & Kanji" + bài kiểm tra tổng hợp, lấy kết quả tốt hơn), B1-2 theo bài
  for (let t = 1; t <= 9; t++) {
    const c = [S.b1?.p?.[`${t}:kanji`], S.kanji?.p?.[`b1:t${t}`]].filter((p) => p && p.total > 0).map((p) => encode(p.pct, p.total));
    if (c.length) { const sc = Math.max(...c), d = decode(sc); out.push({ board: `kj:b1:${t}`, pct: d.pct, total: d.total }); }
  }
  Object.entries(S.b12?.p || {}).forEach(([k, p]) => { const m = k.match(/^(\d+):kanji$/); if (m && p.total > 0) out.push({ board: `kj:b12:${m[1]}`, pct: p.pct, total: p.total }); });
  // thi thử JLPT: điểm cao nhất mỗi cấp
  const jl = {};
  Object.entries(S.exam || {}).forEach(([id, e]) => { const lv = examLevelOf(id); if (lv && e.best > 0) jl[lv] = Math.max(jl[lv] || 0, e.best); });
  Object.entries(jl).forEach(([lv, best]) => out.push({ board: `jl:${lv}`, pct: Math.round((best / 180) * 100), total: best }));
  return out;
}

const coursesByBoard = {
  b22:"a22", x22:"a22", bb1:"ab1", xb1:"ab1", b01:"a1", x01:"a1", b21:"a21", x21:"a21",
  b12:"b12", x12:"b12", bm1:"mn1", xm1:"mn1", bm2:"mn2", xm2:"mn2",
  bmc1:"mnc1", xmc1:"mnc1", bmc2:"mnc2", xmc2:"mnc2", ex:"b1",
};

// Keep per-board attempts separate from best scores, which only change on a new record.
export function boardRunsOf(S, boards) {
  const result = {};
  for (const board of new Set(boards)) {
    if (!ALL_BOARDS.has(board)) continue;
    const [kind,id,part] = board.split(":");
    let records, field = "runs";
    if (kind === "vq") records = [S.best?.["t"+id+"_"+part]];
    else if (kind === "bs") records = [S.boss?.[id]];
    else if (kind === "ls") records = [S.listen?.[id]];
    else if (kind === "kn") records = [S.kana?.p?.["test:"+id]];
    else if (kind === "kj") records = id === "b1"
      ? [S.b1?.p?.[part+":kanji"], S.kanji?.p?.["b1:t"+part]]
      : [S.b12?.p?.[part+":kanji"]];
    else if (kind === "jl") {
      field = "tries";
      records = Object.entries(S.exam || {}).filter(([key,r])=>examLevelOf(key)===id && (r.tries || r.passed || r.last)).map(([,r])=>r);
    } else {
      const course = S[coursesByBoard[kind]];
      if (kind.startsWith("x") || kind === "ex") { field = "attempts"; records = [course?.ex?.[id]]; }
      else records = [course?.boss?.[id]];
    }
    const attempts = records.filter(Boolean);
    if (attempts.length) result[board] = {
      runs:attempts.reduce((n,r)=>n+(r[field] ?? 1),0),
      minimum:attempts.some(r=>r[field] == null || (field==="runs" && r.minimumRuns)),
    };
  }
  return result;
}
