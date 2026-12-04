import type { RiskLevel } from "./risk-model";

// ข้อความที่ผู้ใช้เห็นบนหน้าเว็บ ทั้งหมดอยู่ในไฟล์นี้ ไม่ปนกับสมการ
// [แก้] วัน 3: เปลี่ยนข้อความให้เป็นของโครงงานคุณ (ชื่อระดับ คำอธิบาย คำแนะนำ) ถ้าชื่อระดับของคุณไม่ใช่ LOW / MODERATE / HIGH ต้องแก้ RiskLevel ใน risk-model.ts ด้วย

export const RISK_LABELS: Record<RiskLevel, string> = {
  LOW: "ความเสี่ยงต่ำ",
  MODERATE: "ความเสี่ยงปานกลาง",
  HIGH: "ความเสี่ยงสูง",
};

export const RISK_BADGES: Record<RiskLevel, { label: string; style: string }> = {
  LOW: { label: "ต่ำ", style: "bg-emerald-50 text-emerald-900 border-emerald-300" },
  MODERATE: { label: "ปานกลาง", style: "bg-amber-50 text-amber-900 border-amber-300" },
  HIGH: { label: "สูง", style: "bg-rose-50 text-rose-900 border-rose-300" },
};

// [แก้] วัน 3: ระดับ LOW เขียนไว้เป็นตัวอย่างแล้ว ระดับ MODERATE และ HIGH เป็นข้อความรอเติม เขียนเป็นภาษาของคุณ (ผู้ใช้เป็นคนทั่วไป ไม่ใช่แพทย์ ห้ามฟันธงว่าเป็นโรค)
export const RECOMMENDATIONS: Record<RiskLevel, string[]> = {
  LOW: [ "Continue routine monitoring and a healthy lifestyle"],
  MODERATE: ["Lifestyle modification and medical control (e.g., BP, lipid, glucose)"],
  HIGH: ["Intensive risk management and close follow-up"],
};

/** คำอธิบายสั้นๆ ข้างเกจ */
export const RISK_EXPLANATIONS: Record<RiskLevel, string> = {
  LOW: "Continue routine monitoring and a healthy lifestyle",
  MODERATE: "Lifestyle modification and medical control (e.g., BP, lipid, glucose)*",
  HIGH: "Intensive risk management and close follow-up",
};

/** ข้อความสั้นข้างแต่ละครั้งในหน้าประวัติ */
export const RISK_ACTIONS: Record<RiskLevel, string> = {
  LOW: "ตรวจสุขภาพตามปกติ",
  MODERATE: "ตรวจสุขภาพและติดตามทุกปี",
  HIGH: "ควรพบแพทย์เพื่อตรวจเพิ่ม",
};
