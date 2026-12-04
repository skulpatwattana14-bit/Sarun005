import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 วัน (วินาที)

export async function createSession(userId: string) {
  const id = randomBytes(32).toString("hex");
  await prisma.session.create({
    data: { id, userId, expiresAt: new Date(Date.now() + MAX_AGE * 1000) },
  });
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

// cache(): the layout and the page both ask for the user in one request, so the session is read from the database once.
export const getCurrentUser = cache(async () => {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  const session = await prisma.session.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, username: true, displayName: true, birthDate: true } },
    },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession() {
  const store = await cookies();
  const id = store.get(COOKIE)?.value;
  if (id) await prisma.session.deleteMany({ where: { id } });
  store.delete(COOKIE);
}
