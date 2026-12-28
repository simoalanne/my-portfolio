import { drizzle } from "drizzle-orm/node-postgres";

export const db = drizzle(process.env.DATABASE_URL);

db.$client.on("error", (error) => console.error(error));

export type Db = typeof db;
