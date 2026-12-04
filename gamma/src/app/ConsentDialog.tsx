"use client";

import { useRef } from "react";
import { XIcon } from "./Icons";

// TODO ผู้สอน/แพทย์: ตรวจและแก้ข้อความด้านล่างให้ตรงกับงานจริง (ผู้ควบคุมข้อมูล ระยะเวลาเก็บ ช่องทางติดต่อ) ก่อนเปิดให้คนจริงใช้
const ITEMS: { title: string; body: string }[] = [
  {
    title: "ข้อมูลที่เก็บ",
    body: "ชื่อผู้ใช้ รหัสผ่านที่เข้ารหัสแล้ว (ระบบไม่เก็บรหัสผ่านจริง) ชื่อที่แสดงและวันเกิด (ถ้าคุณกรอก) และค่าที่คุณกรอกในแต่ละครั้งพร้อมผลประเมินและวันเวลา",
  },
  {
    title: "ใช้ทำอะไร",
    body: "แสดงผลและประวัติย้อนหลังของคุณเท่านั้น [ระบุเพิ่มถ้านำไปใช้วิจัย]",
  },
  {
    title: "ใครเข้าถึงได้",
    body: "คุณเห็นข้อมูลของตัวเองเท่านั้น ผู้พัฒนาระบบเข้าถึงฐานข้อมูลได้ในฐานะผู้ดูแล [ระบุชื่อผู้ดูแลและแพทย์ที่ร่วมงาน]",
  },
  {
    title: "เก็บนานแค่ไหน",
    body: "[ระบุระยะเวลา] หรือจนกว่าคุณลบบัญชี",
  },
  {
    title: "สิทธิของคุณ",
    body: "ลบบัญชีและข้อมูลทั้งหมดของคุณได้เองที่ โปรไฟล์ > ความปลอดภัย > ลบบัญชี ผลที่ได้เป็นการประเมินเบื้องต้น ไม่ใช่การวินิจฉัยทางการแพทย์",
  },
  {
    title: "ติดต่อ",
    body: "[ระบุช่องทางติดต่อผู้ดูแล]",
  },
];

/** "รายละเอียดเพิ่มเติม" link that opens the consent details in a modal. */
export function ConsentDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-900"
      >
        รายละเอียดเพิ่มเติม
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="consent-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-[#E4E7E2] bg-white p-0 text-[#111817] shadow-xl backdrop:bg-black/40"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="consent-title" className="text-lg font-bold">
              การเก็บและใช้ข้อมูลของคุณ
            </h2>
            <button
              type="button"
              aria-label="ปิด"
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg p-1.5 text-[#5C6663] hover:bg-[#F0F2EF]"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
          <dl className="mt-4 space-y-4">
            {ITEMS.map((item) => (
              <div key={item.title}>
                <dt className="text-base font-bold">{item.title}</dt>
                <dd className="mt-0.5 text-base leading-relaxed text-[#3F4947]">{item.body}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="mt-6 h-11 w-full rounded-lg bg-teal-700 text-base font-semibold text-white hover:bg-teal-800"
          >
            ปิด
          </button>
        </div>
      </dialog>
    </>
  );
}
