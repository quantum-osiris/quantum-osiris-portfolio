/**
 * Repo-committed, strongly typed static research ledger for /research.
 *
 * This module hydrates the public deployment deterministically: no browser
 * storage, daemon, or Supabase env vars are required. It sits alongside the
 * interactive browser-local ledger (lib/mission/*) which remains the operator
 * workbench overlay when a local HORUS/OSIRIS node is connected.
 *
 * Evidence badges are strictly separated. Simulator outputs are never badged
 * HARDWARE_VALIDATED, and null results / formal corrections stay visible as
 * first-class records (NULL_OR_CORRECTION).
 */

export const EVIDENCE_BADGES = [
  'PUBLISHED',
  'HARDWARE_VALIDATED',
  'HARDWARE_UNVALIDATED',
  'PREREGISTERED',
  'SIMULATION',
  'DRY_RUN',
  'NULL_OR_CORRECTION',
  'COMING_SOON',
] as const

export type EvidenceBadge = (typeof EVIDENCE_BADGES)[number]

export const HARDWARE_SUBSTRATES = [
  'IBM Heron r2',
  'BlueQubit',
  'Quantinuum QCCD',
  'Local / NCLM',
  'Cross-substrate',
] as const

export type HardwareSubstrate = (typeof HARDWARE_SUBSTRATES)[number]

export const PROGRAM_TRACKS = [
  'QEC & Memory',
  'Entanglement & Benchmarks',
  'Error Mitigation & DD',
  'Compilation & Provenance',
  'Runtime & Governance',
  'Federal R&D Tracks',
] as const

export type ProgramTrack = (typeof PROGRAM_TRACKS)[number]

export type ResearchStatus = 'completed' | 'active' | 'planned'

export const RESEARCH_STATUSES: readonly { id: ResearchStatus; label: string }[] = [
  { id: 'completed', label: 'Completed / Published' },
  { id: 'active', label: 'Active Campaigns' },
  { id: 'planned', label: 'Planned / Preregistered' },
]

export interface ResearchLink {
  label: string
  href: string
}

export interface ResearchHypothesis {
  id: string
  statement: string
  badges: readonly EvidenceBadge[]
  verdict: string
}

export interface ResearchExperiment {
  id: string
  title: string
  status: ResearchStatus
  statusLabel: string
  badges: readonly EvidenceBadge[]
  summary: string
  metrics: readonly string[]
  links: readonly ResearchLink[]
}

export interface ResearchProgram {
  id: string
  title: string
  status: ResearchStatus
  statusLabel: string
  tracks: readonly ProgramTrack[]
  substrates: readonly HardwareSubstrate[]
  badges: readonly EvidenceBadge[]
  summary: string
  hypotheses: readonly ResearchHypothesis[]
  experiments: readonly ResearchExperiment[]
  links: readonly ResearchLink[]
}

export interface ResearchFilters {
  status: 'all' | ResearchStatus
  substrate: 'all' | HardwareSubstrate
  track: 'all' | ProgramTrack
}

export const DEFAULT_RESEARCH_FILTERS: ResearchFilters = { status: 'all', substrate: 'all', track: 'all' }

/** Pure filter used by the /research board UI and the node:test suite. */
export function filterResearchPrograms(
  programs: readonly ResearchProgram[],
  filters: ResearchFilters,
): ResearchProgram[] {
  return programs.filter(
    (program) =>
      (filters.status === 'all' || program.status === filters.status) &&
      (filters.substrate === 'all' || program.substrates.includes(filters.substrate)) &&
      (filters.track === 'all' || program.tracks.includes(filters.track)),
  )
}

export function countProgramsByStatus(programs: readonly ResearchProgram[]): Record<ResearchStatus, number> {
  return {
    completed: programs.filter((p) => p.status === 'completed').length,
    active: programs.filter((p) => p.status === 'active').length,
    planned: programs.filter((p) => p.status === 'planned').length,
  }
}

const zenodo = (doi: string): ResearchLink => ({ label: `Zenodo ${doi}`, href: `https://doi.org/${doi}` })

