/**
 * Admin gate for consequential portfolio actions (QPU submission, governance
 * changes). Fail-closed by default:
 *
 * - The admin identity is bound to ONE exact user id from the server
 *   environment (PORTFOLIO_ADMIN_USER_ID). It is never read from the request,
 *   a JWT claim, or any client-controlled field.
 * - Sessions are httpOnly cookies signed with PORTFOLIO_SESSION_SECRET (HMAC).
 *   If the secret is unset, no cookie can be valid → every admin route is 401.
 * - QPU submission additionally requires a configured provider
 *   (QPU_PROVIDER_CONFIGURED=1) AND the request's manifest SHA-256 to appear in
 *   the server-side allowlist QPU_APPROVED_MANIFESTS. With none of that set,
 *   the route returns BLOCKED — no QPU job is ever issued from this app today.
 */
import crypto from "node:crypto"

export type GateResult = { ok: true } | { ok: false; httpStatus: number; body: Record<string, unknown> }

export function isAdminUser(userId: unknown): boolean {
  const admin = process.env.PORTFOLIO_ADMIN_USER_ID
  return typeof admin === "string" && admin.trim().length > 0 && typeof userId === "string" && userId === admin
}

export function adminGate(userId: unknown): GateResult {
  if (!isAdminUser(userId)) {
    return { ok: false, httpStatus: 401, body: { ok: false, status: "UNAUTHORIZED", error: "Admin session required." } }
  }
  return { ok: true }
}

export function signSessionCookie(userId: string): string {
  const secret = process.env.PORTFOLIO_SESSION_SECRET
  if (!secret) throw new Error("PORTFOLIO_SESSION_SECRET is not set; refusing to mint a session")
  const payload = Buffer.from(JSON.stringify({ sub: userId, iat: Date.now() }), "utf8").toString("base64url")
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url")
  return `portfolio_session=${payload}.${sig}; HttpOnly; SameSite=Strict; Path=/; Secure`
}

export function readSessionUserId(cookieHeader: string | null): string | null {
  const secret = process.env.PORTFOLIO_SESSION_SECRET
  if (!secret || !cookieHeader) return null
  const m = /(?:^|;\s*)portfolio_session=([^;]+)/.exec(cookieHeader)
  if (!m) return null
  const [payload, sig] = m[1].split(".")
  if (!payload || !sig) return null
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url")
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    return typeof data?.sub === "string" ? data.sub : null
  } catch {
    return null
  }
}

export function qpuGate(opts: { userId: unknown; manifestSha256: unknown }): GateResult {
  const admin = adminGate(opts.userId)
  if (!admin.ok) return admin
  if (process.env.QPU_PROVIDER_CONFIGURED !== "1") {
    return {
      ok: false,
      httpStatus: 403,
      body: { ok: false, status: "BLOCKED", error: "No QPU provider is configured on this deployment. QPU submission requires a separately approved job manifest." },
    }
  }
  const approved = (process.env.QPU_APPROVED_MANIFESTS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
  const manifest = typeof opts.manifestSha256 === "string" ? opts.manifestSha256.trim().toLowerCase() : ""
  if (!/^[0-9a-f]{64}$/.test(manifest) || !approved.includes(manifest)) {
    return {
      ok: false,
      httpStatus: 403,
      body: { ok: false, status: "BLOCKED", error: "Manifest SHA-256 is not in the approved allowlist. No QPU job was submitted." },
    }
  }
  return { ok: true }
}
