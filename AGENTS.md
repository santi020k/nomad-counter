# Nomad Counter agent guide

Read this before changing anything. It is the source of truth for coding agents in this repository.

## Status

Nomad Counter is a retired project. It is kept online as a working, browser-only travel-day counter.

- `apps/web` is the only part that is deployed, at <https://nomad.santi020k.com>.
- Accounts, email codes, sync and live statistics ended on October 7, 2026. The production database was deleted.
- `apps/api` and `packages/db` are the preserved source of that service. Keep them compiling.
  Never deploy them, and never recreate the database.
- No new features are planned and there is no successor. Do not suggest one in the copy.

## Workspaces

| Path          | What it is                                                                           |
| ------------- | ------------------------------------------------------------------------------------ |
| `apps/web`    | Astro 7 static site in English and Spanish, with one React and Lumen UI island.      |
| `apps/api`    | Preserved Hono Worker: email-code sign-in, trips, country thresholds and statistics. |
| `packages/db` | Preserved Drizzle schema for the API.                                                |

- pnpm 12 workspaces and Turborepo. `apps/web` stays on TypeScript 6 because `astro check` does not support 7 yet.
  The root, `apps/api` and `packages/db` use TypeScript 7.
- A static-assets Worker serves the site from `apps/web/wrangler.worker.jsonc`. An older Pages project is its
  fallback origin.
- `@santi020k/edge` is not used. The deployed site has no server code, and the API is history.
- `@santi020k/site` is used only for its preview server and its audit of the built site. Its page shell needs
  `@santi020k/lumen-astro` below 7, and this site uses Lumen 7. Consider the shell again when a Site release
  accepts Lumen 7. Do not force the peer range.

## Rules that must not change

**Day counting** (`apps/web/src/lib/app/dateMath.ts`)

- Entry and exit days both count. Any day with presence in a country is one full day.
- A trip without an exit date counts through today.
- Each calendar day counts once per country, even when trips overlap. A travel day can count in two countries.
- Trips are cut at the edges of the selected period: a calendar year, or the last 365 days including today.
- The default threshold is 183 days with a 14-day warning. Each country can have its own.
- Dates are `YYYY-MM-DD` calendar dates. Use the day numbers in `isoDate.ts`. Never do arithmetic on local-time
  `Date` values, because time zones and clock changes would add or remove days.

**Saved data** (`apps/web/src/lib/app/localStore.ts`)

People may have years of trips in their browser, and there is no other copy.

- `nomad-counter:state` holds the current trips and thresholds.
- `nomad-counter:trips` and `nomad-counter:home-countries` come from the original app. Read them, never write them.
- Never drop a record because it looks wrong. Keep it, and tell the visitor.
- `nomad-counter:locale` and `theme` hold the language and theme that the visitor chose.
- Keep the CSV columns `countryCode,countryName,entryDate,exitDate,note`. Old exports must still import.

**Copy**

- The counter is a tracking aid, not tax, legal or immigration advice. Say "days", "threshold" and "counts".
  Never say that someone is or is not a tax resident.
- Be clear that the project is archived and that accounts and sync are gone.
- Change English and Spanish together: `src/lib/copy`, `src/lib/app/i18n.ts` and `src/legal`.

**Addresses**

- Keep `/`, `/stats/`, `/privacy/`, `/terms/` and their `/es/` versions.
- Keep `/og-image.png`, `/og-stats.png`, `/og-legal.png` and the icon files. Old links and bookmarks use them.

## Working on the site

- Pages in `src/pages` are thin. The content is in `src/components/pages`, and the counter in
  `src/components/counter`.
- Use Lumen components and tokens before writing new ones. `src/styles/lumen.css` imports only the component
  styles that the site uses.
- Content must be readable without JavaScript. Respect reduced motion.
- The security policy is in `astro.config.ts` and `public/_headers`. The configuration hashes the script in
  `StartScript.astro`. A new inline script needs a hash there too.
- Pages send `Cache-Control: no-transform`, so Cloudflare does not add its analytics script. A new page needs a rule in
  `public/_headers`.
- Social images and icons come from `og.config.mjs`. `pnpm --filter @nomad-counter/web generate:assets` writes
  them, and a build does it first.
- Read `.agent/skills/code-standards/SKILL.md` for code conventions and `docs/brand-guidelines.md` for the brand.

## Quality gate

```sh
quality doctor
quality check
```

`quality check` runs Pawl, types, spelling, unused code, unit tests, the build, the social image and link audits,
and the browser tests. For UI changes, also look at the pages at 360, 768 and 1440 pixels in both themes.

| Command                                      | Use                                               |
| -------------------------------------------- | ------------------------------------------------- |
| `pnpm dev`                                   | Work on the site at `http://localhost:4321`.      |
| `pnpm --filter @nomad-counter/web test:unit` | Counting, CSV, storage and form tests.            |
| `pnpm --filter @nomad-counter/web test:e2e`  | Browser tests of the built site. Build first.     |
| `pnpm --filter @nomad-counter/web preview`   | Serve the built site with its production headers. |
| `pnpm lighthouse`                            | Desktop and phone Lighthouse audits. Build first. |

## Releases and deployment

- Describe a change for visitors in `.changeset/`. `quality release` prepares the version and `CHANGELOG.md`.
- `.github/workflows/deploy.yml` deploys `apps/web` from `main` and checks the live revision in `/release.json`.
- Deploy only when the user asks.

## Code quality

- Run `quality doctor` after changing quality tooling or `quality.yml`.
- Run `quality hooks status` after changing hook steps and `quality hooks install`
  once after cloning the repository. Use `quality pull` to run the pre-pull gate.
- Run `quality check --changed` for fast feedback while editing.
- Run the complete `quality check` before handoff.
- Treat every reported diagnostic as work to resolve.
- Use `quality fix` only when modifications are intended, then inspect its changes.
- Do not bypass configured checks or weaken `quality.yml` merely to obtain a passing result.
- Keep Git hook behavior in `quality.yml`; do not add a package-manager-specific hook manager.

## Pull requests

- Open or edit a pull request only when the user asks.
- Fill in the repository's pull request template, such as
  `.github/PULL_REQUEST_TEMPLATE.md`, and keep every heading.
- Write the summary from the branch itself, compared with its base branch, such as
  `git log --oneline origin/main..HEAD` and `git diff origin/main...HEAD`. Say what
  changed for users and why.
- When the repository has `quality-impact.json`, run
  `quality impact plan --base origin/main` to see which checks the change affects.
- Report a check as passed only after you see it pass on the final commit.
  List every other check as not run, with the reason.
- When `quality.yml` has a `release` section, run
  `quality release status --since origin/main`. Mention a change file only when one
  describes this change.
- Pass the body from a file, such as `gh pr create --body-file`, instead of inlining
  it in the command.

<!-- commitprompt:start -->
## Commit generation

- Inspect the repository instructions, status, staged diff, and unstaged diff
  before proposing a commit message.
- Do not stage files unless the user explicitly asks you to.
- Run `commitprompt types --json`, `commitprompt scopes --json`, and
  `commitprompt instructions --json` to load the repository rules.
- Pass all six structured fields to `commitprompt format --json`, then validate
  the exact message with `commitprompt validate --json`.
- Only run `commitprompt commit --yes --json` when the user explicitly
  authorizes a commit. Never stage unrelated files or bypass Git hooks.
- Review messages generated by Zed or VS Code. The `commit-msg` hook is the
  final authority and rejected messages must be corrected, not forced through.
<!-- commitprompt:end -->
