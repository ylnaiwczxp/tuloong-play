const version="e09bec287ce29e1b7fda", files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png","moonpath-III-loop.wav","assets/index-BHraoQYV.css","assets/index-CVdJr1oM.js"];
const prefix='border-dragon:'+self.registration.scope+':',name=prefix+version;
const urls=files.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(
 caches.open(name).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))
));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
 await self.clients.claim();
})()));
async function serve(req,key){
 const hit=await (await caches.open(name)).match(key);
 if(!hit)return fetch(req);
 const range=req.headers.get('range');
 if(!range||!key.endsWith('.wav'))return hit;
 const blob=await hit.blob(),size=blob.size;
 const parts=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!parts)return hit;
 const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
 const end=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1;
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(blob.slice(start,end+1),{status:206,headers:{
  'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Type':'audio/wav',
  'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
 }});
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 url.search='';url.hash='';
 const key=url.href===self.registration.scope?urls[0]:url.href;
 if(urls.includes(key))e.respondWith(serve(e.request,key));
});
