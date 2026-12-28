/**
 * Canonical, provenance-verified artifact catalog for quantum-osiris-portfolio.
 *
 * Every shot count, Zenodo DOI, IBM Quantum job ID, SHA-256 digest, compiler
 * target, and repository status in this module maps directly to committed
 * primary artifacts across quantum-osiris, devinphillipdavis, and osiris-dnalang.
 *
 * Execution classes remain strictly separated: simulated, offline-compiled, and
 * quarantined/falsified records never contribute to physical QPU shot totals.
 */

export type ProcessorRevision = 'Heron r2' | 'Heron r1'

export interface QuantumBackendSpec {
  id: 'ibm_fez' | 'ibm_marrakesh' | 'ibm_kingston' | 'ibm_torino'
  qubits: number
  revision: ProcessorRevision
  topology: string
  basisGates: string
  clockDtNs?: number
  campaignRole: string
}

export type ArtifactEvidenceClass =
  | 'HARDWARE_MEASURED'
  | 'FORENSIC_REDECODE'
  | 'OFFLINE_COMPILED'
  | 'SIMULATED_BENCHMARK'
  | 'FALSIFIED_QUARANTINED'

export type CampaignVerdict = 'SUPPORTED' | 'PARTIAL' | 'SCOPED_NULL' | 'REFUTED' | 'AUDIT_VERIFIED'

export interface Sha256Artifact {
  label: string
  sha256: string
}

export interface ReplayLinkSpec {
  campaign: string
  doi: string
  backend?: QuantumBackendSpec['id']
  qpySha256?: string
  pcid?: string
}

export interface HardwareCampaign {
  id: string
  code: string
  title: string
  backends: readonly QuantumBackendSpec['id'][]
  shots: number
  circuitsLabel: string
  evidenceClass: ArtifactEvidenceClass
  verdict: CampaignVerdict
  verdictSummary: string
  doi: string
  doiUrl: string
  conceptDoi?: string
  preregCommit?: string
  jobIds: readonly string[]
  headlineMetric: string
  headlineUnit: string
  keyFindings: readonly string[]
  scopeBoundary: string
  digests: readonly Sha256Artifact[]
  replayTarget: ReplayLinkSpec
}

export interface V530ExperimentSlice {
  id: string
  experiment: string
  backend: QuantumBackendSpec['id']
  jobIds: readonly string[]
  isaCircuits: number | null
  shots: number | null
  verdict: CampaignVerdict
  resultSummary: string
  qpySha256?: string
  preregSha256?: string
}

export type ZenodoCategory = 'hardware' | 'dataset' | 'forensic-errata' | 'software' | 'theory-qec'

export interface ZenodoDeposit {
  recordId: string
  doi: string
  doiUrl: string
  versionLabel: string
  publishedOn: string
  category: ZenodoCategory
  title: string
  scopeNote: string
  sha256?: string
  artifactLabel?: string
  replayTarget?: ReplayLinkSpec
}

export interface ForensicAuditRecord {
  id: string
  code: string
  title: string
  verdict: 'FALSIFIED_QUARANTINED' | 'ARTIFACT_RESOLVED' | 'SCOPED_NULL' | 'RETRACTED_ERRATUM'
  shotsInspected: number | null
  doi?: string
  doiUrl?: string
  sourcePath: string
  defectMechanism: string
  recoveredOrScopedOutcome: string
  digests: readonly Sha256Artifact[]
  replayTarget?: ReplayLinkSpec
}

export interface GovernanceStage {
  stage: string
  name: string
  controlId?: string
  modules: string
  invariant: string
}

export interface RuntimePillar {
  id: string
  domain: 'agent-runtime' | 'retrieval-eval' | 'nclm-gate' | 'compiler-pqc'
  title: string
  subtitle: string
  canonicalRepos: readonly string[]
  doi?: string
  doiUrl?: string
  statusBadge: string
  architecturePoints: readonly string[]
  verificationBoundary: string
}

export interface CompilerStage {
  step: string
  layer: string
  targets: string
  repoOwner: string
  guarantee: string
}

export type RepoRole = 'CANONICAL' | 'ACTIVE_SPECIALIZED' | 'ARCHIVE_SNAPSHOT' | 'DEPRECATED_OR_WORKTREE'

export interface RepoMapEntry {
  slug: string
  org: 'quantum-osiris' | 'devinphillipdavis' | 'osiris-dnalang'
  url: string
  role: RepoRole
  domain: 'Quantum & QEC' | 'Governed Runtime & Mobile' | 'Evaluation & Archive' | 'Superseded / Do Not Target'
  defaultBranch: string
  verifiedCommit: string
  purpose: string
  evaluatorGuidance: string
}

export interface SystemsResearchTrack {
  id: string
  category: 'Entity & Standards' | 'Trapped-Ion & qLDPC' | 'Federal R&D Track' | 'Applied Engineering'
  title: string
  identifier: string
  status: string
  summary: string
  technicalAnchors: readonly string[]
  primaryLinks: readonly { label: string; href: string }[]
}

export const QUANTUM_BACKENDS: readonly QuantumBackendSpec[] = [
  {
    id: 'ibm_fez',
    qubits: 156,
    revision: 'Heron r2',
    topology: 'Heavy-hex superconducting transmon lattice',
    basisGates: '{cz, id, rz, sx, x}',
    clockDtNs: 4.0,
    campaignRole: 'OSIRIS-QEC-001 (393,216 shots), OSIRIS-HP-004B (292,864 shots), v5.3.0 E3 transfer (82,944 shots), BT2T/XTOP/REP5',
  },
  {
    id: 'ibm_marrakesh',
    qubits: 156,
    revision: 'Heron r2',
    topology: 'Heavy-hex superconducting transmon lattice',
    basisGates: '{cz, id, rz, sx, x}',
    clockDtNs: 4.0,
    campaignRole: 'Staggered XY8 (663,552 shots), OSIRIS-HP-004 (292,864 shots), TESSERACT-MAP-02 (184,320 shots), v5.3.0 E4 & ZZ-Ramsey',
  },
  {
    id: 'ibm_kingston',
    qubits: 156,
    revision: 'Heron r2',
    topology: 'Heavy-hex superconducting transmon lattice',
    basisGates: '{cz, id, rz, sx, x}',
    campaignRole: '100k-shot Executor v0.2 wire-provenance runs & adversarial 40Q replication/errata (Zenodo 22870279)',
  },
  {
    id: 'ibm_torino',
    qubits: 133,
    revision: 'Heron r1',
    topology: 'Heavy-hex superconducting transmon lattice (133Q Heron r1 — kept distinct from 156Q Heron r2)',
    basisGates: '{cz, id, rz, sx, x}',
    campaignRole: '100k-shot PrimitiveResult wire-level deserialization reference in the 59-job qdecode provenance corpus',
  },
] as const

