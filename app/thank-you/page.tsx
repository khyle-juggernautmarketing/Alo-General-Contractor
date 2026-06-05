import Link from 'next/link'
import { CalendarCheck, Phone } from 'lucide-react'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { PHONE_PRIMARY, PHONE_PRIMARY_HREF } from '@/lib/constants'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function pickParam(value: string | string[] | undefined, fallback: string) {
  if (typeof value === 'string' && value.trim()) return value.trim()
  return fallback
}

export default async function ThankYouPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const name = pickParam(params.name, 'there')
  const dateLabel = pickParam(params.date, '')
  const timeLabel = pickParam(params.time, '')
  const hasAppointment = Boolean(dateLabel && timeLabel)

  return (
    <>
      <Navbar />
      <main className="relative min-h-[70vh] overflow-hidden bg-black">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.05)_0%,_transparent_55%)]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-2xl px-4 py-16 sm:py-24">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/95 p-8 shadow-2xl backdrop-blur-md sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-black">
              <CalendarCheck className="h-9 w-9 text-white" aria-hidden />
            </div>
            <h1 className="mt-6 text-center font-display text-2xl font-bold text-white sm:text-3xl">
              Thank You, {name}!
            </h1>
            <p className="mt-3 text-center text-slate-400">
              {hasAppointment
                ? 'Your free consultation is scheduled. Our team will see you at the time below (Central Time).'
                : 'We received your request. A member of our team will contact you shortly to schedule your free consultation.'}
            </p>

            {hasAppointment && (
              <div className="mt-8 rounded-xl border-2 border-white/20 bg-black p-5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Scheduled appointment
                </p>
                <p className="mt-2 text-lg font-bold text-white">{dateLabel}</p>
                <p className="mt-1 text-base font-semibold text-slate-300">{timeLabel}</p>
                <p className="mt-2 text-xs text-slate-500">90-minute consultation window reserved</p>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={PHONE_PRIMARY_HREF}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-black transition-colors hover:bg-slate-100"
              >
                <Phone className="h-4 w-4" aria-hidden />
                Call {PHONE_PRIMARY}
              </a>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-slate-700 px-6 text-sm font-bold text-white transition-colors hover:border-white hover:bg-slate-900"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
