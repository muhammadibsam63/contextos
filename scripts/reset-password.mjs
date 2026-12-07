/**
 * Operator password reset.
 *
 * Usage: node scripts/reset-password.mjs user@example.com [new-password]
 * If the password is omitted, it is read from stdin (hidden input is not
 * available in all terminals, so the value is echoed once).
 *
 * Requires MONGODB_URI (.env.local is loaded manually, no dotenv dependency).
 */
import path from "node:path";
import { readFile } from "node:fs/promises";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import { createInterface } from "node:readline/promises";
import mongoose from "mongoose";

const scrypt = promisify(scryptCb);

async function loadEnv() {
  try {
    const raw = await readFile(path.resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    /* no .env.local */
  }
}

async function hash(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password.normalize("NFKC"), salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function main() {
  await loadEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set. Start the local database or configure Atlas first.");
    process.exit(1);
  }
  const email = (process.argv[2] ?? "").toLowerCase().trim();
  if (!email) {
    console.error("Usage: node scripts/reset-password.mjs user@example.com [new-password]");
    process.exit(1);
  }

  let password = process.argv[3];
  if (!password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    password = (await rl.question(`New password for ${email}: `)).trim();
    rl.close();
  }
  if (!password || password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
  const db = mongoose.connection.db;
  const passwordHash = await hash(password);
  const user = await db.collection("users").findOne({ email });
  if (!user) {
    console.error(`No account found for ${email}`);
    await mongoose.disconnect();
    process.exit(1);
  }
  await db.collection("users").updateOne({ _id: user._id }, { $set: { passwordHash, updatedAt: new Date() } });
  const revoked = await db
    .collection("sessions")
    .updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  console.log(`Password updated for ${email}. Sessions revoked: ${revoked.modifiedCount}.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
