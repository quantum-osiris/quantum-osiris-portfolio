'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { MAIN_NAV } from '@/lib/site'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="border-b border-border bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex w-full max-w-[84rem] flex-wrap items-baseline justify-between gap-x-10 gap-y-1 px-5 py-4 md:px-8">
        <Link href="/" className="text-xl font-bold tracking-[-0.02em]">
          Quantum OSIRIS
        </Link>
        <nav aria-label="Main">
          <ul className="-mx-2 flex flex-wrap">
            {MAIN_NAV.map(({ href, label }) => {
              const current = pathname === href || pathname.startsWith(`${href}/`)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'block px-2 py-1.5 decoration-2 underline-offset-[0.45em] hover:underline',
                      current ? 'font-bold underline' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {label}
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
