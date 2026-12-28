import { parseLatestRelease } from './android-releases.ts'

export const HORUS_REPO = 'quantum-osiris/horus'
export const HORUS_APK = 'HORUS.apk'
/** Always the newest release, whatever this site last read. */
export const HORUS_APK_URL = `https://github.com/${HORUS_REPO}/releases/latest/download/${HORUS_APK}`

export interface AndroidRelease {
  version: string
  /** Full commit the APK was built from. */
  commit: string
  publishedAt: string
  sizeBytes: number
  sha256: string
  downloadUrl: string
}

/** Read from the GitHub release on 2026-12-28. Used when GitHub cannot be reached. */
export const RELEASE_SNAPSHOT: AndroidRelease = {
  version: '0.3.282',
  commit: '204209719b5ecc5dbeb84159c98b2eddd7fd2bea',
  publishedAt: '2026-12-27T02:54:33Z',
  sizeBytes: 107_853_904,
  sha256: '0ffd2f23d82cf0c9374b7e334a6161c9974cbe2a957a5f5f243d5fc06ec8fdb0',
  downloadUrl:
    'https://github.com/quantum-osiris/horus/releases/download/android-204209719b5ecc5dbeb84159c98b2eddd7fd2bea/HORUS.apk',
}

/** Returns null unless every fact the page shows is present, so nothing is filled in by guesswork. */
export function parseHorusRelease(release: unknown): AndroidRelease | null {
  const apk = parseLatestRelease(HORUS_APK, release)
  const { name, published_at: publishedAt } = (release ?? {}) as { name?: unknown; published_at?: unknown }
  const version = typeof name === 'string' ? /^HORUS Android (\d+(?:\.\d+)+)$/.exec(name)?.[1] : undefined
  const commit = /^android-([0-9a-f]{40})$/.exec(apk.tag ?? '')?.[1]
  if (!version || !commit || !apk.sha256 || !apk.sizeBytes || typeof publishedAt !== 'string') return null
  if (Number.isNaN(Date.parse(publishedAt))) return null
  if (!apk.downloadUrl?.startsWith(`https://github.com/${HORUS_REPO}/releases/download/`)) return null
  return { version, commit, publishedAt, sizeBytes: apk.sizeBytes, sha256: apk.sha256, downloadUrl: apk.downloadUrl }
}

export async function getHorusRelease(): Promise<{ release: AndroidRelease; live: boolean }> {
  try {
    const response = await fetch(`https://api.github.com/repos/${HORUS_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    } as RequestInit)
    const release = response.ok ? parseHorusRelease(await response.json()) : null
    if (release) return { release, live: true }
  } catch {
    // GitHub was unreachable or slow. The snapshot below is still a real release.
  }
  return { release: RELEASE_SNAPSHOT, live: false }
}

/** Every permission in the released manifest, in its order. */
export const PERMISSIONS: readonly { name: string; id: string; use: string }[] = [
  {
    name: 'Internet',
    id: 'android.permission.INTERNET',
    use: 'Update checks on GitHub, the link to your own computer, and cloud text tools if you turn them on.',
  },
  {
    name: 'Local network',
    id: 'android.permission.ACCESS_LOCAL_NETWORK',
    use: 'Finding and reaching your computer after you pair with it.',
  },
  {
    name: 'Run commands in Termux',
    id: 'com.termux.permission.RUN_COMMAND',
    use: 'Installing and starting the HORUS command line on the phone. Optional. It can run any command as your Termux user.',
  },
  { name: 'Microphone', id: 'android.permission.RECORD_AUDIO', use: 'Dictation, only after you start it.' },
  { name: 'Vibration', id: 'android.permission.VIBRATE', use: 'Key press feedback.' },
  {
    name: 'Notifications',
    id: 'android.permission.POST_NOTIFICATIONS',
    use: 'Showing the state of a running session. Optional.',
  },
]
