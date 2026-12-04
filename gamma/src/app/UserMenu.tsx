"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "./auth-actions";
import { ChevronDownIcon, LogoutIcon, UserIcon } from "./Icons";

export function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-base font-medium text-[#111817] hover:bg-[#F0F2EF]";

  const initial = Array.from(name)[0]?.toUpperCase() ?? "?";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex max-w-[12rem] items-center gap-2 rounded-full border border-[#E4E7E2] bg-[#F7F8F6] py-1 pl-1 pr-2.5 text-sm font-semibold text-[#111817] hover:bg-[#F0F2EF]"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white"
        >
          {initial}
        </span>
        <span className="truncate">{name}</span>
        <ChevronDownIcon className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-[#E4E7E2] bg-white p-1.5 shadow-lg"
        >
          <p className="truncate px-3 py-2 text-base font-bold text-[#111817]">{name}</p>
          <div className="my-1 border-t border-[#E4E7E2]" />
          <Link href="/profile" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <UserIcon className="h-4 w-4" />
            โปรไฟล์ของฉัน
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              role="menuitem"
              className={`${itemClass} text-rose-700 hover:bg-rose-50`}
            >
              <LogoutIcon className="h-4 w-4" />
              ออกจากระบบ
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
