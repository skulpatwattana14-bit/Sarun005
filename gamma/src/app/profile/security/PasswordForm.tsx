"use client";

import { useActionState, useState } from "react";
import { AuthField } from "../../AuthField";
import { PASSWORD_RULES } from "../../auth-rules";
import { changePassword, type PasswordState } from "../../security-actions";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, {} as PasswordState);
  // AuthField keeps its own value; a new key after success remounts the fields empty.
  const [seen, setSeen] = useState(state);
  const [formKey, setFormKey] = useState(0);
  if (seen !== state) {
    setSeen(state);
    if (state.done) setFormKey((k) => k + 1);
  }

  return (
    <form noValidate action={formAction} className="mt-6 rounded-xl border border-[#E4E7E2] bg-white p-4 sm:p-6" key={formKey}>
      <div className="max-w-md space-y-4">
        <AuthField
          id="currentPassword"
          name="currentPassword"
          kind="password"
          label="รหัสผ่านปัจจุบัน"
          required
          autoComplete="current-password"
          placeholder="กรอกรหัสผ่านปัจจุบัน"
          error={state.errors?.currentPassword}
        />
        <AuthField
          id="newPassword"
          name="newPassword"
          kind="password"
          label="รหัสผ่านใหม่"
          required
          autoComplete="new-password"
          placeholder="กรอกรหัสผ่านใหม่"
          rules={PASSWORD_RULES}
          error={state.errors?.newPassword}
        />
        <AuthField
          id="confirmPassword"
          name="confirmPassword"
          kind="password"
          label="ยืนยันรหัสผ่านใหม่"
          required
          autoComplete="new-password"
          placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
          error={state.errors?.confirmPassword}
        />

        {state.message && (
          <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm font-medium text-rose-900">
            {state.message}
          </p>
        )}
        {state.done && (
          <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
            เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นที่ล็อกอินอยู่จะถูกออกจากระบบ
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-base font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "กำลังบันทึก..." : "เปลี่ยนรหัสผ่าน"}
        </button>
      </div>
    </form>
  );
}
