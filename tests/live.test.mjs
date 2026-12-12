import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

import { existsSync } from "node:fs"
import { adminGate, isAdminUser, qpuGate, readSessionUserId, signSessionCookie } from "../lib/mission/admin.ts"
import {
  buildQuantumAgentLabReplayUrl,
  QUANTUM_AGENT_LAB_APEX,
  verifyRfc8785PayloadForReplay,
} from "../lib/mission/agentlab.ts"
import { collectLiveStatus, countRuns, DEFAULT_DNALANG_DIR, DEFAULT_OSIRIS_BASE, readDnalang, scanRepos } from "../lib/mission/live.ts"
import {
  AUTH_401_DIAGNOSTIC,
  buildMissionTelemetryCards,
  createInitialLoopbackState,
  disconnectLoopbackState,
  LIVE_MODE_PILL,
  PNA_FALLBACK_DIAGNOSTIC,
  probeLocalLoopbackNode,
  STATIC_MODE_PILL,
} from "../lib/mission/loopback.ts"
import { FORENSIC_AUDITS, HERON_CAMPAIGNS, OSIRIS_V530_DATASET, ZENODO_DEPOSITS } from "../lib/portfolio-data.ts"
import {
  ARCHITECTURE_EPISTEMIC_NOTE,
  ARCHITECTURE_MANIFEST_SCHEMA,
  ARCHITECTURE_SNAPSHOT_LABEL,
  hydrateSubstrateNodes,
  linkGroups,
  substrateNodes,
} from "../lib/start-data.ts"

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
    osirisBase: "http://127.0.0.1:8788",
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

test("Static Evaluator Mode initializes with zero auto-probes and manifest-backed telemetry", () => {
  assert.equal(DEFAULT_OSIRIS_BASE, "http://127.0.0.1:8788")
  const initial = createInitialLoopbackState()
  assert.equal(initial.mode, "static")
  assert.equal(initial.statusPill, STATIC_MODE_PILL)
  assert.equal(initial.manifest, null)
  assert.equal(initial.diagnostic, null)
  assert.equal(initial.requiresToken, false)

  const cards = buildMissionTelemetryCards(initial)
  assert.equal(cards.length, 4)
  assert.ok(cards.every((c) => c.sourceBadge === "MANIFEST"))
  assert.equal(cards[0].value, "VERIFIED · 11 active repos")
  assert.equal(cards[1].value, "STATIC SNAPSHOT · L0–L8 Governed")
  assert.match(cards[1].detail, /127\.0\.0\.1:8788 inactive/)
  assert.equal(cards[2].value, "VERIFIED · dnalang-core v0.4.0")
  assert.match(cards[2].detail, /10\.5281\/zenodo\.23254242/)
  assert.equal(cards[3].value, "VERIFIED · 2,525,184+ itemized shots")
})

