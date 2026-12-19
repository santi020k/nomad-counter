<h1 align="center">
  <a href="https://nomad.santi020k.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/logo-dark.svg">
      <img src="apps/web/public/logo.svg" alt="Nomad Counter" width="380">
    </picture>
  </a>
</h1>

<p align="center">
  <strong>Track your stays and count the days you spend in each country.</strong>
</p>

<p align="center">
  <a href="https://nomad.santi020k.com/">Try the demo</a> ·
  <a href="#how-days-are-counted">How days are counted</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="https://santi020k.com/projects/">More projects</a>
</p>

> **Archived project.** The public site is a working browser demo. Trips and
> country settings are saved in the browser on the device you use.

I built Nomad Counter while living as a digital nomad. I needed a simple record
of where I had stayed and how many calendar days I had spent in each country.
When I left nomad life and started a family, I retired the service and
preserved the counter that solved the original problem.

[![Nomad Counter with an add-trip form and sample country totals for Colombia and Portugal](docs/assets/readme/demo.webp)](https://nomad.santi020k.com/)

## What you can do

- **Keep a travel log.** Add, edit, or remove stays. Mark a trip as ongoing when
  you are still in the country.
- **Review time by country.** Switch between the calendar year and the last 365
  days. Set a custom day threshold and warning window for each country.
- **Move your trip records.** Export trips as CSV or import a previously saved
  trip CSV in another browser.
- **Use it in English or Spanish.** The demo includes both languages and light
  and dark modes.

## How days are counted

Arrival and departure dates both count. A stay from May 10 to May 12 counts
as three days. An ongoing stay counts through today. When two stays in the
same country overlap, each date counts once for that country.

The default threshold is 183 days, and you can override it per country.
Use the totals as a personal record of travel days.

## Run locally

Use Node.js 22.23.4 or newer and pnpm 12.30.1.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4321](http://localhost:4321/). The browser demo runs with the web
workspace alone.

### Verify the project

```sh
pnpm --filter @nomad-counter/web exec playwright install chromium
pnpm lint
pnpm check
pnpm test
pnpm build
pnpm knip
pnpm spellcheck
```

## What the archive preserves

| Path                         | Purpose                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| [`apps/web`](apps/web)       | Static Astro site with a React and [Lumen UI](https://lumen.santi020k.com/) counter. |
| [`apps/api`](apps/api)       | Original Hono service for sign-in and account sync.                                  |
| [`packages/db`](packages/db) | Original Drizzle schema and Cloudflare D1 migrations.                                |

Account sign-in, sync, and live statistics ended when the service retired.
The [original interface](apps/web/src/assets/project-interface.png) documents the
first version of the counter. The [statistics archive](https://nomad.santi020k.com/stats/)
records what that feature was meant to show.

### Publish the web demo

```sh
pnpm deploy:web
```

The hostname is configured in [`apps/web/wrangler.worker.jsonc`](apps/web/wrangler.worker.jsonc).
The original Pages project remains the fallback origin for the Worker route.

Built by [Santiago Molina](https://santi020k.com/).
