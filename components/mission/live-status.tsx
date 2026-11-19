"use client"

import useSWR from "swr"

import type { LiveStatus } from "@/lib/mission/live"

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((r) => r.json())

function Section({
  title,
  available,
  reason,
  children,
}: {
  title: string
  available: boolean
  reason?: string
  children?: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${available ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}
        >
          {available ? "LIVE" : "UNAVAILABLE"}
        </span>
      </div>
      {available ? children : <p className="text-xs text-muted-foreground">{reason ?? "source unavailable"}</p>}
    </section>
  )
}

/** Live, read-only view of the workstation: repos, OSIRIS daemon, dnalang, runs. */
export function LiveStatusPanel() {
  const { data, error } = useSWR<LiveStatus>("/api/live", fetcher, { refreshInterval: 15000 })
  if (error) return <p className="text-xs text-muted-foreground">Live status endpoint unreachable.</p>
  if (!data) return <p className="text-xs text-muted-foreground">Loading live status…</p>
  const { repos, osiris, dnalang, runs } = data
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Section title="Local repositories" available={repos.available} reason={repos.reason}>
        <ul className="space-y-1 font-mono text-[11px]">
          {repos.detail?.map((r) => (
            <li key={r.name} className="flex justify-between gap-2">
              <span className="truncate">{r.name}</span>
              <span className="text-muted-foreground">
                {r.branch ?? "?"}@{r.head ?? "?"}
                {r.dirty > 0 ? ` · ${r.dirty} dirty` : ""}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="OSIRIS daemon (loopback)" available={osiris.available} reason={osiris.reason}>
        {osiris.detail && (
          <div className="space-y-1 font-mono text-[11px]">
            <div>api {osiris.detail.apiVersion ?? "?"} · chain {String(osiris.detail.receipts.chainValid)} · {osiris.detail.receipts.count ?? 0} receipts</div>
            <div className="text-muted-foreground">claims: {osiris.detail.claims ? "loaded" : "n/a"} · agent tasks: {osiris.detail.agentTasks ? "loaded" : "n/a"}</div>
          </div>
        )}
      </Section>
      <Section title="DNA-Lang compiler" available={dnalang.available} reason={dnalang.reason}>
        {dnalang.detail && (
          <div className="font-mono text-[11px]">
            <div>dnalang {dnalang.detail.version ?? "?"} · {dnalang.detail.examples.length} examples ({dnalang.detail.examples.join(", ")})</div>
          </div>
        )}
      </Section>
      <Section title="Recorded runs" available={runs.available} reason={runs.reason}>
        {runs.detail && <div className="font-mono text-[11px]">{runs.detail.count} run directories</div>}
      </Section>
    </div>
  )
}
