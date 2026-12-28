export const SITE_URL = 'https://www.quantumosiris.com'
export const AGENT_LAB_URL = 'https://quantumagentlab.com'
export const GITHUB_URL = 'https://github.com/quantum-osiris'
export const CONTACT_EMAIL = 'devin@quantumosiris.com'

export const MAIN_NAV = [
  { href: '/results', label: 'Results' },
  { href: '/corrections', label: 'Corrections' },
  { href: '/software', label: 'Software' },
  { href: '/dna-lang', label: 'DNA-Lang' },
  { href: '/android', label: 'Android' },
  { href: '/about', label: 'About' },
] as const

export const FOOTER_NAV = [
  { href: '/notes', label: 'Notes' },
  { href: '/research', label: 'Planned research' },
  { href: '/systems', label: 'Systems map' },
  { href: '/mission-control', label: 'Program board' },
  { href: '/workbench', label: 'Operator workbench' },
] as const

/** Public pages that search engines should list. */
export const SITEMAP_PATHS = [
  '/',
  ...MAIN_NAV.map((item) => item.href),
  '/notes',
  '/research',
  '/systems',
  '/mission-control',
] as const
