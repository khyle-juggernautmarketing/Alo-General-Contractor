import { NextResponse } from 'next/server'
import { flushExpiredPendingLeads, registerPendingLead } from '@/lib/pendingLeads'
import { isRateLimited, rateLimitKey, validateLeadBody } from '@/lib/leadSecurity'
import { isAllowedLeadRequest } from '@/lib/requestSecurity'
import type { LeadPayload } from '@/types/booking'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 8_192

export async function POST(request: Request) {
  await flushExpiredPendingLeads().catch(() => {})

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

  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ error: 'Unsupported content type' }, { status: 415 })
  }

  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 })
    }

    let body: unknown
    try {
      body = JSON.parse(raw)
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    const validated = validateLeadBody(body)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const { service, timeline, name, email, phone, address, privacyAccepted } = validated.data

    const lead: LeadPayload = {
      service,
      timeline,
      name,
      email,
      phone,
      address,
      privacyAccepted,
    }

    const { pendingId, expiresAt } = await registerPendingLead(lead)

    return NextResponse.json(
      { ok: true, pendingId, expiresAt },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    console.error('Lead pending API: unexpected error', e)
    return NextResponse.json({ error: 'Server error. Please call +1 210-548-3906.' }, { status: 500 })
  }
}
