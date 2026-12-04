// /inmetro/*  ->  https://beacon.inmetro.gov.br/*   (signed beacon, keyless)
// Only the latest-pulse endpoint the app calls: /inmetro/beacon/2.0/pulse/last
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://beacon.inmetro.gov.br", {
  allow: [/^beacon\/2\.0\/pulse\/last$/],
});
