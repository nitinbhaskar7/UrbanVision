"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertCircle, Loader2, Sparkles } from "lucide-react"

type RecommendationStep = {
  title: string
  reason: string
  action: string
  impact: string
}

type Recommendations = {
  title: string
  summary: string
  priority: string[]
  next_steps: RecommendationStep[]
  risk_notes: string[]
}

export const AnalysisPanel = ({
  results,
  year,
  setting = "Urban",
}: {
  results: any
  year: string
  setting?: string
}) => {
  const [recommendations, setRecommendations] =
    useState<Recommendations | null>(null)
  const [recommendationError, setRecommendationError] =
    useState("")
  const [
    loadingRecommendations,
    setLoadingRecommendations,
  ] = useState(false)

  const recommendationPayload = useMemo(
    () => ({
      score: results?.usi?.usi_pct,
      classification: results?.usi?.status,
      setting,
      classPercentages: results?.usi?.class_pct ?? {},
    }),
    [results, setting]
  )

  useEffect(() => {
    if (
      recommendationPayload.score === undefined ||
      recommendationPayload.score === null
    ) {
      return
    }

    const controller = new AbortController()

    const loadRecommendations = async () => {
      setLoadingRecommendations(true)
      setRecommendationError("")
      setRecommendations(null)

      try {
        const response = await fetch(
          "/api/recommendations",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(
              recommendationPayload
            ),
            signal: controller.signal,
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.error ||
              "Failed to load recommendations."
          )
        }

        setRecommendations(data)
      } catch (error: unknown) {
        if (
          error instanceof Error &&
          error.name === "AbortError"
        ) {
          return
        }

        setRecommendationError(
          error instanceof Error
            ? error.message
            : "Failed to load recommendations."
        )
      } finally {
        if (controller.signal.aborted) return

        setLoadingRecommendations(false)
      }
    }

    loadRecommendations()

    return () => controller.abort()
  }, [recommendationPayload])

  if (!results) return null

  return (
    <div className="space-y-6 text-slate-900 dark:text-white">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        Sustainability Analysis — {year}
      </h2>

      {/* USI CARD */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-200/60 backdrop-blur dark:border-white/10 dark:bg-zinc-900/70 dark:shadow-none">
        <p className="mb-2 text-xs uppercase tracking-widest text-slate-500 dark:text-zinc-400">
          Urban Sustainability Index
        </p>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-black text-emerald-500 dark:text-emerald-400">
              {results.usi.usi_pct?.toFixed(1)}%
            </h1>

            <div
              className="mt-2 inline-flex rounded-full px-4 py-1 text-sm font-semibold text-slate-900"
              style={{
                background: results.usi.status_color,
              }}
            >
              {results.usi.status_icon} {results.usi.status}
            </div>

            <p className="mt-3 text-sm text-slate-500 dark:text-zinc-400">
              Setting: {setting}
            </p>
          </div>
        </div>
      </div>

      {/* LLM Recommendations */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm shadow-emerald-100/70 backdrop-blur dark:border-emerald-400/20 dark:bg-emerald-950/20 dark:shadow-none">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="mb-2 text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
              LLM Recommendations
            </p>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {recommendations?.title ||
                "Next best actions"}
            </h3>
          </div>

          <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
        </div>

        {loadingRecommendations && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating recommendations...
          </div>
        )}

        {recommendationError && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-400/20 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{recommendationError}</p>
          </div>
        )}

        {recommendations && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-zinc-300">
              {recommendations.summary}
            </p>

            <div className="flex flex-wrap gap-2">
              {recommendations.priority?.map(
                (item: string) => (
                  <span
                    key={item}
                    className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-black/20 dark:text-emerald-200"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            <div className="space-y-3">
              {recommendations.next_steps?.map(
                (step) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-black/20"
                  >
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </h4>

                    <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
                      {step.reason}
                    </p>

                    <p className="mt-3 text-sm text-slate-800 dark:text-zinc-100">
                      <span className="font-semibold">
                        Action:
                      </span>{" "}
                      {step.action}
                    </p>

                    <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">
                      {step.impact}
                    </p>
                  </div>
                )
              )}
            </div>

            {recommendations.risk_notes?.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white/70 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-zinc-400">
                {recommendations.risk_notes.join(" ")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Images */}
      <div className="grid grid-cols-2 gap-4">
        <img
          src={`data:image/jpeg;base64,${results.grid_b64}`}
          className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-none"
        />

        <div className="space-y-3">
          <img
            src={`data:image/png;base64,${results.land_cover_b64}`}
            className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-none"
          />

          {/* Prediction Color Index */}
          <div className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm shadow-slate-200/50 dark:border-white/10 dark:bg-zinc-900/70 dark:shadow-none">
            <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-zinc-300">
              Prediction Color Index
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {Object.entries(results.class_colors).map(
                ([cls, color]: any) => (
                  <div
                    key={cls}
                    className="flex items-center gap-2"
                  >
                    <div
                      className="h-4 w-4 rounded-md border border-black/10"
                      style={{
                        background: color,
                      }}
                    />

                    <span className="text-xs text-slate-700 dark:text-slate-300">
                      {cls}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Coverage */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm shadow-slate-200/60 backdrop-blur dark:border-white/10 dark:bg-zinc-900/70 dark:shadow-none">
        <h3 className="mb-5 text-sm font-semibold text-slate-700 dark:text-zinc-300">
          Coverage Breakdown
        </h3>

        <div className="space-y-4">
          {Object.entries(results.usi.class_pct)
            .sort((a: any, b: any) => b[1] - a[1])
            .map(([cls, pct]: any) => (
              <div key={cls}>
                <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>{cls}</span>
                  <span>{pct ? pct.toFixed(1) : 0}%</span>
                </div>

                <div className="h-3 rounded-full bg-slate-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      background:
                        results.class_colors[cls],
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
