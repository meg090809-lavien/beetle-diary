// 手繪風標本圖。每屬一組設定，代表種另外覆寫；沒有設定的屬依「族」取用相近的體型。
// 座標：x=0 為身體中線（只寫右半，左半鏡射），y=0 為翅鞘前緣，往上為負。
const draw=(()=>{
const n1=x=>Math.round(x*10)/10,cache={};
// 由中心線 [x,y,寬] 產生平滑漸尖的角或大顎；teeth: [位置, 側(1/-1), 長, 前傾]
function taper(p,teeth=[]){const L=[],R=[],at=t=>{const i=Math.min(p.length-2,Math.floor(t)),u=t-i,g=j=>p[Math.max(0,Math.min(p.length-1,j))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];
  const f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u),D=k=>.5*((c[k]-a[k])+2*(2*a[k]-5*b[k]+4*c[k]-d[k])*u+3*(3*b[k]-a[k]-3*c[k]+d[k])*u*u),l=Math.hypot(D(0),D(1))||1;
  return{x:f(0),y:f(1),w:Math.max(.6,f(2)),tx:D(0)/l,ty:D(1)/l}};
 for(let t=0;t<=p.length-1+1e-6;t+=.125){const q=at(t);L.push([q.x+q.ty*q.w/2,q.y-q.tx*q.w/2]);R.push([q.x-q.ty*q.w/2,q.y+q.tx*q.w/2])}
 let d='M'+L.concat(R.reverse()).map(q=>n1(q[0])+' '+n1(q[1])).join('L')+'Z';
 for(const[t,s,len,lean=0,b=4]of teeth){const q=at(t),nx=-s*q.ty,ny=s*q.tx,e=q.w/2-1.5;d+=`M${n1(q.x+nx*e-q.tx*b)} ${n1(q.y+ny*e-q.ty*b)}L${n1(q.x+nx*(e+len)+q.tx*lean)} ${n1(q.y+ny*(e+len)+q.ty*lean)}L${n1(q.x+nx*e+q.tx*b)} ${n1(q.y+ny*e+q.ty*b)}Z`}
 return d}
const mid=p=>'M'+p.map(q=>q[0]+' '+q[1]).join('L');
const two=s=>`<g>${s}</g><g transform="scale(-1 1)">${s}</g>`;
const horn=(p,t,c,hi=.35)=>`<path d="${taper(p,t)}" fill="${c}" stroke="#0006" stroke-width=".8" stroke-linejoin="round"/><path d="${taper(p.map(q=>[q[0],q[1],q[2]*.22]))}" fill="#fff" opacity="${hi*.7}"/>`;

/* 大顎：[中心線, 齒] */
const M={
lucanus:[[[14,3,13],[31,-8,10],[39,-28,9],[36,-48,8],[24,-63,4]],[[1.2,-1,9,2,5],[2.1,-1,5],[2.6,-1,5],[3.2,-1,6],[3.55,1,8,6]]],
cervus:[[[14,3,15],[35,-9,12],[44,-34,10],[39,-60,9],[27,-76,4]],[[2.05,-1,13,3,5],[2.7,-1,4],[3.1,-1,4],[3.55,1,9,8,5]]],
elaphus:[[[13,3,13],[32,-12,10],[42,-42,9],[34,-74,8],[14,-92,3]],[[1.9,-1,8,3],[2.9,-1,4],[3.2,-1,4],[3.5,-1,7,4]]],
bow:[[[14,3,12],[35,-10,10],[40,-34,9],[27,-56,8],[13,-66,3]],[[1.1,-1,6,3],[2,-1,8,2],[2.6,-1,4],[2.9,-1,4],[3.2,-1,4]]],
giraffa:[[[13,3,13],[25,-18,11],[24,-54,9],[28,-88,8],[13,-116,3]],[[.9,-1,8,3],[1.9,-1,6,3],[2.4,-1,4],[2.7,-1,4],[3.05,-1,7,2],[3.4,-1,4]]],
two:[[[13,3,11],[23,-16,9],[24,-44,8],[20,-66,7],[10,-80,3]],[[.8,-1,8,3],[2.7,-1,4],[3,-1,4],[3.3,-1,4]]],
titanus:[[[15,3,15],[25,-12,13],[25,-40,11],[22,-62,9],[11,-78,3]],[[.75,-1,10,2,6],[1.3,-1,3],[1.6,-1,3],[1.9,-1,3],[2.2,-1,3],[2.5,-1,3],[3.25,-1,6,3]]],
hopei:[[[15,3,16],[33,-8,14],[37,-30,12],[27,-50,9],[13,-58,3]],[[1.8,-1,15,13,6]]],
antaeus:[[[15,3,17],[34,-6,15],[37,-26,12],[27,-44,9],[13,-50,3]],[[1.15,-1,10,6,6]]],
rectus:[[[13,3,11],[25,-8,10],[28,-26,8],[21,-42,6],[11,-49,2]],[[1.9,-1,8,1,4]]],
cyclo:[[[12,3,11],[24,-16,9],[34,-50,8],[33,-90,7],[17,-124,3]],[[1.35,-1,9,2],[3.05,-1,7,2],[3.3,-1,4],[3.5,-1,4]]],
cyclo2:[[[12,3,10],[25,-12,8],[31,-36,7],[25,-60,6],[13,-74,2]],[[.9,-1,6],[1.8,-1,6,2],[2.8,-1,4],[3.1,-1,4]]],
rainbow:[[[10,3,11],[15,-14,9],[15,-38,8],[19,-58,7],[25,-72,3]],[[2.5,1,10,8],[3.2,-1,10,6],[1.6,-1,4]]],
lamprima:[[[9,3,9],[22,-14,8],[31,-34,7],[31,-54,6],[23,-68,2]],[[1,-1,4],[1.4,-1,4],[1.8,-1,4],[2.2,-1,4],[2.6,-1,4],[3,-1,4]]],
stub:[[[9,3,8],[17,-6,7],[18,-17,5],[12,-25,2]],[[1.4,-1,4]]],
gold:[[[14,3,14],[22,-14,12],[24,-34,11],[27,-52,8],[24,-64,3]],[[.8,-1,6],[2.55,-1,15,14,6],[2.9,1,5,4]]],
meso:[[[16,3,17],[31,-7,15],[34,-26,13],[26,-42,10],[14,-49,4]],[[1,-1,8,3,6],[2.2,-1,9,4,5],[2.8,-1,6,3]]],
odonto:[[[16,3,15],[25,-12,13],[27,-34,12],[26,-54,10],[14,-68,4]],[[.7,-1,8,2,5],[2.3,-1,7,3,5],[2.75,-1,6,3],[3.15,-1,6,3],[3.5,-1,4,2]]],
neo:[[[14,3,14],[25,-5,12],[26,-18,9],[16,-28,3]],[[1,-1,4],[1.5,-1,4],[2,-1,4]]],
hex:[[[14,3,13],[32,-10,11],[46,-32,10],[49,-58,8],[36,-80,3]],[[1.5,-1,10,2,5],[2.7,-1,5],[3.05,-1,5],[3.35,-1,4]]],
chiaso:[[[8,3,8],[18,-26,7],[26,-62,6],[24,-98,5],[8,-126,2]],[[.5,-1,4],[.9,-1,3],[1.3,-1,3],[1.7,-1,3],[2.1,-1,3],[2.5,-1,3],[2.9,-1,3]]],
deer:[[[13,3,12],[34,-8,10],[44,-30,9],[38,-54,8],[23,-66,3]],[[.9,-1,7,3],[1.5,-1,5],[2,-1,6],[2.5,-1,6],[2.9,-1,6],[3.3,-1,7,3],[3.4,1,6,4]]],
aegus:[[[14,3,11],[29,-6,9],[32,-24,8],[23,-40,6],[10,-47,2]],[[.8,-1,7,3],[2,-1,8,1,4]]],
nigid:[[[13,3,11],[22,-4,10],[24,-15,7],[16,-23,3]],[[.9,1,12,12,5],[1.6,-1,4]]],
prismo:[[[12,3,10],[25,-8,8],[30,-26,7],[25,-42,5],[15,-50,2]],[[1,-1,4],[1.5,-1,4],[2,-1,4],[2.5,-1,4],[3,1,5,4]]],
homo:[[[15,3,14],[36,-6,12],[43,-28,11],[34,-50,9],[14,-60,4]],[[1.1,-1,8,2,5],[1.9,-1,8,0,5],[2.6,-1,8,0,5],[3.2,-1,7,2]]],
rhaetus:[[[15,3,15],[42,-10,12],[58,-40,10],[50,-76,9],[24,-98,3]],[[1.1,-1,6],[2.75,-1,9,3,5],[3.15,-1,7,3],[3.4,-1,5]]],
coloph:[[[9,3,8],[17,-4,7],[18,-14,5],[11,-20,2]],[[1,1,3]]],
sphae:[[[11,3,13],[23,-10,11],[27,-28,8],[20,-46,6],[9,-56,2]],[[1,1,6,0,5],[1.4,-1,4],[1.8,-1,4],[2.2,-1,4],[2.6,-1,4]]]};

/* 體型 w翅寬 h翅長 pw胸寬 pf胸前寬 pl胸長 hw頭寬 hl頭長；色 e翅 p胸 h頭 m顎角 l足 */
const B={w:35,h:92,pw:36,pf:31,pl:31,hw:29,hl:25,e:'#211c1b',l:'#191515'};
const S=(m,o)=>{const r={v:'L',...B,m,...o};if(!r.short){r.w*=.92;r.h*=1.12}return r},D=o=>({v:'D',w:47,h:98,pw:43,pf:22,pl:44,hw:13,hl:15,e:'#2a1a16',l:'#1b1210',...o}),P=o=>({v:'P',...o});
const V=(k,o)=>({...G[k],...o});
const G={
Lucanus:S('lucanus',{ear:1,e:'#5a321d',p:'#38241a',hc:'#38241a',mc:'#4a2616',fuzz:'#b89a5a'}),
Prosopocoilus:S('bow',{e:'#5e2416',p:'#40190f',hc:'#40190f',mc:'#54200f'}),
Dorcus:S('rectus',{}),Serrognathus:S('titanus',{w:38,pw:40,pf:37,hw:35,hl:28,flat:1}),
Falcicornis:S('rectus',{w:30,pw:30,pf:27,hw:24,e:'#33201a'}),Velutinodorcus:S('rectus',{w:32,pw:32,hw:24,e:'#4a3526',matte:1,str:5}),
Neolucanus:S('neo',{w:42,h:90,pw:44,pf:30,pl:34,hw:26,hl:18,e:'#1d1615'}),
Aegus:S('aegus',{str:7,e:'#1f1c1c'}),Figulus:S('stub',{w:25,h:86,pw:26,pf:24,pl:34,hw:19,hl:15,str:7,e:'#181717',short:1}),
Nigidius:S('nigid',{w:27,h:84,pw:29,pf:27,pl:32,hw:24,hl:16,str:7,e:'#181616',short:1}),
Odontolabis:S('odonto',{w:41,h:94,pw:44,pf:35,pl:32,hw:35,hl:30,ear:1,p:'#17120f',hc:'#17120f',mc:'#17120f'}),
Cyclommatus:S('cyclo2',{w:29,pw:28,pf:27,pl:26,hw:30,hl:32,e:'#8a5a26',p:'#76491d',hc:'#80501f',mc:'#5b3413',met:'#ffe2a0',l:'#4a2c14'}),
Platycerus:S('stub',{w:29,h:80,pw:29,pf:22,pl:27,hw:18,hl:15,e:'#1d5777',p:'#1b4c6c',hc:'#173f5a',mc:'#15222b',met:'#9fe6ff',str:6,l:'#1a2730',short:1}),
Prismognathus:S('prismo',{w:31,pw:31,pf:27,hw:23,e:'#4b2a1b',p:'#3b2016',hc:'#3b2016'}),
Hexarthrius:S('hex',{w:36,h:98,e:'#c4671b',pat:'hex',p:'#17120f',hc:'#17120f',mc:'#17120f'}),
Rhaetulus:S('deer',{e:'#241815'}),Pseudorhaetus:S('deer',{e:'#121216',gloss:1}),Rhaetus:S('rhaetus',{w:41,h:100,pw:42,pf:38,hw:37,hl:32,e:'#121214',gloss:1}),
Lamprima:S('lamprima',{w:36,h:84,pw:36,pf:24,pl:36,hw:17,hl:15,e:'#3f8a26',p:'#5a9a24',hc:'#a05a22',mc:'#8a3f1c',met:'#fff08a',met2:'#e0642a',l:'#7a3a1c'}),
Phalacrognathus:S('rainbow',{w:42,h:92,pw:41,pf:25,pl:38,hw:20,hl:17,e:'#1f8a4a',p:'#5d7a34',hc:'#2d7a46',mc:'#15181a',met:'#d7ff8a',met2:'#c02f4c',l:'#1d3327'}),
Allotopus:S('gold',{w:42,h:92,pw:43,pf:36,pl:32,hw:33,hl:25,e:'#b88a34',p:'#a87b2c',hc:'#a87b2c',mc:'#6d4a1a',met:'#fff0b0',l:'#5a3f1c'}),
Mesotopus:S('meso',{w:44,h:94,pw:46,pf:40,pl:33,hw:38,hl:26,e:'#0e0e11',gloss:1}),
Chiasognathus:S('chiaso',{w:33,h:84,pw:35,pf:17,pl:30,hw:15,hl:16,e:'#7a4a22',p:'#4a7a2e',hc:'#5d7a2e',mc:'#6e3a1c',met:'#d8ff9a',l:'#4a3a1c',long:1}),
Sphaenognathus:S('sphae',{w:36,h:88,pw:37,pf:22,pl:32,hw:19,hl:16,e:'#5d6a24',p:'#3f7434',hc:'#3f7434',mc:'#2b2a18',met:'#e6ff9c',l:'#2d3318'}),
Homoderus:S('homo',{e:'#a9551f',p:'#b8622a',hc:'#b8622a',mc:'#1c120d',dots:1,sut:1,l:'#6b3317'}),
Colophon:S('coloph',{w:42,h:68,pw:44,pf:21,pl:42,hw:15,hl:13,e:'#17181a',short:1}),
Ceruchus:S('prismo',{w:28,pw:28,pf:25,hw:20,hl:16,str:6,e:'#1c1614',short:1}),
Aesalus:S('stub',{w:36,h:66,pw:34,pf:22,pl:28,hw:14,hl:9,e:'#4a3322',matte:1,fuzzdots:1,short:1}),
Sinodendron:S(null,{w:29,h:84,pw:29,pf:26,pl:34,hw:14,hl:9,e:'#1a1a1c',gran:1,nose:1,short:1}),
Geodorcus:S('rectus',{w:35,h:78,matte:1}),Lissotes:S('stub',{w:33,h:76,pw:34,hw:25,hl:18,matte:1,short:1}),
Aulacostethus:S('stub',{w:38,h:76,pw:38,pf:26,hw:20,hl:15,gloss:1,short:1}),
Dynastes:P({kind:'hercules',e:'#a69a3e',p:'#14110f',hc:'#14110f',spots:7}),
Golofa:P({kind:'golofa',e:'#c4722a',p:'#b45a20',hc:'#5a2414',l:'#7a3216'}),
Augosoma:P({kind:'augo',e:'#2a100e',p:'#120c0c',hc:'#120c0c',gloss:1}),Enema:P({kind:'enema',e:'#2a1512',p:'#1c1110',hc:'#1c1110',gloss:1}),
Trypoxylus:D({horn:'dicho',e:'#5a2013',p:'#33120c',hc:'#260f0b',l:'#2c110c'}),
Allomyrina:D({horn:'nub',e:'#6b4a2c',p:'#5a3b24',fuzz:'#c9a465',l:'#3b2517'}),
Xylotrupes:D({horn:'xylo',e:'#4a1b12',p:'#2a110d',hc:'#2a110d',gloss:1}),
Megasoma:D({horn:'elephas',w:57,h:104,pw:50,pf:25,pl:42,hw:15,e:'#8c6a34',p:'#6d512a',hc:'#2b2118',mc:'#1d1713',fuzz:'#d9b36a',l:'#211a15',big:1}),
Chalcosoma:D({horn:'atlas',w:49,h:94,e:'#3b3a22',p:'#15191a',hc:'#121415',mc:'#0f1213',met:'#a9b48a',l:'#141515',long:1}),
Eupatorus:D({horn:'five',w:48,h:96,e:'#c18a3a',p:'#120f0e',hc:'#120f0e',mc:'#120f0e',sut:1,rim:'#1d130c',gloss:1,l:'#17110f'}),
Oryctes:D({horn:'nose',e:'#33120e',p:'#260e0c',pit:1,gloss:1,l:'#2a0f0b',rust:1}),
Strategus:D({horn:'ox',e:'#24100d',p:'#1a0d0b',pit:1,gloss:1}),
Megaceras:D({horn:'mega',e:'#2a1511',p:'#1e100e',pit:1,gloss:1}),
Lycomedes:D({horn:'elephas',w:42,pw:36,e:'#8b7a5a',p:'#6e5f45',matte:1}),
Agaocephala:D({horn:'xylo',w:42,h:86,pw:36,pf:21,pl:36,e:'#3f6a3c',p:'#2c5a48',met:'#c9ff9a'}),
Eophileurus:D({w:33,h:86,pw:33,pf:19,pl:38,horn:'bump',str:7,groove:1,e:'#171516'}),
Phileurus:D({w:37,h:88,pw:38,pf:20,pl:40,horn:'bump2',str:8,groove:1,e:'#161415'}),
Cyclocephala:D({w:38,h:78,pw:33,pf:19,pl:29,hw:14,hl:14,e:'#c68a35',p:'#b26f28',hc:'#5a2c16',str:4,faint:1,l:'#8a4f22'}),
Pentodon:D({w:46,h:80,pw:44,pf:22,pl:38,e:'#1d1817',str:5,faint:1,short:1}),
Heteronychus:D({w:38,h:74,pw:36,pf:20,pl:33,e:'#1a1615',str:6,gloss:1,short:1}),
Peltonotus:D({w:38,h:74,pw:33,pf:18,pl:28,e:'#4a2c1a',p:'#1c1512'}),
Hexodon:D({w:50,h:70,pw:42,pf:22,pl:26,e:'#4a4136',matte:1,str:4,short:1}),
Papuana:D({horn:'nub',w:40,h:80,pw:38,pl:38,e:'#191414',pit:1,gloss:1,str:6}),
Scapanes:D({horn:'scap',e:'#1c1211',pit:1,gloss:1})};
Object.assign(G,{Epidorcus:V('Falcicornis'),Kirchnerius:V('Prosopocoilus',{m:'two'}),Cyclommatinus:V('Cyclommatus'),Eolucanus:V('Lucanus',{m:'rectus'}),Calcodes:V('Odontolabis'),Novonigidius:V('Nigidius'),Nigidionus:V('Nigidius'),Phyllognathus:V('Oryctes'),Dichodontus:V('Xylotrupes'),Trichogomphus:V('Oryctes',{horn:'mega'}),Haploscapanes:V('Scapanes')});
// 依族取用：沒有單獨設定的屬
const TR={Cyclocephalini:'Cyclocephala',Phileurini:'Phileurus',Pentodontini:'Heteronychus',Oryctini:'Oryctes',Agaocephalini:'Agaocephala',Hexodontini:'Hexodon',Oryctoderini:'Heteronychus',Dynastini:'Trypoxylus',Figulini:'Figulus',Nigidiini:'Nigidius',Aegini:'Aegus',Lissapterini:'Lissotes',Platycerini:'Platycerus',Platyceroidini:'Ceruchus',Ceruchini:'Ceruchus',Aesalini:'Aesalus',Nicagini:'Aesalus',Ceratognathini:'Ceruchus',Syndesini:'Sinodendron',Sinodendronini:'Sinodendron',Chiasognathini:'Sphaenognathus',Odontolabini:'Odontolabis',Colophonini:'Colophon',Leptinopterini:'Prosopocoilus',Sclerostomini:'Lissotes'};
/* 代表種 */
const K={
'Lucanus formosanus':V('Lucanus',{m:'elaphus',e:'#4a2a1a',p:'#241712',hc:'#241712',mc:'#2a1710',w:37}),
'Lucanus cervus':V('Lucanus',{m:'cervus',e:'#4a1f14',p:'#1b1413',hc:'#1b1413',mc:'#6a2414',fuzz:0,hw:33}),
'Lucanus elaphus':V('Lucanus',{m:'elaphus',e:'#6a2614',p:'#4a1c12',hc:'#4a1c12',mc:'#5e2010',fuzz:0}),
'Lucanus dybowski':V('Lucanus',{e:'#8a5a2a',p:'#54381f',hc:'#54381f'}),
'Lucanus maculifemoratus':V('Lucanus',{e:'#6b3a20'}),'Lucanus swinhoei':V('Lucanus',{m:'bow',e:'#6e3318'}),
'Prosopocoilus girafa':S('giraffa',{w:37,h:98,pw:37,pf:33,hw:33,hl:28,e:'#121113',gloss:1}),
'Prosopocoilus astacoides':S('two',{e:'#b0561c',p:'#a84f1a',hc:'#8a3f16',mc:'#6e2c10',dots:1,sut:1,l:'#7a3512'}),
'Prosopocoilus inclinatus':V('Prosopocoilus',{e:'#7a2a17',p:'#4a1a10'}),
'Dorcus hopei':S('hopei',{w:39,h:96,pw:41,pf:38,hw:36,hl:29,gloss:1}),'Dorcus grandis':S('hopei',{w:42,h:98,pw:44,pf:41,hw:39,hl:30}),
'Dorcus antaeus':S('antaeus',{w:42,h:94,pw:45,pf:39,hw:36,hl:27,gloss:1}),'Dorcus curvidens':S('hopei',{w:37,pw:39,pf:35,hw:33}),'Dorcus schenklingi':S('titanus',{w:37,pw:38,pf:35,hw:33}),
'Cyclommatus metallifer':V('Cyclommatus',{m:'cyclo',e:'#6b4424',p:'#5c3a1e',hc:'#67411f',hl:36}),
'Lamprima aurata':V('Lamprima',{m:'stub',mc:'#5a5a22',hc:'#3f7a26'}),
'Odontolabis femoralis':V('Odontolabis',{e:'#c9a878',pat:'wedge'}),'Odontolabis cuvera':V('Odontolabis',{rim:'#d0761f'}),'Odontolabis burmeisteri':V('Odontolabis',{e:'#c9781f',pat:'wedge'}),
'Neolucanus swinhoei':V('Neolucanus',{e:'#6a1f14',p:'#1d1413',hc:'#1d1413'}),'Neolucanus maximus':V('Neolucanus',{w:45,h:98,m:'odonto',hw:30,hl:22}),
'Dynastes neptunus':P({kind:'neptunus',e:'#17151a',p:'#121013',hc:'#121013',gloss:1}),'Dynastes satanas':P({kind:'satanas',e:'#1d1719',p:'#141112',hc:'#141112'}),
'Dynastes tityus':P({kind:'tityus',e:'#aeb06a',p:'#8f8a4c',hc:'#241d14',spots:15}),'Dynastes grantii':P({kind:'grantii',e:'#cfd0ba',p:'#b9b99c',hc:'#241d14',spots:15}),
'Dynastes hyllus':P({kind:'grantii',e:'#b3ad80',p:'#8f8658',hc:'#241d14',spots:11}),'Dynastes maya':P({kind:'grantii',e:'#a8a878',p:'#7d7848',hc:'#241d14',spots:12}),'Dynastes moroni':P({kind:'tityus',e:'#a7a270',p:'#7d7646',hc:'#241d14',spots:12}),
'Megasoma elephas':V('Megasoma',{}),'Megasoma occidentale':V('Megasoma',{e:'#a07c42'}),
'Megasoma actaeon':V('Megasoma',{horn:'actaeon',w:60,pw:55,e:'#1d1e20',p:'#17181a',hc:'#141517',matte:1,fuzz:0}),
'Megasoma mars':V('Megasoma',{horn:'mars',w:57,pw:52,e:'#0f0f12',p:'#0d0d10',hc:'#0d0d10',gloss:1,fuzz:0}),
'Megasoma janus':V('Megasoma',{horn:'mars',e:'#131316',p:'#101013',hc:'#101013',gloss:1,fuzz:0}),
'Megasoma gyas':V('Megasoma',{horn:'mars',e:'#b08a52',p:'#94713e'}),'Megasoma anubis':V('Megasoma',{horn:'mars',e:'#a38f68',p:'#86744f'}),
'Chalcosoma chiron':V('Chalcosoma',{horn:'chiron',w:52,h:100}),'Chalcosoma moellenkampi':V('Chalcosoma',{horn:'moel',w:44,h:98,e:'#2e2a20'}),
'Golofa porteri':P({kind:'golofa',e:'#d08430',p:'#bb5a20',hc:'#4a1d12',l:'#8a3a18'})};
for(const k of['pachecoi','punctulatum','thersites','vogti','sleeperi','lecontei','cedrosum','joergenseni'])K['Megasoma '+k]=V('Megasoma',{horn:'nub',w:46,h:84,pw:41,pl:36,e:'#5a4a38',p:'#463a2c',big:0});

/* 足：右側三隻 */
function legs(o){const w=o.w,c=o.l,z=o.short?.78:o.long?1.18:1,t=o.v==='D'?1.12:1,y=-o.pl*.45,a=o.pw*.7;
 const L=[[[a,y],[w+16*z,y-10*z],[w+30*z,y-40*z],[w+22*z,y-64*z]],[[w*.7,12],[w+24*z,16],[w+42*z,40*z+4],[w+52*z,68*z+4]],[[w*.6,34],[w+19*z,56],[w+33*z,88*z+8],[w+41*z,120*z+6]]];
 return two(L.map(([p,q,r,s],i)=>{const dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy),nx=-dy/l*(i?-1:1),ny=dx/l*(i?-1:1);
 const sp=(i?[.45,.98]:[.35,.62,.92]).map(u=>{const x=q[0]+dx*u,Y=q[1]+dy*u,s=i?5:7;return`M${n1(x-dx/l*3)} ${n1(Y-dy/l*3)}L${n1(x+nx*s+dx/l*4)} ${n1(Y+ny*s+dy/l*4)}L${n1(x+dx/l*3)} ${n1(Y+dy/l*3)}Z`}).join('');
 return`<path d="${taper([[...p,9*t],[(p[0]+q[0])/2,(p[1]+q[1])/2,10*t],[...q,6*t]])}${taper([[...q,5*t],[...r,7*t]])}${sp}"/><path d="M${r}Q${(r[0]+s[0])/2+(i?4:3)} ${(r[1]+s[1])/2} ${s}" fill="none" stroke="${c}" stroke-width="${3.4*t}" stroke-dasharray="6 1.6"/><path d="M${s}l${i?'5 5':'5 -6'}M${s}l${i?'-3 7':'-4 -6'}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`}).join('')).replace(/^/,`<g fill="${c}" stroke="#0004" stroke-width=".5">`)+'</g>'}
