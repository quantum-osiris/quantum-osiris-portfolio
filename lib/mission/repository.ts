import type { MissionDoc } from './types.ts'
import type { Command } from './reducer.ts'
import { appendEntries, verifyChain } from './ledger.ts'
import { applyCommand } from './reducer.ts'
import { emptyDoc, validateDoc } from './validate.ts'

export const STORAGE_KEY = 'osiris.mission.v1'

export class StoreError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'StoreError'
    this.code = code
  }
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export type LockRunner = <T>(work: () => Promise<T>) => Promise<T>

export interface RepositoryOptions {
  storage: StorageLike
  lock?: LockRunner
  now?: () => string
  newId?: () => string
}

export interface Repository {
  load(): MissionDoc
  dispatch(command: Command): Promise<MissionDoc>
  exportBackup(): string
  restoreBackup(text: string): Promise<MissionDoc>
  rawSnapshot(): string | null
  setAside(): void
}

/** Runs one piece of work at a time, so two changes started together cannot overwrite each other. */
export function serialLock(): LockRunner {
  let tail: Promise<unknown> = Promise.resolve()
  return (work) => {
    const run = tail.then(work, work)
    tail = run.catch(() => undefined)
    return run
  }
}

export function createRepository(options: RepositoryOptions): Repository {
  const { storage } = options
  const lock = options.lock ?? serialLock()
  const now = options.now ?? (() => new Date().toISOString())
  const newId = options.newId ?? (() => globalThis.crypto.randomUUID())

  function read(): MissionDoc {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) return emptyDoc()
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new StoreError('UNREADABLE', 'The stored records are not readable JSON.')
    }
    return validateDoc(parsed)
  }

  function write(doc: MissionDoc): void {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(doc))
    } catch {
      throw new StoreError(
        'WRITE_FAILED',
        'The change could not be saved. Browser storage may be full or switched off; download a backup from the Activity page.',
      )
    }
  }

  return {
    load: read,

    dispatch(command) {
      return lock(async () => {
        const doc = read()
        const at = now()
        const result = applyCommand(doc, command, { now: at, newId })
        const next = { ...result.doc, activity: await appendEntries(doc.activity, result.events, at) }
        write(next)
        return next
      })
    },

    exportBackup() {
      return JSON.stringify(read(), null, 2)
    },

    restoreBackup(text) {
      return lock(async () => {
        let parsed: unknown
        try {
          parsed = JSON.parse(text)
        } catch {
          throw new StoreError('UNREADABLE', 'That file is not readable JSON.')
        }
        const backup = validateDoc(parsed)
        const report = await verifyChain(backup.activity)
        if (!report.ok) throw new StoreError('CHAIN_BROKEN', `The backup was not restored. ${report.reason}`)

        let replaced = 'records that could not be read'
        try {
          const current = await verifyChain(read().activity)
          replaced = !current.ok
            ? 'a log that failed its check'
            : current.head === null
              ? 'an empty log'
              : `a log of ${current.length} entries, head ${current.head}`
        } catch {
          // The current store is unreadable, which is the usual reason to restore.
        }

        const at = now()
        const activity = await appendEntries(
          backup.activity,
          [
            {
              actor: 'operator',
              action: 'backup.restored',
              subject_type: 'backup',
              subject_id: 'backup',
              subject_title: 'Backup file',
              project_id: null,
              detail: `Replaced ${replaced}.`,
            },
          ],
          at,
        )
        const next = { ...backup, activity }
        write(next)
        return next
      })
    },

    rawSnapshot() {
      return storage.getItem(STORAGE_KEY)
    },

    setAside() {
      const raw = storage.getItem(STORAGE_KEY)
      if (raw === null) return
      storage.setItem(`${STORAGE_KEY}.set-aside.${now()}`, raw)
      storage.removeItem(STORAGE_KEY)
    },
  }
}
