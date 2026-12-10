import { cardIdValid, json, publicCard, store } from "../lib/card-data.mjs";

export default async (request) => {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  // No published card data is served unless this flag is enabled deliberately.
  if (process.env.HUWA_ENABLE_PUBLIC_CARDS !== "true") return json({ error: "Public cards not enabled" }, 503);
  const id = new URL(request.url).searchParams.get("id");
  if (!cardIdValid(id)) return json({ error: "Invalid card ID" }, 400);
  try {
    const record = await store().get("employee-" + id, { type: "json" });
    const safe = publicCard(record);
    return safe ? json(safe) : json({ error: "Card unavailable" }, 404);
  } catch {
    return json({ error: "Unable to load card" }, 503);
  }
};
