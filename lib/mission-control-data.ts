/**
 * Repo-committed static state for the /mission-control Agile Project Management
 * & Systems Engineering Program Board (Agile Defense Systems LLC · CSEP / OCCR
 * governance).
 *
 * The board renders deterministically on public deployments ("Public Snapshot
 * Mode"). A live local HORUS daemon overlay on 127.0.0.1 is strictly opt-in and
 * never required for the static ledger to render.
 */

export type KanbanLaneId = 'backlog' | 'active-sprint' | 'gate-verification' | 'shipped'

export const KANBAN_LANES: readonly { id: KanbanLaneId; label: string; hint: string }[] = [
  { id: 'backlog', label: 'Backlog', hint: 'Accepted scope awaiting sprint entry' },
  { id: 'active-sprint', label: 'Active Sprint', hint: 'In delivery on an assigned runner' },
  { id: 'gate-verification', label: 'Gate Verification', hint: 'Blocked on evidence gates' },
  { id: 'shipped', label: 'Shipped (main)', hint: 'Merged direct-to-main with receipts' },
]

export type PriorityId = 'P0' | 'P1' | 'P2'

export const PRIORITY_LEVELS: readonly { id: PriorityId; label: string }[] = [
  { id: 'P0', label: 'P0 · blocker / critical path' },
  { id: 'P1', label: 'P1 · active sprint delivery' },
  { id: 'P2', label: 'P2 · scheduled roadmap' },
]

export interface Epic {
  id: string
  title: string
  summary: string
  repos: readonly string[]
}

export const EPICS: readonly Epic[] = [
  {
    id: 'EPIC-HORUS-S11',
    title: 'HORUS Runtime Consolidation',
    summary: 'Zero-dependency core, Rich/Textual TUI hardening, and cross-window receipt-verified orchestration consolidating osiris-cli.',
    repos: ['quantum-osiris/horus', 'quantum-osiris/osiris-cli'],
  },
  {
    id: 'EPIC-CFG-31',
    title: 'Unified Configuration & Cross-Runner Delegation',
    summary:
      'Work packages #32–#37 spanning Claude Code, Mistral Vibe, Codex, OpenCode, and the local Ollama :8790 worker under one configuration schema.',
    repos: ['quantum-osiris/horus'],
  },
  {
    id: 'EPIC-NEXUS-ANDROID',
    title: 'Fold 8 Workstation & NEXUS-IME-001 Sovereign Split-Keyboard',
    summary: 'org.horus.app foldable workstation and the zero-INTERNET split keyboard, gated by WP-03 / WP-04 and the G2 latency and security gates.',
    repos: ['quantum-osiris/osiris-android', 'quantum-osiris/horus'],
  },
  {
    id: 'EPIC-QAL-IDE',
    title: 'quantumagentlab.com Security & Integrity Hardening',
    summary: 'PRs #72–#79 with 504 passing tests across live QPU pages, the interactive workbench, and hardware experiment routes.',
    repos: ['quantum-osiris/quantum-ide'],
  },
  {
    id: 'EPIC-QEC-2027',
    title: '2027 QEC & Hardware Campaigns',
    summary: 'W8L-1 [[72,12,6]] qLDPC preregistration, BlueQubit Pauli-path scaling, and Quantinuum Nexus QCCD execution.',
    repos: ['quantum-osiris/osiris-qec', 'quantum-osiris/quantinuum-qccd-showcase'],
  },
]

export interface WorkPackage {
  id: string
  epicId: string
  title: string
  lane: KanbanLaneId
  priority: PriorityId
  repo: string
  gate: string
  runner: string
  evidence: string
}

