/* MBA TEST RC 11.23 — only this page; never cache auth, tournament, finance or scores. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||req.mode!=='navigate'||u.origin!==self.location.origin||!u.pathname.endsWith('/v7/mba-league-test11-23.html'))return;
 event.respondWith(fetch(req,{cache:'no-store'}).catch(()=>new Response('<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><title>MBA TEST offline</title><body style="font-family:system-ui;text-align:center;padding:40px;background:#f2f5fa;color:#101f3a"><h1>MBA TEST</h1><h2>Internet connection required</h2><p>Reconnect before accessing live scores or signing in.</p><button onclick="location.reload()">Retry</button></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
