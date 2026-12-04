"use client";

import { useRef, useTransition } from "react";
import { TrashIcon } from "@/app/Icons";
import { deleteAssessment } from "./actions";

/** ปุ่มลบ: กดแล้วมี pop-up ถามยืนยันก่อนลบจริง */
export function DeleteButton({ id }: { id: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex h-11 items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
      >
        <TrashIcon className="h-4 w-4" />
        <span>ลบ</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[#E4E7E2] bg-white p-0 text-[#111817] shadow-xl backdrop:bg-black/40"
      >
        <div className="p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-700">
            <TrashIcon className="h-5 w-5" />
          </div>
          <h3 id="delete-title" className="mt-4 text-lg font-bold">
            ลบผลการประเมินนี้?
          </h3>
          <p className="mt-1 text-base text-[#3F4947]">ลบแล้วกู้คืนไม่ได้</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-11 rounded-lg border border-[#8A938F] bg-white text-base font-semibold hover:bg-[#F7F8F6]"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => deleteAssessment(id))}
              className="h-11 rounded-lg bg-rose-700 text-base font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
            >
              {pending ? "กำลังลบ..." : "ลบ"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
