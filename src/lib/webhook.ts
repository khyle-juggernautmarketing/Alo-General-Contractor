import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
import { isAllowedWebhookHost, isValidJwtSecret, isValidWebhookUrl, signJwtHS256 } from '@/lib/jwt'
import type { AppointmentPayload, LeadPayload } from '@/types/booking'

const WEBHOOK_TIMEOUT_MS = 20_000
const WEBHOOK_MAX_ATTEMPTS = 3
const MAX_WEBHOOK_PAYLOAD_BYTES = 16_384

export function getWebhookConfig() {
  const url = process.env.N8N_WEBHOOK_URL?.trim()
  const jwtSecret = process.env.N8N_JWT_SECRET?.trim()
  if (!url || !jwtSecret) return null
  if (!isValidWebhookUrl(url) || !isValidJwtSecret(jwtSecret) || !isAllowedWebhookHost(url)) {
    return null
  }
  return { url, jwtSecret }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function postToWebhook(url: string, jwtSecret: string, payload: Record<string, unknown>) {
  const token = signJwtHS256(jwtSecret, { sub: 'lead-form' })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)

  try {
    return await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'ALO-General-Contractor-LeadForm/1.0',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    })
  } finally {
    clearTimeout(timeout)
  }
}

async function postToWebhookWithRetry(url: string, jwtSecret: string, payload: Record<string, unknown>) {
  let lastResponse: Response | null = null
  let lastError: unknown = null

  for (let attempt = 1; attempt <= WEBHOOK_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await postToWebhook(url, jwtSecret, payload)
      if (res.status >= 200 && res.status < 300) return res

      lastResponse = res
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        return res
      }
    } catch (error) {
      lastError = error
    }

    if (attempt < WEBHOOK_MAX_ATTEMPTS) {
      await sleep(350 * attempt)
    }
  }

  if (lastResponse) return lastResponse
  throw lastError ?? new Error('Webhook unreachable')
}

export type WebhookLeadInput = LeadPayload & {
  appointment?: AppointmentPayload | null
  pendingId?: string
  submissionType: 'with_appointment' | 'form_only_timeout'
}

export function leadFingerprint(email: string, phone: string, pendingId?: string) {
  const jwtSecret = process.env.N8N_JWT_SECRET?.trim() || 'alo-general-contractor'
  const normalizedEmail = email.trim().toLowerCase()
  const digits = phone.replace(/\D/g, '')
  return createHmac('sha256', jwtSecret)
    .update(`${pendingId ?? ''}:${normalizedEmail}:${digits}`)
    .digest('hex')
    .slice(0, 32)
}

export function buildWebhookPayload(input: WebhookLeadInput) {
  return {
    service: input.service,
    timeline: input.timeline,
    name: input.name,
    fullName: input.name,
    email: input.email,
    phone: input.phone,
    address: input.address,
    privacyAccepted: input.privacyAccepted,
    tcpaConsent: input.privacyAccepted,
    consent: input.privacyAccepted,
    appointment: input.appointment ?? null,
    appointmentStart: input.appointment?.startUtc ?? null,
    appointmentDisplay: input.appointment?.displayLabel ?? null,
    appointmentBooked: Boolean(input.appointment),
    calendarCompleted: Boolean(input.appointment),
    submissionType: input.submissionType,
    pendingId: input.pendingId,
    leadFingerprint: leadFingerprint(input.email, input.phone, input.pendingId),
    source: 'alo-general-contractor-landing',
    submittedAt: new Date().toISOString(),
  }
}

export async function sendLeadToWebhook(
  input: WebhookLeadInput,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const config = getWebhookConfig()
  if (!config) {
    return {
      ok: false,
      status: 500,
      error: 'Form is not configured on the server. Please call +1 210-548-3906.',
    }
  }

  const payload = buildWebhookPayload(input)
  const serialized = JSON.stringify(payload)
  if (serialized.length > MAX_WEBHOOK_PAYLOAD_BYTES) {
    return { ok: false, status: 413, error: 'Submission payload too large.' }
  }

  if (process.env.NODE_ENV === 'development') {
    console.log('[ALO Lead Trace]', {
      submissionType: payload.submissionType,
      pendingId: payload.pendingId,
      leadFingerprint: payload.leadFingerprint,
      appointmentBooked: payload.appointmentBooked,
    })
  }

  try {
    const res = await postToWebhookWithRetry(config.url, config.jwtSecret, payload)
    if (res.status >= 200 && res.status < 300) {
      return { ok: true }
    }

    const errBody = await res.text().catch(() => '')
    console.error('Lead webhook rejected', res.status, errBody.slice(0, 120))

    return {
      ok: false,
      status: 502,
      error:
        res.status === 401 || res.status === 403
          ? 'Form authentication failed on the server. Please call +1 210-548-3906.'
          : 'Our booking system could not process your request. Please call +1 210-548-3906.',
    }
  } catch (e) {
    const aborted = e instanceof Error && e.name === 'AbortError'
    console.error('Lead webhook unreachable', aborted ? 'timeout' : 'network')
    return {
      ok: false,
      status: 503,
      error: aborted
        ? 'Request timed out. Please try again or call +1 210-548-3906.'
        : 'Could not reach our booking system. Please try again or call +1 210-548-3906.',
    }
  }
}

export function webhookErrorResponse(result: { ok: false; status: number; error: string }) {
  return NextResponse.json({ error: result.error }, { status: result.status })
}
