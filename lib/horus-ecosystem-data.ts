/**
 * Post-December 18, 2026 architecture narrative for the homepage HORUS
 * consolidation section. Operated by Devin Phillip Davis (Agile Defense
 * Systems LLC · CAGE 9HUP5 · Lexington, KY).
 *
 * Corpus metrics are operator-reported headline figures for the current data
 * manifest; itemized shot ledgers remain computed from lib/portfolio-data.ts.
 */

export interface CorpusMetric {
  label: string
  value: string
  detail: string
}

export const CORPUS_METRICS: readonly CorpusMetric[] = [
  {
    label: 'Zenodo Corpus',
    value: '85+ deposits',
    detail: 'Research preprints, preregistrations, datasets, software releases, and formal corrections',
  },
  {
    label: 'Preregistered Shots',
    value: '2.5M+',
    detail: 'Preregistered shots on IBM Heron r2 under write-ahead locks',
  },
  {
    label: 'BlueQubit Peaked Portal',
    value: '2570/2570',
    detail: 'Benchmark score with job-count reconciliation',
  },
  {
    label: 'Quantinuum Nexus',
    value: 'Active',
    detail: 'Institutional access for trapped-ion QCCD validation (H2-1 / Helios-1 queue)',
  },
  {
    label: 'Null Results',
    value: 'First-class',
    detail: 'Null results and adverse baselines published alongside positive claims',
  },
]

export const HORUS_RUNTIME_POINTS: readonly string[] = [
  'HORUS (quantum-osiris/horus) is the canonical zero-dependency-core Python runtime and cross-window orchestration successor consolidating osiris-cli.',
  'Accessible Rich/Textual TUI with context gauges, callouts, and 3-window receipt-verified orchestration.',
  'THOTH evaluation, course, and authorship subsystems.',
  'Cgroup-hardened sandbox containment for untrusted workloads.',
  'Local model routing: Ollama, qwen2.5-coder, Bonsai 2.5 27B llama-server MCP, and LiteRT-LM.',
  'Fail-closed OCCR capability governance — learned procedures cannot expand authority.',
]

export const DUAL_SUBSTRATE_NODES = [
  {
    id: 'node-beta',
    label: 'Node Beta',
    platform: 'Windows 11 · x86_64 WSL2 Ubuntu 26.04 LTS',
    specs: ['Intel Core Ultra 9 290HX Plus', 'RTX 5070 Ti CUDA workstation'],
    role: 'Heavy benchmarks, HORUS runtime host, CI',
  },
  {
    id: 'node-alpha',
    label: 'Node Alpha',
    platform: 'Samsung Galaxy Z Fold 8 SM-F971U1 · ARM64 Android 17 SDK 37',
    specs: ['Termux', 'HORUS Android', 'NEXUS-IME-001'],
    role: 'Mobile edge node, foldable workstation, sovereign keyboard',
  },
] as const

export const DUAL_SUBSTRATE_PAIRING =
  'Node Beta and Node Alpha are paired over TLS-only ADB and Tailscale; cleartext tcpip 5555 is blocked by policy.'

export interface EcosystemRepo {
  slug: string
  url: string
  role: string
}

export const ECOSYSTEM_REPOS: readonly EcosystemRepo[] = [
  { slug: 'quantum-osiris/horus', url: 'https://github.com/quantum-osiris/horus', role: 'Unified runtime & orchestration' },
  { slug: 'quantum-osiris/osiris-cli', url: 'https://github.com/quantum-osiris/osiris-cli', role: 'L0–L8 governed console (consolidated into HORUS)' },
  { slug: 'quantum-osiris/dnalang-core', url: 'https://github.com/quantum-osiris/dnalang-core', role: 'dna::}{::lang compiler' },
  { slug: 'quantum-osiris/osiris-qec', url: 'https://github.com/quantum-osiris/osiris-qec', role: 'QEC & fault-tolerant compilation' },
  { slug: 'quantum-osiris/osiris-governance', url: 'https://github.com/quantum-osiris/osiris-governance', role: 'Capability governance & RFC 8785 receipts' },
  { slug: 'quantum-osiris/organism_sim', url: 'https://github.com/quantum-osiris/organism_sim', role: 'XCS organism simulator' },
  { slug: 'quantum-osiris/osiris-android', url: 'https://github.com/quantum-osiris/osiris-android', role: 'Android edge node & NEXUS IME' },
  { slug: 'quantum-osiris/quantum-ide', url: 'https://github.com/quantum-osiris/quantum-ide', role: 'Quantum Agent Lab (quantumagentlab.com)' },
]

export interface CrossPortalLink {
  label: string
  href: string
  detail: string
}

export const CROSS_PORTAL_LINKS: readonly CrossPortalLink[] = [
  {
    label: 'Interactive Workbench',
    href: 'https://quantumagentlab.com/ide-platform',
    detail: 'Live IDE platform on quantumagentlab.com',
  },
  {
    label: 'HORUS Studies',
    href: 'https://quantumagentlab.com/horus/studies',
    detail: 'Runtime study pages and receipts',
  },
  {
    label: 'Dark Port Protocol',
    href: 'https://quantumagentlab.com/research/dark-port',
    detail: 'Hardware-executed channel characterization',
  },
  {
    label: 'Echo Protocol',
    href: 'https://quantumagentlab.com/research/echo',
    detail: 'Hardware-executed echo characterization',
  },
]
