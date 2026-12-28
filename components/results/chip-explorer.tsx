'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

import type { Result } from '@/lib/results'
import { cn } from '@/lib/utils'
import { ChipView } from './chip-view'
import { VerdictLabel } from './verdict'

type MappedResult = Pick<Result, 'slug' | 'title' | 'verdict' | 'question' | 'finding' | 'placements'>

/** The home page map: choose an experiment and see the qubits it used and what came of it. */
export function ChipExplorer({
  results,
  initial,
  heading,
}: {
  results: readonly MappedResult[]
  initial: string
  heading: React.ReactNode
}) {
  const [slug, setSlug] = useState(initial)
  const selected = results.find((result) => result.slug === slug) ?? results[0]
  const summary = useRef<HTMLDivElement>(null)

  function choose(next: string) {
    setSlug(next)
    // On a phone the list sits below the map, so bring the answer back into view.
    const top = summary.current?.getBoundingClientRect().top ?? 0
    if (top < 0) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      summary.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
    }
  }

  return (
    <div className="mx-auto w-full max-w-[84rem] px-5 py-12 md:px-8 md:py-16">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="flex flex-col gap-10 lg:justify-between">
          {heading}
          <div ref={summary} aria-live="polite" className="flex scroll-mt-5 flex-col gap-3 lg:min-h-[19rem]">
            <VerdictLabel verdict={selected.verdict} />
            <h2 className="text-2xl leading-tight font-bold tracking-[-0.012em]">{selected.title}</h2>
            <p className="measure text-plate-muted">{selected.question}</p>
            <p className="measure">{selected.finding}</p>
            <p>
              <Link href={`/results/${selected.slug}`} className="link">
                Method, limits and data
              </Link>
            </p>
          </div>
        </div>
        <ChipView key={selected.slug} placements={selected.placements} verdict={selected.verdict} />
      </div>

      <div className="mt-12 border-t border-plate-line pt-6">
        <h2 id="pick-experiment" className="font-bold">
          Choose an experiment to see the qubits it used
        </h2>
        <ul aria-labelledby="pick-experiment" className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((result) => {
            const current = result === selected
            return (
              <li key={result.slug} className="border-b border-plate-line">
                <button
                  type="button"
                  aria-pressed={current}
                  onClick={() => choose(result.slug)}
                  className={cn(
                    'flex h-full w-full flex-col items-start gap-0.5 py-3 text-left leading-snug',
                    current ? 'text-plate-foreground' : 'text-plate-muted hover:text-plate-foreground',
                  )}
                >
                  <span className={cn(current && 'font-bold underline decoration-2 underline-offset-4')}>
                    {result.title}
                  </span>
                  <VerdictLabel verdict={result.verdict} className="text-[0.9rem]" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
