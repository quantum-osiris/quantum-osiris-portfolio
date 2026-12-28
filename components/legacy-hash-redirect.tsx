'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Section links from the old single-page site, which only the browser can see. */
const MOVED: Readonly<Record<string, string>> = {
  '#mission-control': '/workbench',
  '#hardware-benchmarks': '/results',
  '#zenodo-provenance': '/results#publications',
  '#scoped-nulls': '/corrections',
  '#runtime-pillars': '/software',
  '#open-source': '/software#open-source',
  '#projects': '/software#open-source',
  '#systems-context': '/about#systems-work',
}

export function LegacyHashRedirect() {
  const router = useRouter()
  useEffect(() => {
    function follow() {
      const target = MOVED[window.location.hash]
      if (target) router.replace(target)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [router])
  return null
}
