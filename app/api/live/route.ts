import { NextResponse } from "next/server"
import { collectLiveStatus } from "@/lib/mission/live"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_STORE = { "Cache-Control": "no-store" }

/**
 * Read-only live status for the portfolio: local git repos, the loopback
 * OSIRIS daemon (receipts/claims/tasks), dnalang-core on disk, and run count.
 * Every section reports available:false instead of fabricated data when its
 * source is down. The session token never leaves the server.
 */
export async function GET() {
  const status = await collectLiveStatus({})
  return NextResponse.json({ ok: true, ...status }, { headers: NO_STORE })
}