const ely=(w,h)=>`M0 1Q${w*.7} -2 ${w*.93} 8C${w*1.09} ${h*.3} ${w*1.06} ${h*.7} ${w*.66} ${h*.92}Q${w*.38} ${h} 0 ${h}Z`;
const half=(d,c,o,x='')=>`<path d="${d}" fill="${c}"/>${x}<path d="${d}" fill="url(#${o.gloss||o.met?'bg':'bm'})"/>`;
function wing(o){const{w,h}=o,d=ely(w,h);let x='';
 if(o.met2)x+=`<path d="${d}" fill="${o.met2}" opacity=".75" mask="url(#mk)"/>`;
 // 花紋：底色先鋪黑（或鑲邊色），再畫中間的色塊，才不會超出翅緣
 if(o.pat||o.rim)x+=`<path d="${d}" fill="${o.rim||'#17120f'}"/>`;
 if(o.pat==='hex')x+=`<path d="M${w*.98} 26Q${w*.5} 42 ${w*.16} ${h*.93}Q${w*.5} ${h*.95} ${w*.74} ${h*.8}Q${w*1.02} ${h*.55} ${w*.98} 26Z" fill="${o.e}"/>`;
 if(o.pat==='wedge')x+=`<path d="M${w*.88} 13Q${w*.34} 15 ${w*.15} 54L4 ${h*.93}Q${w*.4} ${h*.95} ${w*.64} ${h*.82}Q${w} ${h*.52} ${w*.88} 13Z" fill="${o.e}"/>`;
 if(o.rim)x+=`<path d="${ely(w*(o.sut?.92:.8),h*(o.sut?.96:.92))}" fill="${o.e}"/>`;
 if(o.str){const c=o.faint?'#0003':'#000a';for(let i=1;i<o.str;i++){const f=i/o.str;x+=`<path d="M${n1(w*f*.92)} 5Q${n1(w*f*1.12)} ${h*.5} ${n1(w*f*.66)} ${n1(h*(.98-f*.09))}" fill="none" stroke="${c}" stroke-width="1.3"/>${o.faint?'':`<path d="M${n1(w*f*.92+1.6)} 6Q${n1(w*f*1.12+1.6)} ${h*.5} ${n1(w*f*.66+1.2)} ${n1(h*(.97-f*.09))}" fill="none" stroke="#fff3" stroke-width=".8"/>`}`}}
 if(o.fuzz)x+=`<path d="${d}" fill="${o.fuzz}" opacity=".4" mask="url(#mk)"/>`+hair(w,h,o.fuzz);
 if(o.gran||o.fuzzdots||o.matte)x+=grain(w,h,o.fuzzdots?'#d8b77a':'#fff');
 return x=two(half(d,o.e,o,x))+(o.gloss||o.met?two(`<path d="M${w*.42} 12Q${w*.72} 10 ${w*.7} ${h*.42}Q${w*.6} ${h*.3} ${w*.4} ${h*.5}Q${w*.3} ${h*.2} ${w*.42} 12Z" fill="${o.met||'#fff'}" opacity="${o.met?.42:.2}"/>`):'')+`<path d="M0 6V${h}" stroke="${o.sut?'#130d0a':'#000b'}" stroke-width="${o.sut?4:1.4}"/><path d="M-7 0H7Q5 9 0 12Q-5 9 -7 0Z" fill="${o.p||o.e}" stroke="#0008" stroke-width=".8"/>`}
