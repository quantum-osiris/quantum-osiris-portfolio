/**
 * Central release configuration and Node Alpha architecture facts for the
 * HORUS Mobile Edge & Android Ecosystem hub (/android + homepage strip).
 *
 * Artifact URLs and SHA-256 checksums are env-overridable
 * (NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL / NEXT_PUBLIC_HORUS_APP_APK_URL and the
 * matching _SHA256 keys). When an override is absent the resolver falls back to
 * the project GitHub Releases *page* — never a guessed asset URL — so no dead
 * 404 link can be rendered. Checksums are never invented: an unpublished
 * digest stays null and the UI says so.
 */

export const NODE_ALPHA = {
  device: 'Samsung Galaxy Z Fold 8',
  model: 'SM-F971U1',
  platform: 'ARM64 · Android 17 · SDK 37',
  runtime: 'Termux · HORUS Android · NEXUS-IME-001',
} as const

export const NODE_BETA = {
  platform: 'Windows 11 · x86_64 WSL2 Ubuntu 26.04 LTS',
  cpu: 'Intel Core Ultra 9 290HX Plus',
  gpu: 'RTX 5070 Ti CUDA workstation',
  pairing: 'TLS-only ADB + Tailscale mesh',
} as const

export const KEYBOARD_FACTS: readonly string[] = [
  'Zero-INTERNET permission architecture enforced at the Android OS manifest level — keystrokes cannot exfiltrate over the network.',
  'Foldable ergonomics: precision 0.37 / 0.26 / 0.37 split layout weights with real-time user-adjustable split-gap and keyboard-height sliders.',
  'onEvaluateFullscreenMode() = false — the IME never hijacks landscape or unfolded viewports.',
  'RepeatingBackspaceKey with WebView composing stability, sub-150ms keystroke latency, and a Sovereign US technical/coding symbol layer.',
  'AST Semantic Clipboard Bridge: syntax-aware code, OpenQASM 3.0, and terminal block paste handling across split-screen panes.',
]

export const APP_FACTS: readonly string[] = [
  'Cross-surface interception: 3-window foldable HUD orchestration, system-wide ACTION_PROCESS_TEXT selection interceptor, and OsirisVoiceInteractionService.',
  'Termux & dual-node mesh: UNIX domain socket IPC into local Termux/Linux environments, error-detecting terminal workflows, and loopback (127.0.0.1) tunnels.',
  'Tailscale mesh + TLS-only Wireless Debugging sync to Node Beta (:8080 Edge Bridge and :8790 local Ollama worker); cleartext tcpip 5555 is blocked by policy.',
  'Hardware-backed attestation: Android Keystore ECDSA P-256 + wrapped Ed25519 signing for SYS-021 RFC 8785 hash-chained mobile execution receipts.',
]

export const PAIRING_QUICKSTART = `# Node Alpha (Termux) <-> Node Beta pairing quickstart
# 1. Tailscale mesh up on both nodes, then TLS-only wireless debugging:
adb pair <fold8-ip>:<pair-port>     # TLS pairing (cleartext tcpip 5555 is blocked by policy)
adb connect <fold8-ip>:<tls-port>
# 2. Loopback forwards on Node Beta (mirrored WSL2 networking):
adb forward tcp:8080 tcp:8080       # Edge Bridge
adb forward tcp:8790 tcp:8790       # local Ollama worker
adb forward --list`

export type ReleaseCardId = 'horus-keyboard' | 'horus-app' | 'qal-android'

export interface ReleaseCardConfig {
  id: ReleaseCardId
  name: string
  packageLabel: string
  versionLabel: string
  status: 'download' | 'coming-soon'
  ctaLabel: string
  /** Env key holding an override artifact URL (NEXT_PUBLIC_*). */
  envUrlKey: 'NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL' | 'NEXT_PUBLIC_HORUS_APP_APK_URL' | null
  /** Env key holding an override SHA-256 hex digest (64 lowercase/uppercase hex chars). */
  envSha256Key: 'NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256' | 'NEXT_PUBLIC_HORUS_APP_APK_SHA256' | null
  /** Fallback links to a releases *page* (never a guessed asset URL). */
  fallbackUrl: string
  fallbackLabel: string
  repoUrl: string
  scope: readonly string[]
}

