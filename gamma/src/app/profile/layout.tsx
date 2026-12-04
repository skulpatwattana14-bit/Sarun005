import { requireUser } from "@/lib/session";
import { ProfileNav } from "./ProfileNav";

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:pt-12">
      <div className="grid gap-6 lg:grid-cols-[13rem_1fr] lg:gap-10">
        <aside>
          <h2 className="mb-3 hidden px-3 text-sm font-semibold text-[#5C6663] lg:block">ตั้งค่าโปรไฟล์</h2>
          <ProfileNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
