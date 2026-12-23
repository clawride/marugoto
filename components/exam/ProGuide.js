"use client";
// Khu đề chuyên môn: "thi gì thì học gì" và so với kỳ thi thật
import Link from "next/link";
import { trackOf } from "@/lib/chuyenmon";
import { LearnRefs } from "@/components/exam/ExplainPro";
import { sfx } from "@/lib/sfx";

const REAL = {
  "nghe-kaigo-01": { name: "介護技能評価試験", url: "https://www.mhlw.go.jp/stf/newpage_000117702.html", rows: [["Số câu, thời gian", "45 câu, 60 phút", "45 câu, 60 phút"], ["Chia phần", "10 + 6 + 4 + 20 + 5 (thực hành)", "Giống"], ["Dạng câu", "Chọn 1 trong 4, nhiều câu tình huống", "Giống"], ["Mức đỗ", "Từ 60%", "Từ 60%"], ["Ngôn ngữ", "Có thể chọn thi bằng ngôn ngữ của nước mình", "Tiếng Nhật, dịch sau khi trả lời"]] },
  "nghe-kaigo-nihongo-01": { name: "介護日本語評価試験", url: "https://www.mhlw.go.jp/stf/newpage_000117702.html", rows: [["Số câu, thời gian", "15 câu, 30 phút", "15 câu, 30 phút"], ["Chia phần", "Từ ngữ 5, hội thoại và bắt chuyện 5, văn bản 5", "Giống"], ["Mức đỗ", "Từ 73%", "Từ 73%"]] },
  "nghe-an-toan-01": { name: "建設分野特定技能１号（学科）", url: "https://jac-skill.or.jp/exam/", rows: [["Số câu, thời gian", "30 câu, 60 phút", "30 câu, 60 phút"], ["Dạng câu", "Đúng/sai và chọn 1 trong 2 đến 4", "Đúng/sai và chọn 1 trong 4"], ["Mức đỗ", "Từ 65%", "Từ 65%"], ["Nội dung", "Luật, loại công trình, vật liệu, máy móc và an toàn", "Chỉ phần an toàn. Cần học thêm giáo trình của JAC"], ["Thi thực hành", "Có, 20 câu trong 40 phút", "Chưa có"]] },
  ...Object.fromEntries(["kaigo", "an-toan", "it"].map((k) => [`nghe-${k}-doc-01`, { note: "Đề tự soạn: 4 bài đọc (12 câu) và 12 câu nghe. Đọc giấy tờ và nghe trao đổi là việc phải làm hằng ngày khi đi làm. Dạng câu nghe giống JLPT (課題理解, ポイント理解, 発話表現), không mô phỏng một kỳ thi nghề cụ thể." }])),
  "nghe-it-01": { name: null, note: "Đề tự soạn để luyện xử lý tình huống với khách Nhật, không mô phỏng một kỳ thi quốc gia. Nếu cần chứng chỉ, hãy xem ITパスポート hoặc 基本情報技術者試験.", url: "https://www.ipa.go.jp/shiken/" },
};

// một đề: học gì cho từng phần
export function StudyPlan({ x }) {
  const T = trackOf(x.cat);
  return (
    <div className="xpplan">
      {x.learn.map((p, i) => <div key={i} className="xppart"><b>{p.vi} <small className="jpt">{p.jp} · {p.n} câu</small></b><LearnRefs refs={p.refs} label="Học:" /></div>)}
      {T && <p><Link className="chip" href={`/thu-vien/chuong-trinh/${T.id}`} onClick={() => sfx.page()}>{T.ico} Học theo lộ trình {T.name}</Link></p>}
    </div>
  );
}
export function RealCompare({ id }) {
  const R = REAL[id];
  if (!R) return null;
  return (
    <>
      {R.rows ? <div className="gvscroll"><table className="vnvocab extab"><thead><tr><th></th><th>Đề thật <small className="jpt">{R.name}</small></th><th>Đề ở đây</th></tr></thead>
        <tbody>{R.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div> : <p>{R.note}</p>}
      {R.url && <p><a href={R.url} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>Trang chính thức của kỳ thi</a></p>}
    </>
  );
}
export default function ProGuide({ list }) {
  return (
    <section className="homesec">
      <h2 className="a22th"><span>📚 Thi gì thì học gì</span></h2>
      {list.map((x) => (
        <article key={x.id} className="panel lbsec">
          <h3 style={{ marginTop: 0 }}>{x.title}</h3>
          <StudyPlan x={x} />
          <h4>So với đề thật</h4>
          <RealCompare id={x.id} />
        </article>
      ))}
      {list[0]?.id.startsWith("nghe-kaigo") && !/-doc-/.test(list[0].id) && <p className="hint lbnote">Kỳ thi quốc gia 介護福祉士 (125 câu, 5 lựa chọn) khó hơn hai đề này. Trang chưa có đề đầy đủ của kỳ thi đó.</p>}
    </section>
  );
}
