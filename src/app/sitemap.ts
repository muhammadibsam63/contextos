import type { MetadataRoute } from "next";

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://contextos-six.vercel.app").replace(/\/$/, "");

const PUBLIC_PATHS = [
  "",
  "/product",
  "/platform",
  "/pricing",
  "/security",
  "/integrations",
  "/solutions",
  "/about",
  "/contact",
  "/resources",
  "/documentation",
  "/developers",
  "/developers/docs",
  "/developers/api",
  "/developers/keys",
  "/developers/playground",
  "/developers/webhooks",
  "/privacy",
  "/terms",
  "/login",
  "/register",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
