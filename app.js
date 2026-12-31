{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ST={now:'飼養中',done:'養過',want:'想養'},STAGE=['卵','幼蟲 L1','幼蟲 L2','幼蟲 L3','前蛹','蛹','蟄伏','成蟲'],SEX=['未知','公','母','一對','一群'];
const KIND=['觀察','換土','量體重','餵食','化蛹','羽化','開吃','配對','產卵','孵化','死亡'];
const SRC=['CB 累代','WD 野生','WF1','不清楚'],opt=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
let SP=[],GEN={},byKey={},docs={},ready=false,canSave=false,col=null,assets=null,downloads=null,local=null,shown=60,open=null;
const today=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),tid=k=>'t-'+k.replace(/[^A-Za-z0-9-]+/g,'_');
const all=k=>Object.entries(docs).filter(([,d])=>d.kind===k).map(([id,d])=>({id,...d}));
const taxDoc=k=>docs[tid(k)]?.kind==='taxon'?docs[tid(k)]:null;
const keys=s=>[s.k,...s.s.map(x=>s.k+' '+x[0])];
let owned={}; // 學名 → now / done
function tally(){owned={};for(const b of all('beetle')){const v=b.end||b.dead?'done':'now';const k=now(b.key);if(owned[k]!=='now')owned[k]=v}}
const status=k=>owned[k]||taxDoc(k)?.st||'';
const spStatus=s=>{const v=keys(s).map(status);return['now','done','want'].find(x=>v.includes(x))||''};
const name=k=>{k=now(String(k));const w=String(k).split(' '),s=byKey[w.slice(0,2).join(' ')]||byKey[k];if(!s)return k;const x=w[2]&&s.s.find(y=>y[0]===w[2]);const own=taxDoc(k)?.zh;if(own)return own;const z=taxDoc(s.k)?.zh||s.z||s.k;return x?(x[5]||x[2].includes('亞種')?`${z} ${x[2]}`:x[2]):w[2]?k:z};
const prov=k=>{k=now(k);if(taxDoc(k)?.zh)return false;const s=spOf(k),w=k.split(' '),x=w[2]&&s?.s.find(y=>y[0]===w[2]);return!!(x?x[5]&&x[2]!=='指名亞種'&&!x[2].includes('（DH'):s?.p)};
const PV='<span class="pv">暫譯</span>',gn=g=>(GEN[g]||'').replace('*','');
let OLD={}; // 舊學名 → 現行學名
const now=k=>OLD[k]||k,spOf=k=>{k=now(String(k));return byKey[k]||byKey[k.split(' ').slice(0,2).join(' ')]};
const src=p=>local?local.url(p):'/_blob/'+p;
const okId=p=>/^[\w.~:@+-]+$/.test(p||'');
const pic=(k,p)=>`<div class="pic">${okId(p)&&src(p)?`<img src="${esc(src(p))}" alt="${esc(name(k))}" loading="lazy">`:draw(now(k),spOf(k)?.f||'D',spOf(k)?.t)}</div>`;
const tag=v=>v?`<span class="tag ${v}">${ST[v]}</span>`:'';
let tt;function toast(m){($('dlg').open?$('dlg'):document.body).append($('toast'));$('toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',4500)}
const busy={};
async function save(id,data,patch){ // 同一份文件一次只寫一筆
 if(!canSave){toast(`沒有存成功。${$('notice').textContent||'還在連線，請過幾秒再按一次。'}`);return false}
 const run=async()=>{try{const r=col.doc(id);await(data===null?r.delete():patch?r.update(data):r.set(data));return true}
  catch(e){toast(e.code==='quota_exceeded'?'空間已滿，先下載備份再刪掉一些舊紀錄。':'沒有存成功，內容還在，請再按一次。');return false}};
 return busy[id]=(busy[id]||Promise.resolve()).then(run)}
async function photo(input){const f=input?.files?.[0];if(!f)return'';if(!assets){toast('這個畫面不能上傳照片。');return null}
 try{const b=await createImageBitmap(f),r=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
 const o=await new Promise(z=>c.toBlob(z,'image/jpeg',.85));return(await assets.upload(o)).id}catch(e){toast('照片沒有上傳成功，請換一張 JPG 或 PNG。');return null}}

/* 圖鑑 */
function customs(){for(const c of all('custom'))if(!byKey[c.key]){const s={k:c.key,f:c.f==='L'?'L':'D',t:'',z:c.z||'',i:0,a:'',al:[],s:[],own:c.id};byKey[c.key]=s;SP.unshift(s)}
 SP=SP.filter(s=>!s.own||docs[s.own]||(delete byKey[s.k],false))}
