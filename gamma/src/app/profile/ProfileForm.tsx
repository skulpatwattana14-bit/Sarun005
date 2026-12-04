"use client";

import { useActionState, useState } from "react";
import { maskBirthDate } from "@/lib/profile";
import { CalendarPopover } from "../CalendarPopover";
import { CalendarIcon } from "../Icons";
import { saveProfile, type ProfileState } from "../profile-actions";

const inputClass =
  "w-full rounded-lg border border-[#8A938F] bg-white px-3 py-2.5 text-base text-[#111817] placeholder:text-[#6B7471]";

function Row({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_18rem] sm:items-center sm:gap-6 sm:px-5">
      <div>
        <label htmlFor={htmlFor} className="block text-base font-semibold text-[#111817]">
          {label}
        </label>
      </div>
      <div>
        {children}
        {error && (
          <p id={`${htmlFor}-error`} role="alert" className="mt-1 text-sm font-medium text-rose-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function ProfileForm({
  username,
  displayName,
  birthDate,
}: {
  username: string;
  displayName: string;
  birthDate: string;
}) {
  const [state, formAction, pending] = useActionState(saveProfile, {} as ProfileState);
  // Controlled fields: React clears uncontrolled ones after a form action, which would wipe input on a validation error.
  const [name, setName] = useState(displayName);
  const [birth, setBirth] = useState(birthDate);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const errors = state.errors ?? {};

  const now = new Date();
  const maxDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const minDate = new Date(Date.UTC(now.getFullYear() - 100, 0, 1));

  return (
    <form action={formAction} className="mt-6">
      <div className="divide-y divide-[#E4E7E2] rounded-xl border border-[#E4E7E2] bg-white">
        <Row label="ชื่อผู้ใช้">
          <p className="px-1 text-base font-semibold text-[#111817]">{username}</p>
        </Row>

        <Row label="ชื่อที่แสดง" htmlFor="displayName" error={errors.displayName}>
          <input
            id="displayName"
            name="displayName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            placeholder={username}
            autoComplete="nickname"
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={errors.displayName ? "displayName-error" : undefined}
            className={inputClass}
          />
        </Row>

        <Row label="วันเกิด" htmlFor="birthDate" error={errors.birthDate}>
          <div className="relative">
            <input
              id="birthDate"
              name="birthDate"
              inputMode="numeric"
              placeholder="วว/ดด/ปปปป"
              value={birth}
              onChange={(e) => setBirth(maskBirthDate(e.target.value))}
              autoComplete="off"
              aria-invalid={Boolean(errors.birthDate)}
              aria-describedby={errors.birthDate ? "birthDate-error" : undefined}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setCalendarOpen((o) => !o)}
              aria-label="เลือกวันเกิดจากปฏิทิน"
              aria-expanded={calendarOpen}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#3F4947] hover:bg-[#F0F2EF]"
            >
              <CalendarIcon className="h-5 w-5" />
            </button>
            {calendarOpen && (
              <CalendarPopover
                value={birth}
                min={minDate}
                max={maxDate}
                onPick={setBirth}
                onClose={() => setCalendarOpen(false)}
              />
            )}
          </div>
        </Row>
      </div>

      {state.message && (
        <p role="alert" className="mt-4 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm font-medium text-rose-900">
          {state.message}
        </p>
      )}

      <div className="mt-4 flex sm:justify-end">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-teal-700 px-5 py-2.5 text-base font-semibold text-white hover:bg-teal-800 disabled:opacity-60 sm:w-auto"
        >
          {pending ? "กำลังบันทึก..." : "บันทึกโปรไฟล์"}
        </button>
      </div>
    </form>
  );
}
