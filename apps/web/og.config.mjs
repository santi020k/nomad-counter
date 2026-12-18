import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createEncodedRenderer, defineConfig } from '@santi020k/og'
import sharp from 'sharp'

const root = path.dirname(fileURLToPath(import.meta.url))
const brandDir = path.resolve(root, '../../assets/brand')
const lightLogo = path.join(brandDir, 'logo-light.svg')
const wallpaper = path.join(brandDir, 'wallpapers/wallpaper-3-desktop.webp')

const escapeXml = unsafe =>
  unsafe.replace(/[<>&"']/g, c => {
    switch (c) {
      case '<':
        return '&lt;'

      case '>':
        return '&gt;'

      case '&':
        return '&amp;'

      case '"':
        return '&quot;'

      case "'":
        return '&apos;'

      default:
        return c
    }
  })

// The brand card: the wallpaper, the logo and two lines of copy, as the site has always rendered it.
const renderCard = async ({ subtitle, title }, { height, width }) => {
  const titleFontSize = title.length > 35 ? 42 : 48

  return sharp(wallpaper)
    .resize(width, height, { fit: 'cover' })
    .composite([
      { input: await sharp(lightLogo).resize(520).png().toBuffer(), left: 96, top: 96 },
      {
        input: Buffer.from(`<svg width="1008" height="240">
          <text x="0" y="64" font-family="Inter,Arial,sans-serif" font-size="${titleFontSize}" font-weight="800" fill="#1F2937">${escapeXml(title)}</text>
          <text x="0" y="120" font-family="Inter,Arial,sans-serif" font-size="28" fill="#6B7280">${escapeXml(subtitle)}</text>
        </svg>`),
        left: 96,
        top: 340
      }
    ])
    .png()
    .toBuffer()
}

export default defineConfig({
  outputDirectory: 'public',
  width: 1200,
  height: 630,
  cache: {
    manifest: 'og-manifest.json',
    // Source identities start at the repository root, so fingerprints match on every machine.
    sourceRoot: '../..',
    sources: ['og.config.mjs', lightLogo, wallpaper]
  },
  cards: [
    {
      output: 'og-image.png',
      data: { title: 'Nomad Counter · Project archive', subtitle: 'A retired travel-day tracking project.' }
    },
    {
      output: 'og-stats.png',
      data: { title: 'Nomad Counter · Past statistics', subtitle: 'Live statistics ended with the retired app.' }
    },
    {
      output: 'og-legal.png',
      data: { title: 'Legal & Privacy Policy', subtitle: 'Historical policies for the retired project.' }
    }
  ],
  renderer: createEncodedRenderer(renderCard)
})