export const RELEASE_CARDS: readonly ReleaseCardConfig[] = [
  {
    id: 'horus-keyboard',
    name: 'Android Keyboard Powered by HORUS (NEXUS-IME-001)',
    packageLabel: 'NEXUS-IME-001 · OsirisSmartKeyboardService',
    versionLabel: 'v0.3.0-horus-keyboard · ARM64 / Android 14–17+',
    status: 'download',
    ctaLabel: 'Download HORUS Keyboard APK',
    envUrlKey: 'NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL',
    envSha256Key: 'NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256',
    fallbackUrl: 'https://github.com/quantum-osiris/horus/releases',
    fallbackLabel: 'Browse GitHub Releases (quantum-osiris/horus)',
    repoUrl: 'https://github.com/quantum-osiris/horus',
    scope: [
      'Zero-INTERNET manifest verified badge',
      'Split-gap & keyboard-height sliders · 0.37 / 0.26 / 0.37 split weights',
      'Sub-150ms keystroke latency · Sovereign US technical symbol layer',
    ],
  },
  {
    id: 'horus-app',
    name: 'HORUS Android App (org.horus.app)',
    packageLabel: 'org.horus.app · Foldable Workstation Release',
    versionLabel: 'org.horus.app · ARM64',
    status: 'download',
    ctaLabel: 'Download HORUS Android APK',
    envUrlKey: 'NEXT_PUBLIC_HORUS_APP_APK_URL',
    envSha256Key: 'NEXT_PUBLIC_HORUS_APP_APK_SHA256',
    fallbackUrl: 'https://github.com/quantum-osiris/horus/releases',
    fallbackLabel: 'Browse GitHub Releases (quantum-osiris/horus)',
    repoUrl: 'https://github.com/quantum-osiris/horus',
    scope: [
      '3-window foldable HUD · ACTION_PROCESS_TEXT interceptor · OsirisVoiceInteractionService',
      'Hardware Keystore attestation (ECDSA P-256 + wrapped Ed25519)',
      'Termux + Tailscale + TLS ADB Node Beta pairing quickstart included',
    ],
  },
  {
    id: 'qal-android',
    name: 'Quantum Agent Lab for Android',
    packageLabel: 'Native companion for quantumagentlab.com',
    versionLabel: 'Release scope preview',
    status: 'coming-soon',
    ctaLabel: 'Open Web Workbench (quantumagentlab.com)',
    envUrlKey: null,
    envSha256Key: null,
    fallbackUrl: 'https://quantumagentlab.com',
    fallbackLabel: 'quantumagentlab.com',
    repoUrl: 'https://github.com/quantum-osiris/quantum-ide',
    scope: [
      'Mobile QPU job queue telemetry and completion alerts (IBM Heron r2, BlueQubit, Quantinuum Nexus)',
      'Live circuit depth and equivalence HUD',
      'BYOK AI copilot circuit/paper review',
      'Hardware-backed Android Keystore SYS-021 QPU submission approval signing',
    ],
  },
]

export interface ResolvedReleaseCard extends ReleaseCardConfig {
  downloadUrl: string
  urlSource: 'env' | 'fallback'
  sha256: string | null
}

const HTTPS_URL = /^https:\/\/[^\s]+$/i
const SHA256_HEX = /^[0-9a-f]{64}$/i

export type EnvLike = Record<string, string | undefined>

/**
 * Pure resolver: env override (https only) wins, otherwise the GitHub Releases
 * page fallback. SHA-256 is accepted only as 64 hex chars; anything else stays
 * null so an unverifiable digest is never displayed.
 */
export function resolveReleaseCard(config: ReleaseCardConfig, env: EnvLike): ResolvedReleaseCard {
  const envUrl = config.envUrlKey ? env[config.envUrlKey] : undefined
  const url = envUrl && HTTPS_URL.test(envUrl) ? envUrl : config.fallbackUrl
  const envSha = config.envSha256Key ? env[config.envSha256Key] : undefined
  const sha256 = envSha && SHA256_HEX.test(envSha) ? envSha.toLowerCase() : null
  return {
    ...config,
    downloadUrl: url,
    urlSource: envUrl && HTTPS_URL.test(envUrl) ? 'env' : 'fallback',
    sha256,
  }
}

export function resolveReleaseCards(env: EnvLike): ResolvedReleaseCard[] {
  return RELEASE_CARDS.map((card) => resolveReleaseCard(card, env))
}

/** Process env shape used by Next.js (NEXT_PUBLIC_* is inlined at build time). */
export function currentPublicEnv(): EnvLike {
  return {
    NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL: process.env.NEXT_PUBLIC_HORUS_KEYBOARD_APK_URL,
    NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256: process.env.NEXT_PUBLIC_HORUS_KEYBOARD_APK_SHA256,
    NEXT_PUBLIC_HORUS_APP_APK_URL: process.env.NEXT_PUBLIC_HORUS_APP_APK_URL,
    NEXT_PUBLIC_HORUS_APP_APK_SHA256: process.env.NEXT_PUBLIC_HORUS_APP_APK_SHA256,
  }
}
