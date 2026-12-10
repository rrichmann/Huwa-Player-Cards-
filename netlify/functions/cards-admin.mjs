import { allowAdmin, cardIdValid, json, sameOrigin, store } from "../lib/card-data.mjs";

// ADMIN BACKEND ONLY. Do not use the bearer token in public browser JavaScript.
// This API is intentionally not wired into the UI until a proper owner login is implemented.
export default async (request) => {
  if (!["GET", "PUT", "DELETE"].includes(request.method)) return json({ error: "Method not allowed" }, 405);
  if (!sameOrigin(request)) return json({ error: "Invalid origin" }, 403);
  if (!allowAdmin(request)) return json({ error: "Unauthorized; owner access not configured" }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!cardIdValid(id)) return json({ error: "Invalid card ID" }, 400);
  try {
    const cards = store();
    if (request.method === "GET") {
      const item = await cards.get("employee-" + id, { type: "json" });
      return item ? json(item) : json({ error: "Not found" }, 404);
    }
    if (request.method === "DELETE") {
      // Later: add audit log & soft deletion before enabling this in the owner UI.
      return json({ error: "Deletion disabled until audit logging is implemented" }, 405);
    }
    if (Number(request.headers.get("content-length") || "0") > 100000) return json({ error: "Payload too large" }, 413);
    const body = await request.text();
    if (Buffer.byteLength(body, "utf8") > 100000) return json({ error: "Payload too large" }, 413);
    let record;
    try { record = JSON.parse(body); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (!record || Array.isArray(record) || typeof record !== "object" || record.id !== id) return json({ error: "Card ID mismatch" }, 400);
    if (typeof record.name !== "string" || record.name.length > 200) return json({ error: "Invalid employee name" }, 400);
    // Prevent accidentally publishing raw details. Public endpoint uses explicit allowlist.
    const next = { ...record, published: record.published === true, updatedAt: new Date().toISOString() };
    await cards.setJSON("employee-" + id, next);
    return json({ ok: true, id, updatedAt: next.updatedAt });
  } catch {
    return json({ error: "Unable to access card storage" }, 503);
  }
};
