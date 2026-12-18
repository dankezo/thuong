const cacheName='dankezo-thuong-pages-12'
const files=['./','index.html','pages.css','quyen-rieng-tu.html','dieu-khoan.html','lien-he.html','thu-tuc.html','dang-nhap.html','signin.css','signin.js','language.js','signin-en.js','appearance.js','appearance.css','english.js','weekly.js','stories.js','cover.js','stories.css','setup.css','setup.js','features.css','features.js','calendar-file.js','mail-config.js','mail.js','tour-vi.webp','tour-en.webp','begin.js','welcome.js',...['boy','girl'].flatMap(s=>[1,2,3,4,5].map(i=>s+i+'.webp')),'signin-google.svg','signin-facebook.svg','signin-github.svg','calendar.css','calendar.js','plus.css','plus.js','online.js','camera.js','icons.js','app.js','dates.js','actions.js','style.css','app.webmanifest','sky.webp','slimes.js','latin.woff2','latin-ext.woff2','vietnamese.woff2',...['me','her','gift','person','like','hate','logo','place','cake','icon192','icon512'].map(n=>n+'.png')]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('dankezo-thuong-pages-')&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin||!files.some(n=>new URL(n,self.registration.scope).href===url.href))return
 event.respondWith(fetch(event.request).then(async r=>{
 if(r.ok&&!r.redirected){const c=await caches.open(cacheName);await c.put(event.request,r.clone())}
 return r
 }).catch(()=>caches.match(event.request)))
})
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.openWindow('./'))})