export const WORK_PACKAGES: readonly WorkPackage[] = [
  {
    id: 'WP-HORUS-CORE',
    epicId: 'EPIC-HORUS-S11',
    title: 'Zero-dependency core consolidation & Rich/Textual TUI hardening',
    lane: 'active-sprint',
    priority: 'P0',
    repo: 'quantum-osiris/horus',
    gate: 'L0–L8',
    runner: 'Node Beta · HORUS runtime',
    evidence: 'commit / RFC 8785 receipt',
  },
  {
    id: 'WP-HORUS-THOTH',
    epicId: 'EPIC-HORUS-S11',
    title: 'THOTH evaluation, course & authorship subsystems',
    lane: 'backlog',
    priority: 'P2',
    repo: 'quantum-osiris/horus',
    gate: 'L6–L7',
    runner: 'Node Beta · HORUS runtime',
    evidence: 'commit',
  },
  {
    id: 'WP-CFG-32',
    epicId: 'EPIC-CFG-31',
    title: '#32–#37 unified runner config: Claude Code, Mistral Vibe, Codex, OpenCode, Ollama :8790',
    lane: 'active-sprint',
    priority: 'P1',
    repo: 'quantum-osiris/horus',
    gate: 'SYS-021',
    runner: 'Cross-runner delegation',
    evidence: 'PR / commit',
  },
  {
    id: 'WP-NEXUS-WP03',
    epicId: 'EPIC-NEXUS-ANDROID',
    title: 'WP-03 · org.horus.app foldable workstation HUD orchestration',
    lane: 'active-sprint',
    priority: 'P1',
    repo: 'quantum-osiris/osiris-android',
    gate: 'G2',
    runner: 'Node Alpha · Fold 8',
    evidence: 'commit / device receipt',
  },
  {
    id: 'WP-NEXUS-WP04',
    epicId: 'EPIC-NEXUS-ANDROID',
    title: 'WP-04 · NEXUS-IME-001 split-keyboard latency & security gates',
    lane: 'gate-verification',
    priority: 'P0',
    repo: 'quantum-osiris/osiris-android',
    gate: 'G2 · SYS-021',
    runner: 'Node Alpha · Fold 8',
    evidence: 'G2 latency & security gate evidence',
  },
  {
    id: 'WP-QAL-PRS',
    epicId: 'EPIC-QAL-IDE',
    title: 'PRs #72–#79 · security & integrity hardening (504 passing tests)',
    lane: 'shipped',
    priority: 'P1',
    repo: 'quantum-osiris/quantum-ide',
    gate: 'L6',
    runner: 'Node Beta · CI',
    evidence: 'PRs #72–#79 · 504 tests',
  },
  {
    id: 'WP-QEC-W8L1',
    epicId: 'EPIC-QEC-2027',
    title: 'W8L-1 [[72,12,6]] qLDPC preregistration & pinned decoder hashes',
    lane: 'gate-verification',
    priority: 'P0',
    repo: 'quantum-osiris/quantinuum-qccd-showcase',
    gate: 'G1–G8',
    runner: 'Node Beta · QEC workstream',
    evidence: 'preregistration lock / Zenodo DOI',
  },
  {
    id: 'WP-QEC-BQ-SCALE',
    epicId: 'EPIC-QEC-2027',
    title: 'BlueQubit Pauli-path multi-backend scaling & OTOC error bounding',
    lane: 'backlog',
    priority: 'P2',
    repo: 'quantum-osiris/osiris-cli',
    gate: 'L6',
    runner: 'Node Beta · BlueQubit adapter',
    evidence: 'Zenodo DOI (planned)',
  },
  {
    id: 'WP-QEC-NEXUS',
    epicId: 'EPIC-QEC-2027',
    title: 'Quantinuum Nexus QCCD physical execution (H2-1 / Helios-1)',
    lane: 'backlog',
    priority: 'P1',
    repo: 'quantum-osiris/osiris-qec',
    gate: 'G1–G8 · SYS-021',
    runner: 'Quantinuum Nexus (queued)',
    evidence: 'qnexus job receipt (queued)',
  },
]

export interface DonePipelineStage {
  step: string
  name: string
  detail: string
}

/** Enforceable engineering lifecycle rendered by the gate visualizer. */
export const DEFINITION_OF_DONE: readonly DonePipelineStage[] = [
  {
    step: '01',
    name: 'Write-Ahead Lock',
    detail: 'Requirements, hypotheses, and decoder/circuit SHA-256 hashes are pinned before execution begins.',
  },
  {
    step: '02',
    name: 'Regression Test — Fail Before / Pass After',
    detail: 'The regression test must fail before the fix and pass after (--accept) before any merge is considered.',
  },
  {
    step: '03',
    name: 'Tool-Boundary Capability Check',
    detail: 'Learned procedures cannot expand authority; capability grants are re-checked at the tool boundary.',
  },
  {
    step: '04',
    name: 'SYS-021 Operator Gate',
    detail: 'Explicit operator authorization binds semantic identity (LCID) to physical execution identity (PCID).',
  },
  {
    step: '05',
    name: 'RFC 8785 JCS Receipt — Ed25519 + ML-DSA-65',
    detail: 'Canonical JSON receipt signed with hybrid classical Ed25519 and post-quantum NIST FIPS 204 ML-DSA-65.',
  },
  {
    step: '06',
    name: 'Direct-to-main Verified Merge',
    detail: 'Only receipt-backed work merges directly to main; unverified work stays out of the shipped lane.',
  },
]

export const SNAPSHOT_MODE_NOTICE =
  'Public Snapshot Mode (Static Deterministic Ledger) — Connect local HORUS daemon on 127.0.0.1 for live task dispatch'

export type MissionControlFilters = {
  lane: 'all' | KanbanLaneId
  priority: 'all' | PriorityId
  epic: 'all' | string
}

export const DEFAULT_MISSION_CONTROL_FILTERS: MissionControlFilters = { lane: 'all', priority: 'all', epic: 'all' }

/** Pure filter used by the /mission-control board UI and the node:test suite. */
export function filterWorkPackages(
  packages: readonly WorkPackage[],
  filters: MissionControlFilters,
): WorkPackage[] {
  return packages.filter(
    (wp) =>
      (filters.lane === 'all' || wp.lane === filters.lane) &&
      (filters.priority === 'all' || wp.priority === filters.priority) &&
      (filters.epic === 'all' || wp.epicId === filters.epic),
  )
}

export function workPackagesByLane(packages: readonly WorkPackage[]): Record<KanbanLaneId, WorkPackage[]> {
  return {
    backlog: packages.filter((wp) => wp.lane === 'backlog'),
    'active-sprint': packages.filter((wp) => wp.lane === 'active-sprint'),
    'gate-verification': packages.filter((wp) => wp.lane === 'gate-verification'),
    shipped: packages.filter((wp) => wp.lane === 'shipped'),
  }
}
