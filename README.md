<h1 align="center">
  <a href="https://nomad.santi020k.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-dark.svg">
      <img src="docs/assets/readme/hero-light.svg" alt="Nomad Counter. Count the days you spend in each country." width="1200">
    </picture>
  </a>
</h1>

<p align="center">
  <a href="https://nomad.santi020k.com/">Open the counter</a>
  ·
  <a href="https://nomad.santi020k.com/es/">En español</a>
  ·
  <a href="#how-days-are-counted">How days are counted</a>
  ·
  <a href="#run-it-locally">Run it locally</a>
  ·
  <a href="https://santi020k.com/projects/">More projects</a>
</p>

> [!NOTE]
> This project is archived. The counter stays online at
> [nomad.santi020k.com](https://nomad.santi020k.com/) and works in your browser. Accounts, sync and
> live statistics ended in October 2026, and no new features are planned.

I built Nomad Counter while living as a digital nomad. I needed a simple record of where I had stayed
and how many calendar days I had spent in each country. When I left nomad life and started a family,
I retired the service and kept the counter that solved the original problem.

<a href="https://nomad.santi020k.com/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/counter-dark.webp">
    <img src="docs/assets/readme/counter-light.webp" alt="The counter with an add-trip form, day totals for Colombia, Spain and Portugal, and a travel log." width="1200">
  </picture>
</a>

## What it does

- **Keeps a travel log.** Add, edit or remove trips. Leave a trip open while you are still in the country.
- **Counts days by country.** See the current year, an earlier year or the last 365 days.
- **Compares days with a threshold.** The default is 183 days. Each country can have its own, with an early warning.
- **Moves your trips.** Export a CSV and import it in another browser. Importing it twice does not duplicate trips.
- **Speaks English and Spanish**, in light and dark themes.

Your trips stay in the browser you use. Nothing is sent to a server, so clearing the browser's site data
deletes them. Export a CSV if you want a copy.

## How days are counted

- Entry and exit days both count. May 10 to May 12 is three days.
- Each date counts once per country, even when two trips overlap.
- A travel day can count in two countries, because you were in both.
- An open trip counts through today.
- Dates are calendar dates. Time zones and clock changes never add or remove a day.

The counter is a tracking aid. It cannot tell you where you are a tax resident, and some rules do not
count days at all. Confirm the rules that apply to you with a qualified advisor.

## Run it locally

You need Node.js 22.23.4 or newer and pnpm 12.

```sh
pnpm install
pnpm dev
```

Open [localhost:4321](http://localhost:4321/). The website is all you need to run the counter.

### Check a change

The repository uses [Quality](https://quality.santi020k.com/) to run every check: lint, types, spelling,
unused code, tests, the build, links, social images and accessibility.

```sh
pnpm --filter @nomad-counter/web test:install
pnpm exec quality check
```

## What is in the repository

| Path                         | What it is                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| [`apps/web`](apps/web)       | The website and counter, built with Astro, React and [Lumen UI](https://lumen.santi020k.com/). |
| [`apps/api`](apps/api)       | Preserved source of the API for sign-in and sync. It is not deployed.                          |
| [`packages/db`](packages/db) | Preserved database schema. The production database was deleted.                                |

The [project history](https://nomad.santi020k.com/#history) shows the original interface. The
[AGENTS.md](AGENTS.md) guide has the rules for changing the code, and the
[brand guidelines](docs/brand-guidelines.md) cover the logo, colors and voice.

### Deploy the website

A push to `main` deploys the site through [`deploy.yml`](.github/workflows/deploy.yml). To deploy from a
computer that is signed in to Cloudflare, run:

```sh
pnpm deploy:web
```

The address is set in [`wrangler.worker.jsonc`](apps/web/wrangler.worker.jsonc). Do not deploy the API.

## License

[MIT](LICENSE) © [Santiago Molina](https://santi020k.com/)
