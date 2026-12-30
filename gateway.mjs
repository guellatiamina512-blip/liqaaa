const UPSTREAM = "https://liqa-cf.guellatiamina512.workers.dev";
const endpoints = new Set(["/api", "/upload", "/healthz", "/media-list", "/sponsor.jpg"]);
const security = {
  "cache-control": "no-store",
  "content-security-policy": "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(self), microphone=(self), geolocation=()",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow",
};
const json = (error, status) => Response.json({error}, {status, headers:security});
export function makeGateway(base=UPSTREAM, fetcher=fetch) {
 return async (req) => {
  const url = new URL(req.url);
  if (!endpoints.has(url.pathname)) return json("المسار غير موجود", 404);
  const write = url.pathname === "/api" || url.pathname === "/upload";
  if (write && (req.method !== "POST" || req.headers.get("origin") !== url.origin)) return json("راجع المعلومات المدخلة",403);
  if (!write && req.method !== "GET" && req.method !== "HEAD") return json("الطريقة غير مسموحة",405);
  const headers = new Headers();
  if (write) {
   const expected = url.pathname === "/api" ? "application/json" : "application/octet-stream";
   if (req.headers.get("content-type") !== expected) return json("نوع المحتوى غير مسموح",415);
   headers.set("content-type",expected);
   headers.set("origin",new URL(base).origin);
   const session = (req.headers.get("cookie") || "").split(/;\s*/).find(x=>x.startsWith("__Host-liqaSession="));
   if (session) headers.set("cookie",session);
  }
  const dest = new URL(url.pathname + url.search, base);
  try {
   const opts={method:req.method,headers,redirect:"manual"};
   if (write) {opts.body=await req.arrayBuffer(); if(opts.body.byteLength > (url.pathname === "/api" ? 65536 : 10485760)) return json("الملف كبير",413);}
   const upstream = await fetcher(dest,opts);
   if(upstream.status>=300 && upstream.status<400) return json("الخادم أعاد توجيها غير متوقع",502);
   const out = new Headers(security);
   for (const k of ["content-type","content-disposition","content-range","accept-ranges","retry-after"]) {
    const v=upstream.headers.get(k); if(v) out.set(k,v);
   }
   const cookie=upstream.headers.get("set-cookie");
   if (cookie && cookie.startsWith("__Host-liqaSession=") && !/;\s*domain=/i.test(cookie)) out.set("set-cookie",cookie);
   out.set("x-liqa-gateway","render-1");
   return new Response(upstream.body,{status:upstream.status,headers:out});
  } catch { return json("تعذر الاتصال بخادم لقاء. حاول مرة أخرى.",502); }
 };
}
export default makeGateway();
export const config = {path:["/api","/upload","/healthz","/media-list","/sponsor.jpg"]};
