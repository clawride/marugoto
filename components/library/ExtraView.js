"use client";
// 📚 Trang tra cứu thêm của một cuốn sách (kính ngữ, từ viết tắt, nhân vật…) và bảng tra cứu toàn bộ từ vựng
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import GenshinVocabTable from "@/components/GenshinVocab";
import Sentence, { ViewBar, say } from "@/components/library/Sentence";
import { useLibJson, meaning } from "@/components/library/LessonView";
import Y, { YomiProvider } from "@/components/library/Yomi";
import { bookById } from "@/lib/library";
import ExamFor from "@/components/library/ExamFor";
import { speakLines, stopSpeak } from "@/lib/tts";
import { sfx } from "@/lib/sfx";

// bài đọc: nghe liền cả bài, tô câu đang đọc
function Reading({ b }) {
  const [on, setOn] = useState(-1);
  const play = async () => {
    if (on >= 0) { stopSpeak(); setOn(-1); return; }
    setOn(0);
    await speakLines(b.items.map((s) => ({ t: s.jp })), { rate: 0.85, onLine: (i) => setOn(i) });
    setOn(-1);
  };
  useEffect(() => () => stopSpeak(), []);
  return (
    <section className="panel lbsec" id="bai-doc">
      <div className="lbdhead"><h2>🎧 <Y t={b.h} /></h2><button className="chip sm" onClick={play}>{on >= 0 ? "⏹ Dừng" : "▶ Nghe cả bài"}</button></div>
      {b.items.map((s, i) => <div key={i} className={on === i ? "lbcur" : ""}><Sentence s={s} no={i + 1} /></div>)}
    </section>
  );
}

