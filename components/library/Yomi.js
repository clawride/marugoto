"use client";
// 🔤 Chữ Nhật lẫn trong câu tiếng Việt: cách đọc nhỏ phía trên (kana hoặc Latinh, đổi ở thanh "Hiển thị"), chạm vào từ để xem Latinh, nghĩa và nghe
// Dữ liệu `yomi` = { rw: {từ: [kana, latinh, nghĩa, các mảnh]}, rd: {cụm: [từ…]} } do scripts/kanji-readings.mjs tạo khi build
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Ruby, say, useLibView } from "@/components/library/Sentence";

import UI from "@/data/readings/ui.json";

const RUN = /[㐀-鿿々〆ヶぁ-ゖァ-ヺー][㐀-鿿々〆ヶぁ-ゖァ-ヺー・]*/g; // phải giống scripts/kanji-readings.mjs
const KANJI = /[㐀-鿿々〆ヶ]/;
const Ctx = createContext(null);

export function YomiProvider({ data, children }) {
  const [cur, setCur] = useState(null);
  const v = useMemo(() => (data ? { data, open: setCur } : null), [data]);
  useEffect(() => {
    if (!cur) return;
    const k = (e) => e.key === "Escape" && setCur(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [cur]);
  return (
    <Ctx.Provider value={v}>
      {children}
      {cur && (
        <div className="yomicard" role="dialog" aria-label={`Cách đọc của ${cur.w}`}>
          <div><b className="jpt">{cur.w}</b>{cur.r !== cur.w && <span className="jpt">{cur.r}</span>}<i>{cur.ro}</i>{cur.vi && <p>{cur.vi}</p>}</div>
          <button className="lbspk" onClick={() => say(cur.r)} aria-label="Nghe từ này">🔊</button>
          <button className="chip sm" onClick={() => setCur(null)}>Đóng</button>
        </div>
      )}
    </Ctx.Provider>
  );
}

// t: câu chữ · tap=false: chỉ hiện cách đọc (dùng trong nút bấm, tiêu đề gập mở)
export default function Y({ t, tap: canTap = true }) {
  const c = useContext(Ctx), tap = canTap && !!c;
  const [v] = useLibView();
  if (typeof t !== "string") return t ?? null;
  const D = c?.data || UI, W = (k) => D.rw[k] || UI.rw[k], mode = v.over, out = [];
  let at = 0;
  for (const m of t.matchAll(RUN)) {
    const run = m[0], num = KANJI.test(run[0]) && /[0-9０-９]\s?$/.test(t.slice(Math.max(0, m.index - 2), m.index));
    const id = (num ? "#" : "") + run, seg = D.rd[id] || (!W(id) && UI.rd[id]) || [run];
    const words = seg.map((w, i) => ({ w, e: (num && !i && W("#" + w)) || W(w) }));
    if (!words.some((x) => x.e)) continue;
    out.push(t.slice(at, m.index));
    words.forEach(({ w, e }, i) => {
      if (!e) { out.push(w); return; }
      const r = e[0] || w;
      const body = mode === "off" ? w
        : mode === "ro" ? <ruby>{w}<rt>{e[1]}</rt></ruby>
        : e[3] ? e[3].map(([a, b], j) => <Ruby key={j} w={a} r={b} />) : <Ruby w={w} r={r} />;
      const key = `${m.index}-${i}`;
      out.push(tap
        ? <span key={key} lang="ja" className="yomi" onClick={() => c.open({ w, r, ro: e[1], vi: e[2] })}>{body}</span>
        : <span key={key} lang="ja" className="yomi0">{body}</span>);
    });
    at = m.index + run.length;
  }
  return out.length ? <span className="yt">{out}{t.slice(at)}</span> : t; // bọc một thẻ để không bị tách rời trong khung flex
}
