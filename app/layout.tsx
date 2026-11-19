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
    default: 'OSIRIS / mission control',
    template: '%s · OSIRIS / mission control',
  },
  description:
    'Browser landing page for the OSIRIS engineering node: projects, task boards, research records and a tamper-evident activity log, kept in this browser.',
  generator: 'v0.app',
  robots: { index: false, follow: false },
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
          <footer className="mx-auto w-full max-w-6xl border-t border-border px-5 py-6 md:px-8">
            <p className="font-mono text-xs text-muted-foreground">{principle}</p>
          </footer>
        </div>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
