import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const publicFields = ["name", "role", "division", "markets", "bestFit"];
export function cardIdValid(id) { return typeof id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(id); }
export function publicCard(record) {
  if (!record || record.published !== true) return null;
  const clean = { id: record.id, updatedAt: record.updatedAt || null };
  for (const key of publicFields) clean[key] = typeof record[key] === "string" ? record[key].slice(0, 500) : "";
  // Never expose raw projects, photos, scores, performance notes, phone numbers or certifications by default.
  return clean;
}
export function store() {
  // Preview deploys never write to production cards. Use a durable site-wide store per context.
  const context = process.env.CONTEXT === "production" ? "production" : "development";
  return getStore({ name: "huwa-cards-" + context, consistency: "strong" });
}
export function allowAdmin(request) {
  const expected = process.env.HUWA_ADMIN_API_TOKEN;
  if (!expected || expected.length < 32) return false;
  const presented = request.headers.get("Authorization") || "";
  const prefix = "Bearer ";
  if (!presented.startsWith(prefix)) return false;
  const token = presented.slice(prefix.length);
  const x = Buffer.from(token, "utf8"), y = Buffer.from(expected, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}
export function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
}
export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}
