# Portfolio

```sh
cp .env.example .env   # set OWNER_TOKEN, and AI_* for the chat
docker compose up -d
bun install
bun db:push            # applies src/db/schema.ts to DATABASE_URL
bun db:seed            # replaces the content with the fictional sample in scripts/sample.ts
bun dev                # Bun, restarts on change
```

`bun eval:chat` runs the chat eval against a throwaway Postgres container seeded with the sample, so it needs `AI_*` set but never touches your data.

`bun start` runs the production server. It bundles the browser code and CSS on startup; `bun run build` writes them to `public/` and the server to `dist/`, as Vercel deploys it.

To update the production schema, point `db:push` at it. Never seed production: real content lives only in its database and is edited over MCP.

```sh
DATABASE_URL=<production url> bun db:push
```

Edit content with an agent over MCP:

```sh
claude mcp add --transport http portfolio http://localhost:3000/mcp --header "Authorization: Bearer $OWNER_TOKEN"
```
