"""產生 species.json 與 genera.json。用法：python3 build_data.py taxa.csv.gz
骨幹：sources/col.json（Catalogue of Life）；補充：iNaturalist taxa.csv.gz；中文名：下方手填表，其次 sources/gbif_zh.json。"""
import gzip,csv,sys,json,collections,os,re
from opencc import OpenCC
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import zh_names as zn
here=os.path.dirname(os.path.abspath(__file__));cc=OpenCC('s2t')
GEN=dict(l.split() for l in '''Lucanus 深山鍬形蟲屬
Prosopocoilus 鋸鍬形蟲屬
Dorcus 大鍬形蟲屬
Serrognathus 扁鍬形蟲屬
Neolucanus 圓翅鍬形蟲屬
Aegus 肥角鍬形蟲屬
Odontolabis 艷鍬形蟲屬
Figulus 豆鍬形蟲屬
Cyclommatus 細身赤鍬形蟲屬
Cyclommatinus 細身赤鍬形蟲屬
Platycerus 琉璃鍬形蟲屬
Nigidius 角葫蘆鍬形蟲屬
Prismognathus 鬼鍬形蟲屬
Hexarthrius 叉角鍬形蟲屬
Rhaetulus 鹿角鍬形蟲屬
Pseudorhaetus 漆黑鹿角鍬形蟲屬
Lamprima 金鍬形蟲屬
Phalacrognathus 彩虹鍬形蟲屬
Allotopus 黃金鬼鍬形蟲屬
Mesotopus 黑艷甲鍬形蟲屬
Dynastes 長戟大兜蟲屬
Megasoma 象兜蟲屬
Chalcosoma 南洋大兜蟲屬
Trypoxylus 獨角仙屬
Xylotrupes 姬兜蟲屬
Eupatorus 五角大兜蟲屬
Golofa 豎角兜蟲屬
Oryctes 犀角金龜屬
Eophileurus 微獨角仙屬
Colophon 尖顎鍬形蟲屬
Aesalus 斑紋鍬形蟲屬'''.splitlines())
ZH=dict(l.split('|') for l in '''Lucanus formosanus|台灣深山鍬形蟲
Lucanus maculifemoratus|深山鍬形蟲
Lucanus dybowski|深山鍬形蟲（大陸系）
Lucanus dybowski taiwanus|高砂深山鍬形蟲
Lucanus swinhoei|栗色深山鍬形蟲
Lucanus datunensis|大屯姬深山鍬形蟲
Lucanus kurosawai|黑澤深山鍬形蟲
Lucanus cervus|歐洲深山鍬形蟲
Lucanus elaphus|美洲深山鍬形蟲
Dorcus titanus|扁鍬形蟲
Dorcus titanus sika|台灣扁鍬形蟲
Dorcus titanus palawanicus|巴拉望巨扁鍬形蟲
Dorcus hopei|中國大鍬形蟲
Dorcus hopei binodulosus|日本大鍬形蟲
Dorcus grandis|寮國大鍬形蟲
Dorcus grandis formosanus|台灣大鍬形蟲
Dorcus curvidens|印度大鍬形蟲
Dorcus antaeus|安達佑實大鍬形蟲
Dorcus schenklingi|長角大鍬形蟲
Prosopocoilus astacoides|兩點鋸鍬形蟲
Prosopocoilus astacoides blanchardi|兩點赤鍬形蟲
Prosopocoilus inclinatus|日本鋸鍬形蟲
Prosopocoilus giraffa|長頸鹿鋸鍬形蟲
Prosopocoilus motschulskii|高砂鋸鍬形蟲
Prosopocoilus formosanus|台灣鋸鍬形蟲
Cyclommatus metallifer|美他利佛細身赤鍬形蟲
Cyclommatinus scutellaris|細身赤鍬形蟲
Cyclommatinus asahinai|豔細身赤鍬形蟲
Neolucanus maximus|大圓翅鍬形蟲
Neolucanus swinhoei|紅圓翅鍬形蟲
Neolucanus doro|泥圓翅鍬形蟲
Odontolabis siva|鬼艷鍬形蟲
Aegus laevicollis formosae|台灣肥角鍬形蟲
Rhaetulus crenatus|鹿角鍬形蟲
Pseudorhaetus sinicus|漆黑鹿角鍬形蟲
Prismognathus davidis|金鬼鍬形蟲
Prismognathus piluensis|碧綠鬼鍬形蟲
Prismognathus formosanus|台灣鬼鍬形蟲
Figulus binodulus|豆鍬形蟲
Nigidius formosanus|台灣角葫蘆鍬形蟲
Phalacrognathus muelleri|彩虹鍬形蟲
Lamprima adolphinae|印尼金鍬形蟲
Lamprima aurata|澳洲金鍬形蟲
Chiasognathus grantii|智利長牙鍬形蟲
Allotopus rosenbergii|羅森伯基黃金鬼鍬形蟲
Allotopus moellenkampi|默倫坎皮黃金鬼鍬形蟲
Mesotopus tarandus|塔蘭杜斯黑艷甲鍬形蟲
Dynastes hercules|長戟大兜蟲
Dynastes neptunus|海神大兜蟲
Dynastes satanas|撒旦大兜蟲
Dynastes grantii|美西白兜蟲
Dynastes tityus|美東白兜蟲
Dynastes hyllus|墨西哥白兜蟲
Dynastes maya|馬雅白兜蟲
Megasoma elephas|毛象大兜蟲
Megasoma actaeon|亞克提恩象兜蟲
Megasoma mars|戰神象兜蟲
Megasoma gyas|基亞斯象兜蟲
Megasoma anubis|阿努比斯象兜蟲
Chalcosoma chiron|高卡薩斯南洋大兜蟲
Chalcosoma atlas|亞特拉斯南洋大兜蟲
Chalcosoma moellenkampi|婆羅洲南洋大兜蟲
Trypoxylus dichotomus|獨角仙
Trypoxylus dichotomus tsunobosonis|台灣獨角仙
Xylotrupes gideon|姬兜蟲
Eupatorus gracilicornis|五角大兜蟲
Golofa porteri|波特豎角兜蟲
Oryctes rhinoceros|椰子犀角金龜
Eophileurus chinensis|微獨角仙'''.splitlines())
TOP=['Dynastes hercules','Trypoxylus dichotomus','Serrognathus titanus','Lucanus formosanus','Dorcus hopei','Dorcus grandis','Megasoma elephas','Chalcosoma chiron','Phalacrognathus muelleri','Megasoma actaeon','Dynastes neptunus','Prosopocoilus giraffa','Cyclommatus metallifer','Allotopus rosenbergii','Mesotopus tarandus','Lucanus dybowski','Odontolabis siva','Eupatorus gracilicornis']

