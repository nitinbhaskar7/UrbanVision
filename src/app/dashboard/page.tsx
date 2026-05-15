"use client"

import { SidebarControls } from "@/components/dashboard/SidebarControls"
import { MapView } from "@/components/dashboard/Map-View"
import { InsightsPanel } from "@/components/dashboard/InsightsPanel"
import { TimelineSlider } from "@/components/dashboard/Timeline"


export default function DashboardPage() {
  return (
    <div className="h-screen w-full  bg-black text-white">
      

      <div className="flex h-[calc(100vh-64px)] w-full">
        {/* <SidebarControls /> */}

        <main className="relative flex-1 ">

          <MapView />
            {/* <TimelineSlider /> */}
            {/* <InsightsPanel /> */}
        </main>
      </div>
    </div>
  )
}