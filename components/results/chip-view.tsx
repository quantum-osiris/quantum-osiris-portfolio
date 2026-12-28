'use client'

import { useState } from 'react'

import type { Placement, Verdict } from '@/lib/results'
import { cn } from '@/lib/utils'
import { ChipMap } from './chip-map'

/** A chip map with a switch between processors when the experiment ran on several. */
export function ChipView({ placements, verdict }: { placements: readonly Placement[]; verdict: Verdict }) {
  const [index, setIndex] = useState(0)
  const placement = placements[Math.min(index, placements.length - 1)]

  return (
    <figure className="flex flex-col gap-3">
      <ChipMap key={`${placement.device}-${placement.patches[0][0]}`} placement={placement} verdict={verdict} />
      <figcaption className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-base text-plate-muted">
        {placements.length > 1 ? (
          <span role="group" aria-label="Processor" className="flex flex-wrap gap-x-1">
            {placements.map((option, position) => (
              <button
                key={option.device}
                type="button"
                aria-pressed={option === placement}
                onClick={() => setIndex(position)}
                className={cn(
                  'px-1.5 py-1 font-mono underline-offset-4 hover:underline',
                  option === placement ? 'font-bold text-plate-foreground underline decoration-2' : '',
                )}
              >
                {option.device}
              </button>
            ))}
          </span>
        ) : (
          <span className="font-mono text-plate-foreground">{placement.device}</span>
        )}
        <span>{placement.label}</span>
        {placement.marked ? (
          <span>
            <strong className="text-plate-foreground">Qubit {placement.marked.qubit}:</strong> {placement.marked.note}
          </span>
        ) : null}
      </figcaption>
    </figure>
  )
}
