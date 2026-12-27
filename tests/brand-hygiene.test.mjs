import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SCRIPT = path.join(ROOT, "scripts/check_brand_hygiene.sh")

test("check_brand_hygiene.sh passes on portfolio repo (preserving C-000124 and Zenodo 22870279/23213023 errata)", () => {
  const out = execFileSync("bash", [SCRIPT], { cwd: ROOT, encoding: "utf8" })
  assert.match(out, /\[OK\] Brand & SYS-024 hygiene check passed/)
})

test("check_brand_hygiene.sh allows forensic/ERRATA files and blocks .sh1ft, mock DOIs, and retracted SYS-024 claims", () => {
  const sandbox = mkdtempSync(path.join(tmpdir(), "portfolio-hygiene-"))
  try {
    mkdirSync(path.join(sandbox, "lib"), { recursive: true })
    mkdirSync(path.join(sandbox, "app"), { recursive: true })

    writeFileSync(
      path.join(sandbox, "lib/forensics-audit.ts"),
      "export const ERRATA = 'phi_estimation = 0.782, theta_lock, 136-bit negentropy (10.5281/zenodo.22870279, 10.5281/zenodo.23213023)';\n",
    )
    execFileSync("bash", [SCRIPT, sandbox], { cwd: ROOT, stdio: "pipe" })

    for (const bad of [
      "brand: .sh1ft",
      "doi: 10.1234/unverified",
      "id: mock-zenodo-100",
      "phi_estimation = 0.782",
      "theta_lock: 51.843",
      "136-bit negentropy claim",
    ]) {
      writeFileSync(path.join(sandbox, "app/page.tsx"), `${bad}\n`)
      assert.throws(() => execFileSync("bash", [SCRIPT, sandbox], { cwd: ROOT, stdio: "pipe" }), bad)
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})
