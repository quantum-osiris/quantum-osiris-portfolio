import Link from 'next/link'
import { ExternalLink, ShieldCheck } from 'lucide-react'

import { CopyableCode } from '@/components/android-suite/copyable-code'
import { CopyDigestButton } from '@/components/portfolio/copy-button'
import { PAIRING_QUICKSTART } from '@/lib/android-hub-data'
import type { ResolvedReleaseCard } from '@/lib/android-hub-data'
import { cn } from '@/lib/utils'

/**
 * Release & download card driven by the central release configuration
 * (lib/android-hub-data.ts). Checksums and certificate fingerprints are never
 * invented: unpublished values render as truthful empty slots.
 */
export function ReleaseCard({ card }: { card: ResolvedReleaseCard }) {
  const comingSoon = card.status === 'coming-soon'
  const ctaLabel = card.ctaLabel

  return (
    <article
      aria-labelledby={`release-${card.id}-heading`}
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
    >
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 id={`release-${card.id}-heading`} className="text-base font-semibold text-foreground text-pretty">
            {card.name}
          </h3>
          <span
            className={cn(
              'rounded border px-1.5 py-0.5 font-mono text-[10px]',
              comingSoon
                ? 'border-dashed border-muted-foreground/50 text-muted-foreground'
                : 'border-success/40 bg-success/10 text-success',
            )}
          >
            {comingSoon ? 'COMING SOON' : 'DOWNLOAD AVAILABLE'}
          </span>
        </div>
        <p className="font-mono text-[11px] text-muted-foreground">{card.packageLabel}</p>
        <p className="font-mono text-[11px] text-foreground">{card.versionLabel}</p>
      </header>

      <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
        {card.scope.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className="text-primary">
              —
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={card.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-opacity hover:opacity-90',
            comingSoon || card.urlSource === 'fallback'
              ? 'border border-border bg-background text-foreground'
              : 'bg-primary text-primary-foreground',
          )}
        >
          {ctaLabel}
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
        {comingSoon ? (
          <Link
            href="/mission-control"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/60"
          >
            Track Release on Mission Control
          </Link>
        ) : null}
      </div>
      {!comingSoon && card.urlSource === 'fallback' ? (
        <p className="font-mono text-[10px] leading-relaxed text-muted-foreground">
          Binary hosting is external: this button opens the project&apos;s GitHub Releases page, so the link never 404s.
          A direct artifact URL can be pinned with {card.envUrlKey}.
        </p>
      ) : null}

      <details className="group rounded-md border border-border bg-background/60">
        <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-foreground marker:text-primary">
          Trust &amp; Verification
        </summary>
        <div className="flex flex-col gap-3 border-t border-border p-3">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">SHA-256 checksum</span>
            {card.sha256 ? (
              <span className="flex flex-wrap items-center gap-2">
                <code className="break-all font-mono text-[11px] text-foreground">{card.sha256}</code>
                <CopyDigestButton value={card.sha256} label={`SHA-256 for ${card.name}`} />
              </span>
            ) : (
              <span className="text-xs leading-relaxed text-muted-foreground">
                Not pinned in this site snapshot — the digest is published with the release artifact
                {card.envSha256Key ? ` and can be pinned here via ${card.envSha256Key}` : ''}. Verify before installing.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              APK signing certificate fingerprint
            </span>
            <span className="text-xs leading-relaxed text-muted-foreground">
              Published alongside the release artifact. Verify locally:{' '}
              <code className="font-mono text-[11px] text-foreground">apksigner verify --print-certs &lt;apk&gt;</code>
            </span>
          </div>

          {card.id === 'horus-keyboard' ? (
            <>
              <span className="inline-flex w-fit items-center gap-1.5 rounded border border-success/40 bg-success/10 px-2 py-1 font-mono text-[10px] text-success">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Zero-INTERNET Manifest Verified
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Enable the keyboard (3 steps)
                </span>
                <ol className="ml-4 list-decimal text-xs leading-relaxed text-muted-foreground">
                  <li>Install the APK, then open Android Settings → System → Languages &amp; input → On-screen keyboard.</li>
                  <li>Enable “Android Keyboard Powered by HORUS (NEXUS-IME-001)” and confirm the system warning.</li>
                  <li>Select it from the keyboard picker (or Settings → Keyboard → Choose keyboard) and adjust split-gap and height sliders.</li>
                </ol>
              </div>
            </>
          ) : null}

          {card.id === 'horus-app' ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Hardware Keystore attestation
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Android Keystore ECDSA P-256 + wrapped Ed25519 signing binds SYS-021 RFC 8785 hash-chained mobile
                  execution receipts to this device.
                </span>
              </div>
              <CopyableCode label="Termux + Tailscale + TLS ADB · Node Beta pairing quickstart" code={PAIRING_QUICKSTART} />
            </>
          ) : null}
        </div>
      </details>
    </article>
  )
}