const rnd=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)};
function hair(w,h,c){let d='';for(let i=0;i<46;i++){const y=8+rnd(i)*h*.8,x=3+rnd(i+99)*w*.8*(1-Math.max(0,y/h-.6)*1.1);d+=`M${n1(x)} ${n1(y)}l${n1(rnd(i+7)*2-1)} 5`}return`<path d="${d}" stroke="${c}" stroke-width=".8" opacity=".75"/>`}
function grain(w,h,c){let d='';for(let i=0;i<60;i++){const y=6+rnd(i)*h*.82,x=2+rnd(i+55)*w*.85*(1-Math.max(0,y/h-.6)*1.1);d+=`M${n1(x)} ${n1(y)}h1.2`}return`<path d="${d}" stroke="${c}" stroke-width="1.3" opacity=".22"/>`}
function thorax(o){const{pw:b,pf:f,pl:l}=o,c=o.p||o.e,q=o.v==='L'&&!(b-f>9);
 const d=q?`M0 ${-l}Q${f*.6} ${-l+2} ${f} ${-l-1}Q${b+3} ${-l*.8} ${b} ${-l*.42}L${b*.96} ${-6}Q${b*.8} 0 0 0Z`:`M0 ${-l}Q${f*.6} ${-l+1} ${f} ${-l-1}C${b*.85} ${-l*.86} ${b*1.08} ${-l*.45} ${b*.98} ${-5}Q${b*.6} 1 0 1Z`;
 let x='';if(o.met2)x+=`<path d="${d}" fill="${o.met2}" opacity=".45" mask="url(#mk)"/>`;if(o.fuzz)x+=`<path d="${d}" fill="${o.fuzz}" opacity=".3" mask="url(#mk)"/>`;
 let s=two(half(d,c,o,x));if(o.gloss||o.met)s+=two(`<ellipse cx="${b*.42}" cy="${-l*.58}" rx="${b*.2}" ry="${l*.2}" fill="${o.met||'#fff'}" opacity="${o.met?.45:.2}"/>`);
 if(o.dots)s+=two(`<circle cx="${b*.68}" cy="${-l*.45}" r="4.2" fill="#140c08"/>`);
 if(o.pit)s+=`<ellipse cx="0" cy="${-l*.7}" rx="${f*.72}" ry="${l*.27}" fill="#0007"/><path d="M${-f*.72} ${-l*.62}Q0 ${-l*.25} ${f*.72} ${-l*.62}" fill="none" stroke="#fff3" stroke-width="2"/>`;
 if(o.groove)s+=`<path d="M0 ${-l*.86}V-6" stroke="#000a" stroke-width="3"/><path d="M2 ${-l*.86}V-6" stroke="#fff2"/>`;return s}
