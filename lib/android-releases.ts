export interface ResolvedApk {
  assetName: string
  status: 'published' | 'not-published' | 'unavailable'
  tag: string | null
  downloadUrl: string | null
  sha256: string | null
  sizeBytes: number | null
}

interface GithubAsset {
  name?: unknown
  browser_download_url?: unknown
  digest?: unknown
  size?: unknown
}

const SHA256_DIGEST = /^sha256:([0-9a-f]{64})$/i
const RELEASE_HOST = 'https://github.com/'

export function parseLatestRelease(assetName: string, release: unknown): ResolvedApk {
  const empty: ResolvedApk = {
    assetName,
    status: 'not-published',
    tag: null,
    downloadUrl: null,
    sha256: null,
    sizeBytes: null,
  }
  if (!release || typeof release !== 'object') return empty

  const { tag_name, assets } = release as { tag_name?: unknown; assets?: unknown }
  const tag = typeof tag_name === 'string' ? tag_name : null
  const asset = Array.isArray(assets)
    ? (assets as GithubAsset[]).find((a) => a && a.name === assetName)
    : undefined
  if (!asset) return { ...empty, tag }

  const url = typeof asset.browser_download_url === 'string' ? asset.browser_download_url : null
  const digestMatch = typeof asset.digest === 'string' ? SHA256_DIGEST.exec(asset.digest) : null

  return {
    assetName,
    status: url?.startsWith(RELEASE_HOST) ? 'published' : 'not-published',
    tag,
    downloadUrl: url?.startsWith(RELEASE_HOST) ? url : null,
    sha256: digestMatch ? digestMatch[1].toLowerCase() : null,
    sizeBytes: typeof asset.size === 'number' ? asset.size : null,
  }
}