cl=lambda n:re.sub(r'\s*\([^)]*\)','',n or '').strip()
stem=lambda n:re.sub(r'(ii|ei|i|us|um|a|is|e|er)$','',n)
col=json.load(open(here+'/sources/col.json'))
sp={};syn={}
def get(f,k): return sp.setdefault(k,dict(k=k,f=f,t='',z='',i=0,a='',al=[],s={}))
for f,n,a,st,rk,acc in col:
    if st not in('accepted','provisionally accepted'):continue
    w=cl(n).split()
    if len(w)==2: get(f,' '.join(w))['a']=a
    elif len(w)==3: get(f,' '.join(w[:2]))['s'][w[2]]=[0,'','',a]
has=lambda n:(lambda w:' '.join(w[:2]) in sp and(len(w)<3 or w[2] in sp[' '.join(w[:2])]['s']))(n.split())
for f,n,a,st,rk,acc in col:
    n,acc=cl(n),cl(acc)
    if acc and not has(n) and has(acc) and n not in syn: syn[n]=acc
stems={}
for k,x in sp.items():
    g,e=k.split();stems.setdefault((g,stem(e)),k)
def canon(n):
    if has(n):return n
    if n in syn:return syn[n]
    w=n.split();b=' '.join(w[:2]);b2=b if b in sp else syn.get(b) or stems.get((w[0],stem(w[1])))
    if not b2:return None
    if len(w)==2:return b2
    b2=' '.join(b2.split()[:2])
    for e in sp[b2]['s']:
        if stem(e)==stem(w[2]):return b2+' '+e
    return None
# 飼養圈仍會區分、學界已併入的亞種
HOB=['Dynastes hercules '+x for x in('baudrii','morishimai','takakuwai','tuxtlaensis')]+['Megasoma elephas iijimai']
for n in HOB:
    acc=syn.pop(n,'');w=n.split();sp[' '.join(w[:2])]['s'][w[2]]=[0,'',f'飼養圈仍常區分；學界多視為 {acc} 的同物異名',next((c[2] for c in col if cl(c[1])==n),'')]
for x in 'borobudur daisukei keisukei makitai nishiyamai timorensis'.split(): # 長頸鹿鋸鍬各島亞種
    n='Prosopocoilus giraffa '+x;syn[n]='Prosopocoilus girafa '+x
    sp['Prosopocoilus girafa']['s'][x]=[0,'','飼養圈仍常區分；學界多視為 Prosopocoilus girafa girafa 的同物異名','Mizunuma & Nagai, 1991']
