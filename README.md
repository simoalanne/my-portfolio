# Portfolio

```sh
cp .env.example .env   # set OWNER_TOKEN, and AI_* for the chat
docker compose up -d
pnpm install
pnpm db:push           # applies src/db/schema.ts to DATABASE_URL
pnpm dev               # Bun, restarts on change
pnpm db:seed           # with the dev server running: resets the content to scripts/seed.ts
```

`pnpm start` runs the production server. It bundles the browser code and CSS on startup.

To update the production schema or content, point the same commands at it:

```sh
DATABASE_URL=<production url> pnpm db:push
SEED_URL=https://simoalanne.com OWNER_TOKEN=<production token> pnpm db:seed
```

Edit content with an agent over MCP:

```sh
claude mcp add --transport http portfolio http://localhost:3000/mcp --header "Authorization: Bearer $OWNER_TOKEN"
```
