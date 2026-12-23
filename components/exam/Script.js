"use client";
// Bài nghe trong đề: nút nghe (chọn tốc độ), và bản lời thoại đầy đủ: chữ Nhật, Latinh, bản dịch, tách từ (thu gọn sẵn).
// Dòng đang đọc được tô sáng; bấm 🔊 ở một dòng để nghe lại riêng dòng đó bằng đúng giọng của người nói.
import { useEffect, useState } from "react";
import Sentence from "@/components/library/Sentence";
import { speakLines, stopSpeak } from "@/lib/tts";
import { examLines } from "@/lib/listenSources";
import { sfx } from "@/lib/sfx";

const RATES = [[0.7, "Chậm"], [0.92, "Vừa"], [1.08, "Nhanh"]], NORMAL = 0.92, KEY = "exam_rate";

export function useScript(Q, qid, { limited, played, onPlayed }) {
  const [on, setOn] = useState(false), [cur, setCur] = useState(-1), [rate, setRateS] = useState(NORMAL);
  useEffect(() => { const r = +localStorage.getItem(KEY); if (RATES.some(([x]) => x === r)) setRateS(r); }, []);
  const setRate = (r) => { sfx.click(); stopSpeak(); setOn(false); setCur(-1); setRateS(r); try { localStorage.setItem(KEY, r); } catch {} };
  const used = limited && played;
  const run = async (only) => {
    setOn(true);
    if (Q.audioUrl && only == null) {
      const a = new Audio(Q.audioUrl);
      await new Promise((r) => { a.onended = a.onerror = r; a.play().catch(r); });
    } else await speakLines(examLines(Q), { rate: limited ? NORMAL : rate, only, onLine: setCur });
    setOn(false); setCur(-1);
  };
  const play = () => {
    if (on) { stopSpeak(); setOn(false); setCur(-1); return; }
    if (used) return;
    onPlayed(qid); sfx.click(); run();
  };
  return { on, cur, rate, setRate, used, play, line: (i) => run(i), limited };
}

export function ListenBar({ L, canShow, show, onShow }) {
  return (
    <div className="exlbar">
      <button className={`exlisten ${L.on ? "on" : ""}`} onClick={L.play} disabled={L.used && !L.on}>
        {L.on ? "⏹ Đang phát…" : L.used ? "🔇 Đã nghe (thi thật: nghe 1 lần)" : "▶ Nghe"}
      </button>
      {!L.limited && <span className="exrates" role="group" aria-label="Tốc độ đọc">{RATES.map(([r, n]) => <button key={r} className={`chip sm ${L.rate === r ? "on" : ""}`} aria-pressed={L.rate === r} onClick={() => L.setRate(r)}>{n}</button>)}</span>}
      {canShow && <button className="chip sm" aria-expanded={show} onClick={() => { sfx.click(); onShow(!show); }}>{show ? "▾ Ẩn lời thoại" : "📜 Xem lời thoại"}</button>}
    </div>
  );
}

export function ScriptBox({ Q, L, done }) {
  const [all, setAll] = useState(false);
  return (
    <div className="exscript">
      <div className="exschead">
        <h5>🎧 Lời thoại{done && Q.audio.some((l) => l.key) && <small> dòng tô màu là chỗ chứa đáp án</small>}</h5>
        <button className="chip sm" aria-pressed={all} onClick={() => { sfx.click(); setAll(!all); }}>{all ? "➖ Thu gọn tách từ" : "➕ Mở hết tách từ"}</button>
      </div>
      {Q.audio.map((l, i) => (
        <div key={`${i}-${all}`} className={`${done && l.key ? "xpkey" : ""} ${L.cur === i ? "lbcur" : ""}`}>
          <Sentence s={l} speaker={l.sp} onSay={() => L.line(i)} defaultOpen={all || null} />
        </div>
      ))}
    </div>
  );
}
