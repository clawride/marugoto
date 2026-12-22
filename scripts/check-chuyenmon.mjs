// Kiểm tra lib/chuyenmon.js: mỗi bài của khu sách nằm trong đúng một chặng, trang tra cứu có thật, mỗi bài tạo được đề hợp lệ
//   node scripts/check-chuyenmon.mjs
import fs from "fs";
import path from "path";
import { registerHooks } from "module";
import { pathToFileURL } from "url";
registerHooks({ resolve: (s, c, next) => next(s.startsWith("@/") ? pathToFileURL(path.resolve(s.slice(2) + ".js")).href : s, c) });
const { TRACKS, lessonsOf } = await import("../lib/chuyenmon.js");
const { booksIn, bookById } = await import("../lib/library.js");
const { makeQuiz } = await import("../lib/libQuiz.js");
const err = [], kinds = {};
let quizzes = 0;
for (const T of TRACKS) {
  const got = lessonsOf(T).map((x) => `${x.book}:${x.n}`), want = booksIn(T.cat).flatMap((b) => b.lessons.map((l) => `${b.id}:${l.n}`));
  for (const k of want) { const c = got.filter((g) => g === k).length; if (c !== 1) err.push(`${T.id}: ${k} xuất hiện ${c} lần`); }
  for (const k of got) if (!want.includes(k)) err.push(`${T.id}: ${k} không có trong khu sách`);
  for (const [b, e] of T.stages.flatMap((s) => s.extras || [])) if (!bookById(b)?.extras.some((x) => x.id === e)) err.push(`${T.id}: không có trang ${b}/${e}`);
  for (const { book, n } of lessonsOf(T)) {
    const L = JSON.parse(fs.readFileSync(`public/library/${book}/${n}.json`, "utf8"));
    for (let t = 0; t < 20; t++) {
      const Q = makeQuiz([L], 10); quizzes++;
      if (Q.length !== 10) err.push(`${book}:${n}: chỉ tạo được ${Q.length}/10 câu`);
      for (const q of Q) {
        kinds[q.k] = (kinds[q.k] || 0) + 1;
        if (q.k === "order") { if (q.chunks.join("") !== q.note.replace(/\s/g, "") && q.chunks.join("") !== q.note) err.push(`${book}:${n}: cụm từ không ghép ra câu: ${q.note}`); }
        else if (q.opts.length !== 4 || new Set(q.opts).size !== 4 || q.a < 0) err.push(`${book}:${n}: đáp án lỗi: ${q.note}`);
      }
    }
  }
}
for (const B of TRACKS.flatMap((T) => booksIn(T.cat))) for (const x of B.extras) if (!fs.existsSync(`public/library/${B.id}/${x.id === "tu-vung" ? "vocab" : x.id}.json`)) err.push(`${B.id}: thiếu dữ liệu trang ${x.id}`);
console.log(`${TRACKS.length} chương trình, ${quizzes} đề thử`, kinds);
if (err.length) { console.error([...new Set(err)].slice(0, 30).join("\n")); process.exit(1); }
console.log("✓ Không có lỗi");
