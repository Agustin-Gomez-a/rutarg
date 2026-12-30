import { notFound } from "next/navigation";
import { LiveSharedView } from "@/components/live-shared-view";
import { getSharedLiveSession } from "@/lib/live";

export const dynamic = "force-dynamic";

export default async function SharedRidePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await getSharedLiveSession(token);
  if (!session) notFound();
  return <LiveSharedView initialSession={session} token={token} />;
}
