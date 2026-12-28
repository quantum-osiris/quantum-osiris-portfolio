import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { RESULTS } from '../lib/results.ts'
import { FOOTER_NAV, MAIN_NAV, SITEMAP_PATHS } from '../lib/site.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const files = ['app', 'components', 'lib'].flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name)),
)
const sources = files.map((file) => ({ file: relative(root, file), text: readFileSync(file, 'utf8') }))

const slugs = new Set(RESULTS.map(({ slug }) => slug))

function resolves(path) {
  const clean = path.split(/[?#]/)[0]
  const result = /^\/results\/([^/]+)$/.exec(clean)?.[1]
  if (result) return slugs.has(result)
  return existsSync(join(root, 'app', clean, 'page.tsx'))
}

test('navigation and the sitemap point at pages that exist', () => {
  for (const path of [...MAIN_NAV, ...FOOTER_NAV].map(({ href }) => href).concat(SITEMAP_PATHS)) {
    assert.ok(resolves(path), `${path} has no page`)
  }
})

test('links written in the source point at pages that exist', () => {
  let checked = 0
  for (const { file, text } of sources) {
    for (const [, path] of text.matchAll(/href(?:=|: )["'](\/[^"'/][^"']*)["']/g)) {
      assert.ok(resolves(path), `${file} links to ${path}, which has no page`)
      checked += 1
    }
  }
  assert.ok(checked > 10, `only ${checked} links were found, so the pattern no longer matches`)
})

test('withdrawn claims do not come back', () => {
  for (const { file, text } of sources) {
    assert.doesNotMatch(text, /zero-internet/i, `${file}: the Android app holds the INTERNET permission`)
  }
})

test('nothing takes focus when a page loads', () => {
  for (const { file, text } of sources) assert.doesNotMatch(text, /\bautoFocus\b/, file)
})
