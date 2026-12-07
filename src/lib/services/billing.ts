import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { connectDB } from "@/lib/db";
import { AppError } from "@/lib/api/errors";
import { Subscription } from "@/lib/models/billing";
import { PLAN_LIMITS, type Plan } from "@/lib/domain";
import { User } from "@/lib/models/user";
import { Context } from "@/lib/models/context";
import { Document } from "@/lib/models/document";
import { Types } from "mongoose";

export interface BillingStatus {
  plan: Plan;
  limits: (typeof PLAN_LIMITS)[Plan];
  provider: "none" | "stripe";
  billingEnabled: boolean;
  reason: string | null;
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
  } | null;
  usage: { contexts: number; storageBytes: number; aiTokens: number };
}

export async function billingStatus(userId: string): Promise<BillingStatus> {
  await connectDB();
  const user = await User.findById(userId).select("plan").lean();
  const plan = (user?.plan ?? "free") as Plan;
  const subscription = await Subscription.findOne({ subjectType: "user", subjectId: userId }).lean();
  const [contexts, storage] = await Promise.all([
    Context.countDocuments({ ownerId: userId, status: { $ne: "archived" } }),
    Document.aggregate<{ total: number }>([
      { $match: { ownerId: new Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: "$size" } } },
    ]),
  ]);

  const provider = process.env.BILLING_PROVIDER === "stripe" && process.env.STRIPE_SECRET_KEY ? "stripe" : "none";

  return {
    plan,
    limits: PLAN_LIMITS[plan],
    provider,
    billingEnabled: provider === "stripe",
    reason:
      provider === "stripe"
        ? null
        : "No billing provider is configured. The workspace runs on its plan limits and upgrades are disabled rather than simulated.",
    subscription: subscription
      ? {
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd ? subscription.currentPeriodEnd.toISOString() : null,
        }
      : null,
    usage: {
      contexts,
      storageBytes: storage[0]?.total ?? 0,
      aiTokens: 0,
    },
  };
}

/**
 * Starts a checkout session with the configured provider. Without a provider
 * this throws instead of returning a fake success.
 */
export async function createCheckoutSession(userId: string, plan: Plan): Promise<{ url: string }> {
  if (plan === "free") throw new AppError("VALIDATION_ERROR", "The Free plan needs no checkout.", 422);
  const key = process.env.STRIPE_SECRET_KEY;
  if (process.env.BILLING_PROVIDER !== "stripe" || !key) {
    throw new AppError(
      "SERVICE_UNAVAILABLE",
      "Billing is not configured. Set BILLING_PROVIDER=stripe, STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable upgrades.",
      503,
    );
  }
  const priceId = process.env[`STRIPE_PRICE_${plan.toUpperCase()}`];
  if (!priceId) {
    throw new AppError("SERVICE_UNAVAILABLE", `Missing STRIPE_PRICE_${plan.toUpperCase()} configuration.`, 503);
  }
  const body = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    client_reference_id: userId,
    success_url: `${process.env.APP_URL ?? "http://127.0.0.1:3000"}/app/billing?checkout=success`,
    cancel_url: `${process.env.APP_URL ?? "http://127.0.0.1:3000"}/app/billing?checkout=cancelled`,
  });
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new AppError("PROVIDER_ERROR", "The billing provider rejected the checkout request.", 502);
  const json = (await res.json()) as { url?: string };
  if (!json.url) throw new AppError("PROVIDER_ERROR", "Billing provider returned no checkout URL.", 502);
  return { url: json.url };
}

/** Stripe-compatible signature verification (t=<ts>,v1=<hmac>). */
export function verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split("=");
    if (k && v) acc[k] = v;
    return acc;
  }, {});
  const timestamp = parts.t;
  const provided = parts.v1;
  if (!timestamp || !provided) return false;
  const skew = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(skew) || skew > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}
