import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'

export const dynamic = 'force-static'

// El blog queda fuera del sitemap hasta que su contenido se muestre con formato.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl('/'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: absoluteUrl('/build-logs/esp32-rfid'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    // Se agrega sola cuando la calculadora deja de estar oculta.
    ...(process.env.CALCULADORA_VISIBLE === 'true' ? [{
      url: absoluteUrl('/build-logs/calculadora'),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    }] : []),
  ]
}
