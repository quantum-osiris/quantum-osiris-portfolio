import Link from 'next/link'

import { AGENT_LAB_URL, CONTACT_EMAIL, FOOTER_NAV, GITHUB_URL } from '@/lib/site'

const external = [
  { href: GITHUB_URL, label: 'GitHub' },
  { href: AGENT_LAB_URL, label: 'Quantum Agent Lab' },
  { href: `mailto:${CONTACT_EMAIL}`, label: CONTACT_EMAIL },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid w-full max-w-[84rem] gap-8 px-5 py-10 text-base text-muted-foreground md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-14 md:px-8">
        <div className="flex max-w-[56ch] flex-col gap-3">
          <p className="text-foreground">Agile Defense Systems LLC, Lexington, Kentucky. CAGE code 9HUP5.</p>
          <p>
            Independent research and engineering by Devin Phillip Davis. Not affiliated with or endorsed by IBM, Google,
            Quantinuum, BlueQubit, the National Science Foundation or the U.S. Department of Defense.
          </p>
        </div>
        <nav aria-label="More pages">
          <ul className="flex flex-col gap-1.5">
            {FOOTER_NAV.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="hover:text-foreground hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-col gap-1.5">
          {external.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className="hover:text-foreground hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
