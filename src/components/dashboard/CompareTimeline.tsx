"use client"

import { motion } from "framer-motion"
import { useMemo, useRef, useState } from "react"

import {
  Image as ImageIcon,
  Loader2,
  Upload,
  X,
} from "lucide-react"

import { useMapStore } from "@/store/map-store"

import { AnalysisPanel } from "../AnalysisPanel"

import { Button } from "../ui/button"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../ui/tabs"
import { ComparisonPanel } from "../BarChart"

type UploadedYearImage = {
  year: string
  file: File
  preview: string
}

export function TimelineAnalysisView() {
  const [selectedType, setSelectedType] =
    useState<string>("Urban")

  const [results, setResults] = useState<
    Record<string, any>
  >({})

  const [uploadedImages, setUploadedImages] =
    useState<UploadedYearImage[]>([])

  const [activeYear, setActiveYear] =
    useState("")

  const fileInputRef =
    useRef<HTMLInputElement>(null)

  const { isAnalyzing, setIsAnalyzing } =
    useMapStore()

  // =========================
  // SORT IMAGES
  // =========================
  const sortedImages = useMemo(() => {
    return [...uploadedImages].sort(
      (a, b) => Number(a.year) - Number(b.year)
    )
  }, [uploadedImages])

  // =========================
  // HANDLE FILE UPLOAD
  // =========================
  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(
      event.target.files || []
    )

    if (!files.length) return

    const formatted = files.map((file) => {
      const yearMatch =
        file.name.match(/\d{4}/)

      return {
        year: yearMatch?.[0] || "Unknown",
        file,
        preview: URL.createObjectURL(file),
      }
    })

    const merged = [
      ...uploadedImages,
      ...formatted,
    ]

    const unique = merged.filter(
      (item, index, self) =>
        index ===
        self.findIndex(
          (i) => i.year === item.year
        )
    )

    const sorted = unique.sort(
      (a, b) => Number(a.year) - Number(b.year)
    )

    setUploadedImages(sorted)

    if (!activeYear && sorted.length > 0) {
      setActiveYear(sorted[0].year)
    }
  }

  // =========================
  // REMOVE IMAGE
  // =========================
  const removeImage = (year: string) => {
    const filtered = uploadedImages.filter(
      (img) => img.year !== year
    )

    setUploadedImages(filtered)

    if (
      activeYear === year &&
      filtered.length > 0
    ) {
      setActiveYear(filtered[0].year)
    }
  }

  // =========================
  // RUN ANALYSIS
  // =========================
  const handleRunAnalysis = async () => {
    try {
      setIsAnalyzing(true)

      const collectedResults: Record<
        string,
        any
      > = {}

      for (const item of sortedImages) {
        const formData = new FormData()

        formData.append("image", item.file)

        formData.append(
          "type",
          selectedType
        )

        formData.append("year", item.year)

        const response = await fetch(
          "http://localhost:5000/predict",
          {
            method: "POST",
            body: formData,
          }
        )

        const data = await response.json()

        collectedResults[item.year] = data
      }

      setResults(collectedResults)

      const firstYear = Object.keys(
        collectedResults
      )[0]

      if (firstYear) {
        setActiveYear(firstYear)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="relative h-full w-full bg-slate-50 text-slate-900 dark:bg-transparent dark:text-inherit">
      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
        <div className="flex items-center gap-3">
          <Button
            onClick={handleRunAnalysis}
          >
            Run Sustainability Scan
          </Button>

          <Select
            onValueChange={(value) =>
              setSelectedType(value)
            }
            defaultValue="Urban"
          >
            <SelectTrigger className="w-[180px]">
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
      {/* MAIN LAYOUT */}
      {/* ========================= */}
      <div className="flex h-[calc(100vh-64px)] gap-4 bg-slate-50 p-4 dark:bg-transparent">
        {/* ========================= */}
        {/* LEFT SIDE — UPLOADS */}
        {/* ========================= */}
        <div className="w-[420px] shrink-0 rounded-2xl border overflow-scroll border-slate-200 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-black/30">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Timeline Images
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Upload yearly satellite images
              </p>
            </div>

            <Button
              onClick={() =>
                fileInputRef.current?.click()
              }
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          {uploadedImages.length === 0 && (
            <div className="flex h-[500px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-center dark:border-white/10">
              <ImageIcon className="mb-4 h-12 w-12 text-slate-400" />

              <p className="text-base font-medium">
                Upload Timeline Images
              </p>

              <p className="mt-2 max-w-[240px] text-sm text-slate-500 dark:text-zinc-400">
                Example:
                2020.jpg, 2021.jpg,
                2022.jpg
              </p>
            </div>
          )}

          {uploadedImages.length > 0 && (
            <div className="grid grid-cols-1 gap-4 overflow--y-scroll pr-1">
              {sortedImages.map((item) => (
                <div
                  key={item.year}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="relative">
                    <img
                      src={item.preview}
                      alt={item.year}
                      className="h-48 w-full object-cover"
                    />

                    <button
                      onClick={() =>
                        removeImage(item.year)
                      }
                      className="absolute right-3 top-3 rounded-full bg-black/70 p-1 text-white backdrop-blur-md"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-zinc-400">
                        Year
                      </p>

                      <p className="text-lg font-semibold">
                        {item.year}
                      </p>
                    </div>

                    <div className="rounded-xl bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      Ready
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================= */}
        {/* RIGHT SIDE — ANALYSIS */}
        {/* ========================= */}
        <div className="flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-black/40">
          {!Object.keys(results).length && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Loader2 className="mb-4 h-10 w-10 text-slate-300" />

              <p className="text-lg font-medium">
                No Analysis Yet
              </p>

              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                Upload timeline images and run
                sustainability analysis
              </p>
            </div>
          )}

          {Object.keys(results).length > 0 && (
            <Tabs
              value={activeYear}
              onValueChange={setActiveYear}
              className="h-full"
            >
              <TabsList className="mb-5 flex w-full flex-wrap justify-start gap-2">
                {Object.keys(results).map(
                  (year) => (
                    <TabsTrigger
                      key={year}
                      value={year}
                    >
                      {year}
                    </TabsTrigger>
                  )
                )}
              </TabsList>

              {Object.entries(results).map(
                ([year, data]) => (
                  <TabsContent
                    key={year}
                    value={year}
                    className="h-[calc(100vh-220px)] overflow-y-auto"
                  >
                    <AnalysisPanel
                      results={data}
                      year={year}
                    />
                  </TabsContent>
                )
              )}
            </Tabs>
          )}
        </div>
          
      </div>
           {Object.keys(results).length > 0 && (
    <div className="w-full rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/50 backdrop-blur-md dark:border-white/10 dark:bg-black/40 dark:shadow-none">
      <ComparisonPanel results={results} />
    </div>
  )}
      {/* ========================= */}
      {/* LOADER */}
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