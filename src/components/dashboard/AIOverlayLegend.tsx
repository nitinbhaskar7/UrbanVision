export function AIOverlayLegend() {
  return (
    <div className="absolute left-6 top-24 z-20 rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur-xl">
      <h3 className="mb-3 text-sm font-medium text-white">
        AI Classification
      </h3>

      <div className="space-y-2 text-sm text-zinc-300">
        <Legend color="bg-green-500" label="Forest" />
        <Legend color="bg-blue-500" label="Water" />
        <Legend color="bg-yellow-500" label="Agriculture" />
        <Legend color="bg-purple-500" label="Urban" />
      </div>
    </div>
  )
}

function Legend({
  color,
  label,
}: {
  color: string
  label: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`h-3 w-3 rounded-full ${color}`} />
      <span>{label}</span>
    </div>
  )
}