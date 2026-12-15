'use client'

import { useState, useSyncExternalStore } from 'react'
import { Ban, ExternalLink, Terminal, Usb } from 'lucide-react'

import { PROVISION_URL, TIER_A_PREFLIGHT, TIER_B_FALLBACK, WSLCONFIG } from '@/lib/android-suite-data'
import { CopyableCode } from './copyable-code'
import { SegmentedControl } from './segmented-control'

type Tier = 'a' | 'b'

const noopSubscribe = () => () => {}

function useWebUsbSupport() {
  return useSyncExternalStore(
    noopSubscribe,
    () => 'usb' in navigator,
    () => null,
  )
}

export function DualNodeProvisioner() {
  const [tier, setTier] = useState<Tier>('a')
  const webUsb = useWebUsbSupport()

  return (
    <article aria-labelledby="provision-heading" className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <header className="flex flex-col gap-1.5">
        <p className="font-mono text-xs text-primary">Node Alpha (WSL2) · Node Beta (Fold)</p>
        <h3 id="provision-heading" className="text-base font-semibold text-foreground">
          Dual-node provisioner
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Choose a tier for pairing the workstation and phone. Both upgrade in place with{' '}
          <code className="font-mono text-xs text-foreground">install -r</code>.
        </p>
      </header>

      <SegmentedControl
        label="Provisioning tier"
        value={tier}
        onChange={setTier}
        options={[
          { value: 'a', label: 'Tier A · WSL2 + ADB', icon: Terminal },
          { value: 'b', label: 'Tier B · WebUSB', icon: Usb },
        ]}
      />

      {tier === 'a' ? (
        <div className="flex flex-col gap-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Mirrored networking lets WSL2 share the Windows loopback, so forwarded device ports reach Node Alpha at{' '}
            <code className="font-mono text-foreground">127.0.0.1</code>. The script backs up any existing{' '}
            <code className="font-mono text-foreground">.wslconfig</code> before replacing it.
          </p>
          <CopyableCode label="%USERPROFILE%\.wslconfig" code={WSLCONFIG} />
          <CopyableCode label="preflight.ps1" code={TIER_A_PREFLIGHT} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Chromium browsers can talk to the phone over WebUSB to check the APK signer and upgrade in place, with no
            local SDK.
          </p>
          <p className="font-mono text-[11px] text-muted-foreground" aria-live="polite">
            {webUsb === null
              ? 'Checking this browser…'
              : webUsb
                ? 'This browser supports WebUSB.'
                : 'This browser has no WebUSB. Use Chrome or Edge on desktop.'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PROVISION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Open quantumagentlab.com/provision
              <ExternalLink className="size-3" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <span className="rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
              not live yet
            </span>
          </div>
          <CopyableCode label="CLI fallback" code={TIER_B_FALLBACK} />
        </div>
      )}

      <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-xs leading-relaxed text-foreground">
        <Ban className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden="true" />
        <span>
          Never <code className="font-mono">adb uninstall</code> or <code className="font-mono">pm clear</code>. On a
          signer mismatch, the deploy gate stops before installing and keeps your on-device ledger.
        </span>
      </p>
    </article>
  )
}
