'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight, CodeXml, Layers, NotebookPen, SquareTerminal, Waypoints } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { useCommand, useMission } from '@/hooks/use-mission'
import { DEFAULT_IDE_BASE_URL, IDE_DESTINATIONS, ideUrl } from '@/lib/mission/ide'
import { ErrorNote, Field, FormActions, inputClass, Modal, SectionHeading, useCloseModal } from './ui'

const ICONS: Record<string, LucideIcon> = {
  editor: CodeXml,
  terminal: SquareTerminal,
  notebook: NotebookPen,
  bridge: Waypoints,
  stack: Layers,
}

export function useIdeBaseUrl(): string {
  const { doc } = useMission()
  return doc?.settings.ideBaseUrl ?? DEFAULT_IDE_BASE_URL
}

export function WorkspaceLauncher() {
  const base = useIdeBaseUrl()
  const [editing, setEditing] = useState(false)

  return (
    <section aria-labelledby="workspaces-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="workspaces-heading"
        action={
          <p className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted-foreground">
            <span>IDE at {base.replace(/^https?:\/\//, '')}</span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Change IDE address"
              className="text-primary underline-offset-4 hover:underline"
            >
              Change
            </button>
          </p>
        }
      >
        Workspaces
      </SectionHeading>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {IDE_DESTINATIONS.map((destination) => {
          const Icon = ICONS[destination.id] ?? ArrowUpRight
          return (
            <li key={destination.id}>
              <a
                href={ideUrl(base, destination.path)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-2 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">{destination.label}</span>
                <span className="font-mono text-xs text-muted-foreground">{destination.hint}</span>
              </a>
            </li>
          )
        })}
      </ul>

      {editing ? (
        <Modal
          title="IDE address"
          description="Where the DNA-Lang Quantum IDE is running. Editor, terminal and notebook links open there."
          onClose={() => setEditing(false)}
        >
          <IdeAddressForm current={base} />
        </Modal>
      ) : null}
    </section>
  )
}

function IdeAddressForm({ current }: { current: string }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [address, setAddress] = useState(current)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (await run({ type: 'settings.update', ideBaseUrl: address })) close()
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Address" hint="For example http://localhost:3000.">
        <input
          data-autofocus
          className={inputClass}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </Field>
      <ErrorNote message={error} />
      <FormActions submitLabel="Save address" pending={pending} />
    </form>
  )
}
