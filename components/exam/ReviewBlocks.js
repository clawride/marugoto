"use client";
// Khối riêng của trang Ôn thi nghề: câu hỏi làm thử (lời giải như đề thi) và bài luyện từ vựng lấy từ các bài trong Thư viện
import { useEffect, useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/Game";
import Practice from "@/components/library/Practice";
import { ExamRow, useProExams } from "@/components/library/ExamFor";
import { PassageView, QuestionCard } from "@/components/exam/ExamPaper";
import { trackById, trackOf, lessonsOf } from "@/lib/chuyenmon";
import { lessonUrl } from "@/lib/library";
import { stopSpeak } from "@/lib/tts";
import { sfx } from "@/lib/sfx";

export function QuizBlock({ b }) {
  const [ans, setAns] = useState({});
  useEffect(() => () => stopSpeak(), []);
  const n = Object.keys(ans).length, ok = b.q.filter((q) => ans[q.id] === q.answer).length;
  return (
    <section className="homesec" id="lam-thu">
      <h2 className="a22th"><span>✍️ {b.h}</span></h2>
      <PassageView P={b} revealed={n > 0} />
      {b.q.map((q, i) => (
        <QuestionCard key={q.id} Q={q} qid={q.id} no={i + 1} ans={ans[q.id]} onPlayed={() => {}}
          onAnswer={(id, i) => { if (ans[id] != null) return; i === q.answer ? sfx.correct() : sfx.wrong(); setAns((a) => ({ ...a, [id]: i })); }} />
      ))}
      {n === b.q.length && <p className="lbqscore"><b>{ok}/{n}</b> câu đúng. <button className="chip" onClick={() => { sfx.click(); setAns({}); }}>Làm lại</button></p>}
    </section>
  );
}

const get = ({ book, n }) => fetch(lessonUrl(book, n)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
export function PracticeBlock({ b }) {
  const T = trackById(b.track);
  const [st, setSt] = useState(0);
  if (!T) return null;
  const items = st ? T.stages[st - 1].items : lessonsOf(T);
  return (
    <section className="panel lbsec" id="luyen-tu">
      <h2>🎯 Luyện từ vựng của nghề</h2>
      <p>20 câu về từ vựng, cách đọc, nghe và điền từ, lấy từ các bài trong Thư viện. Mỗi lần làm là một đề khác.</p>
      <p><label>Phạm vi: <select className="gvsel" value={st} onChange={(e) => setSt(+e.target.value)}>
        <option value={0}>Cả lộ trình (lấy ngẫu nhiên 8 bài)</option>
        {T.stages.map((s, i) => <option key={i} value={i + 1}>Chặng {i + 1}: {s.vi}</option>)}
      </select></label></p>
      <Practice key={st} n={20} startLabel="Bắt đầu luyện" onDone={() => {}}
        load={() => Promise.all((st ? items : [...items].sort(() => Math.random() - 0.5).slice(0, 8)).map(get))} />
    </section>
  );
}

// cuối trang ôn: các bài ôn khác của nghề, đề nên làm tiếp, lộ trình học
export function ReviewNext({ X }) {
  const { S } = useGame(), exams = useProExams(X.cat), T = trackOf(X.cat);
  const [list, setList] = useState([]);
  useEffect(() => { fetch("/exams/on-thi.json").then((r) => (r.ok ? r.json() : [])).catch(() => []).then((l) => setList(l.filter((r) => r.cat === X.cat && r.id !== X.id))); }, [X.cat, X.id]);
  return (
    <section className="panel lbsec">
      <h2>📝 Ôn xong thì làm đề</h2>
      <div className="lblessons">{(exams || []).map((x) => <ExamRow key={x.id} x={x} S={S} />)}</div>
      <p className="lbqextra">{T && <Link className="chip" href={`/thu-vien/chuong-trinh/${T.id}`}>{T.ico} Học lại theo lộ trình {T.name}</Link>}</p>
      {!!list.length && <><h3>Ôn tiếp</h3><p className="exrevitems">{list.map((r) => <Link key={r.id} className="exrevchip" href={`/de-thi/on-thi/${r.id}`} onClick={() => sfx.page()}>{r.ico} {r.vi.replace(/^[^:]+: (.)/, (_, c) => c.toUpperCase())}</Link>)}</p></>}
    </section>
  );
}
