import { NextResponse } from 'next/server'

import { APK_ARTIFACTS, GITHUB_ORG } from '@/lib/android-suite-data'
import { parseLatestRelease, type ResolvedApk } from '@/lib/android-releases'

export const revalidate = 600

async function resolve(repo: string, assetName: string): Promise<ResolvedApk> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_ORG}/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      next: { revalidate: 600 },
    })
    if (res.status === 404) return parseLatestRelease(assetName, null)
    if (!res.ok) throw new Error(`GitHub ${res.status}`)
    return parseLatestRelease(assetName, await res.json())
  } catch {
    return { assetName, status: 'unavailable', tag: null, downloadUrl: null, sha256: null, sizeBytes: null }
  }
}

export async function GET() {
  const artifacts = await Promise.all(APK_ARTIFACTS.map((a) => resolve(a.repo, a.assetName)))
  return NextResponse.json({ artifacts, checkedAt: new Date().toISOString() })
}
