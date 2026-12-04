import { describe, expect, it } from "vitest";
import { calculateProbability, classifyRisk, predictRisk, RISK_CUTOFF, MODERATE_CUTOFF } from "@/lib/risk-model";

// เทสพื้นฐานที่ใช้ได้กับทุกโมเดล (ไม่ผูกกับตัวเลขของใคร)
describe("เคสขอบของจุดตัด", () => {
  it("ตรงจุดตัดเป็น HIGH (ขอบล่างนับรวม)", () => expect(classifyRisk(RISK_CUTOFF)).toBe("HIGH"));
  it("ต่ำกว่าจุดตัดนิดเดียวเป็น MODERATE", () => expect(classifyRisk(RISK_CUTOFF - 0.001)).toBe("MODERATE"));
  it("ตรงขอบ MODERATE เป็น MODERATE", () => expect(classifyRisk(MODERATE_CUTOFF)).toBe("MODERATE"));
  it("ต่ำกว่าขอบ MODERATE นิดเดียวเป็น LOW", () => expect(classifyRisk(MODERATE_CUTOFF - 0.001)).toBe("LOW"));
  it("z = 0 ได้ความน่าจะเป็น 0.5", () => expect(calculateProbability(0)).toBe(0.5));
});

// [แก้] วัน 2: เขียนเทสของสมการคุณ ค่าที่คาดต้องมาจากการคิดมือจากสมการ ไม่ใช่เอาผลจากโค้ดมาใส่
// TODO: เคสเสี่ยงสูง 1 เคส: ตั้งค่าอินพุตเอง คิด z และ p ด้วยมือ (หรือเครื่องคิดเลข) แล้วเขียน expect ตัวอย่าง:
//   const r = predictRisk({ gender: 1, age: 45, bmi: 25, sbp: 130, dbp: 85, fbs: 100, cholesterol: 200, triglycerides: 150, hdl: 50, ldl: 100, smoking: 1, alcohol: 1 });
//   expect(r.zScore).toBe(<z ที่คิดมือ>);  expect(r.probability).toBe(<p ที่คิดมือ>);  expect(r.riskLevel).toBe("HIGH");
// TODO: เคสเสี่ยงต่ำ 1 เคส (คิดมือเหมือนกัน)
// TODO: เคสที่ข้ามจุดตัด: เปลี่ยนค่าตัวแปร 1 ตัวทีละนิดจนระดับเปลี่ยน
// TODO: เคสที่คิดมือจากการบ้านวันที่ 1 (assignment/day1/homework/design.md ส่วน 3)
describe("predictRisk (เติมเอง)", () => {
  it("เรียกได้และคืนค่า zScore, probability, riskLevel", () => {
    const r = predictRisk({
      gender: 0, age: 30, bmi: 22, sbp: 110, dbp: 70, fbs: 85, cholesterol: 180, triglycerides: 100, hdl: 60, ldl: 90, smoking: 0, alcohol: 0,
    });
    expect(r).toHaveProperty("zScore");
    expect(r).toHaveProperty("probability");
    expect(["LOW", "MODERATE", "HIGH"]).toContain(r.riskLevel);
  });
});
