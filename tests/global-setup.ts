import { MongoMemoryServer } from "mongodb-memory-server";

let server: MongoMemoryServer | undefined;

export async function setup() {
  server = await MongoMemoryServer.create({
    instance: { dbName: "contextos_test", storageEngine: "wiredTiger" },
  });
  process.env.MONGODB_URI = server.getUri("contextos_test");
  process.env.MONGODB_DB = "contextos_test";
  process.env.SESSION_SECRET = "test-secret-0123456789abcdef0123456789abcdef";
  process.env.AI_PROVIDER = "mock";
  process.env.RATE_LIMIT_DISABLED = "true";
}

export async function teardown() {
  await server?.stop({ doCleanup: true, force: true });
}
