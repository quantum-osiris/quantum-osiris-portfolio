import { SHARE_SIZE, shareImage } from '@/components/share-image'
import { findResult, RESULTS } from '@/lib/results'

export const alt = 'The verdict and title of a result, with the qubits it used lit on a map of the chip.'
export const size = SHARE_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return RESULTS.map(({ slug }) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const result = findResult((await params).slug)
  return shareImage({
    title: result?.title ?? 'Quantum OSIRIS results',
    verdict: result?.verdict,
    placement: result?.placements[0],
  })
}