export const HERON_CAMPAIGNS: readonly HardwareCampaign[] = [
  {
    id: 'osiris-qec-001',
    code: 'OSIRIS-QEC-001',
    title: 'Multi-Round Repetition-Code Syndrome Scaling on 156Q Heron r2',
    backends: ['ibm_fez'],
    shots: 393_216,
    circuitsLabel: '192 dynamic MCMR ISA circuits × 2,048 shots (d ∈ {3,5,7}, R ∈ {1,3,5,7})',
    evidenceClass: 'HARDWARE_MEASURED',
    verdict: 'PARTIAL',
    verdictSummary: 'QEC-H1 & QEC-H2 SUPPORTED; QEC-H3 PARTIAL (defect ceiling exceeded in X-sector R=7)',
    doi: '10.5281/zenodo.24293756',
    doiUrl: 'https://doi.org/10.5281/zenodo.24293756',
    conceptDoi: '10.5281/zenodo.24293755',
    preregCommit: '1a33ffe7',
    jobIds: ['dbtl2vb2kf8s73c9a0d0'],
    headlineMetric: '3.75× (Z) · 8.69× (X)',
    headlineUnit: 'Λ(3→7) logical-error suppression at R = 7 rounds (zero postselection)',
    keyFindings: [
      'Strict monotonic logical-error suppression ε_L(3) > ε_L(5) > ε_L(7) across all 8/8 (basis, round) curves under calibration-weighted Edmonds Blossom MWPM.',
      'Z-sector (bit_flip_z, R=7): ε_L drops 0.00731 → 0.00211 → 0.00195 (Λ_3→7 = 3.75×; 7.22× lower error than final-round majority vote; Λ_3→7 = 15.50× at R=1).',
      'X-sector (phase_flip_x, R=7): ε_L drops 0.02301 → 0.00592 → 0.00265 (Λ_3→7 = 8.69×; 4.86× vs. majority vote), suppressing a live q107 T2 = 18.17 μs hotspot (p_Z = 8.38%/round).',
      'Concentric 13-transmon chain [111,110,109,108,107,106,105,117,125,124,123,122,121], routing_method="none", resilience_level=0.',
    ],
    scopeBoundary:
      '1D repetition code protecting one Pauli sector per circuit family (not simultaneous 2D logical memory). Pre-registered hypothesis QEC-H3 failed its secondary ceiling because phase_flip_x R=7 mean detector defect density reached 0.1265–0.1284 vs. < 0.1200.',
    digests: [
      { label: 'qec001_fez_staged_circuits.qpy', sha256: '357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056' },
      { label: 'physical_qec001_fez_raw_counts.json.gz', sha256: 'cdae697c364e2aad2085cc3585039d079baf4b3d1bb619dcb6178647b75646c1' },
      { label: 'physical_qec001_fez_results.json', sha256: '9621d42efba1317d543ca6a9674d0e7821905dcc626b9c3fd1da939c97525d4b' },
    ],
    replayTarget: {
      campaign: 'OSIRIS-QEC-001',
      doi: '10.5281/zenodo.24293756',
      backend: 'ibm_fez',
      qpySha256: '357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056',
    },
  },
  {
    id: 'osiris-hp-004',
    code: 'OSIRIS-HP-004 / HP-004B',
    title: 'Dual-Processor 8-Qubit 9-Basis Joint Stabilizer Entanglement Certification',
    backends: ['ibm_marrakesh', 'ibm_fez'],
    shots: 585_728,
    circuitsLabel: '572 ISA circuits × 1,024 shots (286 circuits / 292,864 shots per QPU; 9 Pauli bases)',
    evidenceClass: 'HARDWARE_MEASURED',
    verdict: 'SUPPORTED',
    verdictSummary: 'SN(ρ) ≥ 3 certified on both QPUs; E_F > 1 ebit certified on ibm_fez (+17.13σ)',
    doi: '10.5281/zenodo.24486953',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486953',
    conceptDoi: '10.5281/zenodo.24285576',
    preregCommit: 'fa9ef46d / 0c5a5a39',
    jobIds: ['dbti1fbsbsbs73cb2vu0', 'dbtj61bnlcms73ajc380'],
    headlineMetric: 'F = 0.7307 · E_F ≥ 1.1465 ebits',
    headlineUnit: 'ibm_fez Arm B (32 CZs, +17.13σ above F* = 0.6839); ibm_marrakesh F = 0.6334 (+50.64σ above 0.50)',
    keyFindings: [
      'HP-004B (ibm_fez, tree [2,24,4,3,16,23,22,21]): restricted 32-CZ recovery Arm B achieves raw F_joint = 0.7307 ± 0.0027, certifying Schmidt number SN(ρ) ≥ 3 (+84.45σ) and Terhal–Vollbrecht E_F(ρ) ≥ 1.1465 ± 0.0086 ebits (> 1 ebit).',
      'HP-004 (ibm_marrakesh, tree [34,52,32,33,39,53,54,55]): restricted 32-CZ Arm B achieves raw F_joint = 0.6334 ± 0.0026 (+50.64σ above 0.5000), certifying SN(ρ) ≥ 3 while bounding E_F ≥ 0.8451 ebits (< 1 ebit).',
      'Full 38-CZ unitary inverse Arm A reaches F_joint = 0.7445 ± 0.0018 on ibm_fez (E_F ≥ 1.1902 ebits) and 0.6591 ± 0.0031 on ibm_marrakesh.',
      'Demonstrates why 9-basis 16-stabilizer joint witnesses succeed where the 3-basis union bound (F_1 + F_2 - 1 = 0.4875 < 0.50 on ibm_marrakesh) is inconclusive.',
    ],
    scopeBoundary:
      'Independent intra-processor entanglement replicated across two separate cryostats (never cross-cryostat entanglement). Certifies Schmidt number ≥ 3 within 4-dimensional bipartite local Hilbert spaces; E_F > 1 ebit holds on ibm_fez only.',
    digests: [
      { label: 'hp004_marrakesh_staged.qpy', sha256: 'c3daaa48d89a74cec39932c310365b3eb23660ac4922219586543f8fe473d02c' },
      { label: 'hp004b_fez_staged.qpy', sha256: '6d7e5a6d17a002b5551eba35fb99b29661044477a9f6b91fb9dc51376a3025d9' },
      { label: 'hp004b_fez_results.json', sha256: '02e73a4687290470dc575c7f1878cfc895b76243de76bb36fbf083f0a63d5fda' },
    ],
    replayTarget: {
      campaign: 'OSIRIS-HP-004 / HP-004B',
      doi: '10.5281/zenodo.24486953',
      backend: 'ibm_fez',
      qpySha256: '6d7e5a6d17a002b5551eba35fb99b29661044477a9f6b91fb9dc51376a3025d9',
    },
  },
  {
    id: 'heron-stag-xy8',
    code: 'STAG-XY8-HERON-R2',
    title: 'Heron r2 Staggered XY8 Dynamical Decoupling Validation',
    backends: ['ibm_marrakesh'],
    shots: 663_552,
    circuitsLabel: '648 ISA circuits across 4 hardware jobs on 8-qubit chain [14,15,19,35,34,33,32,31]',
    evidenceClass: 'HARDWARE_MEASURED',
    verdict: 'SUPPORTED',
    verdictSummary: 'Benchmark edge (14,15) Δ⟨XX⟩ = +0.0186 (p < 0.0001); non-inferiority across 42 paired observations',
    doi: '10.5281/zenodo.23967473',
    doiUrl: 'https://doi.org/10.5281/zenodo.23967473',
    jobIds: ['dblrpnt8ft8s738tlgcg', 'dblsnal8mdtc73d6pkmg', 'dblt471kbkrc73coc33g', 'dbltkdd8ft8s738toef0'],
    headlineMetric: '+0.0186 Δ⟨XX⟩',
    headlineUnit: 'staggered vs. synchronous XY8 on coupled edge (14,15); +0.4360 over IDLE at 4.0 μs',
    keyFindings: [
      'Four hardware campaigns totaling 663,552 physical shots: Pilot (110,592), Exp B 7-edge matched at T=4.0 μs (258,048), Exp C 8-offset timing sweep Δ ∈ {0..800} ns at T=8.0 μs (147,456), and Exp D held-out replication (147,456).',
      'Identifies protective stagger timing window at 80–240 ns on high-ZZ edge (14,15) (95% bootstrap CI [+0.0107, +0.0250], p < 0.0001).',
      'Across 42 paired multi-edge observations, STAG_XY8 vs. SYNC_XY8 yields Δ⟨XX⟩ = +0.0051 ± 0.0298 (non-inferiority p < 0.0001 vs. δ = -0.0200; P(Δ > 0) = 86.0%).',
    ],
    scopeBoundary:
      'The gain was seen on one coupler. The follow-up record (v5.3.1, Zenodo 23986321) found that identical circuits in different arms drift by 1.03–1.11 pp, that the timing did not transfer to ibm_fez (p = 0.218), and that a fixed stagger pooled over 17 settings gains +0.22 ± 0.18 pp. It also withdrew the 3.170 kHz coupling once given as the reason. Earlier unspaced YY numbers were retired as transpiler pulse-cancellation artifacts.',
    digests: [],
    replayTarget: {
      campaign: 'STAG-XY8-HERON-R2',
      doi: '10.5281/zenodo.23967473',
      backend: 'ibm_marrakesh',
    },
  },
  {
    id: 'tesseract-map-02',
    code: 'TESSERACT-MAP-02',
    title: '40-Qubit Commuting Fan-Out Algebraic Reduction & Layout Sensitivity',
    backends: ['ibm_marrakesh'],
    shots: 184_320,
    circuitsLabel: '90 PUBs (10 shuffled blocks × 9 compilation arms) × 2,048 shots',
    evidenceClass: 'HARDWARE_MEASURED',
    verdict: 'SUPPORTED',
    verdictSummary: '4.18× two-qubit gate reduction (163 → 39 CZs, 0 SWAPs); F_cl rises 0.0160 → 0.2150',
    doi: '10.5281/zenodo.24406426',
    doiUrl: 'https://doi.org/10.5281/zenodo.24406426',
    jobIds: ['dbto408n26qs739tnrj0'],
    headlineMetric: '163 → 39 CZs',
    headlineUnit: '4.18× CZ reduction (depth 213 → 66, 0 SWAPs); +14.27 pp over 79-CZ opt-3 (p_Holm = 4.6e-11)',
    keyFindings: [
      'Degree-2 commuting CX rewrite (fanout_degree_reducer.py) + heavy-hex chain embedding eliminates all SWAP routing overhead on 40-qubit fan-out circuits.',
      'Paired hardware contrasts on ibm_marrakesh: C5 - C2 (39 vs. 79 CZ at opt 3) = +14.27 pp (p_Holm = 4.6×10^-11); C4 - C3 (39 vs. 147 CZ at opt 1) = +12.47 pp (p_Holm = 8.4×10^-10).',
      'Calibration-aware greedy 39-CZ path beats median 39-CZ path by +10.54 pp (p_Holm = 6.2×10^-11) and stock Qiskit VF2Layout by +5.70 pp (p_Holm = 6.6×10^-9, opposite sign to FakeMarrakesh simulator).',
      'Virtual-Z A/A control (C5 - C4) confirms zero compiler artifact (-0.24 pp, p_Holm = 0.43).',
    ],
    scopeBoundary:
      'Evaluates compilation and layout sensitivity only (not quantum advantage). Follow-up TESSERACT-MAP-03 (Zenodo 24406525) four days later exposed unflagged q46 readout drift (35.0% vs. 1.1%), motivating in-job ECHO witness probes.',
    digests: [
      { label: 'prereg_lock_sha256', sha256: '5f4a04c45933e046c0fff0574a426fd3a876ec5f19d808d69514374c2f931f1f' },
      { label: 'staged_circuits.qpy', sha256: '409dc7365405ed20bde035683ae022a09778a1c58e186edd64fe5077154d7bf9' },
      { label: 'live_raw_counts.json', sha256: '957c1c94e8fa9c514ec0d515fe307c21e6aa9ee68cce19c769d463e9cf132270' },
    ],
    replayTarget: {
      campaign: 'TESSERACT-MAP-02',
      doi: '10.5281/zenodo.24406426',
      backend: 'ibm_marrakesh',
      qpySha256: '409dc7365405ed20bde035683ae022a09778a1c58e186edd64fe5077154d7bf9',
    },
  },
] as const

