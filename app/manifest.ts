import type { MetadataRoute } from 'next'
import { BRAND_NAME, VALUE_PROPOSITION } from '@/lib/constants'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: 'ALO GC',
    description: VALUE_PROPOSITION,
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  }
}
