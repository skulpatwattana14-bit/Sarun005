import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ปิด cacheComponents ที่ create-next-app เปิดให้ เพราะคอร์สนี้ไม่สอน Suspense/caching
  // (ถ้าเปิดไว้ หน้าที่อ่าน cookies() นอก <Suspense> จะ build ไม่ผ่าน)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
