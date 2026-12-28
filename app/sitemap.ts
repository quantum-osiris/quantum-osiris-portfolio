import type { MetadataRoute } from 'next'

import { RESULTS } from '@/lib/results'
import { SITE_URL, SITEMAP_PATHS } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...SITEMAP_PATHS.map((path) => ({ url: new URL(path, SITE_URL).href })),
    ...RESULTS.map((result) => ({ url: `${SITE_URL}/results/${result.slug}` })),
  ]
}