function ant(o,y){const x=o.hw*.85,L=o.v==='L';return two(`<path d="${L?`M${x} ${y-4}l15 -9l9 7`:`M${x} ${y-3}l9 -6`}" fill="none" stroke="${o.l}" stroke-width="2.2" stroke-linejoin="round"/><path d="${L?`M${x+23} ${y-7}l5 1M${x+24} ${y-4}l5 3M${x+22} ${y-2}l3 5`:`M${x+8} ${y-9}l5 -4M${x+9} ${y-8}l6 -1`}" stroke="${o.l}" stroke-width="3" stroke-linecap="round"/>`)}
function stag(o){const c=o.hc||o.p||o.e,mc=o.mc||c,y=-o.pl-1,w=o.hw,l=o.hl,t=y-l;
 const d=o.ear?`M0 ${y+3}H${w*.82}Q${w*.8} ${y-l*.3} ${w*1.12} ${y-l*.42}Q${w*1.16} ${y-l*.72} ${w*.86} ${y-l*.86}Q${w*.7} ${t} 0 ${t+2}Z`:`M0 ${y+3}H${w*.86}Q${w*1.06} ${y-l*.4} ${w*.96} ${y-l*.75}Q${w*.86} ${t-1} ${w*.55} ${t}L0 ${t+3}Z`;
 let s=ant(o,t+l*.35);
 if(o.m){const[p,te]=M[o.m],k=w/29,q=p.map(a=>[a[0]*Math.min(1.12,Math.max(.8,k)),a[1],a[2]]);s+=`<g transform="translate(0 ${t+4})">${two(horn(q,te,mc,o.gloss||o.met?.5:.3))}</g>`}
 s+=two(half(d,c,o)+`<ellipse cx="${w*.93}" cy="${y-l*(o.ear?.82:.6)}" rx="3.6" ry="3.2" fill="#0a0806"/><circle cx="${w*.95}" cy="${y-l*(o.ear?.86:.64)}" r="1" fill="#fff9"/>`);
 s+=`<path d="M-7 ${t+3}L0 ${t-4}L7 ${t+3}Z" fill="${c}"/><path d="M${-w*.5} ${t+l*.4}Q0 ${t+l*.75} ${w*.5} ${t+l*.4}" fill="none" stroke="#fff2" stroke-width="2"/>`;
 if(o.nose)s+=horn([[0,t+6,9],[0,t-6,7],[0,t-15,3]],[],c);
 return{s,top:t-(o.m?-Math.min(...M[o.m][0].map(a=>a[1])):14)-8}}
