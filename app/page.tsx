import { LandingPage } from "@/components/landing-page";
import { listRides } from "@/lib/rides";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const rides = await listRides();
  return <LandingPage rides={rides} />;
}
