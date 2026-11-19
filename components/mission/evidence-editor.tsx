'use client'

import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'

import type { EvidenceKind } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { assessEvidence, EVIDENCE_PLACEHOLDER } from '@/lib/mission/evidence'
import { EVIDENCE_KIND_LABEL } from '@/lib/mission/labels'
import { EVIDENCE_KINDS } from '@/lib/mission/types'
import { ErrorNote, inputClass } from './ui'

export interface EvidenceItem {
  id: string
  kind: EvidenceKind
  ref: string
}

interface EvidenceEditorProps {
  items: readonly EvidenceItem[]
  /** Resolves to null when the reference was attached, or to the reason it was refused. */
  onAdd: (kind: EvidenceKind, ref: string) => Promise<string | null>
  onRemove?: (id: string) => Promise<string | null>
  readOnly?: boolean
}

export function EvidenceEditor({ items, onAdd, onRemove, readOnly = false }: EvidenceEditorProps) {
  const [kind, setKind] = useState<EvidenceKind>('url')
  const [ref, setRef] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const kindId = useId()
  const refId = useId()

  async function add() {
    if (busy) return
    setBusy(true)
    const refusal = await onAdd(kind, ref)
    setBusy(false)
    setError(refusal)
    if (refusal === null) setRef('')
  }

  async function remove(id: string) {
    if (!onRemove) return
    setError(await onRemove(id))
  }

  // This editor can sit inside another form, so Enter attaches the reference instead of submitting that form.
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    void add()
  }

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 ? (
        <p className="text-xs leading-relaxed text-muted-foreground">Nothing attached yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => {
            const verdict = assessEvidence(item)
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-md border border-border bg-background px-3 py-2"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-mono text-xs text-muted-foreground">{EVIDENCE_KIND_LABEL[item.kind]}</span>
                  {item.kind === 'url' && verdict.admissible ? (
                    <a
                      href={item.ref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-sm text-primary underline-offset-4 hover:underline"
                    >
                      {item.ref}
                    </a>
                  ) : (
                    <span className="break-all font-mono text-sm text-foreground">{item.ref}</span>
                  )}
                  {verdict.admissible ? null : (
                    <span className="text-xs leading-relaxed text-destructive">Does not count. {verdict.reason}</span>
                  )}
                </div>
                {onRemove && !readOnly ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${EVIDENCE_KIND_LABEL[item.kind]} ${item.ref}`}
                    onClick={() => remove(item.id)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      {readOnly ? null : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor={kindId} className="sr-only">
            Kind of reference
          </label>
          <select
            id={kindId}
            className={`${inputClass} sm:w-36 sm:shrink-0`}
            value={kind}
            onChange={(event) => setKind(event.target.value as EvidenceKind)}
          >
            {EVIDENCE_KINDS.map((option) => (
              <option key={option} value={option}>
                {EVIDENCE_KIND_LABEL[option]}
              </option>
            ))}
          </select>
          <label htmlFor={refId} className="sr-only">
            Reference
          </label>
          <input
            id={refId}
            className={inputClass}
            value={ref}
            onChange={(event) => setRef(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={EVIDENCE_PLACEHOLDER[kind]}
            maxLength={500}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="button" variant="outline" className="h-auto shrink-0 py-2" disabled={busy || ref.trim() === ''} onClick={add}>
            <Plus aria-hidden="true" />
            Attach
          </Button>
        </div>
      )}
      <ErrorNote message={error} />
    </div>
  )
}