# 拼法不同或換過屬、但 Catalogue of Life 沒有直接列出的對應
MAP='''Prosopocoilus giraffa>Prosopocoilus girafa|Dorcus titanus>Serrognathus titanus|Allomyrina dichotoma>Trypoxylus dichotomus|Agaocephala corniger>Agaocephala cornigera|Aulacostethus ruditenporalis>Aulacostethus ruditemporalis|Chiasognathus jousellinii>Chiasognathus jousselinii|Neolucanus oberthuri>Neolucanus oberthueri|Papuana huebneri>Papuana hubneri|Prosopocoilus maclellandi>Prosopocoilus macclellandi|Tomarus adocetus>Tomarus adoceteus|Xylotrupes taprobanes>Xylotrupes taprobanus|Calcodes carinatus>Odontolabis carinatus|Calcodes nakagomei>Odontolabis nakagomei|Cyclommatus multidentatus>Cyclommatinus multidentatus|Cyclommatus strigiceps>Cyclommatinus strigiceps|Dorcus bisignatus>Falcicornis bisignatus|Dorcus ursulae>Falcicornis ursulae|Epidorcus feai>Kirchnerius feai|Falcicornis kesiniae>Dorcus kesiniae|Gnaphaloryx multicavus>Velutinodorcus multicavus|Harposcelis paradoxus>Harposceles paradoxus|Ligyrus fossor>Tomarus fossor|Prosopocoilus cilipes>Kirchnerius cilipes|Prosopocoilus forceps>Kirchnerius forceps|Prosopocoilus passaloides>Kirchnerius passaloides|Prosopocoilus tigrinus>Kirchnerius tigrinus|Prosopocoilus taronii>Odontolabis taronii|Velutinodorcus tricuspis>Gnaphaloryx tricuspis|Sclerostomus tuberculatus>Sclerostomulus tuberculatus'''
for p in MAP.split('|'):
    n,t=p.split('>')
    if has(t) and not has(n):syn[n]=t
    else:print('略過對應',p)
for e in sp['Serrognathus titanus']['s']:syn['Dorcus titanus '+e]='Serrognathus titanus '+e
for e in sp['Dynastes hercules']['s']:
    if not has('Dynastes '+e) and e!='hercules':syn['Dynastes '+e]='Dynastes hercules '+e
rows=list(csv.reader(gzip.open(sys.argv[1],'rt'),delimiter='\t'))[1:]
ids={r[0]:r for r in rows if '49083' in r[1].split('/') or '136361' in r[1].split('/')}
add=0;tr=collections.defaultdict(collections.Counter)
for r in sorted(ids.values(),key=lambda r:(r[3],r[4])):
    if r[5]!='true' or r[3] not in('species','subspecies') or 'x' in r[4].split() or '×' in r[4]:continue
    f='L' if '49083' in r[1].split('/') else 'D';w=r[4].split();n=' '.join(w)
    if n=='Cyclommatus elaphus kirchner':continue
    c=canon(n)
    if not c:
        b=canon(' '.join(w[:2])) or ' '.join(w[:2]);b=' '.join(b.split()[:2]);add+=1
        if len(w)==2:get(f,b);c=b
        else:get(f,b)['s'][w[2]]=[0,'','iNaturalist 收錄','' ];c=b+' '+w[2]
    v=c.split();x=sp[' '.join(v[:2])]
    if len(v)==2:x['i']=x['i'] or int(r[0])
    elif v[2] in x['s']:x['s'][v[2]][0]=x['s'][v[2]][0] or int(r[0])
    if n!=c and n not in syn and not has(n):syn[n]=c
    t=next((ids[y][4] for y in r[1].split('/') if y in ids and ids[y][3]=='tribe'),'')
    if t:tr[v[0]][t]+=1
# 有亞種就一定有指名亞種；來源漏列的補上，拼法不同的（mouhotii）改回種名的拼法
for x in sp.values():
    e=x['k'].split()[1]
    if not x['s'] or e in x['s']:continue
    v=next((y for y in x['s'] if y.rstrip('i')==e.rstrip('i')),None);old=x['s'].pop(v) if v else [0,'','','']
    x['s'][e]=[old[0],'指名亞種','',x['a']]
    if v:
        for n,c in list(syn.items()):
            if c==x['k']+' '+v:syn[n]=x['k']+' '+e
        syn[x['k']+' '+v]=x['k']+' '+e
for x in sp.values():
    g=x['k'].split()[0]
    if tr[g]:x['t']=tr[g].most_common(1)[0][0]
def setz(n,z,force):
    c=canon(n)
    if not c:return False
    v=c.split();x=sp[' '.join(v[:2])]
    if len(v)==2:
        if len(n.split())==3:return False
        if force or not x['z']:x['z']=z
    else:
        y=x['s'][v[2]]
        if force or not y[1]:y[1]=z
    return True
