import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from 'next/font/google'

import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SITE_URL } from '@/lib/site'
import './globals.css'

// One family throughout: it was drawn so that 0 and O, or 1, l and I, cannot be confused, which
// matters on a site full of hashes, job IDs and qubit numbers.
const sans = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  variable: '--font-atkinson',
  adjustFontFallback: false,
  fallback: ['Verdana', 'sans-serif'],
})
const mono = Atkinson_Hyperlegible_Mono({
  subsets: ['latin'],
  variable: '--font-atkinson-mono',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'monospace'],
  preload: false,
})

const description =
  'Preregistered experiments on IBM quantum processors, published with their failures, and the open-source tools used to run them. Independent work by Devin Phillip Davis.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Quantum OSIRIS: quantum experiments, with the failures left in', template: '%s | Quantum OSIRIS' },
  description,
  openGraph: { type: 'website', siteName: 'Quantum OSIRIS', locale: 'en_US', url: '/', description },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f7fa' },
    { media: '(prefers-color-scheme: dark)', color: '#12152f' },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
