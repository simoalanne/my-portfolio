# Portfolio

```sh
cp .env.example .env   # set OWNER_TOKEN, and AI_* for the chat
docker compose up -d
pnpm install
pnpm db:push
pnpm db:seed          # resets the content to scripts/seed.ts
pnpm dev
```

Edit content with an agent over MCP:

```sh
claude mcp add --transport http portfolio http://localhost:3000/mcp --header "Authorization: Bearer $OWNER_TOKEN"
```
