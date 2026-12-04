"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ActivityIcon, ChartLineIcon } from "./Icons";

const NAV_ITEMS = [
  { href: "/assess", label: "ประเมินความเสี่ยง", mobileLabel: "ประเมิน", icon: ActivityIcon },
  { href: "/history", label: "ประวัติและแนวโน้ม", mobileLabel: "ประวัติ", icon: ChartLineIcon },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/assess") return pathname.startsWith("/assess") || pathname.startsWith("/result");
  return pathname.startsWith(href);
}

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="เมนูหลัก" className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-teal-50 text-teal-800"
                : "text-[#5C6663] hover:bg-[#F0F2EF] hover:text-[#111817]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="เมนูหลักบนมือถือ"
      className="fixed bottom-0 left-0 right-0 z-20 print:hidden flex items-center justify-around border-t border-[#E4E7E2] bg-white/95 px-4 py-2 backdrop-blur-md md:hidden"
    >
      {NAV_ITEMS.map(({ href, mobileLabel, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-1 text-sm font-semibold transition-colors ${
              active ? "text-teal-700" : "text-[#5C6663] hover:text-[#111817]"
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{mobileLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
