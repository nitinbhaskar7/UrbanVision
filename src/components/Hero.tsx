import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "./ThemeToggle"
import Link from "next/link"

export default function SatelliteHeroSection() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.25),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.18),transparent_30%)] dark:bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.28),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.22),transparent_30%)]" />

            {/* Grid Overlay */}
            <div className="absolute inset-0 opacity-[0.08] dark:opacity-[0.06] bg-[linear-gradient(to_right,#94a3b8_1px,transparent_1px),linear-gradient(to_bottom,#94a3b8_1px,transparent_1px)] bg-[size:60px_60px]" />

            {/* Floating Glow */}
            <div className="absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl" />

            {/* Hero Content */}
            <section className="relative z-10 mx-auto flex min-h-[calc(100vh-81px)] max-w-7xl flex-col items-center justify-center px-6 py-20 lg:flex-row lg:gap-16 lg:px-10">
                {/* Left Content */}
                <div className="max-w-2xl flex-1 text-center lg:text-left">
                    <Badge
                        variant="outline"
                        className="mb-6 inline-flex items-center gap-2 border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300 backdrop-blur-md"
                    >
                        <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                        Live AI Earth Observation
                    </Badge>

                    <h1 className="text-5xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                        Analyze Decades of
                        <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                            {' '}
                            Satellite Intelligence
                        </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                        Detect land-use changes, vegetation shifts, urban expansion, and environmental patterns using AI-powered analysis on Sentinel Imagery.
                    </p>

                    <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:items-start">
                        <Button
                            size="lg"
                            className="group relative overflow-hidden rounded-2xl bg-cyan-500 px-7 py-4 text-sm font-semibold text-black transition hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)]"
                        >
                            <span className="relative z-10">Explore Interactive Map</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-sky-400 opacity-0 transition group-hover:opacity-100" />
                        </Button>

                        <Button
                            variant="outline"
                            size="lg"
                            className="rounded-2xl border-border bg-background/50 px-7 py-4 text-sm font-medium backdrop-blur-xl transition hover:border-cyan-400/40 hover:bg-cyan-500/5"
                        >
                            Analyze Region
                        </Button>
                    </div>

                    {/* Metrics */}
                    <div className="mt-14 grid grid-cols-2 gap-5 sm:grid-cols-4">
                        {[
                            ['30+', 'Years of Data'],
                            ['98.4%', 'AI Accuracy'],
                            ['24/7', 'Monitoring'],
                        ].map(([value, label]) => (
                            <Card
                                key={label}
                                className="rounded-2xl border-border/60 bg-background/40 backdrop-blur-xl"
                            >
                                <CardContent className="p-4">
                                    <p className="text-2xl font-bold text-cyan-300">{value}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Right Visual */}
                <div className="relative mt-20 flex flex-1 items-center justify-center lg:mt-0">
                    {/* Globe */}
                    <div className="relative flex h-[500px] w-[500px] items-center justify-center rounded-full border border-cyan-500/20 bg-gradient-to-b from-background/80 to-background/20 shadow-[0_0_120px_rgba(6,182,212,0.15)] backdrop-blur-3xl">
                        {/* Orbit Rings */}
                        <div className="absolute h-[540px] w-[540px] animate-spin rounded-full border border-cyan-400/10 [animation-duration:18s]" />
                        <div className="absolute h-[620px] w-[620px] animate-spin rounded-full border border-sky-400/10 [animation-duration:25s] [animation-direction:reverse]" />

                        {/* Globe Surface */}
                        <div className="relative h-[360px] w-[360px] overflow-hidden rounded-full border border-cyan-300/20 bg-[radial-gradient(circle_at_top,#164e63,#020617)] shadow-2xl">
                            {/* Animated grid */}
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:35px_35px] opacity-40" />

                            {/* Glow */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.35),transparent_35%),radial-gradient(circle_at_70%_60%,rgba(16,185,129,0.28),transparent_30%)]" />

                            {/* Scanning Beam */}
                            <div className="absolute left-0 top-0 h-24 w-full animate-[scan_6s_linear_infinite] bg-gradient-to-b from-cyan-400/0 via-cyan-400/25 to-cyan-400/0 blur-xl" />

                            {/* Pulse Dots */}
                            <div className="absolute left-[25%] top-[35%] h-3 w-3 animate-ping rounded-full bg-cyan-300" />
                            <div className="absolute left-[65%] top-[55%] h-3 w-3 animate-ping rounded-full bg-emerald-300 [animation-delay:1s]" />
                            <div className="absolute left-[55%] top-[25%] h-3 w-3 animate-ping rounded-full bg-sky-300 [animation-delay:2s]" />
                        </div>

                        {/* Floating Cards */}
                        <div className="absolute -left-8 top-10 hidden w-52 rounded-3xl border border-border/60 bg-background/70 p-4 backdrop-blur-2xl xl:block">
                            <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">
                                Vegetation Index
                            </p>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                                <div className="h-full w-[76%] rounded-full bg-cyan-400" />
                            </div>
                            <p className="mt-3 text-2xl font-bold">67%</p>
                        </div>

                        <div className="absolute -right-6 bottom-16 hidden w-60 rounded-3xl border border-border/60 bg-background/70 p-5 backdrop-blur-2xl xl:block">
                            <p className="text-xs uppercase tracking-[0.25em] text-emerald-300">
                                Urban Expansion
                            </p>

                            <div className="mt-4 flex items-end gap-2">
                                {[40, 65, 55, 90, 75].map((h, i) => (
                                    <div
                                        key={i}
                                        className="w-5 rounded-full bg-gradient-to-t from-cyan-500 to-emerald-400"
                                        style={{ height: `${h}px` }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <style>{`
        @keyframes scan {
          0% {
            transform: translateY(-120px);
          }
          100% {
            transform: translateY(380px);
          }
        }
      `}</style>
        </div>
    )
}
