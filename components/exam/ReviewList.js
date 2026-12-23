"use client";
// 📘 Ôn thi – chuẩn bị trước thi: danh sách bài ôn (tổng hợp kiến thức luyện đề), dùng ở /de-thi và /de-thi/on-thi
import { useEffect, useState } from "react";
import Link from "next/link";
import { TRACKS } from "@/lib/chuyenmon";
import { sfx } from "@/lib/sfx";

export const REVIEW_INDEX = "/exams/on-thi.json";
// tên ngắn cho nút bài ôn
const short = (r) => (/ngu-phap$/.test(r.id) ? "Ngữ pháp" : /chu-han/.test(r.id) ? "Chữ Hán & từ vựng" : /meo-lam-bai$/.test(r.id) ? "Mẹo làm bài" : /cau-truc/.test(r.id) ? "Cấu trúc đề & cách tính điểm" : r.vi.replace(/^N\d\s*[–-]\s*/, ""));

export function ReviewCards({ limit }) {
  const [list, setList] = useState(undefined);
  useEffect(() => { fetch(REVIEW_INDEX).then((r) => (r.ok ? r.json() : [])).catch(() => null).then(setList); }, []);
  if (list === undefined) return <p className="hint" style={{ textAlign: "center" }}>Đang tải…</p>;
  if (!list?.length) return <p className="panel lbsec exempty">Chưa có bài ôn nào. Bài ôn sẽ được tổng hợp từ sách luyện đề khi có tài liệu.</p>;
  const xs = limit ? list.slice(0, limit) : list;
  // gom theo cấp: Chung → N5 → … → N1; mỗi bài một nút gọn (giới thiệu hiện khi rê chuột)
  const ORDER = ["", "N5", "N4", "N3", "N2", "N1"];
  const groups = ORDER.map((lv) => [lv, xs.filter((x) => !x.cat && (x.level || "") === lv)]).filter(([, g]) => g.length);
  const pro = TRACKS.map((t) => [t, list.filter((x) => x.cat === t.cat)]).filter(([, g]) => g.length);
  return (
    <>
    {!!pro.length && !limit && <>
      <h2 className="a22th" id="nghe"><span>🧰 Ôn thi nghề</span></h2>
      <p className="hint">Mỗi nghề có đủ từ vựng, ngữ pháp, đọc hiểu, nghe hiểu và tình huống. Cuối mỗi trang có câu làm thử kèm lời giải.</p>
      <div className="exrevgroups">
        {pro.map(([t, g]) => (
          <div key={t.id} className="panel exrevgrp">
            <span className="exrevlv">{t.ico} {g[0].level}</span>
            <div className="exrevitems">
              {g.map((x) => <Link key={x.id} href={`/de-thi/on-thi/${x.id}`} className="exrevchip" title={x.intro} onClick={() => sfx.page()}>{x.ico} {x.vi.replace(/^[^:]+: (.)/, (_, c) => c.toUpperCase())}</Link>)}
              <Link href={`/de-thi/nghe?nghe=${t.cat}`} className="exrevchip sub" onClick={() => sfx.page()}>📝 Làm đề</Link>
            </div>
          </div>
        ))}
      </div>
      <h2 className="a22th"><span>🎓 Ôn thi JLPT</span></h2>
    </>}
    <div className="exrevgroups">
      {groups.map(([lv, g]) => (
        <div key={lv || "all"} className="panel exrevgrp">
          <span className="exrevlv">{lv || "Chung"}</span>
          <div className="exrevitems">
            {g.map((x) => (
              <Link key={x.id} href={`/de-thi/on-thi/${x.id}`} className="exrevchip" title={x.intro || x.vi} onClick={() => sfx.page()}>
                {x.ico} {short(x)}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
    </>
  );
}

export default function ReviewList() {
  return (
    <>
      <Link href="/de-thi" className="back" onClick={() => sfx.page()}>‹ Luyện đề thi</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <p style={{ letterSpacing: 3, margin: "0 0 6px" }} className="jpt">試験対策 · ÔN THI</p>
        <h1>📘 Ôn Thi – Chuẩn Bị Trước Thi</h1>
        <p>Ôn thi nghề (chăm sóc, an toàn, IT) và ôn thi JLPT: từ vựng, ngữ pháp, đọc, nghe, mẹo làm bài. Ví dụ có furigana, Latinh, dịch, tách từ</p>
        <div className="orn"><span /></div>
      </div>
      <ReviewCards />
    </>
  );
}
