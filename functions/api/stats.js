// Two totals: site visits and trial downloads. Nothing about the visitor is stored.
// shortcut: anyone can POST to raise them; add a rate limit if the numbers ever look wrong.
const json = data => Response.json(data, { headers: { "Cache-Control": "no-store" } });

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare("SELECT name, n FROM counts").all();
  const n = Object.fromEntries(results.map(r => [r.name, r.n]));
  return json({ total: n.visits ?? 0, downloads: n.downloads ?? 0 });
}

export async function onRequestPost({ env, request }) {
  const name = new URL(request.url).searchParams.has("download") ? "downloads" : "visits";
  await env.DB.prepare("INSERT INTO counts VALUES (?, 1) ON CONFLICT(name) DO UPDATE SET n = n + 1").bind(name).run();
  return json({ ok: true });
}
