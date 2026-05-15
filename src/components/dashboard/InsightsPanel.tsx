"use client"

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
} from "recharts"

import { Card } from "@/components/ui/card"

const data = [
  { year: 1990, vegetation: 92 },
  { year: 2000, vegetation: 84 },
  { year: 2010, vegetation: 68 },
  { year: 2020, vegetation: 52 },
  { year: 2025, vegetation: 44 },
]

export function InsightsPanel() {
  return (
    <div className="grid grid-cols-4 gap-4 px-4 pb-4">
      <MetricCard title="Vegetation Change" value="-32%" />
      <MetricCard title="Urban Growth" value="+48%" />
      <MetricCard title="Water Loss" value="-12%" />

      <Card className="border-white/10 bg-black/60 p-4 backdrop-blur-xl">
        <p className="mb-3 text-sm text-zinc-400">
          Historical Trend
        </p>

        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <Tooltip />
              <Area
                type="monotone"
                dataKey="vegetation"
                stroke="#22c55e"
                fill="#22c55e"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}

function MetricCard({
  title,
  value,
}: {
  title: string
  value: string
}) {
  return (
    <Card className="border-white/10 bg-black/60 p-4 backdrop-blur-xl">
      <p className="text-sm text-zinc-400">{title}</p>

      <h2 className="mt-3 text-3xl font-bold text-white">
        {value}
      </h2>
    </Card>
  )
}