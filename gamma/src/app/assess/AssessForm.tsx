"use client";

import { useActionState, useState } from "react";
import { calculateFactorImpacts, MODEL_VERSION, predictRisk, type RiskInput } from "@/lib/risk-model";
import { RECOMMENDATIONS, RISK_EXPLANATIONS, RISK_LABELS } from "@/lib/risk-ui";
import { CheckIcon } from "../Icons";
import { RiskGauge } from "../RiskGauge";
import { saveAssessment, type FormState } from "./actions";

// หน้าประเมิน 3 ช่อง: ซ้าย = ฟอร์ม | กลาง = ผลแบบทันที (คำนวณในเบราว์เซอร์ด้วย risk-model.ts เดียวกับ server) | ขวา = น้ำหนักปัจจัยและคำแนะนำ
// บนจอใหญ่ทุกช่องสูงเท่ากัน ถ้าช่องในฟอร์มเยอะ (เช่น 12 ช่อง) ฟอร์มจะเลื่อนอยู่ข้างใน ปุ่มบันทึกอยู่ล่างสุดเสมอ แก้ข้อความ สี และหน้าตาได้ตามใจ ทั้งหมดเป็น Tailwind class

// ===== [แก้] วัน 3: รายการช่องของฟอร์ม (แก้ที่นี่ที่เดียว แล้วแก้ toInput ด้านล่างให้ตรงกัน) =====
// name ต้องตรงกับคีย์ใน src/lib/validation.ts และ formData.get(...) ใน actions.ts
type NumberField = { kind: "number"; name: string; label: string; unit: string; min: number; max: number; decimal?: boolean };
type SelectField = { kind: "select"; name: string; label: string; options: { value: string; label: string }[] };
type CheckField = { kind: "check"; name: string; label: string };
type Field = NumberField | SelectField | CheckField;

// TODO: แก้รายการช่องให้เป็นของคุณ (หนึ่งแถว = หนึ่งช่อง: ชื่อ ป้าย หน่วย ช่วงต่ำสุด/สูงสุด) ตามตารางใน design.md ส่วน 2
const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "ข้อมูลทั่วไป",
    fields: [
      { kind: "select", name: "gender", label: "เพศ", options: [{ value: "FEMALE", label: "หญิง" }, { value: "MALE", label: "ชาย" }] },
      { kind: "number", name: "age", label: "อายุ", unit: "ปี", min: 18, max: 100 },
      { kind: "number", name: "bmi", label: "ดัชนีมวลกาย (BMI)", unit: "กก./ม.²", min: 12, max: 80, decimal: true },
    ],
  },
  {
    title: "ความดันโลหิต",
    fields: [
      { kind: "number", name: "sbp", label: "ความดันตัวบน", unit: "mmhg", min: 70, max: 250 },
      { kind: "number", name: "dbp", label: "ความดันตัวล่าง", unit: "mmhg", min: 40, max: 150 },
    ],
  },
  {
    title: "ผลเลือด",
    fields: [
      { kind: "number", name: "fbs", label: "น้ำตาลในเลือด", unit: "mg/dL", min: 40, max: 500 },
      { kind: "number", name: "cholesterol", label: "คอเลสเตอรอลรวม", unit: "mg/dL", min: 40, max: 500 }, 
      { kind: "number", name: "triglycerides", label: "ไตรกลีเซอไรด์", unit: "mg/dL", min: 20, max: 1000 }, 
      { kind: "number", name: "hdl", label: "HDL-C", unit: "mg/dL", min: 10, max: 450 },
      { kind: "number", name: "ldl", label: "LDL-C", unit: "mg/dL", min: 20, max: 400 },
    ],
  },
    {
    title: "พฤติกรรม",
    fields: [  
      { kind: "check", name: "smoking", label: "สูบบุหรี่"  },
      { kind: "check", name: "alcohol", label: "ดื่มแอลกอฮอล์" },
    ]
  },
  // TODO: เพิ่มกลุ่ม "ความดันโลหิต" (sbp, dbp) ตามแบบกลุ่มด้านบน
  // TODO: เพิ่มกลุ่ม "ผลเลือด" (fbs, cholesterol, triglycerides, hdl, ldl) ใช้ kind: "number" พร้อมหน่วยและช่วงจาก design.md
  // TODO: เพิ่มกลุ่ม "พฤติกรรม" (smoking, alcohol) ใช้ kind: "check"
];

