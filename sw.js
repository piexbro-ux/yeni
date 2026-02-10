// Neon Red Ball SW - v9.0 (cache-busting, update-safe)
const CACHE = "neon-red-ball-v9-0";
const CORE = ["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];

self.addEventListener("install", (e)=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)));
});

self.addEventListener("activate", (e)=>{
  e.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch",(e)=>{
  const req=e.request;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin) return;

  if(req.mode==="navigate" || (req.headers.get("accept")||"").includes("text/html")){
    e.respondWith((async()=>{
      try{
        const fresh=await fetch(req,{cache:"no-store"});
        (await caches.open(CACHE)).put("./index.html", fresh.clone());
        return fresh;
      }catch{
        return (await caches.match("./index.html")) || new Response("Offline",{status:200});
      }
    })());
    return;
  }

  e.respondWith((async()=>{
    const cached=await caches.match(req);
    if(cached) return cached;
    const fresh=await fetch(req);
    (await caches.open(CACHE)).put(req, fresh.clone());
    return fresh;
  })());
});
