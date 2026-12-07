# Portfolio

A personal portfolio: a server-rendered page, a PDF resume, a visitor chat, and the API and MCP server that edit its content in Postgres. One developer, no users depending on it yet. Local data is disposable, breaking changes are fine, every choice is reversible. Prefer the simplest thing that works.

- `bun check` passing means done.
- Personal content lives only in the database. `scripts/sample.ts` is fictional sample data for local development and the chat eval; never put real personal details in the repo.
- Load time beats visual flourish. Ship JavaScript only for what can't work without it.
- Don't add a library for what a few readable lines do.
- better-rest is my own library: when it doesn't fit, change it upstream. Read `node_modules/@better-rest/server/README.md`.
- Routes are owner-only unless `.meta({ access: "public" })`. Their `.openAPI({ summary })` is also the MCP tool description.
- UI uses only the tokens in `src/styles.css`: no default Tailwind palette, no arbitrary values. No filler copy or decorative sections unless asked.
- No comments. Tests only when asked or when logic is easy to get wrong.
