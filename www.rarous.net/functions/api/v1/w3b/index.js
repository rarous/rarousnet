/**
 * The w3b article feed is served from the gryphoon tenant (w3blogy.cz);
 * the envelope is flattened to the array shape articles-feed.js expects.
 */
export async function onRequestGet() {
  const resp = await fetch("https://gryphoon.work/api/v1/w3blogy.cz/articles?pageSize=1000", {
    headers: { accept: "application/json" },
  });
  if (!resp.ok) return new Response(null, { status: resp.status });
  const { entries } = await resp.json();
  return Response.json(entries);
}