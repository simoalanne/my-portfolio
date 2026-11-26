import { defineConfig } from "drizzle-kit";
import { loadEnv } from "vite";

Object.assign(process.env, loadEnv("", process.cwd(), ""));

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL },
});
