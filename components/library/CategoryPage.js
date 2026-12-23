"use client";
// 📚 Một khu sách riêng trong Thư viện: /thu-vien/it, /thu-vien/dieu-duong
import Link from "next/link";
import Shelf from "@/components/library/Shelf";
import ExamFor from "@/components/library/ExamFor";
import Tracks from "@/components/library/Tracks";
import Y from "@/components/library/Yomi";
import { catById } from "@/lib/library";
import { sfx } from "@/lib/sfx";

export default function CategoryPage({ cat }) {
  const C = catById(cat);
  return (
    <>
      <Link href="/thu-vien" className="back" onClick={() => sfx.page()}>‹ Thư viện sách</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <p style={{ letterSpacing: 3, margin: "0 0 6px" }} className="jpt"><Y t={"図書館"} tap={false} /> · <Y t={C.jp} tap={false} /></p>
        <h1>{C.ico} {C.name}</h1>
        <p><Y t={C.desc} tap={false} /></p>
        <div className="orn"><span /></div>
      </div>
      <h2 className="a22th"><span>🎯 Chương trình học</span> <small>học theo chặng, rồi sang luyện đề</small></h2>
      <Tracks cat={cat} />
      <h2 className="a22th"><span>📚 Sách</span></h2>
      <Shelf cat={cat} />
      <ExamFor cat={cat} head="📝 Học xong thì thi gì" />
      <p className="hint lbnote">
        Muốn đọc một đoạn bất kỳ trong sách giấy? Dán vào <Link href="/thu-vien/phan-tich" style={{ textDecoration: "underline" }}>Đọc &amp; Phân tích</Link> để xem furigana, phiên âm, nghĩa từng từ và ngữ pháp.
      </p>
    </>
  );
}
