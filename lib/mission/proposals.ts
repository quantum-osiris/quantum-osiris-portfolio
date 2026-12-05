export interface ProposedTask {
  title: string
  doneWhen: string
  notes: string
  milestoneKey: string | null
  sourceRef?: string
}

export interface ProposedHypothesis {
  statement: string
  decisionRule: string
  verdict: 'open' | 'not-evaluated'
  verdictNote: string
}

export interface ProposedProgram {
  title: string
  question: string
  hypotheses: ProposedHypothesis[]
}

export interface ProposedProject {
  name: string
  summary: string
  sourceRef: string
  milestones: { key: string; title: string }[]
  tasks: ProposedTask[]
  programs: ProposedProgram[]
}

export interface ProposalBundle {
  id: string
  title: string
  description: string
  projects: ProposedProject[]
}

const SPRINT_PLAN = 'Sprint 1 plan, 15 Nov 2026'
const RECONCILIATION = 'Evidence reconciliation, 15 Nov 2026'
const XT505_REPORT = 'XT505 status report, 10 Nov 2026'
const RESEARCH_BRIEF = 'OSIRIS research brief, 30 Nov 2026'

/**
 * Records taken from the operator's own documents. Each one names its source and arrives
 * as a proposal, because the documents may be out of date by the time they are imported.
 */
