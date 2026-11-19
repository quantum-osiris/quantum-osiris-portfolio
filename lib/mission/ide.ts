export const DEFAULT_IDE_BASE_URL = 'http://localhost:3000'

export interface IdeDestination {
  id: string
  label: string
  path: string
  hint: string
}

export const IDE_DESTINATIONS: readonly IdeDestination[] = [
  { id: 'editor', label: 'Editor', path: '/ide-platform/editor', hint: 'Code workspace' },
  { id: 'terminal', label: 'Terminal', path: '/ide-platform/terminal', hint: 'OSIRIS terminal' },
  { id: 'notebook', label: 'DNA Notebook', path: '/dna-notebook', hint: 'Cells and runs' },
  { id: 'bridge', label: 'OSIRIS Bridge', path: '/osiris-bridge', hint: 'Intent to plan' },
  { id: 'stack', label: 'Sovereign Stack', path: '/sovereign-stack', hint: 'Governance layers' },
]

export type IdeBaseResult = { ok: true; url: string } | { ok: false; reason: string }

export function parseIdeBaseUrl(raw: string): IdeBaseResult {
  if (typeof raw !== 'string') return { ok: false, reason: 'Enter an address such as http://localhost:3000.' }

  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return { ok: false, reason: 'Enter an address such as http://localhost:3000.' }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: 'The address must start with http:// or https://.' }
  }
  if (url.username !== '' || url.password !== '') {
    return { ok: false, reason: 'Remove the user name and password from the address.' }
  }
  if (url.search !== '' || url.hash !== '') {
    return { ok: false, reason: 'Remove the query string and fragment from the address.' }
  }
  return { ok: true, url: `${url.origin}${url.pathname.replace(/\/+$/, '')}` }
}

export function ideUrl(base: string, path: string): string {
  return `${base}${path}`
}
