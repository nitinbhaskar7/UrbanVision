"use client"

import { Slider } from "@/components/ui/slider"
import { Card } from "@/components/ui/card"

import { useMapStore } from "@/store/map-store"

export function TimelineSlider() {
  const { selectedYear, setSelectedYear } = useMapStore()

  return (
    <Card className="mx-4 mb-4 border-white/10 bg-black/60 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-white">
          Historical Timeline Analysis
        </h3>

        <div className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-300">
          {selectedYear}
        </div>
      </div>

      <Slider
        min={1990}
        max={2025}
        step={1}
        defaultValue={[2025]}
        onValueChange={(value) => setSelectedYear(value[0])}
      />

      <div className="mt-2 flex justify-between text-xs text-zinc-500">
        <span>1990</span>
        <span>2000</span>
        <span>2010</span>
        <span>2020</span>
        <span>2025</span>
      </div>
    </Card>
  )
}