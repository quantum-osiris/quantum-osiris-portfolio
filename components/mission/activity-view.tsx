'use client'

import { useId, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Download, Upload } from 'lucide-react'

import type { MissionDoc } from '@/lib/mission/types'
import { Button, buttonVariants } from '@/components/ui/button'
import { useChainReport, useMission } from '@/hooks/use-mission'
import { getRepository } from '@/lib/mission/browser'
import { actionLabel } from '@/lib/mission/labels'
import { ChainStatus } from './activity-feed'
import { downloadText, formatInstant, plural, shortHash } from './format'
import { StoreProblem } from './store-problem'
import { EmptyNote, ErrorNote, LoadingNote, Modal, PageTitle, SectionHeading, useCloseModal } from './ui'

const PAGE = 100
const MAX_BACKUP_BYTES = 5 * 1024 * 1024

export function ActivityView() {
  const { doc, error } = useMission()
  const report = useChainReport(doc)
  const [shown, setShown] = useState(PAGE)

  if (error) return <StoreProblem error={error} />
  if (!doc) return <LoadingNote />

  const entries = doc.activity.slice(-shown).reverse()
  const head = doc.activity.at(-1)?.chain_hash

  return (
    <div className="flex flex-col gap-10">
      <PageTitle
        title="Activity"
        lead="Every change, in the order it was made. Each entry is hashed together with the entry before it, so an edit, a removal or a reordering shows up when the log is re-hashed."
      />

      <section aria-labelledby="log-check-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
        <SectionHeading id="log-check-heading">Log check</SectionHeading>
        <ChainStatus report={report} />
        {head ? (
          <>
            <p className="break-all font-mono text-xs text-foreground">{head}</p>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              This is the head hash. The check shows the log matches it. It cannot show that entries were not cut off
              the end, so keep a copy of the head hash somewhere else if that matters.
            </p>
          </>
        ) : null}
      </section>

      <BackupPanel doc={doc} />

      <section aria-labelledby="log-heading" className="flex flex-col gap-4">
        <SectionHeading id="log-heading">Log</SectionHeading>
        {entries.length === 0 ? (
          <EmptyNote>Nothing has been recorded yet.</EmptyNote>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead className="border-b border-border font-mono text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-normal">
                    No.
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    When
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Change
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Detail
                  </th>
                  <th scope="col" className="px-4 py-3 font-normal">
                    Hash
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((entry) => (
                  <tr key={entry.seq} className="align-top">
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">{entry.seq}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                      <time dateTime={entry.at}>{formatInstant(entry.at)}</time>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{actionLabel(entry.action)}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{entry.subject_title}</p>
                    </td>
                    <td className="max-w-xs whitespace-pre-line px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                      {entry.detail}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground" title={entry.chain_hash}>
                      {shortHash(entry.chain_hash)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {doc.activity.length > shown ? (
          <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setShown((count) => count + PAGE)}>
            Show {Math.min(PAGE, doc.activity.length - shown)} older
          </Button>
        ) : null}
      </section>
    </div>
  )
}

function BackupPanel({ doc }: { doc: MissionDoc }) {
  const [failure, setFailure] = useState<string | null>(null)
  const [pendingRestore, setPendingRestore] = useState<string | null>(null)
  const inputId = useId()

  function download() {
    try {
      const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
      downloadText(`osiris-mission-backup-${stamp}.json`, getRepository().exportBackup())
      setFailure(null)
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : 'The backup could not be made.')
    }
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > MAX_BACKUP_BYTES) {
      setFailure('That file is larger than 5 MB, which is more than a backup of these records would be.')
      return
    }
    setFailure(null)
    setPendingRestore(await file.text())
  }

  return (
    <section aria-labelledby="backup-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <SectionHeading id="backup-heading">Backup</SectionHeading>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        These records live only in this browser. Clearing site data removes them, and another browser or address
        starts empty. A backup file holds every record and the whole log.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={download}>
          <Download aria-hidden="true" />
          Download backup
        </Button>
        <label htmlFor={inputId} className={buttonVariants({ variant: 'ghost', className: 'cursor-pointer focus-within:ring-3 focus-within:ring-ring/50' })}>
          <Upload aria-hidden="true" />
          Restore from a backup
          <input id={inputId} type="file" accept="application/json,.json" className="sr-only" onChange={choose} />
        </label>
      </div>
      <ErrorNote message={failure} />

      {pendingRestore !== null ? (
        <Modal
          title="Replace the records in this browser?"
          description={`The backup takes the place of the ${plural(doc.projects.length, 'project')}, ${plural(doc.tasks.length, 'task')} and ${plural(doc.activity.length, 'log entry', 'log entries')} here now. The backup is checked first and refused if its log does not match its hashes.`}
          onClose={() => setPendingRestore(null)}
        >
          <RestoreConfirm text={pendingRestore} />
        </Modal>
      ) : null}
    </section>
  )
}

function RestoreConfirm({ text }: { text: string }) {
  const close = useCloseModal()
  const { reload } = useMission()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function restore() {
    setBusy(true)
    try {
      const next = await getRepository().restoreBackup(text)
      await reload(next, { revalidate: false })
      close()
    } catch (cause) {
      setFailure(cause instanceof Error ? cause.message : 'The backup could not be restored.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ErrorNote message={failure} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button type="button" variant="destructive" disabled={busy} onClick={restore}>
          Replace with the backup
        </Button>
      </div>
    </div>
  )
}
