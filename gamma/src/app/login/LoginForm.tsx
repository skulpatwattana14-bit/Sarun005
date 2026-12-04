"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthState } from "../auth-actions";
import { AuthField } from "../AuthField";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, {} as AuthState);

  return (
    <form noValidate action={formAction} className="space-y-4">
      <AuthField
        id="username"
        name="username"
        kind="username"
        label="ชื่อผู้ใช้"
        required
        autoComplete="username"
        placeholder="กรอกชื่อผู้ใช้"
      />

      <AuthField
        id="password"
        name="password"
        kind="password"
        label="รหัสผ่าน"
        required
        autoComplete="current-password"
        placeholder="กรอกรหัสผ่าน"
        error={state.error}
      />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-teal-700 px-4 py-3 text-base font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>

      <p className="text-center text-sm text-[#3F4947]">
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-900">
          สมัครสมาชิกที่นี่
        </Link>
      </p>
    </form>
  );
}
