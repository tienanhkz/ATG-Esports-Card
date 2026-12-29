// node tools/check.mjs : kiểm luật + mô phỏng kinh tế trên dữ liệu thật
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
for (const f of ['data.js','core.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/'+f,import.meta.url),'utf8'));
const F='E:/Gemini/ATG-Repository/data/esports.json'; // máy không có repo ATG thì lấy bản đang chạy trên web
const C=Core; C.setLive(fs.existsSync(F)?JSON.parse(fs.readFileSync(F,'utf8')):await (await fetch('https://atg-tools.pages.dev/data/esports.json')).json()); const L=C.live(); let s=12345; C.setRandom(()=>(s=s*16807%2147483647)/2147483647);
const T=(f,m)=>assert.throws(f,e=>m?e.message.includes(m):true);
// --- tân thủ, Pack, roll OVR, hạng sàn
let st=C.newGame();
for(const c of st.cards){assert.equal(c.r,0);assert(c.b>=50&&c.b<=55);assert.equal(c.u,0);assert.equal(C.floorOf(st,c.pid),0)}
assert.equal(C.team(st).add,0);
const ev={Basic:6.666,Premium:10.38,Position:10.38,Club:10.38,Coach:10.38,Event:12.54,Elite:17.64};
for(const k in ev) assert(Math.abs(C.packEV(C.CFG0,k)-ev[k])<.001,k);
for(const k in C.CFG0.packs) assert(Math.abs(C.CFG0.packs[k].odds.reduce((a,b)=>a+b)-100)<1e-9,'tổng tỷ lệ '+k);
T(()=>C.quickSell(st,st.cards[0].id)); T(()=>C.list(st,st.cards[0].id,5)); T(()=>C.decompose(st,st.cards[0].id));
const fl=Object.keys(st.cfg.floor); assert.equal(fl.length,5);
st.coin=1e7; const N=20000,cnt=[0,0,0,0,0],ovrOk=new Set();
for(let i=0;i<N;i++){for(const x of C.openPack(st,'Elite')){cnt[x.r]++; assert(x.b>=C.lo(x.r)&&x.b<=C.lo(x.r)+5); ovrOk.add(x.r+':'+x.b); assert(C.floorOf(st,x.pid)<=x.r,'hạng sàn'); assert(!C.isCoach(x))} if(st.cards.length>500)st.cards.splice(5)}
assert.equal(ovrOk.size,4*6,'đủ 6 mức OVR mỗi hạng');
for(let i=0;i<300;i++) for(const x of C.openPack(st,'Basic')) if(x.r<2) assert(!fl.includes(x.pid));
for(let i=0;i<300;i++) for(const x of C.openPack(st,'Club',st.cfg.floor&&DATA.players.find(p=>p.id===fl[0]).club)) assert(x.r>=2,'Club Pack đội vinh danh nâng lên sàn');
for(let i=0;i<100;i++) for(const x of C.openPack(st,'Coach')) assert(C.isCoach(x));
// --- chỉ số theo vị trí: cùng OVR, khác vị trí khác hồ sơ
const mk=(pid,r,b,u=0)=>{const c={id:st.seq++,pid,r,b,u};st.cards.push(c);return c};
const adl=C.stats(mk('SGP-ADL',4,90)), sup=C.stats(mk('SGP-SUP',4,90));
assert(adl[0]>sup[0]&&adl[1]<sup[1]&&sup[4]>adl[4],'ADL sát thương cao, SUP chống chịu, chỉ huy cao');
assert(Math.abs(adl.reduce((a,b)=>a+b)/6-90)<1.5);
// --- nâng cấp: cùng hạng, tốn bằng mốc đích, tổng 15
st=C.newGame(); st.cards.splice(0); st.coin=1e6;
let c=mk('SGP-JGL',0,55); st.mat[0]=14; for(let i=0;i<4;i++)C.upgrade(st,c.id); assert.equal(st.mat[0],4); T(()=>C.upgrade(st,c.id),'Cần 5');
st.mat[0]=5; C.upgrade(st,c.id); assert.equal(c.u,5); assert.equal(C.ovr(c),60); assert.equal(c.r,0); T(()=>C.upgrade(st,c.id),'+5');
// --- phân rã: 1 + mốc nâng
assert.equal(C.decompose(st,c.id),6); assert.equal(st.mat[0],6);
// --- tiến hóa
const three=(pids,r,bs,u=5)=>pids.map((p,i)=>mk(p,r,bs[i],u).id);
let ids=three(['SGP-JGL','SGP-JGL','SGP-JGL'],0,[55,55,55]); let o=C.evolve(st,ids);
assert.deepEqual([o.pid,o.r,o.b,o.u],['SGP-JGL',1,65,0],'ví dụ tài liệu: 3 thẻ D 55 +5 ra C+0 65');
ids=three(['SGP-JGL','SGP-MID','SGP-ADL'],1,[60,63,65]); o=C.evolve(st,ids); assert.equal(o.b,72); assert(['SGP-JGL','SGP-MID','SGP-ADL'].includes(o.pid));
T(()=>C.evolve(st,three(['SGP-JGL','SGP-MID','SGP-ADL'],1,[60,60,60],4)),'+5');
T(()=>C.evolve(st,[...three(['SGP-JGL','SGP-MID'],1,[60,60]),...three(['SGP-ADL'],2,[70])]),'cùng hạng');
T(()=>C.evolve(st,[...three(['SGP-JGL','SGP-MID'],1,[60,60]),...three(['SGP-COA'],1,[60])]),'Coach');
T(()=>C.evolve(st,three(['SGP-JGL','SGP-MID','SGP-ADL'],7,[120,120,120])),'cao nhất');
const fr=three(['SGP-JGL','SGP-MID','SGP-ADL'],2,[70,70,70]); C.setSquad(st,fr[0]); T(()=>C.evolve(st,fr),'không ghép');
// quay đều: khác người thì mỗi người ~1/3
const hit={}; for(let i=0;i<3000;i++){const x=C.evolve(st,three(['SGP-JGL','SGP-MID','SGP-ADL'],3,[80,80,80]));hit[x.pid]=(hit[x.pid]||0)+1; st.cards.splice(st.cards.indexOf(x),1)}
for(const k in hit) assert(Math.abs(hit[k]/3000-1/3)<.04,'quay đều '+k);
// --- Coach và OVR đội hình
st=C.newGame(); for(const l of C.LANES){const x=mk(`SGP-${l}`,2,70);C.setSquad(st,x.id)} assert.equal(C.team(st).ovr,70);
const co=mk('SGP-COA',3,85); C.setSquad(st,co.id); assert.equal(C.team(st).ovr,78.5,'ví dụ tài liệu 70 + 10% × 85');
st.mat[3]=1; C.upgrade(st,co.id); assert.equal(C.team(st).ovr,78.6,'+1 OVR Coach = +0,1 đội'); assert.equal(C.stats(co),null);
// --- chợ thẻ, nguyên liệu, cửa hàng hệ thống
st=C.newGame(); st.coin=1000;
C.buyShop(st,0,20); assert.equal(st.mat[0],20); T(()=>C.buyShop(st,0,1),'còn mua'); T(()=>C.buyShop(st,2,1),'D và C');
C.listMat(st,0,5,10); assert.equal(st.mat[0],15); C.unlist(st,st.market.find(m=>m.mine).lid); assert.equal(st.mat[0],20); assert.equal(C.matListed(st,0),0); let mm=C.listMat(st,0,4,3); assert.equal(mm.price,12); assert.equal(C.matListed(st,0),4); assert.equal(st.orders[0].status,'open'); C.unlist(st,mm.lid); assert.equal(st.orders[0].status,'cancel'); assert.equal(st.orders[1].status,'cancel'); T(()=>C.listMat(st,0,99,10));
const lot=st.market.find(m=>m.mat), had=st.mat[lot.r]; C.buy(st,lot.lid); assert.equal(st.mat[lot.r],had+lot.n);
const cm=st.market.find(m=>m.pid), got=C.buy(st,cm.lid); assert.deepEqual([got.b,got.u],[cm.b,cm.u]);
const b0=st.packs.Basic||0, d1=new Date(Date.parse(st.date)+864e5).toISOString().slice(0,10); assert.equal(C.catchUp(st,d1),1); assert.equal(st.packs.Basic,b0+1); assert.equal(st.date,d1); assert.equal(C.catchUp(st,d1),0,'cùng ngày không nhận lại'); assert.equal(C.shopLeft(st,0),20,'hạn mức mới mỗi ngày');
T(()=>C.redeem(st,'constructor')); C.redeem(st,'atg2026'); T(()=>C.redeem(st,'ATG2026'));
st.coin=0; st.packs={}; T(()=>C.openPack(st,'Basic'));
// dự đoán theo lịch thật: trả thưởng khi dữ liệu có kết quả, mỗi trận một lần
st=C.newGame(); let m=L.played.filter(m=>m.picks.length).at(-1); st.date=m.date; assert(C.today(st).some(x=>x.key===m.key)); assert(C.locked(m));
st.pred[m.key]={win:m.sa>m.sb?m.a:m.b,lose:Math.min(m.sa,m.sb),heroes:m.picks.slice(0,5)}; st.pred['2026-01-01|X|Y']={win:'X'};
let out=C.settleAll(st); assert.equal(out.length,1); assert.equal(out[0].o.total,20); assert.equal(C.settleAll(st).length,0,'không trả hai lần');
assert(!C.locked({date:'2099-01-01',time:'13:00',sa:0,sb:0})); const half={...m,a:'P1',b:'P2',done:false,sa:1,sb:1}; L.played.push(half); assert(C.locked(half)); st.pred[`${m.date}|P1|P2`]={win:'P1'}; assert.equal(C.settleAll(st).length,0,'trận đấu dở chưa trả thưởng'); L.played.pop(); delete st.pred[`${m.date}|P1|P2`]; assert.deepEqual(C.pending(st),['2026-01-01|X|Y']);
// lịch dời ngày: dự đoán theo ngày cũ vẫn khớp trận đấu muộn hơn
st.pred[`${m.date.slice(0,8)}01|${m.b}|${m.a}`]={win:m.a}; assert.equal(C.settleAll(st).length,1);
// 40 ngày liền: chợ, lệnh, điểm danh
let day=st.date; for(let i=0;i<40;i++){ const f=st.cards.find(c=>C.free(st,c)); if(f)C.list(st,f.id,2); if(st.mat[0])C.listMat(st,0,1,1); if(st.packs.Basic)C.openPack(st,'Basic'); day=new Date(Date.parse(day)+864e5).toISOString().slice(0,10); C.catchUp(st,day)}
assert.equal(st.streak,41); for(const c of st.market) if(c.cid) assert(st.cards.some(x=>x.id==c.cid)); assert(st.orders.some(o=>o.status==='sold')&&st.orders.some(o=>o.status==='expired'),'lịch sử lệnh'); assert(st.orders.filter(o=>o.status==='open').length===st.market.filter(m=>m.mine).length);
// thẻ VIP: chỉ ra từ Champion Pack, thẻ thứ ba, không bán, không tiến hóa, không lẫn vào thành tựu và chợ
st=C.newGame(); C.redeem(st,'TENACITY'); let cp=C.openPack(st,'Champion'); assert(!C.isVip(cp[0])&&!C.isVip(cp[1])&&C.isVip(cp[2])&&cp[2].r===C.VIP_R); T(()=>C.openPack(st,'Champion'),'Coin');
const vc=st.cards.at(-1); T(()=>C.quickSell(st,vc.id)); T(()=>C.list(st,vc.id,500)); C.setSquad(st,vc.id); assert(C.team(st).ovr>50); T(()=>C.decompose(st,vc.id));
st.coin=1e6; const seen={}; for(let i=0;i<300;i++){const c=C.openPack(st,'Champion')[2]; seen[c.pid]=(seen[c.pid]||0)+1; if(C.player(c.pid).fmvp) assert.equal(c.b,105); assert(c.b>=100&&c.b<=105)} assert.equal(Object.keys(seen).length,5); assert(!st.ach.Tenacity);
for(const t of ['Basic','Premium','Elite']) for(let i=0;i<200;i++) assert(C.openPack(st,t).every(c=>!C.isVip(c))); assert(st.market.every(m=>!m.pid||!C.player(m.pid).vip));
const v3=st.cards.filter(c=>C.isVip(c)&&C.free(st,c)).slice(0,3); v3.forEach(c=>c.u=5); assert(C.evoPreview(st,v3.map(c=>c.id)).err.includes('VIP')); assert.equal(C.decompose(st,v3[0].id),6);
// thẻ theo mùa: Season Pack đúng mùa đã chọn, Pack thường chỉ ra mùa hiện tại, thưởng bộ tính riêng từng mùa
{ const t=C.newGame(); t.coin=1e6; for(const ss of ['S25','W25','S26']) for(let i=0;i<150;i++) assert(C.openPack(t,'Season',ss).every(c=>C.player(c.pid).ss===ss)); T(()=>C.openPack(t,'Season','X'),'mùa');
  for(const k of ['Basic','Elite','Coach']) for(let i=0;i<100;i++) assert(C.openPack(t,k).every(c=>!C.player(c.pid).ss&&!C.player(c.pid).leg));
  assert(t.ach['Saigon Phantom Xuân 2025']&&t.ach['DSL Đông 2025']); assert.equal(DATA.past.length,144); for(const p of DATA.past) if(p.s) assert.equal(p.s.reduce((a,b)=>a+b),300,p.id);
  // Legends: chỉ ra ở thẻ thứ ba của Legend Pack, hạng SS, OVR gốc theo số cúp, không bán, không tiến hóa
  const got=new Set(); for(let i=0;i<300;i++){const o=C.openPack(t,'Legend'),c=o[2],p=C.player(c.pid); assert(p.leg&&c.r===6&&c.b===110+Math.min(5,Math.floor(p.cup/2))&&!C.player(o[0].pid).leg); got.add(c.pid)} assert.equal(got.size,DATA.legends.length);
  const l=t.cards.find(c=>c.pid==='LEG-bang'); assert.equal(l.b,115); T(()=>C.list(t,l.id,9)); T(()=>C.quickSell(t,l.id)); assert(t.market.every(m=>!m.pid||!C.player(m.pid).leg));
  C.redeem(t,'LEGENDS'); C.redeem(t,'MUACU'); assert.equal(t.packs.Legend,1); }