/* 兜蟲背面：頭角與胸角；y=0 為胸前緣 */
function rhino(o){const c=o.hc||o.p||o.e,mc=o.mc||c,y=-o.pl,w=o.hw,l=o.hl,t=y-l,h=(p,te)=>horn(p,te,mc,.45),pc=o.mc||o.p||o.e,hp=(p,te)=>horn(p,te,pc,.45);
 let s=ant(o,t+l*.5)+two(half(`M0 ${y+3}H${w}Q${w*1.2} ${y-l*.4} ${w*.8} ${y-l*.7}L${w*.5} ${t}H0Z`,c,o)+`<circle cx="${w}" cy="${y-l*.35}" r="3.4" fill="#0a0806"/>`),u='',top=t-10;
 const at=(yy,x)=>`<g transform="translate(0 ${yy})">${x}</g>`;
 const stem=(len,b,e)=>h([[0,6,b],[0,-len*.5,(b+e)/2],[0,-len,e]]);
 const fork=(yy,a,b,ww,te)=>two(h([[0,yy+3,ww],[a*.45,yy-b*.35,ww*.85],[a,yy-b,2.5]],te));
 const side=(p,te)=>two(hp(p,te));
 switch(o.horn){
 case'dicho':s+=at(t+6,stem(52,15,9)+two(h([[0,-50,9],[13,-60,8],[24,-66,6],[35,-64,2]],[[1.7,-1,14,9,4]])));u=at(y+8,hp([[0,10,12],[0,-8,8],[0,-18,7]])+two(hp([[0,-16,6],[6,-23,5],[12,-26,2]])));top=t-84;break;
 case'xylo':s+=at(t+6,stem(60,14,8)+fork(-58,14,24,8));u=at(y+6,hp([[0,14,18],[0,-14,12],[0,-34,9]])+two(hp([[0,-32,8],[6,-42,6],[11,-52,2]])));top=t-82;break;
 case'elephas':s+=at(t+6,h([[0,6,20],[0,-26,14],[0,-52,12]],[[.55,1,3,4]])+fork(-50,22,28,11));u=at(y,side([[19,10,17],[30,-4,11],[39,-19,3]]));top=t-78;break;
 case'actaeon':s+=at(t+6,h([[0,6,22],[0,-20,16],[0,-40,13]])+fork(-38,17,22,11));u=at(y,side([[24,12,21],[37,-6,14],[46,-28,3]]));top=t-62;break;
 case'mars':s+=at(t+6,h([[0,6,20],[0,-34,14],[0,-66,11]],[[.5,1,4,6],[.5,-1,4,6]])+fork(-64,20,27,10));u=at(y,side([[22,12,19],[36,-10,13],[50,-36,3]])+hp([[0,8,13],[0,-7,3]]));top=t-92;break;
 case'atlas':s+=at(t+6,h([[0,6,14],[0,-34,9],[0,-78,3]]));u=at(y,side([[16,12,19],[35,-4,13],[41,-30,10],[33,-56,7],[20,-72,2]])+hp([[0,10,11],[0,-8,3]]));top=t-76;break;
 case'chiron':s+=at(t+6,h([[0,6,15],[0,-40,10],[0,-92,3]],[[.95,1,8,4,5]]));u=at(y,side([[17,12,21],[39,-6,14],[47,-38,11],[38,-70,8],[19,-90,2]])+hp([[0,10,12],[0,-12,3]]));top=t-92;break;
 case'moel':s+=at(t+6,h([[0,6,12],[0,-44,8],[0,-100,2.5]]));u=at(y,side([[14,12,17],[25,-10,10],[27,-44,8],[23,-74,6],[15,-94,2]]));top=t-100;break;
 case'five':s+=at(t+6,h([[0,6,12],[0,-36,8],[0,-82,2.5]]));u=at(y,side([[25,12,13],[33,-6,9],[34,-28,7],[27,-50,2]])+side([[11,20,12],[17,-2,8],[19,-24,6],[14,-42,2]]));top=t-80;break;
 case'nose':s+=at(t+6,h([[0,6,13],[0,-12,9],[0,-30,3]]));u=at(y+22,two(hp([[4,6,8],[4,-3,3]])));top=t-28;break;
 case'ox':u=at(y+4,side([[23,14,15],[28,0,11],[23,-18,3]])+hp([[0,12,16],[0,-10,11],[0,-26,5]]));top=t-20;break;
 case'mega':s+=at(t+6,h([[0,6,14],[0,-24,10],[0,-52,3]]));u=at(y+8,hp([[0,12,26],[0,-6,18],[0,-16,15]])+two(hp([[3,-12,9],[10,-24,3]])));top=t-52;break;
 case'scap':s+=at(t+6,h([[0,6,13],[0,-20,9],[0,-42,3]]));u=at(y,side([[24,14,16],[36,-4,12],[38,-28,8],[31,-46,2]]));top=t-46;break;
 case'nub':s+=at(t+6,h([[0,6,12],[0,-6,9],[0,-16,4]])+fork(-10,6,11,5));top=t-22;break;
 case'bump':s+=at(t+7,h([[0,4,8],[0,-10,2.5]]));top=t-12;break;
 case'bump2':s+=at(t+9,two(h([[6,4,8],[8,-10,2.5]])));top=t-12;break;
 }
 return{s,u,top}}
