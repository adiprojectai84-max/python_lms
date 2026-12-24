"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const BRAND = "#4f46e5";
const GRID = "#e2e8f0";
const TEXT = { fill: "#526077", fontSize: 12 };
const TOOLTIP = {
  contentStyle: { borderRadius: 12, borderColor: GRID, fontSize: 13, boxShadow: "0 6px 20px -8px rgb(15 23 42 / 0.2)" },
  itemStyle: { color: "#0f172a" },
  cursor: { fill: "#f1f5f9" },
};

export function ActivityChart({ data }: { data: { day: string; lessons: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -28, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="day" tick={TEXT} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={16} />
        <YAxis allowDecimals={false} tick={TEXT} tickLine={false} axisLine={false} />
        <Tooltip {...TOOLTIP} formatter={(value) => [`${value} materi`, "Selesai"]} />
        <Bar dataKey="lessons" fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function QuizChart({ data, passingPercent }: { data: { title: string; percent: number }[]; passingPercent: number }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 36 + 56}>
      <BarChart data={data} layout="vertical" margin={{ top: 20, right: 44, left: 0, bottom: 0 }} accessibilityLayer>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value) => `${value}%`} tick={TEXT} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="title" width={136} tick={{ ...TEXT, fill: "#0f172a" }} tickLine={false} axisLine={{ stroke: GRID }} />
        <Tooltip {...TOOLTIP} formatter={(value) => [`${value}%`, "Nilai terbaik"]} />
        <Bar dataKey="percent" fill={BRAND} radius={[0, 4, 4, 0]} maxBarSize={20}>
          <LabelList dataKey="percent" position="right" formatter={(value) => `${value}%`} fill="#0f172a" fontSize={12} stroke="#fff" strokeWidth={4} paintOrder="stroke" />
        </Bar>
        <ReferenceLine
          x={passingPercent}
          stroke="#0f172a"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          label={{ value: `Batas lulus ${passingPercent}%`, position: "top", ...TEXT }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
