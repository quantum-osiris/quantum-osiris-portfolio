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
    title: 'Platform code',
    links: [
      { label: 'quantum-osiris', href: 'https://github.com/quantum-osiris', hint: 'GitHub profile' },
      { label: 'quantum-ide', href: 'https://github.com/quantum-osiris/quantum-ide', hint: 'IDE, private repo' },
      { label: 'osiris-cli', href: 'https://github.com/quantum-osiris/osiris-cli', hint: 'Governed console' },
      { label: 'osiris-governance', href: 'https://github.com/quantum-osiris/osiris-governance', hint: 'Capability governor' },
    ],
  },
  {
    title: 'Research code',
    links: [
      { label: 'dnalang-core', href: 'https://github.com/quantum-osiris/dnalang-core', hint: 'Language and compiler' },
      { label: 'bridge', href: 'https://github.com/quantum-osiris/bridge', hint: 'DD search controller' },
      { label: 'organism_sim', href: 'https://github.com/quantum-osiris/organism_sim', hint: 'Artificial-life sim' },
      { label: 'qLDPC challenge', href: 'https://github.com/unitaryfoundation/qldpc-challenge', hint: 'Frontier board' },
    ],
  },
  {
    title: 'Quantum & research',
    links: [
      { label: 'IBM Quantum', href: 'https://quantum.cloud.ibm.com', hint: 'Jobs and backends' },
      { label: 'Zenodo uploads', href: 'https://zenodo.org/me/uploads', hint: 'Records and DOIs' },
      { label: 'OSIRIS record', href: 'https://zenodo.org/records/23991499', hint: 'Zenodo 23991499' },
      { label: 'arXiv quant-ph', href: 'https://arxiv.org/list/quant-ph/new', hint: 'New papers' },
    ],
  },
  {
    title: 'Local node',
    links: [
      { label: 'Ollama API', href: 'http://localhost:11434', hint: 'localhost:11434' },
      { label: 'Ground station', href: 'http://localhost:3077', hint: 'localhost:3077' },
      { label: 'Dev server', href: 'http://localhost:3000', hint: 'localhost:3000' },
      { label: 'Router', href: 'http://192.168.1.1', hint: 'Gateway admin' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Vercel', href: 'https://vercel.com/dashboard', hint: 'Deployments' },
      { label: 'v0', href: 'https://v0.app', hint: 'Build UI' },
      { label: 'WSL docs', href: 'https://learn.microsoft.com/windows/wsl/', hint: 'Microsoft Learn' },
      { label: 'NVIDIA drivers', href: 'https://www.nvidia.com/en-us/drivers/', hint: 'GPU + CUDA on WSL' },
    ],
  },
]

export type Spec = {
  label: string
  value: string
  detail?: string
}

export const workstation = {
  hostname: 'LAPTOP-64AMHEOO',
  os: 'Windows 11 Home 26H2',
  build: '26300.9974',
  specs: [
    { label: 'CPU', value: 'Core Ultra 7 356H', detail: '1.90 GHz base' },
    { label: 'Memory', value: '32 GB', detail: '31.5 GB usable' },
    { label: 'GPU', value: 'RTX 5050 Laptop', detail: '8 GB VRAM' },
    { label: 'iGPU', value: 'Intel Graphics', detail: '128 MB' },
    { label: 'Storage', value: '120 / 954 GB', detail: '87% free' },
    { label: 'Input', value: '10-point touch', detail: 'Pen supported' },
  ] satisfies Spec[],
  storageUsedPct: Math.round((120 / 954) * 100),
}

export const principle = 'Models propose. Code decides, measures and records. Governance authorizes.'
