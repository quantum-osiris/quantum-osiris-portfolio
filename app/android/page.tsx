import type { Metadata } from 'next'

import { CopyButton } from '@/components/copy-button'
import { PageIntro, PageShell } from '@/components/page-shell'
import { buttonVariants } from '@/components/ui/button'
import { getHorusRelease, HORUS_APK_URL, HORUS_REPO, PERMISSIONS } from '@/lib/android'
import { formatDate } from '@/lib/results'

export const metadata: Metadata = {
  title: 'HORUS for Android',
  description:
    'Download the HORUS Android app: a coding workspace and keyboard for foldable phones that pairs with your own computer.',
  alternates: { canonical: '/android' },
}
export const revalidate = 3600

const TERMUX_SETUP =
  "mkdir -p ~/.termux && printf '\\nallow-external-apps=true\\n' >> ~/.termux/termux.properties && termux-reload-settings"

const WORKSPACES = [
  { name: 'Missions', text: 'Chat with an agent running on your computer or in Termux, review its changes, and approve or stop it.' },
  { name: 'Code', text: 'An editor and a terminal, with tools that explain, test or refactor the text you select.' },
  { name: 'Quantum', text: 'Circuits and a lab view for small quantum programs.' },
  { name: 'Brief', text: 'A daily summary of open work.' },
]

const KEYBOARD = [
  'Splits into two halves on an unfolded phone. The gap holds editing keys and text tools sized to the space.',
  'Text tools fix grammar, shorten, rewrite or draft code. The result is shown first, and your text changes only when you tap Replace or Insert.',
  'With a model loaded on the phone, those tools work offline. Otherwise the text goes to your own paired computer, after a second tap.',
  'In password and other sensitive fields the tools switch off.',
]

export default async function AndroidPage() {
  const { release, live } = await getHorusRelease()
  const megabytes = Math.round(release.sizeBytes / 1_000_000)

  return (
    <PageShell className="flex flex-col gap-16">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="flex flex-col gap-7">
          <PageIntro title="HORUS for Android">
            <p>
              A coding workspace and a keyboard in one app. It is designed around foldable phones and works with agents
              running on your own computer.
            </p>
          </PageIntro>
          <div className="flex flex-col gap-2">
            <p>
              <a href={HORUS_APK_URL} className={buttonVariants({ size: 'lg' })}>
                Download HORUS.apk ({megabytes} MB)
              </a>
            </p>
            <p className="text-base text-muted-foreground">
              Needs Android 13 or newer. It is distributed through GitHub, not the Play Store.
            </p>
          </div>
        </div>
        <section aria-labelledby="release-heading" className="border-t border-border pt-4">
          <h2 id="release-heading" className="text-xl font-bold">
            Version {release.version}
          </h2>
          <dl className="mt-3 flex flex-col gap-3 text-base">
            <div>
              <dt className="text-muted-foreground">Released</dt>
              <dd>{formatDate(release.publishedAt.slice(0, 10))}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Built from</dt>
              <dd>
                <a href={`https://github.com/${HORUS_REPO}/commit/${release.commit}`} className="link font-mono">
                  {release.commit.slice(0, 10)}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">SHA-256 of the file</dt>
              <dd className="font-mono break-all">{release.sha256}</dd>
            </div>
          </dl>
          {live ? null : (
            <p className="mt-3 text-base text-muted-foreground">
              GitHub could not be reached just now, so these are the details from December 28, 2026. The download may be
              newer.
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="install-heading">
        <h2 id="install-heading" className="section-title">
          Install it
        </h2>
        <ol className="measure mt-5 flex list-decimal flex-col gap-3 pl-6 marker:font-bold">
          <li>Download the file on your phone and open it.</li>
          <li>If Android asks, allow your browser or file manager to install apps.</li>
          <li>Tap Install.</li>
        </ol>
        <p className="measure mt-5">
          If you already have a HORUS app you built yourself, it is signed with a different key and Android will not update
          it. Uninstalling it deletes its data, so save anything you need first.
        </p>
        <details className="measure mt-6">
          <summary className="cursor-pointer font-bold">Run the HORUS command line on the phone as well</summary>
          <div className="mt-4 flex flex-col gap-4">
            <p>This is optional. The app runs without it.</p>
            <ol className="flex list-decimal flex-col gap-3 pl-6 marker:font-bold">
              <li>
                Install{' '}
                <a href="https://f-droid.org/packages/com.termux/" className="link">
                  Termux from F-Droid
                </a>{' '}
                and open it once.
              </li>
              <li>
                Paste this into Termux. It lets apps you approve run commands there.
                <pre
                  tabIndex={0}
                  aria-label="Termux setup command"
                  className="mt-2 overflow-x-auto border border-border bg-card p-3 font-mono text-[0.9375rem]"
                >
                  {TERMUX_SETUP}
                </pre>
                <span className="mt-2 flex justify-end">
                  <CopyButton value={TERMUX_SETUP} label="Termux setup command" />
                </span>
              </li>
              <li>In HORUS, tap the gear, then Workstation Setup, App updates, Install or sync Termux CLI.</li>
              <li>When Update both appears, tap it. It keeps the app and the command line on the same version.</li>
            </ol>
          </div>
        </details>
      </section>

      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <section aria-labelledby="workspace-heading">
          <h2 id="workspace-heading" className="section-title">
            The workspace
          </h2>
          <dl className="mt-5 flex flex-col gap-4">
            {WORKSPACES.map((item) => (
              <div key={item.name}>
                <dt className="text-lg font-bold">{item.name}</dt>
                <dd className="measure">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="keyboard-heading">
          <h2 id="keyboard-heading" className="section-title">
            The keyboard
          </h2>
          <p className="measure mt-5">
            It comes with the app. Turn it on under the on-screen keyboard settings in Android.
          </p>
          <ul className="measure mt-4 flex list-disc flex-col gap-2.5 pl-5 marker:text-muted-foreground">
            {KEYBOARD.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="permissions-heading">
        <h2 id="permissions-heading" className="section-title">
          What the app is allowed to do
        </h2>
        <p className="measure mt-2">
          The app can use the internet, and the keyboard is part of the app. An earlier version of this page said the
          keyboard could not. The list below comes from the manifest of version 0.3.282.
        </p>
        <dl className="mt-6 border-t border-border">
          {PERMISSIONS.map((permission) => (
            <div
              key={permission.id}
              className="grid gap-x-10 gap-y-1 border-b border-border py-4 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]"
            >
              <dt>
                <span className="font-bold">{permission.name}</span>
                <span className="block font-mono text-[0.9375rem] break-all text-muted-foreground">{permission.id}</span>
              </dt>
              <dd className="measure">{permission.use}</dd>
            </div>
          ))}
        </dl>
        <p className="measure mt-6">
          The keyboard sends text to a cloud service only if you choose that option in its settings, add your own key and tap
          Enhance. Keys are encrypted with the Android Keystore. Dictation uses the speech service built into your phone,
          which may do its own processing online.
        </p>
      </section>

      <p>
        <a href={`https://github.com/${HORUS_REPO}/tree/main/android`} className="link">
          Android source and full instructions
        </a>
      </p>
    </PageShell>
  )
}
