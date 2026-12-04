// /nist/*  ->  https://beacon.nist.gov/*   (signed randomness beacon, keyless)
// Only the latest-pulse endpoint the app calls: /nist/beacon/2.0/pulse/last
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://beacon.nist.gov", {
  allow: [/^beacon\/2\.0\/pulse\/last$/],
});
