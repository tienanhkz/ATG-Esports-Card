// node tools/check.mjs : kiểm luật + mô phỏng kinh tế trên dữ liệu thật
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
for (const f of ['data.js','core.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/'+f,import.meta.url),'utf8'));
const C=Core; let s=12345; C.setRandom(()=>(s=s*16807%2147483647)/2147483647);
// --- luật
let st=C.newGame();
assert.equal(C.team(st).ovr,50);
const ev={Basic:7.98,Premium:13.83,Position:13.83,Club:13.83,Event:15.63,Elite:26.4};
for(const k in ev) assert(Math.abs(C.packEV(C.CFG0,k)-ev[k])<.001,k);
assert.throws(()=>C.quickSell(st,st.cards[0].id)); assert.throws(()=>C.list(st,st.cards[0].id,5));
st.coin=1e6; const N=20000,cnt=[0,0,0,0,0]; for(let i=0;i<N;i++){const c=C.openPack(st,'Elite');for(const x of c)cnt[x.r]++; if(st.cards.length>500)st.cards.splice(5);st.coin=1e6}
cnt.forEach((x,i)=>assert(Math.abs(x/N/3*100-C.CFG0.packs.Elite.odds[i])<.7,'odds '+i));
st=C.newGame(); st.coin=1e6; const pid='SGP-JGL';
const add=(r,n)=>{for(let i=0;i<n;i++)st.cards.push({id:st.seq++,pid,r})};
assert.throws(()=>C.fuse(st,pid,0)); add(4,27); for(const[r,k]of[[4,9],[5,3],[6,1]])for(let i=0;i<k;i++)C.fuse(st,pid,r);
const top=st.cards.filter(c=>c.r==7&&c.pid==pid); assert.equal(top.length,1); assert.equal(C.ovr(top[0]),120); assert.equal(C.stats(top[0]).reduce((a,b)=>a+b)/6,120); assert.throws(()=>C.fuse(st,pid,7));
C.list(st,top[0].id,2000); assert.throws(()=>C.setSquad(st,top[0].id)); assert.throws(()=>C.quickSell(st,top[0].id)); C.unlist(st,st.market.find(m=>m.cid).lid); C.setSquad(st,top[0].id); assert.equal(C.team(st).ovr,64); assert.throws(()=>C.quickSell(st,top[0].id));
assert.throws(()=>C.redeem(st,'constructor')); C.redeem(st,'atg2026'); assert.throws(()=>C.redeem(st,'ATG2026'));
st.coin=0; st.packs={}; assert.throws(()=>C.openPack(st,'Basic'));
// trả thưởng
st=C.newGame(); let m=C.today(st)[0]; st.pred[m.id]={win:m.sa>m.sb?m.a:m.b,lose:Math.min(m.sa,m.sb),heroes:m.picks.slice(0,5)};
assert.equal(C.endDay(st)[0].o.total,20);
while(!st.over){ if(st.cards.find(c=>C.free(st,c)))C.list(st,st.cards.find(c=>C.free(st,c)).id,2); if(st.packs.Basic)C.openPack(st,'Basic'); C.endDay(st)} 
for(const c of st.market) if(c.cid) assert(st.cards.some(x=>x.id==c.cid));
assert.throws(()=>C.endDay(st)); console.log('Luật: OK');
// --- kinh tế
const cs={}; let hit=0,n=0,coinH=0; for(const m of DATA.matches){const t=Object.keys(cs).sort((a,b)=>cs[b]-cs[a]).slice(0,5); if(t.length==5){const h=t.filter(x=>m.picks.includes(x)).length;hit+=h;coinH+=2*h;n++} for(const x of m.picks)cs[x]=(cs[x]||0)+1}
console.log(`Luôn chọn 5 tướng phổ biến nhất: trúng ${(hit/n/5*100).toFixed(0)}%, ${(coinH/n).toFixed(1)} Coin/trận; trung bình ${(DATA.matches.reduce((a,m)=>a+m.picks.length,0)/80).toFixed(1)} tướng khác nhau mỗi trận, ${DATA.matches.length} trận / ${DATA.dates.length} ngày`);
function sss(type,choice,ok,done){const pool=C.packPool(type,choice),P=C.CFG0.packs[type];const h={};let k=0;while(true){k++;for(let i=0;i<3;i++){const p=pool[Math.floor(Math.random()*pool.length)].id;const a=h[p]??=Array(8).fill(0);let r=C.rollRank(P.odds);a[r]++;while(r<7&&a[r]>=3){a[r]-=3;a[++r]++}}if(done(h))return k}}
const avg=(f,k=200)=>{let t=0;for(let i=0;i<k;i++)t+=f();return t/k};
const one=h=>h['SGP-JGL']?.[7]; const all=h=>C.LANES.every(l=>h['SGP-'+l]?.[7]);
for(const[t,c]of[['Basic'],['Premium'],['Position','JGL'],['Club','SGP'],['Elite']]){const k=avg(()=>sss(t,c,0,one),40);console.log(t,'1 SSS chỉ định:',Math.round(k),'pack',Math.round(k*C.CFG0.packs[t].price),'Coin')}
const k=avg(()=>sss('Club','SGP',0,all),100); console.log('Cả 5 SSS một CLB bằng Club Pack:',Math.round(k),'pack',Math.round(k*30));
for(const t in C.CFG0.packs){const P=C.CFG0.packs[t];if(P.price)console.log(t,'giá trị quy đổi thẻ D / Coin',(3*P.odds.reduce((a,o,i)=>a+o/100*3**i,0)/P.price).toFixed(2))}
