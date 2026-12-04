"use client";

import { useEffect, useRef, useState } from "react";
import { formatBirthDate, parseBirthDate } from "@/lib/profile";
import { ChevronRightIcon } from "./Icons";

const MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
const WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));

/** Month grid for picking a date of birth. Dates are UTC midnight, like the stored birth date. */
export function CalendarPopover({
  value,
  min,
  max,
  onPick,
  onClose,
}: {
  value: string; // DD/MM/YYYY or partial text
  min: Date;
  max: Date;
  onPick: (text: string) => void;
  onClose: () => void;
}) {
  const selected = parseBirthDate(value);
  const start = selected ?? utc(max.getUTCFullYear() - 30, 0, 1);
  const [year, setYear] = useState(start.getUTCFullYear());
  const [month, setMonth] = useState(start.getUTCMonth());
  const [mode, setMode] = useState<"days" | "years">("days");
  const [yearPage, setYearPage] = useState(start.getUTCFullYear() - (start.getUTCFullYear() % 12));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const firstWeekday = utc(year, month, 1).getUTCDay();
  const daysInMonth = utc(year, month + 1, 0).getUTCDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const step = (delta: number) => {
    const d = utc(year, month + delta, 1);
    if (d.getTime() < utc(min.getUTCFullYear(), min.getUTCMonth(), 1).getTime()) return;
    if (d.getTime() > utc(max.getUTCFullYear(), max.getUTCMonth(), 1).getTime()) return;
    setYear(d.getUTCFullYear());
    setMonth(d.getUTCMonth());
  };

  const minYear = min.getUTCFullYear();
  const maxYear = max.getUTCFullYear();
  const pageYears = Array.from({ length: 12 }, (_, i) => yearPage + i);
  const pageBy = (delta: number) => {
    const next = yearPage + delta;
    if (next + 11 < minYear || next > maxYear) return;
    setYearPage(next);
  };

  const selectClass =
    "rounded-lg border border-[#8A938F] bg-white px-2 py-1.5 text-base font-semibold text-[#111817]";
  const arrowClass =
    "flex h-10 w-10 items-center justify-center rounded-lg text-[#111817] hover:bg-[#F0F2EF]";

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="เลือกวันเกิด"
      className="absolute right-0 top-full z-30 mt-2 w-[19.5rem] max-w-[calc(100vw-2rem)] rounded-xl border border-[#E4E7E2] bg-white p-3 shadow-lg"
    >
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => (mode === "days" ? step(-1) : pageBy(-12))}
          aria-label={mode === "days" ? "เดือนก่อนหน้า" : "ช่วงปีก่อนหน้า"}
          className={arrowClass}
        >
          <ChevronRightIcon className="h-5 w-5 rotate-180" />
        </button>
        {mode === "days" ? (
          <div className="flex min-w-0 gap-1">
            <select
              aria-label="เดือน"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className={selectClass}
            >
              {MONTHS.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setYearPage(year - (year % 12));
                setMode("years");
              }}
              aria-label={`ปี ค.ศ. ${year} กดเพื่อเลือกปีอื่น`}
              className={`${selectClass} tabular-nums hover:bg-[#F0F2EF]`}
            >
              {year}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMode("days")}
            aria-label="กลับไปเลือกวัน"
            className={`${selectClass} tabular-nums hover:bg-[#F0F2EF]`}
          >
            {yearPage} - {yearPage + 11}
          </button>
        )}
        <button
          type="button"
          onClick={() => (mode === "days" ? step(1) : pageBy(12))}
          aria-label={mode === "days" ? "เดือนถัดไป" : "ช่วงปีถัดไป"}
          className={arrowClass}
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>

      {mode === "years" ? (
        <div className="mt-2 grid grid-cols-3 gap-1">
          {pageYears.map((y) => {
            const off = y < minYear || y > maxYear;
            return (
              <button
                key={y}
                type="button"
                disabled={off}
                aria-pressed={y === year}
                onClick={() => {
                  setYear(y);
                  setMode("days");
                }}
                className={`h-11 rounded-lg text-base tabular-nums ${
                  y === year
                    ? "bg-teal-700 font-bold text-white"
                    : off
                      ? "text-[#B8BEBB]"
                      : "text-[#111817] hover:bg-teal-50"
                }`}
              >
                {y}
              </button>
            );
          })}
        </div>
      ) : (
        <>
      <div className="mt-2 grid grid-cols-7 text-center text-sm font-semibold text-[#5C6663]">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1.5">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />;
          const date = utc(year, month, day);
          const outOfRange = date.getTime() < min.getTime() || date.getTime() > max.getTime();
          const isSelected = selected?.getTime() === date.getTime();
          return (
            <button
              key={day}
              type="button"
              disabled={outOfRange}
              aria-pressed={isSelected}
              onClick={() => {
                onPick(formatBirthDate(date));
                onClose();
              }}
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-base tabular-nums ${
                isSelected
                  ? "bg-teal-700 font-bold text-white"
                  : outOfRange
                    ? "text-[#B8BEBB]"
                    : "text-[#111817] hover:bg-teal-50"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

        </>
      )}

      <div className="mt-2 flex justify-end border-t border-[#E4E7E2] pt-2">
        <button
          type="button"
          onClick={() => {
            onPick("");
            onClose();
          }}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-[#3F4947] hover:bg-[#F0F2EF]"
        >
          ล้าง
        </button>
      </div>
    </div>
  );
}
