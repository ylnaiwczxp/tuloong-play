const version="ba33c202c98e1690708d", files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png","assets/013b4556bae660eadc71.webp","assets/0d170c4c248a19340490.webp","assets/1819fa639c7fc988f912.webp","assets/18c2b715a66af046e597.webp","assets/22eedc39fbb2df302c23.webp","assets/25f4d5f771aa5136f8e2.webp","assets/270baf6ef44dc8d97107.webp","assets/34879b2aaca2d5b3557a.webp","assets/37bc7e2f62458342c6aa.webp","assets/3c2429b46695360ca4dd.webp","assets/43ce1e8197d874f3112e.webp","assets/4753788ea052c72a28a1.webp","assets/47dc436d6162a378e1ef.webp","assets/5909f5cedb26762a2b0b.webp","assets/5aa04bb95592fb66987f.webp","assets/5c0905011f87e68c02c9.webp","assets/5ee1ab8f8c93be661e29.webp","assets/6c1ba9eb24070d330101.png","assets/6ca5795ccd1093b36b4d.webp","assets/88c326a39b8536517a3b.webp","assets/99d56ff6d938b498649a.webp","assets/9d185c85d2119ba49b4b.webp","assets/9e46d9d814e6361380d9.png","assets/aca7c16dcbbc38e7377b.webp","assets/b3739964fd643d094d81.webp","assets/b565ba39086c65d914bb.webp","assets/b82be0d9374966df8438.webp","assets/ba56131d3fe4b0da7e73.png","assets/bc99297a578bf4bdf3c9.webp","assets/c3d4d454baece6f30b94.webp","assets/c9acc34ba74251d5787b.webp","assets/caa61c3f6b79fa620fdc.webp","assets/cee7ae8fce2bdb5ce428.webp","assets/cff61c5f5be3873f52d3.webp","assets/d1c11eeb95877f8412ea.webp","assets/d5ed0169c61ffc2263e9.webp","assets/d6abf4d418ea4761cac4.png","assets/dc9a2fc8e9000c43e5b8.webp","assets/df0e35aa98165e614f32.png","assets/e294a4df29e73507bdd0.webp","assets/ee654028f88e71369582.png","assets/f00ab05dc354fbf6a042.webp","assets/f03dedf1825e5630889f.webp","assets/f488c4781b686bc66f38.webp","assets/index-Cbeh5eSn.js","moonpath-III.mp3"];
const prefix='border-dragon:'+self.registration.scope+':',name=prefix+version;
const urls=files.map(p=>new URL(p,self.registration.scope).href);
const core=urls.filter(url=>!url.includes('/assets/')&&!url.endsWith('.mp3')||url.endsWith('.js'));
self.addEventListener('install',e=>e.waitUntil(
 caches.open(name).then(c=>c.addAll(core.map(url=>new Request(url,{cache:url.endsWith('/index.html')?'no-cache':'default'}))))
));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
 await self.clients.claim();
})()));
async function serve(req,key){
 const cache=await caches.open(name);
 const hit=await cache.match(key);
 if(!hit)return fetch(req);
 const range=req.headers.get('range');
 if(!range||!key.endsWith('.mp3'))return hit;
 const blob=await hit.blob(),size=blob.size;
 const parts=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!parts)return hit;
 const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
 const end=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1;
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(blob.slice(start,end+1),{status:206,headers:{
  'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Type':'audio/mpeg',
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
let filling;
async function fill(retry){
 const cache=await caches.open(name);
 const loaded=new Set((await cache.keys()).map(r=>r.url));
 const queue=urls.filter(url=>!loaded.has(url));
 let count=urls.length-queue.length;
 const notify=async state=>{
  for(const client of await self.clients.matchAll())client.postMessage({type:'cache55',state,count,total:urls.length});
 };
 async function download(){
  while(queue.length){
   const url=queue.shift();
   try {
    const response=await fetch(url,{cache:retry?'reload':'force-cache',signal:AbortSignal.timeout?.(60000)});
    if(response.status!==200)continue;
    await cache.put(url,response);
    count++;
    if(count%4===0)await notify('loading');
   }catch{}
  }
 }
 await notify('loading');
 await Promise.all([download(),download()]);
 await notify(count===urls.length?'ready':'failed');
}
self.addEventListener('message',event=>{
 if(!['fill55','retry55'].includes(event.data))return;
 if(event.data==='retry55')filling=Promise.resolve(filling).then(()=>fill(true));
 filling??=fill(false);
 const active=filling;
 event.waitUntil(active.finally(()=>{if(filling===active)filling=null}));
});
