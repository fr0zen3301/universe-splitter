// /lfdr/*  ->  https://lfdr.de/*   (lfdr QRNG, real quantum, ID Quantique; keyless)
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://lfdr.de");
