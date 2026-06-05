export const BRAND_NAME = 'ALO General Contractor'
export const BRAND_LOCKUP = 'ALO GENERAL CONTRACTOR'

export const PHONE_PRIMARY = '+1 210-548-3906'
export const PHONE_PRIMARY_HREF = 'tel:+12105483906'

export const EMAIL = 'obs@alogc.com'

export const ADDRESS_FULL = '6100 Bandera Rd #301, San Antonio, TX 78238, United States'
export const ADDRESS_SHORT = '6100 Bandera Rd #301, San Antonio, TX 78238'

export const OPERATING_HOURS = 'Mon – Sat: 09:00 AM – 09:00 PM (Sun: Closed)'

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://127.0.0.1:3104')

export const ANNOUNCEMENT_TEXT =
  '🛠️ Reliable Construction, Remodeling & Roofing. Call Today:'

export const HERO_BADGE = '🟢 Premium Construction & Roofing — Serving San Antonio, TX'

export const VALUE_PROPOSITION =
  'Premium Remodeling, Construction & Roofing Solutions For Homes and Businesses.'

export const VALUE_PROPS = [
  {
    title: 'Transparent Communication & Honest Service',
    description:
      'Detailed itemized estimates with absolutely zero hidden fees or vague terms.',
  },
  {
    title: 'Quality Materials & Superior Workmanship',
    description:
      'Built using durable, trusted products designed for long-term property performance.',
  },
  {
    title: 'Reliable Scheduling & Timely Completion',
    description:
      "Organized planning and efficient workflows that respect your family's time and budget.",
  },
]

export const STATS = [
  { value: '500+', label: 'High-Performance Projects Completed' },
  { value: '100+', label: 'Skilled Crew & Team Members' },
  { value: '47+', label: 'Award-Winning Design Concepts' },
  { value: '15+ Years', label: 'Dedicated Construction Field Experience' },
]

export const TESTIMONIALS = [
  {
    role: 'Residential Client Review',
    quote:
      '★★★★★ ALO transformed our kitchen and living space completely. Their transparent communication kept us stress-free from start to finish. Exceptional craftsmanship!',
  },
  {
    role: 'Commercial Property Owner',
    quote:
      '★★★★★ Professional, timely, and organized. They managed our office renovation perfectly, balancing code regulations and our layout needs without delaying operations.',
  },
  {
    role: 'San Antonio Homeowner',
    quote:
      '★★★★★ Had a major roof replacement handled by their crew. Excellent project tracking, neat workspace every day, and an absolute zero-shortcut work ethic.',
  },
]

export const PRIVACY_CONSENT_TEXT =
  'By clicking submit, you authorize ALO General Contractor to text or call regarding this free consultation quote under CCPA & TCPA privacy compliance standards.'

export const PENDING_LEAD_TTL_MS = 10 * 60 * 1000

export const SOCIAL_PROOF_SUBTEXT =
  'Our commitment to craftsmanship, integrity, and client satisfaction has earned the trust of homeowners and businesses across San Antonio.'

export const CTA_BAR_TEXT =
  "Construction doesn't have to be stressful. Call +1 210-548-3906 or email obs@alogc.com to book your Free Consultation today!"