export const OSIRIS_V530_DATASET = {
  version: 'OSIRIS v5.3.0',
  doi: '10.5281/zenodo.23983003',
  doiUrl: 'https://doi.org/10.5281/zenodo.23983003',
  erratumDoi: '10.5281/zenodo.23986321',
  erratumDoiUrl: 'https://doi.org/10.5281/zenodo.23986321',
  publishedOn: '2026-11-05',
  title: 'Multi-Qubit Dynamical Decoupling, Mechanistic Pulse-Overlap Discrimination (E3–E4) & ZZ-Ramsey Crosstalk',
  summary:
    'Hardware dataset on ibm_fez and ibm_marrakesh: whether staggered XY8 gains transfer between couplers (E3), a Ramsey bound on static ZZ coupling, and a pulse-overlap test (E4: 72 ISA circuits, 73,728 shots). Read it with the v5.3.1 erratum, which withdrew the E4 and coupling claims and measured a 1.03–1.11 pp RMS drift between identical arms.',
  experiments: [
    {
      id: 'v530-e4',
      experiment: 'Experiment E4 — Pulse-Overlap Mechanistic Discrimination',
      backend: 'ibm_marrakesh',
      jobIds: ['dbm9ctu74qds73drs9j0'],
      isaCircuits: 72,
      shots: 73_728,
      verdict: 'SCOPED_NULL',
      resultSummary:
        '72 ISA circuits / 73,728 shots (23 s QPU). Both couplers fit a flat line (χ² p = 0.866 and 0.854), so the run decides nothing about pulse collisions. The v5.3.0 reading that it falsified them was withdrawn in v5.3.1 (Zenodo 23986321): the 9.5% step fraction was a ratio of two noise-sized values.',
      qpySha256: 'c28187c3378c4118df10b78a64ed3f8d307471b64d1a796f43bcf441d942643e',
      preregSha256: 'c96acbc1679abc9250d0a5b530bae50eab73093d14accce062c51f1a41d4abb7',
    },
    {
      id: 'v530-e3',
      experiment: 'Experiment E3 — Cross-Chip Stagger Transfer Test',
      backend: 'ibm_fez',
      jobIds: ['dbm86158ft8s738ucqi0', 'dbm00gd8mdtc73d6vjcg'],
      isaCircuits: 81,
      shots: 82_944,
      verdict: 'SCOPED_NULL',
      resultSummary:
        '81 ISA circuits / 82,944 shots on ibm_fez couplers (87,88), (61,62), (100,101) at 8 μs (following 216-circuit / 221,184-shot ibm_marrakesh pilot): ΔF_transfer = -0.803 ± 0.601 pp (p = 0.218, null; matched arms -0.25 pp). Timing tuned on one chip showed no advantage on another. The pilot gain was rescored from +0.651 pp to +0.038 pp in v5.3.1.',
      qpySha256: 'fa3e360abf23f41dad8fe321f05922be4c211964089d3395df7257421ec9d27b',
      preregSha256: '15595416c2469922cb807b4ba045de5860c86cd91a038d77046a7fbf2b1d2215',
    },
    {
      id: 'v530-zz-ramsey',
      experiment: 'ZZ-Ramsey Coupler Crosstalk Characterization',
      backend: 'ibm_marrakesh',
      jobIds: ['dbm8ni674qds73drr68g', 'dbm8q31kbkrc73cp2bng'],
      isaCircuits: null,
      shots: null,
      verdict: 'SCOPED_NULL',
      resultSummary:
        'Removed an artificial 1,166 kHz fit alias. The shift on (14,15) was Δf = 6.34 ± 6.93 kHz (0.91σ, p = 0.36), which bounds the static coupling to ζ ≤ 10 kHz (95%) without resolving one. The v5.3.0 claim of ζ = 3.170 kHz was withdrawn in v5.3.1.',
    },
  ] satisfies readonly V530ExperimentSlice[],
  digests: [
    { label: 'osiris_research_evidence_v5.3.0.zip', sha256: '76e474b8ee215a2ec616a165dfb75287ac2d5226d9947481ab32f70f02f49419' },
    { label: 'osiris_research_evidence_v5.3.0.tar.gz', sha256: '8a9c7f454068d8b97553d1535e4752e8eda3f16f96790ed4323156d94b489a03' },
    { label: 'SHA256SUMS.txt', sha256: 'c3fb0f743beed449d021e428f070704d48ab1def958f2e38ebc31c7f9d2fe734' },
    { label: 'analysis_exp_e4.json', sha256: '39c3fdbb799d91eecec9fc636931a21175eb79e9613a45db028a1fae3744d146' },
    { label: 'analysis_zz_ramsey_14_15.json', sha256: '44120274e68d4fed41fbb8119f323117df4ae038c015c31945b4ea43c69348a5' },
  ] satisfies readonly Sha256Artifact[],
  replayTarget: {
    campaign: 'OSIRIS v5.3.0',
    doi: '10.5281/zenodo.23983003',
    backend: 'ibm_marrakesh',
  } satisfies ReplayLinkSpec,
} as const

