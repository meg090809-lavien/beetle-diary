// 不在 Claude 裡開啟時（例如 GitHub Pages）的存檔方式：紀錄和照片都放在這台裝置瀏覽器的 IndexedDB。
// 介面和 app.js 用的 Claude 資料庫一樣：doc(id).set / update / delete、onSnapshot，加上照片的 upload 和 url。
async function localStore(){
 const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const open=indexedDB.open('beetle-diary',1);
 open.onupgradeneeded=()=>{open.result.createObjectStore('docs');open.result.createObjectStore('photos')};
 const db=await req(open),urls={};let heard=()=>{};
 // 等整筆交易完成才算存好
 const write=(name,fn)=>new Promise((ok,no)=>{const t=db.transaction(name,'readwrite');t.oncomplete=ok;t.onerror=t.onabort=()=>no(Object.assign(new Error('write'),{code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'failed'}));fn(t.objectStore(name))});
 const table=async name=>{const s=db.transaction(name).objectStore(name),[k,v]=await Promise.all([req(s.getAllKeys()),req(s.getAll())]);return Object.fromEntries(k.map((x,i)=>[x,v[i]]))};
 const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const merge=(a,b)=>{const o={...a};for(const[k,v]of Object.entries(b))o[k]=plain(v)&&plain(o[k])?merge(o[k],v):v;return o};
 const tell=async()=>heard(await table('docs')),chan='BroadcastChannel'in window?new BroadcastChannel('beetle-diary'):null;
 const showPhotos=async()=>{for(const[k,b]of Object.entries(await table('photos')))urls[k]||=URL.createObjectURL(b)};
 if(chan)chan.onmessage=async()=>{await showPhotos();tell()}; // 另一個分頁改了資料
 const done=async()=>{await tell();chan?.postMessage(1)};
 await showPhotos();navigator.storage?.persist?.().catch(()=>{});
 return{
  doc:id=>({set:async d=>{await write('docs',s=>s.put(d,id));await done()},
   update:async d=>{await write('docs',s=>{s.get(id).onsuccess=e=>s.put(merge(e.target.result||{},d),id)});await done()},
   delete:async()=>{await write('docs',s=>s.delete(id));await done()}}),
  onSnapshot(fn){heard=fn;return tell()},
  async upload(blob){const id='p-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await write('photos',s=>s.put(blob,id));urls[id]=URL.createObjectURL(blob);return{id}},
  url:p=>urls[p]||'',
  async backup(data,filename){const photos={};
   for(const[k,b]of Object.entries(await table('photos')))photos[k]=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...data,photos})],{type:'application/json'}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)},
  async addPhotos(p){for(const[id,u]of Object.entries(p)){const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(u);if(!m||!/^p-\w+$/.test(id)||urls[id])continue;
   const b=new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]});await write('photos',s=>s.put(b,id));urls[id]=URL.createObjectURL(b)}}};
}
