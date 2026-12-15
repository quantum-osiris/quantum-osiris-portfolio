// Facts for the Android & Foldable Edge showcase, taken from the quantum-osiris source
// repositories. Release artifacts are resolved live from the GitHub Releases API
// (see lib/android-releases.ts); nothing here invents a digest or download URL.

export const GITHUB_ORG = 'quantum-osiris'

export type SuiteRepoId = 'osiris-android' | 'osiris-edge-bridge' | 'osiris-mobile-termux'

export interface SuiteRepo {
  id: SuiteRepoId
  role: string
  packageName: string
  loopback: string | null
  summary: string
  latestTag: string | null
}

export const SUITE_REPOS: readonly SuiteRepo[] = [
  {
    id: 'osiris-android',
    role: 'NEXUS IME & governed broker',
    packageName: 'org.osiris.android',
    loopback: null,
    summary:
      'OsirisSmartKeyboardService, PrivacyInputFilter and the posture-aware ImeWindowModeController. Keyboard module ships a zero-network-dependency test.',
    latestTag: 'v1.0.0-gate0',
  },
  {
    id: 'osiris-edge-bridge',
    role: 'Node Alpha loopback bridge',
    packageName: 'com.osiris.edge.bridge',
    loopback: '127.0.0.1:8080',
    summary:
      'Ed25519-signed requests with a 300 s replay guard, attested SSE responses and a SHA-256 hash-chained ledger verified by /readyz.',
    latestTag: null,
  },
  {
    id: 'osiris-mobile-termux',
    role: 'Termux harness & IME bridge daemon',
    packageName: 'osiris-ime-bridge (Termux)',
    loopback: '127.0.0.1:8420',
    summary:
      'Binds loopback only. Every request and reply is HMAC-SHA256 signed with a 0600 pairing key; nothing is dispatched until the operator taps.',
    latestTag: 'v0.5.0-edge-beta',
  },
]

export type PostureId = 'cover' | 'unfolded' | 'dex'

export interface Posture {
  id: PostureId
  label: string
  shortLabel: string
  bucket: 'COVER_COMPACT' | 'INNER_UNFOLDED' | 'EXTERNAL_DEX'
  windowMode: 'DOCKED_STANDARD' | 'DOCKED_SPLIT' | 'DEX_EXTERNAL_BAR'
  trigger: string
  behavior: string
}

export const POSTURES: readonly Posture[] = [
  {
    id: 'cover',
    label: 'Cover Screen',
    shortLabel: 'Cover',
    bucket: 'COVER_COMPACT',
    windowMode: 'DOCKED_STANDARD',
    trigger: 'screenWidthDp < 600',
    behavior: 'Single docked keyboard. Slash intents collapse into one preview card above the keys.',
  },
  {
    id: 'unfolded',
    label: 'Unfolded Split-Thumb NEXUS Deck',
    shortLabel: 'Unfolded',
    bucket: 'INNER_UNFOLDED',
    windowMode: 'DOCKED_SPLIT',
    trigger: 'inner display, hinge flat',
    behavior: 'Thumb halves dock to each edge; toggleSplitSpine() exposes hinge-spine keys mapped to an idempotent allowlist.',
  },
  {
    id: 'dex',
    label: 'DeX / scrcpy Desktop',
    shortLabel: 'DeX / scrcpy',
    bucket: 'EXTERNAL_DEX',
    windowMode: 'DEX_EXTERNAL_BAR',
    trigger: 'external display + hardware keyboard',
    behavior: 'Keys hide behind a 52 dp command bar; the physical keyboard types and the bar stages intents.',
  },
]

export type FieldKindId = 'code' | 'password' | 'otp'

export interface FieldKind {
  id: FieldKindId
  label: string
  inputSignal: string
  sensitive: boolean
}

// Mirrors PrivacyInputFilter: password/PIN input variations, FLAG_SECURE windows and the
// SENSITIVE_AUTOFILL_HINTS set disable predictions, telemetry and intent conversion.
export const FIELD_KINDS: readonly FieldKind[] = [
  { id: 'code', label: 'Code editor', inputSignal: 'TYPE_CLASS_TEXT', sensitive: false },
  { id: 'password', label: 'Password', inputSignal: 'TYPE_TEXT_VARIATION_PASSWORD (0x80)', sensitive: true },
  { id: 'otp', label: 'SMS OTP', inputSignal: 'autofillHints = smsOTPCode', sensitive: true },
]

export function assessField(kind: FieldKind) {
  return {
    isRedactedSensitiveField: kind.sensitive,
    predictionsEnabled: !kind.sensitive,
    telemetryLoggingEnabled: false,
    osirisIntentConversionAllowed: !kind.sensitive,
    crossAppExfiltrationBlocked: true,
  }
}

export interface ApkArtifact {
  repo: SuiteRepoId
  assetName: string
  description: string
}

export const APK_ARTIFACTS: readonly ApkArtifact[] = [
  {
    repo: 'osiris-android',
    assetName: 'osiris-android-release.apk',
    description: 'NEXUS keyboard, broker service, quick tile and share targets.',
  },
  {
    repo: 'osiris-edge-bridge',
    assetName: 'osiris-edge-bridge-release.apk',
    description: 'Loopback micro-server for Node Alpha with attested responses.',
  },
]

// Only the first 4 bytes were supplied by the operator. The full 32-byte apksigner
// digest has not been published, so it is never copied or presented as verifiable.
export const SIGNING_CERT = {
  knownPrefix: '94b33f7c',
  fullSha256: null as string | null,
  verifyCommand: 'apksigner verify --print-certs osiris-android-release.apk',
}

export const PROVISION_URL = 'https://quantumagentlab.com/provision'

export const WSLCONFIG = `[wsl2]
memory=8GB
networkingMode=mirrored`

export const TIER_A_PREFLIGHT = `# Tier A preflight: run in Windows PowerShell (not elevated)
$cfg = Join-Path $env:USERPROFILE '.wslconfig'
if (Test-Path $cfg) { Copy-Item $cfg "$cfg.bak" -Force }
@"
${WSLCONFIG}
"@ | Set-Content -Path $cfg -Encoding ascii
wsl --shutdown
wsl --status

# ADB loopback: host 127.0.0.1 -> device (mirrored WSL shares host loopback)
adb devices -l
adb forward tcp:8420 tcp:8420   # osiris-ime-bridge (Termux)
adb forward tcp:8080 tcp:8080   # osiris-edge-bridge
adb forward --list`

export const TIER_B_FALLBACK = `apksigner verify --print-certs osiris-android-release.apk
adb install -r osiris-android-release.apk   # in-place upgrade only`

export function releasesPageUrl(repo: SuiteRepoId) {
  return `https://github.com/${GITHUB_ORG}/${repo}/releases`
}
