import { afterAll, beforeAll, beforeEach } from "vitest";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";

beforeAll(async () => {
  await connectDB();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db?.collections();
  await Promise.all((collections ?? []).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
});
