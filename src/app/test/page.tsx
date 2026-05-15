"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import Map, {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  MapRef,
  Source,
  Layer,
} from "react-map-gl/mapbox"

import "mapbox-gl/dist/mapbox-gl.css"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

import {
  Loader2,
  Search,
  X,
  CalendarDays,
  Satellite,
  MapPin,
} from "lucide-react"


const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

const MIN_YEAR = 2020
const MAX_YEAR = new Date().getFullYear()
const DEFAULT_YEAR = 2023

type Suggestion = {
  id: string
  place_name: string
  center: [number, number]
}

function getSensorLabel(year: number) {
  if (year >= 2017) return "Sentinel-2 · 10m"
  if (year >= 2013) return "Landsat 8 · 30m"
  if (year >= 1999) return "Landsat 7 · 30m"
  return "Landsat 5 · 30m"
}

export default function SatelliteTimeMachine() {
  const mapRef = useRef<MapRef>(null)

  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  const searchTimeout = useRef<NodeJS.Timeout | null>(null)

  const [year, setYear] = useState(DEFAULT_YEAR)
  const [pendingYear, setPendingYear] =
    useState(DEFAULT_YEAR)

  const [tileUrl, setTileUrl] = useState<string | null>(
    null
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [isDragging, setIsDragging] = useState(false)

  const [search, setSearch] = useState("")
  const [suggestions, setSuggestions] = useState<
    Suggestion[]
  >([])

  const [loadingSuggestions, setLoadingSuggestions] =
    useState(false)

  const [showSuggestions, setShowSuggestions] =
    useState(false)

  // ============================================
  // FETCH GEE TILE
  // ============================================
  const loadYear = useCallback(
    async (targetYear: number) => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(
          `/api/ee-tiles?year=${targetYear}`
        )

        if (!response.ok) {
          const data = await response.json()

          throw new Error(
            data.error || "Failed to fetch tiles"
          )
        }

        const data = await response.json()

        setTileUrl(data.tileUrl)

        setYear(targetYear)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // ============================================
  // INITIAL LOAD
  // ============================================
  useEffect(() => {
    loadYear(DEFAULT_YEAR)
  }, [loadYear])

  // ============================================
  // SEARCH
  // ============================================
  const flyToLocation = (
    lng: number,
    lat: number
  ) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom: 11,
      duration: 2000,
    })
  }

  const handleSearch = async () => {
    if (!search.trim()) return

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

    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          search
        )}.json?autocomplete=true&limit=5&access_token=${MAPBOX_TOKEN}`
      )

      const data = await response.json()

      if (
        data.features &&
        data.features.length > 0
      ) {
        const [lng, lat] =
          data.features[0].center

        flyToLocation(lng, lat)

        setSuggestions([])

        setShowSuggestions(false)
      }
    } catch (error) {
      console.error("Location search failed", error)
    }
  }

  // ============================================
  // AUTOCOMPLETE
  // ============================================
  const fetchSuggestions = async (
    query: string
  ) => {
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
        const formatted = data.features.map(
          (item: any) => ({
            id: item.id,
            place_name: item.place_name,
            center: item.center,
          })
        )

        setSuggestions(formatted)
      }
    } catch (error) {
      console.error("Autocomplete failed", error)
    } finally {
      setLoadingSuggestions(false)
    }
  }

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

  const handleSuggestionClick = (
    suggestion: Suggestion
  ) => {
    const [lng, lat] = suggestion.center

    setSearch(suggestion.place_name)

    flyToLocation(lng, lat)

    setSuggestions([])

    setShowSuggestions(false)
  }

  // ============================================
  // YEAR SLIDER
  // ============================================
  const handleSliderChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const val = Number(e.target.value)

    setPendingYear(val)

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      loadYear(val)
    }, 600)
  }

  const progress = useMemo(() => {
    return (
      ((pendingYear - MIN_YEAR) /
        (MAX_YEAR - MIN_YEAR)) *
      100
    )
  }, [pendingYear])

  return (
    <div className="relative h-full w-full bg-black">

      {/* ========================================= */}
      {/* HEADER */}
      {/* ========================================= */}
      <header className="flex h-16 items-center justify-between border-b border-white/10 bg-white dark:bg-black/70 px-6 backdrop-blur-xl">

        <div className="flex items-center gap-3">

          <Button>
            Explore Historical Satellite Data
          </Button>

          <div className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
            {getSensorLabel(pendingYear)}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Satellite className="h-4 w-4" />
          Earth Engine + Mapbox
        </div>
      </header>

      {/* ========================================= */}
      {/* SEARCH */}
      {/* ========================================= */}
      <div className="absolute left-4 top-20 z-50 w-[380px]">

        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/60 p-2 backdrop-blur-md">

          <div className="relative flex-1">

            <input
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
              className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-gray-300"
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

        {/* ========================================= */}
        {/* SUGGESTIONS */}
        {/* ========================================= */}
        {showSuggestions &&
          (suggestions.length > 0 ||
            loadingSuggestions) && (
            <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl">

              {loadingSuggestions && (
                <div className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300">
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
                    className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/10"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 text-emerald-400" />

                    <div className="flex-1">
                      <p className="text-sm text-white">
                        {suggestion.place_name}
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          )}
      </div>

      {/* ========================================= */}
      {/* TIMELINE */}
      {/* ========================================= */}
      <div className="absolute bottom-6 left-1/2 z-50 w-[420px] -translate-x-1/2 rounded-2xl border border-white/10 bg-black/70 p-4 backdrop-blur-md">

        <div className="mb-2 flex items-center justify-between text-sm text-white">
          <span>Historical Timeline</span>

          <span>{pendingYear}</span>
        </div>

        <input
          type="range"
          min={MIN_YEAR}
          max={MAX_YEAR}
          value={pendingYear}
          onChange={handleSliderChange}
          onMouseDown={() =>
            setIsDragging(true)
          }
          onMouseUp={() =>
            setIsDragging(false)
          }
          onTouchStart={() =>
            setIsDragging(true)
          }
          onTouchEnd={() =>
            setIsDragging(false)
          }
          className="w-full"
        />
      </div>

      {/* ========================================= */}
      {/* MAIN CONTENT */}
      {/* ========================================= */}
      <div className="flex h-[640px] gap-4 p-4">

        {/* ========================================= */}
        {/* LEFT — MAP */}
        {/* ========================================= */}
        <div className="h-[640px] w-[640px] overflow-hidden rounded-xl shrink-0">

          <Map
            ref={mapRef}
            initialViewState={{
              longitude: 78.9629,
              latitude: 20.5937,
              zoom: 4.5,
            }}
            projection="globe"
            mapboxAccessToken={MAPBOX_TOKEN}
            mapStyle="mapbox://styles/mapbox/satellite-v9"
            terrain={undefined}
            antialias={true}
          >
            <NavigationControl position="top-right" />

            <FullscreenControl position="top-right" />

            <ScaleControl />

            {tileUrl && (
              <Source
                id="gee-source"
                type="raster"
                tiles={[tileUrl]}
                tileSize={256}
                attribution="© Google Earth Engine / USGS / ESA"
              >
                <Layer
                  id="gee-layer"
                  type="raster"
                  paint={{
                    "raster-opacity": 0.95,
                    "raster-resampling":
                      "linear",
                    "raster-contrast":
                      0.05,
                    "raster-saturation":
                      0.15,
                    "raster-brightness-min":
                      0.02,
                  }}
                />
              </Source>
            )}
          </Map>
        </div>

        {/* ========================================= */}
        {/* RIGHT — ANALYSIS PANEL */}
        {/* ========================================= */}
      
      </div>
    </div>
  )
}