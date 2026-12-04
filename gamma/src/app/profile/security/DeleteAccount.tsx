"use client";

import { useActionState, useRef } from "react";
import { TrashIcon } from "../../Icons";
import { deleteAccount, type DeleteAccountState } from "../../security-actions";

/** Delete account: a confirmation popup that asks for the password. */
export function DeleteAccount() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, pending] = useActionState(deleteAccount, {} as DeleteAccountState);

  return (
    <section className="mt-6 rounded-xl border border-rose-200 bg-white p-4 sm:p-6">
      <h2 className="text-base font-bold text-[#111817]">ลบบัญชี</h2>
      <p className="mt-1 text-base text-[#3F4947]">
        ลบบัญชีและผลประเมินทั้งหมดของคุณออกจากระบบ ลบแล้วกู้คืนไม่ได้
      </p>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
      >
        <TrashIcon className="h-4 w-4" />
        <span>ลบบัญชี</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-account-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[#E4E7E2] bg-white p-0 text-[#111817] shadow-xl backdrop:bg-black/40"
      >
        <form action={formAction} className="p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-700">
            <TrashIcon className="h-5 w-5" />
          </div>
          <h3 id="delete-account-title" className="mt-4 text-lg font-bold">
            ลบบัญชีนี้?
          </h3>
          <p className="mt-1 text-base text-[#3F4947]">
            ข้อมูลทั้งหมดของคุณจะถูกลบถาวร ใส่รหัสผ่านเพื่อยืนยัน
          </p>
          <label htmlFor="delete-password" className="mt-4 block text-sm font-semibold">
            รหัสผ่าน
          </label>
          <input
            id="delete-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 h-11 w-full rounded-lg border border-[#8A938F] px-3 text-base"
          />
          {state.error && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm font-medium text-rose-900">
              {state.error}
            </p>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-11 rounded-lg border border-[#8A938F] bg-white text-base font-semibold hover:bg-[#F7F8F6]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={pending}
              className="h-11 rounded-lg bg-rose-700 text-base font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
            >
              {pending ? "กำลังลบ..." : "ลบบัญชี"}
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
