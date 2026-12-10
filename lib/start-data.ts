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
      { label: 'Ollama API', href: 'http://localhost:11434', hint: 'Mentor routing (:11434)' },
      { label: 'OSIRIS daemon', href: 'http://127.0.0.1:8765', hint: 'Loopback API (:8765)' },
      { label: 'Ground station', href: 'http://localhost:3077', hint: 'XT505 gate (:3077)' },
      { label: 'HELIX IDE', href: 'http://localhost:3000', hint: 'localhost:3000' },
    ],
  },
  {
    title: 'Portals & archives',
    links: [
      { label: 'quantum-osiris', href: 'https://github.com/quantum-osiris', hint: 'Canonical GitHub org' },
      { label: 'quantumosiris.com', href: 'https://quantumosiris.com', hint: 'Static record board' },
      { label: 'quantumagentlab.com', href: 'https://www.quantumagentlab.com', hint: 'HELIX Workbench' },
      { label: 'IBM Quantum', href: 'https://quantum.cloud.ibm.com', hint: 'Heron r2 backends' },
    ],
  },
]

export const principle = 'Models propose. Code decides, measures and records. Governance authorizes.'
