// /qrng/*  ->  https://qrandom.io/*   (quantum vacuum, keyless)
// Only the integer endpoint the app calls: /qrng/api/random/int?min=..&max=..
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://qrandom.io", {
  allow: [/^api\/random\/int$/],
});