function matches(){const q=$('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean),f=$('fam').value,g=$('gen').value,st=$('st').value,sub=$('sub').checked;
 return SP.filter(s=>{if(f&&s.f!==f||g&&s.k.split(' ')[0]!==g||sub&&!s.s.length)return false;
 if(st){const v=spStatus(s);if(st==='none'?v==='now'||v==='done':!keys(s).some(k=>status(k)===st))return false}
 if(!q.length)return true;const h=(s.k+' '+s.z+' '+s.al.join(' ')+' '+gn(s.k.split(' ')[0])+' '+(s.cn||[]).join(' ')+' '+keys(s).map(k=>taxDoc(k)?.zh||'').join(' ')+' '+s.s.map(x=>x[0]+' '+x[2]+' '+(x[6]||[]).join(' ')).join(' ')).toLowerCase();return q.every(w=>h.includes(w))})}
const FILT=['q','fam','gen','st'];
function atlas(){const m=matches();$('clr').hidden=!$('sub').checked&&FILT.every(i=>!$(i).value);$('count').textContent=`${m.length.toLocaleString()} 種，${m.reduce((a,s)=>a+s.s.length,0)} 個亞種`;
 $('grid').innerHTML=m.slice(0,shown).map(s=>{const p=keys(s).map(k=>taxDoc(k)?.photo).find(Boolean);
 return`<article class="card">${pic(s.k,p)}<div><button class="open" data-tax="${esc(s.k)}"><h3>${esc(name(s.k))}</h3>${name(s.k)!==s.k?`<span class="sci">${esc(s.k)}</span>`:''}${prov(s.k)?' '+PV:''}</button><p>${tag(spStatus(s))}</p></div>
 ${s.s.length?`<div class="subs">${s.s.slice(0,5).map(x=>`<button class="${status(s.k+' '+x[0])}" data-tax="${esc(s.k+' '+x[0])}">${esc(taxDoc(s.k+' '+x[0])?.zh||x[2])}</button>`).join('')}${s.s.length>5?`<button data-tax="${esc(s.k)}">還有 ${s.s.length-5} 個</button>`:''}</div>`:''}</article>`}).join('')||'<p class="empty">找不到符合的種類。可以清掉篩選，或用「新增圖鑑沒有的種類」自己加。</p>';
 $('more').hidden=m.length<=shown}
function stats(){const v=SP.map(spStatus);$('stats').innerHTML=[['養過的種類',v.filter(x=>x==='now'||x==='done').length],['日記',all('beetle').reduce((n,b)=>n+logsOf(b).length,0)+' 筆']].map(([a,c])=>`<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}

/* 我的蟲與日記 */
const logsOf=b=>Object.entries(b.logs||{}).filter(([,l])=>l&&!l.del).map(([id,l])=>({id,...l,b})).sort((x,y)=>String(y.date).localeCompare(x.date)||(y.at||0)-(x.at||0));
// 同一種養兩隻以上時用編號區分；舊資料沒有編號，依登錄先後補上
const mates=k=>all('beetle').filter(b=>now(b.key)===now(k)).sort((a,b)=>(a.at||0)-(b.at||0)||a.id.localeCompare(b.id));
function noOf(b){if(b.no)return b.no;const m=mates(b.key),used=new Set(m.map(x=>x.no).filter(Boolean));let n=0;for(const x of m)if(!x.no){do n++;while(used.has(n));if(x.id===b.id)return n}return 1}
const nextNo=k=>Math.max(0,...mates(k).map(noOf))+1;
const bName=b=>`${b.name||name(b.key)} #${noOf(b)}`;
const badge=b=>`<span class="no c${(noOf(b)-1)%6}">#${noOf(b)}</span>`,bTitle=b=>`${badge(b)} ${esc(b.name||name(b.key))}`;
const brief=b=>[b.sex,b.stage,b.gen,b.origin].filter(Boolean).map(esc).join('，');
function mine(){const bs=all('beetle').sort((a,b)=>(!!(a.end||a.dead))-(!!(b.end||b.dead))||(b.at||0)-(a.at||0));
 $('beetles').innerHTML=bs.length?`<div class="grid">${bs.map(b=>{const l=logsOf(b)[0];return`<article class="card">${pic(b.key,b.photo||taxDoc(b.key)?.photo)}<button class="open" data-beetle="${esc(b.id)}"><h3>${bTitle(b)}</h3>${b.name?`<span>${esc(name(b.key))}</span><br>`:''}<span class="sci">${esc(b.key)}</span><p>${tag(b.end||b.dead?'done':'now')} ${esc(b.stage)}，${esc(b.sex)}</p><p class="note">${l?`${esc(l.date)} ${esc(l.type)}`:'還沒有日記'}</p></button></article>`}).join('')}</div>`:'<p class="empty">還沒有登錄任何蟲。按「新增一隻蟲」，或從圖鑑點進某個種類開始飼養。</p>';
 const ms=all('taxon').filter(t=>t.st||t.memo||t.zh).sort((a,b)=>String(a.st).localeCompare(b.st)||a.key.localeCompare(b.key));
 $('marks').innerHTML=ms.map(t=>`<div class="row"><button class="open" data-tax="${esc(t.key)}"><h3>${esc(name(t.key))}</h3><span class="sci">${esc(t.key)}</span></button>${tag(status(t.key))}</div>`).join('')||'<p class="empty">在圖鑑裡標記「想養」或「養過」的種類會列在這裡。</p>'}
const logHtml=(l,who)=>`<article class="log"><time>${esc(l.date)}</time><button data-dellog="${esc(l.id)}" data-of="${esc(l.b.id)}" aria-label="刪除這筆日記">刪除</button><div>${who?`<button class="open" data-beetle="${esc(l.b.id)}"><strong>${bTitle(l.b)}</strong> <span class="note">${l.b.name?esc(name(l.b.key))+'，':''}${brief(l.b)}</span></button>`:''}<p><strong>${esc(l.type)}</strong>${[[l.g,'g'],[l.mm,'mm'],[l.temp,'°C'],[l.hum,'% 濕度']].filter(x=>x[0]!==''&&x[0]!=null).map(x=>'，'+esc(x[0])+' '+x[1]).join('')}</p>${l.text?`<p>${esc(l.text)}</p>`:''}${okId(l.photo)&&src(l.photo)?`<img src="${esc(src(l.photo))}" alt="日記照片" loading="lazy">`:''}</div></article>`;
const byNew=(a,b)=>String(b.date).localeCompare(a.date)||(b.at||0)-(a.at||0),zhc=(a,b)=>a.localeCompare(b,'zh-Hant',{numeric:true});
const heavy=d=>(a,b)=>(a.g>0?0:1)-(b.g>0?0:1)||d*(a.g-b.g||0)||byNew(a,b); // 沒量體重的排最後
const SORT={new:byNew,old:(a,b)=>-byNew(a,b),added:(a,b)=>(b.at||0)-(a.at||0),
 beetle:(a,b)=>zhc(name(a.b.key),name(b.b.key))||noOf(a.b)-noOf(b.b)||byNew(a,b),
 type:(a,b)=>KIND.indexOf(a.type)-KIND.indexOf(b.type)||byNew(a,b),heavy:heavy(-1),light:heavy(1)};
function diary(){const bs=all('beetle'),v=$('db').value,q=$('dq').value.trim().toLowerCase(),t=$('dt').value;
 $('db').innerHTML='<option value="">全部</option>'+bs.map(b=>`<option value="${esc(b.id)}">${esc(bName(b))}</option>`).join('');$('db').value=v;
 const ls=bs.filter(b=>!v||b.id===v).flatMap(logsOf).filter(l=>(!t||l.type===t)&&(!q||(bName(l.b)+name(l.b.key)+l.b.key+(l.text||'')).toLowerCase().includes(q))).sort(SORT[$('ds').value]||SORT.new);
 $('logs').innerHTML=ls.slice(0,300).map(l=>logHtml(l,true)).join('')+(ls.length>300?'<p class="note">只顯示目前排序的前 300 筆，用上面的篩選縮小範圍。</p>':'')||'<p class="empty">這裡還沒有日記。先登錄一隻蟲，再記下換土、體重或羽化。</p>'}

/* 視窗 */
const X='<button class="x" data-close type="button">關閉</button>';
const file=(id,t)=>`<label class="full">${t}<input id="${id}" type="file" accept="image/*"${assets?'':' disabled'}></label>`;
function show(o,html){open=o;$('body').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function syns(s,x){const a=s.al.map(v=>v.split('>')).filter(v=>(v[1]||'')===(x||'')).map(v=>v[0]);return a.length?`<p class="note">也曾寫作 <i>${a.slice(0,5).map(esc).join('</i>、<i>')}</i>${a.length>5?` 等 ${a.length} 個`:''}</p>`:''}
// 以前是這個種的亞種、現在分類上獨立成種的
function split(s){const a=SP.flatMap(o=>o===s?[]:o.al.filter(v=>v.startsWith(s.k+' ')).slice(0,1).map(v=>`<div class="row"><button class="open" data-tax="${esc(o.k)}"><strong>${esc(name(o.k))}</strong> <span class="sci">${esc(o.k)}</span><br><span class="note">以前的學名 <i>${esc(v.split('>')[0])}</i></span></button></div>`));return a.length?`<h3>以前算亞種，現在是獨立種</h3>${a.join('')}`:''}
function taxon(k){k=now(k);const s=spOf(k);if(!s)return;const t=taxDoc(k)||{},w=k.split(' '),x=w[2]&&s.s.find(y=>y[0]===w[2]),id=x?x[1]:s.i;
 show({t:'taxon',id:k},`<div class="head">${pic(k,t.photo)}<div><h2 id="dt1">${esc(name(k))}</h2><p class="sci">${esc(k)} ${prov(k)?PV:''}</p>${(x?x[6]:s.cn)?.length?`<p>也叫 ${(x?x[6]:s.cn).map(esc).join('、')}</p>`:''}${(x?x[4]:s.a)?`<p class="note">命名者 ${esc(x?x[4]:s.a)}</p>`:''}
 <p class="note">${s.f==='L'?'鍬形蟲科 Lucanidae':'兜蟲亞科 Dynastinae'}${s.t?' › '+esc(s.t):''}${gn(w[0])?' › '+esc(gn(w[0])):''}</p>${syns(s,w[2])}${x&&x[3]?`<p class="note">${esc(x[3])}</p>`:''}<p id="tst"></p></div>${X}</div>
 <div class="acts" id="tb"></div>
 <p class="acts"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(k)}">看這種蟲的照片</a>${id?`<a target="_blank" rel="noopener" href="https://www.inaturalist.org/taxa/${Number(id)}">iNaturalist 分布與紀錄</a>`:''}${x?`<button data-tax="${esc(s.k)}" type="button">回到 ${esc(name(s.k))}</button>`:''}</p>
 ${!x&&s.s.length?`<h3>${s.s.length} 個亞種</h3><div id="sl"></div>`:''}${!x?split(s):''}
 <div id="mine1"></div>
 <h3>整種共用的筆記</h3><form id="f"><label>通用的飼養心得、溫度、食材、產卵布置；單隻的狀況請寫在牠自己的日記<textarea id="memo">${esc(t.memo)}</textarea></label><div class="fields"><label class="full">改中文名（留空就用圖鑑的名稱）<input id="zh" value="${esc(t.zh)}" placeholder="${esc(name(k))}"></label>${file('ph','換成自己的照片')}</div><div class="acts"><button class="main">儲存</button>${s.own&&!all('beetle').some(b=>b.key===s.k)?'<button type="button" class="danger" data-delc>刪除這個自訂種類</button>':''}</div></form>`);live()}
function beetleForm(b,k){const e=!!b;b=b||{key:k||'',stage:'幼蟲 L3',sex:'未知',src:'CB 累代'};
 show({t:'bform',id:e?b.id:'',k:b.key},`<div class="line"><h2 id="dt1">${e?'修改資料':'新增一隻蟲'}</h2>${X}</div><form id="f"><div class="fields">
 <label class="full">種類（輸入中文名或學名）<input id="bk" required value="${esc(b.key)}" autocomplete="off" placeholder="例如：長戟、獨角仙、DHL"></label><p id="ferr" class="full" role="alert"></p><div id="kl" class="full pick" aria-live="polite"></div>
 <label>暱稱或編號<input id="bn" value="${esc(b.name)}" placeholder="DHH-01"></label><label>性別<select id="bx">${opt(SEX,b.sex)}</select></label><label>階段<select id="bs">${opt(STAGE,b.stage)}</select></label>
 <label>來源<select id="br">${opt(SRC,b.src)}</select></label><label>累代<input id="bg" value="${esc(b.gen)}" placeholder="CBF2"></label><label>產地或血統<input id="bo" value="${esc(b.origin)}"></label>
 <label>入手日<input id="bd" type="date" value="${esc(b.start)}"></label><label>孵化日<input id="bh" type="date" value="${esc(b.hatch)}"></label><label>羽化日<input id="be" type="date" value="${esc(b.eclose)}"></label><label>死亡或轉讓日<input id="bz" type="date" value="${esc(b.end)}"></label>
 ${e?'':'<label>隻數（各自編號、各有日記）<input id="bq" type="number" min="1" max="50" value="1" inputmode="numeric"></label>'}<label class="full">備註<textarea id="bm">${esc(b.note)}</textarea></label>${file('ph','照片')}</div><div class="acts"><button class="main">儲存</button></div></form>`);suggest()}
// 打一部分名稱就列出可以點的種類；名稱開頭就符合的排前面
function found(q,max=8){const w=q.trim().toLowerCase().split(/\s+/).filter(Boolean),o=[];if(!w.length)return o;
 for(const s of SP)for(const k of keys(s)){const x=k!==s.k&&s.s.find(y=>s.k+' '+y[0]===k),n=name(k).toLowerCase(),t=(k+' '+n+' '+name(s.k)+' '+(s.cn||[]).join(' ')+' '+(x?(x[6]||[]).join(' '):s.al.map(v=>v.split('>')[0]).join(' '))).toLowerCase();
  if(w.every(y=>t.includes(y)))o.push([(n.startsWith(w[0])?0:n.includes(w[0])?1:2)+(x?.5:0)-(owned[k]?3:0),k])}
 return o.sort((a,b)=>a[0]-b[0]).slice(0,max).map(x=>x[1])}
function suggest(){const v=$('bk').value,k=resolve(v),o=k&&v.trim()===k?[]:found(v);$('ferr').textContent='';
 $('kl').innerHTML=k&&v.trim()===k?`<p class="note">已選 <strong>${esc(name(k))}</strong></p>`:o.map(n=>`<button type="button" data-pick="${esc(n)}">${esc(name(n))} <i class="sci">${esc(n)}</i></button>`).join('')}
function resolve(v){v=v.trim();const l=v.toLowerCase();if(byKey[v])return v;for(const s of SP)for(const k of keys(s))if(k.toLowerCase()===l||name(k)===v)return k;const h=Object.keys(OLD).find(o=>o.toLowerCase()===l);return h?OLD[h]:''}
function beetle(id){const b=docs[id];if(!b)return;const d=[['階段',b.stage],['性別',b.sex],['來源',b.src],['累代',b.gen],['產地或血統',b.origin],['入手',b.start],['孵化',b.hatch],['羽化',b.eclose],['死亡或轉讓',b.end]].filter(x=>x[1]);
 const bb={id,...b};show({t:'beetle',id},`<div class="head">${pic(b.key,b.photo||taxDoc(b.key)?.photo)}<div><h2 id="dt1">${bTitle(bb)}</h2>${b.name?`<p>${esc(name(b.key))}</p>`:''}<button class="open sci" data-tax="${esc(b.key)}">${esc(b.key)}</button><p>${d.map(x=>`<span class="note">${x[0]}</span> ${esc(x[1])}`).join('，')}</p><p>${esc(b.note)}</p></div>${X}</div>
 <div class="acts"><button data-edit="${esc(id)}" type="button">修改資料</button><button class="danger" data-delb="${esc(id)}" type="button">刪除這隻</button></div>
 <div id="mates"></div><h3>幫 #${noOf(bb)} 寫一筆日記</h3><form id="f"><div class="fields"><label>類型<select id="lt">${opt(KIND)}</select></label><label>日期（留空就是今天）<input id="ld" type="date"></label><label>體重 g<input id="lg" type="number" step="0.1" min="0" inputmode="decimal"></label><label>體長 mm<input id="lm" type="number" step="0.1" min="0" inputmode="decimal"></label><label>溫度 °C<input id="lc" type="number" step="0.1" inputmode="decimal"></label><label>濕度 %<input id="lh" type="number" min="0" max="100" inputmode="decimal"></label>
 <label class="full">內容<textarea id="lx" placeholder="換了什麼土、食量、狀況…"></textarea></label><label class="full">順便更新階段<select id="ls"><option value="">不變</option>${opt(STAGE)}</select></label>${file('ph','照片')}</div><p id="ferr" role="alert"></p><div class="acts"><button class="main">存進日記</button></div></form><div id="tl"></div>`);live()}
function live(){ // 只更新不含輸入欄的區塊
 if(!open)return;
 if(open.t==='taxon'){const k=open.id,s=spOf(k),v=status(k);if(!s)return;$('tst').innerHTML=tag(v);
  $('tb').innerHTML=`<button class="main" data-raise="${esc(k)}" type="button">開始飼養一隻</button>`+['done','want'].map(x=>`<button type="button" data-mark="${x}" data-key="${esc(k)}" aria-pressed="${(taxDoc(k)?.st||'')===x}">${ST[x]}</button>`).join('');
  const ms=mates(k);$('mine1').innerHTML=ms.length?`<h3>你養的 ${ms.length} 隻</h3>${ms.map(m=>{const l=logsOf(m);return`<div class="row"><button class="open" data-beetle="${esc(m.id)}"><strong>${bTitle(m)}</strong> ${tag(m.end||m.dead?'done':'now')}<br><span class="note">${brief(m)}，${l.length} 筆日記</span></button><button type="button" data-beetle="${esc(m.id)}">寫日記</button></div>`}).join('')}`:'';
  if($('sl'))$('sl').innerHTML=s.s.map(x=>{const n=s.k+' '+x[0];return`<div class="row"><button class="open" data-tax="${esc(n)}"><strong>${esc(taxDoc(n)?.zh||x[2])} <i>${esc(x[0])}</i></strong> ${prov(n)?PV+' ':''}${tag(status(n))}${x[3]?`<br><span class="note">${esc(x[3])}</span>`:''}</button><button type="button" data-mark="done" data-key="${esc(n)}" aria-pressed="${taxDoc(n)?.st==='done'}">養過</button></div>`}).join('')}
 if(open.t==='beetle'){const b=docs[open.id];if(!b){$('dlg').close();return}const ls=logsOf({id:open.id,...b}),w=ls.filter(l=>l.g>0).reverse(),mx=Math.max(...w.map(l=>l.g));
  const ms=mates(b.key);$('mates').innerHTML=ms.length>1?`<h3>同種的其他隻</h3><div class="acts">${ms.map(x=>`<button type="button" data-beetle="${esc(x.id)}"${x.id===open.id?' aria-current="true" disabled':''}>${badge(x)}&nbsp;${esc(x.name||x.sex)}</button>`).join('')}</div>`:'';$('tl').innerHTML=(w.length>1?`<h3>體重變化</h3>${w.map(l=>`<div class="w"><span>${esc(l.date)}</span><b style="width:${l.g/mx*100}%"></b><span>${esc(l.g)} g</span></div>`).join('')}`:'')+`<h3>#${noOf({id:open.id,...b})} 的 ${ls.length} 筆日記</h3>`+(ls.map(l=>logHtml(l)).join('')||'<p class="note">寫下第一筆，之後會依日期排在這裡。</p>')}}
function newTax(){show({t:'custom',id:''},`<div class="line"><h2 id="dt1">新增圖鑑沒有的種類</h2>${X}</div><form id="f"><div class="fields"><label class="full">學名（屬名 種名 亞種名）<input id="ck" required placeholder="Dynastes hercules lichyi" autocomplete="off"></label><label>中文名<input id="cz"></label><label>類群<select id="cf"><option value="D">兜蟲</option><option value="L">鍬形蟲</option></select></label></div><p id="ferr" role="alert"></p><div class="acts"><button class="main">加入圖鑑</button></div></form>`)}

/* 事件 */
const num=i=>$(i).value===''?'':+$(i).value;
$('dlg').addEventListener('submit',async e=>{e.preventDefault();const btn=e.target.querySelector('button.main'),o=open;if(btn.disabled)return;btn.disabled=true;
 try{if(o.t==='taxon'){const memo=$('memo').value,p=await photo($('ph'));if(p===null)return;const t=taxDoc(o.id)||{};if(await save(tid(o.id),{...t,kind:'taxon',key:o.id,st:t.st||'',memo,zh:$('zh').value.trim(),photo:p||t.photo||''})){toast('存好了。');if(open===o)taxon(o.id)}}
 if(o.t==='bform'){const c=found($('bk').value,2),key=resolve($('bk').value)||(c.length===1?c[0]:'');if(!key){$('ferr').textContent=c.length?'還沒選種類。請在下面的清單點一種，再按儲存。':'圖鑑裡沒有這個名稱。換個說法試試，或先到圖鑑新增種類。';$('bk').scrollIntoView({block:'start'});$('bk').focus();return}
  const d={kind:'beetle',key,name:$('bn').value.trim(),sex:$('bx').value,stage:$('bs').value,src:$('br').value,gen:$('bg').value.trim(),origin:$('bo').value.trim(),start:$('bd').value,hatch:$('bh').value,eclose:$('be').value,end:$('bz').value,note:$('bm').value};
  const p=await photo($('ph'));if(p===null)return;if(p)d.photo=p;
  if(o.id&&now(docs[o.id].key)!==now(key))d.no=nextNo(key);
  if(o.id){if(await save(o.id,d,true)){docs[o.id]={...docs[o.id],...d};refresh();toast('存好了。');if(open===o)beetle(o.id)}return}
  const q=Math.min(50,Math.max(1,Math.floor(+$('bq').value)||1)),n0=nextNo(key);let first='';
  for(const m of mates(key))if(!m.no&&!await save(m.id,{no:noOf(m)},true))return; // 舊資料的編號先固定下來
  for(let i=0;i<q;i++){const id='b-'+uid(),x={...d,no:n0+i,at:Date.now()+i,logs:{}};if(!await save(id,x)){if(i)toast(`只存了 ${i} 隻，其餘沒有存成功。`);break}docs[id]=x;first=first||id}
  if(first){refresh();toast(q>1?`新增了 ${q} 隻，從 #${n0} 開始編號。`:`存好了，編號 #${n0}。`);if(open===o)beetle(first)}}
 if(o.t==='beetle'){const l={type:$('lt').value,date:$('ld').value||today(),g:num('lg'),mm:num('lm'),temp:num('lc'),hum:num('lh'),text:$('lx').value.trim(),at:Date.now()},ns=$('ls').value;
  const p=await photo($('ph'));if(p===null)return;if(p)l.photo=p;const d={logs:{[uid()]:l}};if(ns)d.stage=ns;if(l.type==='死亡')d.end=l.date;
  if(await save(o.id,d,true)){toast('日記存好了。');if(open===o)e.target.reset()}}
 if(o.t==='custom'){const w=$('ck').value.trim().split(/\s+/),key=w.map((x,i)=>i?x.toLowerCase():x[0].toUpperCase()+x.slice(1).toLowerCase()).join(' ');
  if(!/^[A-Za-z]+( [a-z.-]+){1,2}$/.test(key)){$('ferr').textContent='學名要用拉丁文，至少包含屬名和種名。';return}if(resolve(key)){taxon(resolve(key));toast('圖鑑裡已經有這一種了。');return}
  const c={kind:'custom',key,z:$('cz').value.trim(),f:$('cf').value},id='c-'+uid();if(await save(id,c)){docs[id]=c;refresh();taxon(key)}}
 }finally{btn.disabled=false}});
function arm(b){if(b.dataset.arm)return true;b.dataset.arm=1;const t=b.textContent;b.textContent='確定刪除？';setTimeout(()=>{delete b.dataset.arm;b.textContent=t},4000);return false}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('close'in d)$('dlg').close();else if(d.pick){$('bk').value=d.pick;suggest()}else if(d.tax)taxon(d.tax);else if(d.beetle)beetle(d.beetle);else if(d.raise)beetleForm(null,d.raise);else if(d.edit)beetleForm({id:d.edit,...docs[d.edit]});
 else if(d.mark){const t=taxDoc(d.key)||{};b.disabled=true;await save(tid(d.key),{...t,kind:'taxon',key:d.key,memo:t.memo||'',photo:t.photo||'',st:t.st===d.mark?'':d.mark});b.disabled=false}
 else if(d.dellog){if(arm(b)&&await save(d.of,{logs:{[d.dellog]:{del:true,text:'',photo:''}}},true))toast('已刪除。')}
 else if(d.delb){if(arm(b)&&await save(d.delb,null)){$('dlg').close();toast('已刪除。')}}
 else if('delc'in d){const s=spOf(open.id);if(arm(b)&&await save(s.own,null)){$('dlg').close();toast('已刪除。')}}});
$('dlg').addEventListener('close',()=>{open=null});$('dlg').addEventListener('input',e=>{if(e.target.id==='bk')suggest()});
for(const i of['q','fam','gen','st','sub'])$(i).addEventListener('input',()=>{shown=60;if(i==='fam')genera();atlas()});
for(const i of['dq','db','dt'])$(i).addEventListener('input',diary);
try{const v=localStorage.getItem('diarySort');if(SORT[v])$('ds').value=v}catch{}
$('ds').addEventListener('input',()=>{try{localStorage.setItem('diarySort',$('ds').value)}catch{}diary()});
$('clr').onclick=()=>{for(const i of FILT)$(i).value='';$('sub').checked=false;shown=60;genera();atlas();$('q').focus()};
$('more').onclick=()=>{shown+=60;atlas()};$('addTax').onclick=newTax;$('addB').onclick=()=>beetleForm();
$('addL').onclick=()=>{const v=$('db').value,b=v?[{id:v}]:all('beetle').filter(x=>!x.end).sort((a,c)=>(c.at||0)-(a.at||0));if(!b.length){toast('先登錄一隻蟲，才能寫日記。');beetleForm()}else if(b.length===1)beetle(b[0].id);else show({t:'pick',id:''},`<div class="line"><h2 id="dt1">要寫哪一隻？</h2>${X}</div>${b.map(x=>`<div class="row"><button class="open" data-beetle="${esc(x.id)}"><h3>${bTitle(x)}</h3><span class="note">${brief(x)}</span> <span class="sci">${esc(x.key)}</span></button></div>`).join('')}`)};
$('exp').onclick=async()=>{try{if(local)return await local.backup({app:'beetle-diary',v:1,docs},`beetle-diary-${today()}.json`);await downloads.save({filename:`beetle-diary-${today()}.json`,data:JSON.stringify({app:'beetle-diary',v:1,docs},null,1)})}catch(e){toast('沒有下載。')}};
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text());if(d.app!=='beetle-diary')throw 0;if(local&&d.photos)await local.addPhotos(d.photos)}catch(x){$('impMsg').textContent='這不是這個圖鑑的備份檔。';return}
 let n=0,skip=0;for(const[id,x]of Object.entries(d.docs||{})){if(!/^[tbc]-[\w-]+$/.test(id)||!x||!['taxon','beetle','custom'].includes(x.kind)||typeof x.key!=='string')continue;if(docs[id]){skip++;continue}$('impMsg').textContent=`匯入中，第 ${n+1} 筆…`;if(!await save(id,x))break;n++}
 $('impMsg').textContent=`匯入 ${n} 筆${skip?`，${skip} 筆已存在所以保留現有內容`:''}。`};
