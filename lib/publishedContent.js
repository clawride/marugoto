import { unstable_cache } from "next/cache";
import { store } from "@/lib/store";

export const CONTENT_TAG = "published-learning-content";
export async function readPublishedContent() {
  const data = await store?.getKV("content");
  return { pages: data?.pages || {}, rev: data?.rev ?? null };
}
export const cachedPublishedContent = unstable_cache(readPublishedContent, [CONTENT_TAG], {
  tags: [CONTENT_TAG], revalidate: 60,
});
