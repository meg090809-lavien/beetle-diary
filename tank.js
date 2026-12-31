// 頁首的生態箱：一隻可以選種類的甲蟲在底土和樹枝上走動。用 draw.live() 的身體，六隻腳在這裡用反向運動學算，腳掌會踩在路徑上。
(()=>{
const el=document.getElementById('tank'),svg=document.getElementById('tankSvg'),pick=document.getElementById('tankPick');if(!el||!svg)return;
function make(kind){ // 回傳停止的函式，換蟲時先停掉舊的
const small=el.clientWidth<480,W=small?420:600,H=230,GY=184,[B,REACH,SIZE,LEG]=draw.live(kind),K=(small?.5:.58)*SIZE,G=46,J=W*.3;
const n=x=>Math.round(x*100)/100,R=(a,b)=>a+Math.random()*(b-a),sd=i=>{const s=Math.sin(i*91.7)*4375.5;return s-Math.floor(s)};
/* 路徑：地面 G，與「地面→樹枝」B；到 J 之前兩條相同 */
const quad=t=>{const u=1-t,x1=W*.62,y1=GY-34;return[u*u*J+2*u*t*x1+t*t*(W+6),u*u*GY+2*u*t*y1+t*t*62]};
const top=Array.from({length:41},(_,i)=>quad(i/40));
const line=p=>{const a=[0];for(let i=1;i<p.length;i++)a[i]=a[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
 return{len:a[a.length-1],at(s){let i=1;while(i<p.length-1&&a[i]<s)i++;const u=(s-a[i-1])/(a[i]-a[i-1]);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]}}};
const P={G:line([[0,GY],[W,GY]]),B:line([[0,GY],...top])};
const FRONT=Math.max(120,REACH)*K,TAIL=108*K,CUP=W-62,EAT=CUP-61*K,maxG=W-FRONT*.72,minG=FRONT*.72,maxB=(()=>{let s=J;while(P.B.at(s)[0]<W*(small?.68:.74))s+=2;return s})();
/* 佈景 */
const bot=top.map(([x,y],i)=>[x,y+(small?15:19)-i*.17+sd(i)*2.4]).reverse();
const bark=Array.from({length:26},(_,i)=>{const t=.03+i*.037,[x,y]=quad(t),d=4+sd(i)*8,l=8+sd(i+9)*16;return`M${n(x)} ${n(y+d)}q${n(l/2)} ${n(-l*.12-1)} ${n(l)} ${n(-l*.36)}`}).join('');
const leaf=(x,y,r,s,c)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q9 -9 24 -2Q12 8 0 0Z" fill="${c}"/><path d="M0 0Q12 -2 22 -2" stroke="#0004" fill="none" stroke-width=".8"/></g>`;
const fern=(x,y,h,l,c)=>{let d='';for(let i=1;i<9;i++){const t=i/9,px=x+l*t*t,py=y-h*t,w=(1-t)*h*.3+3;d+=`M${n(px)} ${n(py)}q${n(w*.6)} ${n(-w*.5)} ${n(w)} ${n(-w*.1)}q${n(-w*.5)} ${n(w*.4)} ${n(-w)} ${n(w*.1)}M${n(px)} ${n(py)}q${n(-w*.6)} ${n(-w*.5)} ${n(-w)} ${n(-w*.1)}q${n(w*.5)} ${n(w*.4)} ${n(w)} ${n(w*.1)}`}return`<path d="${d}" fill="${c}"/><path d="M${x} ${y}q${l*.1} ${-h*.6} ${l} ${-h}" stroke="${c}" stroke-width="1.6" fill="none"/>`};
let soil='',lit='';for(let i=0;i<W/5;i++){soil+=`<ellipse cx="${n(i*5+sd(i)*9)}" cy="${n(GY+5+sd(i+40)*40)}" rx="${n(1+sd(i+3)*3)}" ry="${n(.8+sd(i+5)*1.3)}" fill="${['#6b4a30','#2a1a10','#8a6442'][i%3]}" opacity=".7"/>`}
for(let i=0;i<W/26;i++)lit+=leaf(n(i*26+sd(i+70)*20),n(GY+7+sd(i+20)*9),n(sd(i+8)*50-25+(i%2?180:0)),n(.5+sd(i+2)*.4),['#9a6a34','#7a4f28','#b58a48'][i%3]);
let moss='';for(let i=0;i<16;i++)moss+=`<ellipse cx="${n(J-24+i*3.4)}" cy="${n(GY+5-sd(i)*4)}" rx="6" ry="4" fill="${i%2?'#5f8a34':'#76a042'}"/>`;
const bump=Array.from({length:Math.ceil(W/20)+1},(_,i)=>`L${i*20} ${n(GY+1+sd(i+31)*2.5)}`).join('');
const FEM='M-3 -4Q12 -9 28 -4Q32 0 28 3.5Q12 7 -3 5Z',TIB='M-2 -3L16 -3.6L18 -8L22 -4L32 -4.4L36 -9L39 -3.6L39 3.4L-2 2.6Z',TAR='M0 0h5m1.4 0h4m1.4 0h4m1.4 0l5 -3m-5 3l5 2.4';
const LC=LEG||'#17110f';
const leg=far=>`<g class="lg"${far?' opacity=".78"':''} fill="${LC}" stroke="#000" stroke-opacity=".35" stroke-width=".6"><g><path d="${TIB}"/></g><g><path d="${FEM}"/></g><path d="${TAR}" fill="none" stroke="${LC}" stroke-opacity="1" stroke-width="3"/></g>`;
svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
svg.innerHTML=`<defs><linearGradient id="tkA" x2="0" y2="1"><stop offset="0" stop-color="#dfeccb"/><stop offset="1" stop-color="#b9cf9c"/></linearGradient><linearGradient id="tkS" x2="0" y2="1"><stop offset="0" stop-color="#5a3c26"/><stop offset="1" stop-color="#2c1b11"/></linearGradient><linearGradient id="tkW" x2="0" y2="1"><stop offset="0" stop-color="#a5794c"/><stop offset=".5" stop-color="#80573a"/><stop offset="1" stop-color="#4c3120"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#tkA)"/><g opacity=".38">${fern(W*.08,GY,110,22,'#5d8a4a')}${fern(W*.16,GY,78,-16,'#6f9a55')}${fern(W*.55,GY,64,14,'#6f9a55')}${fern(W*.9,GY,96,-20,'#5d8a4a')}</g>
<path d="M0 ${H}V${GY}${bump}V${H}Z" fill="url(#tkS)"/>${soil}
<path d="M${top.concat(bot).map(q=>n(q[0])+' '+n(q[1])).join('L')}Z" fill="url(#tkW)" stroke="#3a2416" stroke-width="1"/><path d="${bark}" fill="none" stroke="#3a2416" stroke-width="1.2" opacity=".6"/><path d="M${top.map(q=>n(q[0])+' '+n(q[1]+2)).join('L')}" fill="none" stroke="#d3aa78" stroke-width="1.6" opacity=".6"/>
<path d="M${W-34} 88Q${W-30} 60 ${W-46} 40" stroke="#6b4830" stroke-width="5" fill="none" stroke-linecap="round"/>${leaf(W-46,42,-150,1,'#5f8f3a')}${leaf(W-45,40,-60,.9,'#78a848')}${leaf(W-36,60,-20,.9,'#5f8f3a')}
${moss}<g><path d="M${CUP} ${GY-13}h36l-4 16h-28z" fill="#e8b23a"/><path d="M${CUP} ${GY-13}h36l-1 5h-34z" fill="#f7d778"/><rect x="${CUP-2}" y="${GY-15}" width="40" height="3" rx="1.5" fill="#fff" opacity=".85"/></g>
<g id="bug" style="cursor:pointer"><g>${leg(1).repeat(3)}</g><g class="bd">${B}<g class="an" fill="none" stroke="#17110f" stroke-width="2" stroke-linecap="round"><path d="M56 8l9 -6l7 2"/><path d="M72 3l6 -2M72 4l6 1" stroke-width="2.6"/></g></g><g>${leg(0).repeat(3)}</g><rect x="-106" y="-80" width="280" height="128" fill="transparent"/></g>
${lit}<path d="M${W*.06} 14L${W*.02} ${GY-30}M${W*.085} 14L${W*.06} ${GY-90}" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>`;
const bug=svg.querySelector('#bug'),bd=bug.querySelector('.bd'),hd=bug.querySelector('.hd'),an=bug.querySelector('.an');hd.append(an);
const LG=[...bug.querySelectorAll('.lg')].map((g,i)=>{const far=i<3,k=i%3;return{e:g.children,far,k,hip:[[26,11],[-8,14],[-34,14]][k],nx:[58,-20,-70][k]+(far?9:0),ph:(k+(far?1:0))%2*.5,back:k>0}});
/* 狀態 */
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let r='G',s=W*.42,face=1,dir=1,dist=0,v=0,pitch=0,head=0,act='idle',left=1.5,goals=[],t=0,last=0,raf=0,seen=true,awake=!reduce.matches;
const go=(route,to,then)=>{goals=[];if(route!==r&&(s>J-8||(route==='B'&&to>J)))goals.push({route:r,to:Math.min(s,J-14)});goals.push({route,to,then});act='walk'};
function next(){const x=Math.random();
 if(act==='idle'&&x<.12){act='rear';left=2;return}
 if(x<.3)go('G',EAT,'eat');else if(x<.68)go('B',R(J+40,maxB),'idle');else go('G',R(minG,maxG),'idle')}
function step(dt){t+=dt;let want=0;
 if(act==='walk'){const g=goals[0];if(r!==g.route&&(s<=J-7||g.route===r))r=g.route;
  const d=g.to-s;if(Math.abs(d)<1.2){goals.shift();if(!goals.length){act=g.then||'idle';left=act==='eat'?R(6,10):R(1.5,5)}}
  else{dir=Math.sign(d);if(face*dir>.95)want=Math.min(small?20:25,8+Math.abs(d))*(r==='B'&&s>J?.72:1)*(.8+.3*Math.sin(t*.9))}}
 else if((left-=dt)<=0){if(act==='rear'){act='idle';left=1}else next()}
 if(act==='eat')dir=1;
 face+=Math.sign(dir-face)*Math.min(Math.abs(dir-face),dt*3.2);
 v+=(want-v)*Math.min(1,dt*6);const m=Math.min(v*dt,goals[0]?Math.abs(goals[0].to-s):0);s+=dir*m;dist+=m/K;
 const e=Math.min(1,dt*4);pitch+=((act==='rear'?-15:act==='eat'?5:0)-pitch)*e;
 head+=((act==='rear'?-14+6*Math.sin(t*7):act==='eat'?7+3*Math.sin(t*5):3*Math.sin(t*1.3)+(v>2?2*Math.sin(t*6):0))-head)*Math.min(1,dt*8)}
function paint(){const D=face<0?-1:1,pa=P[r],h=22*K*2,a=pa.at(s-h),b=pa.at(s+h),mid=pa.at(s),A=Math.atan2(b[1]-a[1],b[0]-a[0])+D*pitch*Math.PI/180;
 const ox=(a[0]+b[0]+mid[0])/3,oy=(a[1]+b[1]+mid[1])/3+(v>2?Math.sin(dist*.24)*.5:Math.sin(t*2)*.25),c=Math.cos(A),q=Math.sin(A),f=D*Math.max(.12,Math.abs(face));
 bug.setAttribute('transform',`translate(${n(ox)} ${n(oy)}) rotate(${n(A*180/Math.PI)}) scale(${n(f*K)} ${K}) translate(0 ${-G})`);
 hd.setAttribute('transform',`rotate(${n(head)} 40 0)`);an.setAttribute('transform',`rotate(${n(8*Math.sin(t*3.1)+6*Math.sin(t*7.3))} 56 8)`);
 const loc=(x,y)=>{const X=x-ox,Y=y-oy;return[(X*c+Y*q)/K*D,(-X*q+Y*c)/K+G]},ST=14,mv=Math.min(1,v/6);
 for(const l of LG){const u=((dist/(4*ST)+l.ph)%1+1)%1,sw=u>=.5,k=sw?(u-.5)*2:u*2,off=sw?-ST+2*ST*(k*k*(3-2*k)):ST-2*ST*k,lift=sw?Math.sin(k*Math.PI)*11*mv:0;
  const w=pa.at(s+D*(l.nx+off)*K);let[x,y]=loc(w[0],w[1]);y-=lift+(l.far?5:1);
  const w2=pa.at(s+D*(l.nx+off+(l.back?-12:12))*K),z=loc(w2[0],w2[1]);let ta=Math.atan2(z[1]-(l.far?5:1)-lift-y,z[0]-x);
  if(l.k===0&&pitch<-1){const p=-pitch/15;x+=p*6;y-=p*(16+7*Math.sin(t*9+(l.far?2:0)));ta-=p*.7}
  const hx=l.hip[0]+(l.far?6:0),hy=l.hip[1]-(l.far?3:0),L1=29,L2=39;let dx=x-hx,dy=y-hy,d=Math.min(L1+L2-.5,Math.max(12,Math.hypot(dx,dy)));const base=Math.atan2(dy,dx),al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))),fa=l.back?base+al:base-al;
  const kx=hx+L1*Math.cos(fa),ky=hy+L1*Math.sin(fa),ti=Math.atan2(y-ky,x-kx),ex=kx+L2*Math.cos(ti),ey=ky+L2*Math.sin(ti),deg=180/Math.PI,m=l.back?' scale(1 -1)':'';
  l.e[0].setAttribute('transform',`translate(${n(kx)} ${n(ky)}) rotate(${n(ti*deg)})${m}`);l.e[1].setAttribute('transform',`translate(${n(hx)} ${n(hy)}) rotate(${n(fa*deg)})${m}`);l.e[2].setAttribute('transform',`translate(${n(ex)} ${n(ey)}) rotate(${n(ta*deg)})${m}`)}}
