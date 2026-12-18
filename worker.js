import { archive } from "./archive.js";
import { gate } from "./auth.js";
const result = (status, obj) =>
  Response.json(obj, {
    status,
    headers: {
      "cache-control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
async function api(req, env) {
  const fail = (status) => result(status, { error: status });
  if (req.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT rev,payload FROM fitness WHERE id=1",
    ).first();
    return result(200, { rev: row.rev, data: JSON.parse(row.payload) });
  }
  if (req.method !== "PUT") return fail(405);
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return fail(403);
  if (+req.headers.get("content-length") > 1500000) return fail(413);
  const { rev, data } = (await req.json().catch(() => null)) || {};
  if (
    !Number.isSafeInteger(rev) ||
    !Array.isArray(data?.logs) ||
    !data.r ||
    !Number.isInteger(data.goal)
  )
    return fail(400);
  const payload = JSON.stringify(data);
  if (new TextEncoder().encode(payload).length > 1450000) return fail(413);
  const updated = await env.DB.prepare(
    "UPDATE fitness SET rev=rev+1,payload=?,changed_at=CURRENT_TIMESTAMP WHERE id=1 AND rev=? RETURNING rev",
  )
    .bind(payload, rev)
    .first();
  return updated ? result(200, updated) : fail(409);
}
export default {
  async scheduled(event, env) {
    await archive(env.DB, event.scheduledTime);
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.host !== env.HOST || url.protocol !== "https:")
      return result(403, { error: "请使用获准的账号登录" });
    const denied = await gate(req, env);
    if (denied) return denied;
    if (url.pathname === "/api/reports" && req.method === "GET")
      return result(200, await archive(env.DB));
    if (url.pathname === "/api/state") return api(req, env);
    const asset = await env.ASSETS.fetch(req),
      res = new Response(asset.body, asset);
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
    );
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  },
};
