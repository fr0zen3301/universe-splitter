// /curby/*  ->  https://api.entwine.me/*   (CURBy randomness beacon, keyless)
// Only the read paths @buff-beacon-project/curby-client requests (checked in its dist/index.js
// and @twine-protocol/twine-http-store): chains, their pulses, CIDs, and CURBy-Q rounds.
// GET/HEAD only, so the store's POST (save) endpoints are never reachable through here.
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://api.entwine.me", {
  allow: [
    /^chains\/[A-Za-z0-9]+$/,
    /^chains\/[A-Za-z0-9]+\/pulses\/[A-Za-z0-9-]+$/,
    /^cid\/[A-Za-z0-9]+$/,
    /^curbyq\/round\/[A-Za-z0-9]+(\/(params|data))?$/,
  ],
});
