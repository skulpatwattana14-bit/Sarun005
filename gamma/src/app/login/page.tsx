import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { AuthCard } from "../AuthCard";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/assess");

  return (
    <AuthCard active="login" title="ยินดีต้อนรับกลับมา">
      <LoginForm />
    </AuthCard>
  );
}
