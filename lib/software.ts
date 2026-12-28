import { AGENT_LAB_URL, GITHUB_URL } from './site.ts'

export interface Product {
  id: string
  name: string
  summary: string
  /** What it does today, one capability per line. */
  points: readonly string[]
  /** What it does not do, or what to watch for. */
  limit: string
  links: readonly { label: string; href: string }[]
}

export const PRODUCTS: readonly Product[] = [
  {
    id: 'quantum-agent-lab',
    name: 'Quantum Agent Lab',
    summary: 'A quantum workbench in the browser. Write DNA-Lang or OpenQASM 3, simulate it, and keep a receipt of the run.',
    points: [
      'Circuit, chip-layout, Bloch-sphere and error-correction views that update as you type.',
      'A copilot that proposes changes as a diff. Nothing is applied until you accept it.',
      'A hosted Ubuntu terminal, with approval before the copilot runs a command.',
      'Stabiliser simulation of repetition and surface-code memories, up to distance 9.',
      'Every run can be exported as a receipt and checked on a separate page.',
    ],
    limit: 'Simulations run in your browser or on the server. Runs on real quantum hardware are restricted and need approval.',
    links: [
      { label: 'Open Quantum Agent Lab', href: AGENT_LAB_URL },
      { label: 'Check a receipt', href: `${AGENT_LAB_URL}/verify` },
      { label: 'Source', href: `${GITHUB_URL}/quantum-ide` },
    ],
  },
  {
    id: 'horus',
    name: 'HORUS',
    summary: 'A coding agent for your own computer and phone. It asks before it acts and records what it did.',
    points: [
      'Drives engines you may already use, including aider, OpenCode, Codex and goose, or its own.',
      'Chat, plan, agent and swarm modes in a full-screen terminal workspace.',
      'Works with local models through Ollama, so code can stay on the machine.',
      'Simulates small circuits from the prompt, for example /simulate bell 1000 7.',
      'An Android app with a built-in keyboard, paired with the desktop.',
    ],
    limit: 'Needs Python 3.12 or newer. It is under active development, and features on the main branch can be ahead of the released app.',
    links: [
      { label: 'Source and install steps', href: `${GITHUB_URL}/horus` },
      { label: 'Android app', href: '/android' },
    ],
  },
  {
    id: 'dna-lang',
    name: 'DNA-Lang',
    summary: 'A small language for quantum circuits in which timing is exact. The compiler refuses to round a duration.',
    points: [
      'Circuits are built from reusable genes placed on numbered qubits.',
      'Durations are exact fractions, checked for units and sign, all the way to OpenQASM 3.',
      'Each compiled circuit has one canonical form and one SHA-256.',
      'Checked on 20,000 random programs against an independent interpreter, after an earlier run exposed a rounding bug.',
    ],
    limit: 'It covers circuits up to measurement. It has no classical control flow.',
    links: [
      { label: 'Try it in your browser', href: '/dna-lang' },
      { label: 'Source', href: `${GITHUB_URL}/dnalang-core` },
    ],
  },
  {
    id: 'osiris-cli',
    name: 'OSIRIS CLI',
    summary: 'The research console behind the experiments on this site: write the prediction down, lock it, run, then analyse.',
    points: [
      'Locks the circuits, analysis plan and pass marks by hash before a job is sent.',
      'Holds hardware jobs behind an explicit approval.',
      'Keeps an append-only log that shows if an entry was changed later.',
      'Contains the protocols, raw counts and analysis scripts for most entries in the results ledger.',
    ],
    limit: 'Built for one lab’s workflow. New agent features go into HORUS.',
    links: [
      { label: 'Source', href: `${GITHUB_URL}/osiris-cli` },
      { label: 'Governance library', href: `${GITHUB_URL}/osiris-governance` },
    ],
  },
  {
    id: 'cybercontext',
    name: 'OSIRIS CyberContext',
    summary: 'A test bench for document search, with runs that can be replayed and checked.',
    points: [
      'Scores 0.6789 NDCG@10 on the 300 SciFact test questions with a plain BM25 ranker, matching Pyserini on every question.',
      'Packs each run with its inputs, events and metrics, signed with an SSH key.',
    ],
    limit: 'The default demo uses simulated data and scores much lower. The figure above needs the real-data command.',
    links: [
      { label: 'Source', href: 'https://github.com/devinphillipdavis/osiris-cybercontext' },
      { label: 'Zenodo 23305204', href: 'https://doi.org/10.5281/zenodo.23305204' },
    ],
  },
  {
    id: 'nclm',
    name: 'NCLM',
    summary: 'A very small language model that learns one byte at a time. It is not good enough to answer yet, so it does not.',
    points: [
      'It may speak only after 30 held-out exchanges in a row average 2.0 bits per byte or less.',
      'The best held-out chat score so far is 3.51 bits per byte, from an ordinary transformer. The custom design reached 4.80.',
      'A second test also favoured the ordinary transformer, by 0.60 bits per byte on documents.',
    ],
    limit: 'A research record more than a product. A separate local model answers in the meantime.',
    links: [
      { label: 'Chat scores', href: `${GITHUB_URL}/osiris-cli/blob/main/experiments/nclm_scale1/RESULT.md` },
      { label: 'Comparison of designs', href: `${GITHUB_URL}/osiris-cli/blob/main/experiments/nclm_arch1/RESULT.md` },
    ],
  },
  {
    id: 'osiris-qec',
    name: 'OSIRIS QEC',
    summary: 'Error-correction tools: code construction, decoders and the ingestion of hardware runs.',
    points: [
      'Reads repetition-code jobs back from IBM and checks them against the submitted layout.',
      'Holds the full evidence report for the decoupling run that made errors worse.',
    ],
    limit: 'Research code. Decoded results are only claimed where the decoder graph was fixed before the run.',
    links: [{ label: 'Source', href: `${GITHUB_URL}/osiris-qec` }],
  },
]
