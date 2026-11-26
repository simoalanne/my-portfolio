# App

<One line: what this is and who it's for.>

TanStack Start, rest-rpc, TanStack Query, React, Tailwind + shadcn (Base UI), Drizzle + Postgres, Vitest, pnpm.

## Verify

`pnpm check` runs format check, lint, typecheck, knip and tests. When it passes, the change is done. Formatting and import order are automated: don't run formatters or make formatting-only edits.

TanStack Start and rest-rpc change fast. Before using an API you're unsure of, read the installed docs: `node_modules/@rest-rpc/server/README.md` and `node_modules/@tanstack/react-start/skills/`.

## Code

- Reuse before building. Find the existing component or helper and extend it.
- Organize by feature. A concept's code lives together, types included. `src/routes` and `src/components/ui` are the exceptions.
- Keep feature logic out of route files.
- Derive types (`$inferSelect`, `z.infer`, `InferClientResponse`, `ComponentProps`). Never restate them.
- Validate at boundaries only. No fallbacks for states the types rule out.
- Comments only for what the code can't say.
- No abstraction before its second real use.

## API

- rest-rpc is the only data path. Routes are registered in `src/api/router.ts` and served under `/api` by `src/routes/api/$.ts`. Don't use TanStack server functions for data.
- Pages use `queryUtils` from `src/api/client.ts`: `context.queryClient.ensureQueryData(...)` in loaders, `useSuspenseQuery(...)` in components. During SSR the client calls the app in-process.
- No hand-written fetch wrappers or response types.

## UI

- Never hand-roll what shadcn has: `pnpm dlx shadcn add <name>`. Change a variant in `src/components/ui` rather than overriding styles at call sites.
- Colors, radii and fonts come only from the tokens in `src/styles.css`. The default Tailwind palette is removed, so other color classes silently do nothing. No arbitrary values (`bg-[#…]`, `p-[13px]`).
- No filler: no helper text, explanatory copy or decorative sections unless asked.

## Data

- Drizzle 1.0. Schema in `src/db/schema.ts`; tables use `snakeCase.table` from `drizzle-orm/pg-core`.
- Queries go inline in route handlers. No repository or service layer.
- `pnpm db:push` applies schema changes. No migrations until there is data to keep.

## Tests

- Add a test only when asked or when logic is easy to get wrong. Test behavior, not implementation details, markup or error messages.
- `foo.test.ts` next to `foo.ts`. Test routes through `createClient(router, { origin: "http://localhost", mountPath: "/api", fetch: app.fetch })` from `@rest-rpc/server`.
