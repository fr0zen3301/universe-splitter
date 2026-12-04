// /lfdr/*  ->  https://lfdr.de/*   (lfdr QRNG, real quantum, ID Quantique; keyless)
// Only the QRNG endpoint the app calls: /lfdr/qrng_api/qrng?length=..&format=HEX
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://lfdr.de", {
  allow: [/^qrng_api\/qrng$/],
});
