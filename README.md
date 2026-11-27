# Portfolio

Runs on Cloudflare Workers with D1. `pnpm dev` runs the Workers runtime locally.

```sh
cp .env.example .env   # set OWNER_TOKEN, and AI_* for the chat
pnpm install
pnpm db:migrate        # applies migrations/ to the local D1
pnpm dev
pnpm db:seed           # with the dev server running: resets the content to scripts/seed.ts
```

After changing `src/db/schema.ts`, run `pnpm db:generate` and `pnpm db:migrate`.

Deploy:

```sh
pnpm db:migrate:remote
pnpm release
SEED_URL=https://simoalanne.com OWNER_TOKEN=<production token> pnpm db:seed   # first deploy only
```

Production secrets are set with `pnpm wrangler secret put OWNER_TOKEN`, and the same for `AI_BASE_URL`, `AI_MODEL` and `AI_API_KEY`.

Edit content with an agent over MCP:

```sh
claude mcp add --transport http portfolio http://localhost:3000/mcp --header "Authorization: Bearer $OWNER_TOKEN"
```