function Pics({ b }) {
  const [hide, setHide] = useState(false), [open, setOpen] = useState({});
  return (
    <section className="panel lbsec" id={hid(b)}>
      <div className="lbdhead"><h2>🖼️ <Y t={b.h} /></h2><button className="chip sm" aria-pressed={hide} onClick={() => { sfx.click(); setHide(!hide); setOpen({}); }}>{hide ? "Hiện tên" : "Che tên để tự nhớ"}</button></div>
      <div className="lbpics">
        {b.items.map((x, i) => {
          const off = hide && !open[i];
          return (
            <figure key={i}>
              <img src={x.img} alt={off ? "Dụng cụ cần nhớ tên" : x.vi} width="640" height="480" loading="lazy" />
              {off ? <button className="chip" onClick={() => setOpen({ ...open, [i]: true })}>Xem đáp án</button> : (
                <figcaption>
                  <button className="lbcell jpt" onClick={() => say(x.jp)} title="Bấm để nghe">{x.jp}</button>
                  {x.r !== x.jp && <small className="jpt">{x.r}</small>}
                  <b>{x.vi}</b>
                  <p><Y t={x.p} /></p>
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

const hid = (b) => (b.h ? "m-" + b.h.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-") : undefined);
export function Block({ b }) {
  if (b.t === "text") return (
    <section className="panel lbsec" id={hid(b)}>
      {b.h && <h2><Y t={b.h} /></h2>}
      {b.p.map((x, i) => <p key={i}><Y t={x} /></p>)}
    </section>
  );
  if (b.t === "table") {
    const jp = new Set(b.jp || []), plain = b.head.some((h) => /cách đọc/i.test(h)); // bảng đã có cột cách đọc thì không lặp lại
    return (
      <section className="panel lbsec" id={hid(b)}>
        {b.h && <h2><Y t={b.h} /></h2>}
        <div className="gvscroll">
          <table className="vnvocab lbtable">
            <thead><tr>{b.head.map((h, i) => <th key={i}><Y t={h} /></th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => (
                <td key={j}>{jp.has(j) && c && c !== "—"
                  ? <button className="lbcell jpt" onClick={() => say(c.split(/[・／/、]/)[0])} title="Bấm để nghe">{plain ? c : <Y t={c} tap={false} />}</button>
                  : <Y t={c} />}</td>
              ))}</tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    );
  }
  if (b.t === "sent" && b.play) return <Reading b={b} />;
  if (b.t === "sent") return (
    <section className="panel lbsec" id={hid(b)}>
      {b.h && <h2><Y t={b.h} /></h2>}
      {b.items.map((s, i) => <Sentence key={i} s={s} no={i + 1} />)}
    </section>
  );
  // các bước làm theo thứ tự
  if (b.t === "steps") return (
    <section className="panel lbsec" id={hid(b)}>
      <h2>🪜 <Y t={b.h} /></h2>
      <ol className="lbsteps">{b.items.map((x, i) => <li key={i}><Y t={x} /></li>)}</ol>
    </section>
  );
  // hình vẽ kỹ thuật (SVG tự vẽ)
  if (b.t === "fig") return (
    <figure className="panel lbsec lbfig" id={hid(b)}>
      <h2>🖼️ <Y t={b.h} /></h2>
      <a href={b.img} target="_blank" rel="noreferrer" title="Mở hình lớn"><img src={b.img} alt={`${b.h}. ${b.p}`} loading="lazy" /></a>
      <figcaption><Y t={b.p} /> <small>(Hình tự vẽ, không theo tỉ lệ. Bấm vào hình để mở lớn.)</small></figcaption>
    </figure>
  );
  // tình huống: tự nghĩ trước rồi mở lời giải
  if (b.t === "cases") return (
    <section className="panel lbsec" id={hid(b)}>
      <h2>🧩 <Y t={b.h} /> <small>tự nghĩ trước, rồi mở lời giải</small></h2>
      {b.items.map((x, i) => (
        <details key={i} className="lbcase"><summary><b>Tình huống {i + 1}.</b> <Y t={x.s} tap={false} /></summary>
          <p><b>Phân tích:</b> <Y t={x.why} /></p><p className="ok"><b>Nên làm:</b> <Y t={x.ok} /></p>
        </details>
      ))}
    </section>
  );
  if (b.t === "check") return (
    <section className="panel lbsec" id={hid(b)}>
      <h2>✅ <Y t={b.h} /> <small>trả lời rồi bấm để xem đáp án</small></h2>
      {b.items.map((x, i) => <details key={i} className="lbcase"><summary><b>{i + 1}.</b> <Y t={x.q} tap={false} /></summary><p className="ok"><Y t={x.a} /></p></details>)}
    </section>
  );
  // hình dụng cụ, máy móc: bấm "Che tên" để tự kiểm tra
  if (b.t === "pics") return <Pics b={b} />;
  if (b.t === "people") return (
    <section className="panel lbsec" id={hid(b)}>
      {b.h && <h2><Y t={b.h} /></h2>}
      <div className="lbcast">
        {b.items.map((p, i) => (
          <div key={i} className="lbcastp">
            <b className="jpt">{p.name}</b> {p.ro && <i>{p.ro}</i>}
            {p.org && <small className="jpt">{p.org}</small>}
            <p><Y t={p.role} /></p>
          </div>
        ))}
      </div>
    </section>
  );
  return null;
}

export default function ExtraView({ bookId, id, children }) {
  const B = bookById(bookId);
  const meta = B?.extras.find((x) => x.id === id);
  const X = useLibJson(`/library/${bookId}/${id === "tu-vung" ? "vocab" : id}.json`);
  if (!B || !meta) return <p style={{ marginTop: 40 }}>Không tìm thấy trang. <Link href="/thu-vien">Về Thư viện</Link></p>;
  return (
    <YomiProvider data={X?.yomi}>
      <Link href={`/thu-vien/${bookId}`} className="back" onClick={() => sfx.page()}>‹ <Y t={B.title} tap={false} /></Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <p style={{ letterSpacing: 2, margin: "0 0 6px" }} className="jpt"><Y t={meta.jp} /></p>
        <h1>{meta.ico} <Y t={meta.vi} /></h1>
        {!!X?.intro && <p><Y t={X.intro} /></p>}
        <div className="orn"><span /></div>
      </div>
      {children}
      {children && <h2 id="luyen-tap" className="a22th">{id === "tu-vung" ? "Tra từ theo bài học" : "Thực hành tiếng Nhật theo phụ lục"}</h2>}
      {id === "tu-vung" ? <VocabIndex B={B} list={X} /> : <>
        <div className="lbbar"><ViewBar /></div>
        {X === undefined && <p className="hint" style={{ textAlign: "center" }}>Đang tải…</p>}
        {X === null && <p className="panel lbsec" style={{ textAlign: "center" }}>Không tải được trang này. Hãy kiểm tra mạng rồi tải lại trang.</p>}
        {X?.blocks?.filter((b) => b.h).length > 8 && (
          <details className="panel lbsec lbtoc"><summary><b>📑 Mục lục trang này</b> <small>{X.blocks.filter((b) => b.h).length} mục</small></summary>
            <ol>{X.blocks.filter((b) => b.h).map((b, i) => <li key={i}><a href={`#${b.t === "sent" && b.play ? "bai-doc" : hid(b)}`}><Y t={b.h} tap={false} /></a></li>)}</ol>
          </details>
        )}
        {X?.blocks?.map((b, i) => <Block key={i} b={b} />)}
        {X && id !== "tu-vung" && B.cat && <ExamFor book={bookId} id={id} />}
      </>}
    </YomiProvider>
  );
}

// bảng tra cứu mọi từ vựng của sách (public/library/<sách>/vocab.json), lọc theo bài
function VocabIndex({ B, list }) {
  const [ls, setLs] = useState(0);
  const rows = useMemo(() => (Array.isArray(list) ? list : [])
    .filter((v) => !ls || v.ls.includes(ls))
    .map((v) => ({ w: v.w, r: v.r || v.w, ro: v.ro, m: meaning(v), tags: v.ls.map((n) => ({ label: `Bài ${n}`, href: `/thu-vien/${B.id}/${n}#tu-vung` })) })), [list, ls, B.id]);
  if (list === undefined) return <p className="hint" style={{ textAlign: "center" }}>Đang tải bảng từ vựng…</p>;
  if (!Array.isArray(list)) return <p className="panel lbsec" style={{ textAlign: "center" }}>Không tải được bảng từ vựng. Hãy kiểm tra mạng rồi tải lại trang.</p>;
  return (
    <>
      <p className="hint" style={{ textAlign: "center" }}>{list.length.toLocaleString("vi-VN")} từ vựng của {B.lessons.length} bài, xếp theo thứ tự あいうえお. Gõ chữ Nhật, cách đọc, chữ Latinh hoặc nghĩa tiếng Việt để tìm.</p>
      <GenshinVocabTable rows={rows} tagHead="Có trong"
        extra={<select className="gvsel" value={ls} onChange={(e) => setLs(+e.target.value)}>
          <option value={0}>Tất cả các bài</option>
          {B.lessons.map((l) => <option key={l.n} value={l.n}>Bài {l.n} · {l.vi}</option>)}
        </select>} />
    </>
  );
}
