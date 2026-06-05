import { NextResponse } from 'next/server'
import { flushPendingLead } from '@/lib/pendingLeads'
import { isRateLimited, rateLimitKey, sanitizeText, validateLeadBody } from '@/lib/leadSecurity'
import { isAllowedLeadRequest } from '@/lib/requestSecurity'
import type { LeadPayload } from '@/types/booking'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 8_192

export async function POST(request: Request) {
  if (!isAllowedLeadRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const limiterKey = rateLimitKey(request)
  if (isRateLimited(limiterKey)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes or call +1 210-548-3906.' },
      { status: 429 },
    )
  }

  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 })
    }

    const body = JSON.parse(raw) as Record<string, unknown>
    const pendingId = sanitizeText(body.pendingId, 64)
    if (!pendingId) {
      return NextResponse.json({ error: 'Missing pendingId' }, { status: 400 })
    }

    let leadFallback: LeadPayload | null = null
    if (body.lead && typeof body.lead === 'object') {
      const validated = validateLeadBody({ ...body.lead, _hp: '' })
      if (validated.ok) leadFallback = validated.data
    }

    const result = await flushPendingLead(pendingId, 'form_only_timeout', null, leadFallback)

    if (!result.ok) {
      if (result.skipped) {
        return NextResponse.json(
          { ok: false, skipped: true, error: result.error },
          { status: result.status },
        )
      }
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    console.error('Lead flush API: unexpected error', e)
    return NextResponse.json({ error: 'Server error. Please call +1 210-548-3906.' }, { status: 500 })
  }
}
