"use client";
// 📚 Thư viện sách: các khu sách (Tiếng Nhật IT, Tiếng Nhật Điều dưỡng…) + công cụ Đọc & Phân tích
import Y from "@/components/library/Yomi";
import Link from "next/link";
import Shelf from "@/components/library/Shelf";
import Tracks from "@/components/library/Tracks";
import { CATEGORIES } from "@/lib/library";
import { sfx } from "@/lib/sfx";

const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE === "1";

export default function LibraryHome() {
  return (
    <>
      <Link href="/" className="back" onClick={() => sfx.page()}>‹ Trang chủ</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <p style={{ letterSpacing: 3, margin: "0 0 6px" }}><Y t="図書館" tap={false} /> · THƯ VIỆN SÁCH</p>
        <h1>📚 Thư Viện Sách</h1>
        <p>Sổ tay đọc sách tiếng Nhật chuyên ngành: mẫu câu, ví dụ có furigana, phiên âm Latinh, dịch tiếng Việt, tách từ và giải thích ngữ pháp</p>
        <div className="orn"><span /></div>
      </div>

      <nav className="lbcats" aria-label="Các khu sách">
        {CATEGORIES.map((c) => (
          <Link key={c.id} href={`/thu-vien/${c.id}`} className="panel lbcat" style={{ "--c": c.color }} onClick={() => sfx.page()}>
            <span aria-hidden="true">{c.ico}</span>
            <div><b>{c.name}</b> <small className="jpt"><Y t={c.jp} tap={false} /></small><p><Y t={c.desc} tap={false} /></p></div>
          </Link>
        ))}
      </nav>

      <section className="homesec">
        <h2 className="a22th"><span>🎯 Chương trình học theo chuyên môn</span> <small>lộ trình theo nghề, có bài luyện và kiểm tra</small></h2>
        <Tracks />
      </section>

      {CATEGORIES.map((c) => (
        <section key={c.id} className="homesec lbcatsec" id={c.id} style={{ "--el": `rgb(${c.color})` }}>
          <h2 className="a22th"><span>{c.ico} {c.name}</span> <small><Y t={c.sub} tap={false} /></small> <Link href={`/thu-vien/${c.id}`} className="lbmorelink" onClick={() => sfx.page()}>Xem riêng khu này ›</Link></h2>
          <Shelf cat={c.id} />
        </section>
      ))}

      {!OFFLINE && (
        <Link href="/thu-vien/phan-tich" className="panel lbtool" onClick={() => sfx.page()}>
          <span className="lbtoolico" aria-hidden="true">🔍</span>
          <div>
            <h3>Đọc &amp; Phân Tích <small className="jpt">文章分析</small></h3>
            <p>Dán một đoạn tiếng Nhật bất kỳ (trong sách bạn đang đọc, email, tài liệu, sổ ghi chép chăm sóc…) → tự thêm furigana, phiên âm Latinh, dịch tiếng Việt, tách từ và giải thích ngữ pháp từng câu.</p>
          </div>
        </Link>
      )}

      <p className="hint lbnote">
        Các sổ tay tiếng Nhật chuyên ngành có mẫu câu, giải thích và ví dụ luyện tập. Riêng cẩm nang của Tài Kaigo có bản đọc theo trang và PDF nguyên bản.
      </p>
    </>
  );
}
