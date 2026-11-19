import assert from 'node:assert/strict'

import { applyCommand } from '../lib/mission/reducer.ts'
import { emptyDoc } from '../lib/mission/validate.ts'

export function deepFreeze(value) {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const member of Object.values(value)) deepFreeze(member)
  }
  return value
}

export function sequence(prefix = 'id') {
  let next = 0
  return () => `${prefix}-${++next}`
}

/** A clock that starts at 12:00 UTC on 15 Nov 2026 and moves one minute each time it is read. */
export function clock() {
  let minute = 0
  const at = (value) => new Date(Date.UTC(2026, 10, 15, 12, value)).toISOString()
  return { read: () => at(minute++), peek: () => at(minute) }
}

/**
 * Applies commands the way the repository does, without the ledger. Every input document is
 * frozen first, so a command that changed its input instead of returning a new document
 * would throw here.
 */
export function session(initial = emptyDoc()) {
  const time = clock()
  const newId = sequence()
  let doc = initial

  const apply = (command) => applyCommand(deepFreeze(doc), command, { now: time.read(), newId })

  return {
    get doc() {
      return doc
    },
    nextTime: () => time.peek(),
    run(command) {
      const result = apply(command)
      doc = result.doc
      return result
    },
    refuses(command, code) {
      assert.throws(
        () => apply(command),
        (error) => {
          assert.equal(error.name, 'CommandError')
          assert.equal(error.code, code, `expected ${code}, got ${error.code}: ${error.message}`)
          return true
        },
      )
    },
    task: (title) => doc.tasks.find((task) => task.title === title),
    project: (name) => doc.projects.find((project) => project.name === name),
  }
}

export function memoryStorage() {
  const items = new Map()
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => {
      items.set(key, String(value))
    },
    removeItem: (key) => {
      items.delete(key)
    },
    keys: () => [...items.keys()],
  }
}
