import type { Metadata } from 'next'

import { AndroidEdgeShowcase } from '@/components/android-suite/android-edge-showcase'
import { DigitalLabHome } from '@/components/lab/digital-lab-home'
import { LiveStatusPanel } from '@/components/mission/live-status'
import { NodePairingPanel } from '@/components/pairing/node-pairing-panel'

export const metadata: Metadata = {
  title: 'Digital Lab · Projects, Notes & Workbench',
  description:
    'Explore the Quantum OSIRIS project map, evidence-led lab notes, and active systems engineering workbench.',
  alternates: { canonical: '/' },
}

export default function HomePage() {
  return (
    <div>
      <DigitalLabHome />
      <AndroidEdgeShowcase />
      <section
        id="mission-control"
        aria-labelledby="mission-control-heading"
        className="scroll-mt-8 flex flex-col gap-10 border-t border-border pt-12"
      >
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Operator Console · Local Browser Ledger &amp; Loopback Node
          </p>
          <h2 id="mission-control-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Workstation Mission Control
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Pair this browser with the local OSIRIS engineering node over loopback and watch live workstation status.
          </p>
        </div>
        <NodePairingPanel />
        <section aria-label="Live workstation status">
          <h3 className="mb-3 text-base font-semibold text-foreground">Live workstation view</h3>
          <LiveStatusPanel />
        </section>
      </section>
    </div>
  )
}
