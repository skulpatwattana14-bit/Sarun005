"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";

const AuthSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร")
    .max(30, "ชื่อผู้ใช้ยาวเกิน 30 ตัวอักษร")
    .regex(/^[a-zA-Z0-9_-]+$/, "ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข _ และ -"),
  password: z.string().min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"),
});

export type AuthState = { error?: string };

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = AuthSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  }

  if (formData.get("consent") !== "on") {
    return { error: "กรุณาติ๊กยินยอมการเก็บข้อมูลก่อนสมัครสมาชิก" };
  }

  const existing = await prisma.user.findUnique({
    where: { username: parsed.data.username },
  });
  if (existing) {
    return { error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      username: parsed.data.username,
      passwordHash,
      consentAt: new Date(),
    },
  });

  await createSession(user.id);
  redirect("/profile");
}

const LOGIN_FAILED = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";

// Verified against when the username does not exist, so a miss takes as long as a wrong password.
const dummyHash = hashPassword("dummy-password-for-timing");

const LOGIN_LOCKED = "ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอ 15 นาทีแล้วลองใหม่";
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_USERNAME = 5;
const MAX_FAILS_PER_IP = 20;

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  // Every login failure returns the same message so the form never reveals which part was wrong or what the rules are.
  const typedName = String(formData.get("username") ?? "").trim().toLowerCase().slice(0, 50);
  // shortcut: x-forwarded-for can be spoofed unless a trusted proxy sets it; the per-username limit is the real guard.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const userKey = `user:${typedName}`;
  const ipKey = `ip:${ip}`;
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MS);

  // Record this attempt first, then count. Counting first would let many simultaneous requests all pass the check
  // before any of them is recorded. A successful login clears the username's attempts below.
  await prisma.loginAttempt.createMany({ data: [{ key: userKey }, { key: ipKey }] });
  const [userAttempts, ipAttempts] = await Promise.all([
    prisma.loginAttempt.count({ where: { key: userKey, createdAt: { gte: since } } }),
    prisma.loginAttempt.count({ where: { key: ipKey, createdAt: { gte: since } } }),
  ]);
  if (userAttempts > MAX_FAILS_PER_USERNAME || ipAttempts > MAX_FAILS_PER_IP) {
    return { error: LOGIN_LOCKED };
  }

  const fail = async (): Promise<AuthState> => {
    await prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: since } } });
    return { error: LOGIN_FAILED };
  };

  const parsed = AuthSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) return fail();

  const user = await prisma.user.findUnique({
    where: { username: parsed.data.username },
  });
  const passwordOk = await verifyPassword(parsed.data.password, user ? user.passwordHash : await dummyHash);
  if (!user || !passwordOk) return fail();

  await prisma.loginAttempt.deleteMany({ where: { key: userKey } });
  await createSession(user.id);
  redirect("/assess");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
