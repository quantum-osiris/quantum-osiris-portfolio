import type {
  ActivityEntry,
  Experiment,
  GovernanceState,
  Hypothesis,
  Milestone,
  MissionDoc,
  Project,
  ResearchProgram,
  Task,
} from './types.ts'
import { governanceState } from './governance.ts'

export type GovernanceCounts = Record<GovernanceState, number>

export function countByGovernance(tasks: readonly Task[]): GovernanceCounts {
  const counts: GovernanceCounts = { proposed: 0, approved: 0, unverified: 0, verified: 0 }
  for (const task of tasks) counts[governanceState(task)] += 1
  return counts
}

export function activeProjects(doc: MissionDoc): Project[] {
  return doc.projects.filter((project) => project.archivedAt === null)
}

export function archivedProjects(doc: MissionDoc): Project[] {
  return doc.projects.filter((project) => project.archivedAt !== null)
}

export function projectTasks(doc: MissionDoc, projectId: string): Task[] {
  return doc.tasks.filter((task) => task.projectId === projectId)
}

export function overviewCounts(doc: MissionDoc): GovernanceCounts {
  const active = new Set(activeProjects(doc).map((project) => project.id))
  return countByGovernance(doc.tasks.filter((task) => active.has(task.projectId)))
}

export type MilestoneState = 'empty' | 'open' | 'unverified' | 'verified'

export interface MilestoneProgress {
  total: number
  done: number
  verified: number
  state: MilestoneState
}

/** A milestone is never marked reached by hand: its state follows from its tasks. */
export function milestoneProgress(doc: MissionDoc, milestoneId: string): MilestoneProgress {
  const tasks = doc.tasks.filter((task) => task.milestoneId === milestoneId)
  const counts = countByGovernance(tasks)
  const total = tasks.length
  const done = counts.unverified + counts.verified
  const state: MilestoneState =
    total === 0 ? 'empty' : done < total ? 'open' : counts.verified < total ? 'unverified' : 'verified'
  return { total, done, verified: counts.verified, state }
}

export interface ProjectOverview {
  project: Project
  counts: GovernanceCounts
  total: number
  nextMilestone: Milestone | null
  programs: number
}

export function projectOverview(doc: MissionDoc, project: Project): ProjectOverview {
  const tasks = projectTasks(doc, project.id)
  const open = doc.milestones
    .filter((milestone) => milestone.projectId === project.id)
    .filter((milestone) => milestoneProgress(doc, milestone.id).state !== 'verified')
    .sort((a, b) => (a.dueOn ?? '9999').localeCompare(b.dueOn ?? '9999') || a.createdAt.localeCompare(b.createdAt))
  return {
    project,
    counts: countByGovernance(tasks),
    total: tasks.length,
    nextMilestone: open[0] ?? null,
    programs: doc.programs.filter((program) => program.projectId === project.id && program.archivedAt === null).length,
  }
}

export interface Decision {
  kind: 'approve' | 'verify'
  task: Task
  project: Project
}

/** What is waiting on the operator: proposals to approve, then finished work to verify, oldest first. */
export function decisionQueue(doc: MissionDoc): Decision[] {
  const projects = new Map(activeProjects(doc).map((project) => [project.id, project]))
  const decisions: Decision[] = []
  for (const task of doc.tasks) {
    const project = projects.get(task.projectId)
    if (!project) continue
    const state = governanceState(task)
    if (state === 'proposed') decisions.push({ kind: 'approve', task, project })
    if (state === 'unverified') decisions.push({ kind: 'verify', task, project })
  }
  return decisions.sort(
    (a, b) => a.kind.localeCompare(b.kind) || a.task.updatedAt.localeCompare(b.task.updatedAt),
  )
}

export function recentActivity(doc: MissionDoc, limit: number, projectId?: string): ActivityEntry[] {
  const entries = projectId === undefined ? doc.activity : doc.activity.filter((entry) => entry.project_id === projectId)
  return entries.slice(-limit).reverse()
}

export interface ProgramView {
  program: ResearchProgram
  project: Project | null
  hypotheses: Hypothesis[]
  experiments: Experiment[]
}

export function programView(doc: MissionDoc, program: ResearchProgram): ProgramView {
  return {
    program,
    project: doc.projects.find((project) => project.id === program.projectId) ?? null,
    hypotheses: doc.hypotheses.filter((hypothesis) => hypothesis.programId === program.id),
    experiments: doc.experiments.filter((experiment) => experiment.programId === program.id),
  }
}