export const ZENODO_DEPOSITS: readonly ZenodoDeposit[] = [
  {
    recordId: '25505116',
    doi: '10.5281/zenodo.25505116',
    doiUrl: 'https://doi.org/10.5281/zenodo.25505116',
    versionLabel: 'Toric loop',
    publishedOn: '2026-12-21',
    category: 'hardware',
    title: 'Logical-loop interference on a 19-qubit toric-code circuit',
    scopeNote: 'Hardware contrast not resolved; the simulator effect did not appear.',
  },
  {
    recordId: '25505106',
    doi: '10.5281/zenodo.25505106',
    doiUrl: 'https://doi.org/10.5281/zenodo.25505106',
    versionLabel: 'Kicked Ising v2',
    publishedOn: '2026-12-21',
    category: 'hardware',
    title: 'Operator sectors in a kicked Ising chain',
    scopeNote: 'Difference seen in simulation, not resolved on hardware. Version 1 was simulation only.',
  },
  {
    recordId: '25181946',
    doi: '10.5281/zenodo.25181946',
    doiUrl: 'https://doi.org/10.5281/zenodo.25181946',
    versionLabel: 'Campaigns A and B',
    publishedOn: '2026-12-14',
    category: 'hardware',
    title: 'Spanning-tree GHZ preparation and a distance-7 repetition code on Heron r2',
    scopeNote: '212,992 shots on ibm_kingston for the code; GHZ comparison on three chips.',
  },
  {
    recordId: '24988612',
    doi: '10.5281/zenodo.24988612',
    doiUrl: 'https://doi.org/10.5281/zenodo.24988612',
    versionLabel: 'ECHO-FEZ-CONFIRM',
    publishedOn: '2026-12-08',
    category: 'hardware',
    title: 'A 16-CZ echo probe against fresh calibration data for ranking qubits',
    scopeNote: 'Preregistered, six sessions. Supported by the locked rule; a t interval includes zero.',
  },
  {
    recordId: '24525501',
    doi: '10.5281/zenodo.24525501',
    doiUrl: 'https://doi.org/10.5281/zenodo.24525501',
    versionLabel: 'BT2T-003',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: 'Single-plaquette 2T lattice gauge dynamics in five qubits on ibm_fez',
    scopeNote: 'Structured circuit against a 2,727-CZ generic one, with two calibration windows.',
  },
  {
    recordId: '24486931',
    doi: '10.5281/zenodo.24486931',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486931',
    versionLabel: 'WP2-27Q',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: 'Split-sample optimal transport for 27-qubit stability benchmarks',
    scopeNote: 'Finds no special stability at the golden-ratio angle.',
  },
  {
    recordId: '24426216',
    doi: '10.5281/zenodo.24426216',
    doiUrl: 'https://doi.org/10.5281/zenodo.24426216',
    versionLabel: 'XTOP-005',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'Decoupling, not error detection, protects an idle register',
    scopeNote: 'Preregistered on ibm_marrakesh; the published noise model predicted the opposite.',
  },
  {
    recordId: '24420902',
    doi: '10.5281/zenodo.24420902',
    doiUrl: 'https://doi.org/10.5281/zenodo.24420902',
    versionLabel: 'RO-06 and RO-07',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'Readout faults on three Heron r2 processors are rare and intermittent',
    scopeNote: '27 jobs; faults persist for tens of minutes while published figures stay the same.',
  },
  {
    recordId: '24407875',
    doi: '10.5281/zenodo.24407875',
    doiUrl: 'https://doi.org/10.5281/zenodo.24407875',
    versionLabel: 'TMAP-05',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'Qubit-selection rules do not hold their ranking for ninety minutes',
    scopeNote: 'The preregistered conclusion was not supported.',
  },
  {
    recordId: '24407001',
    doi: '10.5281/zenodo.24407001',
    doiUrl: 'https://doi.org/10.5281/zenodo.24407001',
    versionLabel: 'TMAP-04',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'A per-job readout probe on three processors',
    scopeNote: 'Helped on one of three; does not generalise.',
  },
  {
    recordId: '24406525',
    doi: '10.5281/zenodo.24406525',
    doiUrl: 'https://doi.org/10.5281/zenodo.24406525',
    versionLabel: 'TMAP-03',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'Four days later, the best qubits were the worst',
    scopeNote: 'Replication that reversed TMAP-02’s layout effect.',
  },
  {
    recordId: '24406435',
    doi: '10.5281/zenodo.24406435',
    doiUrl: 'https://doi.org/10.5281/zenodo.24406435',
    versionLabel: 'CN-01',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: 'No evidence of correlated dephasing across ten couplers',
    scopeNote: 'Bounds fast correlated dephasing at about 1 pp on ibm_marrakesh.',
  },
  {
    recordId: '23977106',
    doi: '10.5281/zenodo.23977106',
    doiUrl: 'https://doi.org/10.5281/zenodo.23977106',
    versionLabel: 'W₂ erratum',
    publishedOn: '2026-11-05',
    category: 'forensic-errata',
    title: 'Erratum for the “black hole information” record 18450505',
    scopeNote: 'The metric was misidentified and inverted; the claim is withdrawn.',
  },
  {
    recordId: '23247072',
    doi: '10.5281/zenodo.23247072',
    doiUrl: 'https://doi.org/10.5281/zenodo.23247072',
    versionLabel: 'Console erratum',
    publishedOn: '2026-10-09',
    category: 'forensic-errata',
    title: 'Six defects in how the research console reported itself',
    scopeNote: 'Found and corrected in v4.5.1.',
  },
  {
    recordId: '23238294',
    doi: '10.5281/zenodo.23238294',
    doiUrl: 'https://doi.org/10.5281/zenodo.23238294',
    versionLabel: 'QEC-REPL-1',
    publishedOn: '2026-10-08',
    category: 'theory-qec',
    title: 'Re-decoding Google’s 2022 surface-code data',
    scopeNote: 'Mixed: the distance-5 benefit depends on the decoder.',
  },
  {
    recordId: '23087849',
    doi: '10.5281/zenodo.23087849',
    doiUrl: 'https://doi.org/10.5281/zenodo.23087849',
    versionLabel: 'E1 and E2',
    publishedOn: '2026-10-01',
    category: 'dataset',
    title: 'Evolved against staggered decoupling, and GHZ scaling to 20 qubits',
    scopeNote: 'No gain from evolved sequences on ibm_fez or ibm_marrakesh.',
  },
  {
    recordId: '22855102',
    doi: '10.5281/zenodo.22855102',
    doiUrl: 'https://doi.org/10.5281/zenodo.22855102',
    versionLabel: 'September controls',
    publishedOn: '2026-09-20',
    category: 'dataset',
    title: 'Controlled tests of the tetrahedral phase correction',
    scopeNote: 'Refutes the correction; staggered XY4 was the best sequence tested.',
  },
  {
    recordId: '24531362',
    doi: '10.5281/zenodo.24531362',
    doiUrl: 'https://doi.org/10.5281/zenodo.24531362',
    versionLabel: 'REP5-FEZ / BT2T-004',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: 'Distance-5 Repetition Scaling (Λ_3→5 = 2.12 mean, 2.83 peak) & Soft-Drift MWPM on ibm_fez',
    scopeNote: 'Job dc3bmlinj2vs73di19s0 (36,864 shots); single calibration window — replication queued.',
    replayTarget: {
      campaign: 'REP5-FEZ / BT2T-004',
      doi: '10.5281/zenodo.24531362',
      backend: 'ibm_fez',
    },
  },
  {
    recordId: '24520723',
    doi: '10.5281/zenodo.24520723',
    doiUrl: 'https://doi.org/10.5281/zenodo.24520723',
    versionLabel: 'BT2T-001-FEZ',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: 'Binary Tetrahedral 2T ⊂ SU(2) Structured 72-CZ Inversion vs. Generic Synthesis (+46.8 pp on ibm_fez)',
    scopeNote: 'Job dc2ee3uq4uuc73a56o6g; raw 0.534 vs. 0.066 generic synthesis; H3 (SPAM) refuted by 14.9× q24 drift.',
    replayTarget: {
      campaign: 'BT2T-001-FEZ',
      doi: '10.5281/zenodo.24520723',
      backend: 'ibm_fez',
    },
  },
  {
    recordId: '24486962',
    doi: '10.5281/zenodo.24486962',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486962',
    versionLabel: 'osiris-qdecode v1.1.0',
    publishedOn: '2026-11-23',
    category: 'forensic-errata',
    title: 'Wire-Level BitArray Deserialization Audit & Finite-Shot Entropy Normalization Across 59 IBM Jobs (1,524,640 Shots)',
    scopeNote: 'Resolves 128-byte NumPy .npy header shift across 50 SamplerV2 payloads (624,640 shots) + 9 workload archives.',
    sha256: 'c32697cc9b91d909cf4080c622a980aef48cfd6d447f2de9b3aa561b6b1741aa',
    artifactLabel: 'reproducibility_capsule.json (RFC 8785)',
    replayTarget: {
      campaign: 'osiris-qdecode v1.1.0',
      doi: '10.5281/zenodo.24486962',
      pcid: 'c32697cc9b91d909cf4080c622a980aef48cfd6d447f2de9b3aa561b6b1741aa',
    },
  },
  {
    recordId: '24486953',
    doi: '10.5281/zenodo.24486953',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486953',
    versionLabel: 'OSIRIS-HP-004 v2.1',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: '8-Qubit 9-Basis Joint Stabilizer Entanglement Witnesses Across ibm_marrakesh & ibm_fez (585,728 Shots)',
    scopeNote: 'Canonical v2.1 deposit (Concept DOI 10.5281/zenodo.24285576; v2.0 DOI 10.5281/zenodo.24287505).',
    sha256: '02e73a4687290470dc575c7f1878cfc895b76243de76bb36fbf083f0a63d5fda',
    artifactLabel: 'hp004b_fez_results.json',
    replayTarget: {
      campaign: 'OSIRIS-HP-004 / HP-004B',
      doi: '10.5281/zenodo.24486953',
      backend: 'ibm_fez',
      qpySha256: '6d7e5a6d17a002b5551eba35fb99b29661044477a9f6b91fb9dc51376a3025d9',
    },
  },
  {
    recordId: '24486942',
    doi: '10.5281/zenodo.24486942',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486942',
    versionLabel: 'XTOP-006 / 006B',
    publishedOn: '2026-11-23',
    category: 'hardware',
    title: 'Non-Clifford Trajectory Certification Over Dephased Controls on ibm_fez (+22.8 pp, p_Holm = 1.2e-3)',
    scopeNote: '184,320 shots across jobs dc1tqaanj2vs73dfrt40 and dc23ouqnj2vs73dg3bog.',
    replayTarget: {
      campaign: 'XTOP-006 / 006B',
      doi: '10.5281/zenodo.24486942',
      backend: 'ibm_fez',
    },
  },
  {
    recordId: '24486938',
    doi: '10.5281/zenodo.24486938',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486938',
    versionLabel: '2BGA-qLDPC v1.0',
    publishedOn: '2026-11-23',
    category: 'theory-qec',
    title: 'Frobenius Left-Right Rank Duality & 16 Non-Abelian Odd-k 2BGA CSS qLDPC Codes Under BP+OSD-CS',
    scopeNote: 'Exhaustive survey of 6,480 unquotiented non-abelian group-algebra pairs (d ≥ 4) + ADV-1 audit.',
  },
  {
    recordId: '24486928',
    doi: '10.5281/zenodo.24486928',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486928',
    versionLabel: 'Heron-Cal-Synthesis',
    publishedOn: '2026-11-23',
    category: 'dataset',
    title: '42-Job Unified Heron r2 Calibration-Staleness Synthesis (1,851,392 Shots Across Three Processors)',
    scopeNote: 'Establishes the calibration window — not shot count alone — as the primary unit of QPU inference.',
    replayTarget: {
      campaign: 'Heron-Cal-Synthesis',
      doi: '10.5281/zenodo.24486928',
      backend: 'ibm_fez',
    },
  },
  {
    recordId: '24424726',
    doi: '10.5281/zenodo.24424726',
    doiUrl: 'https://doi.org/10.5281/zenodo.24424726',
    versionLabel: 'OSIRIS-QEC-002 v1.1.1',
    publishedOn: '2026-11-21',
    category: 'theory-qec',
    title: '[[16,2,4]] Toroidal Wen-Plaquette Feed-Forward State Preparation Compiled via pytket for Quantinuum H2-1',
    scopeNote: 'Offline ISA compilation (32 ZZPhase, depth 19, 4 recycled ancillas); explicitly marked HARDWARE-UNVALIDATED.',
    sha256: '02d5cb72849f9b473c022e68023486fdecc8c9f7fc3da9a9a9299c3482f31062',
    artifactLabel: 'H2-1 compiled ISA manifest',
    replayTarget: {
      campaign: 'OSIRIS-QEC-002 v1.1.1',
      doi: '10.5281/zenodo.24424726',
      pcid: '02d5cb72849f9b473c022e68023486fdecc8c9f7fc3da9a9a9299c3482f31062',
    },
  },
  {
    recordId: '24406426',
    doi: '10.5281/zenodo.24406426',
    doiUrl: 'https://doi.org/10.5281/zenodo.24406426',
    versionLabel: 'TESSERACT-MAP-02',
    publishedOn: '2026-11-20',
    category: 'hardware',
    title: '40-Qubit Commuting Fan-Out CZ Reduction (163 → 39 CZs) & Layout Sensitivity on ibm_marrakesh (184,320 Shots)',
    scopeNote: 'Job dbto408n26qs739tnrj0; paired with TMAP-03..05 and RO-06/07 readout-drift series.',
    sha256: '409dc7365405ed20bde035683ae022a09778a1c58e186edd64fe5077154d7bf9',
    artifactLabel: 'tmap02 staged QPY',
    replayTarget: {
      campaign: 'TESSERACT-MAP-02',
      doi: '10.5281/zenodo.24406426',
      backend: 'ibm_marrakesh',
      qpySha256: '409dc7365405ed20bde035683ae022a09778a1c58e186edd64fe5077154d7bf9',
    },
  },
  {
    recordId: '24293756',
    doi: '10.5281/zenodo.24293756',
    doiUrl: 'https://doi.org/10.5281/zenodo.24293756',
    versionLabel: 'OSIRIS-QEC-001 v1.0',
    publishedOn: '2026-11-16',
    category: 'hardware',
    title: 'Multi-Round Syndrome-Cycle Scaling (d ∈ {3,5,7}, R ∈ {1..7}) on ibm_fez (393,216 Shots)',
    scopeNote: '3.75× Z-sector & 8.69× X-sector suppression at R=7; QEC-H3 reported PARTIAL without postselection.',
    sha256: '357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056',
    artifactLabel: 'qec001_fez_staged_circuits.qpy',
    replayTarget: {
      campaign: 'OSIRIS-QEC-001',
      doi: '10.5281/zenodo.24293756',
      backend: 'ibm_fez',
      qpySha256: '357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056',
    },
  },
  {
    recordId: '24082031',
    doi: '10.5281/zenodo.24082031',
    doiUrl: 'https://doi.org/10.5281/zenodo.24082031',
    versionLabel: 'osiris-cli snapshot',
    publishedOn: '2026-11-09',
    category: 'software',
    title: 'osiris-cli: Local-First Governed AI & Preregistered Quantum Research Console',
    scopeNote: 'L0–L8 runtime pipeline, SYS-024 Claims Firewall, SYS-025 AST Firewall, and NCLM speaking gate.',
  },
  {
    recordId: '23991499',
    doi: '10.5281/zenodo.23991499',
    doiUrl: 'https://doi.org/10.5281/zenodo.23991499',
    versionLabel: 'OSIRIS v6.0',
    publishedOn: '2026-11-06',
    category: 'software',
    title: 'OSIRIS v6.0 Sovereign Runtime & Verification Architecture Snapshot',
    scopeNote: 'Unified runtime release archive indexed on quantumosiris.com.',
  },
  {
    recordId: '23986321',
    doi: '10.5281/zenodo.23986321',
    doiUrl: 'https://doi.org/10.5281/zenodo.23986321',
    versionLabel: 'OSIRIS v5.3.1 Erratum',
    publishedOn: '2026-11-05',
    category: 'forensic-errata',
    title: 'Formal Calibration-Drift Erratum & 1.03–1.11 pp RMS Hardware A/A Noise Floor',
    scopeNote: 'Scopes v5.3.0 multi-qubit DD interpretation against empirical inter-block calibration drift.',
  },
  {
    recordId: '23983003',
    doi: '10.5281/zenodo.23983003',
    doiUrl: 'https://doi.org/10.5281/zenodo.23983003',
    versionLabel: 'OSIRIS v5.3.0 Dataset',
    publishedOn: '2026-11-05',
    category: 'dataset',
    title: 'Multi-Qubit Dynamical Decoupling (E3–E4) & ZZ-Ramsey Crosstalk Characterizations on ibm_fez & ibm_marrakesh',
    scopeNote: 'E4 (72 ISA circuits, 73,728 shots, ibm_marrakesh), E3 (81 circuits, 82,944 shots, ibm_fez), ZZ-Ramsey.',
    sha256: '76e474b8ee215a2ec616a165dfb75287ac2d5226d9947481ab32f70f02f49419',
    artifactLabel: 'osiris_research_evidence_v5.3.0.zip',
    replayTarget: {
      campaign: 'OSIRIS v5.3.0',
      doi: '10.5281/zenodo.23983003',
      backend: 'ibm_marrakesh',
    },
  },
  {
    recordId: '23967473',
    doi: '10.5281/zenodo.23967473',
    doiUrl: 'https://doi.org/10.5281/zenodo.23967473',
    versionLabel: 'Heron R2 Staggered XY8',
    publishedOn: '2026-11-04',
    category: 'hardware',
    title: 'Staggered XY8 Dynamical Decoupling Validation on 156Q ibm_marrakesh (648 Circuits, 663,552 Shots)',
    scopeNote: '4 hardware jobs establishing +0.0186 Δ⟨XX⟩ on coupled edge (14,15) in the 80–240 ns stagger window.',
    replayTarget: {
      campaign: 'STAG-XY8-HERON-R2',
      doi: '10.5281/zenodo.23967473',
      backend: 'ibm_marrakesh',
    },
  },
  {
    recordId: '23305204',
    doi: '10.5281/zenodo.23305204',
    doiUrl: 'https://doi.org/10.5281/zenodo.23305204',
    versionLabel: 'osiris-cybercontext',
    publishedOn: '2026-10-11',
    category: 'software',
    title: 'osiris-cybercontext: Deterministic Context Engineering & BEIR Retrieval Evaluation Workbench',
    scopeNote: 'Concept/release DOI; v0.4.0 adds SSH Ed25519 (SSHSIG) capsules and Pyserini-parity SciFact BM25.',
  },
  {
    recordId: '23257201',
    doi: '10.5281/zenodo.23257201',
    doiUrl: 'https://doi.org/10.5281/zenodo.23257201',
    versionLabel: 'OSIRIS v4.5.3',
    publishedOn: '2026-10-09',
    category: 'software',
    title: 'OSIRIS v4.5.3: Concurrent Exchange-Ledger Fork Fix & Deterministic Test Hardening',
    scopeNote: 'Git tag v4.5.3 @ 36d9948f in osiris-cli (761 passed, 2 skipped).',
  },
  {
    recordId: '23254242',
    doi: '10.5281/zenodo.23254242',
    doiUrl: 'https://doi.org/10.5281/zenodo.23254242',
    versionLabel: 'dnalang-core v0.4.0',
    publishedOn: '2026-10-09',
    category: 'software',
    title: 'dnalang-core 0.4.0: Declarative Quantum Circuit Families, OpenQASM 3 Lowering & JCS Run Ledger',
    scopeNote: 'Apache-2.0 Python compiler package with 20,000-program Qiskit/OpenQASM 3 differential conformance.',
  },
  {
    recordId: '23237123',
    doi: '10.5281/zenodo.23237123',
    doiUrl: 'https://doi.org/10.5281/zenodo.23237123',
    versionLabel: 'OSIRIS v4.5.0',
    publishedOn: '2026-10-08',
    category: 'software',
    title: 'OSIRIS v4.5.0: NCLM-1 Living Core Integration, Secret-Hygiene Guardrails & Mentor Routing',
    scopeNote: 'Git tag v4.5.0 @ de42676e in osiris-cli (surfaced directly here; omitted from legacy static index).',
  },
  {
    recordId: '23213023',
    doi: '10.5281/zenodo.23213023',
    doiUrl: 'https://doi.org/10.5281/zenodo.23213023',
    versionLabel: 'Erratum: 136-Bit Gap',
    publishedOn: '2026-10-07',
    category: 'forensic-errata',
    title: 'Self-Correction: Reclassifying the "136-Bit Negentropy Gap" (Record 19656600) as a Finite-Shot Sampling-Ceiling Artifact',
    scopeNote: 'Proves log2(K) saturation at K = 4,096–100,000 shots accounts for the apparent entropy deficit.',
  },
  {
    recordId: '22980007',
    doi: '10.5281/zenodo.22980007',
    doiUrl: 'https://doi.org/10.5281/zenodo.22980007',
    versionLabel: 'osiris-governance v0.2.0',
    publishedOn: '2026-09-29',
    category: 'software',
    title: 'osiris-governance: Capability-Governed Execution, RFC 8785 Canonical JSON & Ed25519 Closure Packs',
    scopeNote: 'Separates probabilistic model proposals from deterministic policy authorization.',
  },
  {
    recordId: '22870279',
    doi: '10.5281/zenodo.22870279',
    doiUrl: 'https://doi.org/10.5281/zenodo.22870279',
    versionLabel: 'Erratum: 40Q Tesseract',
    publishedOn: '2026-09-21',
    category: 'forensic-errata',
    title: 'Adversarial Replication & Formal Retraction of the "1,000,000×" 40-Qubit Claim on ibm_kingston',
    scopeNote: 'Preregistered replication refuting early 2026 uncontrolled benchmark claims.',
  },
  {
    recordId: '22862567',
    doi: '10.5281/zenodo.22862567',
    doiUrl: 'https://doi.org/10.5281/zenodo.22862567',
    versionLabel: 'dnalang + organism_sim + bridge',
    publishedOn: '2026-09-25',
    category: 'software',
    title: 'dna::}{::lang Core Stack, XCS Organism Simulator & Closed-Loop DD Search Bridge',
    scopeNote: 'Foundational Apache-2.0 release with pre-registered simulator PASS/FAIL scorecards.',
  },
] as const

