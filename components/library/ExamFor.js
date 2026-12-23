"use client";
// "Học phần này để thi gì": nối bài học, trang kiến thức, chương trình với đề ở /de-thi (dữ liệu: public/exams/index.json, mục learn)
import { useEffect, useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/Game";
import Y from "@/components/library/Yomi";
import { EXAM_INDEX } from "@/lib/exams";
import { trackOf } from "@/lib/chuyenmon";
import { bookById } from "@/lib/library";
import { sfx } from "@/lib/sfx";

let cache = null;
const loadIndex = () => (cache ||= fetch(EXAM_INDEX).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => { cache = null; return []; }));
export function useProExams(cat) {
  const [list, setList] = useState(null);
  useEffect(() => { let on = true; loadIndex().then((x) => on && setList(x.filter((e) => e.kind === "nghe" && (!cat || e.cat === cat)))); return () => { on = false; }; }, [cat]);
  return list;
}

export function ExamRow({ x, S, parts }) {
  const me = S?.exam?.[x.id];
  return (
    <Link href={`/de-thi/bai/${x.id}`} className={`panel lbles lbtest ${me?.passed ? "done" : ""}`} onClick={() => sfx.page()}>
      <span className="lblesn" aria-hidden="true">📝</span>
      <div><b><Y t={x.title} tap={false} /></b><small>{parts?.length ? <>Phần: {parts.map((p) => p.vi).join(", ")}</> : `${x.n} câu, ${x.minutes} phút`}</small></div>
      <em>{me?.tries ? `${me.passed ? "✓ Đỗ" : "Chưa đỗ"} · ${me.best}%` : `Đỗ từ ${x.pass}%`}</em>
    </Link>
  );
}

// book + id: một bài hoặc trang kiến thức · chỉ cat: cả khu sách
export default function ExamFor({ cat, book, id, head = "📝 Học phần này để thi gì" }) {
  const C = cat || bookById(book)?.cat || "it";
  const list = useProExams(C), { S } = useGame(), T = trackOf(C);
  if (!list?.length) return null;
  const hits = book ? list.map((x) => ({ x, parts: x.learn.filter((p) => p.refs.some(([b, i]) => b === book && String(i) === String(id))) })).filter((h) => h.parts.length) : [];
  const rows = hits.length ? hits : list.map((x) => ({ x }));
  return (
    <section className="panel lbsec" id="thi-gi">
      <h2>{head}</h2>
      {book && !hits.length && <p>Bài này bổ trợ vốn từ và cách nói cho các đề sau.</p>}
      <div className="lblessons">{rows.map(({ x, parts }) => <ExamRow key={x.id} x={x} S={S} parts={parts} />)}</div>
      {T?.jlpt && <p className="lbqextra"><Y t={T.jlpt.why} tap={false} /> {T.jlpt.lv.map((l) => <Link key={l} className="chip dk" href={`/de-thi/jlpt?cap=${l}`}>Đề JLPT {l}</Link>)}</p>}
    </section>
  );
}
