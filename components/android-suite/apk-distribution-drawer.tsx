'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { QRCodeSVG } from 'qrcode.react'
import { Download, ExternalLink, FileWarning, Loader2, Package } from 'lucide-react'

import { CopyDigestButton } from '@/components/portfolio/copy-button'
import type { ResolvedApk } from '@/lib/android-releases'
import { APK_ARTIFACTS, SIGNING_CERT, releasesPageUrl } from '@/lib/android-suite-data'
import { cn } from '@/lib/utils'

const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as { artifacts: ResolvedApk[]; checkedAt: string }
}

function StatusPill({ status }: { status: ResolvedApk['status'] | 'loading' }) {
  const styles = {
    loading: 'border-border text-muted-foreground',
    published: 'border-success/40 bg-success/15 text-success',
    'not-published': 'border-primary/40 bg-primary/10 text-primary',
    unavailable: 'border-destructive/40 bg-destructive/15 text-destructive',
  } as const
  const labels = {
    loading: 'checking',
    published: 'published',
    'not-published': 'no release yet',
    unavailable: 'GitHub unreachable',
  } as const
  return (
    <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', styles[status])}>{labels[status]}</span>
  )
}

export function ApkDistributionDrawer() {
  const { data, isLoading } = useSWR('/api/android-releases', fetcher, { revalidateOnFocus: false })
  const [selected, setSelected] = useState(0)

  const resolved = APK_ARTIFACTS.map((artifact) => ({
    artifact,
    release: data?.artifacts.find((r) => r.assetName === artifact.assetName),
  }))
  const active = resolved[selected]
  const qrTarget = active.release?.downloadUrl ?? releasesPageUrl(active.artifact.repo)
  const qrIsDirect = Boolean(active.release?.downloadUrl)

  return (
    <article aria-labelledby="apk-heading" className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <header className="flex flex-col gap-1.5">
        <p className="font-mono text-xs text-primary">GitHub Releases · apksigner</p>
        <h3 id="apk-heading" className="text-base font-semibold text-foreground">
          Verified APK distribution
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Download links and SHA-256 digests come straight from GitHub Releases. Nothing is shown until a signed build
          is published.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {resolved.map(({ artifact, release }, index) => {
          const status = isLoading || !release ? 'loading' : release.status
          return (
            <li
              key={artifact.assetName}
              className={cn(
                'flex flex-col gap-2.5 rounded-md border bg-background/50 p-3 transition-colors',
                index === selected ? 'border-primary/50' : 'border-border',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  aria-pressed={index === selected}
                  aria-label={`Show QR code for ${artifact.assetName}`}
                  className="inline-flex min-w-0 items-center gap-1.5 rounded font-mono text-xs text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <Package className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{artifact.assetName}</span>
                </button>
                <StatusPill status={status} />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{artifact.description}</p>

              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="shrink-0 text-muted-foreground">sha256</span>
                {release?.sha256 ? (
                  <>
                    <span className="min-w-0 truncate text-foreground" title={release.sha256}>
                      {release.sha256}
                    </span>
                    <CopyDigestButton value={release.sha256} label={`${artifact.assetName} SHA-256`} />
                  </>
                ) : (
                  <span className="text-muted-foreground italic">pending first signed release</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {release?.downloadUrl ? (
                  <a
                    href={release.downloadUrl}
                    className="inline-flex items-center gap-1.5 rounded bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    Download {release.tag}
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <FileWarning className="size-3.5" aria-hidden="true" />
                    )}
                    Download unavailable
                  </span>
                )}
                <a
                  href={releasesPageUrl(artifact.repo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-border px-2.5 py-1.5 text-xs text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  Releases
                  <ExternalLink className="size-3" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center gap-1.5">
          <div className="rounded-md bg-foreground p-2.5 text-background">
            <QRCodeSVG
              value={qrTarget}
              size={112}
              fgColor="currentColor"
              bgColor="transparent"
              level="M"
              title={`QR code: ${qrTarget}`}
            />
          </div>
          <span className="max-w-32 text-center font-mono text-[10px] leading-snug text-muted-foreground">
            {qrIsDirect ? 'direct APK link' : 'releases page (no APK yet)'}
          </span>
        </div>

        <dl className="flex min-w-0 flex-1 flex-col gap-3 text-xs">
          <div className="flex flex-col gap-1">
            <dt className="font-mono text-muted-foreground">Pinned signing cert (SHA-256)</dt>
            <dd className="flex flex-wrap items-center gap-1.5 font-mono">
              <span className="text-foreground">{SIGNING_CERT.knownPrefix}</span>
              <span className="text-muted-foreground">{'…'}</span>
              <span className="rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
                prefix only · full digest unpublished
              </span>
            </dd>
            <dd className="leading-relaxed text-muted-foreground">
              Compare with <code className="font-mono text-foreground">{SIGNING_CERT.verifyCommand}</code> before
              installing.
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="font-mono text-muted-foreground">Dependency</dt>
            <dd className="flex flex-wrap gap-1.5">
              <a
                href="https://f-droid.org/packages/com.termux/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-success/40 bg-success/10 px-2 py-0.5 font-mono text-[10px] text-success hover:bg-success/20"
              >
                Termux · F-Droid
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href="https://github.com/termux/termux-app/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 font-mono text-[10px] text-foreground hover:border-primary/50"
              >
                Termux · GitHub
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </dd>
            <dd className="leading-relaxed text-muted-foreground">
              Termux:API must come from the same source as Termux, so both carry the same signature.
            </dd>
          </div>
        </dl>
      </div>
    </article>
  )
}
