"use client";

import { useState } from "react";

type DataPoint = { date: string; time: string; full: string; percent: number };

const WIDTH = 600;
const HEIGHT = 250;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 18;
const PAD_B = 46;
const PLOT_W = WIDTH - PAD_L - PAD_R;
const PLOT_H = HEIGHT - PAD_T - PAD_B;

export function RiskChart({ data, cutoff }: { data: DataPoint[]; cutoff: number }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (data.length === 0) return null;

  const cutoffPct = Math.round(cutoff * 100);
  const toX = (i: number) =>
    data.length === 1 ? PAD_L + PLOT_W / 2 : PAD_L + (i / (data.length - 1)) * PLOT_W;
  const toY = (pct: number) => PAD_T + ((100 - pct) / 100) * PLOT_H;

  const cutoffY = toY(cutoffPct);
  const yTicks = [0, cutoffPct, 100];

  const points = data.map((d, i) => ({
    ...d,
    x: toX(i),
    y: toY(d.percent),
  }));

  const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  // Points are spaced evenly (one per assessment). Up to 5 ticks carry date and time, always including first and last.
  const xLabelStep = Math.max(1, Math.ceil((data.length - 1) / 4));
  const labelIndexes = new Set<number>();
  for (let i = 0; i < data.length; i += xLabelStep) labelIndexes.add(i);
  if (data.length > 1) {
    const last = data.length - 1;
    const prev = [...labelIndexes].pop();
    if (prev !== undefined && prev !== last && last - prev < xLabelStep / 2) labelIndexes.delete(prev);
    labelIndexes.add(last);
  }
  const showValues = data.length <= 8;
  const activePoint = activeIndex !== null ? points[activeIndex] : null;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full min-w-[480px] overflow-visible"
        role="group"
        aria-label="กราฟแนวโน้มความเสี่ยง"
      >

        {yTicks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={PAD_L}
                y1={y}
                x2={WIDTH - PAD_R}
                y2={y}
                stroke="#EAECE8"
                strokeDasharray="3 3"
              />
              <text
                x={PAD_L - 8}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                fill="#5C6663"
                fontSize="13"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* High risk threshold line (35%) */}
        <line
          x1={PAD_L}
          y1={cutoffY}
          x2={WIDTH - PAD_R}
          y2={cutoffY}
          stroke="#BE123C"
          strokeDasharray="4 3"
          strokeWidth={1.25}
          strokeOpacity={1}
        />

        <line
          x1={PAD_L}
          y1={PAD_T + PLOT_H}
          x2={WIDTH - PAD_R}
          y2={PAD_T + PLOT_H}
          stroke="#E4E7E2"
        />

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#0F766E"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map((p, i) => {
          const isActive = activeIndex === i;
          const showLabel = labelIndexes.has(i);
          return (
            <g key={`${p.date}-${i}`}>
              {showLabel && (
                <text
                  x={p.x}
                  y={PAD_T + PLOT_H + 18}
                  textAnchor={i === 0 && points.length > 1 ? "start" : i === points.length - 1 && i > 0 ? "end" : "middle"}
                  fill="#5C6663"
                  fontSize="13"
                >
                  <tspan x={p.x}>{p.date}</tspan>
                  <tspan x={p.x} dy="16">{p.time}</tspan>
                </text>
              )}
              {showValues && (
                <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#111817" fontSize="13" fontWeight="600">
                  {p.percent.toFixed(1)}%
                </text>
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 6 : 4.5}
                fill="#0F766E"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={14}
                fill="transparent"
                className="cursor-pointer focus:outline-none focus-visible:stroke-teal-700 focus-visible:stroke-[3]"
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(i)}
                onBlur={() => setActiveIndex(null)}
                tabIndex={0}
                aria-label={`${p.full}: ${p.percent.toFixed(1)}%`}
              />
            </g>
          );
        })}

        {activePoint && (
          <g
            transform={`translate(${Math.min(WIDTH - 125, Math.max(PAD_L, activePoint.x - 55))}, ${Math.max(4, activePoint.y - 44)})`}
            className="pointer-events-none"
          >
            <rect width={110} height={38} rx={6} fill="#111817" />
            <text x={55} y={13} textAnchor="middle" fill="#D1D5DB" fontSize="12">
              {activePoint.full}
            </text>
            <text x={55} y={30} textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
              {activePoint.percent.toFixed(1)}%
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
