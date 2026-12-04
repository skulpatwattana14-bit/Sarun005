import { MODERATE_CUTOFF, RISK_CUTOFF } from "@/lib/risk-model";

type RiskLevel = "LOW" | "MODERATE" | "HIGH";

// ช่วงสีของเกจอ่านจุดตัดจาก src/lib/risk-model.ts โดยตรง แก้จุดตัดที่นั่นที่เดียว เกจก็เปลี่ยนตาม
// [แก้] วัน 3: เปลี่ยนชื่อระดับ (ต่ำ / ปานกลาง / สูง) ให้ตรงกับของโครงงานคุณ
// TODO: ถ้าชื่อระดับของคุณไม่ใช่ ต่ำ / ปานกลาง / สูง ให้เปลี่ยน label ด้านล่าง
const SEGMENTS: { from: number; to: number; color: string; label: string }[] = [
  { from: 0, to: MODERATE_CUTOFF, color: "#059669", label: "ต่ำ" },
  { from: MODERATE_CUTOFF, to: RISK_CUTOFF, color: "#d97706", label: "ปานกลาง" },
  { from: RISK_CUTOFF, to: 1, color: "#e11d48", label: "สูง" },
];

const CX = 145;
const CY = 124;
const R = 92;

function probToAngle(prob: number): number {
  const clamped = Math.min(1, Math.max(0, prob));
  return Math.PI * (1 - clamped);
}

function polarToCartesian(angleRad: number, radius: number): { x: number; y: number } {
  return {
    x: CX + radius * Math.cos(angleRad),
    y: CY - radius * Math.sin(angleRad),
  };
}

function describeArc(startProb: number, endProb: number): string {
  const startAngle = probToAngle(startProb);
  const endAngle = probToAngle(endProb);
  const start = polarToCartesian(startAngle, R);
  const end = polarToCartesian(endAngle, R);
  const largeArcFlag = startAngle - endAngle > Math.PI ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${R} ${R} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const BADGE_COLORS: Record<RiskLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-800 border-emerald-200",
  MODERATE: "bg-amber-50 text-amber-800 border-amber-200",
  HIGH: "bg-rose-50 text-rose-800 border-rose-200",
};

export function RiskGauge({
  probability,
  riskLevel,
  riskLabel,
}: {
  probability: number;
  riskLevel?: RiskLevel;
  riskLabel?: string;
}) {
  const clamped = Math.min(1, Math.max(0, probability));
  const rotationDeg = -90 + clamped * 180;
  const percentText = (clamped * 100).toFixed(1);

  const ticks = [
    { value: 0, label: "0%" },
    { value: MODERATE_CUTOFF, label: `${Math.round(MODERATE_CUTOFF * 100)}%` },
    { value: RISK_CUTOFF, label: `${Math.round(RISK_CUTOFF * 100)}%` },
    { value: 1, label: "100%" },
  ];

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 290 152"
        className="w-full max-w-[280px]"
        role="img"
        aria-label={riskLabel ? `ความน่าจะเป็น ${percentText}% (${riskLabel})` : "ยังไม่มีผลประเมิน"}
      >
        <title>{riskLabel ? `ความเสี่ยง ${percentText}% (${riskLabel})` : "ยังไม่มีผลประเมิน"}</title>

        <path
          d={describeArc(0, 1)}
          fill="none"
          stroke="#EAECE8"
          strokeWidth={18}
          strokeLinecap="butt"
        />

        {SEGMENTS.map((seg) => (
          <path
            key={seg.label}
            d={describeArc(seg.from, seg.to)}
            fill="none"
            stroke={seg.color}
            strokeWidth={14}
            strokeLinecap="butt"
          />
        ))}

        {ticks.map((tick) => {
          const angle = probToAngle(tick.value);
          const labelPos = polarToCartesian(angle, R + 28);
          return (
            <text
              key={tick.label}
              x={labelPos.x.toFixed(1)}
              y={labelPos.y.toFixed(1)}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#5C6663"
              fontSize="13"
              fontWeight="600"
            >
              {tick.label}
            </text>
          );
        })}

        <g
          style={{
            transform: `rotate(${rotationDeg.toFixed(2)}deg)`,
            transformOrigin: `${CX}px ${CY}px`,
            transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <polygon
            points={`${CX},${CY - (R - 14)} ${CX - 4.5},${CY} ${CX + 4.5},${CY}`}
            fill="#111817"
          />
        </g>
        <circle cx={CX} cy={CY} r={7} fill="#111817" />
        <circle cx={CX} cy={CY} r={3} fill="#FFFFFF" />
      </svg>

      <div className="-mt-1 text-center">
        <div className="text-4xl font-bold tracking-tight text-[#111817] tabular-nums sm:text-5xl">
          {percentText}%
        </div>
        <span className="mt-1 block text-sm font-medium text-[#5C6663]">
          ความน่าจะเป็นของความเสี่ยง
        </span>
        {riskLevel && riskLabel && (
          <span
            className={`mt-2.5 inline-block rounded-md border px-3 py-1 text-sm font-semibold ${BADGE_COLORS[riskLevel]}`}
          >
            {riskLabel}
          </span>
        )}
      </div>
    </div>
  );
}
