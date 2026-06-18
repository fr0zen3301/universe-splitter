// /curby/*  ->  https://api.entwine.me/*   (CURBy randomness beacon, keyless)
import { proxy } from "../_proxy.js";

export const onRequest = (context) => proxy(context, "https://api.entwine.me");
