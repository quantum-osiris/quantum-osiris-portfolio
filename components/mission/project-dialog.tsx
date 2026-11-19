'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'

import type { Project } from '@/lib/mission/types'
import { useCommand } from '@/hooks/use-mission'
import { ErrorNote, Field, FormActions, inputClass, Modal, useCloseModal } from './ui'

export function ProjectDialog({ project, onClose }: { project?: Project; onClose: () => void }) {
  return (
    <Modal title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <ProjectForm project={project} />
    </Modal>
  )
}

function ProjectForm({ project }: { project?: Project }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [name, setName] = useState(project?.name ?? '')
  const [summary, setSummary] = useState(project?.summary ?? '')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const saved = await run(
      project
        ? { type: 'project.update', id: project.id, name, summary }
        : { type: 'project.create', name, summary },
    )
    if (saved) close()
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Name">
        <input
          data-autofocus
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={200}
          required
        />
      </Field>
      <Field label="Summary" hint="What the project is for, in a sentence or two.">
        <textarea
          className={inputClass}
          rows={3}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          maxLength={4000}
        />
      </Field>
      <ErrorNote message={error} />
      <FormActions submitLabel={project ? 'Save changes' : 'Create project'} pending={pending} />
    </form>
  )
}
