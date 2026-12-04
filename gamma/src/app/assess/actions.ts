"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { MODEL_VERSION, predictRisk } from "@/lib/risk-model";
import { assessmentSchema } from "@/lib/validation";
import { requireUser } from "@/lib/session";

export type FormState = {
  errors?: Partial<Record<string, string[]>>;
  message?: string;
  // ค่าที่ผู้ใช้กรอก ส่งกลับไปใส่ฟอร์มใหม่ เพราะ React ล้างฟอร์มหลัง action ทำงานเสร็จ
  values?: Record<string, string>;
};

// Server Action: ตรวจข้อมูล (Zod) -> คำนวณ (risk-model) -> บันทึก (Prisma) -> ไปหน้าผล
// [แก้] วัน 3: เพิ่ม/ลบช่องใน formData.get(...) และใน type FormState ให้ตรงกับช่องของคุณ และ model ใน prisma/schema.prisma
export async function saveAssessment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  // ค่าจากฟอร์มเป็นข้อความเสมอ และ checkbox ที่ไม่ติ๊กจะไม่ถูกส่งมา
  // TODO: ชื่อใน formData.get(...) ต้องตรงกับช่องของคุณ (และตรงกับ name ในฟอร์ม กับคีย์ใน validation.ts)
  const parsed = assessmentSchema.safeParse({
    gender: formData.get("gender"),
    age: formData.get("age"),
    bmi: formData.get("bmi"),
    sbp: formData.get("sbp"),
    dbp: formData.get("dbp"),
    fbs: formData.get("fbs"),
    cholesterol: formData.get("cholesterol"),
    triglycerides: formData.get("triglycerides"),
    hdl: formData.get("hdl"),
    ldl: formData.get("ldl"),
    smoking: formData.get("smoking") === "on",
    alcohol: formData.get("alcohol") === "on",
    // TODO: เติมที่เหลือตามแบบด้านบน: sbp, dbp, fbs, cholesterol, triglycerides, hdl, ldl (formData.get("ชื่อ")) และ smoking, alcohol (formData.get("ชื่อ") === "on")
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };

  // โมเดลใช้เลข 0/1 แต่ฐานข้อมูลเก็บตามความหมาย (enum)
  const d = parsed.data;
  const result = predictRisk({ ...d, gender: d.gender === "MALE" ? 1 : 0, smoking: d.smoking ? 1 : 0, alcohol: d.alcohol ? 1 : 0 });

  // มี id มาด้วย = แก้ไขผลเดิม (คำนวณใหม่แล้วเขียนทับแถวเดิม) ไม่มี = บันทึกครั้งใหม่
  const editId = formData.get("id");
  let id: string;
  try {
    const data = {
      ...d,
      gender: d.gender,
      smoking: d.smoking ? "SMOKE" : "NOSMOKE",
      alcohol: d.alcohol ? "ALCOHOL" : "NOALCOHOL",
      ...result,
      modelVersion: MODEL_VERSION,
      userID: user.id,
    } as const;
    if (typeof editId === "string" && editId) {
      await prisma.assessment.updateMany({  where: { id: editId, userId: user.id }, data });
      id = editId;
    } else {
      id = (await prisma.assessment.create({ data })).id;
    }
  } catch (error) {
    console.error("saveAssessment failed", error);
    return { message: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง", values };
  }
  // redirect ต้องอยู่นอก try เพราะมันทำงานโดยโยน error พิเศษออกมา
  redirect(`/result/${id}`);
}
