import { NextResponse } from "next/server"
import { collectLiveStatus } from "@/lib/mission/live"
import type { LiveSection } from "@/lib/mission/live"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_STORE = { "Cache-Control": "no-store" }

/** Drops error text and on-disk locations so filesystem layout never reaches a public visitor. */
function publicSection<T>(section: LiveSection<T>): LiveSection<T> {
  if (!section.available) return { available: false, reason: "unavailable" }
  const detail = section.detail
  if (Array.isArray(detail)) {
    return { available: true, detail: detail.map(({ dir: _dir, ...rest }) => rest) as T }
  }
  if (detail && typeof detail === "object" && "dir" in detail) {
    const { dir: _dir, ...rest } = detail as Record<string, unknown>
    return { available: true, detail: rest as T }
  }
  return section
}

/**
 * Read-only live status for the portfolio: local git repos, the loopback
 * OSIRIS daemon (receipts/claims/tasks), dnalang-core on disk, and run count.
 * Every section reports available:false instead of fabricated data when its
 * source is down. The session token never leaves the server.
 */
export async function GET() {
  const status = await collectLiveStatus({})
  return NextResponse.json(
    {
      ok: true,
      generatedAt: status.generatedAt,
      repos: publicSection(status.repos),
      osiris: publicSection(status.osiris),
      dnalang: publicSection(status.dnalang),
      runs: publicSection(status.runs),
    },
    { headers: NO_STORE },
  )
}
