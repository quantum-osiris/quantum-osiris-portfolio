'use client'

import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { EXAMPLES } from '@/lib/dnalang/examples'
import { MAX_SEED, MAX_SHOTS, PROTOCOL } from '@/lib/dnalang/run'
import type { RunReply, RunRequest, RunResult } from '@/lib/dnalang/run'
import { RunOutput } from './run-output'

const TIME_LIMIT_MS = 20_000
const FIELD = 'w-full rounded-md border border-input bg-card px-3 py-2'

export function Playground({ initial }: { initial: RunResult }) {
  const [source, setSource] = useState(initial.request.source)
  const [shots, setShots] = useState(String(initial.request.shots))
  const [seed, setSeed] = useState(String(initial.request.seed))
  const [example, setExample] = useState(EXAMPLES[0].id)
  const [result, setResult] = useState<RunResult | null>(initial)
  const [failure, setFailure] = useState<{ title: string; message: string } | null>(null)
  const [running, setRunning] = useState(false)
  const worker = useRef<Worker | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const runId = useRef(0)

  const release = () => {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }
  useEffect(() => release, [])

  function stop(reason: { title: string; message: string }) {
    release()
    runId.current += 1
    setRunning(false)
    setResult(null)
    setFailure(reason)
  }

  function run(request: RunRequest) {
    clearTimeout(timer.current)
    const id = (runId.current += 1)
    const active = (worker.current ??= new Worker(new URL('./playground.worker.ts', import.meta.url), { type: 'module' }))
    active.onmessage = ({ data }: MessageEvent<RunReply>) => {
      if (data.v !== PROTOCOL || data.id !== id || id !== runId.current) return
      clearTimeout(timer.current)
      setRunning(false)
      setFailure(data.ok ? null : { title: data.title, message: data.message })
      setResult(data.ok ? data.result : null)
    }
    active.onerror = () =>
      stop({ title: 'The simulator did not start', message: 'Reload the page and run the program again.' })
    timer.current = setTimeout(
      () =>
        stop({
          title: 'The run took too long',
          message: `It was stopped after ${TIME_LIMIT_MS / 1000} seconds. Use fewer qubits or fewer mid-circuit measurements.`,
        }),
      TIME_LIMIT_MS,
    )
    setRunning(true)
    active.postMessage({ v: PROTOCOL, id, request })
  }

  const request = { source, shots: Number(shots), seed: seed.trim() === '' ? NaN : Number(seed) }
  const stale =
    result !== null &&
    (result.request.source !== request.source ||
      result.request.shots !== request.shots ||
      result.request.seed !== request.seed)
  const chosen = EXAMPLES.find((entry) => entry.id === example)

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
      <form
        className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:self-start"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          run(request)
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="dna-example" className="font-bold">
            Example
          </label>
          <select
            id="dna-example"
            className={FIELD}
            value={example}
            onChange={(event) => {
              const next = EXAMPLES.find((entry) => entry.id === event.target.value) ?? EXAMPLES[0]
              setExample(next.id)
              setSource(next.source)
              run({ ...request, source: next.source })
            }}
          >
            {EXAMPLES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
          {chosen ? <p className="text-base text-muted-foreground">{chosen.about}</p> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="dna-source" className="font-bold">
            Program
          </label>
          <textarea
            id="dna-source"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault()
                run(request)
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            wrap="off"
            rows={19}
            className={`${FIELD} resize-y font-mono text-[0.9375rem] leading-relaxed`}
          />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex w-32 flex-col gap-1.5">
            <label htmlFor="dna-shots" className="font-bold">
              Shots
            </label>
            <input
              id="dna-shots"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_SHOTS}
              value={shots}
              onChange={(event) => setShots(event.target.value)}
              className={FIELD}
            />
          </div>
          <div className="flex w-36 flex-col gap-1.5">
            <label htmlFor="dna-seed" className="font-bold">
              Seed
            </label>
            <input
              id="dna-seed"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_SEED}
              value={seed}
              onChange={(event) => setSeed(event.target.value)}
              className={FIELD}
            />
          </div>
          {running ? (
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => stop({ title: 'Stopped', message: 'You stopped this run before it finished.' })}
            >
              Stop
            </Button>
          ) : (
            <Button type="submit" size="lg">
              Run program
            </Button>
          )}
        </div>
      </form>

      <div className="flex min-w-0 flex-col gap-6">
        <p role="status" className={running || stale ? 'text-muted-foreground' : 'sr-only'}>
          {running
            ? 'Running.'
            : stale
              ? 'You have made changes since this run. Run the program to update it.'
              : result
                ? `Finished ${result.organism}.`
                : ''}
        </p>
        {failure ? (
          <div role="alert" className="border-l-4 border-refuted pl-4">
            <h3 className="text-xl font-bold">{failure.title}</h3>
            <p className="break-words">{failure.message}</p>
          </div>
        ) : null}
        {result ? <RunOutput result={result} /> : null}
      </div>
    </div>
  )
}
