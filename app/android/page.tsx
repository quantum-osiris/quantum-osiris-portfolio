import type { Metadata } from 'next'

import { ReleaseCard } from '@/components/android-hub/release-card'
import {
  APP_FACTS,
  KEYBOARD_FACTS,
  NODE_ALPHA,
  NODE_BETA,
  currentPublicEnv,
  resolveReleaseCards,
} from '@/lib/android-hub-data'

export const metadata: Metadata = {
  title: 'HORUS Mobile Edge & Android Ecosystem',
  description:
    'HORUS Android ecosystem on the Samsung Galaxy Z Fold 8 (Node Alpha): the zero-INTERNET NEXUS-IME-001 split keyboard, the org.horus.app foldable workstation, APK downloads with verification drawers, and the Quantum Agent Lab Android companion.',
  alternates: { canonical: '/android' },
}

export default function AndroidPage() {
  const cards = resolveReleaseCards(currentPublicEnv())

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">HORUS Mobile Edge · Dual-Substrate Mesh</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl">
          Android Ecosystem &amp; APK Download Hub
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Mobile engineering validated on foldable ARM64 hardware — {NODE_ALPHA.device} {NODE_ALPHA.model} ({NODE_ALPHA.platform})
          — paired over TLS-only ADB and Tailscale with Node Beta ({NODE_BETA.platform}; {NODE_BETA.cpu}; {NODE_BETA.gpu}).
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="keyboard-facts-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <h2 id="keyboard-facts-heading" className="text-base font-semibold text-foreground">
            HORUS Sovereign Fold Split-Keyboard (NEXUS-IME-001)
          </h2>
          <p className="font-mono text-[11px] text-muted-foreground">OsirisSmartKeyboardService · zero-INTERNET manifest</p>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
            {KEYBOARD_FACTS.map((fact) => (
              <li key={fact} className="flex gap-2">
                <span aria-hidden="true" className="text-primary">
                  —
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="app-facts-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <h2 id="app-facts-heading" className="text-base font-semibold text-foreground">
            HORUS Android Foldable Workstation (org.horus.app)
          </h2>
          <p className="font-mono text-[11px] text-muted-foreground">3-window HUD · Termux IPC · hardware-backed attestation</p>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
            {APP_FACTS.map((fact) => (
              <li key={fact} className="flex gap-2">
                <span aria-hidden="true" className="text-primary">
                  —
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="release-cards-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="release-cards-heading" className="text-xl font-semibold tracking-tight text-foreground">
            Releases &amp; Downloads
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Artifact URLs and checksums resolve from the central release configuration (env-overridable via{' '}
            <code className="font-mono text-xs text-foreground">NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL</code> and{' '}
            <code className="font-mono text-xs text-foreground">NEXT_PUBLIC_HORUS_APP_APK_URL</code>). Without overrides,
            buttons open the project&apos;s GitHub Releases page — never a dead asset link. Checksums are never invented.
          </p>
        </div>
        <div className="grid gap-5 xl:grid-cols-3">
          {cards.map((card) => (
            <ReleaseCard key={card.id} card={card} />
          ))}
        </div>
      </section>
    </div>
  )
}
