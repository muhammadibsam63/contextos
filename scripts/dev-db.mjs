/**
 * CONTEXTOS local database.
 *
 * Starts a real MongoDB server (via mongodb-memory-server) on 127.0.0.1:27017 with
 * a persistent data directory at .data/mongo, so records survive restarts.
 * This is development tooling only: production points MONGODB_URI at MongoDB Atlas.
 */
import path from "node:path";
import { mkdir } from "node:fs/promises";
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = Number(process.env.DEV_DB_PORT ?? 27017);
const dbPath = path.resolve(process.cwd(), ".data/mongo");

async function main() {
  await mkdir(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({
    instance: {
      port: PORT,
      dbName: "contextos",
      dbPath,
      storageEngine: "wiredTiger",
    },
  });
  // eslint-disable-next-line no-console
  console.log(`[dev-db] MongoDB listening on ${server.getUri("contextos")}`);
  // eslint-disable-next-line no-console
  console.log("[dev-db] MONGODB_URI=mongodb://127.0.0.1:%d/contextos", PORT);

  const shutdown = async () => {
    // eslint-disable-next-line no-console
    console.log("[dev-db] stopping…");
    await server.stop({ doCleanup: false, force: false }).catch(() => undefined);
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  await new Promise(() => {});
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("[dev-db] failed to start:", err);
  process.exit(1);
});
