export const AnalysisPanel = ({
  results,
  year,
}: {
  results: any
  year: string
}) => {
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
          </div>
        </div>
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