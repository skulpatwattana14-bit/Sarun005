"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ageFromBirthDate, parseBirthDate } from "@/lib/profile";
import { requireUser } from "@/lib/session";

export type ProfileState = {
  errors?: Partial<Record<"displayName" | "birthDate", string>>;
  message?: string;
};

const ProfileSchema = z.object({
  displayName: z.string().trim().max(50, "ชื่อยาวเกิน 50 ตัวอักษร"),
  birthDate: z.string(),
});

export async function saveProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const parsed = ProfileSchema.safeParse({
    displayName: formData.get("displayName") ?? "",
    birthDate: formData.get("birthDate") ?? "",
  });
  if (!parsed.success) return { errors: { displayName: parsed.error.issues[0]?.message } };

  const errors: NonNullable<ProfileState["errors"]> = {};

  let birthDate: Date | null = null;
  if (parsed.data.birthDate) {
    const d = parseBirthDate(parsed.data.birthDate);
    if (!d) errors.birthDate = "กรอกวันเกิดเป็น วว/ดด/ปปปป เช่น 15/06/1990";
    else {
      const age = ageFromBirthDate(d);
      if (age < 18 || age > 100) errors.birthDate = "แบบประเมินนี้ใช้กับอายุ 18 - 100 ปี";
      else birthDate = d;
    }
  }

  if (Object.keys(errors).length > 0) return { errors };

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { displayName: parsed.data.displayName || null, birthDate },
    });
  } catch (error) {
    console.error("saveProfile failed", error);
    return { message: "ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อฐานข้อมูล" };
  }
  // The header sits in the root layout, which a soft navigation would otherwise reuse with the old name.
  revalidatePath("/", "layout");
  redirect("/assess");
}
