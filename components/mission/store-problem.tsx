'use client'

import { useState } from 'react'
import { Download, TriangleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useMission } from '@/hooks/use-mission'
import { getRepository } from '@/lib/mission/browser'
import { downloadText } from './format'
import { ErrorNote } from './ui'

function storedText(): string | null {
  try {
    return getRepository().rawSnapshot()
  } catch {
    return null
  }
}

/** Shown when the stored records cannot be trusted. Nothing is repaired or cleared without the operator. */
export function StoreProblem({ error }: { error: Error }) {
  const { reload } = useMission()
  const [confirming, setConfirming] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const raw = storedText()

  function setAside() {
    try {
      getRepository().setAside()
      void reload()
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : 'The records could not be set aside.')
    }
  }

  return (
    <section
      aria-labelledby="store-problem-heading"
      className="flex flex-col gap-4 rounded-lg border border-destructive/40 bg-destructive/10 p-5"
    >
      <h2 id="store-problem-heading" className="flex items-center gap-2 text-base font-semibold text-foreground">
        <TriangleAlert className="size-4 text-destructive" aria-hidden="true" />
        The records in this browser cannot be used
      </h2>
      <p className="text-sm leading-relaxed text-foreground">{error.message}</p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Nothing has been changed or deleted. Changes are switched off until this is resolved.
      </p>

      {raw === null ? null : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => downloadText('osiris-mission-unreadable.json', raw)}>
            <Download aria-hidden="true" />
            Download what is stored
          </Button>
          {confirming ? (
            <>
              <Button type="button" variant="destructive" onClick={setAside}>
                Yes, set it aside and start empty
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
              Set it aside and start empty
            </Button>
          )}
        </div>
      )}
      {confirming ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          The stored text is kept in this browser under a separate name, so it can still be recovered by hand.
        </p>
      ) : null}
      <ErrorNote message={failure} />
    </section>
  )
}
