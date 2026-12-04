"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction, type AuthState } from "../auth-actions";
import { AuthField } from "../AuthField";
import { ConsentDialog } from "../ConsentDialog";
import { PASSWORD_RULES, USERNAME_RULES } from "../auth-rules";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, {} as AuthState);
  // controlled so the box keeps its state when the server returns an error
  const [consent, setConsent] = useState(false);

  return (
    <form noValidate action={formAction} className="space-y-4">
      {state.error && (
        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm font-medium text-rose-900">
          {state.error}
        </div>
      )}

      <AuthField
        id="username"
        name="username"
        kind="username"
        label="ชื่อผู้ใช้"
        required
        minLength={3}
        maxLength={30}
        autoComplete="username"
        placeholder="เลือกชื่อผู้ใช้"
        rules={USERNAME_RULES}
      />

      <AuthField
        id="password"
        name="password"
        kind="password"
        label="รหัสผ่าน"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="ตั้งรหัสผ่าน"
        rules={PASSWORD_RULES}
      />

      <div className="flex items-start gap-2.5 text-sm leading-relaxed text-[#3F4947]">
        <input
          id="consent"
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-teal-700"
        />
        {/* the popup lives outside the label so clicks inside it never toggle the checkbox */}
        <div>
          <label htmlFor="consent">ฉันยินยอมให้เก็บชื่อผู้ใช้ รหัสผ่านที่เข้ารหัสแล้ว และผลประเมินของฉัน</label>{" "}
          <ConsentDialog />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-teal-700 px-4 py-3 text-base font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
      </button>

      <p className="text-center text-sm text-[#3F4947]">
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-900">
          เข้าสู่ระบบที่นี่
        </Link>
      </p>
    </form>
  );
}
