# Portfolio

Simo Alanne's portfolio: one server-rendered page, a PDF resume, a visitor chat, and the API, OpenAPI and MCP server behind them. All content lives in Postgres.

Bun, React, rest-rpc, Tailwind + shadcn (Base UI), Drizzle + Postgres, pnpm.

## Principles

- Load time beats visual flourish. The page is HTML; ship JavaScript only for what can't work without it.
- Depend on platform primitives and on libraries that solve something hard. Don't add a framework or library for what a few readable lines do. rest-rpc is the owner's library: change it upstream when it doesn't fit.
- No content in code. Content changes go through the API, the seed included.
- New features reuse the existing look. No filler copy or decorative sections unless asked.

## Verify

`pnpm check` runs format, lint, typecheck, knip and tests. When it passes, the change is done. Don't run formatters yourself. For rest-rpc, read `node_modules/@rest-rpc/server/README.md`.

## Code

- Reuse before building. Organize by feature.
- Derive types; never restate them.
- Validate at boundaries only. No fallbacks for states the types rule out.
- No abstraction before its second use. No comments.
- Every route is a rest-rpc route and declares what it reads; anything else comes through typed context.
- Routes are owner-only unless `.meta({ access: "public" })`. Each needs an `.openAPI({ summary })`, which is also its MCP tool description.
- Queries go inline on `context.db`. No repository layer. `pnpm db:push` applies schema changes; no migrations.
- UI: add components with `pnpm dlx shadcn add`, change variants in `src/components/ui`, and use only the tokens in `src/styles.css`. The default Tailwind palette is removed, and arbitrary values are not allowed.

## Tests

Only when asked or when logic is easy to get wrong. Test behavior with `bun test`, next to the file.
