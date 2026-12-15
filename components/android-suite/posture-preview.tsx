'use client'

import { useState } from 'react'
import { Lock, ShieldCheck, Smartphone, TabletSmartphone, Monitor } from 'lucide-react'

import { FIELD_KINDS, POSTURES, assessField, type FieldKindId, type PostureId } from '@/lib/android-suite-data'
import { cn } from '@/lib/utils'
import { SegmentedControl } from './segmented-control'

const POSTURE_ICONS = { cover: Smartphone, unfolded: TabletSmartphone, dex: Monitor } as const

// From dnalang-core/examples/bell.dna
const LITERAL_SOURCE = 'gene bell_pair() on a, b { helix a; bond a, b; }'

function KeyRow({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn('flex gap-0.5', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="h-2.5 flex-1 rounded-[2px] bg-secondary" />
      ))}
    </div>
  )
}

function KeyHalf() {
  return (
    <div className="flex w-full flex-col gap-0.5">
      <KeyRow count={5} />
      <KeyRow count={5} />
      <KeyRow count={4} />
    </div>
  )
}

function FieldContent({ fieldId }: { fieldId: FieldKindId }) {
  if (fieldId === 'code') {
    return (
      <code className="block break-all font-mono text-[10px] leading-relaxed text-foreground">
        {LITERAL_SOURCE}
        <span className="ml-0.5 inline-block h-3 w-px animate-pulse bg-primary align-middle" />
      </code>
    )
  }
  return (
    <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
      <Lock className="size-3 text-success" aria-hidden="true" />
      {fieldId === 'password' ? '••••••••••' : '• • • • • •'}
      <span className="text-success">capture blocked</span>
    </span>
  )
}

function StagedIntent({ sensitive }: { sensitive: boolean }) {
  if (sensitive) {
    return (
      <div className="rounded border border-border bg-background/60 px-2 py-1 font-mono text-[9px] text-muted-foreground">
        intent conversion disabled · nothing staged
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-0.5 rounded border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[9px] text-foreground">
      <span className="text-primary">/compile staged → 127.0.0.1:8420</span>
      <span className="text-muted-foreground">HMAC v1 · awaiting operator tap</span>
    </div>
  )
}

function DeviceFrame({ postureId, fieldId }: { postureId: PostureId; fieldId: FieldKindId }) {
  const sensitive = FIELD_KINDS.find((f) => f.id === fieldId)?.sensitive ?? false

  if (postureId === 'dex') {
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-0">
        <div className="flex aspect-video w-full flex-col gap-2 rounded-md border-2 border-border bg-background p-3">
          <div className="flex items-center gap-1.5 border-b border-border pb-1.5 font-mono text-[9px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-muted-foreground/40" />
            <span className="size-1.5 rounded-full bg-muted-foreground/40" />
            <span className="ml-1">scrcpy · SM-F971U1</span>
          </div>
          <div className="flex-1 rounded border border-border bg-card p-2">
            <FieldContent fieldId={fieldId} />
          </div>
          <StagedIntent sensitive={sensitive} />
          <div className="flex h-5 items-center gap-1 rounded border border-border bg-secondary px-2 font-mono text-[9px] text-muted-foreground">
            <span className="text-primary">DEX_EXTERNAL_BAR</span>
            <span aria-hidden="true">·</span>
            <span>hardware keyboard active</span>
          </div>
        </div>
        <div className="h-3 w-10 bg-border" aria-hidden="true" />
        <div className="h-1.5 w-28 rounded-full bg-border" aria-hidden="true" />
      </div>
    )
  }

  if (postureId === 'unfolded') {
    return (
      <div className="flex aspect-[5/4] w-full max-w-sm overflow-hidden rounded-2xl border-2 border-border bg-background">
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex-1 rounded border border-border bg-card p-2">
            <FieldContent fieldId={fieldId} />
          </div>
          <StagedIntent sensitive={sensitive} />
          <KeyHalf />
        </div>
        <div className="flex w-3 flex-col items-center justify-end gap-1 bg-secondary/60 pb-3" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-primary/70" />
          <span className="size-1.5 rounded-full bg-primary/70" />
          <span className="size-1.5 rounded-full bg-primary/70" />
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2 p-3">
          <div className="rounded border border-dashed border-border p-2 font-mono text-[9px] leading-relaxed text-muted-foreground">
            spine keys: /compile · /verify · /ledger
          </div>
          <KeyHalf />
        </div>
      </div>
    )
  }

  return (
    <div className="flex aspect-[9/19] w-36 flex-col gap-2 rounded-2xl border-2 border-border bg-background p-2.5">
      <div className="mx-auto h-1 w-8 rounded-full bg-border" aria-hidden="true" />
      <div className="flex-1 rounded border border-border bg-card p-1.5">
        <FieldContent fieldId={fieldId} />
      </div>
      <StagedIntent sensitive={sensitive} />
      <div className="flex flex-col gap-0.5">
        <KeyRow count={10} />
        <KeyRow count={9} />
        <KeyRow count={7} />
      </div>
    </div>
  )
}

