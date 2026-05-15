"use client"

import { motion } from "framer-motion"
import { useRef, useState } from "react"
import {
  Upload,
  ImageIcon,
  Loader2,
  CalendarDays,
} from "lucide-react"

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

import { Input } from "../ui/input"
import { AnalysisPanel } from "../AnalysisPanel"

export function MapView() {
  const { isAnalyzing, setIsAnalyzing } =
    useMapStore()

  const [selectedType, setSelectedType] =
    useState<string>("Urban")

  // =========================
  // IMAGE STATES
  // =========================
  const [olderImage, setOlderImage] =
    useState<File | null>(null)

  const [newerImage, setNewerImage] =
    useState<File | null>(null)

  // =========================
  // YEAR STATES
  // =========================
  const [olderYear, setOlderYear] =
    useState<string>("2020")

  const [newerYear, setNewerYear] =
    useState<string>("2025")

  // =========================
  // PREVIEWS
  // =========================
  const [olderPreview, setOlderPreview] =
    useState<string | null>(null)

  const [newerPreview, setNewerPreview] =
    useState<string | null>(null)

  // =========================
  // RESULTS
  // =========================
  const [olderResults, setOlderResults] =
    useState<any>(null)

  const [newerResults, setNewerResults] =
    useState<any>(null)

  const olderInputRef =
    useRef<HTMLInputElement>(null)

  const newerInputRef =
    useRef<HTMLInputElement>(null)

  // =========================
  // HANDLE IMAGE UPLOAD
  // =========================
  const handleImageUpload = (
    file: File,
    type: "older" | "newer"
  ) => {
    const preview = URL.createObjectURL(file)

    if (type === "older") {
      setOlderImage(file)
      setOlderPreview(preview)
    } else {
      setNewerImage(file)
      setNewerPreview(preview)
    }
  }

  // =========================
  // RUN ANALYSIS
  // =========================
  const handleRunAnalysis = async () => {
    if (!olderImage || !newerImage) return

    // Validation
    if (
      !olderYear ||
      !newerYear ||
      Number(olderYear) >= Number(newerYear)
    ) {
      alert(
        "Older year must be smaller than newer year."
      )
      return
    }

    try {
      setIsAnalyzing(true)

      const sendRequest = async (
        file: File,
        year: string
      ) => {
        const formData = new FormData()

        formData.append("image", file)
        formData.append("year", year)
        formData.append("type", selectedType)

        const response = await fetch(
          "http://localhost:5000/predict",
          {
            method: "POST",
            body: formData,
          }
        )

        return response.json()
      }

      const [olderData, newerData] =
        await Promise.all([
          sendRequest(olderImage, olderYear),
          sendRequest(newerImage, newerYear),
        ])

      setOlderResults(olderData)
      setNewerResults(newerData)
    } catch (error) {
      console.error(error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="relative h-full w-full bg-slate-50 text-slate-900 dark:bg-background dark:text-foreground">
      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 text-slate-900 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-black/70 dark:text-white">
        <div className="flex items-center gap-4">
          <Button
            onClick={handleRunAnalysis}
            disabled={!olderImage || !newerImage}
            className="rounded-xl"
          >
            Run Sustainability Scan
          </Button>

          <Select
            defaultValue="Urban"
            onValueChange={(value) =>
              setSelectedType(value ?? "Urban")
            }
          >
            <SelectTrigger className="w-45 border-slate-200 bg-white text-slate-900 shadow-sm dark:border-white/10 dark:bg-black/60 dark:text-white">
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
      {/* MAIN */}
      {/* ========================= */}
      <div className="flex h-[calc(100vh-64px)] gap-4 bg-slate-50 p-4 dark:bg-transparent">
        {/* ========================= */}
        {/* LEFT SIDE */}
        {/* ========================= */}
        <div className="w-155 shrink-0 space-y-5">
          {/* Older Image */}
          <UploadCard
            title="Older Satellite Image"
            preview={olderPreview}
            year={olderYear}
            setYear={setOlderYear}
            inputRef={olderInputRef}
            onUpload={(file) =>
              handleImageUpload(file, "older")
            }
          />

          {/* Newer Image */}
          <UploadCard
            title="Newer Satellite Image"
            preview={newerPreview}
            year={newerYear}
            setYear={setNewerYear}
            inputRef={newerInputRef}
            onUpload={(file) =>
              handleImageUpload(file, "newer")
            }
          />
        </div>

        {/* ========================= */}
        {/* RIGHT SIDE */}
        {/* ========================= */}
        <div className="flex-1 space-y-10 overflow-y-auto rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-200/60 backdrop-blur-md dark:border-white/10 dark:bg-black/40 dark:shadow-none">
          {!olderResults && !newerResults && (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-zinc-400">
              Upload two satellite images and run
              the sustainability scan
            </div>
          )}

          {newerResults && (
            <AnalysisPanel
              results={newerResults}
              year={newerYear}
            />
          )}

          {olderResults && (
            <AnalysisPanel
              results={olderResults}
              year={olderYear}
            />
          )}
        </div>
      </div>

      {/* ========================= */}
      {/* ANALYZING OVERLAY */}
      {/* ========================= */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/40 backdrop-blur-sm dark:bg-black/30">
          <div className="flex flex-col items-center gap-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                repeat: Infinity,
                duration: 3,
                ease: "linear",
              }}
              className="h-28 w-28 rounded-full border border-emerald-400 border-t-transparent"
            />

            <div className="flex items-center gap-2 text-sm text-slate-900 dark:text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
             
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// =========================
// TYPES
// =========================
type UploadCardProps = {
  title: string
  preview: string | null
  year: string
  setYear: (value: string) => void
  inputRef: React.RefObject<HTMLInputElement | null>
  onUpload: (file: File) => void
}

// =========================
// UPLOAD CARD
// =========================
function UploadCard({
  title,
  preview,
  year,
  setYear,
  inputRef,
  onUpload,
}: UploadCardProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white/95 shadow-xl shadow-slate-200/60 backdrop-blur-xl dark:border-white/10 dark:bg-black/50 dark:shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
        <div className="w-full">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>

          <div className="mt-3">
            <label className="mb-2 flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <CalendarDays className="h-3.5 w-3.5" />
              Image Year
            </label>

            <Input
              type="number"
              placeholder="Enter year"
              value={year}
              onChange={(e) =>
                setYear(e.target.value)
              }
              className="h-10 border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus-visible:ring-emerald-500/20 dark:border-white/10 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]

            if (file) {
              onUpload(file)
            }
          }}
        />

        {!preview ? (
          <button
            onClick={() => inputRef.current?.click()}
            className="group flex h-65 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/3 dark:hover:bg-white/5"
          >
            <div className="mb-4 rounded-2xl bg-emerald-500/10 p-4 text-emerald-400">
              <Upload className="h-8 w-8" />
            </div>

            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Upload Satellite Image
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              PNG, JPG, TIFF supported
            </p>
          </button>
        ) : (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
              <img
                src={preview}
                alt={`${year} preview`}
                className="h-65 w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-300">
                <ImageIcon className="h-4 w-4 text-emerald-400" />
                Image Ready
              </div>

              <Button
                variant="outline"
                onClick={() =>
                  inputRef.current?.click()
                }
              >
                Replace
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}