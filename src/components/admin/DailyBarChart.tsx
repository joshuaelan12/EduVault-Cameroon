'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

/** Single-series daily bar chart with a hover tooltip. */
export function DailyBarChart({
  data,
  label,
  formatValue = (v) => String(v),
}: {
  data: { label: string; value: number }[];
  label: string;
  formatValue?: (v: number) => string;
}) {
  const config = { value: { label, color: 'hsl(var(--primary))' } } satisfies ChartConfig;
  return (
    <ChartContainer config={config} className="aspect-auto h-[240px] w-full">
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} fontSize={12} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={48}
          fontSize={12}
          allowDecimals={false}
          tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
        />
        <ChartTooltip
          cursor={{ fill: 'hsl(var(--muted))' }}
          content={<ChartTooltipContent formatter={(value) => <span className="font-mono font-medium">{formatValue(Number(value))}</span>} />}
        />
        <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ChartContainer>
  );
}
