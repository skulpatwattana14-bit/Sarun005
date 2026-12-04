"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/profile", label: "ข้อมูลทั่วไป" },
  { href: "/profile/security", label: "ความปลอดภัย" },
] as const;

export function ProfileNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="หมวดตั้งค่าโปรไฟล์" className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-base font-semibold ${
              active ? "bg-teal-50 text-teal-800" : "text-[#3F4947] hover:bg-[#F0F2EF]"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