export function PosturePreview() {
  const [postureId, setPostureId] = useState<PostureId>('unfolded')
  const [fieldId, setFieldId] = useState<FieldKindId>('code')

  const posture = POSTURES.find((p) => p.id === postureId) ?? POSTURES[0]
  const field = FIELD_KINDS.find((f) => f.id === fieldId) ?? FIELD_KINDS[0]
  const assessment = assessField(field)

  return (
    <article
      aria-labelledby="posture-heading"
      className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 lg:col-span-2"
    >
      <header className="flex flex-col gap-1.5">
        <p className="font-mono text-xs text-primary">OsirisSmartKeyboardService · ImeWindowModeController</p>
        <h3 id="posture-heading" className="text-base font-semibold text-foreground">
          Foldable posture preview
        </h3>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
          The keyboard picks a window mode from the display posture. Literal{' '}
          <code className="font-mono text-xs text-foreground">dna::&#125;&#123;::lang</code> is inserted as typed,
          with no autocorrect. Password and OTP fields are never captured. Intents are staged over loopback and run
          only when you tap.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <SegmentedControl
          label="Device posture"
          value={postureId}
          onChange={setPostureId}
          options={POSTURES.map((p) => ({ value: p.id, label: p.shortLabel, icon: POSTURE_ICONS[p.id] }))}
        />
        <SegmentedControl
          label="Focused field"
          value={fieldId}
          onChange={setFieldId}
          options={FIELD_KINDS.map((f) => ({ value: f.id, label: f.label }))}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <div
          role="img"
          aria-label={`${posture.label} with ${field.label} focused`}
          className="flex min-h-72 items-center justify-center rounded-md border border-border bg-background/50 p-5"
        >
          <DeviceFrame postureId={postureId} fieldId={fieldId} />
        </div>

        <dl className="flex flex-col gap-3 font-mono text-xs" aria-live="polite">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">PostureBucket</dt>
            <dd className="text-foreground">{posture.bucket}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">ImeWindowMode</dt>
            <dd className="text-primary">{posture.windowMode}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Trigger</dt>
            <dd className="text-foreground">{posture.trigger}</dd>
          </div>
          <p className="font-sans text-xs leading-relaxed text-muted-foreground">{posture.behavior}</p>

          <div className="flex flex-col gap-1.5 border-t border-border pt-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
              PrivacyInputFilter · {field.inputSignal}
            </dt>
            {Object.entries(assessment).map(([key, value]) => (
              <dd key={key} className="flex items-center justify-between gap-2">
                <span className="truncate text-muted-foreground">{key}</span>
                <span className="text-foreground">{String(value)}</span>
              </dd>
            ))}
          </div>
        </dl>
      </div>
    </article>
  )
}
