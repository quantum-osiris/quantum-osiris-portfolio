'use client'

import { useEffect, useState } from 'react'

function greetingFor(hour: number) {
  if (hour < 5) return 'Working late'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function Clock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const time = now
    ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    : '--:--'
  const seconds = now ? String(now.getSeconds()).padStart(2, '0') : '--'
  const date = now
    ? now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    : '\u00a0'

  return (
    <div className="flex flex-col gap-1">
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        {now ? greetingFor(now.getHours()) : '\u00a0'}, Devin
      </p>
      <p className="font-mono text-5xl font-medium tabular-nums tracking-tight text-foreground md:text-6xl">
        <time dateTime={now?.toISOString()} suppressHydrationWarning>
          {time}
        </time>
        <span className="ml-2 text-xl text-muted-foreground md:text-2xl">{seconds}</span>
      </p>
      <p className="text-sm text-muted-foreground">{date}</p>
    </div>
  )
}
