---
name: Code Standards
description: Use this before changing code in Nomad Counter. It covers linting, TypeScript, components, styles and tests.
---

# Code standards

[`AGENTS.md`](../../../AGENTS.md) has the product rules. This file covers how the code is written.

## Tools

- [Pawl](https://pawl.santi020k.com) runs the shared rules and formatting through Biome. The settings are in
  `pawl.config.json` and `biome.json`. Do not add another linter or formatter.
- Fix the code before you change a rule. An override must cover few files and say why it exists.
- Run `pnpm lint` to check and `pnpm lint:fix` to fix.

## TypeScript

- Describe data at its edges: storage, CSV files and forms. Data that comes from outside is `unknown` until a
  function checks it.
- Avoid `any`, casts that hide a problem, promises that nobody handles, and errors that disappear.
- Keep calculations in `src/lib` as plain functions that take `today` as a value. Components only call them.
- Read the current time in one place, `todayIsoDate()`, so tests can set the date.

## Components and styles

- React is only for the counter. Everything else is Astro without client JavaScript.
- Use Lumen components, then CSS modules for the counter and the page's own `<style>` block in Astro files.
- Use the tokens in `src/styles/global.css` for colors. Check both themes.
- Corners have an 8px radius. Do not put cards inside cards.
- Text for visitors goes in the English and Spanish copy files, never in a component.

## Tests

- Put unit tests next to the code as `*.test.ts`. Cover period edges, leap days, overlaps and broken input.
- Browser tests are in `apps/web/tests` and open the built site. Find elements by role and name.
- A bug fix needs a test that fails without it.
