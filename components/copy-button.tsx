'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2500)
  }

  return (
    <span className="flex items-center gap-3">
      <span role="status" className="text-base text-muted-foreground">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy. Select the text instead.' : ''}
      </span>
      <Button type="button" variant="outline" onClick={copy}>
        Copy <span className="sr-only">{label}</span>
      </Button>
    </span>
  )
}
