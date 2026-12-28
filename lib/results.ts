// The public results ledger. Every number here was read from the linked record or from the
// committed analysis it describes. Null and adverse results stay in the list.
//
// Rules for editing: state what was measured before what it might mean, keep the limits in the
// same entry, and never upgrade a verdict without a new record to link.

export const VERDICTS = {
  supported: {
    label: 'Supported',
    meaning: 'The prediction written down before the run held up.',
  },
  partial: {
    label: 'Partly supported',
    meaning: 'Some predictions held and at least one did not.',
  },
  null: {
    label: 'No effect found',
    meaning: 'The measurement could not tell the effect apart from zero.',
  },
  refuted: {
    label: 'Refuted',
    meaning: 'The measurement went against the prediction.',
  },
} as const

export type Verdict = keyof typeof VERDICTS
export type Device = 'ibm_fez' | 'ibm_marrakesh' | 'ibm_kingston'

export interface Placement {
  device: Device
  /** Physical qubits, in circuit order where the order is known. Separate patches are separate lists. */
  patches: readonly (readonly number[])[]
  label: string
  /** One qubit worth pointing at, and why. */
  marked?: { qubit: number; note: string }
}

export interface Measurement {
  label: string
  value: number
  /** 95% interval, unless the comparison's note says otherwise. */
  low?: number
  high?: number
}

export interface Comparison {
  title: string
  unit: '%' | 'pp' | ''
  digits: number
  note?: string
  rows: readonly Measurement[]
  /** A value worth marking on the axis, such as chance level. */
  reference?: { value: number; label: string }
}

export interface Source {
  label: string
  href: string
}

export interface Result {
  slug: string
  code: string
  /** The finding as a sentence. */
  title: string
  /** Date of the record, YYYY-MM-DD. */
  date: string
  verdict: Verdict
  machine: string
  topic: 'Error correction' | 'Choosing qubits' | 'Idle-qubit protection' | 'Entanglement' | 'Compiling' | 'Dynamics' | 'Noise' | 'Methods'
  shots: number | null
  qpuSeconds?: number
  question: string
  finding: string
  limits: string
  placements: readonly Placement[]
  comparison?: Comparison
  jobs: readonly string[]
  sources: readonly Source[]
}

const zenodo = (record: string): Source => ({
  label: `Zenodo ${record}`,
  href: `https://doi.org/10.5281/zenodo.${record}`,
})
const github = (label: string, path: string): Source => ({
  label,
  href: `https://github.com/quantum-osiris/${path}`,
})

const CHAIN_D7 = [111, 110, 109, 108, 107, 106, 105, 117, 125, 124, 123, 122, 121]
// The 40-qubit path that won in TMAP-02 and lost in TMAP-03, in chain order from the frozen circuits.
const BEST_PATH = [
  55, 54, 53, 52, 51, 50, 49, 38, 29, 30, 31, 32, 33, 34, 35, 19, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 16, 23,
  24, 25, 37, 45, 46, 47, 57, 67, 66,
]
const ECHO_PLACEMENTS = [
  [21, 22, 23, 16, 24], [5, 6, 7, 8, 17], [9, 10, 11, 12, 18], [27, 28, 29, 30, 38], [31, 32, 33, 34, 39],
  [43, 42, 41, 36, 40], [25, 37, 45, 44, 46], [49, 50, 51, 52, 58], [63, 62, 61, 60, 76], [67, 66, 65, 64, 77],
]

