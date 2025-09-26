"use client"

import { Bar, BarChart, CartesianGrid, Label, ReferenceArea, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { bmiCategories } from "@/lib/bmi";

type BmiResultChartProps = {
  bmi: number;
  minRange: number;
  maxRange: number;
  step: number;
};

export function BmiResultChart({ bmi, minRange, maxRange, step }: BmiResultChartProps) {
  if (bmi <= 0) return null;

  // Ensure step is at least 1 to avoid infinite loops or overly dense ticks
  const safeStep = Math.max(1, Math.floor(step));
  const ticks = Array.from(
      { length: Math.floor((maxRange - minRange) / safeStep) + 1 },
      (_, i) => Math.round(minRange + i * safeStep)
  );
  const uniqueTicks = [...new Set(ticks)];
  if (!uniqueTicks.includes(Math.round(maxRange))) {
    uniqueTicks.push(Math.round(maxRange));
    uniqueTicks.sort((a,b) => a - b);
  }

  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={[{ bmi }]}
          margin={{ top: 40, right: 20, left: 20, bottom: 5 }}
          barCategoryGap={0}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            type="number"
            dataKey="bmi"
            domain={[minRange, maxRange]}
            ticks={uniqueTicks}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickLine={{ stroke: 'hsl(var(--border))' }}
            interval="preserveStartEnd"
            padding={{ left: 10, right: 10 }}
          />
          <YAxis hide={true} domain={[0, 10]}/>

          {bmiCategories.map((category) => (
            <ReferenceArea
              key={category.name}
              x1={category.min}
              x2={category.max}
              y1={0}
              y2={10}
              fill={category.color}
              fillOpacity={0.2}
              ifOverflow="visible"
            />
          ))}

          <ReferenceLine
            x={bmi}
            stroke="hsl(var(--primary))"
            strokeWidth={3}
            ifOverflow="extendDomain"
          >
             <Label
                value={`Your BMI: ${bmi.toFixed(1)}`}
                position="top"
                fill="hsl(var(--primary))"
                fontSize={16}
                fontWeight="bold"
            />
          </ReferenceLine>

          {/* This Bar is invisible, just to define the chart area */}
          <Bar dataKey="bmi" fill="transparent" isAnimationActive={false} barSize={1} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
