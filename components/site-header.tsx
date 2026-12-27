'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Digital Lab', matchPrefix: false },
  { href: '/portfolio', label: 'Portfolio', matchPrefix: true },
  { href: '/portfolio#open-source', label: 'Projects', matchPrefix: false },
  { href: '/systems', label: 'Systems Map', matchPrefix: true },
  { href: '/research', label: 'Research', matchPrefix: true },
  { href: '/mission-control', label: 'Mission Control', matchPrefix: true },
  { href: '/android', label: 'Android', matchPrefix: true },
  { href: '/portfolio#mission-control', label: 'Workbench', matchPrefix: false },
] as const

function isCurrent(href: string, matchPrefix: boolean, pathname: string): boolean {
  if (href === '/') return pathname === '/'
  if (href === '/portfolio') return pathname.startsWith('/portfolio') || pathname.startsWith('/projects')
  if (!matchPrefix) return false
  return pathname.startsWith(href)
}

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-mono text-sm font-semibold tracking-tight text-foreground">
            QUANTUM<span className="text-primary">-</span>OSIRIS<span className="text-primary">/</span>digital-lab
          </Link>
          <span className="hidden rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
            CAGE 9HUP5
          </span>
        </div>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-1">
            {NAV.map((item) => {
              const current = isCurrent(item.href, item.matchPrefix, pathname)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm',
                      current ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
