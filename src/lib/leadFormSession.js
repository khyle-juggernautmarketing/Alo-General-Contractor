/** Client-only session keys for deferred webhook timing */

export const SESSION_KEYS = {
  pendingLead: 'alo-pending-lead',
  calendarStepAt: 'alo-calendar-step-at',
  calendarWebhookSent: 'alo-calendar-webhook-sent',
  formOnlyWebhookSent: 'alo-form-only-webhook-sent',
}

export function savePendingLead(data) {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.pendingLead, JSON.stringify(data))
  sessionStorage.setItem(SESSION_KEYS.calendarStepAt, String(Date.now()))
  sessionStorage.removeItem(SESSION_KEYS.calendarWebhookSent)
  sessionStorage.removeItem(SESSION_KEYS.formOnlyWebhookSent)
}

export function readPendingLead() {
  if (typeof sessionStorage === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEYS.pendingLead)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getRemainingCalendarTimeoutMs(calendarStepAt) {
  const start = calendarStepAt ?? Number(sessionStorage?.getItem(SESSION_KEYS.calendarStepAt) ?? 0)
  const elapsed = Date.now() - start
  return Math.max(0, 10 * 60 * 1000 - elapsed)
}

export function markCalendarWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.calendarWebhookSent, '1')
}

export function markFormOnlyWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.formOnlyWebhookSent, '1')
}

export function wasCalendarWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEYS.calendarWebhookSent) === '1'
}

export function wasFormOnlyWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEYS.formOnlyWebhookSent) === '1'
}

export function clearPendingLeadSession() {
  if (typeof sessionStorage === 'undefined') return
  Object.values(SESSION_KEYS).forEach((k) => sessionStorage.removeItem(k))
}
