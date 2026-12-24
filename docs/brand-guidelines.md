# Brand guidelines

Nomad Counter helps people who move between countries keep a clear record of their days. It should feel calm,
precise and easy to trust, like a good notebook. It should not feel like a bank or a law firm.

## Mark

The mark is four calendar days on a violet stamp. The yellow square is today.

| File                            | Use                                       |
| ------------------------------- | ----------------------------------------- |
| `assets/brand/logo-mark.svg`    | The mark. Icons and social images use it. |
| `assets/brand/logo-light.svg`   | Mark and name on a light background.      |
| `assets/brand/logo-dark.svg`    | Mark and name on a dark background.       |
| `assets/brand/brand-source.svg` | Editable source with live text.           |
| `assets/brand/banners/`         | Banners for social profiles.              |
| `assets/brand/wallpapers/`      | Wallpapers for desktop and phone.         |

- The name in the logos is outlined from Inter, so it looks the same without the font.
- Keep clear space around the logo of at least half the width of the mark.
- Do not stretch, rotate or recolor it, and do not add a shadow.
- `og.config.mjs` in `apps/web` draws the icons, the web manifest and the social images from the mark.

The larger pattern of day squares, used in the social images and the README, comes from the mark. Filled squares
are days in a country, pale squares are empty days, and yellow is always today.

## Color

| Name       | Value     | Use                                        |
| ---------- | --------- | ------------------------------------------ |
| Violet     | `#471AA0` | Mark, main buttons, links                  |
| Purple     | `#804BC4` | Borders and fills that support violet      |
| Lavender   | `#B579E6` | Violet's role on dark backgrounds          |
| Yellow     | `#EAB308` | Today in the mark, and nearing a threshold |
| Red        | `#DC2626` | Over a threshold, and errors               |
| Teal       | `#14B8A6` | Below a threshold                          |
| Ink        | `#1F2937` | Text on light backgrounds                  |
| Background | `#F8FAFC` | Light page background                      |

Violet is a signal, not a wash over the whole page. Yellow, red and teal only show a real state. A state always has
words next to its color. `apps/web/src/styles/global.css` holds the tokens for both themes.

## Type and layout

- Inter, or the system sans serif. Never use negative letter spacing.
- One `<h1>` per page.
- Corners have an 8px radius. No cards inside cards.
- The counter comes first. Everything else on the page explains it.
- Layouts work from 320 pixels up.
- Motion is short, and it stops when the visitor asks for less motion. No content waits for an animation or a script.

## Voice

Write short, plain sentences. Say what the counter does and what it cannot do.

| Say                                             | Avoid                           |
| ----------------------------------------------- | ------------------------------- |
| Track your days                                 | Optimize your tax footprint     |
| Entry and exit days both count                  | Guaranteed compliance           |
| 12 days until the threshold                     | You are at risk                 |
| This is a tracking aid, not professional advice | You are a tax resident          |
| Accounts and sync ended in October 2026         | Sync is temporarily unavailable |
