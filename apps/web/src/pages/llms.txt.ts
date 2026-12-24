import type { APIRoute } from 'astro'

import { getCopy } from '@/lib/copy'
import { locales, repositoryUrl, siteName } from '@/lib/locale'
import { pageIds, pageMetadata, site } from '@/lib/site'

export const GET: APIRoute = () => {
  const { home } = getCopy('en')
  const pages = locales.flatMap(locale =>
    pageIds.map(id => {
      const page = pageMetadata(id, locale)

      return `- [${page.title}](${site.resolve(page).canonical}) (${locale}): ${page.description}`
    })
  )
  const text = [
    `# ${siteName}`,
    '',
    `> ${getCopy('en').shell.footerAbout} ${home.status}`,
    '',
    '## Status',
    '',
    '- The project is archived. It has no successor and no planned features.',
    '- The counter runs only in the browser and saves trips in localStorage. There is no API to call.',
    '- The preserved API and database code in the repository is history. The production database was deleted.',
    '- It counts days. It does not decide tax or immigration residency, and it is not professional advice.',
    '',
    '## How it counts',
    '',
    ...home.counting.rules.map(({ body, title }) => `- ${title}: ${body}`),
    '',
    '## Pages',
    '',
    ...pages,
    '',
    '## Source',
    '',
    `- [GitHub repository](${repositoryUrl}): MIT license, read-only.`,
    ''
  ].join('\n')

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
