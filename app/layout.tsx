import type { Metadata, Viewport } from 'next'
import { Inter, Montserrat, Playfair_Display } from 'next/font/google'
import {
  ADDRESS_SHORT,
  BRAND_NAME,
  EMAIL,
  PHONE_PRIMARY,
  SITE_URL,
  VALUE_PROPOSITION,
} from '@/lib/constants'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-playfair',
  display: 'swap',
})

const defaultDescription = `${VALUE_PROPOSITION} Serving San Antonio, TX with premium remodeling, construction, and roofing. Book your free consultation today.`

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#000000',
  colorScheme: 'dark',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: BRAND_NAME,
  title: {
    default: 'ALO General Contractor | San Antonio Remodeling, Construction & Roofing',
    template: `%s | ${BRAND_NAME}`,
  },
  description: defaultDescription,
  keywords: [
    'ALO General Contractor',
    'San Antonio remodeling contractor',
    'San Antonio roofing contractor',
    'kitchen bathroom remodel San Antonio TX',
    'commercial renovation San Antonio',
    'structural construction San Antonio',
    'general contractor San Antonio Texas',
    'free construction consultation San Antonio',
  ],
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  category: 'construction',
  formatDetection: { telephone: true, email: true, address: true },
  alternates: { canonical: SITE_URL },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  appleWebApp: {
    title: 'ALO GC',
    capable: true,
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    title: 'ALO General Contractor | San Antonio Construction Experts',
    description: defaultDescription,
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: BRAND_NAME,
    images: [{ url: '/logo.png', width: 800, height: 320, alt: `${BRAND_NAME} logo` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ALO General Contractor | San Antonio Remodeling & Roofing',
    description: defaultDescription,
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
}

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'GeneralContractor',
  name: BRAND_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  telephone: '+12105483906',
  email: EMAIL,
  description: defaultDescription,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '6100 Bandera Rd #301',
    addressLocality: 'San Antonio',
    addressRegion: 'TX',
    postalCode: '78238',
    addressCountry: 'US',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 29.4872,
    longitude: -98.6134,
  },
  areaServed: { '@type': 'City', name: 'San Antonio' },
  priceRange: '$$',
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '21:00',
    },
  ],
}

const webPageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: `${BRAND_NAME} — San Antonio Remodeling, Construction & Roofing`,
  description: defaultDescription,
  url: SITE_URL,
  inLanguage: 'en-US',
  isPartOf: { '@type': 'WebSite', name: BRAND_NAME, url: SITE_URL },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable} ${playfair.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased" data-site="alo-general-contractor">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-black"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
