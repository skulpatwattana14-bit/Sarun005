import Link from "next/link";
import { ActivityIcon } from "./Icons";

// TODO (วันที่ 1): แก้ข้อความหน้าแรกให้เป็นเว็บของคุณ
const WHAT_YOU_GET = [
  { title: "กรอกข้อมูล", body: "อธิบายว่าผู้ใช้ต้องกรอกอะไร" },
  { title: "เห็นผลทันที", body: "เห็นความน่าจะเป็นในการเป็น stroke ในอนาคตก่อนที่จะเป็นเเละหาวิธีเเก้" },
  { title: "เก็บประวัติไว้เทียบกัน", body: "" },
];

// isLoggedIn ยังไม่ใช้จนวันที่ 4 (ดู TODO ที่ปุ่มด้านล่าง)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function LandingPage({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-bold leading-tight text-[#111817] sm:text-5xl">
        ใช้วัดความเสี่ยงการเป็นโรค stoke ในอนาคตโดยวัดจากการตรวจเลือด
      </h1>

      <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3F4947]">
        อธิบายเว็บใน 1-2 ประโยค
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/assess" // TODO (วันที่ 4): ถ้ายังไม่ล็อกอิน ส่งไป "/register" (isLoggedIn ? "/assess" : "/register")
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-6 py-3 text-base font-semibold text-white hover:bg-teal-800"
        >
          <ActivityIcon className="h-4 w-4" />
          <span>เริ่มต้นประเมิน</span>
        </Link>
      </div>

      <dl className="mt-12 divide-y divide-[#E4E7E2] border-y border-[#E4E7E2]">
        {WHAT_YOU_GET.map((item) => (
          <div key={item.title} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <dt className="text-base font-bold text-[#111817]">{item.title}</dt>
            <dd className="text-base leading-relaxed text-[#3F4947]">{item.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
