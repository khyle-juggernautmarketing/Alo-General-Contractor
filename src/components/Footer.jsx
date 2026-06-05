import {
  ADDRESS_SHORT,
  BRAND_NAME,
  EMAIL,
  OPERATING_HOURS,
} from '@/lib/constants'

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-slate-900 bg-black px-4 py-12 text-slate-500">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold text-white">{BRAND_NAME}</p>
            <p className="mt-3 text-sm leading-relaxed">
              Premium Remodeling, Construction &amp; Roofing Solutions For Homes and Businesses.
            </p>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-white">Contact</p>
            <address className="mt-3 space-y-2 text-sm not-italic leading-relaxed">
              <p>{ADDRESS_SHORT}</p>
              <p>
                <a href={`mailto:${EMAIL}`} className="transition-colors hover:text-white">
                  {EMAIL}
                </a>
              </p>
            </address>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-white">Hours</p>
            <p className="mt-3 text-sm leading-relaxed">{OPERATING_HOURS}</p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-900 pt-8 text-center text-xs">
          <p>© 2026 ALO General Contractor. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
