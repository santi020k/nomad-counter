// Runs before the page paints. Its hash is in the Content Security Policy, so it stays free of page data.
;(() => {
  const read = key => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  const root = document.documentElement
  const { hash, pathname, search } = window.location

  // Visitors who chose Spanish in the original app keep it. Its pages all shared one address.
  if (root.lang === 'en' && read('nomad-counter:locale') === 'es') {
    window.location.replace(`/es${pathname}${search}${hash}`)
  }

  const theme = read('theme')
  const isDark = theme ? theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches

  root.dataset.theme = isDark ? 'dark' : 'light'
})()
