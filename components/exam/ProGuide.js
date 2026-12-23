"use client";
// Khu đề chuyên môn: "thi gì thì học gì" và so với kỳ thi thật
import Link from "next/link";
import { trackOf } from "@/lib/chuyenmon";
import { LearnRefs } from "@/components/exam/ExplainPro";
import { sfx } from "@/lib/sfx";

const REAL = {
  "nghe-kaigo-01": { name: "介護技能・介護日本語・介護福祉士", url: "https://www.mhlw.go.jp/stf/newpage_000117702.html", rows: [["Kỹ năng 特定技能", "45 câu, 60 phút, đỗ từ 60%", "Phần 1: 45 câu, 60 phút"], ["Tiếng Nhật 特定技能", "15 câu, 30 phút, đỗ từ 73%", "Phần 2: 15 câu, 30 phút"], ["Đọc hiểu, nghe hiểu", "Không có phần nghe riêng", "Phần 3 và 4: mỗi phần 12 câu, luyện thêm cho công việc"], ["Thi quốc gia 介護福祉士", "125 câu, 220 phút, chọn 1 trong 5. Khoảng 60% tổng điểm và nhóm môn nào cũng phải có điểm", "Phần 5 đến 7: A 60 câu, B 45 câu, C 20 câu. Câu ngắn và dễ hơn đề thật"], ["Mức đỗ", "Mỗi kỳ thi tính riêng", "Từ 60% tổng cả 7 phần. Xem điểm từng phần để biết mạnh yếu"]] },
  "nghe-an-toan-01": { name: "建設分野特定技能１号（学科）", url: "https://jac-skill.or.jp/exam/", rows: [["Số câu, thời gian", "30 câu, 60 phút", "54 câu, 120 phút: phần gốc 30 câu, thêm đọc hiểu 12 câu và nghe hiểu 12 câu"], ["Dạng câu", "Đúng/sai và chọn 1 trong 2 đến 4", "Đúng/sai và chọn 1 trong 4"], ["Mức đỗ", "Từ 65%", "Từ 65% tính trên cả ba phần"], ["Nghe", "Không có phần nghe riêng", "Có, dạng câu theo kiểu JLPT"], ["Nội dung", "Luật, loại công trình, thuật ngữ, vật liệu, máy móc và an toàn", "Chỉ phần an toàn. Phạm vi rộng hơn có ở tab Xây dựng: lý thuyết"], ["Thi thực hành", "Có, 20 câu trong 40 phút", "Có ở tab Xây dựng: thực hành"]] },
  "nghe-xay-dung-hoc-01": { name: "建設分野特定技能１号（学科）", url: "https://jac-skill.or.jp/exam/", rows: [["Số câu, thời gian", "30 câu, 60 phút", "30 câu, 60 phút"], ["Dạng câu", "Đúng/sai và chọn 1 trong 2 đến 4", "Chọn 1 trong 4"], ["Mức đỗ", "Từ 65%", "Từ 65%"], ["Phạm vi", "Giáo trình JAC chương 1 đến 4", "Câu tự soạn theo phạm vi đó"], ["Ngôn ngữ", "Tiếng Nhật, có furigana", "Tiếng Nhật, dịch sau khi trả lời"]] },
  "nghe-xay-dung-thuc-01": { name: "建設分野特定技能１号（実技）", url: "https://jac-skill.or.jp/exam/", rows: [["Số câu, thời gian", "20 câu, 40 phút", "20 câu, 40 phút"], ["Cách thi", "Trên máy tính, có ảnh thật", "Có hình minh họa vẽ bằng máy tính"], ["Mức đỗ", "Từ 65%", "Từ 65%"], ["Phạm vi", "Giáo trình JAC chương 5 đến 7, khối 建築 (xây nhà)", "Câu tự soạn theo phạm vi khối 建築"], ["Khối khác", "Còn có 土木 và ライフライン・設備", "Chưa có"]] },
  "nghe-it-01": { name: null, note: "Đề tự soạn 44 câu trong 100 phút: xử lý tình huống với khách Nhật 20 câu, đọc hiểu 12 câu, nghe hiểu 12 câu, không mô phỏng một kỳ thi quốc gia. Nếu cần chứng chỉ, hãy xem ITパスポート hoặc 基本情報技術者試験.", url: "https://www.ipa.go.jp/shiken/" },
};

// một đề: học gì cho từng phần
export function StudyPlan({ x }) {
  const T = trackOf(x.cat);
  const parts = x.learn.map((p, i) => <div key={i} className="xppart"><b>{p.vi} <small className="jpt">{p.jp} · {p.n} câu</small></b><LearnRefs refs={p.refs} label="Học:" /></div>);
  return (
    <div className="xpplan">
      {x.learn.length > 12 ? <details><summary className="chip">Xem bài nên học cho {x.learn.length} mục</summary>{parts}</details> : parts}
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
export default function ProGuide({ list, reviews }) {
  const cats = new Set(list.map((x) => x.cat)), rv = (reviews || []).filter((r) => r.cat && cats.has(r.cat));
  return (
    <>
    {!!rv.length && <div className="exrevbar"><span className="exrevh">📘 Ôn trước khi thi</span>{rv.map((r) => <Link key={r.id} href={`/de-thi/on-thi/${r.id}`} className="exrevchip" onClick={() => sfx.page()}>{r.ico} {r.vi.replace(/^[^:]+: (.)/, (_, c) => c.toUpperCase())}</Link>)}</div>}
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
      {list[0]?.id.startsWith("nghe-kaigo") && <p className="hint lbnote">Đề dài 209 câu. Bài làm được lưu trên máy này, bạn có thể nghỉ giữa các phần rồi quay lại làm tiếp. Câu hỏi tự soạn, chưa được người có chứng chỉ duyệt.</p>}
    </section>
    </>
  );
}
