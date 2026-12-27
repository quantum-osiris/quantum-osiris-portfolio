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
    title: 'Pauli-Weight Truncation & HORUS Circuit Replication Studies (Dec 2026)',
    status: 'completed',
    statusLabel: 'COMPLETED · PUBLISHED',
    tracks: ['Compilation & Provenance'],
    substrates: ['BlueQubit'],
    badges: ['PUBLISHED'],
    summary:
      'Open-replication studies auditing Pauli-weight truncation convergence and sample-count bounds, with BlueQubit job-count reconciliation and a 2570/2570 benchmark score on BlueQubit’s Peaked Portal. Circuits orchestrated through the HORUS runtime.',
    hypotheses: [
      {
        id: 'pwt-h1',
        statement:
          'Pauli-weight truncation converges with auditable sample-count bounds, and independent HORUS-orchestrated replication reproduces the published job counts.',
        badges: ['PUBLISHED'],
        verdict: 'SUPPORTED (open replication published)',
      },
    ],
    experiments: [
      {
        id: 'pwt-preprint-convergence',
        title: 'Pauli-Weight Truncation Convergence & Sample-Count Bounds Audit',
        status: 'completed',
        statusLabel: 'PUBLISHED',
        badges: ['PUBLISHED'],
        summary:
          'Open-replication Zenodo preprint auditing truncation convergence behavior and deriving sample-count bounds for truncated Pauli-path estimation.',
        metrics: ['Open replication preprint'],
        links: [zenodo('10.5281/zenodo.25501448')],
      },
      {
        id: 'pwt-horus-replication',
        title: 'HORUS Circuit Replication Study & BlueQubit Job-Count Reconciliation',
        status: 'completed',
        statusLabel: 'PUBLISHED',
        badges: ['PUBLISHED'],
        summary:
          'Independent replication of the circuit families under HORUS orchestration with full job-count reconciliation against BlueQubit submission records.',
        metrics: ['2570/2570 · BlueQubit Peaked Portal benchmark score'],
        links: [zenodo('10.5281/zenodo.25501458')],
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
      'Physical-QPU corpus across ibm_fez, ibm_marrakesh, ibm_kingston, ibm_torino, and ibm_pittsburgh: topology-native spanning-tree GHZ preparation, distance-7 repetition-code memory, dark-port/echo channel characterization, multi-qubit dynamical decoupling and crosstalk, QPE period-finding, and error-mitigated kernel benchmarks. Adverse baselines are published alongside positive results.',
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
        title: 'Topology-Native Spanning-Tree GHZ Preparation & Distance-7 Repetition-Code Memory',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED', 'NULL_OR_CORRECTION'],
        summary:
          'Paired per-PUB analysis across the Heron r2 fleet. The adverse dynamical-decoupling baseline delta (+6.4pp, sign-flip p = 5e-5) is surfaced transparently next to the positive memory results rather than excluded.',
        metrics: ['+6.4pp adverse DD baseline delta', 'sign-flip p = 5e-5'],
        links: [],
      },
      {
        id: 'heron-dark-port-echo',
        title: 'Dark Port & Echo Protocols — Quantum Channel / Echo Characterization',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED'],
        summary:
          'Hardware-executed quantum channel and echo characterizations with interactive workbench pages on quantumagentlab.com.',
        metrics: ['Hardware-executed on IBM Heron r2'],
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
        title: 'QPE Period-Finding & Unitary Benchmarks',
        status: 'completed',
        statusLabel: 'PUBLISHED · HARDWARE_VALIDATED',
        badges: ['PUBLISHED', 'HARDWARE_VALIDATED'],
        summary: 'Quantum phase estimation period-finding and unitary benchmark deposits on Heron r2 backends.',
        metrics: ['Two published deposits'],
        links: [zenodo('10.5281/zenodo.24520738'), zenodo('10.5281/zenodo.24525501')],
      },
      {
        id: 'heron-kicked-ising-toric',
        title: '22-Circuit Kicked Ising & Toric-Code Studies',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED'],
        summary: 'Twenty-two-circuit hardware study of Kicked Ising dynamics and toric-code structures on Heron r2.',
        metrics: ['22 circuits'],
        links: [],
      },
      {
        id: 'heron-star-consensus',
        title: '10-Qubit Star Topology Consensus',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED'],
        summary: 'Ten-qubit star-topology consensus experiment executed on Heron r2 hardware.',
        metrics: ['10 qubits'],
        links: [],
      },
      {
        id: 'heron-qbyte-rotor',
        title: '7-Qubit QByte Rotor-Fused Kernels with M3 / ZNE',
        status: 'completed',
        statusLabel: 'HARDWARE_VALIDATED',
        badges: ['HARDWARE_VALIDATED'],
        summary:
          'Seven-qubit QByte rotor-fused kernel benchmarks with M3 measurement mitigation and zero-noise extrapolation (ZNE) error mitigation.',
        metrics: ['7 qubits · M3 + ZNE'],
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
    badges: ['PUBLISHED'],
    summary:
      'Non-Causal Living Language Model (NCLM) online speaking-gate verification, OSIRIS × CyberContext deterministic BEIR/SciFact evaluation capsules, and regression-enforced /code task repairs. Local CPU evaluation — no QPU shots are claimed in this program.',
    hypotheses: [
      {
        id: 'nclm-h1',
        statement:
          'The NCLM speaking gate verifies online at ≤ 2.0 bits/byte across 30/30 held-out exchanges while strictly beating the byte-unigram baseline.',
        badges: ['PUBLISHED'],
        verdict: 'VERIFIED ONLINE (30/30 held-out exchanges)',
      },
    ],
    experiments: [
      {
        id: 'nclm-speaking-gate',
        title: 'NCLM Online Speaking-Gate Verification',
        status: 'completed',
        statusLabel: 'PUBLISHED · LOCAL EVALUATION',
        badges: ['PUBLISHED'],
        summary:
          'Online speaking-gate verification at ≤ 2.0 bits/byte across 30/30 held-out exchanges, strictly beating the unigram baseline. Held-out exchanges are never used for gradient updates.',
        metrics: ['≤ 2.0 bits/byte', '30/30 held-out exchanges'],
        links: [],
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
        links: [{ label: 'Scoped nulls & forensic audits (homepage)', href: '/#scoped-nulls' }],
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
    links: [{ label: 'Scoped nulls & forensic audits (homepage)', href: '/#scoped-nulls' }],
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
