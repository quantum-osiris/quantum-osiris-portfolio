import Link from 'next/link'

import { PageIntro, PageShell } from '@/components/page-shell'

export default function NotFound() {
  return (
    <PageShell>
      <PageIntro title="There is no page here">
        <p>The site was reorganised in December 2026, so an old link may point somewhere that has moved.</p>
        <p>
          Try the{' '}
          <Link href="/results" className="link">
            results
          </Link>
          , the{' '}
          <Link href="/software" className="link">
            software
          </Link>{' '}
          or the{' '}
          <Link href="/" className="link">
            home page
          </Link>
          .
        </p>
      </PageIntro>
    </PageShell>
  )
}