print('對不到的中文名：',[n for n,z in ZH.items() if not setz(n,z,True)])
def pick(vs):
    c=[(v!=cc.convert(v) or '犀金龜' in v, -('兜' in v or '鍬' in v), i, cc.convert(v).replace('臺','台').replace('裏','里').replace('鍬甲','鍬形蟲')) for i,v in enumerate(vs) if not v.endswith(('亚种','亞種','亞種)','亚种)'))]
    return min(c)[3] if c else ''
def tidy(v):
    v=cc.convert(v)
    for a,c in(('臺','台'),('裏','里'),('鍬甲','鍬形蟲'),('⾖','豆'),('鍬形蟲屬','鍬形蟲')):v=v.replace(a,c)
    return v.strip()
cand=collections.defaultdict(list)
for x in json.load(open(here+'/sources/gbif_zh.json')):cand[cl(x[1])]+=x[6]
for n,vs in json.load(open(here+'/sources/vernacular_zh.json')).items():
    cand[cl(n)]+=[v for v in vs if v not in cand[cl(n)]]
CN=collections.defaultdict(list)
for n in sorted(cand,key=lambda n:(not has(n),n)): # 現行學名優先
    if len(n.split())<2 or not(has(n) or n in syn):continue
    c=canon(n);vs=[p.strip() for v in cand[n] for p in re.split('[/／、]',v) if p.strip()]
    vs=[v for v in vs if len(v)>1 and v not in('怪背角亚种','黑色亚种') and not v.endswith('属')]
    if len(n.split())==3 and len(c.split())==2:continue
    z=pick(vs)
    if z:setz(c,tidy(z),False)
    for v in vs:
        v=tidy(v)
        if v not in CN[c]:CN[c].append(v)
HZ={'hercules':'指名亞種（DHH）','lichyi':'利奇亞種（DHL）','reidi':'里德亞種（DHR）','occidentalis':'西方亞種（DHO）','ecuatorianus':'厄瓜多亞種（DHE）','septentrionalis':'北方亞種（DHS）','paschoali':'帕斯科阿亞種（DHP）','trinidadensis':'千里達亞種'}
SHORT={}
for g,z in GEN.items():SHORT[g]=z[:-1]
for g in {k.split()[0] for k in sp}:SHORT.setdefault(g,zn.genus(g,next(x['f'] for x in sp.values() if x['k'].split()[0]==g)))
seen={x['z'] for x in sp.values()}
for k in sorted(sp):
    x=sp[k];g,e=k.split();x['p']=0;x['cn']=[v for v in CN[k] if v!=x['z']]
    if not x['z']:
        n=SHORT[g];n=n if n.endswith('蟲') or n.endswith('仙') or n.endswith('龜') else n+'形蟲' if n.endswith('鍬') else n
        z=zn.meaning(e)+n
        if z in seen:z=zn.sound(re.sub('(us|um|a|is|i|ii)$','',e))+n
        x['z']=z;x['p']=1
    seen.add(x['z'])
    for m,y in x['s'].items():
        real=y[1] and y[1]!=x['z']
        own=[v for v in CN[k+' '+m] if v!=y[1] and v!=x['z']]
        if not real:y[1]=HZ[m] if g+e=='Dynasteshercules' and m in HZ else '指名亞種' if m==e else zn.meaning(m)+'亞種'
        y+=[0 if real else 1,own]
for n,c in syn.items():
    w=c.split();x=sp.get(' '.join(w[:2]))
    if x:x['al'].append(n+('>'+w[2] if len(w)>2 else ''))
T={canon(n):i for i,n in enumerate(TOP)}
out=sorted(sp.values(),key=lambda x:(x['f']=='L',T.get(x['k'],99),x['p'],x['k'])) # 兜蟲在前
for x in out:x['s']=[[k]+v for k,v in sorted(x['s'].items())];x['al'].sort()
open(here+'/species.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in out)+'\n]\n')
KG=set(GEN)|zn.KNOWN
json.dump({g:z+('' if z.endswith('形蟲') or not z.endswith('鍬') else '形蟲')+('屬' if g in KG else '屬*') for g,z in sorted(SHORT.items())},open(here+'/genera.json','w'),ensure_ascii=False,indent=0)
print('種',collections.Counter(x['f'] for x in out),'亞種',sum(len(x['s']) for x in out),'正式中文名',sum(not x['p'] for x in out),sum(not y[5] for x in out for y in x['s']),'空白',sum(not x['z'] for x in out)+sum(not y[2] for x in out for y in x['s']),'重名',len(out)-len({x['z'] for x in out}),os.path.getsize(here+'/species.json'))