export const RESULTS: readonly Result[] = [
  {
    slug: 'kicked-ising-operator-weight',
    code: 'Kicked Ising v2',
    title: 'A large difference in simulation did not show up on hardware',
    date: '2026-12-21',
    verdict: 'null',
    machine: 'BlueQubit cloud quantum device (chip not identified)',
    topic: 'Dynamics',
    shots: 11_000,
    question:
      'In a kicked Ising chain, can two circuits with nearly equal Pauli weight be told apart by the kind of operator that carries it?',
    finding: 'The simulator separates the two cases by 0.980. The hardware measured a difference of 0.001.',
    limits:
      'Eleven circuits at 1,000 shots each on a device whose chip the provider does not name, so qubits cannot be mapped and drift cannot be checked. Version 1 of the record was simulation only.',
    placements: [],
    comparison: {
      title: 'Measured difference between the two cases',
      unit: '',
      digits: 3,
      rows: [
        { label: 'Simulator', value: 0.97974 },
        { label: 'Hardware', value: 0.001 },
      ],
    },
    jobs: [],
    sources: [zenodo('25505106')],
  },
  {
    slug: 'toric-loop-interference',
    code: 'Toric loop',
    title: 'Loop interference on a toric-code circuit was not resolved',
    date: '2026-12-21',
    verdict: 'null',
    machine: 'BlueQubit cloud quantum device (chip not identified)',
    topic: 'Dynamics',
    shots: 11_000,
    question:
      'On a 19-qubit toric-code circuit, does interference between two logical loops depend on the path used to return?',
    finding:
      'The simulator predicts a contrast of 0.433. The hardware gave −0.017, and all seven hardware intervals include zero.',
    limits: 'Eleven circuits at 1,000 shots each, one device, chip not identified by the provider.',
    placements: [],
    comparison: {
      title: 'Interference contrast',
      unit: '',
      digits: 3,
      rows: [
        { label: 'Simulator', value: 0.43326 },
        { label: 'Hardware', value: -0.017 },
      ],
      reference: { value: 0, label: 'No contrast' },
    },
    jobs: [],
    sources: [zenodo('25505116')],
  },
  {
    slug: 'decoupling-made-errors-worse',
    code: 'REP7, ibm_fez',
    title: 'Pulses meant to protect idle qubits raised the error rate',
    date: '2026-12-15',
    verdict: 'refuted',
    machine: 'ibm_fez',
    topic: 'Error correction',
    shots: 327_680,
    question:
      'Does dynamical decoupling lower the error of a distance-7 repetition code when the check qubits are not reset between rounds?',
    finding:
      'No. The error estimate rose from 29.7% without the pulses to 36.1% with them. A paired test over circuits gives p = 0.00005.',
    limits:
      'The two arms ran one after the other, so drift between them is not excluded. The estimate is a majority-parity error estimator, not a decoded logical error rate; full graph decoding is blocked because no frozen detector graph is tied to these jobs. The root cause is undetermined. The recovered records do not fix the physical qubits, so none are drawn here.',
    placements: [],
    comparison: {
      title: 'Majority-parity error estimate',
      unit: '%',
      digits: 1,
      note: '95% intervals that treat each circuit as one cluster.',
      rows: [
        { label: 'Without pulses', value: 29.73, low: 24.8, high: 34.6 },
        { label: 'With pulses', value: 36.12, low: 32.7, high: 39.6 },
      ],
    },
    jobs: ['dcgoehdq9bcs73a9k6pg', 'dcgoeh2sm80s73dsho3g', 'dcgoejoo52fc7384b660', 'dcgoejtq9bcs73a9k6tg'],
    sources: [
      github('Evidence report', 'osiris-qec/blob/main/reports/REP7_EVIDENCE.md'),
      github('Statistics audit', 'osiris-qec/blob/main/reports/REP7_STATS_AUDIT.md'),
    ],
  },
  {
    slug: 'ghz-spanning-tree',
    code: 'Campaign A',
    title: 'Fitting an entangling circuit to the chip’s wiring raised its quality',
    date: '2026-12-14',
    verdict: 'supported',
    machine: 'ibm_kingston, ibm_fez, ibm_marrakesh',
    topic: 'Compiling',
    shots: null,
    qpuSeconds: 136,
    question:
      'Does an 8-qubit GHZ state come out better when the circuit follows the chip’s own couplers (7 two-qubit gates) than when it has to be routed onto the same qubits (31 to 37)?',
    finding:
      'Yes, on all three chips. Averaged over 15 interleaved blocks the fidelity bound rose by 0.092 (95% interval 0.074 to 0.108). Adding decoupling pulses gave no further gain.',
    limits:
      'The comparison is against a circuit forced onto the same eight qubits. Left free to choose qubits, the ordinary compiler needed 13 gates and scored 0.832, 0.788 and 0.809 in an earlier job, so on ibm_marrakesh it beat the tree. One coupler there went bad in the 25 minutes between the two jobs. The analysis script was changed after the plan was locked, so the figures here come from a second analysis of the raw data.',
    placements: [
      { device: 'ibm_fez', label: '8-qubit tree', patches: [[91, 92, 98, 109, 110, 111, 112, 118]] },
      { device: 'ibm_kingston', label: '8-qubit tree', patches: [[1, 2, 3, 4, 5, 16, 22, 23]] },
      {
        device: 'ibm_marrakesh',
        label: '8-qubit tree',
        patches: [[98, 107, 108, 109, 110, 111, 118, 129]],
        marked: { qubit: 98, note: 'Disagreed with its neighbour in 22.7% of shots during the run.' },
      },
    ],
    comparison: {
      title: 'GHZ fidelity bound, same eight qubits',
      unit: '',
      digits: 3,
      rows: [
        { label: 'ibm_kingston, routed', value: 0.815 },
        { label: 'ibm_kingston, tree', value: 0.8592 },
        { label: 'ibm_fez, routed', value: 0.701 },
        { label: 'ibm_fez, tree', value: 0.8204 },
        { label: 'ibm_marrakesh, routed', value: 0.5632 },
        { label: 'ibm_marrakesh, tree', value: 0.6741 },
      ],
      reference: { value: 0.5, label: 'Needed to show entanglement' },
    },
    jobs: ['dcfpkk7amn1s73at9tng', 'dcfpmi0m0k8s738o6jn0', 'dcfpm3famn1s73ata07g'],
    sources: [zenodo('25181946')],
  },
  {
    slug: 'distance-7-repetition-kingston',
    code: 'Campaign B',
    title: 'Each step up in code distance cut the error about threefold',
    date: '2026-12-14',
    verdict: 'supported',
    machine: 'ibm_kingston',
    topic: 'Error correction',
    shots: 212_992,
    qpuSeconds: 60,
    question: 'Does a bit-flip repetition code keep improving from distance 3 to 5 to 7 over nine rounds?',
    finding:
      'Yes. The error fell by a factor of 3.45 from distance 3 to 5 and 3.38 from 5 to 7. At distance 7 it was 5.9 times below a single unprotected qubit.',
    limits:
      'A repetition code guards against bit flips only, not phase flips, so this is not a full logical qubit. One chip, one session, and distances 3 and 5 were read from parts of the same 13-qubit run. With five round counts the exact test cannot go below p = 0.0625. The same code did badly on ibm_fez a day later.',
    placements: [
      {
        device: 'ibm_kingston',
        label: '13-qubit chain',
        patches: [[57, 67, 68, 69, 78, 89, 88, 87, 97, 107, 106, 105, 117]],
      },
    ],
    comparison: {
      title: 'Bit-flip error, pooled over 1 to 9 rounds',
      unit: '%',
      digits: 3,
      rows: [
        { label: 'One bare qubit', value: 0.5518 },
        { label: 'Distance 3', value: 1.0874 },
        { label: 'Distance 5', value: 0.3156 },
        { label: 'Distance 7', value: 0.0934 },
      ],
    },
    jobs: ['dcfpn8l97ukc738u8umg'],
    sources: [zenodo('25181946')],
  },
  {
    slug: 'echo-probe-ranking',
    code: 'ECHO-FEZ-CONFIRM',
    title: 'A quick test circuit ranked qubits a little better than IBM’s calibration data',
    date: '2026-12-08',
    verdict: 'supported',
    machine: 'ibm_fez',
    topic: 'Choosing qubits',
    shots: 368_640,
    qpuSeconds: 114,
    question:
      'Does a 16-gate echo circuit, run in the same job, rank ten groups of qubits better than the latest published calibration?',
    finding:
      'By the rule fixed in advance, yes. The rank correlation was 0.836 for the probe and 0.695 for fresh calibration, a lead of 0.141 (bootstrap interval 0.024 to 0.230). The probe led in five of six sessions.',
    limits:
      'The lead is modest. A Student-t interval over the six sessions runs from −0.011 to 0.294 and includes zero, and against a frozen calibration the difference was inconclusive. One chip over 8.3 days.',
    placements: [{ device: 'ibm_fez', label: 'Ten 5-qubit groups', patches: ECHO_PLACEMENTS }],
    comparison: {
      title: 'Lead of the probe over fresh calibration, by session',
      unit: '',
      digits: 3,
      rows: [
        { label: 'Session 1', value: -0.121 },
        { label: 'Session 2', value: 0.242 },
        { label: 'Session 3', value: 0.218 },
        { label: 'Session 4', value: 0.061 },
        { label: 'Session 5', value: 0.23 },
        { label: 'Session 6', value: 0.218 },
        { label: 'Average', value: 0.141, low: 0.024, high: 0.23 },
      ],
      reference: { value: 0, label: 'No difference' },
    },
    jobs: ['dc6opmuq4uuc73abuvdg', 'dc75jsthdvas73btfqr0', 'dc7gav5hdvas73bu3ch0', 'dca0c6i47qes73bkasug', 'dcbf3f06hquc73a90f2g', 'dcc847ntgevs73f09cig'],
    sources: [zenodo('24988612'), github('Data and re-analysis', 'osiris-cli/tree/main/experiments/echo_fez_confirmatory')],
  },
  {
    slug: 'phase-estimation-pilot',
    code: 'QPE N=15 pilot',
    title: 'A small phase-estimation circuit ran as designed',
    date: '2026-12-01',
    verdict: 'supported',
    machine: 'ibm_kingston',
    topic: 'Methods',
    shots: 10_240,
    question:
      'Does the toolchain keep a simple, exactly known phase-estimation result intact, with the bits in the right order?',
    finding:
      'Yes. The 4-bit circuit gave the right order in 44.3% of shots, against 12.5% by chance and 50% in theory. With the multiplications removed it dropped to 5.6%.',
    limits:
      'This checks the instruments. It uses a textbook case whose answer is known, and it is not evidence of factoring or of any speed-up.',
    placements: [{ device: 'ibm_kingston', label: '8 qubits', patches: [[69, 73, 78, 68, 58, 72, 71, 70]] }],
    comparison: {
      title: 'Shots that recover the right order',
      unit: '%',
      digits: 1,
      rows: [
        { label: 'Full circuit', value: 44.34, low: 42.2, high: 46.5 },
        { label: 'Multiplications removed', value: 5.57, low: 4.65, high: 6.65 },
      ],
      reference: { value: 12.5, label: 'Chance' },
    },
    jobs: ['dc7c3hdhdvas73btsdm0'],
    sources: [github('Preregistration and results', 'osiris-cli/tree/main/experiments/qpe_n15_pilot')],
  },
  {
    slug: 'group-inversion-compiler',
    code: 'BT2T-001',
    title: 'Ten times fewer gates made a 24-element group operation usable',
    date: '2026-11-23',
    verdict: 'partial',
    machine: 'ibm_fez',
    topic: 'Compiling',
    shots: 27_648,
    qpuSeconds: 11,
    question:
      'Does using the structure of the binary tetrahedral group to build its inversion circuit beat a generic compilation of the same operation?',
    finding:
      'Yes: 72 two-qubit gates instead of 723, and 53.4% correct answers instead of 6.6%. The structured circuit won for all 24 elements.',
    limits:
      'One session of 11 seconds. The gate-free control was meant to reach 90% and reached 86.4%, because qubit 24 misread far more often than published (4.9% against 0.3%). That prediction failed.',
    placements: [
      {
        device: 'ibm_fez',
        label: '5-qubit junction',
        patches: [[21, 22, 23, 16, 24]],
        marked: { qubit: 24, note: 'Misread 4.9% of the time; the published figure was 0.3%.' },
      },
    ],
    comparison: {
      title: 'Correct inversions, raw',
      unit: '%',
      digits: 1,
      note: 'Bars show one standard error.',
      rows: [
        { label: 'Generic, 723 gates', value: 6.61, low: 6.31, high: 6.91 },
        { label: 'Structured, 72 gates', value: 53.37, low: 52.78, high: 53.96 },
      ],
    },
    jobs: ['dc2ee3uq4uuc73a56o6g'],
    sources: [zenodo('24520723')],
  },
  {
    slug: 'distance-5-repetition-fez',
    code: 'REP5, ibm_fez',
    title: 'Distance 5 beat distance 3 at every depth tried',
    date: '2026-11-23',
    verdict: 'supported',
    machine: 'ibm_fez',
    topic: 'Error correction',
    shots: 36_864,
    qpuSeconds: 12,
    question: 'Does a distance-5 repetition code beat distance 3 with mid-circuit checks, up to five rounds?',
    finding: 'Yes, by a factor of 2.0 at one round, 2.8 at three and 1.5 at five.',
    limits:
      'One short session. At one round the counts behind the ratio are tiny. A repetition code guards against one type of error only.',
    placements: [
      { device: 'ibm_fez', label: '9-qubit chain', patches: [[120, 121, 122, 123, 136, 143, 142, 141, 140]] },
    ],
    comparison: {
      title: 'Error after decoding',
      unit: '%',
      digits: 2,
      rows: [
        { label: '1 round, distance 3', value: 0.0977 },
        { label: '1 round, distance 5', value: 0.0488 },
        { label: '3 rounds, distance 3', value: 0.8301 },
        { label: '3 rounds, distance 5', value: 0.293 },
        { label: '5 rounds, distance 3', value: 1.2695 },
        { label: '5 rounds, distance 5', value: 0.8301 },
      ],
    },
    jobs: ['dc3bmlinj2vs73di19s0'],
    sources: [zenodo('24531362')],
  },
  {
    slug: 'two-chip-entanglement',
    code: 'HP-004 and HP-004B',
    title: 'Eight-qubit entanglement certified on two chips',
    date: '2026-11-23',
    verdict: 'supported',
    machine: 'ibm_marrakesh, ibm_fez',
    topic: 'Entanglement',
    shots: 585_728,
    question: 'Can a nine-setting measurement prove more than two-level entanglement in an 8-qubit recovery circuit?',
    finding:
      'Yes. Fidelity reached 0.633 on ibm_marrakesh and 0.731 on ibm_fez, which certifies a Schmidt number of at least 3 on both. More than one ebit is certified on ibm_fez only.',
    limits:
      'Entanglement within each chip, never between them. The method certifies dimension within a four-level space on each side.',
    placements: [
      { device: 'ibm_fez', label: '8-qubit tree', patches: [[2, 24, 4, 3, 16, 23, 22, 21]] },
      { device: 'ibm_marrakesh', label: '8-qubit tree', patches: [[34, 52, 32, 33, 39, 53, 54, 55]] },
    ],
    comparison: {
      title: 'Joint fidelity, restricted recovery',
      unit: '',
      digits: 3,
      note: 'Bars show the uncertainty quoted in the record.',
      rows: [
        { label: 'ibm_marrakesh', value: 0.6334, low: 0.6308, high: 0.636 },
        { label: 'ibm_fez', value: 0.7307, low: 0.728, high: 0.7334 },
      ],
      reference: { value: 0.5, label: 'Needed for Schmidt number 3' },
    },
    jobs: ['dbti1fbsbsbs73cb2vu0', 'dbtj61bnlcms73ajc380'],
    sources: [zenodo('24486953')],
  },
  {
    slug: 'scrambling-or-decoherence',
    code: 'XTOP-006 and 006B',
    title: 'A control separated real scrambling from ordinary noise',
    date: '2026-11-23',
    verdict: 'supported',
    machine: 'ibm_fez',
    topic: 'Dynamics',
    shots: 184_320,
    qpuSeconds: 54,
    question:
      'When a scrambling circuit lets information be recovered, is that the scrambling or just decoherence that looks like it?',
    finding:
      'Recovery fidelity climbed from 0.496 to 0.857 as the scrambling angle grew, past the classical limit of 2/3. Randomising the middle of the same 28-gate circuit removed 14.8 and 22.8 points of it, so the effect is coherent.',
    limits: 'A three-qubit scrambler on seven qubits of one chip. It is a circuit test and says nothing about black holes.',
    placements: [{ device: 'ibm_fez', label: '7-qubit junction', patches: [[99, 115, 95, 93, 94, 92, 79]] }],
    comparison: {
      title: 'Recovery fidelity',
      unit: '',
      digits: 3,
      rows: [
        { label: 'No scrambling', value: 0.4962 },
        { label: 'Full scrambling', value: 0.8568, low: 0.8515, high: 0.8621 },
      ],
      reference: { value: 2 / 3, label: 'Classical limit' },
    },
    jobs: ['dc1tqaanj2vs73dfrt40', 'dc23ouqnj2vs73dg3bog'],
    sources: [zenodo('24486942')],
  },
  {
    slug: 'golden-ratio-angle',
    code: 'WP2-27Q',
    title: 'The golden-ratio angle is not special',
    date: '2026-11-23',
    verdict: 'supported',
    machine: 'ibm_fez',
    topic: 'Methods',
    shots: 98_304,
    question:
      'Is a rotation by the square of the golden ratio unusually stable, as earlier work here claimed, once the bias of finite sampling is removed?',
    finding:
      'No. With a corrected statistic it is as stable as any other angle. The same statistic does detect a deliberate shift of 0.10 radians.',
    limits: 'One job on one chip. The predictions tested were that the angle is ordinary and that the statistic works; both held.',
    placements: [
      {
        device: 'ibm_fez',
        label: '27-qubit tree',
        patches: [
          [114, 115, 99, 95, 94, 93, 79, 92, 91, 90, 98, 111, 110, 109, 118, 112, 108, 89, 88, 78, 69, 68, 70, 71, 58, 73, 74],
        ],
      },
    ],
    jobs: ['dc1tqvinj2vs73dfrts0'],
    sources: [zenodo('24486931')],
  },
  {
    slug: 'encoding-or-decoupling',
    code: 'XTOP-005',
    title: 'Simple pulses protected idle qubits; an error-detecting code did not',
    date: '2026-11-20',
    verdict: 'partial',
    machine: 'ibm_marrakesh',
    topic: 'Idle-qubit protection',
    shots: null,
    qpuSeconds: 63,
    question: 'Which keeps a waiting register alive longer: a four-qubit error-detecting code or decoupling pulses?',
    finding:
      'The pulses. They raised two-pair Bell fidelity by 0.10 to 0.18 over a 20 microsecond wait. The code did not help.',
    limits:
      'One chip, 216 circuits. IBM’s published noise model predicted the opposite on both counts, so simulating first would have misled.',
    placements: [],
    jobs: ['dc0uhdts2omc7389tmt0'],
    sources: [zenodo('24426216')],
  },
  {
    slug: 'readout-faults',
    code: 'RO-06 and RO-07',
    title: 'Hidden readout faults are rare and clear up on their own',
    date: '2026-11-20',
    verdict: 'null',
    machine: 'ibm_fez, ibm_marrakesh, ibm_kingston',
    topic: 'Noise',
    shots: null,
    question:
      'Are badly misreading qubits common on these chips, and does misreading depend on which other qubits are read at the same time?',
    finding:
      'Neither. Across 27 jobs such faults were rare and every one recovered, though they last tens of minutes while the published figures stay unchanged. Reading other qubits changed the error by less than 1.7 points.',
    limits: 'Three chips over a short period. Rare faults still ruin single runs, as the 40-qubit layout tests show.',
    placements: [],
    jobs: [],
    sources: [zenodo('24420902'), zenodo('24486928')],
  },
  {
    slug: 'selection-rules-flip',
    code: 'TMAP-05',
    title: 'Which qubit-picking rule wins changed within ninety minutes',
    date: '2026-11-20',
    verdict: 'refuted',
    machine: 'ibm_marrakesh, ibm_fez, ibm_kingston',
    topic: 'Choosing qubits',
    shots: null,
    qpuSeconds: 120,
    question: 'Is it enough to take the calibration ranking and drop any qubit a quick probe finds misreading?',
    finding:
      'No. Dropping such qubits helped by 2.3 and 4.7 points on two chips, but plain probe ranking did better there. And repeating the earlier probe test about ninety minutes later flipped its sign on all three.',
    limits: 'Six jobs. Any comparison of qubit choices made in one job is a snapshot.',
    placements: [],
    comparison: {
      title: 'Lead of probe ranking over calibration ranking',
      unit: 'pp',
      digits: 1,
      rows: [
        { label: 'ibm_marrakesh, first run', value: 25.0 },
        { label: 'ibm_marrakesh, 90 min later', value: -3.0 },
        { label: 'ibm_fez, first run', value: -3.6 },
        { label: 'ibm_fez, 90 min later', value: 6.9 },
        { label: 'ibm_kingston, first run', value: -0.3 },
        { label: 'ibm_kingston, 90 min later', value: 7.8 },
      ],
      reference: { value: 0, label: 'No difference' },
    },
    jobs: [],
    sources: [zenodo('24407875')],
  },
  {
    slug: 'probe-does-not-generalise',
    code: 'TMAP-04',
    title: 'A readout probe rescued one chip and hurt another',
    date: '2026-11-20',
    verdict: 'refuted',
    machine: 'ibm_marrakesh, ibm_fez, ibm_kingston',
    topic: 'Choosing qubits',
    shots: null,
    qpuSeconds: 121,
    question: 'Does ranking 40-qubit paths with a few-second readout probe beat ranking them by published readout errors?',
    finding:
      'On one chip of three. It won by 25.0 points on ibm_marrakesh, lost by 3.6 on ibm_fez and made no difference on ibm_kingston.',
    limits: 'By the rule set in advance this does not generalise. After correcting for readout error, the calibration ranking was better on all three.',
    placements: [],
    comparison: {
      title: 'Lead of the probe’s path',
      unit: 'pp',
      digits: 1,
      rows: [
        { label: 'ibm_marrakesh', value: 25.0 },
        { label: 'ibm_fez', value: -3.6 },
        { label: 'ibm_kingston', value: -0.3 },
      ],
      reference: { value: 0, label: 'No difference' },
    },
    jobs: ['dc0aq0qnj2vs73ddo7ig', 'dc0as15s2omc73891lgg', 'dc0av8uq4uuc73a2bkd0'],
    sources: [zenodo('24407001')],
  },
  {
    slug: 'best-qubits-became-worst',
    code: 'TMAP-03',
    title: 'Four days later, the best qubits were the worst',
    date: '2026-11-20',
    verdict: 'refuted',
    machine: 'ibm_marrakesh',
    topic: 'Choosing qubits',
    shots: null,
    question: 'Does the 40-qubit path that won by 10.5 points still win four days later?',
    finding:
      'No. The same path now lost by 4.3 points (95% interval −5.2 to −3.3). Qubit 46 on that path read zero as one in 54% of shots.',
    limits:
      'One chip. IBM’s published figure for qubit 46 still said about 1.1%, so nothing in the calibration data warned of it.',
    placements: [
      {
        device: 'ibm_marrakesh',
        label: '40-qubit path',
        patches: [BEST_PATH],
        marked: { qubit: 46, note: 'Read zero as one in 54% of shots; published error about 1.1%.' },
      },
    ],
    comparison: {
      title: 'Lead of the “best” path over the median path',
      unit: 'pp',
      digits: 1,
      rows: [
        { label: 'First run', value: 10.54 },
        { label: 'Four days later', value: -4.29, low: -5.24, high: -3.33 },
      ],
      reference: { value: 0, label: 'No difference' },
    },
    jobs: ['dc0ajv5s2omc738915k0'],
    sources: [zenodo('24406525')],
  },
  {
    slug: 'correlated-noise',
    code: 'CN-01',
    title: 'No sign of correlated noise across ten couplers',
    date: '2026-11-20',
    verdict: 'null',
    machine: 'ibm_marrakesh',
    topic: 'Noise',
    shots: 499_712,
    qpuSeconds: 139,
    question: 'Do idle qubits on neighbouring sites lose phase together, or remember their past noise?',
    finding:
      'No. The difference that shared noise would cause was 0.43 points (95% interval −0.13 to 1.00). A model with memory fitted best at first but failed its held-out test.',
    limits:
      'This bounds fast correlated noise at about one point. It says nothing about noise that is correlated over more than a microsecond.',
    placements: [],
    comparison: {
      title: 'Difference between the two Bell states',
      unit: 'pp',
      digits: 2,
      rows: [{ label: 'ibm_marrakesh', value: 0.43, low: -0.13, high: 1.0 }],
      reference: { value: 0, label: 'No shared noise' },
    },
    jobs: ['dbtp67dav06s73cfbsm0'],
    sources: [zenodo('24406435')],
  },
  {
    slug: 'same-gates-half-the-fidelity',
    code: 'TMAP-02',
    title: 'Same gate count, half the fidelity, depending on the qubits',
    date: '2026-11-20',
    verdict: 'supported',
    machine: 'ibm_marrakesh',
    topic: 'Compiling',
    shots: 184_320,
    question:
      'For a 40-qubit fan-out circuit, how much of the result comes from fewer gates and how much from where it sits on the chip?',
    finding:
      'Both matter. Rewriting the circuit took it from 163 two-qubit gates to 39. Among 39-gate versions, the choice of path still moved the result by 10.5 points.',
    limits: 'One chip on one day. Four days later the path advantage had reversed.',
    placements: [{ device: 'ibm_marrakesh', label: '40-qubit path', patches: [BEST_PATH] }],
    jobs: ['dbto408n26qs739tnrj0'],
    sources: [zenodo('24406426')],
  },
  {
    slug: 'repetition-code-two-bases',
    code: 'QEC-001',
    title: 'Longer repetition codes suppressed both kinds of error',
    date: '2026-11-16',
    verdict: 'partial',
    machine: 'ibm_fez',
    topic: 'Error correction',
    shots: 393_216,
    question: 'Does the error fall with code distance 3, 5 and 7 when guarding against bit flips, and against phase flips?',
    finding:
      'Yes, in all eight settings. After seven rounds, distance 7 beat distance 3 by a factor of 3.75 for bit flips and 8.69 for phase flips.',
    limits:
      'Each circuit guards against one kind of error, not both at once. The prediction that check failures would stay under 12% failed: they reached 12.7 to 12.8% in the hardest case.',
    placements: [{ device: 'ibm_fez', label: '13-qubit chain', patches: [CHAIN_D7] }],
    comparison: {
      title: 'Logical error after seven rounds',
      unit: '%',
      digits: 2,
      rows: [
        { label: 'Bit flips, distance 3', value: 0.731 },
        { label: 'Bit flips, distance 5', value: 0.211 },
        { label: 'Bit flips, distance 7', value: 0.195 },
        { label: 'Phase flips, distance 3', value: 2.301 },
        { label: 'Phase flips, distance 5', value: 0.592 },
        { label: 'Phase flips, distance 7', value: 0.265 },
      ],
    },
    jobs: ['dbtl2vb2kf8s73c9a0d0'],
    sources: [zenodo('24293756')],
  },
  {
    slug: 'staggered-pulses-follow-up',
    code: 'E0 to E4, v5.3.1',
    title: 'A small gain from staggered pulses faded under checking',
    date: '2026-11-05',
    verdict: 'null',
    machine: 'ibm_marrakesh, ibm_fez',
    topic: 'Idle-qubit protection',
    shots: null,
    question:
      'An earlier campaign saw a small gain on one coupler from staggering XY8 pulses. Does it hold on other couplers and another chip?',
    finding:
      'Not measurably. On ibm_fez the tuned timing did no better than a fixed stagger. Pooled over 17 settings, a fixed stagger gained 0.22 ± 0.18 points.',
    limits:
      'Identical circuits placed in different arms already differed by about 1.0 to 1.1 points, which is more than the gain being looked for. Several claims in v5.3.0 were withdrawn; see Corrections.',
    placements: [
      { device: 'ibm_marrakesh', label: '8-qubit chain (first campaign)', patches: [[14, 15, 19, 35, 34, 33, 32, 31]] },
    ],
    comparison: {
      title: 'Gain from staggering',
      unit: 'pp',
      digits: 2,
      note: 'Bars show one standard error.',
      rows: [
        { label: 'Fixed stagger, pooled', value: 0.22, low: 0.04, high: 0.4 },
        { label: 'Tuned timing, ibm_fez', value: -0.8, low: -1.4, high: -0.2 },
      ],
      reference: { value: 0, label: 'No gain' },
    },
    jobs: ['dbm9ctu74qds73drs9j0', 'dbm86158ft8s738ucqi0', 'dbm00gd8mdtc73d6vjcg'],
    sources: [zenodo('23986321'), zenodo('23967473')],
  },
  {
    slug: 'google-surface-code-replication',
    code: 'QEC-REPL-1',
    title: 'A standard decoder did not reproduce Google’s 2022 surface-code gain',
    date: '2026-10-08',
    verdict: 'refuted',
    machine: 'Published data from Google’s 2022 experiment, decoded classically',
    topic: 'Error correction',
    shots: null,
    question: 'Starting from Google’s public data, does the distance-5 surface code beat distance 3?',
    finding:
      'Not with the matching decoder named in advance: the ratio was 0.939 (95% interval 0.933 to 0.944), in favour of distance 3. A tensor-network decoder gave 1.078, in favour of distance 5.',
    limits: 'No new hardware runs. All three checks set in advance missed their mark. With the tensor-network decoder the distance-5 error came out at 2.814%, against 2.914% in Google’s abstract, so this does not refute Google’s result.',
    placements: [],
    comparison: {
      title: 'Distance-3 error divided by distance-5 error',
      unit: '',
      digits: 3,
      rows: [
        { label: 'Matching decoder', value: 0.939, low: 0.933, high: 0.944 },
        { label: 'Tensor-network decoder', value: 1.078 },
      ],
      reference: { value: 1, label: 'No benefit' },
    },
    jobs: [],
    sources: [zenodo('23238294')],
  },
  {
    slug: 'evolved-pulse-sequences',
    code: 'E1, September 2026',
    title: 'Evolved pulse sequences did no better than the textbook one',
    date: '2026-10-01',
    verdict: 'null',
    machine: 'ibm_fez, ibm_marrakesh',
    topic: 'Idle-qubit protection',
    shots: null,
    question: 'Can a genetic algorithm find a decoupling sequence that beats staggered XY4?',
    finding:
      'No. After two generations on ibm_fez the best evolved sequences matched staggered XY4 at 8, 16 and 32 microseconds. Staggering itself helped: 0.832 against 0.734 at 32 microseconds.',
    limits: 'Small populations and two generations. A longer search could still find something.',
    placements: [{ device: 'ibm_fez', label: '8-qubit chain', patches: [[147, 146, 145, 144, 143, 142, 141, 140]] }],
    comparison: {
      title: 'Survival after 32 microseconds, ibm_fez, first generation',
      unit: '',
      digits: 3,
      note: 'Bars show one standard error.',
      rows: [
        { label: 'No pulses', value: 0.549, low: 0.545, high: 0.553 },
        { label: 'XY4, in step', value: 0.734, low: 0.732, high: 0.736 },
        { label: 'XY4, staggered', value: 0.832, low: 0.83, high: 0.834 },
        { label: 'Best evolved', value: 0.836, low: 0.836, high: 0.836 },
      ],
    },
    jobs: ['daoe6i82fm4c73f5ak90', 'daoe7uopqrnc7399s7k0'],
    sources: [zenodo('23087849')],
  },
  {
    slug: 'tetrahedral-angle',
    code: 'September 2026 controls',
    title: 'The tetrahedral angle correction does nothing',
    date: '2026-09-20',
    verdict: 'refuted',
    machine: 'ibm_fez',
    topic: 'Idle-qubit protection',
    shots: null,
    question: 'Does the “tetrahedral” phase correction from earlier work here improve fidelity by 3 to 8 points as claimed?',
    finding: 'No. With controls, the change was 0.4 ± 0.2 points in one test and 0.2 ± 0.6 in the other.',
    limits: 'Tested on one chip. The earlier claims had no equal-shot controls.',
    placements: [{ device: 'ibm_fez', label: '8-qubit chain', patches: [[89, 90, 91, 98, 111, 110, 109, 118]] }],
    comparison: {
      title: 'Change in fidelity',
      unit: 'pp',
      digits: 1,
      note: 'Bars show one standard error.',
      rows: [
        { label: 'First test, claimed', value: 3.1 },
        { label: 'First test, measured', value: 0.4, low: 0.2, high: 0.6 },
        { label: 'Second test, claimed', value: 7.9 },
        { label: 'Second test, measured', value: 0.2, low: -0.4, high: 0.8 },
      ],
      reference: { value: 0, label: 'No change' },
    },
    jobs: [],
    sources: [zenodo('22855102')],
  },
]

export function findResult(slug: string): Result | undefined {
  return RESULTS.find((result) => result.slug === slug)
}

/** Results that can be drawn on the chip. */
export const MAPPED_RESULTS = RESULTS.filter((result) => result.placements.length > 0)

export function formatValue(value: number, { unit, digits }: Pick<Comparison, 'unit' | 'digits'>): string {
  const sign = value < 0 ? '−' : unit === 'pp' && value > 0 ? '+' : ''
  const suffix = unit === '%' ? '%' : unit === 'pp' ? ' pts' : ''
  return `${sign}${Math.abs(value).toFixed(digits)}${suffix}`
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}
