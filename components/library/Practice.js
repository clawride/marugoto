"use client";
// 🎯 Bài luyện / bài kiểm tra của Thư viện sách: câu hỏi tạo tự động từ dữ liệu bài (lib/libQuiz.js)
import { useEffect, useRef, useState } from "react";
import { makeQuiz } from "@/lib/libQuiz";
import Sentence, { say } from "@/components/library/Sentence";
import { stopSpeak, ttsAvailable } from "@/lib/tts";
import { PASS } from "@/lib/chuyenmon";
import { sfx } from "@/lib/sfx";

function Order({ q, done, onAnswer }) {
  const [pick, setPick] = useState([]);
  const full = pick.length === q.mix.length;
  return (
    <>
      <div className="lbqtray" aria-live="polite">
        {!pick.length && <span>Chạm vào các cụm từ theo đúng thứ tự</span>}
        {pick.map((i, k) => <button key={i} className="chip jpt" disabled={done} onClick={() => setPick((p) => p.filter((_, j) => j !== k))}>{q.mix[i]}</button>)}
      </div>
      <div className="lbqpool">{q.mix.map((c, i) => <button key={i} className="chip jpt" disabled={done || pick.includes(i)} onClick={() => { sfx.click(); setPick((p) => [...p, i]); }}>{c}</button>)}</div>
      {!done && <button className="gbtn sm tri" disabled={!full} onClick={() => onAnswer(pick.map((i) => q.mix[i]).join("") === q.chunks.join(""))}><span className="c" />Kiểm tra</button>}
    </>
  );
}

// lời giải: vì sao đúng, vì sao từng đáp án khác sai, câu đầy đủ (Latinh, dịch, tách từ) và mẫu ngữ pháp
function Why({ q, pick }) {
  const g = q.s?.gp;
  return (
    <div className="xp">
      {q.why ? <><h5>⚖️ So từng đáp án</h5>
        <ul className="lbwhy">{q.why.map((w, i) => (
          <li key={i} className={i === q.a ? "ok" : "no"}><span aria-hidden="true">{i === q.a ? "✅" : "❌"}</span><div><b>{"ABCD"[i]}. {q.opts[i]}</b>{i === pick && <em>Bạn đã chọn</em>}<p>{w}</p></div></li>
        ))}</ul></> : <><h5>🧩 Thứ tự trong bài</h5>
        <p className="jpt lbwhyord">{q.chunks.join(" ／ ")}</p>
        <p className="xpwhy">Cụm bổ nghĩa đứng trước cụm được bổ nghĩa, vị ngữ đứng cuối câu. Đôi khi có thể đổi chỗ cụm chỉ thời gian hoặc nơi chốn; đây là thứ tự của câu gốc.</p></>}
      {q.s && <><h5>📖 {["listen", "cloze", "order"].includes(q.k) ? "Câu đầy đủ" : "Từ này trong câu"}</h5><Sentence s={q.s} defaultOpen /></>}
      {g && <><h5>📐 Mẫu ngữ pháp của câu</h5><p className="lbpt"><b className="jpt">{g.p}</b>: {g.vi}{g.use ? `. ${g.use}` : ""}</p></>}
    </div>
  );
}

