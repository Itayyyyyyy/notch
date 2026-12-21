// Aggregate counters only. Keep old page-load totals separate from engaged visits.
const noStore = { "Cache-Control": "no-store" };
const json = data => Response.json(data, { headers: noStore });

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare("SELECT name, n FROM counts").all();
  const n = Object.fromEntries(results.map(r => [r.name, r.n]));
  return json({
    total: n.engaged_visits ?? 0,
    downloads: n.engaged_downloads ?? 0,
    legacyTotal: n.visits ?? 0,
    legacyDownloads: n.downloads ?? 0
  });
}

export async function onRequestPost({ env, request }) {
  const url = new URL(request.url);
  const event = url.searchParams.get("event");
  if (request.headers.get("Origin") !== url.origin ||
      request.headers.get("X-Notch-Stats") !== "engaged-v1" ||
      (event !== "visit" && event !== "download")) {
    return new Response(null, { status: 204, headers: noStore });
  }
  const key = event === "visit" ? "engaged_visits" : "engaged_downloads";
  await env.DB.prepare("INSERT INTO counts VALUES (?, 1) ON CONFLICT(name) DO UPDATE SET n = n + 1").bind(key).run();
  return json({ ok: true });
}
