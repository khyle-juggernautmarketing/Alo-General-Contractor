import { Check } from 'lucide-react'
import { HERO_BADGE, VALUE_PROPS } from '@/lib/constants'
import { LeadForm } from '@/components/LeadForm'
import { NAV_OFFSET } from '@/components/Navbar'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-black">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(255,255,255,0.06)_0%,_transparent_50%)]"
        aria-hidden
      />

      <div
        className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-16 lg:grid-cols-12"
        style={{ paddingTop: `calc(${NAV_OFFSET} + 2rem)` }}
      >
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/80 px-4 py-1.5 text-xs font-semibold text-slate-200 shadow-glow backdrop-blur-sm sm:text-sm">
            {HERO_BADGE}
          </span>

          <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight text-white text-balance sm:text-4xl lg:text-6xl">
            San Antonio&apos;s Trusted Authority for{' '}
            <span className="bg-white px-2 py-0.5 text-black">Full-Scale Remodeling</span>{' '}
            &amp; Reliable Construction Solutions
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            We deliver dependable results that enhance the durability, beauty, and value of every
            property we touch. From modern kitchen and bathroom transformations to heavy structural
            commercial construction and high-performance roofing systems, our team works with
            precision and care.
          </p>

          <ul className="mt-8 space-y-4">
            {VALUE_PROPS.map((prop) => (
              <li key={prop.title} className="flex gap-3 text-sm text-slate-200 sm:text-base">
                <Check
                  className="mt-0.5 h-5 w-5 shrink-0 text-white"
                  strokeWidth={2.5}
                  aria-hidden
                />
                <span>
                  <strong className="font-semibold text-white">{prop.title}</strong>
                  {' — '}
                  {prop.description}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div id="lead-form" className="lg:col-span-5">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
