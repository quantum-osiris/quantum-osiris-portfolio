import type { LockRunner, Repository } from './repository.ts'
import { createRepository, serialLock, StoreError } from './repository.ts'

const LOCK_NAME = 'osiris.mission'

let repository: Repository | null = null

/** One change at a time across every tab of this browser, where the browser supports it. */
function browserLock(): LockRunner {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  if (!locks) return serialLock()
  return (work) => locks.request(LOCK_NAME, () => work()) as ReturnType<typeof work>
}

function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function getRepository(): Repository {
  if (repository) return repository
  if (typeof window === 'undefined') {
    throw new StoreError('NO_BROWSER', 'Mission records are kept in the browser and cannot be read on the server.')
  }

  let storage: Storage
  try {
    storage = window.localStorage
    storage.getItem(LOCK_NAME)
  } catch {
    throw new StoreError(
      'STORAGE_BLOCKED',
      'This browser is blocking storage for this page, so records cannot be kept here. Open the page in its own tab.',
    )
  }

  repository = createRepository({ storage, lock: browserLock(), newId })
  return repository
}
