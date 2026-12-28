'use client'

import Link from 'next/link'
import { useState } from 'react'

import { formatDate, VERDICTS } from '@/lib/results'
import type { Result, Verdict } from '@/lib/results'
import { cn } from '@/lib/utils'
import { VerdictLabel } from './verdict'

type Row = Pick<Result, 'slug' | 'title' | 'verdict' | 'finding' | 'date' | 'machine' | 'topic'>
type Filter = Verdict | 'all'

export function ResultsLedger({ results }: { results: readonly Row[] }) {
  const [verdict, setVerdict] = useState<Filter>('all')
  const [topic, setTopic] = useState('all')
  const topics = [...new Set(results.map((result) => result.topic))].sort()
  const inTopic = results.filter((result) => topic === 'all' || result.topic === topic)
  const visible = inTopic.filter((result) => verdict === 'all' || result.verdict === verdict)
  const filters: Filter[] = ['all', ...(Object.keys(VERDICTS) as Verdict[])]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div role="group" aria-label="Filter by verdict" className="-mx-2.5 flex flex-wrap gap-y-1">
          {filters.map((option) => {
            const count = inTopic.filter((result) => option === 'all' || result.verdict === option).length
            return (
              <button
                key={option}
                type="button"
                aria-pressed={option === verdict}
                onClick={() => setVerdict(option)}
                className={cn(
                  'flex items-center gap-2 rounded-md px-2.5 py-1.5',
                  option === verdict ? 'bg-secondary' : 'hover:bg-secondary/60',
                )}
              >
                {option === 'all' ? <span className="font-bold">All results</span> : <VerdictLabel verdict={option} />}
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </button>
            )
          })}
        </div>
        <label className="flex items-center gap-2.5">
          Topic
          <select
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="rounded-md border border-input bg-card px-2.5 py-1.5"
          >
            <option value="all">All topics</option>
            {topics.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>

      <p role="status" className="sr-only">
        {visible.length} results shown
      </p>
      {visible.length === 0 ? (
        <p>
          No {topic === 'all' ? '' : `${topic.toLowerCase()} `}results have this verdict.{' '}
          <button
            type="button"
            className="link"
            onClick={() => {
              setVerdict('all')
              setTopic('all')
            }}
          >
            Show all results
          </button>
        </p>
      ) : (
        <ol className="border-t border-border">
          {visible.map((result) => (
            <li
              key={result.slug}
              className="grid gap-x-10 gap-y-2 border-b border-border py-6 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <div className="flex flex-row-reverse items-baseline justify-end gap-x-4 md:flex-col md:justify-start md:gap-1">
                <time dateTime={result.date} className="text-base text-muted-foreground">
                  {formatDate(result.date)}
                </time>
                <VerdictLabel verdict={result.verdict} className="md:-order-1" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xl leading-snug font-bold">
                  <Link href={`/results/${result.slug}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">
                    {result.title}
                  </Link>
                </h3>
                <p className="measure">{result.finding}</p>
                <p className="text-base text-muted-foreground">
                  {result.topic}, {result.machine}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