// [แก้] วัน 3: แปลงค่าในฟอร์มเป็น RiskInput ของโมเดล (ชื่อและชนิดต้องตรงกับ RiskInput ใน risk-model.ts)
// ถ้ามีช่องไหนยังกรอกไม่ถูก คืน null (ผลทันทีจะยังไม่แสดง)
type Values = Record<string, string | boolean>;
// TODO: แปลงค่าในฟอร์มเป็น RiskInput ของคุณ (ชื่อช่องและชนิดต้องตรงกับ risk-model.ts)
function toInput(v: Values): RiskInput | null {
  const n = (name: string) => Number(v[name]);
  const ok = (f: NumberField) => v[f.name] !== "" && Number.isFinite(n(f.name)) && n(f.name) >= f.min && n(f.name) <= f.max;
  const numbers = GROUPS.flatMap((g) => g.fields).filter((f): f is NumberField => f.kind === "number");
  if (!numbers.every(ok)) return null;
  return {
    gender: v.gender === "MALE" ? 1 : 0,
    age: Math.round(n("age")), // Math.round(10.5) > 11 
    bmi: n("bmi"),
    sbp: n("sbp"),
    dbp: n("dbp"),
    fbs: n("fbs"),
    cholesterol: n("cholesterol"),
    triglycerides: n("triglycerides"),
    hdl: n("hdl"),
    ldl: n("ldl"),
    smoking: v.smoking ? 1 : 0,
    alcohol: v.alcohol ? 1 : 0,
    // TODO: เติมที่เหลือตามแบบด้านบน: sbp, dbp, fbs, cholesterol, triglycerides, hdl, ldl (n("ชื่อช่อง")) และ smoking, alcohol (v.ชื่อช่อง ? 1 : 0)
  };
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#8A938F] bg-white px-3 py-2.5 text-base font-semibold text-[#111817] tabular-nums";

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm font-medium text-rose-700">
      {messages[0]}
    </p>
  );
}