function loop(now){raf=0;const dt=Math.min(.05,(now-last)/1000||0);last=now;step(dt);paint();run()}
function run(){if(awake&&seen&&!raf)raf=requestAnimationFrame(loop)}
svg.onclick=ev=>{if(!awake){awake=true;last=performance.now();run()}if(ev.target.closest('#bug')){goals=[];act='rear';left=2.2;return}
 const m=svg.getScreenCTM().inverse(),p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m);
 let best=[1e9];for(let q=J+20;q<maxB+60;q+=6){const w=P.B.at(q),d=Math.hypot(w[0]-p.x,w[1]-p.y);if(d<best[0])best=[d,q]}
 if(best[0]<Math.abs(p.y-GY)&&p.x>J)go('B',Math.min(best[1],maxB),'idle');else if(p.x>CUP-14)go('G',EAT,'eat');else go('G',Math.max(minG,Math.min(maxG,p.x)),'idle')};
const io=new IntersectionObserver(x=>{seen=x[x.length-1].isIntersecting;last=performance.now();run()});io.observe(svg);
paint();run();return()=>{awake=false;cancelAnimationFrame(raf);io.disconnect()}}
let stop,saved='';try{saved=localStorage.getItem('tankBug')||''}catch{}
const start=()=>{stop?.();svg.setAttribute('aria-label',`生態箱裡有一根樹枝，一隻${pick.selectedOptions[0].text}在裡面走動`);stop=make(pick.value)};
if([...pick.options].some(o=>o.value===saved))pick.value=saved;
pick.addEventListener('change',()=>{try{localStorage.setItem('tankBug',pick.value)}catch{}start()});start();
})();
