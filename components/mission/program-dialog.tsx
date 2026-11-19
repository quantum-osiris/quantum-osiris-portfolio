'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'

import type { MissionDoc, ResearchProgram } from '@/lib/mission/types'
import { useCommand } from '@/hooks/use-mission'
import { ErrorNote, Field, FormActions, inputClass, Modal, useCloseModal } from './ui'

interface ProgramDialogProps {
  doc: MissionDoc
  program?: ResearchProgram
  defaultProjectId?: string
  onClose: () => void
}

export function ProgramDialog({ doc, program, defaultProjectId, onClose }: ProgramDialogProps) {
  return (
    <Modal title={program ? 'Edit research program' : 'New research program'} onClose={onClose}>
      <ProgramForm doc={doc} program={program} defaultProjectId={defaultProjectId} />
    </Modal>
  )
}

function ProgramForm({ doc, program, defaultProjectId }: Omit<ProgramDialogProps, 'onClose'>) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [title, setTitle] = useState(program?.title ?? '')
  const [question, setQuestion] = useState(program?.question ?? '')
  const [projectId, setProjectId] = useState(program?.projectId ?? defaultProjectId ?? '')

  // An archived project stays selectable only for the program that is already tied to it.
  const projects = doc.projects.filter((project) => project.archivedAt === null || project.id === program?.projectId)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const fields = { projectId: projectId || null, title, question }
    const saved = await run(
      program ? { type: 'program.update', id: program.id, ...fields } : { type: 'program.create', ...fields },
    )
    if (saved) close()
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Title">
        <input
          data-autofocus
          className={inputClass}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
        />
      </Field>
      <Field label="Question" hint="What the program is trying to find out.">
        <textarea
          className={inputClass}
          rows={2}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={4000}
        />
      </Field>
      <Field label="Project">
        <select className={inputClass} value={projectId} onChange={(event) => setProjectId(event.target.value)}>
          <option value="">None</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
              {project.archivedAt === null ? '' : ' (archived)'}
            </option>
          ))}
        </select>
      </Field>
      <ErrorNote message={error} />
      <FormActions submitLabel={program ? 'Save changes' : 'Create program'} pending={pending} />
    </form>
  )
}
