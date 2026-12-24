const SIZE = 50
const STEP = 62
const COLUMNS = 7
const TODAY = '#eab308'

/** Rounded squares, as in the logo. Each letter is one day: "x" and "y" are stays, "o" is today, "." is empty. */
const paintDays = (rows, { x, y }) =>
  rows
    .flatMap((row, rowIndex) =>
      [...row].map((day, column) => {
        const fill = day === 'o' ? TODAY : '#ffffff'
        const opacity = { '.': 0.13, o: 1, x: 0.94, y: 0.55 }[day] ?? 0

        return `<rect x="${x + column * STEP}" y="${y + rowIndex * STEP}" width="${SIZE}" height="${SIZE}" rx="13" fill="${fill}" fill-opacity="${opacity}"/>`
      })
    )
    .join('')

const months = {
  home: ['..xxxx.', '.....yy', 'yyyy...', '..xxxxx', 'xxo....'],
  privacy: ['.......', '.xxxx..', '..yyy..', '....xxo'],
  stats: ['....', '.......', '.......', '.......', '......o'],
  terms: ['xxxxx..', 'yyyyyy.', 'yyyy...', 'xxxx...', 'yyo....']
}

const drawWindow = ({ height, width, x, y }) => `
  <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="26" fill="#2a1466" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3"/>
  <path d="M${x} ${y + 54}h${width}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="3"/>
  ${[0, 1, 2].map(dot => `<circle cx="${x + 32 + dot * 26}" cy="${y + 28}" r="8" fill="#ffffff" fill-opacity="0.45"/>`).join('')}`

/** The logo's day squares grown into a month: one arrangement for each kind of page. */
export const ogArtwork = ({ copy, data, height, width }) => {
  const rows = months[data.artwork] ?? months.home
  const gridWidth = COLUMNS * STEP - (STEP - SIZE)
  const isWindow = data.artwork === 'privacy'
  const x = width - 72 - gridWidth - (isWindow ? 28 : 0)
  const y = isWindow ? 216 : 164
  const frame = isWindow
    ? drawWindow({ height: 54 + rows.length * STEP + 48, width: gridWidth + 56, x: x - 28, y: y - 84 })
    : ''

  return frame + paintDays(rows, { x, y }) + copy({ bottom: height - 98, top: 136, width: x - 72 - 64, x: 72 })
}
