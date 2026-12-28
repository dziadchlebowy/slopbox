#!/usr/bin/env python3
"""Buduje program „Szopka Noworoczna 2026” ze scenariuszy NN *.txt (uruchom z katalogu głównego repo).
Piosenka sceny NN = plik music/NN*.mp3; po dorzuceniu plików uruchom ponownie. UWAGA: nadpisuje ręczne poprawki programu."""
import glob,json,re,os,subprocess
from urllib.parse import quote
ID='Szopka_Noworoczna_2026'
def rd(p):return json.load(open(p,encoding='utf-8'))
def wr(p,o):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    with open(p,'w',encoding='utf-8') as f:json.dump(o,f,ensure_ascii=False,indent=1)
# nazwa: (wysokość głosu, tempo, skóra włosy, koszula, spodnie, dodatki)
S='#efc4a0'
def c(p,r,hair,shirt,pants='#1d2233',**x):return(p,r,dict(skin=S,hair=hair,shirt=shirt,pants=pants,**x))
CAST={'Konferansjer':c(1.05,1.05,'#222','#111111',hat='top',tie='#f5f5f5'),'Tusk':c(.95,1,'#a98d6b','#1f2f55',tie='#c0182b'),
'Nawrocki':c(.6,.95,'#3a2a1c','#20242e',tie='#c0182b'),'Kaczyński':c(.85,.85,'#e8e8e8','#2a2a30',tie='#111',gl=1),
'Morawiecki':c(1.05,1.08,'#4a3626','#2c4a7a',tie='#1b7a5a',gl=1),'Kacprzyk':c(1.2,1.1,'#5a3a20','#f4f7fa','#e8eef4'),
'Trzaskowski':c(1.1,1.05,'#6b5a48','#31506e',tie='#2a7bd0'),'Terlecki':c(.7,.82,'#d8d8d8','#4a4438',gl=1,beard=1),
'Święczkowski':c(.65,.95,'#777777','#171717',tie='#7a1020'),'Korwin-Piotrowska':c(1.4,1.05,'#8a5a2a','#7a2448',lh=1,gl=1),
'Kierwiński':c(.9,1.1,'#3b2b20','#263b33',tie='#ddd'),'Rachoń':c(1.15,1.18,'#2b1d12','#3b1f5e',tie='#c0182b'),
'Woch':c(.8,1,'#55402c','#5b4a2a'),'Sakiewicz':c(.75,.92,'#666','#40202a',gl=1),'Przydacz':c(1.1,1.12,'#4a3222','#233a5e',tie='#c0182b'),
'Pacjent':c(1,1,'#553','#6aa35a'),'Kontroler':c(.8,1,'#333','#6b6f78',gl=1),'Księgowa':c(1.45,1.12,'#a0522d','#3d8a8a',lh=1,gl=1),
'Prokurator':c(.55,.9,'#222','#4a0f14'),'Rzecznik':c(1.25,1.18,'#b5833a','#555f73'),'Dziennikarz':c(1.15,1.1,'#2a2a2a','#a0622a'),
'Funkcjonariusz':c(.7,1,'#222','#1c2b4a',hat='cop')}
OFF={'Głos z offu':(.45,.9),'Głos z głośnika':(1.3,1),'Wszyscy':(1,1),'Chór':(1.2,1)}
NAMES={n.upper():n for n in [*CAST,*OFF]}
def who(label):
    u=label.upper()
    if re.search(r'WSZYSCY',u):return 'Wszyscy'
    if 'CHÓR' in u and not any(k in u.split('CHÓR')[0] for k in NAMES):return 'Chór'
    found=[(u.find(k),v) for k,v in NAMES.items() if k in u]
    return min(found)[1] if found else None
HEAD=re.compile(r'^\[?((?:INTRO|ZWROTKA|REFREN|MOSTEK|CODA|FINAŁ|FINAŁOWY|ZAKOŃCZENIE|CHÓR|CHWILA|DIDASKALIA)\b.*?)\]?$')
SPK=re.compile(r'^\[?([A-ZĄĆĘŁŃÓŚŹŻ][A-ZĄĆĘŁŃÓŚŹŻ -]+?)(?:\s*\([^)]*\))?(?:\]|:\s*(.*))$')
def parse(text):
    """-> [(część, kto, tekst)], część: 0 przed piosenką, 1 piosenka, 2 po niej"""
    out=[];part=0;cur=None;open_=False
    for line in text.replace('\r','').split('\n'):
        l=line.strip()
        if '=====' in l:part=2 if 'KONIEC' in l else 1;cur=None;continue
        if not l:
            if part!=1 and not open_:cur=None
            continue
        h=HEAD.match(l)
        if h:cur=who(h[1]);open_=False;continue
        m=SPK.match(l)
        if m and who(m[1]):
            cur=who(m[1]);open_=not m[2]
            if m[2]:out.append((part,cur,m[2]))
            continue
        if l.startswith('['):cur=None;continue
        if cur:
            out.append((part,cur,l));open_=False
            if part==0 and l.startswith('Orkiestra'):out.pop()
    return out
def lines(items):
    """scala wersy piosenki po dwa"""
    res=[]
    for part,w,t in items:
        if part==1 and res and res[-1][0]==1 and res[-1][1]==w and res[-1][3]<2:res[-1][2]+=' '+t;res[-1][3]+=1
        else:res.append([part,w,t,1])
    return res
