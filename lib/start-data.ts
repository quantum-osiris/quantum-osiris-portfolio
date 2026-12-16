import type { LoopbackNodeManifest } from '@/lib/mission/loopback'

export type SearchEngine = {
  id: string
  label: string
  url: string
}

export const searchEngines: SearchEngine[] = [
  { id: 'google', label: 'Google', url: 'https://www.google.com/search?q=' },
  { id: 'ddg', label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/search?type=code&q=' },
  { id: 'arxiv', label: 'arXiv', url: 'https://arxiv.org/a/search?query=' },
  { id: 'scholar', label: 'Scholar', url: 'https://scholar.google.com/scholar?q=' },
]

export type QuickLink = {
  label: string
  href: string
  hint: string
}

export type LinkGroup = {
  title: string
  links: QuickLink[]
  note?: string
}

export const linkGroups: LinkGroup[] = [
  {
    title: 'Governed runtime',
    links: [
      { label: 'osiris-cli', href: 'https://github.com/quantum-osiris/osiris-cli', hint: 'Canonical L0–L8 console' },
      { label: 'osiris-governance', href: 'https://github.com/quantum-osiris/osiris-governance', hint: 'RFC 8785 & grants' },
      { label: 'osiris-android', href: 'https://github.com/quantum-osiris/osiris-android', hint: 'Kotlin edge & IME' },
      { label: 'osiris-cybercontext', href: 'https://github.com/devinphillipdavis/osiris-cybercontext', hint: 'BEIR & SSHSIG capsules' },
    ],
  },
  {
    title: 'Compiler & QEC',
    links: [
      { label: 'dnalang-core', href: 'https://github.com/quantum-osiris/dnalang-core', hint: 'OpenQASM 3 & LCID/PCID' },
      { label: 'osiris-qec', href: 'https://github.com/quantum-osiris/osiris-qec', hint: '[[16,2,4]] & Shor N=15/21' },
      { label: 'quantinuum-qccd', href: 'https://github.com/quantum-osiris/quantinuum-qccd-showcase', hint: 'TKET, Guppy & [[72,12,6]]' },
      { label: 'qldpc-challenge', href: 'https://github.com/devinphillipdavis/qldpc-challenge', hint: 'Bivariate-Bicycle search' },
    ],
  },
  {
    title: 'Zenodo artifacts',
    links: [
      { label: 'OSIRIS-QEC-001', href: 'https://doi.org/10.5281/zenodo.24293756', hint: '393,216 shots · ibm_fez' },
      { label: 'OSIRIS-HP-004 v2.1', href: 'https://doi.org/10.5281/zenodo.24486953', hint: '585,728 shots · 2 QPUs' },
      { label: 'OSIRIS v5.3.0 DD', href: 'https://doi.org/10.5281/zenodo.23983003', hint: 'E3–E4 & ZZ-Ramsey' },
      { label: 'BitArray Audit', href: 'https://doi.org/10.5281/zenodo.24486962', hint: '59 jobs · qdecode v1.1.0' },
    ],
  },
  {
    title: 'Local node',
    links: [
      {
        label: 'OSIRIS Workbench Daemon',
        href: 'http://127.0.0.1:8788',
        hint: 'Loopback API (127.0.0.1:8788)',
      },
      {
        label: 'CLI Worker (:8790 NDJSON)',
        href: 'http://127.0.0.1:8790',
        hint: 'NDJSON CLI worker (127.0.0.1:8790)',
      },
      { label: 'Ollama API', href: 'http://localhost:11434', hint: 'Mentor routing (:11434)' },
      { label: 'Ground station', href: 'http://localhost:3077', hint: 'XT505 gate (:3077)' },
      { label: 'HELIX IDE', href: 'http://localhost:3000', hint: 'localhost:3000' },
      {
        label: 'OSIRIS NEXUS IME (Spec)',
        href: 'https://github.com/quantum-osiris/osiris-android',
        hint: ':8765 reserved for on-device Android IME',
      },
    ],
    note: 'Port :8765 is reserved strictly for on-device Android IME isolation (OSIRIS-ANDROID-SPEC-001) and is never targeted by desktop browsers.',
  },
  {
    title: 'Portals & archives',
    links: [
      { label: 'quantum-osiris', href: 'https://github.com/quantum-osiris', hint: 'Canonical GitHub org' },
      { label: 'quantumosiris.com', href: 'https://quantumosiris.com', hint: 'Static record board' },
      { label: 'quantumagentlab.com', href: 'https://quantumagentlab.com', hint: 'HELIX Workbench' },
      { label: 'IBM Quantum', href: 'https://quantum.cloud.ibm.com', hint: 'Heron r2 backends' },
    ],
  },
]

export type Spec = {
  label: string
  value: string
  detail?: string
}

export type SubstrateNode = {
  id: 'node-beta' | 'node-alpha'
  title: string
  role: string
  platform: string
  specs: Spec[]
  note: string
}

export const ARCHITECTURE_MANIFEST_SCHEMA = 'osiris.architecture_manifest.v1'
export const ARCHITECTURE_SNAPSHOT_LABEL = 'Static Snapshot · Dec 2026'

export const ARCHITECTURE_EPISTEMIC_NOTE =
  'Epistemic transparency: In Static Evaluator Mode, all Dual-Substrate Engineering Mesh figures are rendered from the static snapshot of osiris.architecture_manifest.v1 (Dec 2026) — browsers cannot read local CPU, GPU, or Android Keystore hardware directly. Fields reflect live daemon status only while explicitly paired over 127.0.0.1:8788 (/v1/manifest).'

export const substrateNodes: readonly SubstrateNode[] = [
  {
    id: 'node-beta',
    title: 'Node Beta · Primary Workstation',
    role: 'x86_64 Compute & QPU Orchestrator',
    platform: 'Acer Predator · Windows 11 (10.0.29716) + Ubuntu 26.04.1 LTS (WSL2)',
    specs: [
      {
        label: 'Platform',
        value: 'Acer Predator · Windows 11 (10.0.29716) + Ubuntu 26.04.1 LTS (WSL2)',
      },
      {
        label: 'CPU',
        value: 'Intel Core Ultra 9 290HX Plus',
      },
      {
        label: 'GPU',
        value: 'NVIDIA GeForce RTX 5070 Ti Laptop GPU · 12 GB GDDR7 (12,227 MB) · CUDA 13.5 · Driver 621.47',
      },
      {
        label: 'Memory & Storage',
        value: '16.0 GB RAM (15.4 GiB usable) · 953.9 GB + 1.8 TB NVMe SSDs',
      },
      {
        label: 'Horizon & Loopback',
        value: '1800.0 s horizon · Capsule API 127.0.0.1:8788 · Worker 127.0.0.1:8790',
      },
    ],
    note: 'Primary x86_64 governed compute & QPU orchestration substrate hosting osiris-cli (L0–L8), dnalang-core, and the opt-in :8788 capsule/workbench API.',
  },
  {
    id: 'node-alpha',
    title: 'Node Alpha · Sovereign Mobile Edge & Co-Signer',
    role: 'ARM64 Foldable Node',
    platform: 'Samsung Galaxy Z Fold 8 (SM-F971U1 / SM8850) · 12 GB RAM · Android 17 (SDK 37)',
    specs: [
      {
        label: 'Platform',
        value: 'Samsung Galaxy Z Fold 8 (SM-F971U1 / SM8850) · 12 GB RAM · Android 17 (SDK 37)',
      },
      {
        label: 'Stack',
        value: 'osiris-android (9-module Kotlin/Compose + Gboard-ergonomic NEXUS IME) + osiris-edge-bridge + Termux',
      },
      {
        label: 'Attestation & Conduits',
        value:
          'Android Keystore ECDSA P-256 wrapping Ed25519 receipts (CLM-010 honest tiering) · 300.0 s horizon · Bridge 127.0.0.1:8080 · On-device IME 127.0.0.1:8765',
      },
    ],
    note: 'Sovereign ARM64 foldable edge node and co-signer identified strictly by model and platform; port :8765 stays isolated on-device for OsirisSmartKeyboardService HUD intake.',
  },
]

export function hydrateSubstrateNodes(manifest: LoopbackNodeManifest | null): SubstrateNode[] {
  if (!manifest) return substrateNodes.map((node) => ({ ...node, specs: [...node.specs] }))

  const serviceLabel =
    typeof manifest.service === 'string' && manifest.service.trim()
      ? `${manifest.service.trim()}${typeof manifest.version === 'string' && manifest.version.trim() ? ` (${manifest.version.trim()})` : ''}`
      : 'osiris-workbench'

  const betaStatus =
    (typeof manifest.nodeBetaStatus === 'string' && manifest.nodeBetaStatus.trim()) ||
    (typeof manifest.node_beta_status === 'string' && manifest.node_beta_status.trim()) ||
    (typeof manifest.nodes?.beta?.status === 'string' && String(manifest.nodes.beta.status).trim()) ||
    `Active · ${serviceLabel} responding on 127.0.0.1:8788`

  const alphaStatus =
    (typeof manifest.nodeAlphaStatus === 'string' && manifest.nodeAlphaStatus.trim()) ||
    (typeof manifest.node_alpha_status === 'string' && manifest.node_alpha_status.trim()) ||
    (typeof manifest.nodes?.alpha?.status === 'string' && String(manifest.nodes.alpha.status).trim()) ||
    'Not reported in /v1/manifest (pair over 127.0.0.1:8080 bridge to inspect edge status)'

  return substrateNodes.map((node) => ({
    ...node,
    specs: [
      ...node.specs,
      {
        label: 'Live Daemon Status (:8788)',
        value: node.id === 'node-beta' ? betaStatus : alphaStatus,
      },
    ],
  }))
}

export const principle = 'Models propose. Code decides, measures and records. Governance authorizes.'
