import type { MilestoneClaim } from './evidence-gate.ts'

/**
 * Curated persona map and milestone claims for the quantum-osiris footprint.
 * Live facts (CI, license, release, issues, description) are never written here;
 * they come from the GitHub feed so the catalog cannot go stale silently.
 */

export const GITHUB_OWNER = 'quantum-osiris'
export const PLANNED_FOOTPRINT = 20
export const AGENT_LAB_URL = 'https://www.quantumagentlab.com'

export const PERSONAS = [
  { id: 'try-install', label: 'Try & Install', hint: 'CLI / Compiler' },
  { id: 'mobile-edge', label: 'Android & Mobile Edge', hint: 'Kotlin, Termux, loopback bridge' },
  { id: 'hardware-qec', label: 'Quantum Hardware & QEC', hint: 'Codes, decoders, compilers' },
  { id: 'benchmarks-governance', label: 'Benchmarks & Governance', hint: 'Retrieval, workflows, this site' },
] as const

export type PersonaId = (typeof PERSONAS)[number]['id'] | 'unclassified'

export interface CatalogRepo {
  owner: string
  name: string
  persona: Exclude<PersonaId, 'unclassified'>
  milestones: readonly MilestoneClaim[]
}

export const REPO_CATALOG: readonly CatalogRepo[] = [
  {
    owner: GITHUB_OWNER,
    name: 'horus',
    persona: 'try-install',
    milestones: [
      {
        label: 'HORUS unified runtime · zero-dependency core · Rich/Textual TUI · 3-window receipt-verified orchestration (consolidates osiris-cli)',
        declared: 'CLAIMED',
        execution: null,
        anchor: null,
      },
      {
        label: 'THOTH evaluation/course/authorship subsystems · cgroup-hardened sandbox · fail-closed OCCR capability governance',
        declared: 'CLAIMED',
        execution: null,
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-cli',
    persona: 'try-install',
    milestones: [
      {
        label: 'OSIRIS-QEC-001 · 3.75× Z / 8.69× X logical-error suppression on ibm_fez (393,216 shots, PARTIAL verdict)',
        declared: 'VERIFIED',
        execution: 'PHYSICAL_QPU',
        anchor: { kind: 'doi', ref: '10.5281/zenodo.24293756' },
      },
      {
        label: 'osiris-cli governed L0–L8 console release',
        declared: 'VERIFIED',
        execution: null,
        anchor: { kind: 'doi', ref: '10.5281/zenodo.24082031' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'dnalang-core',
    persona: 'try-install',
    milestones: [
      {
        label: 'dna::}{::lang v0.4.0 compiler · OpenQASM 3 / Qiskit lowering',
        declared: 'VERIFIED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: { kind: 'doi', ref: '10.5281/zenodo.23254242' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'quantum-ide',
    persona: 'try-install',
    milestones: [
      {
        label: 'Hosted workspace at quantumagentlab.com',
        declared: 'CLAIMED',
        execution: null,
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-governance',
    persona: 'try-install',
    milestones: [
      {
        label: 'v0.2.0 capability governor · RFC 8785 canonical JSON · Ed25519 closure packs',
        declared: 'VERIFIED',
        execution: null,
        anchor: { kind: 'doi', ref: '10.5281/zenodo.22980007' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-android',
    persona: 'mobile-edge',
    milestones: [
      {
        label: '9-module Kotlin/Compose node & privacy-hardened IME (OSIRIS-ANDROID-SPEC-001)',
        declared: 'CLAIMED',
        execution: 'EDGE_MOBILE',
        anchor: { kind: 'commit', ref: 'c6ffe6a' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-edge-bridge',
    persona: 'mobile-edge',
    milestones: [
      {
        label: 'Replay-guarded loopback Ktor bridge (300 s window)',
        declared: 'CLAIMED',
        execution: 'EDGE_MOBILE',
        anchor: { kind: 'commit', ref: '3e7dc68' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-mobile-termux',
    persona: 'mobile-edge',
    milestones: [
      {
        label: 'v0.5.0-edge-beta foldable Termux harness · battery hysteresis governor',
        declared: 'CLAIMED',
        execution: 'EDGE_MOBILE',
        anchor: { kind: 'commit', ref: 'd46364a' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-qec',
    persona: 'hardware-qec',
    milestones: [
      {
        label: 'OSIRIS-QEC-002 [[16,2,4]] offline H2-1 compilation (32 ZZPhase, depth 19)',
        declared: 'VERIFIED',
        execution: 'HARDWARE_EMULATOR',
        anchor: { kind: 'doi', ref: '10.5281/zenodo.24424726' },
      },
      {
        label: 'Execute [[16,2,4]] state prep on trapped-ion hardware',
        declared: 'TODO',
        execution: 'PHYSICAL_QPU',
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'quantinuum-qccd-showcase',
    persona: 'hardware-qec',
    milestones: [
      {
        label: '[[72,12,6]] Bivariate-Bicycle BP+OSD-CS decoder · 72/72 weight-1, 2,556/2,556 weight-2 faults',
        declared: 'AUDIT-REPORTED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: { kind: 'commit', ref: '6bcfcf2' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'bridge',
    persona: 'hardware-qec',
    milestones: [
      {
        label: 'Closed-loop adaptive dynamical-decoupling search (organism_sim ↔ dnalang-core)',
        declared: 'VERIFIED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: { kind: 'doi', ref: '10.5281/zenodo.22862567' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'dna-evolver',
    persona: 'hardware-qec',
    milestones: [
      {
        label: 'Migrated with full history from devinphillipdavis/dna-evolver',
        declared: 'CLAIMED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'organism_sim',
    persona: 'hardware-qec',
    milestones: [
      {
        label: 'XCS rule-evolving artificial-life simulation',
        declared: 'VERIFIED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: { kind: 'doi', ref: '10.5281/zenodo.22862567' },
      },
    ],
  },
  {
    owner: 'devinphillipdavis',
    name: 'qldpc-challenge',
    persona: 'hardware-qec',
    milestones: [
      {
        label: '[[72,12,6]] Bivariate-Bicycle reference construction',
        declared: 'AUDIT-REPORTED',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: { kind: 'commit', ref: '0d9808ed3' },
      },
      {
        label: 'Preregistered weight-6 BB search, n ∈ [60, 126]',
        declared: 'TODO',
        execution: 'CLASSICAL_SIMULATOR',
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'osiris-cybercontext',
    persona: 'benchmarks-governance',
    milestones: [
      {
        label: 'v0.4.0 BEIR retrieval benchmarks (SciFact, NFCorpus, CQADupStack)',
        declared: 'VERIFIED',
        execution: null,
        anchor: { kind: 'doi', ref: '10.5281/zenodo.23305204' },
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'intersect-multi-experiment-workflow',
    persona: 'benchmarks-governance',
    milestones: [
      {
        label: 'INTERSECT-style multi-experiment workflow planning',
        declared: 'CLAIMED',
        execution: null,
        anchor: null,
      },
    ],
  },
  {
    owner: GITHUB_OWNER,
    name: 'quantum-osiris-portfolio',
    persona: 'benchmarks-governance',
    milestones: [
      {
        label: 'Artifact-anchored portfolio & fail-closed Mission Control',
        declared: 'CLAIMED',
        execution: null,
        anchor: null,
      },
    ],
  },
]

export function repoKey(owner: string, name: string): string {
  return `${owner}/${name}`.toLowerCase()
}
