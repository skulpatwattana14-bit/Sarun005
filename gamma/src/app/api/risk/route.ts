import { prisma } from "@/lib/db";
import { MODEL_VERSION, predictRisk } from "@/lib/risk-model";

// API ตัวอย่าง: ดูผลของสมการและบันทึกแถวลงฐานข้อมูลได้โดยไม่ต้องมีฟอร์ม (ฟอร์มจริงทำในวันที่ 3)
//   GET  /api/risk?gender=1&age=45&bmi=25&sbp=130&dbp=85&fbs=100&cholesterol=200&triglycerides=150&hdl=50&ldl=100&smoking=1&alcohol=1  ->  JSON ผลของสมการ
//   POST /api/risk?...(พารามิเตอร์เดียวกัน)  ->  คำนวณแล้วบันทึกแถวใหม่ลงฐานข้อมูล (เรียกจาก DevTools Console: fetch("/api/risk?age=45...", { method: "POST" }))
// ยังไม่ตรวจค่าและไม่ล็อกอิน เป็นของชั่วคราวสำหรับดูผล (วันที่ 3 ใช้ฟอร์ม + Zod + Server Action แทน และลบไฟล์นี้)
// [แก้] วัน 2: เปลี่ยนชื่อพารามิเตอร์ให้ตรงกับช่องของคุณ และช่องใน data: {...} ให้ตรงกับ model Assessment ใน prisma/schema.prisma

function readInput(request: Request) {
  const p = new URL(request.url).searchParams;
  return {
    gender: Number(p.get("gender")),
    age: Number(p.get("age")),
    bmi: Number(p.get("bmi")),
    sbp: Number(p.get("sbp")),
    dbp: Number(p.get("dbp")),
    fbs: Number(p.get("fbs")),
    cholesterol: Number(p.get("cholesterol")),
    triglycerides: Number(p.get("triglycerides")),
    hdl: Number(p.get("hdl")),
    ldl: Number(p.get("ldl")),
    smoking: Number(p.get("smoking")),
    alcohol: Number(p.get("alcohol")),
  };
}

export async function GET(request: Request) {
  return Response.json(predictRisk(readInput(request)));
}

export async function POST(request: Request) {
  const input = readInput(request);
  const result = predictRisk(input);
  // โมเดลใช้เลข 0/1 แต่ฐานข้อมูลเก็บตามความหมาย (enum) จึงแปลงตอนบันทึก
  const row = await prisma.assessment.create({
    data: {
      ...input,
      gender: input.gender === 1 ? "MALE" : "FEMALE",
      smoking: input.smoking === 1 ? "SMOKE" : "NOSMOKE",
      alcohol: input.alcohol === 1 ? "ALCOHOL" : "NOALCOHOL",
      ...result,
      modelVersion: MODEL_VERSION,
    },
  });
  return Response.json({ id: row.id, probability: row.probability });
}
