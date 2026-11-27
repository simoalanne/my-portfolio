# Portfolio

Simo Alanne's portfolio: content in D1, served by one rest-rpc route tree to the pages, the résumé, the visitor chat, OpenAPI and MCP.

## Purpose

A practical, minimal portfolio: a landing page, a PDF résumé and a visitor chat, all generated from data in D1.

- Load time and Lighthouse scores beat visual flourish.
- No content is hard-coded. The content and logic live in this app; hosting, database, model and mail are swappable infrastructure behind config.
- New features complete the portfolio (a project page, an image, a contact form) and reuse the existing look. They don't redesign it.

TanStack Start on Cloudflare Workers, rest-rpc, TanStack Query, React, Tailwind + shadcn (Base UI), Drizzle + D1, Vitest, pnpm.

## Verify

`pnpm check` runs format check, lint, typecheck, knip and tests. When it passes, the change is done. Formatting and import order are automated: don't run formatters or make formatting-only edits.

TanStack Start and rest-rpc change fast. Before using an API you're unsure of, read the installed docs: `node_modules/@rest-rpc/server/README.md` and `node_modules/@tanstack/react-start/skills/`.

## Code

- Reuse before building. Find the existing component or helper and extend it.
- Organize by feature. A concept's code lives together, types included. `src/routes`, `src/components/ui` and `src/components/ai-elements` are the exceptions.
- Keep feature logic out of route files.
- Derive types (`$inferSelect`, `z.infer`, `InferClientResponse`, `ComponentProps`). Never restate them.
- Validate at boundaries only. No fallbacks for states the types rule out.
- Comments only for what the code can't say.
- No abstraction before its second real use.

## API

- Use the best tool for the job, and don't hand-roll what a library already solves. Data goes through rest-rpc routes, registered in `src/api/router.ts` and served under `/api` by `src/routes/api/$.ts`. A route may return a raw `Response` consumed by something other than the rest-rpc client: the chat streams AI SDK UI messages to `useChat`, and the résumé is a PDF download. Don't use TanStack server functions for data.
- Pages use `queryUtils` from `src/api/client.ts`: `context.queryClient.ensureQueryData(...)` in loaders, `useSuspenseQuery(...)` in components. During SSR the client calls the app in-process.
- No hand-written fetch wrappers or response types.
- Routes are owner-only unless `.meta({ access: "public" })`. The owner is whoever sends `Authorization: Bearer $OWNER_TOKEN`.
- Every route is an operation in `/api/openapi.json` and, unless `src/api/mcp.ts` leaves it out, an MCP tool at `/mcp`. Give each route an `.openAPI({ summary })`: it's the tool description.
- Content changes go through the API, never through direct database writes. `pnpm db:seed` resets the content to `scripts/seed.ts` through the API too.

## UI

- Never hand-roll what shadcn has: `pnpm dlx shadcn add <name>`, including AI Elements (`@ai-elements/<name>`) for chat UI. Change a variant in `src/components/ui` rather than overriding styles at call sites.
- Colors, radii and fonts come only from the tokens in `src/styles.css`. The default Tailwind palette is removed, so other color classes silently do nothing. No arbitrary values (`bg-[#…]`, `p-[13px]`).
- No filler: no helper text, explanatory copy or decorative sections unless asked.

## Data

- Drizzle 1.0 on D1 (SQLite). Schema in `src/db/schema.ts`; tables use `snakeCase.table` from `drizzle-orm/sqlite-core`.
- Queries go inline in route handlers, on `context.db`. No repository or service layer. Only Worker code imports `src/db/index.ts` and `cloudflare:workers`, so the router stays importable from Node.
- After a schema change, `pnpm db:generate` writes a migration to `migrations/`, `pnpm db:migrate` applies it locally and `pnpm db:migrate:remote` in production.

## Tests

- Add a test only when asked or when logic is easy to get wrong. Test behavior, not implementation details, markup or error messages.
- `foo.test.ts` next to `foo.ts`. Test routes through `createClient(router, { origin: "http://localhost", mountPath: "/api", fetch: app.fetch })` from `@rest-rpc/server`, with an app built in the test, since `src/api/app.ts` needs the Workers runtime.
