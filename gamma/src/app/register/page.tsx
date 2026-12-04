import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { AuthCard } from "../AuthCard";
import { RegisterForm } from "./RegisterForm";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/assess");

  return (
    <AuthCard active="register" title="สร้างบัญชีผู้ใช้">
      <RegisterForm />
    </AuthCard>
  );
}
