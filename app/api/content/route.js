import { readPublishedContent } from "@/lib/publishedContent";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await readPublishedContent(), { headers: { "Cache-Control": "no-store" } });
}
