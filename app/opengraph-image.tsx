import { SHARE_SIZE, shareImage } from '@/components/share-image'
import { findResult } from '@/lib/results'

export const alt = 'Quantum experiments, with the failures left in. A map of a 156-qubit chip with one experiment’s path lit.'
export const size = SHARE_SIZE
export const contentType = 'image/png'

export default function Image() {
  return shareImage({
    title: 'Quantum experiments, with the failures left in',
    placement: findResult('best-qubits-became-worst')?.placements[0],
  })
}