/* 側面：頭朝右畫，再轉成往上爬的姿勢 */
function side(o){const e=o.e,p=o.p,c=o.hc,l=o.l||'#15100f',hh=(a,t)=>horn(a,t,c,.5),hp=(a,t)=>horn(a,t,o.kind==='golofa'||/tityus|grantii/.test(o.kind)?p:c,.5),W='M2 -30C-20 -50 -72 -52 -96 -26Q-110 -6 -95 8Q-40 25 4 14Z',T='M0 -31Q18 -46 38 -30Q50 -18 48 2Q46 14 34 17Q14 20 2 14Q-6 -8 0 -31Z';
 const spots=o.spots?[[-20,-26,3],[-44,-20,3.4],[-66,-24,2.8],[-80,-10,3],[-30,-6,2.6],[-56,-4,3.2],[-14,-10,2.2],[-88,2,2],[-70,4,2.4],[-40,8,2.2],[-26,-38,2.2],[-54,-36,2.6],[-74,-32,2],[-18,6,2.4],[-62,-14,2]].slice(0,o.spots).map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]*1.25}" ry="${q[2]}" fill="#1a1510"/>`).join(''):'';
 const g=o.kind==='golofa',k=g?1.35:1;
 const leg=(q,far)=>`<g fill="${far?'#0f0b0a':l}" ${far?'opacity=".75"':''} stroke="#0004" stroke-width=".5"><path d="${taper([[...q[0],11],[...q[1],7]])}${taper([[...q[1],6],[...q[2],7]],[[.45,1,5,3],[.9,1,6,3]])}"/><path d="M${q[2]}L${q[3]}" stroke="${far?'#0f0b0a':l}" stroke-width="3.6" stroke-dasharray="6 1.6"/><path d="M${q[3]}l6 3M${q[3]}l2 7" stroke="${l}" stroke-width="1.7" fill="none"/></g>`;
 const Lg=[[[28,12],[44,28],[62*k,50*k],[84*k,58*k]],[[-8,14],[8,36],[2,62],[14,84]],[[-34,16],[-38,40],[-62,60],[-78,80]]],far=Lg.map(q=>q.map((a,i)=>i?[a[0]+13,a[1]-4]:a));
 const H={
 hercules:[hp([[14,-24,30],[52,-54,22],[106,-56,16],[154,-34,11],[178,-10,3]],[[1.9,1,11,5,6]]),hh([[46,2,19],[82,11,14],[118,4,11],[142,-22,3]],[[1.15,-1,9,2,6],[1.95,-1,9,2,5]]),184],
 neptunus:[hp([[14,-24,24],[54,-64,14],[114,-72,10],[166,-54,7],[194,-28,2]],[[1.15,1,8,4]])+hp([[18,-24,15],[46,-50,9],[74,-54,2]])+hp([[26,-10,17],[58,-30,11],[84,-32,2]]),hh([[46,2,16],[86,10,11],[126,-2,8],[150,-32,2]],[[1,-1,8,2],[1.6,-1,8,2],[2.1,-1,7,2]]),198],
 satanas:[hp([[14,-24,24],[46,-48,17],[86,-50,13],[116,-36,4]],[]),hh([[46,2,17],[78,8,12],[102,-6,9],[112,-30,3]],[[1.3,-1,6,2]]),128],
 tityus:[hp([[14,-24,22],[42,-44,14],[72,-46,10],[96,-34,3]])+hp([[26,-14,9],[44,-24,3]]),hh([[46,2,14],[70,8,10],[90,-2,7],[98,-22,2]]),108],
 grantii:[hp([[14,-24,22],[48,-48,14],[90,-50,10],[126,-34,3]])+hp([[26,-14,9],[46,-26,3]]),hh([[46,2,14],[78,9,10],[108,-2,7],[120,-24,2]],[[1.6,-1,5,2]]),134],
 golofa:[hp([[22,-26,13],[30,-58,6],[34,-92,5],[40,-116,8],[42,-124,5]]),hh([[48,-2,11],[70,-24,6],[76,-60,5],[66,-100,2]],[[.9,-1,4],[1.2,-1,4],[1.5,-1,4],[1.8,-1,4],[2.1,-1,4]]),100],
 augo:[hp([[14,-22,28],[46,-42,20],[80,-46,12],[104,-40,3]],[[1.5,1,9,6,5]]),hh([[46,2,17],[76,4,13],[96,-14,9],[100,-38,3]],[[1.5,-1,8,2]]),116],
  dicho:[hp([[24,-22,17],[42,-44,11],[54,-56,8]])+hp([[52,-53,8],[66,-56,6],[78,-50,2]])+hp([[52,-53,8],[56,-66,6],[62,-76,2]]),hh([[42,4,18],[72,4,14],[102,-16,12],[118,-44,11]])+hh([[116,-38,11],[134,-50,9],[156,-54,3]],[[.9,-1,11,7,6]])+hh([[116,-38,11],[112,-64,9],[100,-84,3]],[[.9,1,11,7,6]]),154],
 elephas:[hp([[28,-8,24],[52,-22,15],[70,-38,3]]),hh([[42,4,24],[78,6,18],[110,-10,16],[130,-34,14]],[[1,-1,6,4]])+hh([[128,-28,14],[148,-46,11],[168,-54,3]])+hh([[128,-28,14],[126,-54,11],[114,-76,3]]),164],
 actaeon:[hp([[26,-10,32],[60,-30,21],[92,-52,4]])+hp([[14,-26,22],[34,-46,13],[50,-62,3]]),hh([[42,4,24],[74,8,19],[100,-2,16],[114,-20,13]])+hh([[112,-16,13],[130,-30,10],[146,-36,3]])+hh([[112,-16,13],[112,-38,10],[102,-54,3]]),146],
 chiron:[`<g opacity=".72">${hp([[14,-26,20],[42,-70,13],[88,-86,10],[128,-74,7],[148,-54,2]])}</g>`+hp([[24,-26,16],[48,-42,9],[68,-46,2]])+hp([[14,-14,26],[46,-44,17],[92,-52,12],[132,-34,8],[150,-10,2]]),hh([[42,4,19],[78,8,14],[114,-6,11],[138,-38,2]],[[1.5,-1,10,3,6]]),156],
 five:[hp([[6,-24,15],[14,-58,10],[34,-88,7],[56,-100,2]])+hp([[14,-24,15],[34,-62,10],[62,-82,7],[84,-86,2]])+hp([[26,-14,17],[54,-42,11],[84,-54,7],[104,-52,2]]),hh([[42,4,15],[76,-2,11],[104,-30,8],[114,-74,2]]),116],
 xylo:[hp([[14,-22,22],[46,-42,14],[78,-46,9]]),hh([[42,4,15],[74,2,11],[100,-14,9]]),122],
 enema:[hp([[14,-22,28],[42,-40,19],[70,-46,13],[86,-44,7]],[[2.7,1,7,6],[2.7,-1,7,6]]),hh([[46,2,16],[72,-4,12],[86,-30,8],[78,-62,2]]),104]}[o.kind];
 const s=(o.bare?'':far.map(q=>leg(q,1)).join(''))+`<path d="M-88 8Q-40 34 40 14L30 4H-80Z" fill="${l}"/><g class="hd">`+H[1]+`<path d="M36 -12Q56 -12 62 2Q60 14 42 14Z" fill="${c}"/><circle cx="54" cy="4" r="3.6" fill="#0a0806"/><circle cx="55" cy="3" r="1" fill="#fff9"/><path d="M58 9l12 6l6 -2M70 15l5 4" stroke="${l}" stroke-width="2.4" fill="none"/></g>`
 +`<g transform="translate(0 14) scale(1 ${o.fat||1}) translate(0 -14)"><path d="${W}" fill="${e}"/>${skin(o,W)}${spots}<path d="${W}" fill="url(#bv)"/><path d="M-90 -8Q-50 -38 -8 -32" fill="none" stroke="#fff" stroke-width="${o.gloss?6:4}" opacity="${o.gloss?.28:.2}" stroke-linecap="round"/><path d="M-94 8Q-40 18 2 9" fill="none" stroke="#0007" stroke-width="2"/>`
 +'</g>'+H[0]+`<path d="${T}" fill="${p}"/>${o.tex?skin({...o,met2:0},T,1):''}<path d="${T}" fill="url(#bv)"/><path d="M10 -31Q24 -36 36 -22" fill="none" stroke="#fff" stroke-width="4" opacity=".28" stroke-linecap="round"/>`+(o.bare?'':Lg.map(q=>leg(q)).join(''));
 return[s,H[2]]}
