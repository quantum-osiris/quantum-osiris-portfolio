import type { Metadata } from 'next'

import { AndroidEdgeShowcase } from '@/components/android-suite/android-edge-showcase'
import { DigitalLabHome } from '@/components/lab/digital-lab-home'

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
    </div>
  )
}
