"use client";
// Các chương trình học theo chuyên môn (cat: chỉ hiện chương trình của một khu sách)
import Link from "next/link";
import { useGame } from "@/components/Game";
import Y from "@/components/library/Yomi";
import { TRACKS, lessonsOf, isDone, testOf, passed } from "@/lib/chuyenmon";
import { sfx } from "@/lib/sfx";

export default function Tracks({ cat }) {
  const { S } = useGame();
  return (
    <nav className="lbcats" aria-label="Chương trình học theo chuyên môn">
      {TRACKS.filter((t) => !cat || t.cat === cat).map((T) => {
        const all = lessonsOf(T), done = all.filter((x) => isDone(S, x)).length, ok = T.stages.filter((_, i) => passed(testOf(S, T, i + 1))).length;
        return (
          <Link key={T.id} href={`/thu-vien/chuong-trinh/${T.id}`} className="panel lbcat" style={{ "--c": T.color }} onClick={() => sfx.page()}>
            <span aria-hidden="true">{T.ico}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{T.name}</b> <small className="jpt"><Y t={T.jp} tap={false} /></small>
              <p><Y t={T.desc} tap={false} /></p>
              <div className="bar"><i style={{ width: `${Math.round((done / all.length) * 100)}%` }} /></div>
              <p>{T.stages.length} chặng · đã học {done}/{all.length} bài · đạt {ok}/{T.stages.length} bài kiểm tra</p>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
