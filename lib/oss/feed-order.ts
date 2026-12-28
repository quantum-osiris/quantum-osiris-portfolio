import type { RepoFeed } from './view-model.ts'

interface FeedReaders {
  token: string | undefined
  withToken: (token: string) => Promise<RepoFeed>
  withoutToken: () => Promise<RepoFeed>
  onError: (error: unknown) => void
}

/**
 * Reads the feed with the token when there is one, then from GitHub's public API.
 * An expired or rejected token must not hide facts that anyone can read.
 */
export async function readFeed({ token, withToken, withoutToken, onError }: FeedReaders): Promise<RepoFeed> {
  if (token) {
    try {
      return await withToken(token)
    } catch (error) {
      onError(error)
    }
  }
  try {
    return await withoutToken()
  } catch (error) {
    onError(error)
    return {
      source: 'unavailable',
      fetchedAt: new Date().toISOString(),
      reason: 'The GitHub feed could not be reached. Showing the curated catalog only; no live status is implied.',
      ownerPublicCount: null,
      detailed: false,
      repos: [],
    }
  }
}
