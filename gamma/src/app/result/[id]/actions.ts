"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

// ลบผลประเมิน 1 แถวด้วย id แล้วกลับไปหน้าประวัติ
// ตอนนี้ใครรู้ id ก็ลบได้ (ยังไม่มี login) วันที่ 4 ต้องแก้ให้ลบได้เฉพาะแถวของตัวเอง
export async function deleteAssessment(id: string) {
  const user = await requireUser();
  await prisma.assessment.deleteMany({ where: { id, userId: user.id } });
  redirect("/history");
}