export const PROVENANCE_VERIFICATION_NOTES = {
  canonicalProfile: 'OSIRIS-CANONICAL-JSON-V1 (RFC 8785 JCS strict subset)',
  rules: [
    'UTF-8 encoding without BOM; object keys restricted to printable ASCII and sorted lexicographically by code unit.',
    'Zero insignificant whitespace; strings NFC-normalized with Unicode bidirectional control characters rejected.',
    'IEEE-754 floating-point numbers are refused at serialization time — measurements use scaled safe integers or exact decimal strings so Python, Node.js, and Kotlin produce identical bytes.',
    'Content digests carry an explicit "sha256:<64-hex>" prefix; ledger entries chain via H(n) = SHA-256(JCS(entry_without_hash) || H(n-1)).',
    'SYS-021 binds semantic circuit identity LCID = SHA256(RFC8785(A_L)) to physical execution identity PCID = SHA256(RFC8785(A_P)) over backend, ISA, QPY SHA-256, and shot count.',
  ],
  cliCommands: [
    {
      label: 'Verify Zenodo / paper bundle digests',
      command: 'sha256sum -c SHA256SUMS.txt',
    },
    {
      label: 'Verify DNA-Lang JCS v3 run ledger & LCID golden vectors',
      command: 'dnalang verify-ledger runs.jsonl && python scripts/verify_lcid_golden.py',
    },
    {
      label: 'Verify Ed25519 signed claim closure pack (osiris-governance)',
      command: 'python scripts/closure_pack.py verify <PACK_DIR> --public-key <KEY.pub.pem>',
    },
    {
      label: 'Re-decode raw IBM Quantum BitArray payloads with zero-TVD parity check',
      command: 'python -m osiris_cli.qdecode --compare-legacy data/raw_jobs/',
    },
  ],
} as const

export const FORENSIC_AUDITS: readonly ForensicAuditRecord[] = [
  {
    id: 'aeterna-porta-audit',
    code: 'C-000124 / NB-09 · NB-12',
    title: 'AETERNA-PORTA Simulator & Fabrication Falsification Audit',
    verdict: 'FALSIFIED_QUARANTINED',
    shotsInspected: null,
    sourcePath: 'osiris-cli/docs/phase2/AETERNA_METHODS_AUDIT_AND_REPAIR.md · COR-2026-10-27-PCRB-001',
    defectMechanism:
      'Forensic audit of three legacy scripts in aeterna-porta-v2: (1) Nighthawk circuit sampled a 1.0 GHz drive at integer 1 ns steps (phase = 2π·step, |angle| ≤ 2.57e-15 rad), causing Qiskit opt_level=3 to compile all 100 Floquet rz gates to 0 instructions alongside int(1.25)==1 floor truncation and 130 > 120 qubit overflow; (2) IGNITION imported no quantum SDK, slept 5.5 s, and emitted hardcoded phi_estimation = 0.782; (3) SWEEP normalized Shannon entropy by log2(unique_shots), forcing Φ̂ = 1.000 on pure noise.',
    recoveredOrScopedOutcome:
      'All three legacy scripts are permanently quarantined with SHA-256 tombstones; synthetic PCRB ledger rows were reclassified from MEASURED to SIMULATED (COR-2026-10-27-PCRB-001 @ 352e1cc, validated against closure fixture C-000125); SYS-024 blocks wormhole/τ-phase/θ_lock constants from positive assertion.',
    digests: [
      { label: 'aeterna_porta_v2_ibm_nighthawk_circuit.py', sha256: 'bc1c4cdce676ab23883b724147cd21387c2b2c8e2390fb346a17916f40184eb2' },
      { label: 'deploy_aeterna_porta_v2_IGNITION.py (quarantined)', sha256: '5700a3fbf7bc94b3348be9151675fad0deaa9c48721fb8d1836664641161f530' },
      { label: 'deploy_aeterna_porta_v2_SWEEP.py', sha256: 'eb1174ba55a620e9a4100298899e822c625b8153bf520b572914b1a3fb2be1a8' },
    ],
  },
  {
    id: 'bitarray-50-payload-audit',
    code: 'OSIRIS-QDECODE (50 Payloads · 624,640 Shots)',
    title: 'IBM Quantum SamplerV2 BitArray .npy Header Forensic Audit & GHZ Recovery',
    verdict: 'ARTIFACT_RESOLVED',
    shotsInspected: 624_640,
    doi: '10.5281/zenodo.24486962',
    doiUrl: 'https://doi.org/10.5281/zenodo.24486962',
    sourcePath: 'osiris-cli/osiris_cli/{qdecode.py,qscore.py} · data/raw_jobs/job-*-result.json',
    defectMechanism:
      'Qiskit SamplerV2 serializes BitArray payloads via base64(zlib(np.save(array))) with a 128-byte "\\x93NUMPY" header. Legacy raw np.frombuffer parsing ingested those 128 header bytes as fake bitstrings, truncated 128 trailing payload bytes, misaligned multi-byte register strides (128 mod B ≠ 0), and induced a synthetic 0.0625 floor artifact (median TVD 0.0664 across PrimitiveResult slices; Executor v0.2 little-endian bit-reversal reached median TVD 0.3544).',
    recoveredOrScopedOutcome:
      'Proper np.load(BytesIO(zlib.decompress(...))) + endianness normalization across the 50 archived SamplerV2 payloads (624,640 shots; 1,524,640 shots across the full 59-job corpus) achieved 0.0000 TVD parity with Qiskit RuntimeDecoder, recovering 93.03% mean 5-qubit GHZ population across 6 runs (24,576 shots) and separating genuine 4-qubit GHZ 81-basis tomography entanglement (F_GHZ = 0.6650 > 0.50 on job d45iqsen7jjs73bsml20) from dephased classical population states (F_GHZ = 0.3726–0.4189 < 0.50).',
    digests: [
      { label: 'reproducibility_capsule.json (RFC 8785)', sha256: 'c32697cc9b91d909cf4080c622a980aef48cfd6d447f2de9b3aa561b6b1741aa' },
      { label: 'HARDWARE_PROVENANCE_MANIFEST.json', sha256: '5b541cb3889a4b517dbacb01fe3ae0be441ac826e9707758d4859f6ce52d4c1d' },
      { label: 'osiris_cli/qdecode.py', sha256: 'b56f7d0cdfdebf77d4edad2cdeaed136b5a4632f469bbfad84ebd5a6e353c84a' },
    ],
    replayTarget: {
      campaign: 'osiris-qdecode v1.1.0',
      doi: '10.5281/zenodo.24486962',
      pcid: 'c32697cc9b91d909cf4080c622a980aef48cfd6d447f2de9b3aa561b6b1741aa',
    },
  },
  {
    id: 'echo-split-window-null',
    code: 'OSIRIS-ECHO (Pilot Windows 1–2)',
    title: 'In-Job Readout/Coupler Drift Ranking Split Decision on ibm_fez (Pilot, Superseded)',
    verdict: 'SCOPED_NULL',
    shotsInspected: null,
    doi: '10.5281/zenodo.24524910',
    doiUrl: 'https://doi.org/10.5281/zenodo.24524910',
    sourcePath: 'osiris-cli/experiments/echo_fez_staged (QPY sha256: 538af9be…)',
    defectMechanism:
      'Window 1 (job dc35e35s2omc738cvcug) yielded ρ_echo = 0.721 vs. ρ_cal = 0.782 (Δρ = -0.061, refuted in-window), whereas Window 2 inside BT2T-003 (job dc38nreq4uuc73a6g0k0) yielded ρ_echo = 0.948 vs. ρ_cal = 0.455 (Δρ = +0.494).',
    recoveredOrScopedOutcome:
      'Logged as UNRESOLVED (two-window mean Δρ = +0.217 with opposite signs). Both pilot windows are excluded from the confirmatory test, which has since run (Zenodo 24988612): six sessions, mean Δρ = +0.141, supported by the locked rule, with a t interval that includes zero.',
    digests: [],
  },
  {
    id: 'early-2026-errata-pack',
    code: 'ERRATA-22870279 · 23213023 · 23977105',
    title: 'Published Retractions of Pre-Firewall Advantage, Negentropy & τ-Phase Claims',
    verdict: 'RETRACTED_ERRATUM',
    shotsInspected: null,
    doi: '10.5281/zenodo.22870279',
    doiUrl: 'https://doi.org/10.5281/zenodo.22870279',
    sourcePath: 'osiris-research-archive/zenodo_record_erratum_18450505.json · records.json',
    defectMechanism:
      'Early Dec 2025 – Apr 2026 exploratory deposits lacked equal-shot controls, readout-drift attribution, and finite-shot entropy bounds (e.g., 136-bit negentropy gap caused by K-shot sampling ceiling; 12-qubit XEB classically simulable).',
    recoveredOrScopedOutcome:
      'Published permanent Zenodo errata (22855102, 22870279, 23213023, 23977105) rather than deleting history, and codified pre-submission SHA-locked QPY manifests, equal-shot controls, and calibration-window inference rules.',
    digests: [],
  },
] as const

