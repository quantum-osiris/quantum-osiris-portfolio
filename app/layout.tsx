import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import { SiteHeader } from '@/components/site-header'
import { principle } from '@/lib/start-data'
import './globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: {
    default: 'Quantum OSIRIS · Verifiable Hardware Benchmarks & Governed Runtime Portfolio',
    template: '%s · Quantum OSIRIS Portfolio',
  },
  description:
    'Technical portfolio of Devin Phillip Davis (Agile Defense Systems LLC, CAGE 9HUP5): preregistered 156Q IBM Heron r2 campaigns, OSIRIS v5.3.0 multi-qubit DD, wire-level BitArray forensic audits, L0–L8 governed agent runtime, NCLM speaking gate, and DNA-Lang compiler pipeline.',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#16181c',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <div className="flex min-h-dvh flex-col bg-background">
          <SiteHeader />
          <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-8 md:px-8 md:pt-10">
            {children}
          </main>
          <footer className="mx-auto flex w-full max-w-6xl flex-col gap-2 border-t border-border px-5 py-6 font-mono text-xs text-muted-foreground md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-foreground">{principle}</p>
              <p>Agile Defense Systems LLC · CAGE 9HUP5 · Lexington, KY</p>
            </div>
            <p className="text-[11px]">
              Independent research &amp; engineering portfolio of Devin Phillip Davis. Not affiliated with or endorsed
              by IBM, Quantinuum, BlueQubit, NSF, or the U.S. Department of Defense.
            </p>
          </footer>
        </div>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
