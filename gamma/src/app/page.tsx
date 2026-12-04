import { getCurrentUser } from "@/lib/session";
import { LandingPage } from "./LandingPage";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();
  return (
    <main>
      <LandingPage isLoggedIn={Boolean(user)} />
    </main>
  );
}
