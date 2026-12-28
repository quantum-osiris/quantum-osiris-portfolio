import { test } from 'node:test'
import assert from 'node:assert/strict'

import { parseLatestRelease } from '../lib/android-releases.ts'
import { HORUS_APK, PERMISSIONS, RELEASE_SNAPSHOT, parseHorusRelease } from '../lib/android.ts'

const DIGEST = 'a'.repeat(64)

function release(change = {}, assetChange = {}) {
  const { version, commit, publishedAt, sizeBytes, sha256, downloadUrl } = RELEASE_SNAPSHOT
  return {
    tag_name: `android-${commit}`,
    name: `HORUS Android ${version}`,
    published_at: publishedAt,
    assets: [{ name: HORUS_APK, browser_download_url: downloadUrl, digest: `sha256:${sha256}`, size: sizeBytes, ...assetChange }],
    ...change,
  }
}

test('a complete release is read exactly', () => {
  assert.deepEqual(parseHorusRelease(release()), RELEASE_SNAPSHOT)
})

test('a release with anything missing or altered is refused, not filled in', () => {
  const url = RELEASE_SNAPSHOT.downloadUrl
  for (const [reason, value] of Object.entries({
    'no release': null,
    'no APK': release({ assets: [] }),
    'other name': release({ name: 'HORUS Desktop 0.3.282' }),
    'other tag': release({ tag_name: 'v0.3.282' }),
    'no date': release({ published_at: undefined }),
    'bad date': release({ published_at: 'yesterday' }),
    'no digest': release({}, { digest: undefined }),
    'short digest': release({}, { digest: 'sha256:abc' }),
    'no size': release({}, { size: undefined }),
    'other host': release({}, { browser_download_url: url.replace('github.com', 'github.com.example') }),
    'other repository': release({}, { browser_download_url: url.replace('quantum-osiris/horus', 'someone/horus') }),
  })) {
    assert.equal(parseHorusRelease(value), null, reason)
  }
})

test('missing release yields no URL and no digest', () => {
  const parsed = parseLatestRelease(HORUS_APK, null)
  assert.equal(parsed.status, 'not-published')
  assert.equal(parsed.downloadUrl, null)
  assert.equal(parsed.sha256, null)
})

test('published asset exposes GitHub URL and sha256 digest', () => {
  const parsed = parseLatestRelease(HORUS_APK, {
    tag_name: 'v1.0.0',
    assets: [{ name: HORUS_APK, browser_download_url: `https://github.com/x/y/releases/download/v1.0.0/${HORUS_APK}`, digest: `sha256:${DIGEST}`, size: 10 }],
  })
  assert.equal(parsed.status, 'published')
  assert.equal(parsed.sha256, DIGEST)
  assert.equal(parsed.tag, 'v1.0.0')
})

test('non-GitHub URLs and malformed digests are rejected', () => {
  const parsed = parseLatestRelease(HORUS_APK, {
    tag_name: 'v1',
    assets: [{ name: HORUS_APK, browser_download_url: 'https://evil.example/apk', digest: 'sha256:xyz' }],
  })
  assert.equal(parsed.downloadUrl, null)
  assert.equal(parsed.sha256, null)
  assert.equal(parsed.status, 'not-published')
})

test('the permission list admits that the app can use the internet', () => {
  assert.ok(PERMISSIONS.some(({ id }) => id === 'android.permission.INTERNET'))
  assert.equal(new Set(PERMISSIONS.map(({ id }) => id)).size, PERMISSIONS.length)
})