test("opt-in :8788 loopback probe handles live manifest hydration, 401 pairing token, and calm PNA fallback", async () => {
  // 1. PNA / CORS / ECONNREFUSED failure never leaks raw 'TypeError: fetch failed'
  const pnaBlocked = async () => {
    throw new TypeError("fetch failed")
  }
  const blockedState = await probeLocalLoopbackNode({ fetchImpl: pnaBlocked })
  assert.equal(blockedState.mode, "static")
  assert.equal(blockedState.statusPill, STATIC_MODE_PILL)
  assert.equal(blockedState.diagnostic, PNA_FALLBACK_DIAGNOSTIC)
  assert.ok(!blockedState.diagnostic.includes("TypeError"))
  assert.ok(!blockedState.diagnostic.includes("fetch failed"))

  // 2. Timeout abort also falls back to calm PNA diagnostic banner
  const hanging = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")))
    })
  const timedOutState = await probeLocalLoopbackNode({ fetchImpl: hanging, timeoutMs: 20 })
  assert.equal(timedOutState.mode, "static")
  assert.equal(timedOutState.diagnostic, PNA_FALLBACK_DIAGNOSTIC)

  // 3. HTTP 401 prompts for optional bearer pairing token
  const unauthorized = async () => ({ ok: false, status: 401, json: async () => ({}) })
  const authState = await probeLocalLoopbackNode({ fetchImpl: unauthorized })
  assert.equal(authState.mode, "static")
  assert.equal(authState.requiresToken, true)
  assert.equal(authState.diagnostic, AUTH_401_DIAGNOSTIC)

  // 4. 200 OK on /healthz + /v1/manifest switches to LIVE mode with CORS + credentials:'omit'
  const calls = []
  const liveFetch = async (url, init) => {
    calls.push({ url: String(url), init })
    assert.equal(init.mode, "cors")
    assert.equal(init.credentials, "omit")
    assert.equal(init.headers?.Authorization, "Bearer secret-pair-123")
    if (String(url).endsWith("/healthz")) {
      return { ok: true, status: 200, json: async () => ({ ok: true }) }
    }
    if (String(url).endsWith("/v1/manifest")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          schema: "osiris.architecture_manifest.v1",
          service: "osiris-workbench",
          version: "6.3.0",
          canonical_repositories: 11,
          dnalang_version: "0.4.0",
          qpu_shots: 2525184,
          node_beta_status: "Healthy · CUDA 13.5 active",
        }),
      }
    }
    throw new Error(`unexpected URL ${url}`)
  }

  const liveState = await probeLocalLoopbackNode({ fetchImpl: liveFetch, token: " secret-pair-123 " })
  assert.equal(calls.length, 2)
  assert.equal(calls[0].url, "http://127.0.0.1:8788/healthz")
  assert.equal(calls[1].url, "http://127.0.0.1:8788/v1/manifest")
  assert.equal(liveState.mode, "live")
  assert.equal(liveState.statusPill, LIVE_MODE_PILL)
  assert.equal(liveState.diagnostic, null)
  assert.ok(!JSON.stringify(liveState).includes("secret-pair-123"))

  const liveCards = buildMissionTelemetryCards(liveState)
  assert.ok(liveCards.every((c) => c.sourceBadge === "LIVE"))
  assert.match(liveCards[1].value, /LIVE DAEMON/)

  const hydratedNodes = hydrateSubstrateNodes(liveState.manifest)
  assert.ok(hydratedNodes[0].specs.some((s) => s.value.includes("Healthy · CUDA 13.5 active")))

  // 5. Disconnect cleanly restores Static Evaluator Mode
  const reset = disconnectLoopbackState()
  assert.equal(reset.mode, "static")
  assert.equal(reset.manifest, null)
})

test("Dual-Substrate Engineering Mesh and Local node links honor port :8765 quarantine and hardware privacy", () => {
  assert.equal(ARCHITECTURE_MANIFEST_SCHEMA, "osiris.architecture_manifest.v1")
  assert.match(ARCHITECTURE_SNAPSHOT_LABEL, /Dec 2026/)
  assert.match(ARCHITECTURE_EPISTEMIC_NOTE, /osiris\.architecture_manifest\.v1/)
  assert.match(ARCHITECTURE_EPISTEMIC_NOTE, /127\.0\.0\.1:8788/)

  const beta = substrateNodes.find((n) => n.id === "node-beta")
  const alpha = substrateNodes.find((n) => n.id === "node-alpha")
  assert.ok(beta && alpha)
  assert.match(beta.platform, /Acer Predator .* Windows 11 \(10\.0\.29716\) \+ Ubuntu 26\.04\.1 LTS \(WSL2\)/)
  assert.ok(beta.specs.some((s) => s.value.includes("Intel Core Ultra 9 290HX Plus")))
  assert.ok(beta.specs.some((s) => s.value.includes("RTX 5070 Ti Laptop GPU")))
  assert.ok(beta.specs.some((s) => s.value.includes("16.0 GB RAM (15.4 GiB usable)")))
  assert.ok(beta.specs.some((s) => s.value.includes("127.0.0.1:8788") && s.value.includes("127.0.0.1:8790")))

  assert.match(alpha.platform, /Samsung Galaxy Z Fold 8 \(SM-F971U1 \/ SM8850\) · 12 GB RAM · Android 17 \(SDK 37\)/)
  assert.ok(alpha.specs.some((s) => s.value.includes("CLM-010 honest tiering") && s.value.includes("On-device IME 127.0.0.1:8765")))

  for (const group of linkGroups) {
    for (const link of group.links) {
      assert.ok(!link.href.includes(":8765"), `desktop link must not target :8765 (${link.href})`)
      assert.ok(!link.href.includes(["www", "quantumagentlab", "com"].join(".")), `link must use apex domain (${link.href})`)
    }
  }
})

