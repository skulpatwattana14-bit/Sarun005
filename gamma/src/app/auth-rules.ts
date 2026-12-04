// Live checklist rules. They mirror AuthSchema in auth-actions.ts, which login and register both use.
export const USERNAME_RULES = [
  { label: "ความยาว 3 ถึง 30 ตัวอักษร", test: (v: string) => v.trim().length >= 3 && v.trim().length <= 30 },
  { label: "ใช้เฉพาะ A-Z ตัวเลข _ และ -", test: (v: string) => /^[a-zA-Z0-9_-]+$/.test(v.trim()) },
];

export const PASSWORD_RULES = [{ label: "ความยาวอย่างน้อย 8 ตัวอักษร", test: (v: string) => v.length >= 8 }];