def chunks(ls):
    res=[]
    for l in ls:
        if res and res[-1][0][0]==l[0] and len(res[-1])<(3 if l[0]==1 else 4):res[-1].append(l)
        else:res.append([l])
    return res
def say(ch):
    t=1;out=[]
    for part,w,text,_ in ch:
        p,r=(CAST.get(w) or OFF[w])[:2]
        out.append(dict(t=text,who=w,at=round(t,2),p=p,r=r));t+=len(text)*.085/r+.35+.55
    return out,round(t+.8,2)
def audio(n):
    f=[x for x in sorted(glob.glob(f'music/{n:02d}*.mp3')) if os.path.getsize(x)>1000]  # puste pliki pomijamy
    if not f:return None
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f[0]]))
    return quote(f[0]),d
segs=[];music=[];total=0;songs=[]
for path in sorted(glob.glob('scenarios/szopka2026/[0-9][0-9]*.txt')):
    n=int(os.path.basename(path)[:2]);text=open(path,encoding='utf-8-sig').read()
    title=re.sub(r'^\w+ \d+\.\s*','',text.split('\n')[0].strip()).strip('„”')
    if n==6:title='Telezakupy patriotyczne'
    ls=lines(parse(text));cast=list(dict.fromkeys(w for _,w,_,_ in ls if w in CAST))
    # dwa rzędy: pierwsze cztery postacie z przodu
    pos={}
    for i,w in enumerate(cast):
        row=i//4;m=len(cast[row*4:row*4+4]);x=(i%4-(m-1)/2)*(1.9 if not row else 2.1)
        pos[w]=dict(x=round(x,2),z=round(.6-row*2,2),yaw=round(-x*.13,2))
    cs=chunks(ls);song=audio(n);parts=[say(c_) for c_ in cs]
    if song:  # piosenka jest śpiewana w nagraniu: bez lektora
        for c_,(s,_) in zip(cs,parts):
            if c_[0][0]==1:
                for x in s:x['mute']=1
    if song:  # sceny piosenki rozciągamy/ściskamy do długości nagrania
        idx=[i for i,c_ in enumerate(cs) if c_[0][0]==1];have=sum(parts[i][1] for i in idx)
        for i in idx:
            k=song[1]/have;s,d=parts[i];parts[i]=([dict(x,at=round(x['at']*k,2)) for x in s],round(d*k,2))
    for k,(c_,(s,d)) in enumerate(zip(cs,parts)):
        sing=c_[0][0]==1;spk=list(dict.fromkeys(w for _,w,_,_ in c_))
        if len(spk)==1 and spk[0] in pos and k%2:
            p=pos[spk[0]];cam=dict(c=[p['x'],1.6,p['z']],d=[6.2,5.4],yaw=[p['yaw']-.2,p['yaw']+.15],pitch=.1)
        else:cam=dict(c=[0,1.5,-.6],d=[10.5,9.2] if k%3 else [12,10],yaw=[-.22,.2] if k%2 else [.2,-.18],pitch=.17)
        a=dict(style='3d',location=f'szopka{n}',chars=[dict(ref=w,**pos[w]) for w in cast],cam=cam)
        if sing:a['dance']=1
        if k==0:a.update(title=f'{n}. {title}',sub='Szopka Noworoczna 2026')
        if sing and song and not (k and cs[k-1][0][0]==1):
            music+=[dict(u='off',s=round(total,1) or .1),dict(u=song[0],s=round(song[1],1)),('after',total+song[1])]
        segs.append(dict(v='sky',dur=d,say=s,anim=a));total+=d
# lista muzyki: cisza między piosenkami
m=[];t=0
for x in music:
    if isinstance(x,tuple):t=x[1];continue
    if x['u']=='off':x=dict(u='off',s=round(max(.1,x['s']-t),1))
    m.append(x)
if m:m.append(dict(u='off'))
slug=lambda s:''.join(ch for ch in s.translate(str.maketrans('ąćęłńóśźżĄĆĘŁŃÓŚŹŻ','acelnoszzACELNOSZZ')).title().replace('-','_') if ch.isalnum() or ch=='_')
for g in segs:
    for ch in g['anim']['chars']:ch['ref']=slug(ch['ref'])
    wr(f"data/3d/locations/{g['anim']['location']}.json",{'bg':g['anim']['location']})
for w,(p,r,look) in CAST.items():wr(f'data/3d/characters/{slug(w)}.json',dict(id=w,k='block',look=look))
wr(f'data/programs/{ID}.json',dict(k='show',title='Szopka Noworoczna 2026',desc='Animowana 3D parodia polskiej polityki roku 2026: kukiełki, skecze i piosenki.',dur=round(total,2),age=12,film=1,music=m or 'off',segs=segs))
tv=rd('data/tv.json')
if ID not in tv['programs']:tv['programs'].append(ID)
for w,v in {**{k:v[:2] for k,v in CAST.items()},**OFF}.items():tv['voices'][w]=list(v)
wr('data/tv.json',tv)
ch=rd('data/TV_Jeden.json')
if ID not in ch['items']:ch['items'].insert(0,ID);wr('data/TV_Jeden.json',ch)
print(len(segs),'klipów,',round(total/60,1),'min; piosenki:',sum(1 for x in m if x['u']!='off'))