export const PROPOSAL_BUNDLES: readonly ProposalBundle[] = [
  {
    id: 'reports-2026-11-15',
    title: 'Proposals from your reports',
    description:
      'Taken from three documents dated 10 to 15 Nov 2026. They may be out of date, so check each one before you approve it.',
    projects: [
      {
        name: 'quantum-ide: Mission Control (Sprint 1)',
        summary:
          'Sprint 1 of the DNA-Lang Quantum IDE plan: make the landing page a working project and research Mission Control, connected to the existing IDE, without replacing existing pages.',
        sourceRef: SPRINT_PLAN,
        milestones: [],
        tasks: [
          {
            title: 'Inspect the existing Next.js routes, components and API contracts',
            doneWhen:
              'The baseline is reported: branch, commit, route inventory, framework, database, tests and current OSIRIS integrations.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Integrate the Mission Control design without replacing existing pages',
            doneWhen: 'Existing IDE functionality remains accessible.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Implement project creation, editing, archiving and persistence',
            doneWhen:
              'Users can create, update, view and archive projects. Project records persist across application restarts.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Implement task boards, milestones and project activity',
            doneWhen: 'Projects have functional task boards and milestones.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Add research programs, hypotheses and experiment records',
            doneWhen:
              'Research programs can be associated with projects. No fabricated experiment, agent or hardware results appear.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Connect project navigation to the existing editor and terminal',
            doneWhen: 'Navigation opens the existing editor and terminal.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Add OSIRIS approval and evidence status components',
            doneWhen: 'Governance states distinguish proposed, approved, verified and unverified work.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Run regression tests, security checks and production build',
            doneWhen: 'Existing tests and new feature tests pass, with exact results recorded.',
            notes: 'Do not push, deploy, or enable hardware or autonomous execution without approval.',
            milestoneKey: null,
          },
          {
            title: 'Track F-30: /api/pqa/verify reports success without verifying',
            doneWhen: 'The endpoint cannot be used to imply successful verification.',
            notes: 'The Sprint 1.3 closeout log records F-30 as still open.',
            milestoneKey: null,
            sourceRef: 'Sprint 1 plan and Sprint 1.3 closeout log, 15 Nov 2026',
          },
        ],
        programs: [],
      },
      {
        name: 'osiris-cli: patch P-1 and evidence follow-ups',
        summary:
          'The six open actions from the evidence reconciliation of 15 Nov 2026 (entries E-44 to E-60). Every status impact in that record is proposed, pending owner review.',
        sourceRef: RECONCILIATION,
        milestones: [],
        tasks: [
          {
            title: 'Revoke the attached IBM Quantum API key and issue a new one',
            doneWhen: 'The old key is revoked and a new key is issued.',
            notes: 'Owner action. E-60: the key is in a chat history.',
            milestoneKey: null,
          },
          {
            title: 'Review patch P-1 and, if accepted, apply and commit it',
            doneWhen: 'P-1 is reviewed and, if accepted, committed on a branch from eae1198d.',
            notes: 'Owner action. P-1 was delivered as a patch file only.',
            milestoneKey: null,
          },
          {
            title: 'Commit osiris_tetra1d_benchmark.py, or send it',
            doneWhen: 'The model, the reference state and t* = 0.40174088 can be read.',
            notes: 'Owner action. E-48, E-49: until then the TETRA-1D claim stays DECLARED.',
            milestoneKey: null,
          },
          {
            title: 'Record the TETRA-1D scan before any statement about an optimum near t = 0.40',
            doneWhen:
              'Recorded: (a) a time grid of at least 50 points, (b) a phase-free distance or fidelity, (c) the error against step count at first and second order, (d) the same scan for random weight sets with the same sum J², (e) the derivation of t*.',
            notes: 'Research action. /trotter --grid produces (a) to (c) for a model that is in the repository.',
            milestoneKey: null,
          },
          {
            title: 'Re-decode the archived job files with /qdecode --compare-legacy',
            doneWhen:
              'The published numbers that change are listed, and corrections are published as new record versions with a changelog.',
            notes: 'Research action. E-56.',
            milestoneKey: null,
          },
          {
            title: 'Run tests/test_perf_measure.py on Node Beta with a sandbox backend present',
            doneWhen: 'The sandboxed path is exercised.',
            notes: 'Engineering action.',
            milestoneKey: null,
          },
        ],
        programs: [
          {
            title: 'TETRA-1D: optimum near t = 0.40',
            question: 'Does the TETRA-1D distance have a pronounced optimum near t = 0.40?',
            hypotheses: [
              {
                statement: 'The TETRA-1D distance has a pronounced optimum near t = 0.40.',
                decisionRule: '',
                verdict: 'not-evaluated',
                verdictNote:
                  'E-49: only three evolution times exist, the reference definition is in no repository, and the metric is a raw L2 distance that depends on global phase.',
              },
            ],
          },
        ],
      },
      {
        name: 'XT505 drone: gates to A1',
        summary:
          'The seven gates from the systems engineering status report of 10 Nov 2026. At that date 80 of 80 offline tests passed, no drone file was committed and the hardware journal held no entries. Flight, arming and autonomy stay forbidden through all seven gates.',
        sourceRef: XT505_REPORT,
        milestones: [{ key: 'a0-exit', title: 'Leave A0: gates 1 to 5' }],
        tasks: [
          {
            title: 'Gate 1: baseline the work',
            doneWhen: 'git status shows no untracked drone file.',
            notes:
              'The operator commits the drone backend on its own branch and puts the ground station under git. Under the repo agent rules, only the operator commits.',
            milestoneKey: 'a0-exit',
          },
          {
            title: 'Gate 2: record a first live run',
            doneWhen: 'The journal file exists, holds both entries, verifies, and shows state visible.',
            notes: 'With the drone powered on, run /drone discover, then /drone status.',
            milestoneKey: 'a0-exit',
          },
          {
            title: 'Gate 3: write one page of requirements',
            doneWhen: 'Goals, acceptance criteria per gate, and a named owner.',
            notes: '',
            milestoneKey: 'a0-exit',
          },
          {
            title: 'Gate 4: capture the addressing probe as a file',
            doneWhen: 'A recorded fixture replaces the constructed one, and the UI text and fixture README agree.',
            notes: '',
            milestoneKey: 'a0-exit',
          },
          {
            title: 'Gate 5: prove who is calling',
            doneWhen:
              'The ground-station API rejects a request with no browser headers, a test shows it, and the origin sent to OSIRIS is no longer a constant.',
            notes: '',
            milestoneKey: 'a0-exit',
          },
          {
            title: 'Gate 6: build the approval path, then the connect step',
            doneWhen:
              'An approved connect joins the drone, and a test shows the home network settings are restored on every exit path.',
            notes: '',
            milestoneKey: null,
          },
          {
            title: 'Gate 7: observe the video protocol',
            doneWhen: 'A saved capture and a written description of the handshake.',
            notes:
              'Capture the companion app traffic on the phone. Do not send guessed packets to the drone: one could be read as a control command.',
            milestoneKey: null,
          },
        ],
        programs: [],
      },
    ],
  },
  {
    id: 'research-brief-2026-11-30',
    title: 'Confirmatory Heron r2 & solicitation queue (30 Nov 2026)',
    description:
      'Proposed follow-up queue from OSIRIS_RESEARCH_BRIEF_2026-11-30.md. Tier 3 hardware rules apply: write-ahead SHA-locked QPY, quota check >= 25 s, and explicit operator approval before any QPU submission.',
    projects: [
      {
        name: 'osiris-cli: confirmatory Heron r2 multi-window queue',
        summary:
          'Resolve the OSIRIS-ECHO two-window split (Δρ = -0.061 vs +0.494) and complete preregistered GHZ 6–8Q and REP5 second-window replications.',
        sourceRef: RESEARCH_BRIEF,
        milestones: [{ key: 'tier3-prereg', title: 'Commit write-ahead confirmatory amendments' }],
        tasks: [
          {
            title: 'Commit OSIRIS-ECHO N=6 multi-calibration-window confirmatory amendment',
            doneWhen:
              'Write-ahead preregistration SHA committed specifying N = 6 distinct calibration cycles, frozen QPY sha256:538af9be…, and 95% window-bootstrap CI excluding 0.',
            notes: 'Exclude the two existing pilot windows from the confirmatory endpoint.',
            milestoneKey: 'tier3-prereg',
          },
          {
            title: 'Stage GHZ 6–8 qubit parity-oscillation & F > 0.5 witness replication',
            doneWhen:
              'Staged QPY bundle includes 5-qubit replication control plus 6–8 qubit parity oscillation circuits with raw and readout-mitigated witness rules.',
            notes: 'Audit follow-up to record 18781261.',
            milestoneKey: 'tier3-prereg',
          },
          {
            title: 'Replicate REP5 syndrome scaling in a second calibration window or on ibm_kingston',
            doneWhen: 'Second independent window recorded against Zenodo 24531362 (Λ_3→5 = 2.12 baseline).',
            notes: 'No QPU submission without explicit owner approval.',
            milestoneKey: null,
          },
        ],
        programs: [
          {
            title: 'OSIRIS-ECHO: multi-window coupler/readout drift ranking',
            question:
              'Does in-job ECHO probing predict layout performance better than static backend calibration across N = 6 independent calibration windows?',
            hypotheses: [
              {
                statement:
                  'Mean Spearman rank delta Δρ = ρ_echo - ρ_cal across N = 6 distinct calibration windows has a 95% bootstrap CI strictly above 0.',
                decisionRule: '95% window-bootstrap lower confidence bound > 0 across 6 post-amendment windows.',
                verdict: 'open',
                verdictNote: 'Pilot windows 1 and 2 split (-0.061 vs +0.494) and are excluded from confirmatory test.',
              },
            ],
          },
        ],
      },
    ],
  },
]

export interface BundleCounts {
  projects: number
  milestones: number
  tasks: number
  programs: number
  hypotheses: number
}

export function bundleCounts(bundle: ProposalBundle): BundleCounts {
  const counts: BundleCounts = { projects: bundle.projects.length, milestones: 0, tasks: 0, programs: 0, hypotheses: 0 }
  for (const project of bundle.projects) {
    counts.milestones += project.milestones.length
    counts.tasks += project.tasks.length
    counts.programs += project.programs.length
    for (const program of project.programs) counts.hypotheses += program.hypotheses.length
  }
  return counts
}
