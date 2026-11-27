# Portfolio

```sh
cp .env.example .env   # set OWNER_TOKEN, and AI_* for the chat
docker compose up -d
bun install
bun db:push            # applies src/db/schema.ts to DATABASE_URL
bun db:seed            # resets the content to scripts/seed.ts through the API routes
bun dev                # Bun, restarts on change
```

`bun start` runs the production server. It bundles the browser code and CSS on startup; `bun run build` writes them to `public/` and the server to `dist/`, as Vercel deploys it.

To update the production schema or content, point the same commands at it:

```sh
DATABASE_URL=<production url> bun db:push
DATABASE_URL=<production url> bun db:seed
```

Edit content with an agent over MCP:

```sh
claude mcp add --transport http portfolio http://localhost:3000/mcp --header "Authorization: Bearer $OWNER_TOKEN"
```
