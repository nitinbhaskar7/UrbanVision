import Link from 'next/link'
import React from 'react'
import { ThemeToggle } from './ThemeToggle'
import { Button } from './ui/button'

const Navbar = () => {
    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/30 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/20">
            <div className="flex items-center justify-between px-6 py-4 lg:px-10">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400/30 backdrop-blur-md">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="h-5 w-5 text-cyan-400"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 12 3 9m0 0 3-3M3 9h18M18 12l3 3m0 0-3 3m3-3H3"
                            />
                        </svg>
                    </div>

                    <div>
                        <p className="text-sm font-semibold tracking-[0.3em] text-cyan-400 uppercase">
                            UrbanVision
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Satellite Intelligence Platform
                        </p>
                    </div>
                </Link>

                {/* Nav Links */}
                <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
                    <Link
                        href="/compare-timeline"
                        className="transition-colors duration-300 hover:text-cyan-300"
                    >
                        Compare Imagery
                    </Link>

                   
                    <Link
                        href="/dashboard"
                        className="transition-colors duration-300 hover:text-cyan-300"
                    >
                        Explore Map
                    </Link>
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <ThemeToggle />

               
                </div>
            </div>

            {/* Glass Glow */}
            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-cyan-500/5 via-transparent to-cyan-500/5" />
        </header>
    )
}

export default Navbar