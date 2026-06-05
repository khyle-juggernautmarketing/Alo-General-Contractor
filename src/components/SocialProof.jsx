import { PHONE_PRIMARY, PHONE_PRIMARY_HREF, SOCIAL_PROOF_SUBTEXT, STATS, TESTIMONIALS, EMAIL } from '@/lib/constants'

export function SocialProof() {
  return (
    <section className="border-t border-slate-900 bg-black px-4 py-16 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-slate-400 sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
            What San Antonio Thinks About ALO
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-400 sm:text-base">
            {SOCIAL_PROOF_SUBTEXT}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.role}
              className="rounded-2xl border border-slate-900 bg-slate-950 p-6 transition-all duration-300 hover:border-slate-800"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.role}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">{t.quote}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-950 px-6 py-5 text-center">
          <p className="text-sm font-medium text-slate-300 sm:text-base">
            Construction doesn&apos;t have to be stressful. Call{' '}
            <a href={PHONE_PRIMARY_HREF} className="font-semibold text-white hover:underline">
              {PHONE_PRIMARY}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${EMAIL}`} className="font-semibold text-white hover:underline">
              {EMAIL}
            </a>{' '}
            to book your Free Consultation today!
          </p>
        </div>
      </div>
    </section>
  )
}
