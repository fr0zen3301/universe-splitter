// Shared reverse-proxy helper for Cloudflare Pages Functions.
//
// Each route forwards ONLY the upstream endpoints the app actually calls (its `allow` list),
// and only GET/HEAD. Anything else gets 404/405, so these routes are not open relays to
// the whole upstream host, and nobody can spend the ANU key on arbitrary requests.
//
//   allow       array of RegExps tested against the path after the route prefix ("" for the root)
//   headers     extra headers sent upstream (e.g. an API key from context.env)
//   checkQuery  optional (URLSearchParams) => boolean; false rejects the request with 400
export async function proxy(context, targetOrigin, { allow = [], headers = {}, checkQuery } = {}) {
  const { request, params } = context;
  const url = new URL(request.url);

  // params.path is the catch-all segments after the route prefix
  const segments = params && params.path
    ? (Array.isArray(params.path) ? params.path.join("/") : params.path)
    : "";

  if (request.method !== "GET" && request.method !== "HEAD") return deny(405, "method_not_allowed");
  if (!allow.some((pattern) => pattern.test(segments))) return deny(404, "not_allowed");
  if (checkQuery && !checkQuery(url.searchParams)) return deny(400, "bad_query");

  const targetUrl = `${targetOrigin}/${segments}${url.search}`;

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
    });

    const out = new Headers();
    const ct = upstream.headers.get("content-type");
    if (ct) out.set("content-type", ct);
    out.set("cache-control", "no-store");

    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch (err) {
    return deny(502, "proxy_failed");
  }
}

function deny(status, error) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
