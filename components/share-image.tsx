import { ImageResponse } from 'next/og'

import { COUPLERS, SITES } from '@/lib/chip'
import { VERDICTS } from '@/lib/results'
import type { Placement, Verdict } from '@/lib/results'

export const SHARE_SIZE = { width: 1200, height: 630 }

// The image renderer has no CSS variables. These are the plate colours from globals.css.
const PLATE = '#1c2152'
const LINE = '#4a5297'
const INK = '#f1f4fd'
const MUTED = '#b7bfe6'
const COLOR: Record<Verdict, string> = { supported: '#67e0d2', partial: '#f3c169', null: '#c3c2f7', refuted: '#ff94c3' }

const X = 36
const Y = 34
const at = (qubit: number) => ({ x: 20 + SITES[qubit].x * X, y: 20 + SITES[qubit].y * Y })

function Chip({ placement, verdict }: { placement?: Placement; verdict: Verdict }) {
  const patch = new Map<number, number>()
  placement?.patches.forEach((qubits, index) => qubits.forEach((qubit) => patch.set(qubit, index)))
  return (
    <svg width={15 * X + 40} height={14 * Y + 40} viewBox={`0 0 ${15 * X + 40} ${14 * Y + 40}`}>
      {COUPLERS.map(([a, b]) => {
        const lit = patch.has(a) && patch.get(a) === patch.get(b)
        return (
          <line
            key={`${a}-${b}`}
            x1={at(a).x}
            y1={at(a).y}
            x2={at(b).x}
            y2={at(b).y}
            stroke={lit ? COLOR[verdict] : LINE}
            strokeWidth={lit ? 5 : 2}
          />
        )
      })}
      {SITES.map(({ qubit }) => (
        <circle
          key={qubit}
          cx={at(qubit).x}
          cy={at(qubit).y}
          r={patch.has(qubit) ? 10 : 5}
          fill={patch.has(qubit) ? COLOR[verdict] : PLATE}
          stroke={patch.has(qubit) ? COLOR[verdict] : LINE}
          strokeWidth="2"
        />
      ))}
    </svg>
  )
}

export function shareImage({ title, verdict, placement }: { title: string; verdict?: Verdict; placement?: Placement }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: PLATE,
          color: INK,
          padding: '48px 44px 48px 60px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 500, height: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {verdict ? (
              <div style={{ display: 'flex', fontSize: 30, color: COLOR[verdict], marginBottom: 18 }}>
                {VERDICTS[verdict].label}
              </div>
            ) : null}
            <div style={{ display: 'flex', fontSize: title.length > 60 ? 46 : 58, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
              {title}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: MUTED }}>quantumosiris.com</div>
        </div>
        <Chip placement={placement} verdict={verdict ?? 'refuted'} />
      </div>
    ),
    SHARE_SIZE,
  )
}