export const GOVERNANCE_PIPELINE: readonly GovernanceStage[] = [
  {
    stage: 'L0',
    name: 'Intake',
    modules: 'living.py · paste_learning.py · session_state.py',
    invariant: 'Bounded input capture, automatic secret/env redaction, deterministic session state initialization.',
  },
  {
    stage: 'L1',
    name: 'Intent',
    modules: 'intent_router.py · osiris_termux_console.py',
    invariant: 'Deterministic risk classification (LOW | MEDIUM | HIGH | CRITICAL) with zero LLM authority.',
  },
  {
    stage: 'L2',
    name: 'Orchestrate',
    modules: 'sprint_manager.py · BudgetMeter · skills_runtime.py',
    invariant: 'Token/QPU quota metering (usage_remaining_seconds ≥ 25) and explicit operator confirmation gates.',
  },
  {
    stage: 'L3',
    name: 'Claims Firewall',
    controlId: 'SYS-024',
    modules: 'claims.py · knowledge.py · research.py',
    invariant:
      'Pre-generation verdict check blocking REFUTED, ARTIFACT, or NOT_MEASURED constants (θ_lock, Φ, τ_0=46 μs, XEB advantage) from positive assertion.',
  },
  {
    stage: 'L4',
    name: 'Propose',
    modules: 'providers/ · code_agent.py',
    invariant: 'Untrusted model/evolutionary proposal generation with preflight backend & model-tag verification.',
  },
  {
    stage: 'L5',
    name: 'AST Firewall',
    controlId: 'SYS-025',
    modules: 'orchestration/ast_firewall.py · payload_gate.py · physics_checks.py',
    invariant:
      'Fail-closed static ast.parse policy gate rejecting exec/eval/compile/__import__/subprocess/os.system and stub bodies (documented as static AST gate, not OS kernel sandbox).',
  },
  {
    stage: 'L6',
    name: 'Benchmark',
    modules: 'osiris_bench.py · protege.py · retrieval/',
    invariant: 'Deterministic harness evaluation against pre-registered pass/fail thresholds and A/A controls.',
  },
  {
    stage: 'L7',
    name: 'Promote',
    modules: 'living.py (Osiris.gate) · audit_mentor_reply',
    invariant: 'Distillation & promotion eligibility gate (held-out slices strictly excluded from training updates).',
  },
  {
    stage: 'L8',
    name: 'Ledger',
    modules: 'genome_ledger.py · JCSLedger v3 · pqc_enclave.py',
    invariant:
      'Append-only RFC 8785 SHA-256 hash-chained receipts recording SUPPORTED, PARTIAL, NULL, REFUTED, and ARTIFACT outcomes as first-class records.',
  },
] as const

export const RUNTIME_PILLARS: readonly RuntimePillar[] = [
  {
    id: 'osiris-governed-runtime',
    domain: 'agent-runtime',
    title: 'OSIRIS Governed Agent Runtime & Edge Substrate',
    subtitle: 'osiris-cli · osiris-governance · osiris-edge-bridge',
    canonicalRepos: [
      'quantum-osiris/osiris-cli',
      'quantum-osiris/osiris-governance',
      'quantum-osiris/osiris-edge-bridge',
    ],
    doi: '10.5281/zenodo.24082031',
    doiUrl: 'https://doi.org/10.5281/zenodo.24082031',
    statusBadge: 'Production Local-First · 316+ Gov Tests',
    architecturePoints: [
      'osiris-cli enforces the L0–L8 control loop, SYS-024 Claims Firewall, SYS-025 AST Firewall, and wire-level qdecode/qscore QPU audit tooling.',
      'osiris-governance (Zenodo 22980007) implements OSIRIS-CANONICAL-JSON-V1 (RFC 8785), Ed25519 capability grants, closure packs, and ExternalVerifier MEASURED vs. SIMULATED sealing.',
      'The Android app and keyboard ship from quantum-osiris/horus; osiris-edge-bridge provides loopback Ed25519 pairing.',
    ],
    verificationBoundary:
      'Models propose; deterministic Python/Kotlin/TypeScript code authorizes, executes, and records. Loopback/explicit pairing only — never unrestricted remote shell access.',
  },
  {
    id: 'osiris-cybercontext',
    domain: 'retrieval-eval',
    title: 'osiris-cybercontext Retrieval & Replay Workbench',
    subtitle: 'BEIR Evaluation (SciFact · NFCorpus · CQADupStack) & Deterministic Capsules',
    canonicalRepos: ['devinphillipdavis/osiris-cybercontext'],
    doi: '10.5281/zenodo.23305204',
    doiUrl: 'https://doi.org/10.5281/zenodo.23305204',
    statusBadge: 'v0.4.0 · SSHSIG Signed Capsules',
    architecturePoints: [
      'Packages Hugging Face MTEB/BEIR corpus acquisition (SciFact, NFCorpus, CQADupStack) with deterministic replay capsules (manifest.json, events.jsonl, query_metrics.jsonl → EXACT_MATCH).',
      'End-to-end verified real retrieval (workbench.cli run-real) on BEIR SciFact (300 judged test queries): stdlib Okapi BM25 (k1=0.9, b=0.4) reaches NDCG@10 = 0.6789, MRR@10 = 0.6457 (--analyzer lucene-english, 300/300 query parity with Pyserini 2.4.0) and 0.6588 (--analyzer simple).',
      'v0.4.0 adds pure-Python RFC 8032 SSH Ed25519 (SSHSIG) verification across capsule, SQLite hash-chain checkpoint, and REMOTE_DISPATCH budget-grant namespaces.',
    ],
    verificationBoundary:
      'ERRATA.md explicitly separates simulated default harness runs (e.g., v0.3.0 EXP-OLMO3-BEIR-SCIFACT-001 NDCG@10 = 0.2658) and binary-relevance qrel constraints from verified real-corpus run-real benchmarks.',
  },
  {
    id: 'nclm-speaking-gate',
    domain: 'nclm-gate',
    title: 'NCLM Byte-Level Model & Speaking Gate',
    subtitle: 'Local CPU Byte-Transformer + Ollama Mentor Routing (≤ 2.0 bpb Gate)',
    canonicalRepos: ['quantum-osiris/osiris-cli'],
    doi: '10.5281/zenodo.23075229',
    doiUrl: 'https://doi.org/10.5281/zenodo.23075229',
    statusBadge: 'SYS-026 Gate: CLOSED (Best 3.51 bpb)',
    architecturePoints: [
      'Architecturally separated from OSIRIS runtime governance: SovereignTransformerV2 (~4.08M parameters, byte-level UTF-8) trains online on CPU while a local Ollama mentor (:11434) serves user responses.',
      'SYS-026 Speaking Gate (GATE_WINDOW = 30, HELDOUT_EVERY = 5): the byte model may answer autonomously only when mean held-out cross-entropy across 30 consecutive scored exchanges is ≤ 2.0 bits/byte AND strictly beats the byte-unigram baseline.',
      'Preregistered negative results published openly: NCLM-ARCH-1 (standard transformer beat CRSM variant by 0.60 bpb) and NCLM-SCALE-1 (best held-out 3.51 bpb; gate remains closed).',
    ],
    verificationBoundary:
      'Held-out evaluation exchanges (every 5th turn) are never used for gradient updates or distillation; until ≤ 2.0 bpb is met, NCLM stays silent in user-facing output.',
  },
  {
    id: 'dnalang-compiler-pipeline',
    domain: 'compiler-pqc',
    title: 'DNA-Lang (dna::}{::lang) Compiler & PQC Provenance Pipeline',
    subtitle: 'Declarative IR → OpenQASM 3 · Qiskit · TKET · Guppy/Selene + Hybrid PQC',
    canonicalRepos: [
      'quantum-osiris/dnalang-core',
      'quantum-osiris/osiris-qec',
      'quantum-osiris/quantinuum-qccd-showcase',
      'quantum-osiris/bridge',
    ],
    doi: '10.5281/zenodo.23254242',
    doiUrl: 'https://doi.org/10.5281/zenodo.23254242',
    statusBadge: 'v0.4.0 · 20k Differential Tests',
    architecturePoints: [
      'dnalang-core lowers declarative organism/gene/genome circuit families into flat IR, computing SYS-021 semantic LCID and physical PCID digests before emitting OpenQASM 3.0 and Qiskit QuantumCircuit targets (< 0.015% failure bound across 20,000 random differential conformance programs).',
      'Downstream target adapters compile into Quantinuum TKET (pytket CustomPass H2-1 ISA lowering in osiris-qec & quantinuum-qccd-showcase) and Guppy/Selene (@guppy HUGR / selene-sim dynamic QCCD workflows, cutting HP-004 two-qubit gates by 37.5%–42.1% via ion transport).',
      'Provenance envelopes combine classical Ed25519 (64B) with post-quantum NIST FIPS 204 ML-DSA-65 (3,309B signature in osiris_cli/pqc_enclave.py), with NIST FIPS 205 SLH-DSA specified as the stateless hash-based backup profile.',
    ],
    verificationBoundary:
      'Unsupported mid-circuit constructs fail closed in dnalang-core rather than silently dropping operations; Android hardware-keystore ML-DSA remains roadmap-scoped (CLM-010) while workstation Python/OpenSSL ML-DSA-65 + Ed25519 dual-signing is active.',
  },
] as const

