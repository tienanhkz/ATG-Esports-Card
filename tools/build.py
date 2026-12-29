# Dựng site/data.js + ảnh từ kho ATG-Repository (chỉ đọc). Chạy: python tools/build.py
import json, os, sys, colorsys, unicodedata
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0,'E:/Claude/Extension/python-libs')
from PIL import Image
R='E:/Gemini/ATG-Repository/'; S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
d=json.load(open(R+'data/esports.json',encoding='utf8')); H={h['slug']:h for h in json.load(open(R+'data/heroes.json',encoding='utf8'))}
# Repo ATG đổi mã BOOM thành BME; game giữ BOOM vì mã nằm trong id thẻ của save cũ
for t in d['teams']: t['code']={'BME':'BOOM'}.get(t['code'],t['code'])
LANES=['DSL','JGL','MID','ADL','SUP']
# Đội hình đá chính: vsgg.com/news/19930; RRQ và Flash theo chuyển nhượng 09/2026 (Maris, Gray về RRQ, Bridget về Flash)
ROSTER={'SGP':'Nolan Yuu Fish Shin Khoa','FPL':'VIT ThanhDuy Sleepy Sindhu TheKhang','BOOM':'Emper Anne Failure DucTiep Tama',
'BOX':'TriNguyen 08QT Peak Ciara Mapu','FPT':'HuyHoang Julius Bridget BeTroc Yutan','GAM':'Kuga Yiuling Aliyah TienPhat PhuHoang',
'TS':'Acacia Kaisa Boka TNhan Tlinhhh','1S':'Libr4 Stark Zet Sea Spiris','RRQ':'TKien Gray Maris Triet Karl'}
teams={t['code']:t for t in d['teams']}; tid={t['id']:t['code'] for t in d['teams']}
ms=[m for m in d['matches'] if m['tid']==1]; mid={m['id']:m for m in ms}
games={m:[] for m in mid}; picks={}; wr={}
for g in d['games']:
    if g['mid'] not in mid: continue
    games[g['mid']].append(g)
    for t,p in ((g['bt'],g['bp']),(g['rt'],g['rp'])):
        c=tid[t]; w=wr.setdefault(c,[0,0]); w[1]+=1; w[0]+=g['wt']==t
        for i,h in enumerate(p): picks.setdefault((c,i),[]).append(h)
# Bộ chỉ số gốc theo vị trí: DMG TNK FRM CTR SHT HPL, trung bình 50
BASE=[[50,62,50,48,43,47],[54,44,56,56,48,42],[54,38,50,56,52,50],[66,36,62,44,42,50],[34,60,36,58,64,48]]
def stats(c,i,picks,wr,ROSTER): # so với các đội cùng mùa
    P=picks[(c,i)]; n=len(P); role=lambda r: sum(r in H.get(h,{}).get('roleIds',[]) for h in P)/n
    b=list(map(float,BASE[i]))
    def dev(v,f): # lệch so với các đội khác cùng vị trí
        return v-sum(f(x) for x in ROSTER)/len(ROSTER)
    rs=lambda x,names: sum(any(r in H.get(h,{}).get('roleIds',[]) for r in names) for h in picks[(x,i)])/len(picks[(x,i)])
    tk=lambda x: rs(x,('tank','support','warrior')); dm=lambda x: rs(x,('assassin','mage','marksman'))
    w=lambda x: wr[x][0]/wr[x][1]; hp=lambda x: len(set(picks[(x,i)]))
    b[0]+=max(-7,min(7,20*dev(dm(c),dm))); b[1]+=max(-7,min(7,20*dev(tk(c),tk)))
    b[3]+=22*dev(w(c),w); b[4]+=16*dev(w(c),w); b[5]+=max(-9,min(9,1.6*dev(hp(c),hp)))
    k=sum(b)/6-50; b=[x-k for x in b]; r=[int(x) for x in b]
    for j in sorted(range(6),key=lambda j:r[j]-b[j])[:300-sum(r)]: r[j]+=1
    assert sum(r)==300,(c,i,r); return r
