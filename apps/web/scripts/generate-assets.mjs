import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const publicDir = path.join(root, 'apps/web/public')
const brandDir = path.join(root, 'assets/brand')
const mark = path.join(brandDir, 'logo-mark.svg')
const lightLogo = path.join(brandDir, 'logo-light.svg')
const darkLogo = path.join(brandDir, 'logo-dark.svg')

await fs.mkdir(publicDir, { recursive: true })

await fs.copyFile(mark, path.join(publicDir, 'favicon.svg'))

await fs.copyFile(lightLogo, path.join(publicDir, 'logo.svg'))

await fs.copyFile(darkLogo, path.join(publicDir, 'logo-dark.svg'))

const png = async (file, size) => sharp(mark).resize(size, size).png().toFile(path.join(publicDir, file))

await Promise.all([
  png('favicon-16.png', 16),
  png('favicon-32.png', 32),
  png('favicon-48.png', 48),
  png('apple-touch-icon.png', 180),
  png('android-chrome-192.png', 192),
  png('android-chrome-512.png', 512),
  sharp(mark).resize(64, 64).png().toFile(path.join(publicDir, 'favicon.ico'))
])

await fs.writeFile(
  path.join(publicDir, 'site.webmanifest'),
  `${JSON.stringify(
    {
      name: 'Nomad Counter',
      short_name: 'Nomad',
      description: 'Retired travel-day tracking project and historical showcase.',
      start_url: '/',
      display: 'standalone',
      background_color: '#f8fafc',
      theme_color: '#471aa0',
      icons: [
        { src: '/android-chrome-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512.png', sizes: '512x512', type: 'image/png' }
      ]
    },
    null,
    2
  )}\n`
)
