'use client'

import { createContext, useContext, useEffect, useId, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CloseModalContext = createContext<() => void>(() => {})

/** Closes the modal this component is rendered in, returning focus to where it came from. */
export function useCloseModal(): () => void {
  return useContext(CloseModalContext)
}

interface ModalProps {
  title: string
  description?: ReactNode
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, description, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  const close = () => dialogRef.current?.close()
  const isBackdrop = (event: MouseEvent<HTMLDialogElement>) => event.target === event.currentTarget

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={(event) => {
        pressStartedOnBackdrop.current = isBackdrop(event)
      }}
      onClick={(event) => {
        if (isBackdrop(event) && pressStartedOnBackdrop.current) close()
      }}
      className="m-auto max-h-[min(92dvh,56rem)] w-[min(100%-1.5rem,40rem)] max-w-none overflow-y-auto rounded-lg border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/70"
    >
      <CloseModalContext.Provider value={close}>
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id={titleId} className="text-base font-semibold text-foreground text-pretty">
                {title}
              </h2>
              {description ? <p className="text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
            </div>
            <Button type="button" variant="ghost" size="icon-sm" onClick={close} aria-label="Close">
              <X aria-hidden="true" />
            </Button>
          </div>
          {children}
        </div>
      </CloseModalContext.Provider>
    </dialog>
  )
}

export const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60'

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint ? <span className="text-sm leading-relaxed text-muted-foreground">{hint}</span> : null}
    </label>
  )
}

export function ErrorNote({ message }: { message: string | null | undefined }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-relaxed text-destructive">
      {message}
    </p>
  )
}

export function FormActions({ submitLabel, pending, disabled = false }: { submitLabel: string; pending: boolean; disabled?: boolean }) {
  const close = useCloseModal()
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="ghost" onClick={close}>
        Cancel
      </Button>
      <Button type="submit" disabled={pending || disabled}>
        {submitLabel}
      </Button>
    </div>
  )
}

export function SectionHeading({ id, children, action }: { id: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h2 id={id} className="text-xl font-bold">
        {children}
      </h2>
      {action}
    </div>
  )
}

export function PageTitle({
  title,
  lead,
  action,
  as: Heading = 'h1',
}: {
  title: string
  lead: ReactNode
  action?: ReactNode
  as?: 'h1' | 'h2'
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-2xl flex-col gap-2">
        <Heading className="text-2xl font-semibold tracking-tight text-foreground text-balance">{title}</Heading>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{lead}</p>
      </div>
      {action}
    </div>
  )
}

export function EmptyNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-lg border border-dashed border-border px-4 py-6 text-sm leading-relaxed text-muted-foreground', className)}>
      {children}
    </div>
  )
}

export function LoadingNote() {
  return (
    <p role="status" className="py-10 text-sm text-muted-foreground">
      Loading records…
    </p>
  )
}

export function SubHeading({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-medium text-foreground">{children}</h3>
      {action}
    </div>
  )
}
