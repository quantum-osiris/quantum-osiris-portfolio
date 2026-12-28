import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** The width and padding every page shares. */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-[84rem] px-5 pt-10 pb-20 md:px-8 md:pt-14', className)}>{children}</div>
  )
}

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="page-title">{title}</h1>
      <div className="lede flex flex-col gap-3">{children}</div>
    </div>
  )
}
