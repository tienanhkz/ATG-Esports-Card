# Tra các mùa AOG cũ trên Liquipedia, ghi ra tools/seasons.json để build.py dựng thẻ theo mùa.
#   python tools/seasons.py        (chỉ cần chạy lại khi thêm mùa hoặc sửa đội hình; mỗi lần gọi API đúng 1 lượt cho mỗi 9 trang)
# Đội hình: 5 người đá chính theo bảng LINE UP trên live Garena của mùa đó, đối chiếu mục Participants của Liquipedia. Thứ tự DSL JGL MID ADL SUP | HLV
import json, os, re, sys, time, gzip, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
HERE=os.path.dirname(os.path.abspath(__file__)); REPO='E:/Gemini/ATG-Repository/'
sys.path[:0]=['E:/Claude/Extension/python-libs',REPO+'scripts']
from sync_esports_liquipedia import extract_templates, parse_top_params, norm_key, CONFIG
AOG='Arena of Glory/'
SEASONS={
 'S26':{'name':'Xuân 2026','page':'2026/Spring','sub':['Group Stage 1','Group Stage 2','Playoffs'],'roster':{
  'FPT':'HuyHoang Gray Maris BeTroc Yutan|Tony','SGP':'Nolan Tss Fish Shin Khoa|Turtle','1S':'BirdLB Stark Zet Sea Karl|NoFear','SPN':'VinhHoang Julius Phoenix Triet zzZ|Finn',
  'BOX':'TriNguyen QuangHai Anne DucHuy Tama|Oppa','FPL':'VIT Oguu Tack4 ThanhDuy TheKhang|Han','GAM':'Adonis Yiuling Aliyah TienPhat PhuHoang|PS_Man','TS':'MinhPhuc Ducky Boka Shy TrPhuoc|Elly'}},
 'W25':{'name':'Đông 2025','page':'2025/Winter','sub':['Group Stage 1','Group Stage 2','Playoffs'],'roster':{
  'SGP':'Khoa Bang Fish Yiwei Chip|Polo','FPT':'HuyHoang Gray Maris BeTroc Yutan|JINWOO','BOX':'Kuga QuangHai Anne Ciara Tama|Oppa','1S':'BirdLB Stark Zet Sea Karl|NoFear',
  'SPN':'Acacia Phoenix Boka Triet zzZ|Finn','TDT':'Nolan Kaisa Aliyah TNhan TrPhuoc|PS_Man','FPL':'VIT Ducky Forest ThanhDuy Tlinhhh|Han','TTG':'Rudi Bon Case HoaiPhu Nertis|Turtle'}},
 'S25':{'name':'Xuân 2025','page':'2025/Spring','sub':['Group Stage 1','Group Stage 2','Playoffs'],'roster':{
  'SGP':'Kuga Bang Fish Phoenix Khoa|Titan','1S':'BirdLB Stark Zet Sea Phuscc|NoFear','TDT':'Nolan Kaisa Aliyah TNhan Ara|PS_Man','FPT':'HuyHoang Gray Maris BeTroc Yutan|JINWOO',
  'SPN':'Acacia Tss Boka Triet Qhuann|Finn','BSS':'TaricT Ducky Judas HoangTD Case|Welder','BOX':'TriNguyen QuangHai Anne Ciara Tama|Oppa','FPL':'Kunaj Bom Chu Shy Tlinhhh|ProE'}},
}
# Đội không còn ở giải hiện tại (repo ATG không có) và các cách Liquipedia gọi tên đội
OLD={'SPN':'Super Nova','TDT':'The Daredevil Team','BSS':'Black Sarus Sports','TTG':'TT Gaming'}
ALIAS={'supernova':'SPN','sn':'SPN','spn':'SPN','superheavy':'SPN','sh':'SPN','thedaredevilteam':'TDT','tdt':'TDT','blacksarussports':'BSS','blacksarusesports':'BSS','bss':'BSS','ttgaming':'TTG','ttg':'TTG','ttgamingvietnameseteam':'TTG','ttgvn':'TTG','ttvn':'TTG','fpthcmc':'FPL','fplhcmc':'FPL','fptpolytechnichcmc':'FPL','fptpolytechnichcm':'FPL'}
for t in CONFIG['teams']:
    for a in [t['name'],t['code'],*t['aliases']]: ALIAS.setdefault(norm_key(a),t['code'])
