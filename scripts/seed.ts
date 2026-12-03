import { db } from "../src/db/index.ts";
import { seedSample } from "./sample.ts";

await seedSample(db);
await db.$client.end();
