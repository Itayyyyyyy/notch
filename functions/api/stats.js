// One number: how many visits the site has had. Nothing about the visitor is stored.
// shortcut: anyone can POST to raise it; add a rate limit if the number ever looks wrong.
const json = total => Response.json({ total }, { headers: { "Cache-Control": "no-store" } });

export async function onRequestGet({ env }) {
  return json((await env.DB.prepare("SELECT n FROM counts WHERE name = 'visits'").first("n")) ?? 0);
}

export async function onRequestPost({ env }) {
  return json(await env.DB.prepare("INSERT INTO counts VALUES ('visits', 1) ON CONFLICT(name) DO UPDATE SET n = n + 1 RETURNING n").first("n"));
}
