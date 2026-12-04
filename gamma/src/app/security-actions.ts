"use server";

import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { destroySession, requireUser } from "@/lib/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type PasswordState = {
  errors?: Partial<Record<"currentPassword" | "newPassword" | "confirmPassword", string>>;
  message?: string;
  done?: boolean;
};

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await requireUser();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  const errors: NonNullable<PasswordState["errors"]> = {};
  if (next.length < 8) errors.newPassword = "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
  if (confirm !== next) errors.confirmPassword = "รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน";

  const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!row || !(await verifyPassword(current, row.passwordHash))) {
    errors.currentPassword = "รหัสผ่านปัจจุบันไม่ถูกต้อง";
  }
  if (Object.keys(errors).length > 0) return { errors };

  try {
    const passwordHash = await hashPassword(next);
    const sessionId = (await cookies()).get("session")?.value;
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      // Sign out every other device; the current session stays.
      prisma.session.deleteMany({ where: { userId: user.id, NOT: { id: sessionId ?? "" } } }),
    ]);
  } catch (error) {
    console.error("changePassword failed", error);
    return { message: "ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อฐานข้อมูล" };
  }
  return { done: true };
}

export type DeleteAccountState = { error?: string };

/** Deletes the signed-in user. Sessions and assessments go with it through onDelete: Cascade in the schema. */
export async function deleteAccount(_prev: DeleteAccountState, formData: FormData): Promise<DeleteAccountState> {
  const user = await requireUser();
  const password = String(formData.get("password") ?? "");

  const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!row || !(await verifyPassword(password, row.passwordHash))) {
    return { error: "รหัสผ่านไม่ถูกต้อง" };
  }

  try {
    await prisma.$transaction([
      prisma.loginAttempt.deleteMany({ where: { key: `user:${user.username.toLowerCase()}` } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);
  } catch (error) {
    console.error("deleteAccount failed", error);
    return { error: "ไม่สามารถลบบัญชีได้ กรุณาลองใหม่อีกครั้ง" };
  }
  await destroySession();
  redirect("/");
}
