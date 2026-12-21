# Nomad Counter Agent Guide

> **Project status:** retired. The public website offers a browser-only counter for trip logs and country day totals. Sign-in, sync, and live statistics ended with the original service, and the production database has been deleted. Preserve the original app/API source as project history; do not recreate the database or deploy the API. Publish only `@nomad-counter/web`. The original architecture notes below describe the former app.

This file is for AI coding agents working in this repository. Treat it as the fastest source of local context before making changes.

## Product

Nomad Counter is a personal travel-day tracker for tax residency exposure. It helps a user count calendar days spent in countries, compare those counts against configurable thresholds, and see when they are close to the common 183-day rule.

The app is not tax advice. Keep copy clear, practical, and cautious.

## Current Architecture

- Monorepo using pnpm 12 workspaces and Turborepo.
- `tsc` is TypeScript 7 (`typescript` 7.1.2 in `apps/api`, `packages/db` and the root). It has no JavaScript API,
  so `apps/web` keeps TypeScript 6 for `astro check`. Move it to 7 once `astro check` supports it.
- `apps/web`: Astro 7, Tailwind 4, Lumen React, and static assets served by Cloudflare Workers.
- `apps/api`: Hono Worker API on Cloudflare Workers.
- `packages/db`: Drizzle schema for Cloudflare D1.
- Auth is guest-first. The counter works locally without sign-in; email-code auth only saves and syncs data to an account.
- No Supabase, no Vercel, no external hosted database.

## Working Rules

- Before making any code adjustment, read and apply `.agent/skills/code-standards/SKILL.md`; it captures the repo ESLint and TypeScript standards agents must follow.
- Match the conventions from the sibling santi020k repos, especially `fenix`, `private-website`, and `unsaid`.
- Use `@santi020k/eslint-config-basic`; do not create a new shared lint config.
- Prefer Cloudflare-native services.
- Keep date math timezone-safe. Use ISO `YYYY-MM-DD`, Temporal in API code, and established date helpers in web code.
- Do not use ad hoc JavaScript `Date` arithmetic for residency counts.
- Keep the app useful in guest mode.
- Avoid heavy dependencies unless they clearly remove meaningful risk or complexity.
- Do not ship half-baked integrations. Stub future features in docs or TODOs only when useful.

## UX Principles

- First screen should be the actual counter experience, not a detached marketing landing page.
- Marketing copy should support the tool, not interrupt it.
- UI should feel calm, precise, travel-aware, and trustworthy.
- Keep panels compact, scannable, and efficient for repeat use.
- Cards use 8px radius unless a specific brand element needs a pill.
- Respect `prefers-reduced-motion`.
- Ensure content is visible without client JavaScript. Animation must enhance, not gate, content.

## Brand Anchors

- Primary violet: `#471AA0`.
- Deep violet: `#4C1D95`.
- Supporting purple: `#804BC4`.
- Lavender: `#B579E6`.
- Background: `#F8FAFC`.
- Text: `#1F2937`.
- Muted text: `#6B7280`.
- Warning: `#EAB308`.
- Success: `#14B8A6`.
- Danger: `#DC2626`.
- Font direction: Inter/system sans.

See `docs/brand-guidelines.md` for the fuller brand system.

## Auth Model

The preferred auth flow is passwordless email code:

1. User can use the counter without signing in.
2. User enters email only when they want account sync.
3. API creates and stores a short-lived one-time code.
4. If `RESEND_API_KEY` is configured, the code is emailed.
5. In local development only, missing email configuration may return `devCode` for testing.
6. Successful verification creates a D1-backed session cookie.

Do not make auth a prerequisite for using core counter features.

## Day Counting Rule

Nomad Counter uses inclusive calendar-day counting:

- Any calendar day with presence in a country counts as one full day.
- Entry and exit dates both count.
- Open-ended trips count through today.
- The default threshold is 183 days, but each tracked country can override it.

## Quality Gate

Before considering work complete, run:

```sh
pnpm lint
pnpm check
pnpm test
pnpm build
pnpm knip
pnpm spellcheck
```

For UI changes, also inspect at mobile and desktop widths.

## Project Skills

Project-local skills live in `.agent/skills/`. They were copied from the `unsaid` workflow and adapted for Nomad Counter where the app differs:

- `code-standards` for the mandatory ESLint, TypeScript, and package convention workflow before code adjustments.
- `seo`, `accessibility`, `testing`, and `maintenance` for quality workflows.
- `web-design`, `ui-ux-pro-max`, `creating-components`, and accessibility lint skills for UI implementation and review.
- `adding-pages`, `add-content`, and `content-collections` for future static pages or structured content.
- `automation-scripts` for generated assets and project utilities.

Prefer these local skills before inventing a new workflow.

## Deployment Notes

- The public web subdomain is served by a static Worker route. The original Pages project is the fallback origin.
- API deploys to Cloudflare Workers.
- DB is Cloudflare D1.
- Production email-code auth requires `RESEND_API_KEY`.
- Do not deploy a production auth flow that relies on local `devCode` behavior.

## Useful Files

- `README.md`: project setup and deployment.
- `docs/brand-guidelines.md`: brand, palette, tone, logo use.
- `docs/ai-collaboration.md`: AI workflow and prompting notes.
- `.agent/skills/`: project-local workflows copied from `unsaid` and adapted for this app.
- `llms.txt`: compact LLM-readable project brief.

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