heroes=json.load(open(REPO+'data/heroes.json',encoding='utf8')); BY={norm_key(c):h['slug'] for h in heroes for c in (h['slug'],h.get('avixId',''),h['name'],h.get('name_en','')) if c}
hero=lambda r:BY.get(norm_key(r)) or CONFIG['heroAliases'].get(norm_key(r))

def pages(ts):
    out={}
    for i in range(0,len(ts),9):
        q=urllib.parse.urlencode({'action':'query','prop':'revisions','rvprop':'content','rvslots':'main','format':'json','formatversion':2,'titles':'|'.join(ts[i:i+9])})
        r=urllib.request.Request('https://liquipedia.net/honorofkings/api.php?'+q,headers={'User-Agent':'EsportsCardTool/1.0 (non-commercial fan project)','Accept-Encoding':'gzip'})
        for p in json.loads(gzip.decompress(urllib.request.urlopen(r,timeout=60).read()))['query']['pages']: out[p['title']]=p['revisions'][0]['slots']['main']['content']
        time.sleep(3)
    return out
team=lambda raw:ALIAS.get(norm_key(re.split(r'\||\n',re.sub(r'^\{\{\s*(TeamOpponent|Opponent)\s*\|','',raw.strip()))[0].strip('{} ')))
P=pages([AOG+s['page']+x for s in SEASONS.values() for x in ['']+['/'+y for y in s['sub']]]); out={}
for k,s in SEASONS.items():
    picks={c:[[] for _ in range(5)] for c in s['roster']}; wr={c:[0,0] for c in s['roster']}; miss=set(); final=None
    for y in s['sub']:
        for m in extract_templates(P[AOG+s['page']+'/'+y],'Match'):
            mp=parse_top_params(m); t=[team(mp.get('opponent1','')),team(mp.get('opponent2',''))]; w=[0,0]
            for g in range(1,10):
                x=extract_templates(mp.get(f'map{g}',''),'Map'); gp=parse_top_params(x[0]) if x else {}
                if gp.get('winner') not in ('1','2') or not gp.get('t1h1'): continue
                if None in t: miss.add((mp.get('opponent1','')[:40],mp.get('opponent2','')[:40])); break
                w[int(gp['winner'])-1]+=1
                for j in (0,1):
                    wr[t[j]][1]+=1; wr[t[j]][0]+=gp['winner']==str(j+1)
                    for i in range(5):
                        h=hero(gp.get(f't{j+1}h{i+1}',''))
                        if h: picks[t[j]][i].append(h)
                        elif gp.get(f't{j+1}h{i+1}'): miss.add(gp[f't{j+1}h{i+1}'])
            if y=='Playoffs' and sum(w): final=(t[w[1]>w[0]],w)
    aw={}
    for a in extract_templates(P[AOG+s['page']],'Slot'):
        m=re.search(r'award=(MVP of the Grand Final|Best (?:Slayer Lane|Jungle|Mid Lane|Dragon Lane|Support))\s*\|.*?\{\{Opponent\|([^|}]+)',a,re.S)
        if m: aw[m.group(1)]=m.group(2).strip()
    print(k,'vô địch',final,'| thắng',{c:f'{a}/{b}' for c,(a,b) in wr.items()},'| giải thưởng',aw,'| không nhận ra',miss)
    out[k]={'name':s['name'],'champ':final[0],'aw':aw,'roster':s['roster'],'wr':wr,'picks':picks}
json.dump({'old':OLD,'seasons':out},open(HERE+'/seasons.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