/* 鍬形蟲側面：身體扁、頭大，大顎往前伸；遠側那支畫在後面稍高的位置 */
// 斜上方的視角：把俯視的大顎轉成朝前，近側在下、遠側在上
const jaw=(m,side,z)=>{const[q,t]=M[m];return[q.map(a=>[n1(58-a[1]*z),n1(-5+side*a[0]*.72),n1(a[2]*1.05)]),t.map(a=>[a[0],a[1]*side,a[2]*1.05,a[3]||0,a[4]||4])]};
// 翅鞘質感：金毛、皺紋、金屬色帶
function skin(o,W,th){let x='';if(o.met2)x+=`<path d="${W}" fill="${o.met2}" opacity=".8" mask="url(#mk)"/>`;
 if(o.met)x+=`<path d="${th?'M10 -19Q21 -25 32 -18':'M-82 -15Q-48 -31 -14 -21'}" fill="none" stroke="${o.met}" stroke-width="9" stroke-linecap="round" opacity=".3"/><path d="${th?'M13 -20Q21 -24 29 -19':'M-74 -18Q-48 -30 -20 -23'}" fill="none" stroke="${o.met}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
 if(o.tex){let d='';for(let i=0;i<(o.tex==='grain'?2.2:1)*(th?16:44);i++){const px=th?4+rnd(i)*38:-92+rnd(i)*88,py=(th?-26:-30)+rnd(i+31)*34+(th?0:Math.abs(px+46)*.16);d+=o.tex==='hair'?`M${n1(px)} ${n1(py)}l-6 2.4`:`M${n1(px)} ${n1(py)}h.6`}x+=`<path d="${d}" fill="none" stroke="${o.texc||'#fff'}" stroke-width="${o.tex==='hair'?1.5:2.4}" opacity="${o.tex==='hair'?.75:.2}" stroke-linecap="round"/>`}return x}
function stagSide(o,j){const e=o.e,p=o.p||e,c=o.hc||p,mc=o.mc||c,l=o.l||'#15100f',z=o.jz||1,near=jaw(j,1,z),far=jaw(j,-1,z),hi=o.gloss||o.met?.55:.35,sh=o.met||'#fff',
 W='M2 -21C-20 -35 -76 -35 -100 -13Q-110 1 -96 10Q-40 23 4 13Z',T='M-2 -22Q18 -29 37 -22Q43 -5 37 13Q16 19 0 13Q-5 -4 -2 -22Z',Hd='M33 -20Q52 -25 66 -15Q73 -4 67 9Q51 16 34 12Z',
 sheen=(d,m)=>o.met2?`<path d="${d}" fill="${o.met2}" opacity="${m}" mask="url(#mk)"/>`:'';
 return[`<path d="M-90 8Q-40 30 40 12L30 4H-80Z" fill="${l}"/><g class="hd"><g>${horn(...far,mc,.2)}</g>${horn(...near,mc,hi)}${o.ear?`<path d="M34 -16Q38 -31 52 -29Q62 -27 62 -14Z" fill="${c}" stroke="#0006" stroke-width=".8"/>`:""}<path d="${Hd}" fill="${c}"/><path d="${Hd}" fill="url(#bv)"/><path d="M38 -17Q52 -21 62 -13" fill="none" stroke="${sh}" stroke-width="3" opacity=".3" stroke-linecap="round"/><circle cx="59" cy="-5" r="3.6" fill="#0a0806"/><circle cx="60" cy="-6" r="1" fill="#fff9"/><path d="M64 8l9 4l5 -2" stroke="${l}" stroke-width="2.2" fill="none"/></g><path d="${W}" fill="${e}"/>${skin(o,W)}<path d="M-103 -8Q-52 -17 -2 -13" fill="none" stroke="#0009" stroke-width="1.6"/><path d="${W}" fill="url(#bv)"/><path d="M-92 -7Q-50 -28 -8 -23" fill="none" stroke="${sh}" stroke-width="${o.gloss||o.met?6:4}" opacity="${o.gloss||o.met?.34:.2}" stroke-linecap="round"/><path d="M-96 8Q-40 17 2 8" fill="none" stroke="#0007" stroke-width="2"/><path d="${T}" fill="${p}"/>${sheen(T,.4)}${skin({...o,met2:0},T,1)}<path d="${T}" fill="url(#bv)"/><path d="M4 -20Q18 -24 32 -19" fill="none" stroke="${sh}" stroke-width="4" opacity=".3" stroke-linecap="round"/>`,Math.max(...near[0].map(a=>a[0]))+4]}
const DEF='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="bg"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient><linearGradient id="bm"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset=".4" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient><linearGradient id="bv" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient><linearGradient id="mg"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mk" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#mg)"/></mask></defs></svg>';
document.body.insertAdjacentHTML('beforeend',DEF);
const api=(k,f,t)=>{const g=k.split(' ')[0],s2=k.split(' ').slice(0,2).join(' '),id=K[s2]?s2:G[g]?g:TR[t]&&G[TR[t]].v!=='P'?TR[t]:f==='L'?'Dorcus':'Heteronychus';if(cache[id])return cache[id];
 const o={...(K[id]||G[id])};o.l=o.l||'#191312';let box,s;
 if(o.v==='P'){const[a,x]=side(o),go=o.kind==='golofa';s=`<g transform="rotate(${go?-28:-58})">${a}</g>`;box=go?[-122,-150,262,260]:x>150?[-88,-178,226,284]:[-86,-146,206,250]}
 else{const r=o.v==='L'?stag(o):rhino(o);s=legs(o)+r.s+wing(o)+thorax(o)+(r.u||'');const z=o.short?.78:o.long?1.18:1,b=Math.max(o.h+8,120*z+18),W=2*(o.w+54*z+6),H=b-r.top;box=[-W/2,r.top,W,H]}
 return cache[id]=`<svg viewBox="${box.map(n1).join(' ')}" aria-hidden="true">${s}</svg>`};
// 側面的身體（沒有腳）和角的長度，給生態箱用
// [角或大顎, 體型大小, 外觀]
const LIVE={
'Dynastes hercules':['hercules',1.06,{e:'#b8a63a',spots:9}],
'Dynastes neptunus':['neptunus',1.04,{e:'#14161f',p:'#10121a',hc:'#0d0e14',met:'#7f95c9'}],
'Dynastes grantii':['grantii',.92,{e:'#dfe0cc',p:'#c9c9ae',spots:15}],
'Trypoxylus dichotomus':['dicho',.92,{e:'#7a2a18',p:'#4f1a10',hc:'#35110b',l:'#35110b',gloss:1}],
'Megasoma elephas':['elephas',1.08,{e:'#b0813a',p:'#94692e',hc:'#2b2018',tex:'hair',texc:'#f0cf86',fat:1.16}],
'Megasoma actaeon':['actaeon',1.14,{e:'#34373b',p:'#2a2c30',hc:'#1b1c1f',tex:'grain',texc:'#fff',fat:1.24}],
'Chalcosoma chiron':['chiron',1.02,{e:'#55603a',p:'#14201f',hc:'#0e1615',met:'#c5d79a',fat:1.06}],
'Eupatorus gracilicornis':['five',.96,{e:'#d99a3e',p:'#120f0e',hc:'#120f0e'}],
'Golofa porteri':['golofa',.86,{e:'#de8a2c',p:'#c9601f'}],
'Serrognathus titanus':['titanus',1.14,{e:'#25211f',jz:.98}],
'Dorcus hopei':['hopei',1.12,{e:'#17161a',met:'#aeb6c8',jz:1.05}],
'Lucanus formosanus':['elaphus',1.12,{e:'#7a4a28',p:'#4a2d1b',hc:'#3f2618',mc:'#3a1d12',tex:'hair',texc:'#e2bd6c',ear:1,l:'#4a2a18'}],
'Prosopocoilus girafa':['giraffa',1.12,{e:'#17151a',jz:1.08}],
'Cyclommatus metallifer':['cyclo',1.04,{e:'#a4672c',p:'#8a5423',hc:'#965c27',mc:'#7a451a',met:'#ffe0a0',l:'#5a3214',jz:1.02}],
'Phalacrognathus muelleri':['rainbow',1.1,{e:'#17a04e',p:'#8a8a2c',hc:'#1f8a46',met:'#e9ff8c',met2:'#d9234f',l:'#173a28',jz:1.05}],
'Allotopus rosenbergi':['gold',1.1,{e:'#d9a52f',p:'#c58f22',hc:'#c08a22',mc:'#8a5c16',met:'#fff6c4',l:'#6b4716',jz:1.08}]};
api.live=k=>{const o=K[k]||G[k.split(' ')[0]],[m,z,x]=LIVE[k],b={...o,p:o.p||o.e,...x};return[...(o.v==='L'?stagSide(b,m):side({...b,hc:x.hc||o.mc||o.hc||b.p,kind:m,bare:1})),z,b.l]};
return api})();
