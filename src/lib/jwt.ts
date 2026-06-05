import { createHmac, timingSafeEqual } from 'node:crypto'

const ALLOWED_WEBHOOK_HOSTS = new Set(['n8n.srv1405965.hstgr.cloud'])

function base64UrlEncode(value: string | Buffer) {
  const buf = typeof value === 'string' ? Buffer.from(value, 'utf8') : value
  return buf.toString('base64url')
}

export function signJwtHS256(secret: string, payload: Record<string, unknown> = {}) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const body = {
    iss: 'alo-general-contractor-landing',
    aud: 'n8n-webhook',
    iat: now,
    exp: now + 120,
    ...payload,
  }
  const encodedHeader = base64UrlEncode(JSON.stringify(header))
  const encodedPayload = base64UrlEncode(JSON.stringify(body))
  const signingInput = `${encodedHeader}.${encodedPayload}`
  const signature = createHmac('sha256', secret).update(signingInput).digest('base64url')
  return `${signingInput}.${signature}`
}

export function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return false
    if (!parsed.hostname.length) return false
    if (!parsed.pathname.includes('/webhook/')) return false
    return true
  } catch {
    return false
  }
}

export function isValidJwtSecret(secret: string): boolean {
  return secret.length >= 12
}

export function isAllowedWebhookHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    if (ALLOWED_WEBHOOK_HOSTS.has(hostname)) return true

    const configured = process.env.N8N_WEBHOOK_URL?.trim()
    if (configured) {
      const configuredHost = new URL(configured).hostname.toLowerCase()
      return hostname === configuredHost
    }

    return false
  } catch {
    return false
  }
}

export function secretsMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}
