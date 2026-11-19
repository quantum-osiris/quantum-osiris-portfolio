'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { searchEngines } from '@/lib/start-data'
import { cn } from '@/lib/utils'

function looksLikeUrl(value: string) {
  return /^(https?:\/\/|localhost(:\d+)?)/i.test(value) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value)
}

function navigate(url: string) {
  if (window.self !== window.top) {
    window.open(url, '_blank', 'noopener,noreferrer')
  } else {
    window.location.href = url
  }
}

export function SearchBar() {
  const [engineId, setEngineId] = useState(searchEngines[0].id)
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'
      if (e.key === '/' && !typing) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    if (looksLikeUrl(q)) {
      navigate(/^https?:\/\//i.test(q) ? q : `http://${q}`)
      return
    }
    const engine = searchEngines.find((s) => s.id === engineId) ?? searchEngines[0]
    navigate(engine.url + encodeURIComponent(q))
  }

  return (
    <form onSubmit={onSubmit} role="search" className="flex w-full flex-col gap-3">
      <label htmlFor="start-search" className="sr-only">
        Search the web or enter an address
      </label>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors focus-within:border-primary">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          id="start-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search, or type a URL"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden rounded border border-border px-1.5 py-0.5 font-mono text-xs text-muted-foreground sm:inline">
          /
        </kbd>
      </div>
      <div role="radiogroup" aria-label="Search engine" className="flex flex-wrap gap-2">
        {searchEngines.map((engine) => {
          const active = engine.id === engineId
          return (
            <button
              key={engine.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setEngineId(engine.id)
                inputRef.current?.focus()
              }}
              className={cn(
                'rounded-md border px-3 py-1 font-mono text-xs transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
              )}
            >
              {engine.label}
            </button>
          )
        })}
      </div>
    </form>
  )
}
