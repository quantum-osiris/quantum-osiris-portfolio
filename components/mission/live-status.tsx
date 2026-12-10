"use client"

import useSWR from "swr"

import type { LiveStatus } from "@/lib/mission/live"

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((r) => r.json())

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      {children}
    </section>
  )
}

/**
 * Server-side workstation facts (repos, daemon, dnalang, runs). These only exist when the
 * portfolio itself runs on the engineering node, so unavailable sources are omitted rather
 * than shown as errors, and the whole panel disappears on the public deployment.
 */
export function LiveStatusPanel() {
  const { data, error } = useSWR<LiveStatus>("/api/live", fetcher, { refreshInterval: 15000 })
  if (error || !data) return null
  const { repos, osiris, dnalang } = data
  const runs = data.runs?.available && (data.runs.detail?.count ?? 0) > 0 ? data.runs : { available: false as const }
  if (!repos?.available && !osiris?.available && !dnalang?.available && !runs.available) return null

  return (
    <section aria-labelledby="host-facts-heading" className="flex flex-col gap-3">
      <h4 id="host-facts-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Served from this node
      </h4>
      <div className="grid gap-4 md:grid-cols-2">
        {repos.available && repos.detail && (
          <Section title="Local repositories">
            <ul className="flex flex-col gap-1 font-mono text-xs">
              {repos.detail.map((r) => (
                <li key={r.name} className="flex justify-between gap-2">
                  <span className="truncate text-foreground">{r.name}</span>
                  <span className="text-muted-foreground">
                    {r.branch ?? "?"}@{r.head ?? "?"}
                    {r.dirty > 0 ? ` · ${r.dirty} dirty` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {osiris.available && osiris.detail && (
          <Section title="OSIRIS daemon">
            <p className="font-mono text-xs text-foreground">
              api {osiris.detail.apiVersion ?? "?"} · chain {String(osiris.detail.receipts.chainValid)} ·{" "}
              {osiris.detail.receipts.count ?? 0} receipts
            </p>
          </Section>
        )}
        {dnalang.available && dnalang.detail && (
          <Section title="DNA-Lang compiler">
            <p className="font-mono text-xs text-foreground">
              dnalang {dnalang.detail.version ?? "?"} · {dnalang.detail.examples.length} examples
            </p>
          </Section>
        )}
        {runs.available && runs.detail && (
          <Section title="Recorded runs">
            <p className="font-mono text-xs text-foreground">{runs.detail.count} run directories</p>
          </Section>
        )}
      </div>
    </section>
  )
}
