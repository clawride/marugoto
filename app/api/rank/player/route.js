import { store } from "@/lib/store";
import { ALL_BOARDS, boardRunsOf } from "@/lib/boards";
import { activityTotal, rankActivity } from "@/lib/rankActivity";

export const dynamic = "force-dynamic";
export async function GET(req) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return new Response(null,{status:400});
  if (!store) return new Response(null,{status:503});
  const scores = (await store.rankScores(id)).filter(r=>ALL_BOARDS.has(r.board));
  if (!scores.length) return new Response(null,{status:404});
  const total = Number(scores.find(r=>r.board==="overall")?.score ?? 0);
  const snapshot = await store.getKV("rank-stats:"+id);
  let rows = snapshot?.score === total ? snapshot.rows : null;
  let attempts = rows ? snapshot.runsByBoard || {} : {};
  if (!rows) {
    const save = await store.getSave(id);
    const fallback = save?.data && rankActivity(save.data);
    if (save?.data) attempts = boardRunsOf(save.data,scores.map(r=>r.board));
    if (fallback && activityTotal(fallback) === total) rows = fallback;
  }
  const records = scores.filter(r=>r.board!=="overall").map(r=>({board:r.board,score:Number(r.score),attempts:attempts[r.board] || null}));
  return Response.json({total,rows,records},{headers:{"Cache-Control":"no-store"}});
}