// id + initial: ใช้ตอน "แก้ไข" ผลเดิม (หน้า /result/[id]/edit) ถ้าไม่ส่งมาคือประเมินครั้งใหม่
export function AssessForm({ id, initial }: { id?: string; initial?: Values } = {}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveAssessment, {});
  const errs = (state.errors ?? {}) as Record<string, string[] | undefined>;

  // ค่าที่ผู้ใช้กรอก เก็บใน state เพื่อคำนวณผลทันทีที่พิมพ์ (และไม่หายเมื่อ server ตอบ error)
  const [values, setValues] = useState<Values>(() =>
    initial ??
    Object.fromEntries(
      GROUPS.flatMap((g) => g.fields).map((f) => [f.name, f.kind === "check" ? false : f.kind === "select" ? f.options[0].value : ""]),
    ),
  );
  const set = (name: string, value: string | boolean) => setValues((prev) => ({ ...prev, [name]: value }));

  // ผลแบบทันที: ใช้ฟังก์ชันสมการเดียวกับที่ server ใช้ (ฟังก์ชันสมการเป็น pure จึงรันได้ทั้งสองฝั่ง)
  const input = toInput(values);
  const live = input
    ? (() => {
        const prediction = predictRisk(input);
        const impacts = calculateFactorImpacts(input);
        return {
          ...prediction,
          riskLabel: RISK_LABELS[prediction.riskLevel],
          recommendations: RECOMMENDATIONS[prediction.riskLevel],
          impacts,
          maxImpact: Math.max(0.5, ...impacts.map((i) => Math.abs(i.contribution))),
        };
      })()
    : null;
  const idleImpacts = calculateFactorImpacts({
    gender: 0, age: 0, bmi: 0, sbp: 0, dbp: 0, fbs: 0, cholesterol: 0, triglycerides: 0, hdl: 0, ldl: 0, smoking: 0, alcohol: 0,
  });

  return (
    // lg:h-[38rem] = ความสูงคงที่ของทั้ง 3 ช่องบนจอใหญ่ ปรับตัวเลขนี้ได้ ส่วนที่เกินจะเลื่อนข้างใน (overflow-y-auto)
    <div className="grid grid-cols-1 gap-4 lg:h-[38rem] lg:grid-cols-12">
      {/* ซ้าย: ฟอร์ม (ส่วนช่องกรอกเลื่อนข้างในได้ ปุ่มบันทึกติดอยู่ล่าง) */}
      <section className="flex min-h-0 flex-col rounded-xl border border-[#E4E7E2] bg-white p-4 sm:p-5 lg:col-span-4">
        <h2 className="text-base font-bold text-[#111817]">บันทึกค่าสุขภาพของคุณ</h2>

        <form action={formAction} className="mt-3 flex min-h-0 flex-1 flex-col gap-3" noValidate>
          {id && <input type="hidden" name="id" value={id} />}
          <div className="flex min-h-0 flex-1 flex-col gap-3 lg:overflow-y-auto lg:pr-1">
            {GROUPS.map((group) => (
              <fieldset key={group.title} className="grid grid-cols-2 gap-3 rounded-lg border border-[#E4E7E2] bg-[#F7F8F6]/60 p-3">
                <legend className="px-1 text-sm font-semibold text-[#3F4947]">{group.title}</legend>
                {group.fields.map((f) => {
                  if (f.kind === "check") {
                    return (
                      <label
                        key={f.name}
                        className="col-span-2 flex min-h-11 cursor-pointer items-center justify-between gap-3 text-base text-[#111817] lg:min-h-9"
                      >
                        <span>{f.label}</span>
                        <input
                          type="checkbox"
                          name={f.name}
                          checked={Boolean(values[f.name])}
                          onChange={(e) => set(f.name, e.target.checked)}
                          className="h-5 w-5 shrink-0 accent-teal-700"
                        />
                      </label>
                    );
                  }
                  return (
                    <div key={f.name} className={f.kind === "select" ? "col-span-2" : ""}>
                      {/* ช่องตัวเลข: min-h-10 + justify-end ป้ายยาวกี่บรรทัด (สูงสุด 2) ช่องกรอกก็อยู่แนวเดียวกัน */}
                      <label htmlFor={f.name} className={`flex flex-col justify-end text-sm font-semibold leading-5 text-[#111817] ${f.kind === "number" ? "min-h-10" : ""}`}>
                        <span>
                          {f.label}
                          {f.kind === "number" && <span className="font-normal text-[#5C6663]"> ({f.unit})</span>}
                        </span>
                      </label>
                      {f.kind === "select" ? (
                        <select
                          id={f.name}
                          name={f.name}
                          value={String(values[f.name])}
                          onChange={(e) => set(f.name, e.target.value)}
                          aria-invalid={Boolean(errs[f.name])}
                          aria-describedby={errs[f.name] ? `${f.name}-error` : undefined}
                          className={inputClass}
                        >
                          {f.options.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={f.name}
                          name={f.name}
                          inputMode={f.decimal ? "decimal" : "numeric"}
                          autoComplete="off"
                          value={String(values[f.name])}
                          onChange={(e) => set(f.name, e.target.value)}
                          aria-invalid={Boolean(errs[f.name])}
                          aria-describedby={errs[f.name] ? `${f.name}-error` : undefined}
                          className={inputClass}
                        />
                      )}
                      <FieldError id={`${f.name}-error`} messages={errs[f.name]} />
                    </div>
                  );
                })}
              </fieldset>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {state.message && (
              <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-2.5 text-sm text-rose-900">
                {state.message}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-teal-700 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
            >
              {pending ? "กำลังบันทึก..." : id ? "บันทึกการแก้ไข" : "บันทึกผลการประเมิน"}
            </button>
          </div>
        </form>
      </section>

      {/* กลาง: ผลแบบทันที */}
      <section className="flex min-h-0 flex-col justify-between rounded-xl border border-[#E4E7E2] bg-white p-4 sm:p-5 lg:col-span-4 lg:overflow-y-auto">
        <h2 className="mb-2 text-base font-bold text-[#111817]">ผลการประเมินแบบทันที</h2>
        <div className="my-auto py-2">
          <RiskGauge probability={live ? live.probability : 0} riskLevel={live?.riskLevel} riskLabel={live?.riskLabel} />
        </div>
        {live && <p className="mt-2 text-base leading-relaxed text-[#111817]">{RISK_EXPLANATIONS[live.riskLevel]}</p>}
        {live && (
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E4E7E2] pt-4 text-center">
            <div className="rounded-lg bg-[#F7F8F6] p-3">
              <span className="block text-sm text-[#5C6663]">Risk Score (Z)</span>
              <span className="mt-1 block text-base font-bold tabular-nums text-[#111817]">{live.zScore.toFixed(2)}</span>
            </div>
            <div className="rounded-lg bg-[#F7F8F6] p-3">
              <span className="block text-sm text-[#5C6663]">เวอร์ชันโมเดล</span>
              <span className="mt-1 block text-sm font-bold text-teal-800">{MODEL_VERSION}</span>
            </div>
          </div>
        )}
      </section>

      {/* ขวา: น้ำหนักปัจจัย (เลื่อนข้างในได้ ช่องกี่ตัวก็ได้) และคำแนะนำ */}
      <section className="flex min-h-0 flex-col gap-4 rounded-xl border border-[#E4E7E2] bg-white p-4 sm:p-5 lg:col-span-4">
        <div className="flex min-h-0 flex-1 flex-col">
          <h2 className="mb-3 text-base font-bold text-[#111817]">น้ำหนักปัจจัยที่มีผล</h2>
          <div className="min-h-0 flex-1 space-y-2 lg:overflow-y-auto lg:pr-1">
            {(live?.impacts ?? idleImpacts).map((item) => {
              const widthPct = Math.max(6, Math.round((Math.abs(item.contribution) / (live?.maxImpact ?? 0.5)) * 100));
              const barColor =
                item.direction === "risk" ? "bg-rose-500" : item.direction === "protective" ? "bg-emerald-600" : "bg-[#D5DAD3]";
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#111817]">{item.label}</span>
                    <span className="font-semibold tabular-nums text-[#5C6663]">
                      {item.contribution > 0 ? `+${item.contribution.toFixed(2)}` : item.contribution.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAECE8]">
                    <div className={`h-full rounded-full transition-all duration-200 ${barColor}`} style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 border-t border-[#E4E7E2] pt-4">
          <h2 className="mb-2.5 text-base font-bold text-[#111817]">คำแนะนำเบื้องต้น</h2>
          {!live && <p className="text-base text-[#5C6663]">จะแสดงเมื่อกรอกข้อมูลครบ</p>}
          <ul className="space-y-2">
            {(live?.recommendations ?? []).map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-base leading-relaxed text-[#111817]">
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                  <CheckIcon className="h-2.5 w-2.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