export const RESEARCH_PROGRAMS: readonly ResearchProgram[] = [
  {
    id: 'pauli-weight-truncation-replication',
    title: 'Kicked Ising and toric-code circuits on BlueQubit',
    status: 'completed',
    statusLabel: 'COMPLETED · PUBLISHED',
    tracks: ['Compilation & Provenance'],
    substrates: ['BlueQubit'],
    badges: ['PUBLISHED', 'SIMULATION', 'NULL_OR_CORRECTION'],
    summary:
      'Two small circuit studies written in DNA-Lang. Both effects are clear in simulation, and neither was resolved on the quantum device they were later run on. The Peaked Portal contest entry is listed here too.',
    hypotheses: [
      {
        id: 'pwt-h1',
        statement: 'The effects seen in simulation can also be measured on a quantum device.',
        badges: ['PUBLISHED', 'NULL_OR_CORRECTION'],
        verdict: 'NOT RESOLVED in either experiment',
      },
    ],
    experiments: [
      {
        id: 'kicked-ising-simulation',
        title: 'Operator sectors in a kicked Ising chain, simulated',
        status: 'completed',
        statusLabel: 'PUBLISHED · SIMULATION',
        badges: ['PUBLISHED', 'SIMULATION'],
        summary:
          'Two nine-spin chains with nearly equal Pauli weight, 6.413 and 6.406 sites, carry that weight in different kinds of operator.',
        metrics: ['11 circuits', '360,448 simulated shots'],
        links: [zenodo('10.5281/zenodo.25501448')],
      },
      {
        id: 'toric-loop-simulation',
        title: 'Loop interference on a 19-qubit toric-code circuit, simulated',
        status: 'completed',
        statusLabel: 'PUBLISHED · SIMULATION',
        badges: ['PUBLISHED', 'SIMULATION'],
        summary: 'The number of edges two loops share, odd or even, sets the phase of a controlled logical string.',
        metrics: ['11 circuits', '360,448 simulated shots'],
        links: [zenodo('10.5281/zenodo.25501458')],
      },
      {
        id: 'peaked-portal',
        title: 'BlueQubit Peaked Portal contest',
        status: 'completed',
        statusLabel: 'SIMULATION',
        badges: ['SIMULATION'],
        summary: 'All 12 problems solved with classical simulation. No quantum computer was used.',
        metrics: ['2570/2570 points'],
        links: [],
      },
      {
        id: 'bluequbit-kicked-ising-toric',
        title: 'Kicked Ising and toric-code circuits on a BlueQubit device',
        status: 'completed',
        statusLabel: 'PUBLISHED · NO EFFECT FOUND',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED', 'NULL_OR_CORRECTION'],
        summary:
          'Eleven circuits each at 1,000 shots, on a device whose chip the provider does not name. The effects that simulation predicts were not resolved in either experiment.',
        metrics: ['22 circuits', '22,000 shots'],
        links: [
          { label: 'Kicked Ising result', href: '/results/kicked-ising-operator-weight' },
          { label: 'Toric loop result', href: '/results/toric-loop-interference' },
        ],
      },
    ],
    links: [zenodo('10.5281/zenodo.25501448'), zenodo('10.5281/zenodo.25501458')],
  },
  {
    id: 'heron-r2-entanglement-qec-corpus',
    title: 'IBM Heron r2 Entanglement, QEC Memory & Error-Mitigation Corpus',
    status: 'active',
    statusLabel: 'ACTIVE · HARDWARE_VALIDATED',
    tracks: ['QEC & Memory', 'Entanglement & Benchmarks', 'Error Mitigation & DD'],
    substrates: ['IBM Heron r2'],
    badges: ['PUBLISHED', 'HARDWARE_VALIDATED', 'NULL_OR_CORRECTION'],
    summary:
      'Runs on ibm_fez, ibm_marrakesh and ibm_kingston: GHZ states fitted to the chip wiring, distance-7 repetition-code memory, dynamical decoupling and crosstalk, and small phase-estimation circuits. Adverse results are published beside the positive ones.',
    hypotheses: [
      {
        id: 'heron-h1',
        statement:
          'Topology-native spanning-tree GHZ preparation and distance-7 repetition-code memory suppress logical error on Heron r2 under zero postselection.',
        badges: ['HARDWARE_VALIDATED'],
        verdict: 'SUPPORTED in scoped sectors; adverse DD baseline delta published',
      },
      {
        id: 'heron-h2',
        statement:
          'Dynamical decoupling always improves memory fidelity relative to idle baselines on every coupler.',
        badges: ['NULL_OR_CORRECTION', 'HARDWARE_VALIDATED'],
        verdict: 'REFUTED in adverse regimes (+6.4pp baseline delta, sign-flip p = 5e-5) — published as a null/correction',
      },
    ],
    experiments: [
      {
        id: 'heron-ghz-rep7',
        title: 'GHZ states fitted to the chip, and distance-7 repetition codes',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED', 'NULL_OR_CORRECTION'],
        summary:
          'On ibm_kingston the error fell more than threefold at each step from distance 3 to 7. On ibm_fez a day later, decoupling pulses raised the error of a code of the same length by 6.4 points.',
        metrics: ['+6.4pp adverse DD baseline delta', 'sign-flip p = 5e-5'],
        links: [
          { label: 'Distance 7 on ibm_kingston', href: '/results/distance-7-repetition-kingston' },
          { label: 'The adverse run on ibm_fez', href: '/results/decoupling-made-errors-worse' },
        ],
      },
      {
        id: 'heron-dark-port-echo',
        title: 'Dark port and echo demonstrations',
        status: 'completed',
        statusLabel: 'SIMULATION',
        badges: ['SIMULATION'],
        summary:
          'Interactive pages in Quantum Agent Lab that run on a simulator and can be replayed in the browser. Neither page runs or reports an IBM hardware experiment.',
        metrics: ['Simulator only'],
        links: [
          { label: 'quantumagentlab.com/research/dark-port', href: 'https://quantumagentlab.com/research/dark-port' },
          { label: 'quantumagentlab.com/research/echo', href: 'https://quantumagentlab.com/research/echo' },
        ],
      },
      {
        id: 'heron-dd-crosstalk-v530',
        title: 'Multi-Qubit Dynamical Decoupling & Crosstalk (OSIRIS v5.3.0)',
        status: 'completed',
        statusLabel: 'PUBLISHED · HARDWARE_VALIDATED',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED', 'NULL_OR_CORRECTION'],
        summary:
          'Staggered XY4/XY8 sequences and ZZ-Ramsey characterization on ibm_fez and ibm_marrakesh. Includes the E3 cross-chip transfer null (p = 0.218) and the v5.3.1 calibration-drift erratum.',
        metrics: ['73,728 (E4) + 82,944 (E3) shots', 'E3 transfer null p = 0.218'],
        links: [zenodo('10.5281/zenodo.23983003')],
      },
      {
        id: 'heron-qec-001',
        title: 'OSIRIS-QEC-001 — Multi-Round Repetition-Code Syndrome Scaling',
        status: 'completed',
        statusLabel: 'PUBLISHED · HARDWARE_VALIDATED',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED'],
        summary:
          '192 dynamic MCMR ISA circuits × 2,048 shots on ibm_fez (393,216 shots): 3.75× (Z) and 8.69× (X) logical-error suppression at R = 7 with zero postselection; QEC-H3 reported PARTIAL.',
        metrics: ['393,216 shots', 'Λ(3→7) = 3.75× (Z) · 8.69× (X)'],
        links: [zenodo('10.5281/zenodo.24293756')],
      },
      {
        id: 'heron-hp-004',
        title: 'OSIRIS-HP-004 / HP-004B — 8-Qubit 9-Basis Joint Stabilizer Entanglement Certification',
        status: 'completed',
        statusLabel: 'PUBLISHED · HARDWARE_VALIDATED',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED'],
        summary:
          'Dual-processor entanglement certification on ibm_marrakesh and ibm_fez (585,728 shots): Schmidt number SN(ρ) ≥ 3 on both QPUs; E_F > 1 ebit certified on ibm_fez (+17.13σ).',
        metrics: ['585,728 shots', 'F = 0.7307 · E_F ≥ 1.1465 ebits (ibm_fez)'],
        links: [zenodo('10.5281/zenodo.24287505')],
      },
      {
        id: 'heron-qpe-benchmarks',
        title: 'Circuits over the 24-element binary tetrahedral group',
        status: 'completed',
        statusLabel: 'PUBLISHED',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED', 'SIMULATION'],
        summary:
          'Two deposits. The first builds group multiplication and a Fourier transform, and is checked in simulation only. The second runs one plaquette of a lattice gauge theory on ibm_fez.',
        metrics: ['Second deposit: 61,440 shots, 19 s of processor time'],
        links: [zenodo('10.5281/zenodo.24520738'), zenodo('10.5281/zenodo.24525501')],
      },
      {
        id: 'heron-star-consensus',
        title: '10-qubit star-topology consensus',
        status: 'active',
        statusLabel: 'NO PUBLIC RECORD',
        badges: ['HARDWARE_UNVALIDATED'],
        summary:
          'This page used to say it ran on Heron r2 hardware. No job ID, data file or deposit was found to support that, so it is not counted as a result until one is linked.',
        metrics: ['No record linked'],
        links: [],
      },
      {
        id: 'heron-qbyte-rotor',
        title: '7-qubit QByte rotor kernels with M3 and ZNE',
        status: 'active',
        statusLabel: 'NO PUBLIC RECORD',
        badges: ['HARDWARE_UNVALIDATED'],
        summary:
          'This page used to say it was benchmarked on Heron r2 hardware. No job ID, data file or deposit was found to support that, so it is not counted as a result until one is linked.',
        metrics: ['No record linked'],
        links: [],
      },
    ],
    links: [
      zenodo('10.5281/zenodo.23983003'),
      zenodo('10.5281/zenodo.24293756'),
      zenodo('10.5281/zenodo.24287505'),
      { label: 'quantumagentlab.com/research/dark-port', href: 'https://quantumagentlab.com/research/dark-port' },
      { label: 'quantumagentlab.com/research/echo', href: 'https://quantumagentlab.com/research/echo' },
    ],
  },
  {
    id: 'nclm-deterministic-governance',
    title: 'NCLM & Deterministic Code/Retrieval Governance',
    status: 'active',
    statusLabel: 'ACTIVE · LOCAL EVALUATION',
    tracks: ['Runtime & Governance'],
    substrates: ['Local / NCLM'],
    badges: ['PUBLISHED', 'NULL_OR_CORRECTION'],
    summary:
      'The NCLM byte-level model and the gate that keeps it silent, OSIRIS × CyberContext retrieval runs that can be replayed, and code repairs that must fail before the fix and pass after. All of it runs on local computers.',
    hypotheses: [
      {
        id: 'nclm-h1',
        statement:
          'NCLM averages 2.0 bits/byte or less over 30 consecutive held-out exchanges while beating a byte-unigram baseline.',
        badges: ['PUBLISHED', 'NULL_OR_CORRECTION'],
        verdict: 'NOT MET. The best held-out chat score on record is 3.51 bits/byte, from an ordinary transformer, so the gate stays closed.',
      },
    ],
    experiments: [
      {
        id: 'nclm-speaking-gate',
        title: 'NCLM speaking gate',
        status: 'active',
        statusLabel: 'GATE CLOSED',
        badges: ['PUBLISHED', 'NULL_OR_CORRECTION'],
        summary:
          'The model may answer only after 30 held-out exchanges in a row average 2.0 bits/byte or less. It has not reached that, so it stays silent. Held-out exchanges are never used for training.',
        metrics: ['Needs 2.0 bits/byte', 'Best on record 3.51 bits/byte'],
        links: [
          {
            label: 'NCLM-SCALE-1 result',
            href: 'https://github.com/quantum-osiris/osiris-cli/blob/main/experiments/nclm_scale1/RESULT.md',
          },
        ],
      },
      {
        id: 'cybercontext-beir-scifact',
        title: 'OSIRIS × CyberContext Deterministic BEIR / SciFact Evaluation Capsules',
        status: 'completed',
        statusLabel: 'PUBLISHED',
        badges: ['PUBLISHED'],
        summary:
          'Deterministic retrieval evaluation capsules (manifest.json, events.jsonl, query_metrics.jsonl → EXACT_MATCH) with SSHSIG-signed evidence; SciFact BM25 at Pyserini parity.',
        metrics: ['SciFact NDCG@10 = 0.6789 (300/300 Pyserini parity)'],
        links: [zenodo('10.5281/zenodo.23305204')],
      },
      {
        id: 'code-task-repairs',
        title: 'Regression-Enforced /code Task Repairs',
        status: 'active',
        statusLabel: 'ACTIVE',
        badges: ['PUBLISHED'],
        summary:
          'Every /code repair is regression-enforced: the test fails before the fix and passes after (--accept fail-before / pass-after) before a merge is allowed.',
        metrics: ['fail-before / pass-after enforced'],
        links: [],
      },
    ],
    links: [zenodo('10.5281/zenodo.23305204')],
  },
  {
    id: 'formal-corrections-nulls-ledger',
    title: 'Formal Corrections & Null Results Ledger',
    status: 'active',
    statusLabel: 'ACTIVE · FIRST-CLASS NULLS',
    tracks: ['Runtime & Governance', 'Error Mitigation & DD'],
    substrates: ['IBM Heron r2', 'Local / NCLM'],
    badges: ['NULL_OR_CORRECTION', 'SIMULATION', 'HARDWARE_VALIDATED'],
    summary:
      'Explicit, permanent visibility for refuted and null claims. Null results and adverse baselines are first-class published records — never deleted, never conflated with hardware-validated positives.',
    hypotheses: [
      {
        id: 'nulls-h1',
        statement: 'Legacy AETERNA-PORTA simulator claims constitute measured physical evidence.',
        badges: ['NULL_OR_CORRECTION', 'SIMULATION'],
        verdict: 'REFUTED — locked as SIMULATOR_NULL_RESULT (C-000124, governance amendment v51.843)',
      },
    ],
    experiments: [
      {
        id: 'aeterna-porta-c000124',
        title: 'AETERNA-PORTA (C-000124) — SIMULATOR_NULL_RESULT',
        status: 'completed',
        statusLabel: 'NULL_OR_CORRECTION · LOCKED',
        badges: ['NULL_OR_CORRECTION', 'SIMULATION'],
        summary:
          'AETERNA-PORTA is locked as SIMULATOR_NULL_RESULT under governance amendment v51.843. Quarantined scripts carry SHA-256 tombstones; synthetic ledger rows were reclassified from MEASURED to SIMULATED.',
        metrics: ['C-000124 · amendment v51.843'],
        links: [{ label: 'Corrections', href: '/corrections' }],
      },
      {
        id: 'adverse-dd-overhead',
        title: 'Adverse Dynamical-Decoupling Overhead Regimes',
        status: 'completed',
        statusLabel: 'NULL_OR_CORRECTION · HARDWARE_VALIDATED',
        badges: ['NULL_OR_CORRECTION', 'HARDWARE_VALIDATED'],
        summary:
          'Hardware-measured adverse DD overhead: +6.4pp baseline delta with sign-flip p = 5e-5, published alongside the positive DD corpus so the boundary of the effect is inspectable.',
        metrics: ['+6.4pp delta', 'sign-flip p = 5e-5'],
        links: [{ label: 'Heron r2 corpus program', href: '/research#program-heron-r2-entanglement-qec-corpus' }],
      },
    ],
    links: [{ label: 'Corrections', href: '/corrections' }],
  },
  {
    id: 'w8l1-bivariate-bicycle-qldpc',
    title: 'W8L-1 Bivariate Bicycle qLDPC Campaign ([[72,12,6]])',
    status: 'planned',
    statusLabel: 'PREREGISTERED · ACTIVE_PLANNED',
    tracks: ['QEC & Memory'],
    substrates: ['Quantinuum QCCD', 'IBM Heron r2'],
    badges: ['PREREGISTERED', 'DRY_RUN'],
    summary:
      'Out-of-sample syndrome decoding for the [[72,12,6]] bivariate bicycle code with write-ahead pinned decoder SHA-256 hashes, smoke-bb-72 dry-run baselines, and fail-closed campaign release gates (R1–R15 / G1–G8) targeting high-connectivity QCCD with Heron r2 comparison baselines.',
    hypotheses: [
      {
        id: 'w8l1-h1',
        statement:
          'The pinned [[72,12,6]] BP+OSD-CS decoder generalizes out-of-sample across syndrome distributions under fail-closed release gates R1–R15 / G1–G8.',
        badges: ['PREREGISTERED'],
        verdict: 'PREREGISTERED — decoding campaign gated',
      },
    ],
    experiments: [
      {
        id: 'w8l1-smoke-bb72',
        title: 'smoke-bb-72 Dry-Run Baselines',
        status: 'planned',
        statusLabel: 'DRY_RUN',
        badges: ['DRY_RUN', 'PREREGISTERED'],
        summary:
          'Dry-run baseline establishment with write-ahead pinned decoder SHA-256 hashes before any campaign release; no hardware shots are claimed at this stage.',
        metrics: ['smoke-bb-72', 'pinned decoder SHA-256 (write-ahead)'],
        links: [],
      },
      {
        id: 'w8l1-release-gates',
        title: 'Fail-Closed Campaign Release Gates (R1–R15 / G1–G8)',
        status: 'planned',
        statusLabel: 'PREREGISTERED · ACTIVE_PLANNED',
        badges: ['PREREGISTERED'],
        summary:
          'Release gates R1–R15 / G1–G8 govern promotion from dry-run baselines to high-connectivity Quantinuum QCCD execution with IBM Heron r2 comparison baselines.',
        metrics: ['R1–R15 · G1–G8'],
        links: [],
      },
    ],
    links: [{ label: 'quantinuum-qccd-showcase', href: 'https://github.com/quantum-osiris/quantinuum-qccd-showcase' }],
  },
  {
    id: 'quantinuum-nexus-qccd-validation',
    title: 'Quantinuum Nexus Trapped-Ion QCCD Hardware Validation (H2-1, H2-1E, Helios-1, Helios-1E)',
    status: 'planned',
    statusLabel: 'HARDWARE_QUEUED',
    tracks: ['QEC & Memory', 'Compilation & Provenance'],
    substrates: ['Quantinuum QCCD'],
    badges: ['HARDWARE_UNVALIDATED', 'PREREGISTERED'],
    summary:
      'Following Agile Defense Systems LLC compliance clearance (Dec 22, 2026) and Quantinuum Nexus promotional access activation (Dec 24, 2026): physical QCCD execution of the frozen 20-qubit toroidal Wen-plaquette feed-forward pytket CustomPass — advancing from HARDWARE_UNVALIDATED emulator verification to physical trapped-ion mid-circuit measurement and feed-forward via qnexus, Guppy, Selene, TKET, and Tierkreis — alongside routing-free dna::}{::lang evolutionary circuit co-design.',
    hypotheses: [
      {
        id: 'qccd-h1',
        statement:
          'The frozen 20-qubit toroidal Wen-plaquette feed-forward circuit, verified offline on emulators, executes on physical trapped-ion QCCD hardware with mid-circuit measurement and feed-forward.',
        badges: ['HARDWARE_UNVALIDATED', 'PREREGISTERED'],
        verdict: 'HARDWARE_QUEUED — emulator-verified only until physical execution completes',
      },
    ],
    experiments: [
      {
        id: 'qccd-wen-plaquette-20q',
        title: 'Frozen 20-Qubit Toroidal Wen-Plaquette Feed-Forward (pytket CustomPass)',
        status: 'planned',
        statusLabel: 'HARDWARE_QUEUED · HARDWARE_UNVALIDATED',
        badges: ['HARDWARE_UNVALIDATED', 'PREREGISTERED'],
        summary:
          'Physical QCCD execution on H2-1 / H2-1E / Helios-1 / Helios-1E via qnexus, Guppy, Selene, TKET, and Tierkreis. Current evidence is emulator verification only (HARDWARE_UNVALIDATED); no physical trapped-ion result is claimed yet.',
        metrics: ['20 qubits · mid-circuit measurement & feed-forward', 'Targets: H2-1, H2-1E, Helios-1, Helios-1E'],
        links: [zenodo('10.5281/zenodo.24424726')],
      },
      {
        id: 'qccd-dnalang-codesign',
        title: 'Routing-Free dna::}{::lang Evolutionary Circuit Co-Design',
        status: 'planned',
        statusLabel: 'ACTIVE_PLANNED',
        badges: ['PREREGISTERED', 'SIMULATION'],
        summary:
          'Routing-free evolutionary circuit co-design with dna::}{::lang targeting all-to-all QCCD connectivity; simulator-scoped until paired with physical execution.',
        metrics: ['routing-free co-design'],
        links: [{ label: 'dnalang-core', href: 'https://github.com/quantum-osiris/dnalang-core' }],
      },
    ],
    links: [
      zenodo('10.5281/zenodo.24424726'),
      { label: 'osiris-qec', href: 'https://github.com/quantum-osiris/osiris-qec' },
      { label: 'quantinuum-qccd-showcase', href: 'https://github.com/quantum-osiris/quantinuum-qccd-showcase' },
    ],
  },
  {
    id: 'bluequbit-multibackend-otoc',
    title: 'BlueQubit Multi-Backend Scaling & OTOC Estimation (BlueQubitProviderAdapter)',
    status: 'planned',
    statusLabel: 'ACTIVE_PLANNED',
    tracks: ['Entanglement & Benchmarks', 'Compilation & Provenance'],
    substrates: ['BlueQubit'],
    badges: ['SIMULATION', 'PREREGISTERED'],
    summary:
      'Cross-backend compilation across cpu, gpu, mps, pauli-path, and QPU targets for 30-to-42-qubit Out-of-Time-Order Correlator (OTOC) estimation with rigorous Pauli-path truncation error bounding. Classical backends are simulator-scoped; QPU targets are separately badged when executed.',
    hypotheses: [
      {
        id: 'otoc-h1',
        statement:
          'OTOC estimation at 30–42 qubits remains within rigorous Pauli-path truncation error bounds across cpu, gpu, mps, and pauli-path backends.',
        badges: ['PREREGISTERED', 'SIMULATION'],
        verdict: 'PLANNED — error bounding preregistered',
      },
    ],
    experiments: [
      {
        id: 'otoc-cross-backend',
        title: '30–42-Qubit OTOC Estimation Across cpu / gpu / mps / pauli-path / QPU Targets',
        status: 'planned',
        statusLabel: 'ACTIVE_PLANNED',
        badges: ['SIMULATION', 'PREREGISTERED'],
        summary:
          'Cross-backend compilation and OTOC estimation via the BlueQubitProviderAdapter with rigorous Pauli-path truncation error bounding. cpu/gpu/mps/pauli-path runs are classical simulations.',
        metrics: ['30–42 qubits', 'backends: cpu · gpu · mps · pauli-path · QPU'],
        links: [],
      },
    ],
    links: [],
  },
  {
    id: 'rqc-vs-rcs-xeb-qpe',
    title: 'Recursive Quantum Circuits (RQC) vs. Random Circuit Sampling (RCS) — XEB & QPE Diagnostics',
    status: 'planned',
    statusLabel: 'PREREGISTERED',
    tracks: ['Entanglement & Benchmarks'],
    substrates: ['Cross-substrate'],
    badges: ['PREREGISTERED'],
    summary:
      'Staged 8q / 12q / 16q Cross-Entropy Benchmarking (XEB) comparing Recursive Quantum Circuits against Random Circuit Sampling under Evidence-Governed Recursive Refinement Promotion Gates, paired with QPE continued-fraction complete-quotient phase-noise diagnostics and Legendre capture-bound verification.',
    hypotheses: [
      {
        id: 'rqc-h1',
        statement:
          'RQC circuits exhibit measurably different XEB and QPE phase-noise diagnostics than RCS at matched depth across 8q / 12q / 16q stages.',
        badges: ['PREREGISTERED'],
        verdict: 'PREREGISTERED — staged promotion gates apply',
      },
    ],
    experiments: [
      {
        id: 'rqc-xeb-staged',
        title: 'Staged 8q / 12q / 16q XEB Under Recursive Refinement Promotion Gates',
        status: 'planned',
        statusLabel: 'PREREGISTERED',
        badges: ['PREREGISTERED'],
        summary:
          'Cross-Entropy Benchmarking at 8, 12, and 16 qubits with Evidence-Governed Recursive Refinement Promotion Gates controlling advancement between stages.',
        metrics: ['8q · 12q · 16q stages'],
        links: [],
      },
      {
        id: 'rqc-qpe-diagnostics',
        title: 'QPE Continued-Fraction Complete-Quotient Phase-Noise Diagnostics & Legendre Capture Bounds',
        status: 'planned',
        statusLabel: 'PREREGISTERED',
        badges: ['PREREGISTERED'],
        summary:
          'QPE continued-fraction complete-quotient phase-noise diagnostics paired with Legendre capture-bound verification.',
        metrics: ['continued-fraction diagnostics · Legendre capture bounds'],
        links: [],
      },
    ],
    links: [],
  },
  {
    id: 'federal-institutional-tracks-2027',
    title: '2027 Federal & Institutional Research Tracks (Q1 2027 Milestones)',
    status: 'planned',
    statusLabel: 'PLANNED · Q1 2027',
    tracks: ['Federal R&D Tracks'],
    substrates: ['Cross-substrate'],
    badges: ['COMING_SOON'],
    summary:
      'Q1 2027 federal and institutional research tracks: Physical AI & Hardware-Governed Agent Loops (Jan 2027), High-Assurance Quantum Compilation & Provenance (Feb 2027 DOE ASCR), and the Open-Source Quantum Verification Ecosystem (Mar 2027 PESOSE & SBIR Phase I).',
    hypotheses: [],
    experiments: [
      {
        id: 'track-physical-ai-jan2027',
        title: 'Physical AI & Hardware-Governed Agent Loops (Jan 2027)',
        status: 'planned',
        statusLabel: 'COMING_SOON · JAN 2027',
        badges: ['COMING_SOON'],
        summary: 'Fail-closed cryptographic actuation boundaries for physical and quantum laboratory hardware.',
        metrics: ['Jan 2027 track'],
        links: [],
      },
      {
        id: 'track-hacp-feb2027',
        title: 'High-Assurance Quantum Compilation & Provenance (Feb 2027 DOE ASCR)',
        status: 'planned',
        statusLabel: 'COMING_SOON · FEB 2027',
        badges: ['COMING_SOON'],
        summary: 'Deterministic OpenQASM 3.0 / QIR compilation with RFC 8785 Merkle execution receipts.',
        metrics: ['Feb 2027 · DOE ASCR track'],
        links: [],
      },
      {
        id: 'track-osve-mar2027',
        title: 'Open-Source Quantum Verification Ecosystem (Mar 2027 PESOSE & SBIR Phase I)',
        status: 'planned',
        statusLabel: 'COMING_SOON · MAR 2027',
        badges: ['COMING_SOON'],
        summary:
          'Hardening dna::}{::lang, HORUS, and quantumagentlab.com for reproducible community benchmarking and Computation at the Limit of Physics studies.',
        metrics: ['Mar 2027 · PESOSE & SBIR Phase I tracks'],
        links: [{ label: 'quantumagentlab.com', href: 'https://quantumagentlab.com' }],
      },
    ],
    links: [{ label: 'quantumagentlab.com', href: 'https://quantumagentlab.com' }],
  },
]
