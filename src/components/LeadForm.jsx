'use client'

import { Loader2, MapPin } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppointmentCalendar } from '@/components/AppointmentCalendar'
import { PHONE_PRIMARY, PRIVACY_CONSENT_TEXT } from '@/lib/constants'
import { SERVICE_OPTIONS, TIMELINE_OPTIONS } from '@/lib/formOptions'
import {
  clearPendingLeadSession,
  getRemainingCalendarTimeoutMs,
  markCalendarWebhookSentClient,
  markFormOnlyWebhookSentClient,
  savePendingLead,
  wasCalendarWebhookSentClient,
  wasFormOnlyWebhookSentClient,
} from '@/lib/leadFormSession'
import { initialLeadForm } from '@/types/booking'

const STEPS = [
  { id: 1, title: 'What service do you need?' },
  { id: 2, title: 'Schedule Your Free Consultation — When should we look at the project?' },
  { id: 3, title: 'Your contact details' },
  { id: 4, title: 'Pick your appointment date & time (CST)' },
]

const TOTAL_STEPS = 4

const HTML_TAG = /<[^>]*>/g
const inputClass =
  'min-h-12 w-full touch-manipulation rounded-xl border border-slate-700 bg-slate-950/50 px-4 text-base text-slate-100 placeholder:text-slate-500 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/20 sm:text-sm'

function sanitizeInput(value) {
  return value.replace(HTML_TAG, '').replace(/[\u0000-\u001F\u007F]/g, '')
}

function parseApiError(body, status) {
  if (body) {
    if (typeof body.error === 'string' && body.error.trim()) return body.error
    if (typeof body.message === 'string' && body.message.trim()) return body.message
  }
  if (status === 409) return 'That time was just booked. Please choose another slot.'
  if (status === 429) {
    return `Too many requests. Please wait a few minutes or call ${PHONE_PRIMARY}.`
  }
  if (status >= 500) {
    return `Our booking system is temporarily unavailable. Please call ${PHONE_PRIMARY}.`
  }
  return `Unable to submit right now. Please call ${PHONE_PRIMARY}.`
}

function useStepAdvanceDelay() {
  const [ms, setMs] = useState(200)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setMs(0)
    })
    return () => cancelAnimationFrame(id)
  }, [])
  return ms
}

function OptionTile({ label, icon: Icon, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full cursor-pointer touch-manipulation rounded-xl border-2 p-4 text-left text-sm font-semibold transition-all duration-200 ${
        selected
          ? 'border-white bg-slate-950/80 text-white'
          : 'border-slate-700 bg-slate-950/50 text-slate-200 hover:border-white'
      }`}
    >
      <span className="flex items-center gap-3">
        {Icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              selected ? 'bg-white text-black' : 'bg-slate-800 text-slate-300'
            }`}
            aria-hidden
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
          </span>
        )}
        <span className="leading-snug">{label}</span>
      </span>
    </button>
  )
}

