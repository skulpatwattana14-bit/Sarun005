import { formatBirthDate } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#111817]">ข้อมูลทั่วไป</h1>
      <p className="mt-1 text-base text-[#3F4947]">ข้อมูลส่วนตัวที่ใช้เติมค่าในฟอร์มประเมินให้อัตโนมัติ</p>
      <ProfileForm
        username={user.username}
        displayName={user.displayName ?? ""}
        birthDate={user.birthDate ? formatBirthDate(user.birthDate) : ""}
      />
    </div>
  );
}
