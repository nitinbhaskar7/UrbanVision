"use client"

import Map, {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  MapRef,
} from "react-map-gl/mapbox"

import "mapbox-gl/dist/mapbox-gl.css"

import { motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { Loader2, MapPin, Search, X } from "lucide-react"

import { useMapStore } from "@/store/map-store"
import { Button } from "../ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

import { AnalysisPanel } from "../AnalysisPanel"
import { Input } from "../ui/input"

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

type Suggestion = {
  id: string
  place_name: string
  center: [number, number]
}

export function MapView() {
  const [selectedPoint, setSelectedPoint] = useState<any>(null)

  const [search, setSearch] = useState("")
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  const [selectedType, setSelectedType] =
    useState<string>("Urban")

  const [results, setResults] = useState<any>(null)

  const mapRef = useRef<MapRef>(null)
  const searchTimeout = useRef<NodeJS.Timeout | null>(null)

  const {
    hideLabels,
    setHideLabels,
    isAnalyzing,
    setIsAnalyzing,
  } = useMapStore()

  // =========================
  // Handle Map Click
  // =========================
  const handleMapClick = async (event: any) => {
    const lng = event.lngLat.lng
    const lat = event.lngLat.lat

    setSelectedPoint({ lng, lat })
  }

  // =========================
  // Wait For Map Render
  // =========================
  const waitForMapRender = async () => {
    return new Promise<void>((resolve) => {
      const map = mapRef.current?.getMap()

      if (!map) {
        resolve()
        return
      }

      const check = () => {
        if (map.areTilesLoaded()) {
          resolve()
        } else {
          requestAnimationFrame(check)
        }
      }

      check()
    })
  }

  // =========================
  // Capture Current Map Image
  // =========================
  const captureMapImage = async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const canvas = mapRef.current?.getCanvas()

      if (!canvas) {
        resolve(null)
        return
      }

      canvas.toBlob((blob) => {
        resolve(blob)
      }, "image/png")
    })
  }

  // =========================
  // Run Analysis
  // =========================
  const handleSaveImage = async () => {
    try {
      setIsAnalyzing(true)

      await waitForMapRender()

      const blob = await captureMapImage()

      if (!blob) {
        throw new Error("Failed to capture map")
      }

      const formData = new FormData()

      formData.append(
        "image",
        blob,
        `map_snapshot_${Date.now()}.png`
      )

      formData.append("type", selectedType)

      const response = await fetch(
        "http://localhost:5000/predict",
        {
          method: "POST",
          body: formData,
        }
      )

      const data = await response.json()

      setResults(data)
    } catch (error) {
      console.error(error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  // =========================
  // Fly To Location
  // =========================
  const flyToLocation = (lng: number, lat: number) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom: 12,
      duration: 2000,
    })

    setSelectedPoint({ lng, lat })
  }

  // =========================
  // Handle Search
  // =========================
  const handleSearch = async () => {
    if (!search.trim()) return

    // Check if input is lat,lng
    const coordsRegex =
      /^(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)$/

    if (coordsRegex.test(search)) {
      const parts = search.split(",")

      const lat = parseFloat(parts[0])
      const lng = parseFloat(parts[1])

      flyToLocation(lng, lat)

      setSuggestions([])
      setShowSuggestions(false)

      return
    }

    // Search place using Mapbox Geocoding API
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          search
        )}.json?autocomplete=true&limit=5&access_token=${MAPBOX_TOKEN}`
      )

      const data = await response.json()

      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center

        flyToLocation(lng, lat)

        setSuggestions([])
        setShowSuggestions(false)
      }
    } catch (error) {
      console.error("Location search failed", error)
    }
  }

  // =========================
  // Fetch Suggestions
  // =========================
  const fetchSuggestions = async (query: string) => {
    if (!query.trim()) {
      setSuggestions([])
      return
    }

    try {
      setLoadingSuggestions(true)

      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          query
        )}.json?autocomplete=true&limit=6&types=place,address,poi&access_token=${MAPBOX_TOKEN}`
      )

      const data = await response.json()

      if (data.features) {
        const formatted = data.features.map((item: any) => ({
          id: item.id,
          place_name: item.place_name,
          center: item.center,
        }))

        setSuggestions(formatted)
      }
    } catch (error) {
      console.error("Autocomplete failed", error)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  // =========================
  // Debounce Search
  // =========================
  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current)
    }

    if (!search.trim()) {
      setSuggestions([])
      return
    }

    searchTimeout.current = setTimeout(() => {
      fetchSuggestions(search)
    }, 400)

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current)
      }
    }
  }, [search])

  // =========================
  // Select Suggestion
  // =========================
  const handleSuggestionClick = (
    suggestion: Suggestion
  ) => {
    const [lng, lat] = suggestion.center

    setSearch(suggestion.place_name)

    flyToLocation(lng, lat)

    setSuggestions([])
    setShowSuggestions(false)
  }

  return (
    <div className="relative h-full w-full bg-slate-50 text-slate-900 dark:bg-transparent dark:text-inherit">
      {/* ========================= */}
      {/* Header */}
      {/* ========================= */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 text-slate-900 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-black/70 dark:text-white">
        <div className="flex items-center gap-3">
          <Button onClick={handleSaveImage}>
            Run Sustainability Scan
          </Button>

          <div>
            <Button
              onClick={() =>
                setHideLabels(!hideLabels)
              }
              className="rounded-2xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm text-white shadow-sm backdrop-blur-md transition hover:bg-slate-800 dark:border-white/10 dark:bg-black/60 dark:text-white dark:hover:bg-black/80"
            >
              {hideLabels
                ? "Show Labels"
                : "Hide Labels"}
            </Button>
          </div>

          <Select
            onValueChange={(value) =>
              setSelectedType(value)
            }
            defaultValue="Urban"
          >
            <SelectTrigger className="w-[180px] border-slate-200 bg-white text-slate-900 shadow-sm dark:border-white/10 dark:bg-black/60 dark:text-white">
              <SelectValue placeholder="Select Type" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectItem value="Urban">
                  Urban
                </SelectItem>

                <SelectItem value="Rural">
                  Rural
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* ========================= */}
      {/* Search Box */}
      {/* ========================= */}
      <div className="absolute left-4 top-20 z-50 w-[380px]">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg shadow-slate-200/60 backdrop-blur-md dark:border-white/10 dark:bg-black/60 dark:shadow-none">
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Search place or lat,lng"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() =>
                setShowSuggestions(true)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch()
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-white/10 dark:text-white dark:placeholder:text-gray-300"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("")
                  setSuggestions([])
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            onClick={handleSearch}
            className="rounded-xl bg-emerald-500 p-2 text-white transition hover:bg-emerald-600"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>

        {/* Suggestions */}
        {showSuggestions &&
          (suggestions.length > 0 ||
            loadingSuggestions) && (
            <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-xl shadow-slate-200/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/80 dark:shadow-none">
              {loadingSuggestions && (
                <div className="flex items-center gap-2 px-4 py-3 text-sm text-slate-500 dark:text-gray-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </div>
              )}

              {!loadingSuggestions &&
                suggestions.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    onClick={() =>
                      handleSuggestionClick(
                        suggestion
                      )
                    }
                    className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-100 dark:border-white/5 dark:hover:bg-white/10"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 text-emerald-400" />

                    <div className="flex-1">
                      <p className="text-sm text-slate-900 dark:text-white">
                        {
                          suggestion.place_name
                        }
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          )}
      </div>

      {/* ========================= */}
      {/* Main Layout */}
      {/* ========================= */}
      <div className="flex h-[640px] gap-4 bg-slate-50 p-4 dark:bg-transparent">
        {/* ========================= */}
        {/* LEFT SIDE — MAP */}
        {/* ========================= */}
        <div className="h-[640px] w-[640px] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-black/20 dark:shadow-none">
          <Map
            ref={mapRef}
            initialViewState={{
              longitude: 78.4867,
              latitude: 17.385,
              zoom: 5,
            }}
            mapStyle={
              hideLabels
                ? "mapbox://styles/mapbox/satellite-v9"
                : "mapbox://styles/mapbox/satellite-streets-v12"
            }
            mapboxAccessToken={MAPBOX_TOKEN}
            onClick={handleMapClick}
            preserveDrawingBuffer={true}
            reuseMaps={true}
          >
            <NavigationControl position="top-right" />

            <FullscreenControl position="top-right" />

            <ScaleControl />
          </Map>
        </div>

        {/* ========================= */}
        {/* RIGHT SIDE — ANALYSIS */}
        {/* ========================= */}
        <div className="flex-1 space-y-10 overflow-y-auto rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-200/60 backdrop-blur-md dark:border-white/10 dark:bg-black/40 dark:shadow-none">
          {!results && (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-zinc-400">
              Run Sustainability Scan to analyze
              the current satellite view
            </div>
          )}

          {results && (
            <AnalysisPanel
              results={results}
              year="Current"
              setting={
                selectedType === "Urban"
                  ? "Urban"
                  : "Non-Urban"
              }
            />
          )}
        </div>
      </div>

      {/* ========================= */}
      {/* AI Loader */}
      {/* ========================= */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/40 backdrop-blur-sm dark:bg-black/30">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: "linear",
            }}
            className="h-28 w-28 rounded-full border border-emerald-400 border-t-transparent"
          />
        </div>
      )}
    </div>
  )
}
