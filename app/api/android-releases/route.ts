import { NextResponse } from 'next/server'

import { getHorusRelease } from '@/lib/android'

export const revalidate = 3600

export async function GET() {
  const { release, live } = await getHorusRelease()
  return NextResponse.json({ release, source: live ? 'github' : 'snapshot' })
}
