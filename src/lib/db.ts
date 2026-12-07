import mongoose, { type Mongoose } from "mongoose";
import { logger } from "@/lib/logger";

/**
 * Single mongoose connection shared across hot reloads and lambda invocations.
 * CONTEXTOS never writes to a database it was not configured with: when
 * MONGODB_URI is absent the app reports "unconfigured" instead of falling back
 * to an in-memory mock.
 */

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
  error: string | null;
}

const globalForMongoose = globalThis as unknown as { __contextosMongoose?: MongooseCache };

const cache: MongooseCache =
  globalForMongoose.__contextosMongoose ??
  (globalForMongoose.__contextosMongoose = { conn: null, promise: null, error: null });

export function isDatabaseConfigured(): boolean {
  return Boolean(MONGODB_URI && MONGODB_URI.trim().length > 0);
}

export async function connectDB(): Promise<Mongoose> {
  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not configured. Start a local database with `npm run dev:db` or set MONGODB_URI to your MongoDB Atlas connection string.",
    );
  }
  if (cache.conn) return cache.conn;
  if (cache.promise) return cache.promise;

  cache.promise = mongoose
    .connect(MONGODB_URI, {
      dbName: process.env.MONGODB_DB || undefined,
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true,
    })
    .then((m) => {
      cache.conn = m;
      cache.error = null;
      logger.info("db.connected", { host: m.connection.host, database: m.connection.name });
      return m;
    })
    .catch((err: unknown) => {
      cache.promise = null;
      cache.error = err instanceof Error ? err.message : "unknown connection error";
      logger.error("db.connect_failed", { message: cache.error });
      throw err;
    });

  return cache.promise;
}

export async function dbHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  state: string;
  latencyMs: number | null;
  error: string | null;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, connected: false, state: "unconfigured", latencyMs: null, error: null };
  }
  const started = Date.now();
  try {
    const conn = await connectDB();
    await conn.connection.db?.admin().command({ ping: 1 });
    return {
      configured: true,
      connected: true,
      state: ["disconnected", "connected", "connecting", "disconnecting"][conn.connection.readyState] ?? "unknown",
      latencyMs: Date.now() - started,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      state: "error",
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : "unknown error",
    };
  }
}

export function isValidObjectId(value: string): boolean {
  return mongoose.Types.ObjectId.isValid(value) && String(new mongoose.Types.ObjectId(value)) === value;
}

export function oid(value: string): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(value);
}
