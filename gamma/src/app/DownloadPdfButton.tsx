"use client";

import { DownloadIcon } from "./Icons";

// ปุ่มนี้เปิดหน้าต่างพิมพ์ของเบราว์เซอร์ เลือก "บันทึกเป็น PDF" ในนั้นก็ได้ไฟล์ PDF ไม่ต้องติดตั้งอะไรเพิ่ม

export function DownloadPdfButton({ filename }: { filename: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        // ชื่อหน้าจะเป็นชื่อไฟล์ PDF ที่เสนอให้
        const previous = document.title;
        document.title = filename;
        window.print();
        document.title = previous;
      }}
      className="inline-flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
    >
      <DownloadIcon className="h-4 w-4" />
      <span>ดาวน์โหลด PDF</span>
    </button>
  );
}