function Question({ q, onNext, last }) {
  const [res, setRes] = useState(null); // { ok, i }
  const [show, setShow] = useState(false);
  const next = useRef(null);
  useEffect(() => { if (q.k === "listen") say(q.say); return () => stopSpeak(); }, [q]);
  useEffect(() => { if (res) next.current?.focus({ preventScroll: true }); }, [res]);
  const answer = (ok, i) => { if (res) return; setRes({ ok, i }); ok ? sfx.correct() : sfx.wrong(); if (q.after || q.k === "meaning") say(q.after || q.say); };
  return (
    <div className="lbq">
      <div className="lbqlab">{q.lab}</div>
      {q.k === "listen" && <div className="lbqask">
        <button className="chip" onClick={() => say(q.say)}>🔊 Nghe lại</button>
        {!res && !show && <button className="chip" onClick={() => setShow(true)}>Không nghe được? Hiện chữ</button>}
        {(show || res) && <b className="jpt">{q.hidden}</b>}
      </div>}
      {q.jp && <div className="lbqask"><b className="jpt">{q.jp}</b>{q.sub && <span className="jpt lbwr">{q.sub}</span>}</div>}
      {q.vi && <p className="lbvi">{q.vi}</p>}
      {q.k === "order" ? <Order q={q} done={!!res} onAnswer={answer} /> : (
        <div className="opts lbqopts">
          {q.opts.map((o, i) => (
            <button key={i} disabled={!!res} onClick={() => answer(i === q.a, i)}
              className={`opt ${res ? (i === q.a ? "ok" : i === res.i ? "bad" : "dim") : ""}`}>
              <span className="k"><span>{"ABCD"[i]}</span></span><span className={q.jpOpts ? "jpt" : ""}>{o}</span>
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite">{res && <div className={`lbqres ${res.ok ? "ok" : "no"}`}>
        <b>{res.ok ? "✓ Đúng" : "✗ Chưa đúng"}</b><span>{q.k === "order" || q.k === "cloze" ? "" : q.note}</span>
        <button ref={next} className="gbtn sm tri" onClick={() => onNext(res.ok)}><span className="c" />{last ? "Xem kết quả" : "Câu tiếp"}</button>
      </div>}</div>
      {res && <Why q={q} pick={res.i} />}
    </div>
  );
}

// load(): trả về mảng dữ liệu bài · best: { pct } lần cao nhất · onDone(pct)
export default function Practice({ load, n, best, onDone, startLabel, children }) {
  const [st, setSt] = useState({ s: "idle" });
  const start = async () => {
    sfx.click(); setSt({ s: "load" });
    const data = await load().catch(() => null);
    const qs = data ? makeQuiz(data, n, { listen: ttsAvailable() }) : [];
    setSt(qs.length ? { s: "run", qs, i: 0, wrong: [] } : { s: "err" });
  };
  const next = (ok) => {
    const wrong = ok ? st.wrong : [...st.wrong, st.qs[st.i]];
    if (st.i + 1 < st.qs.length) return setSt({ ...st, i: st.i + 1, wrong });
    const pct = Math.round(((st.qs.length - wrong.length) / st.qs.length) * 100);
    onDone(pct); setSt({ s: "end", pct, wrong, total: st.qs.length });
  };
  if (st.s === "run") return (
    <div>
      <div className="lbqbar"><span>Câu {st.i + 1}/{st.qs.length}</span><div className="bar"><i style={{ width: `${(st.i / st.qs.length) * 100}%` }} /></div></div>
      <Question key={st.i} q={st.qs[st.i]} last={st.i + 1 === st.qs.length} onNext={next} />
    </div>
  );
  if (st.s === "end") return (
    <div>
      <p className="lbqscore"><b>{st.pct}%</b> Đúng {st.total - st.wrong.length}/{st.total} câu. {st.pct >= PASS ? "Bạn đã đạt." : `Cần ${PASS}% để đạt.`}</p>
      {!!st.wrong.length && <><h3>Ôn lại câu sai</h3><ul>{st.wrong.map((q, i) => <li key={i}><span className="jpt">{q.note}</span>{q.k === "cloze" || q.k === "order" ? ` — ${q.vi}` : ""}</li>)}</ul></>}
      <button className="gbtn sm tri" onClick={start}><span className="c" />Làm đề khác</button>
      {children}
    </div>
  );
  return (
    <div>
      {st.s === "err" && <p className="lberr">Không tải được bài. Hãy kiểm tra mạng rồi thử lại.</p>}
      <button className="gbtn tri" onClick={start} disabled={st.s === "load"}><span className="c" />{st.s === "load" ? "Đang tạo đề…" : startLabel || `Bắt đầu ${n} câu`}</button>
      {best && <span className="lbqbest">Cao nhất: {best.pct}%{best.pct >= PASS ? " ✓" : ""}</span>}
    </div>
  );
}
