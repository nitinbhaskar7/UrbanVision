"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

type ComparePanelProps = {
  results: Record<string, any>
}

const METRICS = [
  "Sustainability Index",
  "AnnualCrop",
  "Forest",
  "HerbaceousVegetation",
  "Highway",
  "Industrial",
  "Pasture",
  "PermanentCrop",
  "Residential",
  "River",
  "SeaLake",
]

const CLASS_COLORS: Record<string, string> = {
  SustainabilityIndex: "#10b981",

  AnnualCrop: "#eab308",
  Forest: "#16a34a",
  HerbaceousVegetation: "#84cc16",
  Highway: "#6b7280",
  Industrial: "#ea580c",
  Pasture: "#65a30d",
  PermanentCrop: "#22c55e",
  Residential: "#2563eb",
  River: "#06b6d4",
  SeaLake: "#0ea5e9",
}

export const ComparisonPanel = ({
  results,
}: ComparePanelProps) => {
  if (!results) return null

  // =========================
  // BUILD CHART DATA
  // =========================
  const buildChartData = (
    metric: string
  ) => {
    return Object.entries(results).map(
      ([year, data]: any) => {
        // Sustainability Index
        if (
          metric === "Sustainability Index"
        ) {
          return {
            year,
            value:
              data?.usi?.usi_pct || 0,
          }
        }

        // Land Cover Classes
        return {
          year,
          value:
            data?.usi?.class_pct?.[
              metric
            ] || 0,
        }
      }
    )
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Timeline Comparison
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Compare sustainability and
          land-cover distribution across
          years
        </p>
      </div>

      {/* TABS */}
      <Tabs
        defaultValue="Sustainability Index"
        className="space-y-6"
      >
        {/* TAB LIST */}
        <div className="overflow-x-auto pb-2">
          <TabsList className="inline-flex h-auto gap-2 rounded-2xl bg-slate-100 p-2 dark:bg-white/5">
            {METRICS.map((metric) => (
              <TabsTrigger
                key={metric}
                value={metric}
                className="rounded-xl px-4 py-2 whitespace-nowrap"
              >
                {metric}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* TAB CONTENTS */}
        {METRICS.map((metric) => {
          const chartData =
            buildChartData(metric)

          return (
            <TabsContent
              key={metric}
              value={metric}
              className="space-y-5"
            >
              {/* CARD */}
              <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-200/60 backdrop-blur dark:border-white/10 dark:bg-zinc-900/70 dark:shadow-none">
                {/* TITLE */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {metric}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                    Year-over-year comparison
                  </p>
                </div>

                {/* CHART */}
                <div className="h-[420px] w-full">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={chartData}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        opacity={0.15}
                      />

                      <XAxis
                        dataKey="year"
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        domain={[0, 100]}
                      />

                      <Tooltip
                        cursor={{
                          fill: "rgba(0,0,0,0.04)",
                        }}
                        contentStyle={{
                          borderRadius: 16,
                          border:
                            "1px solid rgba(255,255,255,0.1)",
                          background:
                            "rgba(15,23,42,0.95)",
                          color: "white",
                        }}
                      />

                      <Bar
                        dataKey="value"
                        radius={[12, 12, 0, 0]}
                        fill={
                          CLASS_COLORS[
                            metric
                          ] || "#10b981"
                        }
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* VALUES */}
                <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {chartData.map((item) => (
                    <div
                      key={item.year}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5"
                    >
                      <p className="text-sm text-slate-500 dark:text-zinc-400">
                        {item.year}
                      </p>

                      <h4 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                        {item.value.toFixed(
                          1
                        )}
                        %
                      </h4>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}