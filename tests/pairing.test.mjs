import assert from "node:assert/strict"
import test from "node:test"

import {
  cleanText,
  INVENTORY_SCHEMA,
  mintNonce,
  NONCE_HEADER,
  NONCE_TTL_MS,
  pairWithLocalNode,
  PairingError,
  parseInventory,
  verifyHealth,
} from "../lib/pairing/contract.ts"

const NONCE = "a".repeat(32)

function receipt(overrides = {}) {
  return {
    schema: INVENTORY_SCHEMA,
    nonce: NONCE,
    issued_at: "2026-12-10T12:00:00.000Z",
    receipt_sha256: "B".repeat(64),
    node_beta: { label: "Predator", cpu: "Core Ultra 9 290HX Plus", ram_gb: 15.4, wsl_cap_gb: 8, gpu: "RTX 5070 Ti Laptop", vram_gb: 12 },
    node_alpha: {
      device: "Galaxy Z Fold 8",
      model_number: "SM-F971U1",
      android: "Android 17",
      transport: "ADB",
      connected: true,
      battery_pct: 81,
      battery_floor_pct: 20,
      thermal_c: 38.5,
      thermal_limit_c: 45,
      active_model: "qwen3:4b",
    },
    ...overrides,
  }
}

function stubNode({ health, inventory, delayMs = 0, clock } = {}) {
  const calls = []
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init })
    if (clock) clock.t += delayMs
    const u = String(url)
    if (u === "http://127.0.0.1:8765/health") return { ok: true, status: 200, json: async () => health ?? { ok: true, nonce: init.headers?.[NONCE_HEADER], api_version: "1.4.0" } }
    if (u === "http://127.0.0.1:8765/inventory") return { ok: true, status: 200, json: async () => inventory ?? receipt() }
    throw new TypeError("fetch failed")
  }
  return { fetchImpl, calls }
}

test("mintNonce yields 32 lowercase hex characters", () => {
  const n = mintNonce()
  assert.match(n, /^[0-9a-f]{32}$/)
  assert.notEqual(n, mintNonce())
})

test("cleanText drops filesystem paths and oversized values", () => {
  assert.equal(cleanText("/home/osiris/osiris-assessment/work"), null)
  assert.equal(cleanText("C:\\Users\\osiris"), null)
  assert.equal(cleanText("~/secrets"), null)
  assert.equal(cleanText("x".repeat(200)), null)
  assert.equal(cleanText("  RTX 5070 Ti  "), "RTX 5070 Ti")
})

test("verifyHealth requires ok and the echoed nonce", () => {
  assert.throws(() => verifyHealth({ ok: true, nonce: "other" }, NONCE), PairingError)
  assert.throws(() => verifyHealth({ ok: false, nonce: NONCE }, NONCE), PairingError)
  assert.equal(verifyHealth({ ok: true, nonce: NONCE, api_version: "1.4.0" }, NONCE).apiVersion, "1.4.0")
})

test("parseInventory keeps only allowlisted, sanitized fields", () => {
  const inv = parseInventory(receipt({ node_beta: { cpu: "/home/osiris/cpu", ram_gb: -1, gpu: "RTX 5070 Ti Laptop", secret: "x" } }), NONCE)
  assert.equal(inv.beta.cpu, null)
  assert.equal(inv.beta.ramGb, null)
  assert.equal(inv.beta.gpu, "RTX 5070 Ti Laptop")
  assert.ok(!("secret" in inv.beta))
  assert.equal(inv.receiptSha256, "b".repeat(64))
  assert.equal(inv.alpha.batteryPct, 81)
  assert.equal(inv.alpha.activeModel, "qwen3:4b")
})

test("parseInventory rejects unbound, unknown-schema, or beta-less receipts", () => {
  assert.throws(() => parseInventory(receipt({ nonce: "replayed" }), NONCE), /not bound/)
  assert.throws(() => parseInventory(receipt({ schema: "other" }), NONCE), /unknown schema/)
  assert.throws(() => parseInventory(receipt({ node_beta: null }), NONCE), /Node Beta/)
})

test("pairWithLocalNode sends the nonce header and returns a live snapshot", async () => {
  const { fetchImpl, calls } = stubNode()
  const snap = await pairWithLocalNode({ fetchImpl, nonce: NONCE })
  assert.equal(calls[0].init.headers[NONCE_HEADER], NONCE)
  assert.equal(calls[0].init.credentials, "omit")
  assert.equal(snap.nodeApiVersion, "1.4.0")
  assert.equal(snap.inventory.beta.cpu, "Core Ultra 9 290HX Plus")
  const byId = Object.fromEntries(snap.services.map((s) => [s.id, s.state]))
  assert.equal(byId["ide-api"], "open")
  assert.equal(byId["ollama"], "down")
  assert.equal(byId["edge-bridge"], "down")
})

test("pairWithLocalNode fails closed when no node answers", async () => {
  const fetchImpl = async () => {
    throw new TypeError("fetch failed")
  }
  await assert.rejects(pairWithLocalNode({ fetchImpl, nonce: NONCE }), (e) => e instanceof PairingError && e.code === "unreachable" && !/fetch failed/.test(e.message))
})

test("pairWithLocalNode rejects answers that arrive after the nonce TTL", async () => {
  const clock = { t: 0 }
  const { fetchImpl } = stubNode({ delayMs: NONCE_TTL_MS, clock })
  await assert.rejects(pairWithLocalNode({ fetchImpl, nonce: NONCE, now: () => clock.t }), (e) => e.code === "expired")
})
