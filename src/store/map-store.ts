import { create } from "zustand"

interface MapState {
  selectedYear: number
  selectedLayer: string
  isAnalyzing: boolean
  selectedSatellite: string
  predictionData: any[],
  hideLabels : boolean

  setSelectedYear: (year: number) => void
  setSelectedLayer: (layer: string) => void
  setIsAnalyzing: (value: boolean) => void
  setSelectedSatellite: (value: string) => void
  setPredictionData: (value: any[]) => void
  setHideLabels: (value: boolean) => void
}

export const useMapStore = create<MapState>((set) => ({
  selectedYear: 2025,
  selectedLayer: "satellite",
  isAnalyzing: false,
  selectedSatellite: "Sentinel-2",
  predictionData: [],
  hideLabels : false,

  setSelectedYear: (year) => set({ selectedYear: year }),
  setSelectedLayer: (layer) => set({ selectedLayer: layer }),
  setIsAnalyzing: (value) => set({ isAnalyzing: value }),
  setSelectedSatellite: (value) => set({ selectedSatellite: value }),
  setPredictionData: (value) => set({ predictionData: value }),
  setHideLabels: (value) => set({ hideLabels: value }),
  
}))