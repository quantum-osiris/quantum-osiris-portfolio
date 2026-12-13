'use client'

import { useMemo, useState } from 'react'

import { PERSONAS, type PersonaId } from '@/lib/oss/catalog'
import type { RepoView } from '@/lib/oss/view-model'
import { cn } from '@/lib/utils'

import { RepoCard } from './repo-card'

type Filter = 'all' | PersonaId

export function RepoHubBrowser({ repos }: { repos: RepoView[] }) {
  const [filter, setFilter] = useState<Filter>('all')

  const filters = useMemo(() => {
    const count = (id: PersonaId) => repos.filter((repo) => repo.persona === id).length
    const list: { id: Filter; label: string; hint?: string; count: number }[] = [
      { id: 'all', label: 'All', count: repos.length },
      ...PERSONAS.map((persona) => ({ id: persona.id, label: persona.label, hint: persona.hint, count: count(persona.id) })),
    ]
    const unclassified = count('unclassified')
    if (unclassified > 0) list.push({ id: 'unclassified', label: 'Not yet mapped', count: unclassified })
    return list
  }, [repos])

  const visible = filter === 'all' ? repos : repos.filter((repo) => repo.persona === filter)
  const failing = visible.filter((repo) => repo.ci === 'fail').length
  const skipped = visible.filter((repo) => repo.ci === 'skipped').length
  const issues = visible.reduce((sum, repo) => sum + (repo.goodFirstIssues ?? 0), 0)
  const issuesKnown = visible.some((repo) => repo.goodFirstIssues !== null)

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Filter repositories by contributor role" className="flex flex-wrap gap-2">
        {filters.map((option) => {
          const active = filter === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              title={option.hint}
              onClick={() => setFilter(option.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-secondary/50 text-muted-foreground hover:border-primary/50 hover:text-foreground',
              )}
            >
              {option.label}
              <span className={cn('font-mono text-xs', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                {option.count}
              </span>
            </button>
          )
        })}
      </div>

      <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'repository' : 'repositories'}
        {failing > 0 && <span className="text-destructive">{` · ${failing} failing CI`}</span>}
        {skipped > 0 && <span className="text-primary">{` · ${skipped} skipped CI`}</span>}
        {issuesKnown && ` · ${issues} good first ${issues === 1 ? 'issue' : 'issues'} open`}
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((repo) => (
          <RepoCard key={repo.key} repo={repo} />
        ))}
      </div>
    </div>
  )
}
