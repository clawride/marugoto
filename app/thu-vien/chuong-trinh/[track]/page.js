import { notFound } from "next/navigation";
import TrackView from "@/components/library/TrackView";
import { TRACKS, trackById } from "@/lib/chuyenmon";
export const generateStaticParams = () => TRACKS.map((t) => ({ track: t.id }));
export async function generateMetadata({ params }) {
  const T = trackById((await params).track);
  return T ? { title: `Chương trình ${T.name}`, description: T.desc } : {};
}
export default async function Page({ params }) {
  const { track } = await params;
  if (!trackById(track)) notFound();
  return <TrackView id={track} />;
}
