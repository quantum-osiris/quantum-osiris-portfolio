import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

import { existsSync } from "node:fs"
import { adminGate, isAdminUser, qpuGate, readSessionUserId, signSessionCookie } from "../lib/mission/admin.ts"
import { collectLiveStatus, countRuns, DEFAULT_DNALANG_DIR, readDnalang, scanRepos } from "../lib/mission/live.ts"

function ensureDnalangFixture() {
  if (existsSync(DEFAULT_DNALANG_DIR)) return DEFAULT_DNALANG_DIR
  const dir = mkdtempSync(path.join(os.tmpdir(), "qal-dnalang-"))
  writeFileSync(path.join(dir, "pyproject.toml"), '[project]\nname = "dnalang"\nversion = "0.4.0"\n')
  mkdirSync(path.join(dir, "examples"))
  writeFileSync(path.join(dir, "examples", "bell.dna"), "organism bell {}\n")
  return dir
}

const DNALANG_DIR = ensureDnalangFixture()

test("scanRepos inventories real git checkouts read-only", async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "qal-repos-"))
  execFileSync("git", ["init", "-q", path.join(tmp, "alpha")])
  execFileSync("git", ["-C", path.join(tmp, "alpha"), "commit", "-q", "--allow-empty", "-m", "x"], {
    env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" },
  })
  mkdirSync(path.join(tmp, "not-a-repo"))
  const repos = await scanRepos(tmp)
  assert.equal(repos.length, 1)
  assert.equal(repos[0].name, "alpha")
  assert.ok(repos[0].head && repos[0].head.length >= 7)
})

test("readDnalang reports the real dnalang-core version and examples from disk", () => {
  const d = readDnalang(DNALANG_DIR)
  assert.equal(d.version, "0.4.0")
  assert.ok(d.examples.includes("bell.dna"))
})

test("collectLiveStatus gates each section honestly: daemon down → UNAVAILABLE, not fake data", async () => {
  const down = () => Promise.reject(new Error("connect ECONNREFUSED 127.0.0.1:9"))
  const status = await collectLiveStatus({
    scanDir: "/nonexistent",
    dnalangDir: DNALANG_DIR,
    osirisBase: "http://127.0.0.1:9",
    runsDir: "/nonexistent",
    fetchImpl: down,
    token: "test-token-not-leaked",
    now: () => "2026-11-18T00:00:00.000Z",
  })
  assert.equal(status.generatedAt, "2026-11-18T00:00:00.000Z")
  assert.equal(status.repos.available, false)
  assert.equal(status.osiris.available, false)
  assert.match(status.osiris.reason, /ECONNREFUSED|unavailable/)
  assert.equal(status.dnalang.available, true)
  assert.equal(status.dnalang.detail.version, "0.4.0")
  assert.equal(status.runs.available, true)
  assert.equal(status.runs.detail.count, 0)
})

test("collectLiveStatus with a stub daemon returns real chain facts and never the token", async () => {
  const stub = async (url) => {
    assert.ok(!String(url).includes("test-token-not-leaked"))
    const u = String(url)
    const body = u.endsWith("/api/v1/meta")
      ? { api_version: "1.4.0", contract_sha256: "sha256:abc" }
      : u.endsWith("/api/v1/governance/receipts")
        ? { slice: { chain_valid: true, count: 3 } }
        : {}
    return { ok: true, status: 200, json: async () => body }
  }
  const status = await collectLiveStatus({
    scanDir: "/nonexistent",
    dnalangDir: "/nonexistent",
    osirisBase: "http://127.0.0.1:8765",
    runsDir: "/nonexistent",
    fetchImpl: stub,
    token: "test-token-not-leaked",
  })
  assert.equal(status.osiris.available, true)
  assert.equal(status.osiris.detail.apiVersion, "1.4.0")
  assert.deepEqual(status.osiris.detail.receipts, { chainValid: true, count: 3 })
  assert.ok(!JSON.stringify(status).includes("test-token-not-leaked"))
})

test("admin gate: unset env → nobody is admin; exact match only", () => {
  const saved = process.env.PORTFOLIO_ADMIN_USER_ID
  delete process.env.PORTFOLIO_ADMIN_USER_ID
  assert.equal(isAdminUser("anyone"), false)
  assert.equal(adminGate("anyone").ok, false)
  process.env.PORTFOLIO_ADMIN_USER_ID = "user-123"
  assert.equal(isAdminUser("user-123"), true)
  assert.equal(isAdminUser("user-1234"), false)
  assert.equal(isAdminUser(undefined), false)
  assert.equal(adminGate("user-123").ok, true)
  if (saved === undefined) delete process.env.PORTFOLIO_ADMIN_USER_ID
  else process.env.PORTFOLIO_ADMIN_USER_ID = saved
})

test("session cookie is HMAC-signed and unverifiable without the secret", () => {
  delete process.env.PORTFOLIO_SESSION_SECRET
  assert.equal(readSessionUserId("portfolio_session=abc.def"), null)
  assert.throws(() => signSessionCookie("user-123"), /PORTFOLIO_SESSION_SECRET/)
  process.env.PORTFOLIO_SESSION_SECRET = "s3cret"
  const cookie = signSessionCookie("user-123")
  assert.match(cookie, /^portfolio_session=[^;]+; HttpOnly; SameSite=Strict/)
  assert.equal(readSessionUserId(cookie), "user-123")
  assert.equal(readSessionUserId(cookie.replace(/\.[^.]+;/, ".tampered;")), null)
  delete process.env.PORTFOLIO_SESSION_SECRET
})

test("QPU gate fails closed without provider/allowlist and only opens for an approved manifest", () => {
  const env = { ...process.env }
  delete process.env.QPU_PROVIDER_CONFIGURED
  delete process.env.QPU_APPROVED_MANIFESTS
  process.env.PORTFOLIO_ADMIN_USER_ID = "user-123"
  // not admin
  let g = qpuGate({ userId: "someone-else", manifestSha256: "a".repeat(64) })
  assert.equal(g.ok, false)
  assert.equal(g.httpStatus, 401)
  // admin but no provider configured
  g = qpuGate({ userId: "user-123", manifestSha256: "a".repeat(64) })
  assert.equal(g.ok, false)
  assert.equal(g.httpStatus, 403)
  assert.match(g.body.status, /BLOCKED/)
  // provider configured but manifest not allowlisted
  process.env.QPU_PROVIDER_CONFIGURED = "1"
  g = qpuGate({ userId: "user-123", manifestSha256: "a".repeat(64) })
  assert.equal(g.ok, false)
  assert.match(g.body.error, /allowlist/)
  // provider + allowlisted manifest → gate opens (executor still not wired)
  process.env.QPU_APPROVED_MANIFESTS = "b".repeat(64)
  g = qpuGate({ userId: "user-123", manifestSha256: "B".repeat(64) })
  assert.equal(g.ok, true)
  // malformed manifest
  g = qpuGate({ userId: "user-123", manifestSha256: "xyz" })
  assert.equal(g.ok, false)
  process.env = env
})

test("countRuns counts run directories, 0 on missing dir", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "qal-runs-"))
  mkdirSync(path.join(tmp, "run-a"))
  mkdirSync(path.join(tmp, "run-b"))
  writeFileSync(path.join(tmp, "file"), "x")
  assert.equal(countRuns(tmp), 2)
  assert.equal(countRuns("/nonexistent"), 0)
})