export const COMPILER_PIPELINE_STAGES: readonly CompilerStage[] = [
  {
    step: '01',
    layer: 'Declarative Source (.dna)',
    targets: 'organism / gene / genome AST & evolutionary parameter spaces',
    repoOwner: 'quantum-osiris/dnalang-core',
    guarantee: 'Deterministic parse + static arity/register validation',
  },
  {
    step: '02',
    layer: 'Canonical Circuit IR (SYS-021)',
    targets: 'Flat gate IR + LCID = SHA256(RFC8785(A_L))',
    repoOwner: 'quantum-osiris/dnalang-core (dnalang/lcid.py)',
    guarantee: 'Invariant to source comments/whitespace; float-free canonical angle encoding',
  },
  {
    step: '03',
    layer: 'Superconducting & Standard Targets',
    targets: 'OpenQASM 3.0 · Qiskit QuantumCircuit · QPY frozen bundles',
    repoOwner: 'quantum-osiris/dnalang-core · osiris-cli',
    guarantee: '20,000-program Qiskit ↔ OpenQASM 3 differential conformance; PCID binds backend + QPY SHA-256',
  },
  {
    step: '04',
    layer: 'Trapped-Ion QCCD & Fault-Tolerant Targets',
    targets: 'TKET (pytket H2-1 passes) · Guppy / Selene (@guppy HUGR, selene-sim)',
    repoOwner: 'quantum-osiris/osiris-qec · quantinuum-qccd-showcase',
    guarantee: 'Offline H2-1 ISA compilation (ZZPhase/PhasedX) & MCMR ancilla-reuse lowering',
  },
  {
    step: '05',
    layer: 'Hybrid PQC Provenance Envelope',
    targets: 'Ed25519 + NIST FIPS 204 ML-DSA-65 (FIPS 205 SLH-DSA backup profile)',
    repoOwner: 'quantum-osiris/osiris-cli (pqc_enclave.py) · osiris-governance',
    guarantee: 'Dual-signed RFC 8785 receipt chained into JCSLedger v3 / closure packs',
  },
] as const

export const CANONICAL_REPO_MAP: readonly RepoMapEntry[] = [
  {
    slug: 'quantum-osiris/osiris-cli',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/osiris-cli',
    role: 'CANONICAL',
    domain: 'Governed Runtime & Mobile',
    defaultBranch: 'main',
    verifiedCommit: '2439d8ab',
    purpose: 'Canonical L0–L8 governed console, SYS-024/025/026 firewalls, NCLM, qdecode/qscore, PQC enclave, and 38 experiment suites.',
    evaluatorGuidance: 'Primary entrypoint for runtime & Heron r2 experiments. Ignore local worktrees (osiris-cli-echo, osiris-cli-qpe).',
  },
  {
    slug: 'quantum-osiris/osiris-governance',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/osiris-governance',
    role: 'CANONICAL',
    domain: 'Governed Runtime & Mobile',
    defaultBranch: 'main',
    verifiedCommit: 'c38db72',
    purpose: 'Standalone capability governor, OSIRIS-CANONICAL-JSON-V1 (RFC 8785), Ed25519 closure packs, and MEASURED/SIMULATED verifier.',
    evaluatorGuidance: 'Canonical policy & cryptographic verification library (Zenodo 22980007).',
  },
  {
    slug: 'quantum-osiris/dnalang-core',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/dnalang-core',
    role: 'CANONICAL',
    domain: 'Quantum & QEC',
    defaultBranch: 'main',
    verifiedCommit: '7a0e543',
    purpose: 'dna::}{::lang v0.4.0 compiler, OpenQASM 3 / Qiskit lowering, SYS-021 LCID/PCID, and JCSLedger v3.',
    evaluatorGuidance: 'Canonical compiler repo (Zenodo 22862567 / 23254242).',
  },
  {
    slug: 'quantum-osiris/osiris-qec',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/osiris-qec',
    role: 'CANONICAL',
    domain: 'Quantum & QEC',
    defaultBranch: 'main',
    verifiedCommit: 'df4308f',
    purpose: 'OSIRIS-QEC-002 [[16,2,4]] Wen-plaquette pytket H2-1 pass, Shor N=15/N=21 period-finding benchmarks, and strict QEC manifest verifier.',
    evaluatorGuidance: 'Canonical QEC & fault-tolerant circuit compilation repo (Zenodo 24424726).',
  },
  {
    slug: 'quantum-osiris/quantinuum-qccd-showcase',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/quantinuum-qccd-showcase',
    role: 'CANONICAL',
    domain: 'Quantum & QEC',
    defaultBranch: 'main',
    verifiedCommit: '6bcfcf2',
    purpose: 'Trapped-ion QCCD compiler passes, Guppy/Selene HP-004 port, [[72,12,6]] Bivariate-Bicycle BP+OSD-CS decoder, and Tierkreis Origin certifier.',
    evaluatorGuidance: 'Canonical trapped-ion QCCD & BB [[72,12,6]] decoding showcase.',
  },
  {
    slug: 'quantum-osiris/bridge',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/bridge',
    role: 'CANONICAL',
    domain: 'Quantum & QEC',
    defaultBranch: 'main',
    verifiedCommit: 'd4a66b8',
    purpose: 'Closed-loop adaptive dynamical-decoupling search controller linking organism_sim with dnalang-core.',
    evaluatorGuidance: 'Canonical adaptive control bridge; paired with quantum-osiris/organism_sim (7db7cb8).',
  },
  {
    slug: 'quantum-osiris/osiris-android',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/osiris-android',
    role: 'ARCHIVE_SNAPSHOT',
    domain: 'Governed Runtime & Mobile',
    defaultBranch: 'main',
    verifiedCommit: 'c6ffe6a',
    purpose: 'Frozen. The Android app and keyboard moved into quantum-osiris/horus.',
    evaluatorGuidance: 'Use quantum-osiris/horus. Pairs with quantum-osiris/osiris-edge-bridge (3e7dc68).',
  },
  {
    slug: 'quantum-osiris/quantum-osiris-portfolio',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/quantum-osiris-portfolio',
    role: 'CANONICAL',
    domain: 'Evaluation & Archive',
    defaultBranch: 'main',
    verifiedCommit: '51e90d0',
    purpose: 'Artifact-anchored technical portfolio, RFC 8785 browser ledger, and fail-closed workstation Mission Control.',
    evaluatorGuidance: 'This repository; complements static board quantum-osiris/quantumosiris-site (d53d82b).',
  },
  {
    slug: 'devinphillipdavis/osiris-cybercontext',
    org: 'devinphillipdavis',
    url: 'https://github.com/devinphillipdavis/osiris-cybercontext',
    role: 'ACTIVE_SPECIALIZED',
    domain: 'Evaluation & Archive',
    defaultBranch: 'main',
    verifiedCommit: '00ce21f',
    purpose: 'v0.4.0 BEIR retrieval benchmark suite (SciFact, NFCorpus, CQADupStack), replay capsules, and SSHSIG evidence signing.',
    evaluatorGuidance: 'Canonical retrieval workbench (not duplicated under quantum-osiris).',
  },
  {
    slug: 'devinphillipdavis/qldpc-challenge',
    org: 'devinphillipdavis',
    url: 'https://github.com/devinphillipdavis/qldpc-challenge',
    role: 'ACTIVE_SPECIALIZED',
    domain: 'Quantum & QEC',
    defaultBranch: 'main',
    verifiedCommit: '0d9808ed3',
    purpose: 'Unitary Foundation qLDPC challenge fork with [[72,12,6]] BB reference and pre-registered weight-6 search manifests.',
    evaluatorGuidance: 'Active specialized fork for Bivariate-Bicycle code search.',
  },
  {
    slug: 'devinphillipdavis/osiris-mobile-termux',
    org: 'devinphillipdavis',
    url: 'https://github.com/devinphillipdavis/osiris-mobile-termux',
    role: 'ACTIVE_SPECIALIZED',
    domain: 'Governed Runtime & Mobile',
    defaultBranch: 'main',
    verifiedCommit: 'd46364a',
    purpose: 'v0.5.0-edge-beta foldable Termux harness, IntentPreviewFirewall, battery hysteresis governor, and SYS-021 IME bridge.',
    evaluatorGuidance: 'Canonical Termux companion harness.',
  },
  {
    slug: 'quantum-osiris/osiris-research-archive',
    org: 'quantum-osiris',
    url: 'https://github.com/quantum-osiris/osiris-research-archive',
    role: 'ARCHIVE_SNAPSHOT',
    domain: 'Evaluation & Archive',
    defaultBranch: 'main',
    verifiedCommit: '252bcab8',
    purpose: 'Frozen Zenodo deposit receipts, LaTeX manuscripts, SHA256SUMS manifests, and historical errata.',
    evaluatorGuidance: 'Read-only archival mirror for audit reproduction; active code lives in osiris-cli / dnalang-core.',
  },
  {
    slug: 'osiris-dnalang/flywheel-2026',
    org: 'osiris-dnalang',
    url: 'https://github.com/osiris-dnalang/flywheel-2026',
    role: 'ARCHIVE_SNAPSHOT',
    domain: 'Evaluation & Archive',
    defaultBranch: 'main',
    verifiedCommit: '6878f58',
    purpose: 'Historical BlueQubit Quantum Flywheel 2026 audit bundle and 60-DOI provenance manifest.',
    evaluatorGuidance: 'Historical snapshot from pre-Nov-2026 org migration; see osiris-governance for V2 proposal.',
  },
  {
    slug: 'osiris-dnalang/copilot-sdk-dnalang · duplicate osiris-cli-* trees',
    org: 'osiris-dnalang',
    url: 'https://github.com/osiris-dnalang',
    role: 'DEPRECATED_OR_WORKTREE',
    domain: 'Superseded / Do Not Target',
    defaultBranch: 'archived',
    verifiedCommit: '8e114e8',
    purpose: 'Pre-migration org repositories (copilot-sdk-dnalang, osiris-prototype) and local feature worktrees (osiris-cli-echo, osiris-cli-qpe).',
    evaluatorGuidance: 'Do not evaluate — superseded by Nov 2026 migration to github.com/quantum-osiris.',
  },
] as const

