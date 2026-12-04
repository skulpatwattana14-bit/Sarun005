// หน้าผล /result/[id]: ดึงแถวจากฐานข้อมูลด้วย id แล้วแสดงเกจ น้ำหนักปัจจัย ค่าที่กรอก และคำแนะนำ
// [แก้] วัน 3: แก้ prisma.assessment เป็นชื่อ model ของคุณ และส่วน "ค่าที่กรอก" ให้ตรงกับช่องของคุณ แก้ SEGMENTS ใน src/app/RiskGauge.tsx ให้ตรงกับจุดตัดของโมเดล

import Link from "next/link";
import { notFound } from "next/navigation";
import { calculateFactorImpacts } from "@/lib/risk-model";
import { RECOMMENDATIONS, RISK_EXPLANATIONS, RISK_LABELS } from "@/lib/risk-ui";
import { prisma } from "@/lib/db";
import { CheckIcon } from "@/app/Icons";
import { RiskGauge } from "@/app/RiskGauge";
import { DownloadPdfButton } from "@/app/DownloadPdfButton";
import { PencilIcon } from "@/app/Icons";
import { DeleteButton} from "./DeleteButton"; 
import { requireUser } from "@/lib/session";


export const dynamic = "force-dynamic";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const record = await prisma.assessment.findUnique({ where: { id, userId: user.id } });
  if (!record) notFound();

  const riskLabel = RISK_LABELS[record.riskLevel];
  const recommendations = RECOMMENDATIONS[record.riskLevel];
  // TODO: ส่งค่าจากแถวในฐานข้อมูล (record) ให้ calculateFactorImpacts ครบทุกช่องของ RiskInput (ตัวเลขใช้ record.ชื่อ ได้เลย)
  // ตัวเลือก/ใช่-ไม่ใช่ที่เก็บเป็น enum ต้องแปลงกลับเป็น 0/1 เช่น record.gender === "MALE" ? 1 : 0
  const impacts = calculateFactorImpacts({
    gender: record.gender === "MALE" ? 1 : 0,
    age: record.age,
    bmi: record.bmi,
    sbp: record.sbp,
    dbp: record.dbp,
    fbs: record.fbs,
    cholesterol: record.cholesterol,
    triglycerides: record.triglycerides,
    hdl: record.hdl,
    ldl: record.ldl,
    smoking: record.smoking === "SMOKE" ? 1 : 0,
    alcohol: record.alcohol === "ALCOHOL" ? 1 : 0,
    // TODO: เติมที่เหลือ: sbp, dbp, fbs, cholesterol, triglycerides, hdl, ldl, smoking (record.smoking === "SMOKE" ? 1 : 0), alcohol (record.alcohol === "ALCOHOL" ? 1 : 0)
  });
  const maxImpact = Math.max(0.5, ...impacts.map((i) => Math.abs(i.contribution)));

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#111817] sm:text-2xl">
            ผลการประเมิน
          </h1>
          <p className="mt-0.5 text-sm text-[#5C6663] tabular-nums">
            บันทึกเมื่อ {record.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium" })}
          </p>
        </div>
        <span className="rounded-md border border-[#E4E7E2] bg-white px-2.5 py-1 text-sm font-semibold text-[#5C6663]">
          {record.modelVersion}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:h-[34rem] lg:grid-cols-12">
        <section className="flex min-h-0 flex-col justify-between overflow-hidden rounded-xl border border-[#E4E7E2] bg-white p-5 sm:p-6 lg:col-span-5">
          <RiskGauge
            probability={record.probability}
            riskLevel={record.riskLevel}
            riskLabel={riskLabel}
          />
          <p className="mt-4 text-base leading-relaxed text-[#111817]">{RISK_EXPLANATIONS[record.riskLevel]}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E4E7E2] pt-4 text-center">
            <div className="rounded-lg bg-[#F7F8F6] p-3">
              <span className="block text-sm text-[#5C6663]">Risk Score (Z)</span>
              <span className="mt-1 block text-base font-bold text-[#111817] tabular-nums">
                {record.zScore.toFixed(2)}
              </span>
            </div>
            <div className="rounded-lg bg-[#F7F8F6] p-3">
              <span className="block text-sm text-[#5C6663]">เวอร์ชันโมเดล</span>
              <span className="mt-1 block text-sm font-bold text-[#111817] tabular-nums">
                {record.modelVersion}
              </span>
            </div>
          </div>
        </section>

        <section className="flex min-h-0 flex-col rounded-xl border border-[#E4E7E2] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex min-h-0 flex-1 flex-col">
            <h2 className="mb-3 text-base font-bold text-[#111817]">น้ำหนักปัจจัยที่มีผลต่อคะแนน Z</h2>
            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-2">
              {impacts.map((item) => {
                const widthPct = Math.max(6, Math.round((Math.abs(item.contribution) / maxImpact) * 100));
                const barColor =
                  item.direction === "risk"
                    ? "bg-rose-500"
                    : item.direction === "protective"
                      ? "bg-emerald-600"
                      : "bg-[#D5DAD3]";
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#111817]">{item.label}</span>
                      <span className="font-semibold text-[#5C6663] tabular-nums">
                        {item.contribution > 0 ? `+${item.contribution.toFixed(2)}` : item.contribution.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAECE8]">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <dl className="mt-4 grid shrink-0 grid-cols-2 gap-x-4 gap-y-2 border-t border-[#E4E7E2] pt-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {[
              // TODO: รายการ "ค่าที่กรอก" ให้ตรงกับช่องของคุณ (ป้าย, ค่า)
              ["Gender", record.gender === "MALE" ? "Male" : "Female"],
              ["Age", `${record.age} ปี`],
              ["BMI", `${record.bmi} kg/m²`],
              ["SBP", `${record.sbp} mmHg`],
              ["DBP", `${record.dbp} mmHg`],
              ["FBS", `${record.fbs} mg/dL`],
              ["CHOLESTEROL", `${record.cholesterol} mg/dL`],
              ["TRIGLYCERIDES", `${record.triglycerides} mg/dL`],
              ["HDL", `${record.hdl} mg/dL`],
              ["LDL", `${record.ldl} mg/dL`],
              ["Smoking", record.smoking === "SMOKE" ? "Yes" : "No"],
              ["Alcohol", record.alcohol === "ALCOHOL" ? "Yes" : "No"],
              // TODO: เติมที่เหลือของ "ค่าที่กรอก" ตามแบบด้านบน (ป้าย, ค่า) เช่น ["ความดัน SBP / DBP", `${record.sbp} / ${record.dbp} มม.ปรอท`] และ ["สูบบุหรี่", record.smoking === "SMOKE" ? "ใช่" : "ไม่ใช่"]
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[#5C6663]">{k}</dt>
                <dd className="font-semibold text-[#111817]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E4E7E2] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-2">
          <h2 className="text-base font-bold text-[#111817]">คำแนะนำเบื้องต้น</h2>
          <ul className="space-y-1.5">
            {recommendations.map((item) => (
              <li key={item} className="flex items-start gap-2 text-base text-[#111817]">
                <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-teal-700" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <DownloadPdfButton filename="ผลการประเมิน"/> 
          <Link
            href={`/result/${record.id}/edit`}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#8A938F] bg-white px-4 text-sm font-semibold text-[#111817] hover:bg-[#F7F8F6]"
          >
            <PencilIcon className="h-4 w-4" />
            แก้ไข
          </Link>
          <DeleteButton id={record.id}/> 
          {/* TODO: เพิ่มปุ่มดาวน์โหลด PDF: import { DownloadPdfButton } from "@/app/DownloadPdfButton"; แล้ววาง <DownloadPdfButton filename="ผลการประเมิน" /> ตรงนี้ (ไฟล์ปุ่มมากับ step นี้แล้ว อ่านดูว่ามันทำงานยังไง) */}
          {/* TODO: เพิ่มปุ่มแก้ไข: import { PencilIcon } from "@/app/Icons"; แล้ววาง <Link href={`/result/${record.id}/edit`} className="..."> ที่มีไอคอน <PencilIcon className="h-4 w-4" /> กับคำว่า แก้ไข (ลอก className จากปุ่ม ดูประวัติ ได้) */}
          {/* TODO: เพิ่มปุ่มลบพร้อม pop-up ยืนยัน: import { DeleteButton } from "./DeleteButton"; แล้ววาง <DeleteButton id={record.id} /> (ดู DeleteButton.tsx และ actions.ts ว่า pop-up ใช้ <dialog> และเรียก Server Action ยังไง) */}
          <Link
            href="/history"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#8A938F] bg-white px-4 text-sm font-semibold text-[#111817] hover:bg-[#F7F8F6]"
          >
            ดูประวัติ
          </Link>
        </div>
      </section>

      <p className="text-sm text-[#5C6663]">
        ผลเป็นการประเมินเบื้องต้นจากโมเดลงานวิจัย ไม่ใช่การวินิจฉัยทางการแพทย์ ควรปรึกษาแพทย์
      </p>
    </main>
  );
}