function genera(){const f=$('fam').value,v=$('gen').value,g={};for(const s of SP)if(!f||s.f===f){const k=s.k.split(' ')[0];g[k]=(g[k]||0)+1}
 const n=Object.keys(g).sort((a,b)=>(GEN[a]||'*').endsWith('*')-(GEN[b]||'*').endsWith('*')||a.localeCompare(b));$('gen').innerHTML='<option value="">全部</option>'+n.map(k=>`<option value="${esc(k)}">${esc(gn(k))} ${esc(k)}（${g[k]}）</option>`).join('');$('gen').value=g[v]?v:''}
function route(){const h=['mine','diary'].includes(location.hash.slice(1))?location.hash.slice(1):'atlas';for(const v of['atlas','mine','diary'])$('v-'+v).hidden=v!==h;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',route);
function refresh(){customs();tally();stats();atlas();mine();diary();live()}
const say=m=>{$('notice').hidden=!m;$('notice').textContent=m||''};

/* 啟動 */
$('dt').innerHTML='<option value="">全部</option>'+opt(KIND);
route();
const hot=window.claude?.hot;
async function restore(s){if(!s?.open)return;const o=s.open;({taxon:()=>taxon(o.id),beetle:()=>beetle(o.id),bform:()=>beetleForm(o.id?{id:o.id,...docs[o.id]}:null,o.k),custom:newTax})[o.t]?.();if(open)for(const[i,v]of Object.entries(s.f||{}))if($(i))$(i).value=v}
hot?.snapshot?.(()=>({open,f:open?Object.fromEntries([...$('dlg').querySelectorAll('input:not([type=file]),select,textarea')].filter(x=>x.id).map(x=>[x.id,x.value])):{},q:$('q').value}));
async function boot(old){
 try{const[a,b]=await Promise.all(['species.json?v=5','genera.json?v=5'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()})));SP=a;GEN=b}catch(e){say('圖鑑名錄讀不到，請重新整理頁面。');return}
 for(const s of SP)byKey[s.k]=s;for(const s of SP)for(const v of s.al){const[n,x]=v.split('>');OLD[n]=s.k+(x?' '+x:'')}$('total').textContent=`目前收錄 ${SP.length.toLocaleString()} 種、${SP.reduce((a,s)=>a+s.s.length,0)} 個亞種。`;genera();if(old?.q)$('q').value=old.q;refresh();
 if(!window.claude?.use||document.documentElement.dataset.store==='local'){ // 不在 Claude 裡：紀錄存在這台裝置
  try{local=await localStore()}catch(e){say('這個瀏覽器不讓網頁存資料，紀錄無法儲存。請關掉無痕模式，或換一個瀏覽器。');return}
  assets=col=local;$('exp').hidden=false;$('bkNote').textContent='把所有標記、日記和照片存成一個檔案；換手機、換瀏覽器或誤刪時可以匯回來。';
  $('localNote').hidden=false;canSave=ready=true;say('');await col.onSnapshot(d=>{docs=d;refresh()});restore(old);return}
 const slow=setTimeout(()=>say('還連不上你的紀錄，圖鑑可以先看；連上後會自動出現。'),10000);
 claude.use('downloads').then(d=>{downloads=d;$('exp').hidden=!d});claude.use('assets').then(a=>{assets=a;const p=$('ph');if(p&&a)p.disabled=false});
 const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=await user?.id();
 if(!db||!id){clearTimeout(slow);say('請先登入 Claude 再開這一頁，才能儲存紀錄。圖鑑仍可瀏覽。');return}
 col=db.collection('data/users/'+id);
 col.onSnapshot(s=>{docs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));if(!s.metadata.fromCache){clearTimeout(slow);canSave=true;say('');if(!ready){ready=true;refresh();restore(old);return}}refresh()},e=>{clearTimeout(slow);canSave=false;say('紀錄連線中斷，請重新整理頁面後再儲存。')})}
hot?.ready?hot.ready(boot):boot(hot?.data);
}
