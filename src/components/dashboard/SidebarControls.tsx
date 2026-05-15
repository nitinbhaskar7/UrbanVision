"use client"

import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"

import {
  Search,
  Layers3,
  CalendarDays,
  Satellite,
} from "lucide-react"

export function SidebarControls() {
  return (
    <aside className="z-30 flex h-full w-[340px] flex-col border-r border-white/10 bg-black/60 p-4 backdrop-blur-xl">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">
          Geo Intelligence
        </h2>

        <p className="text-sm text-zinc-400">
          AI-powered satellite analytics dashboard
        </p>
      </div>

      <Card className="border-white/10 bg-white/5 p-4">
        

        <Input
          placeholder="Search city, landmark, coordinates..."
          className="border-white/10 bg-black/40"
           
        />
      </Card>

      <Separator className="my-5 bg-white/10" />

      <div className="space-y-4">
        {/* <div>
          <div className="mb-4 flex items-center gap-2">
            <Layers3 className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-medium">Layers</h3>
          </div>

          <div className="space-y-3">
            <LayerToggle label="Roads" />
            <LayerToggle label="Water Bodies" />
            <LayerToggle label="Vegetation" />
            <LayerToggle label="Urban Zones" />
            <LayerToggle label="AI Heatmap" />
          </div>
        </div> */}

        <Separator className="bg-white/10" />

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Satellite className="h-4 w-4 text-orange-400" />
            <h3 className="text-sm font-medium">Satellite Source</h3>
          </div>

          <div className="space-y-2 text-sm text-zinc-300">
            <p>● Sentinel-2</p>
            <p>● Landsat 5</p>
            <p>● Landsat 7</p>
            <p>● Landsat 8</p>
          </div>
        </div>

        <Separator className="bg-white/10" />

        <div>
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-violet-400" />
            <h3 className="text-sm font-medium">Temporal Analysis</h3>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-3 text-sm text-violet-100">
            Historical land-use evolution from 1990 → 2025
          </div>
        </div>
      </div>
    </aside>
  )
}

function LayerToggle({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-3 py-2">
      <span className="text-sm text-zinc-300">{label}</span>
      <Switch />
    </div>
  )
}