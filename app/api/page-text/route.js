import { store } from "@/lib/store";
import { correctablePath, publicCorrections } from "@/lib/pageCorrections";
import { hiddenPage } from "@/lib/content";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const path = new URL(req.url).searchParams.get("path");
  if (!correctablePath(path)) return new Response(null, {status:400});
  const row = await store?.getKV("page-text:"+path);
  const hidden = row?.entries?.length && hiddenPage((await store.getKV("content"))?.pages || {},path);
  return Response.json({entries:hidden ? [] : publicCorrections(row)}, {headers:{"Cache-Control":"no-store"}});
}
