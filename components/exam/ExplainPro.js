"use client";
// Lời giải đề chuyên môn: tình huống → vì sao đúng → vì sao từng đáp án khác sai → câu hỏi (Latinh, dịch, tách từ) → ngữ pháp
import Sentence from "@/components/library/Sentence";
import { sfx } from "@/lib/sfx";
import Link from "next/link";
import { refsOf } from "@/lib/chuyenmon";

const NUM = "①②③④⑤⑥";

function Option({ o, i, state, mine }) {
  return (
    <li className={`xpopt ${state}`}>
      <div className="xpohead"><span aria-hidden="true">{state === "ok" ? "✅" : "❌"}</span><b>{NUM[i]} {state === "ok" ? "Đúng" : "Sai"}</b>{mine && <em>Bạn đã chọn</em>}</div>
      <Sentence s={o.s} defaultOpen={state === "ok"} />
      <p className="xpwhy"><b>{state === "ok" ? "Vì sao đúng: " : "Vì sao không phù hợp: "}</b>{o.why}</p>
    </li>
  );
}

export function LearnRefs({ refs, label = "📚 Học lại phần này" }) {
  const list = refsOf(refs);
  if (!list.length) return null;
  return (
    <div className="xplearn"><span>{label}</span>
      {list.map((r) => <Link key={r.href} href={r.href} className="chip dk" onClick={() => sfx.page()}>{r.ico} {r.name}</Link>)}
    </div>
  );
}

export default function ExplainPro({ Q, ans, refs }) {
  const { ex } = Q;
  const wrong = ex.opts.map((o, i) => ({ o, i })).filter((x) => x.i !== Q.answer);
  // đáp án bạn chọn nhầm được giải thích trước
  wrong.sort((a, b) => (b.i === ans) - (a.i === ans) || a.i - b.i);
  return (
    <div className="xp">
      {ex.vi && <div className="xpsit"><h5>🔎 Lý giải tình huống</h5><p>{ex.vi}</p></div>}
      {!!Q.audio?.length && <><h5>🎧 Lời thoại <small>dòng tô màu là chỗ chứa đáp án</small></h5>
        {Q.audio.filter((l) => l.words).map((l, i) => <div key={i} className={l.key ? "xpkey" : ""}><Sentence s={l} speaker={l.sp} /></div>)}
        {!Q.audio.some((l) => l.words) && <p className="xpwhy">Câu này chỉ nghe tình huống và các lựa chọn. Bản chữ của từng lựa chọn ở ngay dưới.</p>}</>}
      {!!ex.ev?.length && <><h5>📍 Chỗ chứa đáp án trong bài đọc</h5>{ex.ev.map((s, i) => <div key={i} className="xpkey"><Sentence s={s} /></div>)}</>}
      <h5>⚖️ So từng đáp án</h5>
      <ul className="xpopts">
        <Option o={ex.opts[Q.answer]} i={Q.answer} state="ok" mine={ans === Q.answer} />
        {wrong.map((x) => <Option key={x.i} o={x.o} i={x.i} state="no" mine={x.i === ans} />)}
      </ul>
      {!!Q.scene?.length && <><h5>📄 Bài đọc của câu này</h5>{Q.scene.map((s, i) => <Sentence key={i} s={s} />)}</>}
      <h5>📖 Câu hỏi: Latinh, dịch, tách từ</h5>
      <Sentence s={ex.stem} defaultOpen />
      {!!ex.grammar?.length && <><h5>📐 Ngữ pháp</h5>{ex.grammar.map((g, i) => <p key={i} className="lbpt"><b className="jpt">{g.p}</b>: {g.vi}</p>)}</>}
      <LearnRefs refs={refs} />
    </div>
  );
}
