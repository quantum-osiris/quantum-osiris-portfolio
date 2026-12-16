import { ArrowUpRight } from 'lucide-react'
import { linkGroups } from '@/lib/start-data'

export function QuickLinks() {
  return (
    <section aria-labelledby="links-heading" className="flex flex-col gap-4">
      <h2 id="links-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Links
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {linkGroups.map((group) => (
          <div key={group.title} className="flex flex-col gap-1">
            <h3 className="mb-1 text-sm font-medium text-foreground">{group.title}</h3>
            <ul className="flex flex-col">
              {group.links.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-md px-2 py-1.5 -mx-2 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm text-foreground">{link.label}</span>
                      <span className="truncate font-mono text-xs text-muted-foreground" title={link.hint}>
                        {link.hint}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
            {group.note ? (
              <p className="mt-1.5 border-t border-border/70 pt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {group.note}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
