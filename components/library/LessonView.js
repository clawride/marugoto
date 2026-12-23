"use client";
import KaigoText from "./KaigoText";
import practiceReadings from "@/data/readings/kaigo-romaji-practice.json";
import Rom from "@/components/Rom";
// 📚 Một bài trong Thư viện sách: tình huống · các mẫu câu chính (giải thích + ví dụ) · hội thoại luyện đọc · cách nói tương tự · từ vựng · mẹo
// Dữ liệu: public/library/<sách>/<bài>.json (scripts/build-library.mjs)
import { useEffect, useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/Game";
import GenshinVocabTable from "@/components/GenshinVocab";
import Sentence, { ViewBar, say } from "@/components/library/Sentence";
import { speakLines, stopSpeak } from "@/lib/tts";
import { bookById, lessonUrl, lessonName } from "@/lib/library";
import { sfx } from "@/lib/sfx";
import ExamFor from "@/components/library/ExamFor";
import Practice from "@/components/library/Practice";
import { Block } from "@/components/library/ExtraView";
import { PASS, practiceOf, saveScore } from "@/lib/chuyenmon";

const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE === "1";
const CIRCLED = "⓪①②③④⑤⑥⑦⑧⑨⑩";

export function useLibJson(url) {
  const [D, setD] = useState(undefined); // undefined = đang tải · null = lỗi
  useEffect(() => {
    let on = true; setD(undefined);
    fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((d) => on && setD(d));
    return () => { on = false; };
  }, [url]);
  return D;
}

// nghĩa + từ tiếng Anh (bỏ nếu nghĩa đã ghi sẵn từ đó trong ngoặc)
export const meaning = (v) => (v.en && !v.vi.toLowerCase().includes(v.en.toLowerCase().split(/[ /]/)[0]) ? `${v.vi} (${v.en})` : v.vi);
export const vocabRows = (list) => (list || []).map((v) => ({ w: v.w, r: v.r || v.w, ro: v.ro, m: meaning(v), tags: [] }));

function Dialog({ d }) {
  const [on, setOn] = useState(-1);
  const play = async () => {
    if (on >= 0) { stopSpeak(); setOn(-1); return; }
    const sps = [...new Set(d.lines.map((l) => l.sp))];
    setOn(0);
    await speakLines(d.lines.map((l) => ({ t: l.jp, sp: l.sp, g: sps.indexOf(l.sp) % 2 ? "m" : "f" })), { rate: 0.9, onLine: (i) => setOn(i) });
    setOn(-1);
  };
  useEffect(() => () => stopSpeak(), []);
  return (
    <div className="lbdialog">
      <div className="lbdhead">
        <div><b>{d.title}</b>{d.setting && <small>{d.setting}</small>}</div>
        <button className="chip sm" onClick={play}>{on >= 0 ? "⏹ Dừng" : "▶ Nghe cả đoạn"}</button>
      </div>
      {d.lines.map((l, i) => <div key={i} className={on === i ? "lbcur" : ""}><Sentence s={l} speaker={l.sp} /></div>)}
    </div>
  );
}

export default function LessonView({ bookId, n, children }) {
  const B = bookById(bookId);
  const meta = B?.lessons.find((l) => l.n === n);
  const L = useLibJson(lessonUrl(bookId, n));
  const { S, update } = useGame();
  if (!B || !meta) return <p style={{ marginTop: 40 }}>Không tìm thấy bài. <Link href="/thu-vien">Về Thư viện</Link></p>;
  const annotate = text => bookId === "kaigo-jiko" ? <KaigoText text={text} readings={practiceReadings} /> : text;
  const done = !!S?.lib?.[bookId]?.[n];
  const prev = B.lessons.find((l) => l.n === n - 1), next = B.lessons.find((l) => l.n === n + 1);
  const toggleDone = () => { update((s) => { s.lib ||= {}; s.lib[bookId] ||= {}; if (done) delete s.lib[bookId][n]; else s.lib[bookId][n] = Date.now(); }); sfx.click(); };

  return (
    <>
      <Link href={`/thu-vien/${bookId}`} className="back" onClick={() => sfx.page()}>‹ {annotate(B.title)}</Link>
      <div className="pagehead lbhead" style={{ marginTop: 10 }}>
        <p style={{ letterSpacing: 2, margin: "0 0 6px" }}>{annotate(lessonName(B, n))} · BÀI {n} · sách tr. {meta.page}–{meta.endPage ?? (next ? next.page - 1 : meta.page + 10)}</p>
        <h1 className="jpt">{meta.jp}</h1>
        <p className="lbro" style={{ margin: "6px 0 0" }}>{meta.ro}</p>
        <p>{meta.vi}</p>
        <div className="orn"><span /></div>
      </div>

      {children}
      {children && <h2 id="luyen-tap" className="a22th">Luyện tiếng Nhật theo chương</h2>}
      <div className="lbbar">
        <ViewBar />
        <nav className="lbjump" aria-label="Mục trong bài">
          {[["tinh-huong", "🎬 Tình huống", 1], ["theo-sach", "📗 Đầy đủ theo sách", L?.full?.length], ["kien-thuc", "📖 Kiến thức", L?.know?.length], ["chi-tiet", "📌 Chi tiết", L?.facts?.length], ["thuat-ngu", "🔑 Thuật ngữ", L?.terms?.length], ["mau-cau", "📐 Mẫu câu", 1], ["hoi-thoai", "💬 Hội thoại", L?.dialog?.lines?.length], ["cach-noi", "🗣 Cách nói", L?.phrases?.length], ["tu-vung", "📝 Từ vựng", 1], ["thao-luan", "🤔 Thảo luận", L?.discuss?.length], ["meo", "💡 Mẹo", L?.tips?.length], ["bai-tap", "🎯 Luyện tập", 1]]
            .filter((x) => !L || x[2]).map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
        </nav>
      </div>

      {L === undefined && <p className="hint" style={{ textAlign: "center" }}>Đang tải bài…</p>}
      {L === null && <p className="panel lbsec" style={{ textAlign: "center" }}>Không tải được bài này. Hãy kiểm tra mạng rồi tải lại trang.</p>}
      {L && <>
        <section className="panel lbsec" id="tinh-huong">
          <h2>{B.sceneHead || "🎬 Tình huống trong sách"}</h2>
          <p>{annotate(L.scene)}</p>
          {!!L.people?.length && <div className="lbpeople">{L.people.map((p, i) => <span key={i} className="lbperson"><b className="jpt">{p.name}</b> {p.ro && <i>{p.ro}</i>} — {p.role}</span>)}</div>}
          {!!L.goals?.length && <><h3>🎯 Sau bài này bạn có thể</h3><ul>{L.goals.map((g, i) => <li key={i}>{annotate(g)}</li>)}</ul></>}
        </section>

        {!!L.full?.length && (
          <section className="lbfull" id="theo-sach">
            <h2 className="a22th">📗 Nội dung đầy đủ theo sách</h2>
            <p className="hint">Đi theo đúng thứ tự và số trang của sách, diễn giải lại bằng tiếng Việt. Có thêm ghi chú ở chỗ quy định đã thay đổi.</p>
            {L.full.length > 1 && <ol className="panel lbsec lbfulltoc">{L.full.map((s, i) => <li key={i}><a href={`#muc-${i + 1}`}><span className="jpt">{s.jp}</span> {s.vi} <small>tr. {s.p}</small></a></li>)}</ol>}
            {L.full.map((s, i) => (
              <div key={i} id={`muc-${i + 1}`} className="lbfs">
                <h3><small>{s.no} · tr. {s.p}</small><span className="jpt">{s.jp}</span> {s.vi}</h3>
                {!!s.key?.length && (
                  <details className="lbkey"><summary>🔤 Cách đọc {s.key.length} từ khóa của mục này</summary>
                    <div>{s.key.map((k, j) => <button key={j} className="lbkw" onClick={() => say(k.r.split("（")[0])} title="Bấm để nghe"><b className="jpt">{k.w}</b>{k.r !== k.w && <span className="jpt">{k.r}</span>}<i>{k.ro}</i></button>)}</div>
                  </details>
                )}
                {s.blocks.map((b, j) => <Block key={j} b={b} />)}
              </div>
            ))}
          </section>
        )}

        {!!L.know?.length && (
          <section className="panel lbsec" id="kien-thuc">
            <h2>📖 Kiến thức nền <small>chủ đề của bài đọc trong sách, giải thích ngắn</small></h2>
            {L.know.map((p, i) => <p key={i}>{annotate(p)}</p>)}
          </section>
        )}

        {!!L.facts?.length && (
          <section className="panel lbsec" id="chi-tiet">
            <h2>📌 Chi tiết trong sách <small>số liệu, chú thích hình và bảng</small></h2>
            <ul>{L.facts.map((f, i) => <li key={i}>{f.vi} <small className="lbfact"><span className="jpt">{f.jp}</span> (tr. {f.p})</small></li>)}</ul>
          </section>
        )}

        {!!L.terms?.length && (
          <section className="panel lbsec" id="thuat-ngu">
            <h2>{B.termsHead || "🔑 Thuật ngữ IT trọng tâm"}</h2>
            <div className="lbterms">
              {L.terms.map((t, i) => (
                <div key={i} className="lbterm">
                  <button className="lbcell jpt" onClick={() => say(t.r || t.w)} title="Bấm để nghe"><b>{t.w}</b></button>
                  {t.r && t.r !== t.w && <span className="jpt lbwr"> {t.r}</span>} <i className={bookId === "kaigo-jiko" ? "lbromaji" : "lbro"}>{t.ro}</i>{t.en && <em> · {t.en}</em>}
                  <p>{t.vi}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="lbsec2" id="mau-cau">
          <h2 className="a22th"><span>📐 {L.grammar.length} mẫu câu chính</span> <small>{B.patternsSub || "Mẫu câu trọng tâm của bài"}</small></h2>
          {L.grammar.map((g) => (
            <article key={g.no} className="panel lbgram">
              <div className="lbgp">
                <span className="lbgno">{CIRCLED[g.no] || g.no}</span>
                <div>
                  <b className="jpt">{g.p}</b>
                  <div className="lbro">{g.ro}</div>
                  <div className="lbvi">{g.vi}</div>
                </div>
                <button className="lbspk" onClick={() => say(g.p.replace(/〇〇|○○/g, "まるまる"))} aria-label="Nghe mẫu câu">🔊</button>
              </div>
              <dl className="lbgdl">
                <dt>Cấu tạo</dt><dd className="jpt">{annotate(g.form)}</dd>
                <dt>Cách dùng</dt><dd>{annotate(g.use)}</dd>
                {!!g.notes?.length && <><dt>Lưu ý</dt><dd><ul>{g.notes.map((x, i) => <li key={i}>{annotate(x)}</li>)}</ul></dd></>}
              </dl>
              <div className="lbexs">
                <h4>Ví dụ</h4>
                {g.ex.map((s, i) => <Sentence key={i} s={s} no={i + 1} />)}
              </div>
            </article>
          ))}
        </section>

        {L.dialog?.lines?.length > 0 && (
          <section className="panel lbsec" id="hoi-thoai">
            <h2>💬 Hội thoại luyện đọc <small>dùng lại các mẫu câu của bài</small></h2>
            <Dialog d={L.dialog} />
          </section>
        )}

        {!!L.phrases?.length && (
          <section className="panel lbsec" id="cach-noi">
            <h2>🗣 Cách nói tương tự</h2>
            {L.phrases.map((p, i) => (
              <div key={i} className="lbphr">
                <h3>{p.h}</h3>
                {p.items.map((s, j) => <Sentence key={j} s={s} />)}
              </div>
            ))}
          </section>
        )}

        {!!L.discuss?.length && (
          <section className="panel lbsec" id="thao-luan">
            <h2>🤔 Câu hỏi thảo luận <small>tự trả lời bằng tiếng Nhật</small></h2>
            <ol>{L.discuss.map((q, i) => <li key={i}>{typeof q === "string" ? annotate(q) : <><span className="jpt">{q.jp}</span><Rom text={q.jp} /><small className="lbvi">{q.vi}</small></>}</li>)}</ol>
          </section>
        )}

        <section className="lbsec2" id="tu-vung">
          <h2 className="a22th"><span>📝 Từ vựng</span> <small>{L.vocab.length} từ · bấm 🔊 để nghe</small></h2>
          <GenshinVocabTable rows={vocabRows(L.vocab)} tagHead={null} />
        </section>

        {!!L.tips?.length && (
          <section className="panel lbsec" id="meo">
            <h2>{B.tipsHead || "💡 Mẹo công sở Nhật"}</h2>
            <ul>{L.tips.map((t, i) => <li key={i}>{annotate(t)}</li>)}</ul>
          </section>
        )}

        <section className="panel lbsec" id="bai-tap">
          <h2>🎯 Luyện tập <small>10 câu, đạt {PASS}% thì bài được đánh dấu đã học</small></h2>
          <Practice load={async () => [L]} n={10} best={practiceOf(S, { book: bookId, n })}
            onDone={(pct) => update((s) => { saveScore(s, "p", `${bookId}:${n}`, pct); if (pct >= PASS) { s.lib ||= {}; s.lib[bookId] ||= {}; s.lib[bookId][n] ||= Date.now(); } })} />
        </section>

        <ExamFor book={bookId} id={n} />

        {!OFFLINE && (
          <p className="panel lbsec lbtip">🔍 Đang đọc hội thoại trong sách giấy mà gặp câu khó? Dán câu đó vào <Link href="/thu-vien/phan-tich">Đọc &amp; Phân tích</Link> để xem furigana, phiên âm, nghĩa từng từ và ngữ pháp.</p>
        )}

        <div className="lbfoot">
          {prev ? <Link href={`/thu-vien/${bookId}/${prev.n}`} className="chip dk" onClick={() => sfx.page()}>‹ Bài {prev.n}</Link> : <span />}
          <button className={`gbtn sm ${done ? "" : "tri"}`} onClick={toggleDone}><span className="c" />{done ? "✓ Đã học xong bài này" : "Đánh dấu đã học"}</button>
          {next ? <Link href={`/thu-vien/${bookId}/${next.n}`} className="chip dk" onClick={() => sfx.page()}>Bài {next.n} ›</Link> : <span />}
        </div>
      </>}
    </>
  );
}
