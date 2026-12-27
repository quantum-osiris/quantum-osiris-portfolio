import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  APP_FACTS,
  KEYBOARD_FACTS,
  NODE_ALPHA,
  PAIRING_QUICKSTART,
  RELEASE_CARDS,
  resolveReleaseCard,
  resolveReleaseCards,
} from '../lib/android-hub-data.ts'

const keyboard = RELEASE_CARDS.find((c) => c.id === 'horus-keyboard')
const app = RELEASE_CARDS.find((c) => c.id === 'horus-app')
const qal = RELEASE_CARDS.find((c) => c.id === 'qal-android')

test('three release cards exist with correct statuses', () => {
  assert.equal(RELEASE_CARDS.length, 3)
  assert.equal(keyboard.status, 'download')
  assert.equal(app.status, 'download')
  assert.equal(qal.status, 'coming-soon')
  assert.equal(keyboard.ctaLabel, 'Download HORUS Keyboard APK')
  assert.equal(app.ctaLabel, 'Download HORUS Android APK')
  assert.match(keyboard.versionLabel, /v0\.3\.0-horus-keyboard/)
})

test('without env overrides, cards fall back to releases pages — never guessed asset URLs', () => {
  const resolved = resolveReleaseCards({})
  for (const card of resolved) {
    assert.equal(card.urlSource, 'fallback')
    assert.match(card.downloadUrl, /^https:\/\//)
    assert.ok(!card.downloadUrl.endsWith('.apk'), `${card.id} fallback must not be a guessed .apk asset URL`)
    assert.equal(card.sha256, null, 'checksums are never invented')
  }
  assert.match(keyboard.fallbackUrl, /github\.com\/quantum-osiris\/horus\/releases/)
})

test('https env override wins and is marked as env-sourced', () => {
  const resolved = resolveReleaseCard(keyboard, {
    NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL: 'https://downloads.quantumosiris.com/horus-keyboard.apk',
    NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256: 'A'.repeat(64),
  })
  assert.equal(resolved.downloadUrl, 'https://downloads.quantumosiris.com/horus-keyboard.apk')
  assert.equal(resolved.urlSource, 'env')
  assert.equal(resolved.sha256, 'a'.repeat(64))
})

test('non-https or malformed env URLs and digests are rejected', () => {
  for (const bad of ['http://insecure.example/x.apk', 'javascript:alert(1)', 'not-a-url']) {
    const resolved = resolveReleaseCard(keyboard, { NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL: bad })
    assert.equal(resolved.urlSource, 'fallback', `accepted bad URL ${bad}`)
    assert.equal(resolved.downloadUrl, keyboard.fallbackUrl)
  }
  const badDigest = resolveReleaseCard(keyboard, { NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256: 'xyz123' })
  assert.equal(badDigest.sha256, null)
  const shortDigest = resolveReleaseCard(keyboard, { NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256: 'ab'.repeat(31) })
  assert.equal(shortDigest.sha256, null)
})

test('coming-soon card has no env keys and links to the web workbench', () => {
  assert.equal(qal.envUrlKey, null)
  assert.equal(qal.envSha256Key, null)
  assert.equal(qal.fallbackUrl, 'https://quantumagentlab.com')
  assert.match(qal.ctaLabel, /Open Web Workbench/)
  const resolved = resolveReleaseCard(qal, {
    NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL: 'https://downloads.quantumosiris.com/x.apk',
  })
  assert.equal(resolved.downloadUrl, 'https://quantumagentlab.com')
})

test('Node Alpha architecture and keyboard facts match the engineering record', () => {
  assert.equal(NODE_ALPHA.model, 'SM-F971U1')
  assert.match(NODE_ALPHA.platform, /Android 17/)
  assert.match(NODE_ALPHA.platform, /SDK 37/)
  const keyboardText = KEYBOARD_FACTS.join('\n')
  assert.match(keyboardText, /Zero-INTERNET/)
  assert.match(keyboardText, /0\.37 \/ 0\.26 \/ 0\.37/)
  assert.match(keyboardText, /onEvaluateFullscreenMode\(\) = false/)
  assert.match(keyboardText, /sub-150ms/)
  assert.match(keyboardText, /OpenQASM 3\.0/)
  const appText = APP_FACTS.join('\n')
  assert.match(appText, /ACTION_PROCESS_TEXT/)
  assert.match(appText, /tcpip 5555/)
  assert.match(appText, /ECDSA P-256/)
  assert.match(appText, /ML-DSA|Ed25519/)
})

test('pairing quickstart is TLS-only and never enables cleartext adb', () => {
  assert.match(PAIRING_QUICKSTART, /adb pair/)
  assert.match(PAIRING_QUICKSTART, /tcpip 5555.*blocked/)
  assert.doesNotMatch(PAIRING_QUICKSTART, /adb tcpip 5555\n/)
  assert.match(PAIRING_QUICKSTART, /adb forward tcp:8080 tcp:8080/)
  assert.match(PAIRING_QUICKSTART, /adb forward tcp:8790 tcp:8790/)
})
