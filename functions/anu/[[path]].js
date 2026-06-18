// /anu/*  ->  https://api.quantumnumbers.anu.edu.au/*   (real quantum; needs key)
import { proxy } from "../_proxy.js";

export const onRequest = (context) => {
  const key = context.env && context.env.ANU_API_KEY;
  const headers = key ? { "x-api-key": key } : {};
  return proxy(context, "https://api.quantumnumbers.anu.edu.au", headers);
};
