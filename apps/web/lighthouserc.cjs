// Desktop audit of the built site. Run `pnpm build` first.
const base = `http://127.0.0.1:${process.env.PORT ?? '4398'}`

module.exports = {
  ci: {
    collect: {
      url: ['/', '/es/', '/stats/', '/privacy/'].map(path => base + path),
      startServerCommand: 'node scripts/serve-static.mjs',
      startServerReadyPattern: 'Built site ready',
      numberOfRuns: 1,
      settings: { preset: 'desktop' }
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 1 }],
        'categories:seo': ['error', { minScore: 1 }]
      }
    }
  }
}
