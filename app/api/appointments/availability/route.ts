import { NextResponse } from 'next/server'
import { getBlockedRanges } from '@/lib/bookingStore'
import {
  BOOKING_TZ,
  filterAvailableSlots,
  generateSlotsForDate,
  getBookableDateKeys,
  isValidBookableDate,
} from '@/lib/scheduling'
import { flushExpiredPendingLeads } from '@/lib/pendingLeads'
import { isAllowedLeadRequest } from '@/lib/requestSecurity'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!isAllowedLeadRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await flushExpiredPendingLeads().catch(() => {})

  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')?.trim() ?? ''

  if (!date) {
    const dates = getBookableDateKeys()
    return NextResponse.json(
      { timezone: BOOKING_TZ, dates },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  if (!isValidBookableDate(date)) {
    return NextResponse.json({ error: 'Invalid or unavailable date' }, { status: 400 })
  }

  const blocked = await getBlockedRanges()
  const slots = filterAvailableSlots(generateSlotsForDate(date), blocked)

  return NextResponse.json(
    {
      timezone: BOOKING_TZ,
      date,
      slots: slots.map((s) => ({
        time: s.time,
        label: s.label,
        startUtc: s.startUtc,
      })),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
