import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** The mark from icon.svg, without rounded corners because iOS adds its own. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 32 32">
        <rect width="32" height="32" fill="#1c2152" />
        <path d="M23.5 23.5V8.5H8.5V23.5H23.5" fill="none" stroke="#ff94c3" strokeWidth="2.6" />
        <circle cx="8.5" cy="8.5" r="3.1" fill="#ff94c3" />
        <circle cx="23.5" cy="8.5" r="3.1" fill="#ff94c3" />
        <circle cx="8.5" cy="23.5" r="3.1" fill="#ff94c3" />
        <circle cx="23.5" cy="23.5" r="3.6" fill="#1c2152" stroke="#f1f4fd" strokeWidth="2.4" />
      </svg>
    ),
    size,
  )
}
