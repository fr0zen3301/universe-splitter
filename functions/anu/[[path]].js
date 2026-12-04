// /anu/*  ->  https://api.quantumnumbers.anu.edu.au/*   (real quantum; needs key)
// Only the root endpoint, and only small requests like the app's ?length=4&type=uint16,
// because every forwarded request spends the ANU key's quota.
import { proxy } from "../_proxy.js";

const ALLOWED_QUERY = new Set(["length", "type"]);
const ALLOWED_TYPES = new Set(["uint8", "uint16"]);

function smallRequest(query) {
  for (const key of query.keys()) {
    if (!ALLOWED_QUERY.has(key)) return false;
  }
  const length = Number(query.get("length"));
  return Number.isInteger(length) && length >= 1 && length <= 16 && ALLOWED_TYPES.has(query.get("type"));
}

export const onRequest = (context) => {
  const key = context.env && context.env.ANU_API_KEY;
  return proxy(context, "https://api.quantumnumbers.anu.edu.au", {
    allow: [/^$/],
    headers: key ? { "x-api-key": key } : {},
    checkQuery: smallRequest,
  });
};
