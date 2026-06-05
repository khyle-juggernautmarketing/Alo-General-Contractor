'use client'

import { Phone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ANNOUNCEMENT_TEXT,
  BRAND_NAME,
  PHONE_PRIMARY,
  PHONE_PRIMARY_HREF,
} from '@/lib/constants'

const RIBBON_H = '2.5rem'

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 overflow-hidden">
      <div
        className="bg-slate-950 py-2 text-center text-xs font-medium tracking-wide text-slate-300 md:text-sm"
        style={{ minHeight: RIBBON_H }}
      >
        <p className="px-3">
          {ANNOUNCEMENT_TEXT}{' '}
          <a
            href={PHONE_PRIMARY_HREF}
            className="whitespace-nowrap font-semibold text-white underline decoration-white/40 underline-offset-2 hover:text-slate-200"
          >
            {PHONE_PRIMARY}
          </a>
        </p>
      </div>

      <div className="border-b border-slate-900 bg-black/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:py-3">
          <Link
            href="/"
            className="flex min-h-12 shrink-0 items-center gap-2.5 sm:gap-3"
            aria-label={`${BRAND_NAME} home`}
          >
            <Image
              src="/logo.png"
              alt=""
              width={120}
              height={48}
              className="h-10 w-auto object-contain sm:h-11"
              priority
            />
          </Link>

          <a
            href="#lead-form"
            className="animate-pulse-ring-white inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-black transition-all hover:bg-slate-100 sm:min-h-12 sm:px-5 sm:text-sm"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden />
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book Consultation</span>
          </a>
        </div>
      </div>
    </header>
  )
}

export const NAV_OFFSET = 'calc(2.5rem + 4.25rem)'
