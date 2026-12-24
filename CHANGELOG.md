# nomad-counter

## 1.1.0

### Minor Changes

- Bring back the browser-only counter: log trips, compare country day totals, and import or export them as CSV, with the data kept in this browser.

- Review earlier years, see how many counted days are still planned, and tell a threshold that is reached from one that is passed.

- List every country and search it by name, common alias, or code. The list used to offer 18.

- Give the Spanish pages their own addresses under `/es/`, including the privacy policy, the terms, and the past statistics. Visitors who chose Spanish before still get it.

### Patch Changes

- Import CSV files with line breaks in notes, semicolons, or reordered columns, say which rows were skipped, and leave out trips that are already in the log.

- Keep every trip already saved in the browser: ask for the country of a trip saved without one, say when a saved date cannot be read, and never change the records of the original app.

- Keep trips in step between open tabs, and say when the browser blocks saving instead of losing trips quietly.

- Draw a social image for each page and language, and add a web manifest, a 404 page, security headers, and `/llms.txt`.

- Serve the interface screenshot as optimized WebP images and describe the social images to link previews.

- Rewrite the privacy policy and the terms around what applies today. The original texts stay below for reference.
