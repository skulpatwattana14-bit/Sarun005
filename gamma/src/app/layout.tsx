import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { BrandMarkIcon } from "./Icons";
import { DesktopNav, MobileNav } from "./NavLinks";
import { UserMenu } from "./UserMenu";
import "./globals.css";

const plexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  // TODO: ตั้งชื่อเว็บของคุณ
  title: "Risk of stroke",
  description: "ประเมินวัดความเสี่ยงการเป็น stroke ในอนาคต",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="th" className={plexThai.variable}>
      <body suppressHydrationWarning className="flex min-h-screen flex-col bg-[#F7F8F6] text-[#111817]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-30 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <header className="sticky top-0 z-20 print:hidden border-b border-[#E4E7E2] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg "
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <BrandMarkIcon className="h-4 w-4" />
              </span>
              <div>
                <span className="block text-sm font-bold leading-tight text-[#111817]">Risk of stroke</span>
                <span className="hidden text-sm text-[#5C6663] sm:block">ประเมินวัดความเสี่ยงการเป็น stroke ในอนาคต</span>
              </div>
            </Link>

            <div className="flex items-center gap-3 sm:gap-4">
              {user && <DesktopNav />}

              {user ? (
                <UserMenu name={user.displayName || user.username} />
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>
        </header>

        <div id="main" className="mx-auto w-full flex-1">{children}</div>

        {user && <MobileNav />}

        <footer className="print:hidden border-t border-[#E4E7E2] bg-white px-4 py-3 pb-20 text-center text-sm text-[#5C6663] md:pb-3">
          ผลเป็นการประเมินเบื้องต้นจากโมเดลงานวิจัย ไม่ใช่การวินิจฉัยทางการแพทย์ ควรปรึกษาแพทย์
        </footer>
      </body>
    </html>
  );
}