export const SYSTEMS_RESEARCH_TRACKS: readonly SystemsResearchTrack[] = [
  {
    id: 'entity-standards',
    category: 'Entity & Standards',
    title: 'Agile Defense Systems LLC & Systems Engineering Discipline',
    identifier: 'CAGE 9HUP5 · UEI QZ9VB2FJZ5D3 · CSEP / DAU Systems Engineering',
    status: 'SAM Active · Lexington, KY',
    summary:
      'Research and engineering operations are conducted under Agile Defense Systems LLC (861 Corporate Dr., Lexington, KY 40503; CAGE 9HUP5), combining Devin Phillip Davis’s CSEP-aligned systems engineering practice and Defense Acquisition University (DAU) credentials with cryptographic software/hardware verification.',
    technicalAnchors: [
      'INCOSE CSEP-aligned ISO/IEC/IEEE 15288 lifecycle rigor: write-ahead requirements, explicit gate exit criteria (XT505 A0→A1 gates, OSIRIS Tier 1–3 QPU gates), traceability matrices, and fail-closed verification.',
      'Verified DAU credentials: ENG 101 & ENG 201 (Applied Systems Engineering), CYB 5610 (Weapon & Control Systems Cybersecurity), WSA 002 (DoD DevSecOps), ACQ 0150 (Section 804 MTA), CLC 066 (OTAs), and CLM 094 (Integrated Master Scheduling).',
      'Governance compliance note (CLM-015): CAGE 9HUP5 is cited strictly as a factual SAM.gov entity identifier without implying DoD, IBM, Quantinuum, or federal agency endorsement.',
    ],
    primaryLinks: [
      { label: 'github.com/quantum-osiris', href: 'https://github.com/quantum-osiris' },
      { label: 'quantumosiris.com', href: 'https://quantumosiris.com' },
      { label: 'quantumagentlab.com', href: 'https://quantumagentlab.com' },
    ],
  },
  {
    id: 'qccd-bivariate-bicycle',
    category: 'Trapped-Ion & qLDPC',
    title: 'Trapped-Ion QCCD Compilation & [[72,12,6]] Bivariate-Bicycle Decoding',
    identifier: 'quantinuum-qccd-showcase · osiris-qec · qldpc-challenge',
    status: 'Active Research · Offline ISA & Decoder Verified',
    summary:
      'Targets heavy-hex spectator readout and SWAP bottlenecks measured on superconducting QPUs by co-designing all-to-all trapped-ion QCCD compilation passes alongside high-rate qLDPC belief-propagation + ordered-statistics decoders.',
    technicalAnchors: [
      'Bivariate-Bicycle [[72,12,6]] CSS construction (72 data + 24 recycled ancillas = 96/98 ions on Quantinuum Helios-1) with pure-NumPy Sum-Product BP+OSD-CS recovery across 72/72 weight-1 and 2,556/2,556 weight-2 fault configurations.',
      'Non-abelian odd-k 2BGA qLDPC family (Zenodo 24486938): Frobenius rank duality across 6,480 group-algebra pairs yielding 16 odd-k CSS codes (d ≥ 4), plus pre-registered weight-6 BB search (n ∈ [60, 126]).',
      'Offline H2-1 pytket lowering for toroidal [[16,2,4]] Wen-plaquette feed-forward state prep (Zenodo 24424726: 32 ZZPhase, depth 19) and Guppy/Selene HP-004 port reducing two-qubit gates by 37.5%–42.1% (explicitly labelled offline/simulated — zero QCCD hardware execution claimed).',
    ],
    primaryLinks: [
      { label: 'quantinuum-qccd-showcase', href: 'https://github.com/quantum-osiris/quantinuum-qccd-showcase' },
      { label: 'osiris-qec (DOI 24424726)', href: 'https://doi.org/10.5281/zenodo.24424726' },
      { label: '2BGA qLDPC (DOI 24486938)', href: 'https://doi.org/10.5281/zenodo.24486938' },
    ],
  },
  {
    id: 'nsf-xlabs-pesose',
    category: 'Federal R&D Track',
    title: 'NSF X-Labs Topic 5 & Secure Open-Source Ecosystem Preparation',
    identifier: 'NSF-Topic5-FY27-XLabsComputation · NSF 26-506 (PESOSE Track 3)',
    status: 'Pre-Solicitation Staging · Deadlines Mar 2027',
    summary:
      'Structured R&D preparation separating fundamental physics-limit computation and open-source verification ecosystems from commercial IDE services, with firewalled open-science deliverables.',
    technicalAnchors: [
      'NSF X-Labs Topic 5 ("Computation at the Limit of Physics", due 2027-03-15): 4-tier architecture spanning continuum pyTDGL modeling, classical tensor-network verification (SIMULATED), write-ahead QPY/ECHO calibration-aware QEC decoding, and SYS-021 cryptographic admissibility.',
      'NSF 26-506 PESOSE Track 3 (due 2027-03-02, superseding archived NSF 24-606 POSE): hardening open-source verifiable quantum experiment packaging, qdecode wire-provenance auditing, and fail-closed agent governance.',
      'DOE OLCF QCUP & Quantinuum Startup Partner tracks kept strictly firewalled between non-commercial open-science allocations and commercial HELIX Workbench tooling.',
    ],
    primaryLinks: [
      { label: 'NSF 26-506 Solicitation', href: 'https://www.nsf.gov/funding/opportunities/pesose-pathways-enable-secure-open-source-ecosystems/nsf26-506/solicitation' },
      { label: 'OSIRIS Governance Grants', href: 'https://github.com/quantum-osiris/osiris-governance' },
    ],
  },
  {
    id: 'applied-systems-domain',
    category: 'Applied Engineering',
    title: 'Applied Edge, Cyberphysical & Deterministic Manufacturing Systems',
    identifier: 'Domain-Separated Engineering Case Studies',
    status: 'Bounded Gate-Governed Subsystems',
    summary:
      'Applied systems engineering work is kept explicitly separated from quantum physics claims so evaluators can inspect cyberphysical safety gates, mobile hardware bridges, and manufacturing automation on their own engineering merits.',
    technicalAnchors: [
      'Dual-substrate mobile node (horus Android app + osiris-edge-bridge + osiris-mobile-termux): hardware-backed Android Keystore identity, 300s replay-guarded loopback Ktor bridge, and thermal/battery hysteresis governors.',
      'XT505 cyberphysical ground-station engineering: 7-gate A0→A1 systems engineering progression (80/80 offline tests passing; flight, arming, and autonomy strictly forbidden across all gates).',
      'Deterministic CAD & manufacturing gates (osiris-3d / headless OpenSCAD & OrcaSlicer): manifold geometry verification prior to G-code emission and multi-material purge optimization.',
    ],
    primaryLinks: [
      { label: 'horus', href: 'https://github.com/quantum-osiris/horus' },
      { label: 'osiris-edge-bridge', href: 'https://github.com/quantum-osiris/osiris-edge-bridge' },
      { label: 'osiris-mobile-termux', href: 'https://github.com/devinphillipdavis/osiris-mobile-termux' },
    ],
  },
] as const

export interface PortfolioKpiSummary {
  featuredHeronShots: number
  v530E3E4Shots: number
  bitArrayForensicShots: number
  itemizedQpuCorpusFloorShots: number
  indexedZenodoCount: number
  canonicalRepoCount: number
  governanceStageCount: number
}

/** Computes portfolio headline figures directly from the typed catalog — zero hardcoded totals. */
export function summarizePortfolioKpis(): PortfolioKpiSummary {
  const featuredHeronShots = HERON_CAMPAIGNS.reduce(
    (sum, campaign) => (campaign.evidenceClass === 'HARDWARE_MEASURED' ? sum + campaign.shots : sum),
    0,
  )
  const v530E3E4Shots = OSIRIS_V530_DATASET.experiments.reduce((sum, exp) => sum + (exp.shots ?? 0), 0)
  const v530E4Shots = OSIRIS_V530_DATASET.experiments.find((exp) => exp.id === 'v530-e4')?.shots ?? 0
  const bitArrayAudit = FORENSIC_AUDITS.find((audit) => audit.id === 'bitarray-50-payload-audit')
  const bitArrayForensicShots = bitArrayAudit?.shotsInspected ?? 0
  return {
    featuredHeronShots,
    v530E3E4Shots,
    bitArrayForensicShots,
    itemizedQpuCorpusFloorShots: featuredHeronShots + v530E4Shots + bitArrayForensicShots,
    indexedZenodoCount: ZENODO_DEPOSITS.length,
    canonicalRepoCount: CANONICAL_REPO_MAP.filter((repo) => repo.role === 'CANONICAL' || repo.role === 'ACTIVE_SPECIALIZED').length,
    governanceStageCount: GOVERNANCE_PIPELINE.length,
  }
}