test("buildQuantumAgentLabReplayUrl targets canonical apex and omits undefined/invalid optional params", () => {
  assert.equal(QUANTUM_AGENT_LAB_APEX, "https://quantumagentlab.com/")

  const qec001 = HERON_CAMPAIGNS.find((c) => c.code === "OSIRIS-QEC-001")
  const hp004 = HERON_CAMPAIGNS.find((c) => c.code === "OSIRIS-HP-004 / HP-004B")
  const stag = HERON_CAMPAIGNS.find((c) => c.code === "STAG-XY8-HERON-R2")
  const tmap = HERON_CAMPAIGNS.find((c) => c.code === "TESSERACT-MAP-02")
  const qdecode = FORENSIC_AUDITS.find((a) => a.id === "bitarray-50-payload-audit")

  const urls = [
    buildQuantumAgentLabReplayUrl(qec001.replayTarget),
    buildQuantumAgentLabReplayUrl(hp004.replayTarget),
    buildQuantumAgentLabReplayUrl(stag.replayTarget),
    buildQuantumAgentLabReplayUrl(tmap.replayTarget),
    buildQuantumAgentLabReplayUrl(OSIRIS_V530_DATASET.replayTarget),
    buildQuantumAgentLabReplayUrl(qdecode.replayTarget),
  ]

  for (const raw of urls) {
    const parsed = new URL(raw)
    assert.equal(parsed.origin, "https://quantumagentlab.com")
    assert.equal(parsed.pathname, "/")
    assert.equal(parsed.searchParams.get("source"), "quantumosiris")
    assert.equal(parsed.searchParams.get("mode"), "verify")
    assert.ok(!raw.includes("undefined"))
    assert.ok(!raw.includes(["www", "quantumagentlab", "com"].join(".")))
    assert.ok(!raw.includes(["quantumlabagent", "com"].join(".")))
  }

  // Headline 2: HP-004 / HP-004B uses ibm_fez + 6d7e5a6d...
  const hpUrl = new URL(urls[1])
  assert.equal(hpUrl.searchParams.get("doi"), "10.5281/zenodo.24486953")
  assert.equal(hpUrl.searchParams.get("backend"), "ibm_fez")
  assert.equal(hpUrl.searchParams.get("qpy_sha256"), "6d7e5a6d17a002b5551eba35fb99b29661044477a9f6b91fb9dc51376a3025d9")

  // Headline 3: STAG-XY8 omits qpy_sha256 and pcid cleanly when undefined
  const stagUrl = new URL(urls[2])
  assert.equal(stagUrl.searchParams.get("backend"), "ibm_marrakesh")
  assert.equal(stagUrl.searchParams.has("qpy_sha256"), false)
  assert.equal(stagUrl.searchParams.has("pcid"), false)

  // Headline 6: osiris-qdecode v1.1.0 sets pcid=c32697cc...
  const qdecodeUrl = new URL(urls[5])
  assert.equal(qdecodeUrl.searchParams.get("doi"), "10.5281/zenodo.24486962")
  assert.equal(qdecodeUrl.searchParams.get("pcid"), "c32697cc9b91d909cf4080c622a980aef48cfd6d447f2de9b3aa561b6b1741aa")
  assert.equal(qdecodeUrl.searchParams.has("qpy_sha256"), false)

  // Malformed, "undefined", or float inputs are stripped fail-closed
  const sanitized = buildQuantumAgentLabReplayUrl({
    campaign: "undefined",
    doi: "0.5",
    backend: "ibm_fez",
    qpySha256: "not-a-hex-digest",
    pcid: `sha256:${"A".repeat(64)}`,
  })
  const parsedSanitized = new URL(sanitized)
  assert.equal(parsedSanitized.searchParams.has("campaign"), false)
  assert.equal(parsedSanitized.searchParams.has("doi"), false)
  assert.equal(parsedSanitized.searchParams.get("backend"), "ibm_fez")
  assert.equal(parsedSanitized.searchParams.has("qpy_sha256"), false)
  assert.equal(parsedSanitized.searchParams.get("pcid"), "a".repeat(64))

  // Zenodo rows with replayTarget produce valid apex verification URLs
  const replayableDeposits = ZENODO_DEPOSITS.filter((d) => d.replayTarget)
  assert.ok(replayableDeposits.length >= 11)
  for (const dep of replayableDeposits) {
    const depUrl = new URL(buildQuantumAgentLabReplayUrl(dep.replayTarget))
    assert.equal(depUrl.origin, "https://quantumagentlab.com")
    assert.equal(depUrl.searchParams.get("doi"), dep.doi)
  }
})

