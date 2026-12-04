import { describe, expect, it } from "vitest";
import { assessmentSchema } from "@/lib/validation";

const ok = {
  gender: "MALE", age: "45", bmi: "25", sbp: "130", dbp: "85", fbs: "100",
  cholesterol: "200", triglycerides: "150", hdl: "50", ldl: "100", smoking: true, alcohol: false,
};

// [แก้] วัน 3: เมื่อเปลี่ยนช่องหรือช่วงค่าใน validation.ts ให้แก้เทสให้ตรง
describe("assessmentSchema", () => {
  it("ข้อความที่เป็นตัวเลขถูกแปลงเป็นเลข", () => {
    const r = assessmentSchema.safeParse(ok);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.age).toBe(45);
      expect(r.data.sbp).toBe(130);
    }
  });

  it("ตัวอักษรในช่องตัวเลขไม่ผ่าน และมีข้อความภาษาไทย", () => {
    const r = assessmentSchema.safeParse({ ...ok, age: "abc" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe("กรุณากรอกอายุเป็นตัวเลข");
  });

  it("เว้นว่างไม่ผ่าน (ไม่ใช่ 0)", () => {
    expect(assessmentSchema.safeParse({ ...ok, bmi: "" }).success).toBe(false);
  });

  it("ตรงขอบช่วงผ่าน เกินขอบนิดเดียวไม่ผ่าน", () => {
    expect(assessmentSchema.safeParse({ ...ok, age: "18" }).success).toBe(true);
    expect(assessmentSchema.safeParse({ ...ok, age: "17" }).success).toBe(false);
    expect(assessmentSchema.safeParse({ ...ok, sbp: "250" }).success).toBe(true);
    expect(assessmentSchema.safeParse({ ...ok, sbp: "251" }).success).toBe(false);
  });

  it("อายุต้องเป็นจำนวนเต็ม", () => {
    expect(assessmentSchema.safeParse({ ...ok, age: "45.5" }).success).toBe(false);
  });

  it("เพศต้องเป็น FEMALE หรือ MALE", () => {
    expect(assessmentSchema.safeParse({ ...ok, gender: "OTHER" }).success).toBe(false);
  });
});

// TODO: เพิ่มเทสของคุณอย่างน้อย 3 เคส (ค่าที่คาดต้องมาจากช่วงในตาราง design.md ของคุณ ไม่ใช่เอาผลจากโค้ดมาใส่)
