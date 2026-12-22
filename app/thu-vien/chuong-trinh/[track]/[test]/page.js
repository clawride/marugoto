import { notFound } from "next/navigation";
import TrackTest from "@/components/library/TrackTest";
import { TRACKS, trackById } from "@/lib/chuyenmon";
export const generateStaticParams = () => TRACKS.flatMap((t) => t.stages.map((_, i) => ({ track: t.id, test: String(i + 1) })));
export default async function Page({ params }) {
  const { track, test } = await params;
  const T = trackById(track);
  if (!T || !(/^[1-9]\d*$/.test(test) && T.stages[+test - 1])) notFound();
  return <TrackTest key={test} id={track} test={test} />;
}
