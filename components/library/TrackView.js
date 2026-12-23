"use client";
// Lộ trình của một chương trình chuyên môn: các chặng, bài học, bài kiểm tra
import Link from "next/link";
import { useGame } from "@/components/Game";
import Y from "@/components/library/Yomi";
import { trackById, lessonsOf, lessonMeta, isDone, practiceOf, testOf, passed, nextStep, PASS } from "@/lib/chuyenmon";
import { bookById, catById } from "@/lib/library";
import ExamFor from "@/components/library/ExamFor";
import { sfx } from "@/lib/sfx";

function TestRow({ href, label, r }) {
  return (
    <Link href={href} className={`panel lbles lbtest ${passed(r) ? "done" : ""}`} onClick={() => sfx.page()}>
      <span className="lblesn" aria-hidden="true">📝</span>
      <div><b>{label}</b></div>
      <em>{r ? `${passed(r) ? "✓ Đạt" : "Chưa đạt"} · ${r.pct}%` : `Cần ${PASS}%`}</em>
    </Link>
  );
}

export default function TrackView({ id }) {
  const T = trackById(id);
  const { S } = useGame();
  const all = lessonsOf(T), done = all.filter((x) => isDone(S, x)).length;
  const next = S ? nextStep(S, T) : null;
  return (
    <div style={{ "--el": `rgb(${T.color})` }}>
      <Link href="/thu-vien/chuong-trinh" className="back" onClick={() => sfx.page()}>‹ Chương trình theo chuyên môn</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <p className="jpt" style={{ margin: "0 0 6px" }}><Y t={T.jp} tap={false} /></p>
        <h1>{T.ico} {T.name}</h1>
        <p><Y t={T.desc} tap={false} /></p>
        <div className="orn"><span /></div>
      </div>
      <section className="panel lbsec">
        <p><b>{T.stages.length} chặng, {all.length} bài.</b> Mỗi ngày một bài thì đi hết trong khoảng {Math.ceil(all.length / 7)} tuần. Học bài, làm bài luyện ở cuối bài, rồi ôn nhanh cả chặng. Học xong thì sang khu Luyện đề thi. Đạt {PASS}% bài luyện thì bài được tự đánh dấu đã học.</p>
        <div className="bar"><i style={{ width: `${Math.round((done / all.length) * 100)}%` }} /></div>
        <p className="lbqnext"><span>Đã học {done}/{all.length} bài</span>
          {S && (next ? <Link className="gbtn sm tri" href={next.href} onClick={() => sfx.page()}><span className="c" />{next.label}</Link> : <b>🎓 Bạn đã hoàn thành chương trình này</b>)}</p>
      </section>
      {T.stages.map((s, i) => (
        <section key={i} className="homesec" id={`chang-${i + 1}`}>
          <h2 className="a22th"><span>Chặng {i + 1}: <Y t={s.vi} tap={false} /></span> <small className="jpt"><Y t={s.jp} tap={false} /></small></h2>
          <p className="lbqgoal">Sau chặng này: <Y t={s.goal} tap={false} /></p>
          <div className="lblessons">
            {(s.extras || []).map(([b, e]) => [b, bookById(b).extras.find((q) => q.id === e)]).filter(([, m]) => m.kt).map(([b, m]) => (
              <Link key={b + m.id} href={`/thu-vien/${b}/${m.id}`} className="panel lbles lbkt" onClick={() => sfx.page()}>
                <span className="lblesn" aria-hidden="true">{m.ico}</span><div><b><Y t={m.vi} tap={false} /></b><small className="jpt"><Y t={m.jp} tap={false} /></small></div><em>Đọc và nghe</em>
              </Link>
            ))}
            {s.items.map((x) => {
              const m = lessonMeta(x), pr = practiceOf(S, x), d = isDone(S, x);
              return (
                <Link key={`${x.book}:${x.n}`} href={`/thu-vien/${x.book}/${x.n}`} className={`panel lbles ${d ? "done" : ""}`} onClick={() => sfx.page()}>
                  <div><b className="jpt"><Y t={m.jp} tap={false} /></b><small><Y t={m.vi} tap={false} /></small><small className="jpt lbqbook"><Y t={bookById(x.book).title} tap={false} /> · bài {x.n}</small></div>
                  <em>{d ? "✓ Đã học" : "Chưa học"}{pr ? ` · luyện ${pr.pct}%` : ""}</em>
                </Link>
              );
            })}
            {(() => { const R = (s.extras || []).map(([b, e]) => [b, bookById(b).extras.find((q) => q.id === e)]).filter(([, m]) => !m.kt); return !!R.length && <p className="lbqextra">Tra cứu kèm: {R.map(([b, m]) => <Link key={b + m.id} className="chip dk" href={`/thu-vien/${b}/${m.id}`}>{m.vi}</Link>)}</p>; })()}
            <TestRow href={`/thu-vien/chuong-trinh/${T.id}/${i + 1}`} label={`Ôn nhanh chặng ${i + 1}`} r={testOf(S, T, i + 1)} />
          </div>
        </section>
      ))}
      <ExamFor cat={T.cat} head="📝 Học xong thì thi gì" />
      <p className="hint lbnote">Chương trình giúp học tiếng Nhật chuyên ngành, không thay cho đào tạo an toàn hay chứng chỉ nghề. Khi làm việc, hãy theo quy định của nơi bạn làm. <Link href={`/thu-vien/${T.cat}`} style={{ textDecoration: "underline" }}>Xem các sách {catById(T.cat).name}</Link></p>
    </div>
  );
}
