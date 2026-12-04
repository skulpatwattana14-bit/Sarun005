type Point = { date: string; value: number };

const W = 320;
const H = 150;
const PAD = { l: 36, r: 12, t: 16, b: 26 };

/** Small line chart with an optional shaded reference band. Server-rendered, no interaction. */
export function MetricChart({
  points,
  unit,
  band,
  bandLabel,
}: {
  points: Point[];
  unit: string;
  band?: [number, number];
  bandLabel?: string;
}) {
  const values = points.map((p) => p.value);
  const lo = Math.min(...values, ...(band ?? []));
  const hi = Math.max(...values, ...(band ?? []));
  const span = hi - lo || 1;
  const min = lo - span * 0.15;
  const max = hi + span * 0.15;
  const x = (i: number) => PAD.l + (points.length === 1 ? (W - PAD.l - PAD.r) / 2 : (i / (points.length - 1)) * (W - PAD.l - PAD.r));
  const y = (v: number) => PAD.t + ((max - v) / (max - min)) * (H - PAD.t - PAD.b);
  const showValues = points.length <= 6;
  const last = points.length - 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`แนวโน้ม ${unit}`}>
      {band && (
        <g>
          <rect x={PAD.l} y={y(band[1])} width={W - PAD.l - PAD.r} height={y(band[0]) - y(band[1])} fill="#CCFBF1" opacity={0.6} />
          {bandLabel && (
            <text x={W - PAD.r - 4} y={y(band[1]) + 14} textAnchor="end" fontSize="12" fill="#115E59">
              {bandLabel}
            </text>
          )}
        </g>
      )}
      {[min + (max - min) * 0.1, (min + max) / 2, max - (max - min) * 0.1].map((t) => (
        <text key={t} x={PAD.l - 6} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="12" fill="#5C6663">
          {t.toFixed(unit === "BMI" ? 1 : 0)}
        </text>
      ))}
      <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#E4E7E2" />
      {points.length > 1 && (
        <polyline
          fill="none"
          stroke="#0F766E"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ")}
        />
      )}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r={4} fill="#0F766E" stroke="#fff" strokeWidth={2} />
          {(showValues || i === last) && (
            <text x={x(i)} y={y(p.value) - 9} textAnchor={i === last && points.length > 1 ? "end" : "middle"} fontSize="12" fontWeight="600" fill="#111817">
              {p.value.toFixed(unit === "BMI" ? 1 : 0)}
            </text>
          )}
        </g>
      ))}
      <text x={PAD.l} y={H - 7} fontSize="12" fill="#5C6663">
        {points[0].date}
      </text>
      {points.length > 1 && (
        <text x={W - PAD.r} y={H - 7} textAnchor="end" fontSize="12" fill="#5C6663">
          {points[last].date}
        </text>
      )}
    </svg>
  );
}
