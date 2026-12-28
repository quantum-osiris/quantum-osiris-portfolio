'use client'

import { useState } from 'react'

import { PERSONAS, type PersonaId } from '@/lib/oss/catalog'
import type { RepoView } from '@/lib/oss/view-model'
import { cn } from '@/lib/utils'

import { RepoCard } from './repo-card'

type Filter = 'all' | PersonaId

export function RepoHubBrowser({ repos }: { repos: RepoView[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const visible = filter === 'all' ? repos : repos.filter((repo) => repo.persona === filter)
  const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'All' }, ...PERSONAS]

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Filter repositories" className="-mx-2.5 flex flex-wrap gap-y-1">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn('rounded-md px-2.5 py-1.5', filter === id ? 'bg-secondary font-bold' : 'hover:bg-secondary/60')}
          >
            {label}{' '}
            <span className="font-normal text-muted-foreground tabular-nums">
              {id === 'all' ? repos.length : repos.filter((repo) => repo.persona === id).length}
            </span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {visible.length} repositories shown
      </p>
      <div className="grid gap-x-16 md:grid-cols-2">
        {visible.map((repo) => (
          <RepoCard key={repo.key} repo={repo} />
        ))}
      </div>
    </div>
  )
}
