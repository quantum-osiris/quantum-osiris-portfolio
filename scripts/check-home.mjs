// Fails unless `/` returns 200 with its CMS content from the production build in `.next`,
// both as prerendered and after a runtime regeneration. Run it with `pnpm check:home`.
//
// `next start` in the repository cannot catch a file missing from the deployment, because the
// server finds it in the working directory. So this serves the build from a temporary directory
// that holds only the project files traced for `/`, which is what the deployed function gets.
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(repoRoot, '.next')
const traceFile = join(dist, 'server', 'app', 'page.js.nft.json')
const REQUEST_TIMEOUT_MS = 30_000
const START_TIMEOUT_MS = 20_000

function stageDeployment(stage) {
  for (const file of JSON.parse(readFileSync(traceFile, 'utf8')).files) {
    const path = relative(repoRoot, resolve(dirname(traceFile), file))
    if (['node_modules', '.next', '..'].includes(path.split(sep)[0])) continue
    cpSync(join(repoRoot, path), join(stage, path))
  }
  for (const file of ['package.json', 'next.config.mjs']) cpSync(join(repoRoot, file), join(stage, file))
  const skipped = [join(dist, 'cache'), join(dist, 'dev')]
  cpSync(dist, join(stage, '.next'), {
    recursive: true,
    verbatimSymlinks: true,
    filter: (source) => !skipped.includes(source),
  })
  symlinkSync(join(repoRoot, 'node_modules'), join(stage, 'node_modules'), 'dir')
}

function freePort() {
  return new Promise((done, fail) => {
    const probe = createServer()
    probe.once('error', fail)
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address()
      probe.close(() => done(port))
    })
  })
}

async function waitUntilReady(server, output) {
  const deadline = Date.now() + START_TIMEOUT_MS
  while (!output.text.includes('Ready in')) {
    if (server.exitCode !== null) throw new Error(`next start exited with ${server.exitCode}`)
    if (Date.now() > deadline) throw new Error('next start was not ready in time')
    await new Promise((done) => setTimeout(done, 100))
  }
}

async function checkHome(label, url, { headers, expectedCache } = {}) {
  const response = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  const html = await response.text()
  const cache = response.headers.get('x-nextjs-cache')
  const heading = /<h1 id="home-heading"[^>]*>([^<]+)<\/h1>/.exec(html)?.[1]
  // Each CMS note on the page carries this attribute. None means the content was not deployed.
  const notes = html.match(/<li data-note="/g)?.length ?? 0

  const problems = []
  if (response.status !== 200) problems.push(`expected status 200, got ${response.status}`)
  if (!heading) problems.push('the home page heading is missing')
  if (notes === 0) problems.push('the home page has no CMS notes: `.v0-cms` is missing from the deployment')
  if (expectedCache && cache !== expectedCache) {
    problems.push(`expected x-nextjs-cache ${expectedCache}, got ${cache}: the page was not regenerated`)
  }
  console.log(`${problems.length ? 'FAIL' : 'ok  '} / ${label}: ${response.status} "${heading ?? ''}", ${notes} CMS notes`)
  for (const problem of problems) console.log(`     ${problem}`)
  return problems.length === 0
}

if (!existsSync(traceFile)) {
  console.error('check-home: no production build found. Run `pnpm check:home`, which builds first.')
  process.exit(1)
}

const stage = mkdtempSync(join(tmpdir(), 'check-home-'))
const output = { text: '' }
let server
let passed = false
try {
  stageDeployment(stage)
  const port = await freePort()
  const nextBin = join(repoRoot, 'node_modules', 'next', 'dist', 'bin', 'next')
  server = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: stage })
  for (const stream of [server.stdout, server.stderr]) stream.on('data', (chunk) => (output.text += chunk))
  await waitUntilReady(server, output)

  const url = `http://127.0.0.1:${port}/`
  // Next.js regenerates a page on demand for a request that carries the build's own token.
  const { previewModeId } = JSON.parse(readFileSync(join(dist, 'prerender-manifest.json'), 'utf8')).preview
  const results = [
    await checkHome('as prerendered', url),
    await checkHome('regenerated at runtime', url, {
      headers: { 'x-prerender-revalidate': previewModeId },
      expectedCache: 'REVALIDATED',
    }),
    await checkHome('after regeneration', url),
  ]
  passed = results.every(Boolean)
} catch (error) {
  console.error(`check-home: ${error.message}`)
} finally {
  if (server && server.exitCode === null) {
    const exited = new Promise((done) => server.once('exit', done))
    server.kill()
    await exited
  }
  rmSync(stage, { recursive: true, force: true })
}

if (!passed) {
  console.error(`check-home: failed. Server output:\n${output.text}`)
  process.exit(1)
}
