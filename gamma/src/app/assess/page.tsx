import { AssessForm } from "./AssessForm";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AssessPage() {
  await requireUser();
  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6 lg:px-8">
      <h1 className="text-xl font-bold tracking-tight text-[#111817] sm:text-2xl">ประเมินและติดตามความเสี่ยง</h1>
      <AssessForm />
    </main>
  );
}
