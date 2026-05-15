import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

import { TrendingUp } from "lucide-react"

interface PredictionCardProps {
  title: string
  confidence: number
  change: string
  trend: string
}

export function PredictionCard({
  title,
  confidence,
  change,
  trend,
}: PredictionCardProps) {
  return (
    <Card className="w-[280px] border border-white/10 bg-black/40 p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          {title}
        </h3>

        <TrendingUp className="h-5 w-5 text-emerald-400" />
      </div>

      <div className="space-y-3">
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-zinc-400">Confidence</span>
            <span className="text-white">{confidence}%</span>
          </div>

          <Progress value={confidence} />
        </div>

        <div className="rounded-xl bg-white/5 p-3 text-sm text-zinc-300">
          {change}
        </div>

        <div className="text-sm text-emerald-400">
          Trend {trend}
        </div>
      </div>
    </Card>
  )
}