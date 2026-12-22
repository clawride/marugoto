"use client";
// Ôn nhanh một chặng (20 câu). Bài thi nằm ở khu Luyện đề thi.
import Link from "next/link";
import { useGame } from "@/components/Game";
import Practice from "@/components/library/Practice";
import { trackById, testOf, saveScore, passed, PASS } from "@/lib/chuyenmon";
import { lessonUrl } from "@/lib/library";

const get = ({ book, n }) => fetch(lessonUrl(book, n)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

export default function TrackTest({ id, test }) {
  const T = trackById(id), stage = T.stages[+test - 1], last = +test === T.stages.length;
  const { S, update } = useGame();
  const back = `/thu-vien/chuong-trinh/${id}`, r = testOf(S, T, test);
  return (
    <>
      <Link href={back} className="back">‹ {T.name}</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <h1>Ôn nhanh chặng {test}</h1>
        <p>{stage.vi}</p>
        <div className="orn"><span /></div>
      </div>
      <section className="panel lbsec">
        <p>20 câu về từ vựng, cách đọc, nghe, điền từ và xếp câu. Cần {PASS}% để đạt. Mỗi lần làm là một đề khác, hệ thống giữ điểm cao nhất.</p>
        {S && <Practice load={() => Promise.all(stage.items.map(get))} n={20} best={r} startLabel="Bắt đầu ôn" onDone={(pct) => update((s) => saveScore(s, "s", `${id}:${test}`, pct))}>
          <p className="lbqnext"><Link className="chip" href={back}>Về lộ trình</Link>{passed(r) && <Link className="chip" href={last ? `${back}#thi-gi` : `${back}#chang-${+test + 1}`}>{last ? "Xem đề thi" : `Sang chặng ${+test + 1}`}</Link>}</p>
        </Practice>}
      </section>
    </>
  );
}