COL={'RRQ':['#e2a02b','#17120a']}
def color(path):
    im=Image.open(path).convert('RGBA').resize((64,64)); q={}
    for r,g,b,a in im.get_flattened_data():
        if a<128: continue
        h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
        if s>.35 and v>.25: k=int(h*18); e=q.setdefault(k,[0,0,0,0]); e[0]+=1; e[1]+=r; e[2]+=g; e[3]+=b
    if not q: return '#8a94a6'
    e=max(q.values()); return '#%02x%02x%02x'%tuple(x//e[0] for x in e[1:])
# Thẻ VIP: đội hình vô địch AIC 2026 (Liquipedia). Chỉ số lấy từ số trong trận AIC của Abao, so với người cùng vị trí
VIP={'TEN':{'names':'SRY PogPog Fakeplayz Erez Difoxn','fmvp':'SRY','title':'AIC 2026'}}
aic=json.load(open(R+'data/players.json',encoding='utf8')); F={k:i for i,k in enumerate(aic['fields'])}; per={}
for g in aic['games']:
    for side,rows in enumerate(g['rows']):
        for x in rows:
            m=g['dur']/60; e=per.setdefault((x[F['lane']],x[F['name']]),{'n':0,'v':[0]*5,'h':set()}); e['n']+=1; e['h'].add(x[F['hero']])
            for j,v in enumerate((x[F['dmg']]/m,x[F['tkn']]/m,x[F['gold']]/m,x[F['cc']]/m,x[F['a']]+3*(g['win']==side))): e['v'][j]+=v
def vstats(i,n):
    peers={k[1]:[v/e['n'] for v in e['v']]+[len(e['h'])/e['n']**.5] for k,e in per.items() if k[0]==i and e['n']>=5}; b=list(map(float,BASE[i]))
    for j in range(6):
        c=[p[j] for p in peers.values()]; mu=sum(c)/len(c); sd=(sum((v-mu)**2 for v in c)/len(c))**.5 or 1
        b[j]+=max(-8,min(8,5*(peers[n][j]-mu)/sd))
    k=sum(b)/6-50; b=[x-k for x in b]; r=[int(x) for x in b]
    for j in sorted(range(6),key=lambda j:r[j]-b[j])[:300-sum(r)]: r[j]+=1
    return r
clubs={}
for c in [*ROSTER,*VIP]:
    t=teams[c]; l=t.get('logo'); o={'name':t['name'],'region':t['region']} | ({'vip':1} if c in VIP else {'wr':round(100*wr[c][0]/wr[c][1])})
    if l:
        im=Image.open(R+l).convert('RGBA'); im.thumbnail((160,160)); im.save(f'{S}/img/teams/{c.lower()}.png'); o['logo']=f'img/teams/{c.lower()}.png'; o['color']=color(R+l)
    else: o['color']=COL[c][0]
    clubs[c]=o
players=[{'id':f'{c}-{LANES[i]}','name':n,'club':c,'lane':LANES[i],'s':stats(c,i,picks,wr,ROSTER)} for c in ROSTER for i,n in enumerate(ROSTER[c].split())]
# Thẻ Coach (Thẻ 2 tài liệu). Tên HLV mùa AOG Winter 2026 theo Liquipedia
COACH={'BOOM':'Davi','FPT':'Tony','SGP':'FirstOne','1S':'NoFear','BOX':'Oppa','FPL':'Han','GAM':'PS Man','TS':'Elly','RRQ':'JINWOO'}
players+=[{'id':f'{c}-COA','name':COACH.get(c,f'HLV {c}'),'club':c,'lane':'COA'} | ({} if c in COACH else {'tbd':1}) for c in ROSTER]
vips=[{'id':f'{c}-{LANES[i]}-V','name':n,'club':c,'lane':LANES[i],'s':vstats(i,n),'vip':v['title']} | ({'fmvp':1} if n==v['fmvp'] else {}) for c,v in VIP.items() for i,n in enumerate(v['names'].split())]
# Thẻ theo mùa cũ: tools/seasons.json (dựng bằng tools/seasons.py). Mã thẻ thêm đuôi mùa: SGP-DSL-S25
SEA=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/seasons.json',encoding='utf8')); LEN=['Slayer Lane','Jungle','Mid Lane','Dragon Lane','Support']
OLDC={'SPN':'#1f5fd0','TDT':'#c4122f','BSS':'#4d6b1f','TTG':'#1f9cc4','VGM':'#d8322a'}
plain=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D')) if not unicodedata.combining(c)).lower().replace(' ','')
for c,n in {**SEA['old'],'VGM':'V Gaming'}.items(): clubs[c]={'name':n,'region':'VN','old':1,'color':OLDC[c]} | ({'logo':f'img/teams/{c.lower()}.png'} if os.path.exists(f'{S}/img/teams/{c.lower()}.png') else {})
past=[]
for ss,x in SEA['seasons'].items():
    pk={(c,i):v for c,l in x['picks'].items() for i,v in enumerate(l)}
    for c,r in x['roster'].items():
        five,co=r.split('|')
        for i,n in enumerate(five.split()):
            aw=[t for t,k in (('MVP Chung kết','MVP of the Grand Final'),('Đội hình tiêu biểu','Best '+LEN[i])) if plain(x['aw'].get(k,'')).replace('bangg','bang')==plain(n)]
            if c==x['champ']: aw.insert(0,'Vô địch')
            past.append({'id':f'{c}-{LANES[i]}-{ss}','name':n,'club':c,'lane':LANES[i],'s':stats(c,i,pk,x['wr'],x['roster']),'ss':ss} | ({'aw':aw} if aw else {}))
        past.append({'id':f'{c}-COA-{ss}','name':co.replace('_',' '),'club':c,'lane':'COA','ss':ss} | ({'aw':['Vô địch']} if c==x['champ'] else {}))
# Thẻ Legends: tuyển thủ Việt Nam Liquipedia ghi đã giải nghệ hoặc ngừng thi đấu, có từ 5 cúp hoặc vô địch quốc tế trong đội hình chính.
# (tên, vị trí, CLB gắn với cúp, số cúp AOG, cúp quốc tế, danh hiệu cá nhân). Không có số trận cũ nên 6 chỉ số theo hồ sơ vị trí; OVR gốc tăng theo số cúp
LEG=[('Gấu','DSL','FPT',5,['AIC 2019','AWC 2019'],''),('BronzeV','DSL','SGP',5,[],''),('ADC','JGL','FPT',5,['AIC 2019','AWC 2019'],''),('Bâng','JGL','SGP',9,['APL 2023'],'FMVP APL 2023'),
('QuangHai','JGL','VGM',0,['AIC 2022'],''),('XB','MID','FPT',6,['AIC 2019','AWC 2019'],'FMVP AIC 2019'),('Red','ADL','SGP',8,['APL 2023'],''),('ĐạtKòiii','ADL','FPT',4,['AIC 2019','AWC 2019'],''),
('HoàngTĐ','ADL','VGM',0,['AIC 2022'],''),('ProE','SUP','FPT',6,['AIC 2019','AWC 2019'],'')]
norm300=lambda b:[int(v) for v in b[:5]]+[300-sum(int(v) for v in b[:5])]
legends=[]
for n,l,c,a,w,f in LEG:
    q=a+len(w); legends.append({'id':'LEG-'+plain(n),'name':n,'club':c,'lane':l,'s':norm300(BASE[LANES.index(l)]),'leg':1,'cup':q,'aw':([f'{a} cúp ĐTDV'] if a else [])+['Vô địch '+x for x in w]+([f] if f else [])})
for p in players+past+legends: p['who']=plain(p['name'])
for p in past+players+vips+legends:  # ảnh tuyển thủ do tools/add_photo.py tạo
    for k,f in (('photo',''),('photo2','-2')):
        if os.path.exists(f"{S}/img/players/{p['id']}{f}.webp"): p[k]=1
CRED=f'{S}/img/players/credits.json'
for k,v in (json.load(open(CRED,encoding='utf8')) if os.path.exists(CRED) else {}).items():
    p=next(p for p in players+past+vips+legends if p['id']==k); p['src']=v
    if 'ĐTDV' in v: p['photo']=2 # chân dung cắt từ bảng cấm chọn, vai bị cắt thẳng: thẻ làm mờ mép vai (.pp.bust)
dates=sorted({m['date'] for m in ms}); used=sorted({h for p in picks.values() for h in p})
heroes={}
for h in used:
    a=R+f'heroes/avatars/{h}.webp'
    if os.path.exists(a): Image.open(a).convert('RGB').resize((72,72)).save(f'{S}/img/heroes/{h}.webp',quality=80)
    heroes[h]={'n':H.get(h,{}).get('name_vi') or h,'i':os.path.exists(a)}
for l in ('dsl','rung','mid','ad','sp'): Image.open(R+f'img/lanes/lane-{l}.png').convert('RGBA').resize((64,64)).save(f'{S}/img/lanes/{l}.png')
Image.open(R+'img/brand/atg-logo.webp').save(f'{S}/img/atg.webp')
# Lịch và kết quả trận cho Dự đoán: game tải thẳng data/esports.json của repo ATG lúc chạy
open(f'{S}/data.js','w',encoding='utf8').write('globalThis.DATA='+json.dumps({'clubs':clubs,'players':players,'vips':vips,'past':past,'legends':legends,'seasons':{'W26':'Đông 2026',**{k:x['name'] for k,x in SEA['seasons'].items()}},'champ':{'W26':'FPL',**{k:x['champ'] for k,x in SEA['seasons'].items()}},'heroes':heroes,'season':dates[0][:4]},ensure_ascii=False,separators=(',',':'))+';\n')
print(len(players),len(dates),'heroes',len(heroes),[h for h in heroes if not heroes[h]['i']],{c:clubs[c]['color'] for c in clubs})
print({c:clubs[c].get('wr') for c in clubs}); print(vips)
