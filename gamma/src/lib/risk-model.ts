// PURE: ห้าม import Prisma, Next หรือ React ในไฟล์นี้ (ทดสอบง่าย และรันได้ทั้งฝั่ง server และเบราว์เซอร์)
//
// ===== โมเดลความเสี่ยง: สมการ logistic regression 12 ตัวแปร =====
// วันที่ 2: ใส่ตัวเลขของสมการคุณ (ค่าคงที่ น้ำหนักของแต่ละตัวแปร จุดตัด) แล้วเขียนเทสใน tests/risk-model.test.ts ให้ตรง
// ทุกจุดที่ต้องแก้มีเครื่องหมาย [แก้] และ // TODO ค้นหาได้ทั้งโปรเจกต์

export type RiskLevel = "LOW" | "MODERATE" | "HIGH";

// [แก้] วัน 2: ช่องข้อมูลที่รับเข้ามา ให้ตรงกับตารางใน design.md ส่วน 2 (ชื่อ ชนิด)
// ถ้าแก้ที่นี่ ต้องแก้ที่อื่นให้ตรงกันด้วย: prisma/schema.prisma, src/lib/validation.ts, src/app/assess/AssessForm.tsx, src/app/assess/actions.ts
export type RiskInput = {
  gender: number; // 0=หญิง, 1=ชาย
  age: number;
  bmi: number; // ดัชนีมวลกาย (BMI)
  sbp: number; // ความดันตัวบน (Systolic Blood Pressure)
  dbp: number; // ความดันตัวล่าง (Diastolic Blood Pressure)
  fbs: number; // น้ำตาลในเลือด (Fasting Blood Sugar)
  cholesterol: number; // คอเลสเตอรอลรวม (Total Cholesterol)
  triglycerides: number; // ไตรกลีเซอไรด์ (Triglycerides)
  hdl: number; // HDL (High-Density Lipoprotein)
  ldl: number; // LDL (Low-Density Lipoprotein)
  smoking: number; // 0=ไม่สูบ, 1=สูบ
  alcohol: number; // 0=ไม่ดื่ม, 1=ดื่ม
};

// [แก้] วัน 2: ค่าคงที่ของโมเดลคุณ คัดลอกจาก model.md
// TODO: ตั้งชื่อเวอร์ชันของโมเดล และใส่จุดตัด/ค่าคงที่ของสมการคุณ (ตอนนี้เป็นค่าชั่วคราว 0.5 / 0.25 / 0)
export const MODEL_VERSION = "V1";
export const RISK_CUTOFF = 0.46; // ตั้งแต่ค่านี้ขึ้นไป = ระดับ HIGH
export const MODERATE_CUTOFF = 0.25; // ตั้งแต่ค่านี้ขึ้นไป = ระดับ MODERATE (ถ้างานวิจัยไม่มีจุดตัดนี้ ให้ตัดสินใจเองและเขียนที่มาไว้)
export const INTERCEPT = -6.215; // TODO: ค่าคงที่ของสมการ (ถ้าสมการไม่มีให้ใส่ 0)

// [แก้] วัน 2: น้ำหนักของแต่ละช่อง (ยิ่งมาก ช่องนั้นยิ่งดันความเสี่ยงขึ้น ค่าติดลบ = ช่วยลดความเสี่ยง)
// TODO: แทน 0 ทุกตัวด้วยค่าสัมประสิทธิ์จากสมการของคุณ (ดูเครื่องหมายให้ถูก)
export const WEIGHT = {
  gender: 0.910, // 0=หญิง, 1=ชาย
  age: 0.083, // ต่อปี
  bmi: -0.143, // ดัชนีมวลกาย (BMI)
  sbp: 0.02, // ความดันตัวบน (SBP)
  dbp: 0.055, // ความดันตัวล่าง (DBP)
  fbs: 0.011, // น้ำตาลในเลือด (FBS)
  cholesterol: 0.003, // คอเลสเตอรอลรวม (Total Cholesterol)
  triglycerides: 0.002, // ไตรกลีเซอไรด์ (Triglycerides)
  hdl: -0.012, // HDL (High-Density Lipoprotein)
  ldl: 0.004, // LDL (Low-Density Lipoprotein)
  smoking: 0.792, // 0=ไม่สูบ, 1=สูบ
  alcohol: 1.240, // 0=ไม่ดื่ม, 1=ดื่ม
};

