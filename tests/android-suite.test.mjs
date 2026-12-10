import { test } from 'node:test'
import assert from 'node:assert/strict'

import { parseLatestRelease } from '../lib/android-releases.ts'
import { APK_ARTIFACTS, FIELD_KINDS, SIGNING_CERT, TIER_A_PREFLIGHT, TIER_B_FALLBACK, assessField } from '../lib/android-suite-data.ts'

const NAME = 'osiris-android-release.apk'
const DIGEST = 'a'.repeat(64)

test('missing release yields no URL and no digest', () => {
  const r = parseLatestRelease(NAME, null)
  assert.equal(r.status, 'not-published')
  assert.equal(r.downloadUrl, null)
  assert.equal(r.sha256, null)
})

test('published asset exposes GitHub URL and sha256 digest', () => {
  const r = parseLatestRelease(NAME, {
    tag_name: 'v1.0.0',
    assets: [{ name: NAME, browser_download_url: `https://github.com/x/y/releases/download/v1.0.0/${NAME}`, digest: `sha256:${DIGEST}`, size: 10 }],
  })
  assert.equal(r.status, 'published')
  assert.equal(r.sha256, DIGEST)
  assert.equal(r.tag, 'v1.0.0')
})

test('non-GitHub URLs and malformed digests are rejected', () => {
  const r = parseLatestRelease(NAME, {
    tag_name: 'v1',
    assets: [{ name: NAME, browser_download_url: 'https://evil.example/apk', digest: 'sha256:xyz' }],
  })
  assert.equal(r.downloadUrl, null)
  assert.equal(r.sha256, null)
  assert.equal(r.status, 'not-published')
})

test('no invented certificate digest and artifacts are named', () => {
  assert.equal(SIGNING_CERT.fullSha256, null)
  assert.equal(SIGNING_CERT.knownPrefix, '94b33f7c')
  assert.deepEqual(APK_ARTIFACTS.map((a) => a.assetName), ['osiris-android-release.apk', 'osiris-edge-bridge-release.apk'])
})

test('sensitive fields block capture and intent conversion', () => {
  for (const kind of FIELD_KINDS) {
    const a = assessField(kind)
    assert.equal(a.osirisIntentConversionAllowed, !kind.sensitive)
    assert.equal(a.telemetryLoggingEnabled, false)
  }
})

test('provisioning commands never uninstall', () => {
  for (const cmd of [TIER_A_PREFLIGHT, TIER_B_FALLBACK]) {
    assert.doesNotMatch(cmd, /adb\s+(uninstall|shell\s+pm\s+(uninstall|clear))/)
  }
  assert.match(TIER_A_PREFLIGHT, /memory=8GB/)
  assert.match(TIER_A_PREFLIGHT, /networkingMode=mirrored/)
  assert.match(TIER_B_FALLBACK, /install -r/)
})
