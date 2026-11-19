import { type NextRequest, NextResponse } from "next/server"
import { qpuGate, readSessionUserId } from "@/lib/mission/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_STORE = { "Cache-Control": "no-store" }

/**
 * QPU submission endpoint. Fail-closed: requires an HMAC-signed admin session
 * (bound to PORTFOLIO_ADMIN_USER_ID), a configured provider, and a manifest
 * SHA-256 present in the server-side allowlist. Until all of those exist this
 * route always answers BLOCKED and submits nothing — no QPU job is issued from
 * this app without a separately approved manifest.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, status: "MALFORMED", error: "Malformed JSON body." }, { status: 400, headers: NO_STORE })
  }
  const userId = readSessionUserId(request.headers.get("cookie"))
  const gate = qpuGate({ userId, manifestSha256: body?.manifest_sha256 })
  if (!gate.ok) return NextResponse.json(gate.body, { status: gate.httpStatus, headers: NO_STORE })
  // Even past the gate, execution is delegated to the governed OSIRIS daemon,
  // never to a vendor API from the browser. Not implemented until a provider is
  // configured and a manifest is approved.
  return NextResponse.json(
    { ok: false, status: "BLOCKED", error: "Gate passed but no executor is wired on this deployment; submission still requires the approved manifest review." },
    { status: 403, headers: NO_STORE },
  )
}
