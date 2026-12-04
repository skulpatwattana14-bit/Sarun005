import Link from "next/link";

const TABS = [
  { href: "/login", key: "login", label: "เข้าสู่ระบบ" },
  { href: "/register", key: "register", label: "สมัครสมาชิก" },
] as const;

export function AuthCard({
  active,
  title,
  children,
}: {
  active: "login" | "register";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-md px-4 py-8 sm:pt-12">
      <div className="rounded-xl border border-[#E4E7E2] bg-white p-6 sm:p-8">
        <nav aria-label="เลือกเข้าสู่ระบบหรือสมัครสมาชิก" className="grid grid-cols-2 border-b border-[#E4E7E2]">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              aria-current={t.key === active ? "page" : undefined}
              className={`-mb-px border-b-2 py-3 text-center text-base font-semibold ${
                t.key === active
                  ? "border-teal-700 text-teal-800"
                  : "border-transparent text-[#5C6663] hover:text-[#111817]"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <h1 className="mb-6 mt-6 text-center text-xl font-bold text-[#111817]">{title}</h1>
        {children}
      </div>
    </main>
  );
}