console.log('Luật: OK');
// --- kinh tế
const cfg=C.CFG0, D=cfg.matFair;
console.log('Nâng 1 thẻ lên +5: 15 nguyên liệu cùng hạng =',RANKS(i=>`${i} ${15*D[i]}`),'Coin theo giá chuẩn nguyên liệu');
function RANKS(f){return C.RANKS.map((r,i)=>f(i).replace(/^\d+/,r)).join(', ')}
console.log('Một lần tiến hóa: 3 thẻ + 45 nguyên liệu =',RANKS(i=>`${i} ${3*cfg.fair[i]+45*D[i]}`),'Coin');
// đi từ D lên S chỉ bằng thẻ D và nguyên liệu D mua cửa hàng: mỗi tầng cần 3 thẻ tầng dưới đã +5
let need=[1]; for(let r=4;r>0;r--) need.unshift(need[0]*3);
console.log(`Một thẻ S từ toàn thẻ D: ${need[0]} thẻ D, ${need.slice(0,-1).reduce((a,n)=>a+n*15,0)} nguyên liệu (${need.slice(0,-1).map((n,i)=>`${n*15} ${C.RANKS[i]}`).join(', ')}), tổng ${need.slice(0,-1).reduce((a,n,i)=>a+n*(cfg.fair[i]+15*D[i]),0)} Coin theo giá chuẩn. Nguyên liệu D cửa hàng tối đa ${cfg.shop[0].limit}/ngày × 30 ngày = ${cfg.shop[0].limit*30}`);
for(const t in cfg.packs){const P=cfg.packs[t];if(P.price)console.log(t,'Pack: phân rã ra trung bình',(3*P.odds.reduce((a,o)=>a+o/100,0)).toFixed(0),'nguyên liệu, trị giá',(3*P.odds.reduce((a,o,i)=>a+o/100*D[i],0)).toFixed(1),'Coin / giá',P.price)}
const cs={}; let hit2=0,n=0; for(const m of L.played.filter(m=>m.picks.length)){const t=Object.keys(cs).sort((a,b)=>cs[b]-cs[a]).slice(0,5); if(t.length==5){hit2+=t.filter(x=>m.picks.includes(x)).length;n++} for(const x of m.picks)cs[x]=(cs[x]||0)+1}
console.log(`Luôn chọn 5 tướng phổ biến nhất: trúng ${(hit2/n/5*100).toFixed(0)}%, ${(2*hit2/n).toFixed(1)} Coin/trận`);
