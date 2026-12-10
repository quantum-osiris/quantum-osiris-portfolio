import { ExternalLink } from 'lucide-react'

import { GITHUB_ORG, SUITE_REPOS } from '@/lib/android-suite-data'
import { ApkDistributionDrawer } from './apk-distribution-drawer'
import { DualNodeProvisioner } from './dual-node-provisioner'
import { PosturePreview } from './posture-preview'

export function AndroidEdgeShowcase({ id = 'android-suite' }: { id?: string }) {
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          OSIRIS × dna::&#125;&#123;::lang · Android &amp; Foldable Edge
        </p>
        <h2 id={headingId} className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl text-balance">
          Android &amp; Dual-Substrate Showcase
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Three repos make the phone a governed edge node: a posture-aware keyboard, a signed loopback bridge, and a
          Termux harness. Nothing leaves the device until you approve it.
        </p>
      </div>

      <ul className="grid gap-3 md:grid-cols-3">
        {SUITE_REPOS.map((repo) => (
          <li key={repo.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <a
                href={`https://github.com/${GITHUB_ORG}/${repo.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-sm font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {repo.id}
                <ExternalLink className="size-3" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {repo.latestTag ? (
                <span className="shrink-0 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                  {repo.latestTag}
                </span>
              ) : null}
            </div>
            <p className="text-xs font-medium text-primary">{repo.role}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{repo.summary}</p>
            <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-1 font-mono text-[11px] text-muted-foreground">
              <span>{repo.packageName}</span>
              {repo.loopback ? <span className="text-foreground">{repo.loopback}</span> : null}
            </p>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 lg:grid-cols-2">
        <PosturePreview />
        <ApkDistributionDrawer />
        <DualNodeProvisioner />
      </div>
    </section>
  )
}
