
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Pro Game Zone Management',
    short_name: 'Pro Game Zone',
    description: 'Management System for Pro Game Zone Stations',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0a',
    theme_color: '#8b5cf6',
    icons: [
      {
        src: 'https://picsum.photos/seed/game-icon/192/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: 'https://picsum.photos/seed/game-icon/512/512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
