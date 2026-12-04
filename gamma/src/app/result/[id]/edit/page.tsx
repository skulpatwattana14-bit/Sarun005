import { notFound } from "next/navigation";
import { AssessForm } from "@/app/assess/AssessForm";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

// หน้าแก้ไขผลเดิม: ใช้ฟอร์มเดียวกับหน้าประเมิน แต่ใส่ค่าเดิมไว้ให้ แล้วบันทึกทับแถวเดิม
export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const record = await prisma.assessment.findFirst({ where: { id, userId: user.id } });
  if (!record) notFound();

  // ฟอร์มรับค่าเป็นข้อความ (ตัวเลข -> String) และ enum ต้องแปลงกลับเป็นค่าที่ฟอร์มใช้
  const initial = {
    gender: record.gender,
    age: String(record.age),
    bmi: String(record.bmi),
    sbp: String(record.sbp),
    dbp: String(record.dbp),
    fbs: String(record.fbs),
    cholesterol: String(record.cholesterol),
    triglycerides: String(record.triglycerides),
    hdl: String(record.hdl),
    ldl: String(record.ldl),
    smoking: record.smoking === "SMOKE",
    alcohol: record.alcohol === "ALCOHOL",
    // TODO: เติมที่เหลือ: sbp, dbp, fbs, cholesterol, triglycerides, hdl, ldl (String(record.ชื่อ)) และ smoking, alcohol (record.smoking === "SMOKE")
  };

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6 lg:px-8">
      <h1 className="text-xl font-bold tracking-tight text-[#111817] sm:text-2xl">แก้ไขผลการประเมิน</h1>
      <AssessForm id={record.id} initial={initial} />
    </main>
  );
}