export const MEAN = { age: 0, bmi: 0, sbp: 0, dbp: 0, fbs: 0, cholesterol: 0, triglycerides: 0, hdl: 0, ldl: 0 };
export const SD = { age: 1, bmi: 1, sbp: 1, dbp: 1, fbs: 1, cholesterol: 1, triglycerides: 1, hdl: 1, ldl: 1 };
const std = (key: keyof typeof MEAN, value: number) => (value - MEAN[key]) / SD[key];

export type FactorImpact = {
  key: string;
  label: string;
  contribution: number;
  direction: "risk" | "protective" | "neutral";
};

/** ส่วนร่วมของแต่ละช่องต่อคะแนน Z (ใช้ทั้งรวมเป็น Z และแสดงกราฟน้ำหนักปัจจัย) */
function contributions(input: RiskInput): { key: string; label: string; value: number }[] {
  // [แก้] วัน 2: ให้ตรงกับช่องและสมการของคุณ (หนึ่งแถว = หนึ่งช่อง)
  return [
    { key: "gender", label: "เพศ", value: WEIGHT.gender * input.gender },
    { key: "age", label: "อายุ", value: WEIGHT.age * std("age", input.age) },
    { key: "bmi", label: "ดัชนีมวลกาย (BMI)", value: WEIGHT.bmi * std("bmi", input.bmi) },
    { key: "sbp", label: "ความดันตัวบน (SBP)", value: WEIGHT.sbp * std("sbp", input.sbp) },
    { key: "dbp", label: "ความดันตัวล่าง (DBP)", value: WEIGHT.dbp * std("dbp", input.dbp) },
    { key: "fbs", label: "น้ำตาลในเลือด (FBS)", value: WEIGHT.fbs * std("fbs", input.fbs) },
    { key: "cholesterol", label: "คอเลสเตอรอลรวม", value: WEIGHT.cholesterol * std("cholesterol", input.cholesterol) },
    { key: "triglycerides", label: "ไตรกลีเซอไรด์", value: WEIGHT.triglycerides * std("triglycerides", input.triglycerides) },
    { key: "hdl", label: "HDL", value: WEIGHT.hdl * std("hdl", input.hdl) },
    { key: "ldl", label: "LDL", value: WEIGHT.ldl * std("ldl", input.ldl) },
    { key: "smoking", label: "สูบบุหรี่", value: WEIGHT.smoking * input.smoking },
    { key: "alcohol", label: "ดื่มแอลกอฮอล์", value: WEIGHT.alcohol * input.alcohol },
  ];
}

/** คะแนน Z = ค่าคงที่ + ส่วนร่วมของทุกช่อง (ปัด 3 ตำแหน่ง) */
export function calculateZScore(input: RiskInput): number {
  const z = contributions(input).reduce((sum, c) => sum + c.value, INTERCEPT);
  return Math.round(z * 1000) / 1000;
}

/** แปลง Z เป็นความน่าจะเป็น 0 ถึง 1 ด้วยสูตร Sigmoid (ปัด 3 ตำแหน่ง) */
export function calculateProbability(zScore: number): number {
  const p = 1 / (1 + Math.exp(-zScore));
  return Math.round(p * 1000) / 1000;
}

/** จัดระดับ: ขอบล่างนับรวม (probability >= RISK_CUTOFF เป็น HIGH) */
export function classifyRisk(probability: number): RiskLevel {
  if (probability >= RISK_CUTOFF) return "HIGH";
  if (probability >= MODERATE_CUTOFF) return "MODERATE";
  return "LOW";
}

export function predictRisk(input: RiskInput): { zScore: number; probability: number; riskLevel: RiskLevel } {
  const zScore = calculateZScore(input);
  const probability = calculateProbability(zScore);
  return { zScore, probability, riskLevel: classifyRisk(probability) };
}

/** เรียงปัจจัยที่มีผลต่อ Z มากที่สุดก่อน เพื่อแสดงกราฟอธิบายผล */
export function calculateFactorImpacts(input: RiskInput): FactorImpact[] {
  return contributions(input)
    .map((c) => {
      const contribution = Math.round(c.value * 100) / 100;
      return {
        key: c.key,
        label: c.label,
        contribution,
        direction: contribution > 0.01 ? ("risk" as const) : contribution < -0.01 ? ("protective" as const) : ("neutral" as const),
      };
    })
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
}