test("verifyRfc8785PayloadForReplay enables dynamic PCID replay on valid JCS JSON and disables on floats, bidi controls, or parse errors", async () => {
  const validJson = JSON.stringify({
    schema: "osiris.dnalang.pcid.v1",
    campaign: "OSIRIS-QEC-001",
    backend: "ibm_fez",
    shots: 393216,
    qpy_sha256: "357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056",
    zenodo_doi: "10.5281/zenodo.24293756",
  })

  const verified = await verifyRfc8785PayloadForReplay(validJson)
  assert.equal(verified.ok, true)
  assert.match(verified.sha256, /^sha256:[0-9a-f]{64}$/)
  assert.equal(verified.pcid, verified.sha256.slice("sha256:".length))

  const replay = new URL(verified.replayUrl)
  assert.equal(replay.origin, "https://quantumagentlab.com")
  assert.equal(replay.pathname, "/")
  assert.equal(replay.searchParams.get("source"), "quantumosiris")
  assert.equal(replay.searchParams.get("mode"), "verify")
  assert.equal(replay.searchParams.get("campaign"), "OSIRIS-QEC-001")
  assert.equal(replay.searchParams.get("doi"), "10.5281/zenodo.24293756")
  assert.equal(replay.searchParams.get("backend"), "ibm_fez")
  assert.equal(replay.searchParams.get("qpy_sha256"), "357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056")
  assert.equal(replay.searchParams.get("pcid"), verified.pcid)

  // Also supports `doi` key directly when `zenodo_doi` is absent
  const withDoiField = await verifyRfc8785PayloadForReplay(
    JSON.stringify({ campaign: "TESSERACT-MAP-02", doi: "10.5281/zenodo.24406426", shots: 184320 }),
  )
  assert.equal(withDoiField.ok, true)
  assert.equal(new URL(withDoiField.replayUrl).searchParams.get("doi"), "10.5281/zenodo.24406426")

  // Fail-closed cases: replayUrl must be null
  const invalidPayloads = [
    '{"campaign":"X","fidelity":0.5}', // fractional float
    '{"campaign":"X","shots":1.0}', // lexical float token
    '{"campaign":"X","shots":1e3}', // scientific notation token
    '{"campaign":"X\u202eY","shots":1}', // raw bidi control
    '{"campaign":"X\\u202eY","shots":1}', // JSON-escaped bidi control
    '{"café":1}', // non-ASCII key
    '{"unterminated":', // parse error
    "", // empty input
  ]
  for (const bad of invalidPayloads) {
    const res = await verifyRfc8785PayloadForReplay(bad)
    assert.equal(res.ok, false, `expected rejection for ${bad}`)
    assert.equal(res.replayUrl, null, `replayUrl must be disabled for ${bad}`)
  }
})