export function LeadForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialLeadForm)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [pendingId, setPendingId] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [leadSnapshot, setLeadSnapshot] = useState(null)
  const formOnlyTimerRef = useRef(null)
  const stepAdvanceDelayMs = useStepAdvanceDelay()

  const progress = (step / TOTAL_STEPS) * 100

  const submitFormOnlyAfterTimeout = useCallback(
    async (snapshot) => {
      if (wasCalendarWebhookSentClient() || wasFormOnlyWebhookSentClient()) return
      if (!snapshot?.pendingId) return

      try {
        const res = await fetch('/api/lead/pending/flush', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ pendingId: snapshot.pendingId, lead: snapshot.lead }),
          cache: 'no-store',
          credentials: 'same-origin',
        })
        if (res.ok) {
          markFormOnlyWebhookSentClient()
          clearPendingLeadSession()
          const name = snapshot.lead?.name ?? 'there'
          router.push(`/thank-you?name=${encodeURIComponent(name)}`)
        }
      } catch {
        /* server may still flush via expiry sweep */
      }
    },
    [router],
  )

  useEffect(() => {
    if (step !== 4) {
      if (formOnlyTimerRef.current) {
        clearTimeout(formOnlyTimerRef.current)
        formOnlyTimerRef.current = null
      }
      return
    }

    const snapshot = leadSnapshot
    if (!snapshot?.pendingId) return

    const scheduleTimeout = () => {
      if (formOnlyTimerRef.current) clearTimeout(formOnlyTimerRef.current)
      const remaining = getRemainingCalendarTimeoutMs(snapshot.calendarStepAt)
      if (remaining <= 0) {
        submitFormOnlyAfterTimeout(snapshot)
        return
      }
      formOnlyTimerRef.current = setTimeout(() => {
        submitFormOnlyAfterTimeout(snapshot)
      }, remaining)
    }

    scheduleTimeout()

    return () => {
      if (formOnlyTimerRef.current) {
        clearTimeout(formOnlyTimerRef.current)
        formOnlyTimerRef.current = null
      }
    }
  }, [step, leadSnapshot, submitFormOnlyAfterTimeout])

  const selectService = useCallback(
    (service) => {
      setData((d) => ({ ...d, service }))
      setErrorMsg('')
      setTimeout(() => setStep(2), stepAdvanceDelayMs)
    },
    [stepAdvanceDelayMs],
  )

  const selectTimeline = useCallback(
    (timeline) => {
      setData((d) => ({ ...d, timeline }))
      setErrorMsg('')
      setTimeout(() => setStep(3), stepAdvanceDelayMs)
    },
    [stepAdvanceDelayMs],
  )

  const goToCalendar = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!data.service) {
      setErrorMsg('Please select a service.')
      setStep(1)
      return
    }
    if (!data.timeline) {
      setErrorMsg('Please select a timeline.')
      setStep(2)
      return
    }

    const name = sanitizeInput(data.name.trim())
    const email = sanitizeInput(data.email.trim())
    const phone = sanitizeInput(data.phone.trim())
    const address = sanitizeInput(data.address.trim())

    if (!name || !email || !phone || !address) {
      setErrorMsg('Please fill in all required fields.')
      return
    }
    const phoneDigits = phone.replace(/\D/g, '')
    if (phoneDigits.length < 10) {
      setErrorMsg('Please enter a valid phone number.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg('Please enter a valid email.')
      return
    }
    if (address.length < 5) {
      setErrorMsg('Please enter a valid property address.')
      return
    }
    if (!data.privacyAccepted) {
      setErrorMsg('Please authorize contact to submit your request.')
      return
    }

    if (honeypot) {
      router.push('/thank-you?name=there')
      return
    }

    const payload = {
      service: data.service,
      timeline: data.timeline,
      name,
      email,
      phone,
      address,
      privacyAccepted: data.privacyAccepted,
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('[ALO LeadForm] validated submission', {
        ...payload,
        email: '[redacted]',
        phone: '[redacted]',
      })
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/lead/pending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        credentials: 'same-origin',
      })

      let body = null
      const raw = await res.text()
      if (raw) {
        try {
          body = JSON.parse(raw)
        } catch {
          body = null
        }
      }

      if (!res.ok) {
        setStatus('idle')
        setErrorMsg(parseApiError(body, res.status))
        return
      }

      const id = body?.pendingId ?? ''
      const exp = body?.expiresAt ?? ''
      setPendingId(id)
      setExpiresAt(exp)

      const snapshot = {
        pendingId: id,
        expiresAt: exp,
        calendarStepAt: Date.now(),
        lead: payload,
      }
      setLeadSnapshot(snapshot)
      savePendingLead(snapshot)
      setStatus('idle')
      setStep(4)
    } catch {
      setStatus('idle')
      setErrorMsg(`Network error. Please try again or call ${PHONE_PRIMARY}.`)
    }
  }

  const handleBooked = (result) => {
    if (formOnlyTimerRef.current) {
      clearTimeout(formOnlyTimerRef.current)
      formOnlyTimerRef.current = null
    }
    markCalendarWebhookSentClient()
    clearPendingLeadSession()

    const redirect = result?.redirect ?? {}
    const params = new URLSearchParams({
      name: redirect.name ?? data.name,
      date: redirect.date ?? '',
      time: redirect.time ?? '',
    })
    router.push(`/thank-you?${params.toString()}`)
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-md">
      <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-white transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-label={`Step ${step} of ${TOTAL_STEPS}`}
        />
      </div>

      <div className="mb-5 mt-4 text-center">
        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
          Get Your Free Consultation
        </h3>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">Four quick steps — no obligation.</p>
      </div>

      <div className="mb-4 flex items-center justify-center gap-2" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
        {STEPS.map((s) => (
          <span
            key={s.id}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
              step >= s.id ? 'bg-white text-black' : 'border-2 border-slate-700 text-slate-500'
            }`}
          >
            {s.id}
          </span>
        ))}
      </div>

      <div key={step} className="animate-form-step">
        <p className="mb-3 text-sm font-semibold text-slate-200">{STEPS[step - 1].title}</p>

        {step === 1 && (
          <div className="grid grid-cols-1 gap-2.5">
            {SERVICE_OPTIONS.map((opt) => (
              <OptionTile
                key={opt.value}
                label={opt.label}
                icon={opt.icon}
                selected={data.service === opt.value}
                onSelect={() => selectService(opt.value)}
              />
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 gap-2.5">
            {TIMELINE_OPTIONS.map((opt) => (
              <OptionTile
                key={opt.value}
                label={opt.label}
                selected={data.timeline === opt.value}
                onSelect={() => selectTimeline(opt.value)}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <form onSubmit={goToCalendar} className="space-y-3">
            <label className="sr-only" aria-hidden>
              Website
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-400">Full Name</span>
              <input
                required
                autoComplete="name"
                value={data.name}
                onChange={(e) => setData({ ...data, name: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-400">Phone Number</span>
              <input
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-400">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                Property Address
              </span>
              <input
                required
                autoComplete="street-address"
                value={data.address}
                onChange={(e) => setData({ ...data, address: sanitizeInput(e.target.value) })}
                className={inputClass}
                placeholder="Street address, San Antonio, TX"
                maxLength={200}
              />
            </label>
            <label className="flex min-h-12 cursor-pointer touch-manipulation items-start gap-3 rounded-xl border border-slate-700 bg-slate-950/50 p-3">
              <input
                type="checkbox"
                required
                checked={data.privacyAccepted}
                onChange={(e) => setData({ ...data, privacyAccepted: e.target.checked })}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-600 bg-slate-900 text-white focus:ring-white"
              />
              <span className="text-[11px] leading-relaxed text-slate-400 sm:text-xs">
                {PRIVACY_CONSENT_TEXT}
              </span>
            </label>
            {errorMsg && (
              <p className="text-sm text-red-400" role="alert">
                {errorMsg}
              </p>
            )}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-black transition-all hover:bg-slate-100 disabled:opacity-70"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : (
                'Continue to schedule'
              )}
            </button>
          </form>
        )}

        {step === 4 && pendingId && (
          <AppointmentCalendar
            pendingId={pendingId}
            leadSnapshot={leadSnapshot?.lead ?? data}
            onBooked={handleBooked}
            onError={setErrorMsg}
          />
        )}
      </div>

      {errorMsg && step !== 3 && step !== 4 && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {errorMsg}
        </p>
      )}

      {errorMsg && step === 4 && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {errorMsg}
        </p>
      )}

      {step > 1 && step < 4 && (
        <div className="mt-4 border-t border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => {
              setErrorMsg('')
              setStep((s) => Math.max(1, s - 1))
            }}
            className="flex min-h-12 touch-manipulation items-center text-sm font-semibold text-slate-400 transition-colors hover:text-white"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  )
}
