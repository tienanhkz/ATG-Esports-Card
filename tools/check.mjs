// node tools/check.mjs : kiểm luật + mô phỏng kinh tế trên dữ liệu thật
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
for (const f of ['data.js','core.js','act.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/'+f,import.meta.url),'utf8'));
const F='E:/Gemini/ATG-Repository/data/esports.json'; // máy không có repo ATG thì lấy bản đang chạy trên web
import { filler } from './fill.mjs'; const C=Core, fillArena=filler(C); C.setLive(fs.existsSync(F)?JSON.parse(fs.readFileSync(F,'utf8')):await (await fetch('https://atg-tools.pages.dev/data/esports.json')).json()); const L=C.live(); let s=12345; C.setRandom(()=>(s=s*16807%2147483647)/2147483647);
const cardOf=(o={})=>({lid:2,pid:'SGP-MID',r:1,b:62,u:2,k:77,price:9,seller:'x',...o}); // tin của người khác, máy chủ đưa vào
const T=(f,m)=>assert.throws(f,e=>m?e.message.includes(m):true);
// --- tân thủ, Pack, roll OVR
let st=C.newGame();
for(const c of st.cards){assert.equal(c.r,0);assert(c.b>=50&&c.b<=55);assert.equal(c.u,0)}
assert.equal(C.team(st).add,0);
const ev={Basic:6.216,Premium:9.48,Region:9.48,Position:9.48,Event:12.33,Elite:17.16};
for(const k in ev) assert(Math.abs(C.packEV(C.CFG0,k)-ev[k])<.001,k);
for(const k in C.CFG0.packs) assert(Math.abs(C.CFG0.packs[k].odds.reduce((a,b)=>a+b)-100)<1e-9,'tổng tỷ lệ '+k);
// mở thật 20.000 Pack mỗi loại: hạng ra phải khớp bảng tỷ lệ
{ const t=C.newGame(), ch={Position:'JGL',Region:'GCS'}; for(const k in C.CFG0.packs){ const O=C.CFG0.packs[k].odds,n=[0,0,0,0,0]; for(let i=0;i<20000;i++){t.packs[k]=1; for(const c of C.openPack(t,k,ch[k]))n[c.r]++; t.cards.length=5; if(i%500===0)t.log.length=0}
  O.forEach((o,i)=>{const p=n[i]/600; assert(Math.abs(p-o)<4.5*Math.sqrt(o*(100-o)/60000)+1e-9,`${k} ${C.RANKS[i]}: ${p.toFixed(2)}% lệch bảng ${o}%`)}); if(process.argv.includes('-v'))console.log(k.padEnd(9),n.map(x=>(x/600).toFixed(2)+'%').join('  ')); } }
T(()=>C.quickSell(st,st.cards[0].id)); T(()=>C.list(st,st.cards[0].id,5)); T(()=>C.decompose(st,st.cards[0].id));
st.coin=1e7; const N=20000,cnt=[0,0,0,0,0],ovrOk=new Set();
for(let i=0;i<N;i++){for(const x of C.openPack(st,'Elite')){cnt[x.r]++; assert(x.b>=C.lo(x.r)&&x.b<=C.lo(x.r)+5); ovrOk.add(x.r+':'+x.b)} if(st.cards.length>500)st.cards.splice(5)}
assert.equal(ovrOk.size,4*6,'đủ 6 mức OVR mỗi hạng');
// Basic, Elite: AOG, RPL, GCS mỗi bên 1/3; tuyển thủ nào cũng ra được từ hạng D
for(const k of ['Basic','Elite','Premium','Position','Event']){let co=0;const n={},low=new Set();for(let i=0;i<8000;i++){st.packs[k]=1;for(const x of C.openPack(st,k,'JGL')){if(k==='Position')assert.equal(C.player(x.pid).lane,'JGL');co+=C.isCoach(x);const g=C.player(x.pid).ss||'AOG';n[g]=(n[g]||0)+1;if(!x.r)low.add(x.pid)}st.cards.length=5}
  assert.deepEqual(Object.keys(n).sort(),['AOG','GCS','RPL']);for(const g in n)assert(Math.abs(n[g]/24000-1/3)<.015,k+g);if(k==='Basic')assert.equal(low.size,[...DATA.players,...DATA.past.filter(p=>['RPL','GCS'].includes(p.ss))].length,'ai cũng có hạng D');assert(k==='Position'?!co:co/24000>.1&&co/24000<.2,k+' ra Coach '+co/24000)}
assert(C.CFG0.packs.Coach.gift); for(let i=0;i<100;i++) for(const x of C.openPack(st,'Position','COA')) assert(C.isCoach(x));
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
// thẻ trong đội hình vẫn tiến hóa được: thẻ mới vào thay, khác vị trí thì thẻ mạnh nhất còn lại vào thay, không còn ai thì chặn
{ const t=C.newGame(), add=(pid,b,u=5)=>{const c={id:t.seq++,pid,r:2,b,u};t.cards.push(c);return c}, full=()=>C.LANES.every(l=>t.cards.some(c=>c.id===t.squad[l]&&C.player(c.pid).lane===l));
  let a=add('SGP-JGL',70); C.setSquad(t,a.id); let e=C.evolve(t,[a.id,add('SGP-JGL',70).id,add('SGP-JGL',70).id]); assert.equal(t.squad.JGL,e.id); assert(full());
  t.cards=t.cards.filter(c=>C.inSquad(t,c)); a=add('SGP-MID',70); C.setSquad(t,a.id); t.cards=t.cards.filter(c=>C.inSquad(t,c)); const o1=add('SGP-ADL',70), o2=add('SGP-SUP',70); T(()=>C.evolve(t,[a.id,o1.id,o2.id]),'dự phòng');
  const sp=add('FPT-MID',72,0); for(let i=0;i<60;i++){t.cards=t.cards.filter(c=>C.LANES.some(l=>l!=='MID'&&t.squad[l]===c.id)||c===sp);a=add('SGP-MID',70);C.setSquad(t,a.id);e=C.evolve(t,[a.id,add('SGP-ADL',70).id,add('SGP-SUP',70).id]);assert(full());assert.equal(t.squad.MID,e.pid==='SGP-MID'?e.id:sp.id)}
  a=add('SGP-COA',70); C.setSquad(t,a.id); e=C.evolve(t,[a.id,add('BOX-COA',70).id,add('FPT-COA',70).id]); assert.equal(t.squad.COA,e.id); a=add('SGP-DSL',70); a.lock=1; T(()=>C.evolve(t,[a.id,add('SGP-DSL',70).id,add('SGP-DSL',70).id]),'khóa'); }
// ghép nguyên liệu: 5 D → 1 C, 10 C → 1 B, dừng ở B
{ const t=C.newGame(); t.mat=[12,10,9,9,9,0,0,0]; C.craft(t,0,2); assert.deepEqual(t.mat.slice(0,3),[2,12,9]); C.craft(t,1); assert.deepEqual(t.mat.slice(0,3),[2,2,10]); T(()=>C.craft(t,0),'Cần 5'); T(()=>C.craft(t,2),'tới bậc B'); T(()=>C.craft(t,3)); T(()=>C.craft(t,0,-1)); }
// quay đều: khác người thì mỗi người ~1/3
const hit={}; for(let i=0;i<3000;i++){const x=C.evolve(st,three(['SGP-JGL','SGP-MID','SGP-ADL'],3,[80,80,80]));hit[x.pid]=(hit[x.pid]||0)+1; st.cards.splice(st.cards.indexOf(x),1)}
for(const k in hit) assert(Math.abs(hit[k]/3000-1/3)<.04,'quay đều '+k);
// --- Coach và OVR đội hình
st=C.newGame(); st.cfg.bond={club:0,coach:0,season:0}; for(const l of C.LANES){const x=mk(`SGP-${l}`,2,70);C.setSquad(st,x.id)} assert.equal(C.team(st).ovr,70);
const co=mk('SGP-COA',3,85); C.setSquad(st,co.id); assert.equal(C.team(st).ovr,78.5,'ví dụ tài liệu 70 + 10% × 85');
st.mat[3]=1; C.upgrade(st,co.id); assert.equal(C.team(st).ovr,78.6,'+1 OVR Coach = +0,1 đội'); { const k=C.stats(co), t=C.team(st), c0=st.squad.COA; assert(k.length===6&&k[4]===Math.max(...k),'HLV mạnh Chỉ huy'); delete st.squad.COA; const t0=C.team(st); st.squad.COA=c0; assert(t.s.every((v,i)=>Math.abs(v-t0.s[i]-k[i]/10)<=1)&&t0.cs.every(v=>!v),'mỗi chỉ số đội cộng 10% chỉ số HLV'); }
// --- gắn kết: chung đội +5%, Coach chung đội thêm +3%, chung mùa +2%, nhân cả phần Coach
{ const t=C.newGame(), put=(pid,b)=>{const c={id:t.seq++,pid,r:2,b,u:0,k:1};t.cards.push(c);C.setSquad(t,c.id);return c}; for(const l of C.LANES) put('SGP-'+l,70); assert.equal(C.team(t).ovr,74.9,'70 × 1,07'); put('SGP-COA',70); assert.equal(C.team(t).ovr,84.7,'(70 + 7) × 1,1'); assert(C.team(t).coach); put('BOX-COA',70); assert.equal(C.team(t).ovr,82.4,'Coach khác đội: 77 × 1,07'); assert.equal(C.bestSquad(t).ovr,84.7,'tự chọn Coach cùng đội'); put('BOX-COA',71); assert.equal(C.bestSquad(t).ovr,84.7);
  put('BOX-MID',70); assert.deepEqual([C.team(t).club,C.team(t).season,C.team(t).ovr],[false,true,78.6]); put('SGP-MID-S26',70); assert.deepEqual([C.team(t).club,C.team(t).season,C.team(t).ovr],[true,false,81]); put('ANK-MID',70); assert.equal(C.team(t).ovr,77.1);
  assert.equal(C.bestSquad(t).ovr,84.7); put('LEG-bang',70); put('LEG-xb',70); assert.equal(C.team(t).season,false,'Legends không có mùa');
  const v=C.newGame(); for(const l of C.LANES){const c={id:v.seq++,pid:`TEN-${l}-V`,r:4,b:90,u:0};v.cards.push(c)} const b=C.bestSquad(v); assert.equal(b.ovr,96.3); assert(C.LANES.every(l=>b.sq[l]===v.cards.find(c=>c.pid===`TEN-${l}-V`).id)); }
// --- chợ thẻ, nguyên liệu, cửa hàng hệ thống
st=C.newGame(); st.coin=1000;
{ const t=C.newGame(); assert.equal(t.market.length,0,'chợ không có tin của máy'); t.mat[4]=3; C.listMat(t,4,3,20); assert(t.market.some(m=>m.mine&&m.r===4)); T(()=>C.listMat(t,0,1,11),'Chỉ có'); t.mat[0]=99; T(()=>C.listMat(t,0,1,0),'từ 1'); for(let i=t.market.length;i<30;i++) C.listMat(t,0,1,1); T(()=>C.listMat(t,0,1,1),'tối đa 30');
  const z=C.tidy({...t,cfg:undefined,history:[{}],market:[...t.market,{lid:9,pid:'SGP-MID',r:0,b:50,u:0,price:3,seller:'minh_jgl'}],arena:{...C.arena(t),rank:900,at:{1000:900},log:[{}]}}); assert(z.market.every(m=>m.mine)&&z.market.length===30&&!z.history); assert.equal(z.arena.rank,null); assert(!z.arena.at&&!z.arena.log.length&&z.arena.atk.length===3,'bỏ hạng với đội máy, giữ đội hình'); }
C.buyShop(st,0,20); assert.equal(st.mat[0],20); T(()=>C.buyShop(st,0,1),'còn mua'); T(()=>C.buyShop(st,2,1),'D và C');
C.listMat(st,0,5,10); assert.equal(st.mat[0],15); C.unlist(st,st.market.find(m=>m.mine).lid); assert.equal(st.mat[0],20); assert.equal(C.matListed(st,0),0); let mm=C.listMat(st,0,4,3); assert.equal(mm.price,12); assert.equal(C.matListed(st,0),4); assert.equal(st.orders[0].status,'open'); C.unlist(st,mm.lid); assert.equal(st.orders[0].status,'cancel'); assert.equal(st.orders[1].status,'cancel'); T(()=>C.listMat(st,0,99,10));
T(()=>C.buy(st,null),'không còn'); T(()=>C.buy(st,cardOf({pid:'SGP-MID',r:4,price:399})),'không còn'); T(()=>C.buy(st,cardOf({r:4,price:9e7})),'Không đủ Coin'); T(()=>C.buy(st,cardOf({pid:'LEG-xb',r:4,price:500})),'không còn');
const cm=cardOf(), got=C.buy(st,cm); assert.deepEqual([got.b,got.u],[cm.b,cm.u]);
const b0=st.packs.Basic||0, d1=new Date(Date.parse(st.date)+864e5).toISOString().slice(0,10); assert.equal(C.catchUp(st,d1),1); assert.equal(st.packs.Basic,b0+1); assert.equal(st.date,d1); assert.equal(C.catchUp(st,d1),0,'cùng ngày không nhận lại'); assert.equal(C.shopLeft(st,0),20,'hạn mức mới mỗi ngày');
T(()=>C.redeem(st,'constructor',null)); C.redeem(st,'atg2026',{coin:30,pack:'{"Premium":1}'}); T(()=>C.redeem(st,'ATG2026',{coin:30,pack:'{"Premium":1}'}));
st.coin=0; st.packs={}; st.gpacks={}; st.gcoin=0; T(()=>C.openPack(st,'Basic'));
// dự đoán theo lịch thật: trả thưởng khi dữ liệu có kết quả, mỗi trận một lần
st=C.newGame(); let m=L.played.filter(m=>m.picks.length).at(-1); st.date=m.date; assert(C.today(st).some(x=>x.key===m.key)); assert(C.locked(m));
st.pred[m.key]={win:m.sa>m.sb?m.a:m.b,lose:Math.min(m.sa,m.sb),heroes:m.picks.slice(0,5)}; st.pred['2026-01-01|X|Y']={win:'X'};
let out=C.settleAll(st); assert.equal(out.length,1); assert.equal(out[0].o.total,20); assert.equal(C.settleAll(st).length,0,'không trả hai lần');
assert(!C.locked({date:'2099-01-01',time:'13:00',sa:0,sb:0})); const half={...m,a:'P1',b:'P2',done:false,sa:1,sb:1}; L.played.push(half); assert(C.locked(half)); st.pred[`${m.date}|P1|P2`]={win:'P1'}; assert.equal(C.settleAll(st).length,0,'trận đấu dở chưa trả thưởng'); L.played.pop(); delete st.pred[`${m.date}|P1|P2`]; assert.deepEqual(C.pending(st),['2026-01-01|X|Y']);
// lịch dời ngày: dự đoán theo ngày cũ vẫn khớp trận đấu muộn hơn
st.pred[`${m.date.slice(0,8)}01|${m.b}|${m.a}`]={win:m.a}; assert.equal(C.settleAll(st).length,1);
// 40 ngày liền: chợ, lệnh, điểm danh
let day=st.date; for(let i=0;i<40;i++){ const f=st.cards.find(c=>C.free(st,c)); if(f)C.list(st,f.id,C.minPrice(st,f)); if(st.mat[0])C.listMat(st,0,1,1); if(i%2){const m=st.market[0], n0=st.cards.length, c0=st.coin; if(m){C.sold(st,m.lid); assert.equal(st.coin,c0+C.net(st,m.price)); assert.equal(st.cards.length,n0-(m.cid?1:0)); assert(!st.market.includes(m))}} else while(st.market.length>3) C.expired(st,st.market[0].lid); if(st.packs.Basic)C.openPack(st,'Basic'); day=new Date(Date.parse(day)+864e5).toISOString().slice(0,10); C.catchUp(st,day)}
assert.equal(st.streak,41); for(const c of st.market) if(c.cid) assert(st.cards.some(x=>x.id==c.cid)); assert(st.orders.some(o=>o.status==='sold')&&st.orders.some(o=>o.status==='expired'),'lịch sử lệnh'); assert(st.orders.filter(o=>o.status==='open').length===st.market.filter(m=>m.mine).length);
// thẻ VIP: chỉ ra từ Champion Pack, thẻ hạng S của Pack này một nửa là bản VIP, một nửa là S thường, không Quick Sell, tiến hóa giữ người, không lẫn vào thành tựu và chợ
st=C.newGame(); C.redeem(st,'TENACITY',{pack:'{"Champion":1}'}); C.openPack(st,'Champion'); T(()=>C.openPack(st,'Champion'),'Coin');
st.coin=1e6; let vc,vn=0,sn=0; for(let i=0;i<6000;i++){const o=C.openPack(st,'Champion'); for(const c of o){assert(c.r>=2&&c.r<=4); if(c.r<4)assert(!C.isVip(c)); assert(!C.player(c.pid).ss); vn+=c.r===4&&C.isVip(c); sn+=c.r===4&&!C.isVip(c)} if(st.cards.length>400)st.cards.splice(5,300); st.coin=1e6} assert(Math.abs(vn/18000-.1)<.01&&Math.abs(sn/18000-.1)<.01,`S vô địch ${vn/18000}, S thường ${sn/18000}`);
while(!vc){C.openPack(st,'Champion'); if(C.isVip(st.cards.at(-1)))vc=st.cards.at(-1)} T(()=>C.quickSell(st,vc.id)); T(()=>C.list(st,vc.id,5e6),'Đấu giá'); C.unlist(st,C.auction(st,vc.id,20).lid); C.setSquad(st,vc.id); assert(C.team(st).ovr>50); T(()=>C.decompose(st,vc.id));
st.coin=1e6; const seen={}; for(let i=0;i<900;i++){const c=C.openPack(st,'Champion').find(C.isVip); if(!c)continue; seen[c.pid]=(seen[c.pid]||0)+1; if(C.player(c.pid).fmvp) assert.equal(c.b,95); assert(c.b>=90&&c.b<=95)} assert.equal(Object.keys(seen).length,5); assert(!st.ach.Tenacity);
for(const t of ['Basic','Premium','Elite']) for(let i=0;i<200;i++) assert(C.openPack(st,t).every(c=>!C.isVip(c))); assert(st.market.every(m=>!m.pid||!C.player(m.pid).vip));
{ const vs=st.cards.filter(c=>C.isVip(c)&&C.free(st,c)), v1=vs[0], v2=vs.find(c=>c.pid!==v1.pid); v1.u=v2.u=5; const n=[mk('SGP-JGL',4,90,5),mk('SGP-MID',4,90,5)]; assert(C.evoPreview(st,[v1.id,v2.id,n[0].id]).err.includes('VIP')); const e=C.evolve(st,[v1.id,...n.map(c=>c.id)]); assert(e.pid===v1.pid&&e.r===5&&C.isVip(e),'tiến hóa giữ thẻ VIP'); assert.equal(C.decompose(st,v2.id),6); }
// thẻ theo mùa: Region Pack đúng bộ đã chọn, Pack thường chỉ ra mùa hiện tại, thưởng bộ tính riêng từng mùa
// mùa AOG cũ đóng, RPL và GCS mở: Region Pack, chợ chỉ ra bộ đang mở
{ const t=C.newGame(), ok=new Set([undefined,...C.CFG0.seasons]); t.coin=1e6; assert.deepEqual(C.CFG0.seasons,['RPL','GCS']); T(()=>C.openPack(t,'Region','S26'),'chưa mở'); T(()=>C.openPack(t,'Region'),'khu vực');
  for(const g of C.CFG0.seasons) for(let i=0;i<100;i++) assert(C.openPack(t,'Region',g).every(c=>C.player(c.pid).ss===g&&c.r<=4));
  { const n=new Set(); for(let i=0;i<600;i++) for(const c of C.openPack(t,'Region','W26')){assert(DATA.players.some(p=>p.id===c.pid),'Region AOG chỉ ra AOG');n.add(c.pid)} assert.equal(n.size,DATA.players.length); t.cards.length=5; }
  assert(!C.CFG0.packs.Club); assert.equal(DATA.legends.length,6); assert(t.cards.every(c=>C.player(c.pid).ss!=='S26'));
  const ids=[...DATA.players,...DATA.past,...DATA.vips,...DATA.legends].map(p=>p.id); assert.equal(new Set(ids).size,ids.length,'mã thẻ không trùng');
  for(const [list,ss] of [[DATA.players],[DATA.past,'RPL'],[DATA.past,'GCS']]) for(const c of new Set(list.filter(p=>p.ss===ss).map(p=>p.club))) assert.equal(list.filter(p=>p.ss===ss&&p.club===c&&!p.sub).length,6,c);
  const u=C.newGame(); for(const l of [...C.LANES,'COA']) {u.coin=1e6; while(!(`ANK-${l}` in u.album)) C.openPack(u,'Region','GCS');} assert(u.ach['ANK Gaming GCS Hè 2026']); }
// chỉ số phụ: trung bình đúng bằng OVR, hai thẻ giống hệt vẫn khác nhau, cố định theo thẻ kể cả khi nâng cấp và mua bán
{ const t=C.newGame(); t.coin=1e6; const a=[]; for(let i=0;i<400;i++){const c={id:t.seq++,pid:'BOX-DSL',r:4,b:92,u:0,k:i*7919}; const s=C.stats(c); assert.equal(s.reduce((x,y)=>x+y),6*92); a.push(s.join()); assert.deepEqual(C.stats({...c,id:1}),s);} assert(new Set(a).size>390,'400 thẻ TriNguyen S 92 gần như không trùng');
  for(const p of [...DATA.players,...DATA.past,...DATA.vips,...DATA.legends]) for(const o of [50,73,95,120]) assert.equal(C.stats({id:o,pid:p.id,r:0,b:o,u:0}).reduce((x,y)=>x+y),6*o,p.id);
  const m=cardOf(), s=C.stats(m), c=C.buy(t,m); assert.deepEqual(C.stats(c),s,'mua về giữ nguyên chỉ số'); C.list(t,c.id,9); assert.deepEqual(C.stats(t.market.at(-1)),s); }
{ const t=C.newGame(); t.cfg.seasons=['S26','W25','S25']; t.coin=1e6; for(const ss of ['S25','W25','S26']) for(let i=0;i<150;i++) assert(C.openPack(t,'Region',ss).every(c=>C.player(c.pid).ss===ss)); T(()=>C.openPack(t,'Region','X'),'chưa mở');
  for(const k of ['Premium','Position']) for(let i=0;i<100;i++) assert(C.openPack(t,k,'JGL').every(c=>!C.player(c.pid).leg));
  assert(t.ach['Saigon Phantom AOG Xuân 2025']&&t.ach['DSL AOG Đông 2025']); assert.equal(DATA.past.filter(p=>['S26','W25','S25'].includes(p.ss)).length,144); for(const p of DATA.past) if(p.s) assert(Math.abs(p.s.reduce((a,b)=>a+b)-300)<1e-6,p.id);
  // Legends: cả 6 người cùng mở, tỷ lệ như nhau; không Quick Sell, không quay ra người đã ngừng phát hành
  { const got={}; let n=0; for(let i=0;i<3000;i++){t.coin=1e6;for(const c of C.openPack(t,'Legend')){const p=C.player(c.pid);assert.equal(c.r===4,!!p.leg);if(p.leg){assert.equal(c.b,p.ttl?95:90+Math.min(5,Math.floor(p.cup/2)));got[c.pid]=(got[c.pid]||0)+1;n++}}t.cards.length=5} assert.deepEqual(Object.keys(got).sort(),['adc','bang','difoxn','erez','maris','xb'].map(x=>'LEG-'+x)); for(const k in got) assert(Math.abs(got[k]/n-1/6)<.04,'sáu Legends ra đều nhau '+k); }
  { const g=C.newGame(), add=(pid,r,b)=>{const c={id:g.seq++,pid,r,b,u:1,k:1};g.cards.push(c);return c}, j=add('LEG-jiro',4,93), f=add('LEG-fish',5,100), m=add('LEG-gau',4,93); g.squad.DSL=j.id; g.squad.MID=f.id; g.owned['LEG-jiro|4']=1; C.arena(g).atk[0].DSL=m.id; const n=g.cards.length; C.tidy(g); assert.deepEqual([j.pid,f.pid,m.pid,j.b,j.u],['LEG-bang','LEG-bang','LEG-xb',95,1],'Legends đã bỏ đổi sang người cùng đội'); assert(f.b>=100&&g.cards.length>=n); assert(C.LANES.every(l=>C.player(g.cards.find(c=>c.id===g.squad[l]).pid).lane===l)); assert(!C.arena(g).atk[0].DSL); C.tidy(g); C.team(g); }
  const l={id:t.seq++,pid:'LEG-xb',r:4,b:94,u:0}; t.cards.push(l); T(()=>C.list(t,l.id,900),'Đấu giá'); T(()=>C.auction(t,l.id,19),'từ 20'); T(()=>C.quickSell(t,l.id)); C.auction(t,l.id,1e7); assert.equal(t.market.at(-1).pid,'LEG-xb','Legends lên sàn đấu giá');
  const at=(h,m=0)=>Date.UTC(2027,0,5,h-7,m)/1000, S={pid:'SGP-MID',r:4}, op=(...a)=>C.opensAt(t,S,at(...a)); assert.equal(op(12),at(13)); assert.equal(op(23,30),at(24,30)); for(const x of [[0],[1,20],[3,59]]) assert.equal(op(...x),at(7),'đăng đêm thì 7h'); assert.equal(op(4),at(5)); assert.equal(C.opensAt(t,{pid:'SGP-MID',r:3},at(1)),0); assert.equal(C.opensAt(t,{mat:1,r:5},at(1)),0);
  { const c=t.coin, g={coin:500,pack:null}; assert.equal(C.redeem(t,'xibel',g),'500 Coin quà'); assert.equal(t.coin,c); assert.equal(t.gcoin,500); T(()=>C.redeem(t,'XIBEL ',g),'đã dùng'); T(()=>C.redeem({...t,codes:{},again:1},'XIBEL',g),'đã dùng'); } }
// --- hàng quà khóa giao dịch: Pack, Coin, nguyên liệu, thẻ làm ra từ quà đều khóa
{ const t=C.newGame(), G='{"Legend":1,"Champion":1,"Elite":8,"Position":3,"Coach":1,"Basic":1}'; C.redeem(t,'ATG2027',{coin:0,pack:G}); assert.equal(Object.entries(JSON.parse(G)).reduce((a,[k,n])=>a+C.CFG0.packs[k].price*n,0),2020,'giá shop'); assert.equal(t.coin,50); assert.equal(t.gcoin,0);
  const got=[]; for(const [k,n] of Object.entries(JSON.parse(G))) for(let i=0;i<n;i++) got.push(...C.openPack(t,k,k==='Position'?'JGL':undefined)); assert.equal(got.length,45); assert(got.every(c=>c.g===1)); assert(got.slice(-6,-3).every(c=>C.player(c.pid).lane==='COA'),'Coach Pack chỉ ra Coach'); T(()=>C.openPack(t,'Coach'),'không bán'); assert.equal(t.coin,50);
  const nb=t.packs.Basic; C.openPack(t,'Basic'); assert.equal(t.packs.Basic,nb-1); assert(!t.cards.at(-1).g,'Pack thường ra thẻ thường');
  const own=id=>t.cards.find(c=>c.id===id), plain=got.find(c=>!C.isVip(c)&&c.r===2); T(()=>C.list(t,plain.id,20),'Thẻ quà'); C.setSquad(t,plain.id); t.squad[C.player(plain.pid).lane]=t.cards.find(c=>C.player(c.pid).lane===C.player(plain.pid).lane&&c!==own(plain.id)).id;
  const v={id:t.seq++,pid:'LEG-xb',r:4,b:94,u:0,k:1,g:1}; t.cards.push(v); T(()=>C.auction(t,v.id,500),'Thẻ quà');
  const q=C.quickSell(t,plain.id); assert.deepEqual(q,{n:4,g:true}); assert.equal(t.gcoin,4); assert.equal(t.coin,50); const d=got.find(c=>c.r===3&&!C.isVip(c)); C.decompose(t,d.id); assert.equal(t.gmat[3],1); assert.equal(t.mat[3],0); T(()=>C.listMat(t,3,1,8),'bị khóa');
  t.gcoin=30; let n=t.cards.length; C.openPack(t,'Premium'); assert.equal(t.gcoin,10); assert.equal(t.coin,50); assert(t.cards.slice(n).every(c=>c.g),'mua bằng Coin quà thì khóa');
  C.openPack(t,'Premium'); assert.equal(t.gcoin,10); assert.equal(t.coin,30); assert(!t.cards.at(-1).g,'Coin quà không đủ thì dùng Coin thường'); C.openPack(t,'Premium'); assert.equal(t.coin,10); C.openPack(t,'Premium'); assert.deepEqual([t.coin,t.gcoin],[0,0]); assert(t.cards.at(-1).g,'gộp hai ví thì khóa'); T(()=>C.openPack(t,'Premium'),'Không đủ Coin');
  t.gcoin=4; assert.equal(C.buyShop(t,0,2),true); assert.equal(t.gmat[0],2); T(()=>C.buy(t,{pid:'SGP-MID',r:0,b:50,u:0,price:2}),'Không đủ Coin'); t.gcoin=100; T(()=>C.buy(t,{pid:'SGP-MID',r:0,b:50,u:0,price:2}),'Không đủ Coin'); T(()=>C.bid(t,50,{id:1,start:50,bid:0}),'Không đủ Coin'); T(()=>C.buyMat(t,0,1,99,[{id:1,unit:2,left:5}]),'Không đủ Coin');
  // nâng cấp: thẻ thường không tự ăn nguyên liệu quà; chịu dùng thì thẻ bị khóa
  const a={id:t.seq++,pid:'SGP-MID',r:1,b:60,u:0,k:1}, b={id:t.seq++,pid:'SGP-MID',r:1,b:60,u:0,k:2,g:1}; t.cards.push(a,b); t.mat[1]=1; t.gmat[1]=4; C.upgrade(t,a.id); assert(!a.g); T(()=>C.upgrade(t,a.id),'khóa giao dịch'); assert.equal(a.u,1); C.upgrade(t,a.id,true); assert.deepEqual([a.u,a.g,t.gmat[1]],[2,1,2]); t.mat[1]=5; C.upgrade(t,b.id); assert.deepEqual([t.gmat[1],t.mat[1]],[1,5]); C.upgrade(t,b.id); assert.deepEqual([t.gmat[1],t.mat[1]],[0,4]);
  const e=[0,1,2].map(i=>({id:t.seq++,pid:'SGP-MID',r:1,b:60,u:5,k:i,...i?{}:{g:1}})); t.cards.push(...e); assert(C.evolve(t,e.map(c=>c.id)).g,'tiến hóa có thẻ quà thì khóa'); e.forEach(c=>{c.id=t.seq++;delete c.g}); t.cards.push(...e); assert(!C.evolve(t,e.map(c=>c.id)).g);
  t.mat=[5,0,0,0,0,0,0,0]; t.gmat=[7,0,0,0,0,0,0,0]; C.craft(t,0); assert.deepEqual([t.mat[0],t.gmat[0],t.gmat[1]],[5,2,1]); C.craft(t,0); assert.deepEqual([t.mat[0],t.mat[1]],[0,1]); t.mat[0]=3; C.craft(t,0); assert.deepEqual([t.mat[0],t.gmat[0],t.gmat[1]],[0,0,2]);
  const z=C.newGame(true); assert.deepEqual([z.coin,z.gcoin,z.packs.Basic,z.gpacks.Basic,z.again],[0,50,undefined,1,1]); assert(z.cards.every(c=>c.g)); }
// --- chợ nguyên liệu khớp lệnh, bán một phần, phí; đấu giá, thuế
{ const t=C.newGame(); t.coin=1000; const rows=[{id:7,unit:2,left:3},{id:9,unit:2,left:4},{id:8,unit:5,left:10}]; assert.deepEqual(C.matchMat(rows,8),{takes:[[7,3,0],[9,4,0],[8,10,9]],total:19,got:8}); T(()=>C.buyMat(t,1,8,18,rows),'tổng mới là 19'); assert.equal(t.coin,1000); assert.equal(C.buyMat(t,1,8,19,rows).total,19); assert.deepEqual([t.coin,t.mat[1]],[981,8]); T(()=>C.buyMat(t,1,18,999,rows),'chỉ còn 17'); T(()=>C.buyMat(t,1,1,999,null),'hết');
  t.mat[2]=100; const m=C.listMat(t,2,100,3); C.filled(t,m.lid,93); assert.equal(t.coin,981+20); C.filled(t,m.lid,90); assert.equal(t.coin,981+29,'phí 5% của 30 là 1'); assert.equal(t.orders[0].left,90); C.expired(t,m.lid); assert.equal(t.mat[2],90); const m2=C.listMat(t,2,90,1); C.filled(t,m2.lid,0); assert(!t.market.length&&t.orders[0].status==='sold'); t.mat[2]=1; C.unlist(t,C.listMat(t,2,1,9999).lid);
  assert.equal(C.netAuction(t,455),410); const S={id:t.seq++,pid:'SGP-MID',r:4,b:90,u:0,k:1}; t.cards.push(S); T(()=>C.list(t,S.id,399),'từ 400'); T(()=>C.auction(t,S.id,500),'Chỉ thẻ'); C.list(t,S.id,400); C.expired(t,t.market[0].lid,'cancel'); S.r=5; T(()=>C.list(t,S.id,399),'từ 400'); for(const x of [6,7]){S.r=x; T(()=>C.list(t,S.id,5000),'Đấu giá'); C.unlist(t,C.auction(t,S.id,600).lid);} S.r=4; t.orders.splice(0,2); assert.equal(t.orders[0].status,'cancel');
  const L={id:t.seq++,pid:'LEG-xb',r:4,b:94,u:2,k:5}; t.cards.push(L); const au=C.auction(t,L.id,100); T(()=>C.decompose(t,L.id)); const c0=t.coin; C.sold(t,au.lid,455); assert.equal(t.coin,c0+410); assert(!t.cards.includes(L)); assert.equal(t.orders[0].net,410);
  t.coin=1000; const A={id:3,start:100,bid:0}; T(()=>C.bid(t,99,A),'từ 100'); C.bid(t,100,A); assert.deepEqual([t.coin,C.held(t),C.assets(t).coin],[900,100,1000]); T(()=>C.bid(t,149,{...A,bid:100}),'từ 150'); T(()=>C.bid(t,500,{...A,lead:true}),'cao nhất'); T(()=>C.bid(t,500,{...A,mine:true}),'của bạn'); T(()=>C.bid(t,500,null),'kết thúc'); C.outbid(t,3,100,{pid:'LEG-xb',r:4,u:2}); assert.deepEqual([t.coin,C.held(t)],[1000,0]); C.bid(t,300,{...A,bid:250}); C.won(t,3,300,{pid:'LEG-xb',r:4,b:94,u:2,k:5}); assert.deepEqual([t.coin,C.held(t),t.cards.at(-1).u],[700,0,2]); }
// nhiệm vụ ngày, cử người thi đấu, tổng tài sản, trang cá nhân
{ const t=C.newGame(), next=()=>C.catchUp(t,new Date(Date.parse(t.date)+864e5).toISOString().slice(0,10)); t.coin=1e5;
  T(()=>C.claim(t,'buy'),'chưa xong'); T(()=>C.claim(t,'constructor')); C.buyMat(t,0,1,9,[{id:1,unit:2,left:1}]); T(()=>C.claim(t,'buy'),'chưa xong');
  C.buy(t,cardOf()); let b=t.coin; assert.equal(C.claim(t,'buy'),5); assert.equal(t.coin,b+5); T(()=>C.claim(t,'buy'),'Đã nhận');
  T(()=>C.claim(t,'sell'),'chưa xong'); {const f=t.cards.find(c=>C.free(t,c)); T(()=>C.list(t,f.id,0),'Giá phải'); C.list(t,f.id,C.minPrice(t,f));} assert.equal(C.claim(t,'sell'),5,'đăng bán là nhận'); T(()=>C.claim(t,'sell'),'Đã nhận'); next(); assert(!C.daily(t).buy&&!C.daily(t).sell,'ngày mới làm lại');
  for(let i=0;i<200;i++){next(); const R=C.daily(t).rounds; assert.equal(R.length,4); assert.equal(R.filter(r=>r.team).length,1); for(const r of R) assert(r.n>=1&&r.n<=5&&r.min>=50&&r.min<=110&&(!r.team||r.n===5));}
  { const a=C.newGame(), b=C.newGame(), seen=new Set(); for(let i=0;i<60;i++){a.dq=b.dq=null; assert.deepEqual(C.daily(a).rounds,C.daily(b).rounds,'cùng ngày cùng đề'); seen.add(JSON.stringify(a.dq.rounds)); a.date=b.date=new Date(Date.parse(a.date)+864e5).toISOString().slice(0,10);} assert(seen.size>55,'mỗi ngày một đề'); }
  const R=C.daily(t).rounds; R[0]={min:90,n:2}; R[1]={min:90,n:1}; assert.equal(C.roundPay(t,R[0]),54,'ví dụ đề bài: 90 × 2 × 3/10');
  t.cards=t.cards.filter(c=>C.inSquad(t,c)); const add=(pid,b)=>{const c={id:t.seq++,pid,r:4,b,u:0};t.cards.push(c);return c.id}, x=add('SGP-SUP',95), y=add('SGP-SUP',94), z=add('FPT-SUP',95), w=add('SGP-ADL',50);
  T(()=>C.send(t,0,[x]),'đúng 2'); T(()=>C.send(t,0,[x,y]),'Mỗi tuyển thủ'); T(()=>C.send(t,0,[x,w]),'không đạt'); b=t.coin; assert.equal(C.send(t,0,[x,z]),54); assert.equal(t.coin,b+54); T(()=>C.send(t,0,[x,z]),'đấu xong');
  T(()=>C.send(t,1,[x]),'đã ra sân'); C.send(t,1,[y]); R[2]={min:C.team(t).ovr+.1,n:5,team:true}; T(()=>C.send(t,2),'chưa đạt'); R[2].min=C.team(t).ovr; C.send(t,2); next(); assert.equal(C.daily(t).used.length,0);
  const a=C.assets(t); assert.equal(a.total,a.coin+a.cards+a.mats); assert.equal(C.cardVal(t,{pid:'SGP-SUP',r:4,u:2}),150); assert.equal(C.cardVal(t,{pid:'LEG-bang',r:4,u:0}),C.CFG0.packs.Legend.price); assert.equal(C.cardVal(t,{pid:'LEG-bang',r:6,u:0}),C.CFG0.packs.Legend.price+700-75);
  t.mat[3]=5; const m0=C.assets(t).mats; C.listMat(t,3,5,8); assert.equal(C.assets(t).mats,m0,'đang niêm yết vẫn là tài sản');
  C.setShow(t,0,x); C.setShow(t,3,x); assert.deepEqual(C.showcase(t).map(c=>c?.id),[undefined,undefined,undefined,x,undefined]); C.decompose(t,x); assert(C.showcase(t).every(c=>!c)); T(()=>C.setShow(t,5,y)); }
// Đấu trường: ba đội 5 + 1, thắng ít nhất 2 kèo thì +10 Coin và đổi hạng, 5 lượt/ngày, mỗi đối thủ một lần/ngày
{ const t=C.newGame(), day=()=>C.catchUp(t,new Date(Date.parse(t.date)+864e5).toISOString().slice(0,10)), go=f=>C.fight(t,f,C.quote(t,f).key);
  const foe=(rank,b,n=rank)=>({n,name:'nguoi'+n,rank,ovr:b,teams:[0,1,2].map(i=>C.SIX.map((l,j)=>({id:j+1,pid:'SGP-'+l,r:2,b,u:0,k:1})))});
  fillArena(t); assert.equal(C.defense(t),null); assert.equal(C.arenaMiss(t)[1],'Đội 2 thiếu cả 6 thẻ'); T(()=>go(foe(9,70)),'Xếp đủ ba đội'); T(()=>C.fight(t,foe(9,70),''),'Đội 1 thiếu Coach');
  const add=(l,r,b,i)=>{const P=DATA.players.filter(p=>p.lane===l),c={id:t.seq++,pid:P[i%P.length].id,r,b,u:0,k:1};t.cards.push(c);return c.id}; t.cards=[]; for(let i=0;i<4;i++) for(const l of C.SIX) add(l,2,70+i,i);
  const A=C.arena(t); fillArena(t); assert.deepEqual(C.arenaMiss(t),[]); assert.equal(C.arenaMiss(t,'def').length,3,'xếp đội tấn công không đụng đội phòng thủ');
  const d=C.defense(t); assert.deepEqual(d.teams.map(x=>C.teamOf(t,x).ovr),[0,1,2].map(n=>C.teamOf(t,C.arenaCards(t,'atk',n)).ovr),'chưa xếp phòng thủ thì dùng đội tấn công, bản chụp giữ đúng OVR');
  const all=A.atk.flatMap(x=>Object.values(x)); assert.equal(new Set(all).size,18,'mỗi thẻ một đội'); const o=[0,1,2].map(n=>C.teamOf(t,C.arenaCards(t,'atk',n)).ovr); assert(o[0]>=o[1]&&o[1]>=o[2]);
  C.copyArena(t); const d0=JSON.stringify(A.def), a=A.atk[0].MID, b=A.atk[1].MID; C.setArena(t,'atk',0,b); assert.equal(A.atk[1].MID,a,'đổi thẻ giữa hai đội'); C.swapArena(t,'atk',0,2); assert.equal(A.atk[2].MID,b); assert.equal(JSON.stringify(A.def),d0,'đội phòng thủ giữ nguyên');
  const set=k=>{ for(const [n,d] of k.entries()) for(const id of Object.values(A.atk[n])) t.cards.find(x=>x.id===id).b=d>0?200:10; };
  assert.deepEqual([1000,12,3].map(n=>C.arenaSpan(t,n)),[[900,1100],[7,17],[1,8]]); A.rank=1000; T(()=>C.quote(t,foe(899,70)),'từ hạng 900 đến 1100'); T(()=>C.quote(t,foe(1000,70))); T(()=>C.quote(t,foe(1101,70))); T(()=>C.quote(t,null));
  const rows=Array.from({length:201},(_,i)=>({n:900+i,rank:900+i})).filter(x=>x.rank!==1000), pf=(...a)=>C.pickFoes(...a).map(x=>x.rank); assert.deepEqual(pf(rows,1000),[900,950,999,1001,1100]); assert.deepEqual(pf(rows.slice(0,100),1000),[900,925,950,974,999]); assert.deepEqual(pf([2,3,4,5,6].map(n=>({n,rank:n})),1),[2,3,4,5,6]); assert.deepEqual(pf([{n:1,rank:1},{n:3,rank:3}],2),[1,3]);
  let c=t.coin; set([1,1,-1]); const old=C.quote(t,foe(900,70)); C.swapArena(t,'atk',1,2); T(()=>C.fight(t,foe(900,70),old.key),'Kèo đã thay đổi'); assert.equal(C.quote(t,{n:900,name:'x',rank:900}).key,C.quote(t,foe(900,70)).key,'kèo không cần và không lộ đội đối thủ'); assert.equal(C.prizeLeft(t),5,'kèo đổi thì chưa trừ lượt'); assert.equal(t.coin,c);
  let r=go(foe(900,70)); assert.equal(r.res,'win'); assert.deepEqual([A.rank,r.from,r.to,r.n,r.name],[900,1000,900,900,'nguoi900']); assert.equal(t.coin,c+10); assert.equal(C.prizeLeft(t),4); assert(r.m.every(x=>x.p.length===6&&x.q.length===6));
  c=t.coin; set([1,-1,-1]); r=go(foe(850,70)); assert.equal(r.res,'lose'); assert.equal(A.rank,900); assert.equal(t.coin,c); r=go(foe(840,70,850)); assert.deepEqual([r.res,r.first],['lose',false],'gặp lại thì không tính tỷ lệ thắng'); assert.equal(C.prizeLeft(t),4,'chỉ trận thắng mới hết lượt thưởng');
  { const x=foe(860,70); x.teams[0]=C.arenaCards(t,'atk',0).map((c,j)=>({...c,id:j+1})); x.teams[1]=C.arenaCards(t,'atk',1).map((c,j)=>({...c,id:j+1})); r=go(x); assert.equal(r.res,'draw','hai kèo bằng nhau là hòa'); assert.equal(A.rank,900); assert.equal(t.coin,c); }
  set([1,1,1]); A.rank=3; go(foe(1,70)); assert.equal(A.rank,1); c=t.coin; r=go(foe(3,70,77)); assert.deepEqual([r.res,r.from,r.to,A.rank,t.coin],['win',1,1,1,c+10],'thắng người dưới: có Coin, giữ hạng'); for(let i=0;i<40;i++) r=go(foe(3,70,77)); assert.equal(C.prizeLeft(t),0); assert.deepEqual([r.res,r.pay,r.first],['win',0,false]); assert.equal(t.coin,c+30,'đúng 5 trận thắng có thưởng, đấu quá 30 trận cũng không nhận lại'); A.rank=3; r=go(foe(2,70,88)); assert.deepEqual([r.pay,r.to],[0,2],'hết thưởng vẫn lên hạng'); A.rank=450; day(); assert.equal(C.prizeLeft(t),5); assert.equal(A.rank,450,'sang ngày giữ hạng'); assert.equal(A.log.length,30,'lịch sử còn');
  t.cards=t.cards.filter(x=>x.id!==A.atk[2].COA); T(()=>go(foe(440,70)),'Đội 3 thiếu Coach'); assert.equal(C.prizeLeft(t),5); for(let i=0;i<40;i++) A.log.push({day:-1}); fillArena(t); go(foe(440,1)); assert.equal(A.log.length,30); }
// --- dò gian lận
{ const { scan } = await import('../functions/_lib/fraud.js'), acc=new Map([[1,{created:0}],[2,{created:0}],[3,{created:0,gone:'x'}],[4,{created:90000}],[5,{created:0}]]), tr=(seller,buyer,price,o={})=>({id:1,kind:'chợ',seller,buyer,price,at:100000,pid:'SGP-MID',r:1,u:0,...o}), nl=(seller,buyer,price,mat,n)=>({id:1,kind:'nl',seller,buyer,price,at:100000,mat,n});
  assert.equal(scan([tr(1,2,8),tr(2,1,20),tr(1,5,20,{r:2}),tr(5,2,400,{r:4}),tr(1,2,1100,{pid:'LEG-xb',r:4}),tr(1,2,90,{r:3})],acc).length,0,'giá thường thì không báo');
  let z=scan([nl(1,3,2040,2,51)],acc); assert.equal(z.length,1); assert.equal(z[0].key,'3>1'); assert(z[0].score>=60,'dồn Coin từ tài khoản đã xóa'); z=scan(Array.from({length:12},()=>tr(3,1,8,{r:3})),acc); assert.equal(z[0].key,'3>1','bán rẻ: người bán là người đưa'); assert(z[0].cheap===624&&z[0].score>=60);
  z=scan([tr(1,4,2077,{r:3})],acc); assert(z[0].score>=60&&z[0].reasons.some(x=>x.includes('3 giờ đầu'))); assert.equal(scan([tr(1,2,9000,{r:4,pid:'LEG-xb',kind:'đấu giá',bids:6})],acc).length,0,'nhiều người trả giá thì là giá thật'); assert(scan([tr(1,2,9000,{r:4,pid:'LEG-xb',kind:'đấu giá',bids:1})],acc).length===1); }
// --- lệnh gửi lên máy chủ: tham số bậy phải bị chặn và không làm hỏng tiến trình
{ const t=C.newGame(), A=globalThis.Acts; t.coin=500; t.mat=[50,20,5,0,0,0,0,0]; const go=(a,...v)=>A[a](t,...v,null), snap=()=>JSON.stringify(t);
  const evil=[['open','__proto__'],['open','constructor'],['open','Basic',null].slice(0,1),['open','Region','S26'],['open','Region'],['open','Position','X'],['open',null],['squad',[1.5]],['squad','1'],['squad',[999999]],['up',1,0],['up',1,-1],['up',1,1e9],['up','1',1],['evolve',[1,1,1]],['evolve',null],['dec',['x']],['dec',[t.squad.DSL]],
    ['craft',0,-1],['craft',0,.5],['craft',7,1],['craft',-1,1],['craft','__proto__',1],['qs',-5],['lock',12345],['shop',0,-10],['shop',0,1.5],['shop',5,1],['shop',0,99],['buy','x'],['buy',-1],['buy',{lid:1,price:0,pid:'SGP-MID',r:7}],['buyMat',0,1,99,[{id:1,unit:0,left:9}]],['buyMat',0,-1,99],['buyMat',0,1],['bid',1,500,{id:1,bid:0,start:1}],['bid',1,-5],['auction',t.squad.DSL,50],['auction',1,NaN],['up',99999,1,1],['list',t.squad.DSL,5],['list',1,NaN],['list',1,-3],['listMat',9,1,1],['listMat',0,-5,5],['listMat',0,5,-5],['listMat',0,1e9,1],['listMat','__proto__',1,1],
    ['pred','__proto__','a'],['pred',{},'a'],['pred','2020-01-01|a|b','a'],['claim','__proto__'],['claim','buy'],['send',99,[]],['send',-1,[]],['arteams','atk',[{},{}]],['arteams','x',[{},{},{}]],['arteams','atk',[{DSL:t.squad.JGL},{},{}]],['arteams','atk',[{DSL:t.squad.DSL},{DSL:t.squad.DSL},{}]],['arset','atk',3,1],['arset','__proto__',0,1],['fight',999,''],['fight',{rank:1,n:1,teams:[]},'x'],['fight',1,'x'],['fight',1000,null],
    ['show',[1,1]],['show',['x']],['show',[1,2,3,4,5,6]],['name',{}],['redeem',{}],['redeem','TUNGHOAMI']];
  for(const [a,...v] of evil){ const b=snap(); let e; try{ go(a,...v) }catch(x){ e=x } assert(e,`phải chặn ${a} ${JSON.stringify(v)}`); assert(e.rule||a==='evolve',`${a} ${JSON.stringify(v)}: ${e.message}`); const s=JSON.parse(snap()), o=JSON.parse(b); for(const k of ['coin','mat','cards','packs','squad']) assert.deepEqual(s[k],o[k],a+' đổi '+k); }
  assert.equal(go('open','Basic').length,3); go('squad',[t.squad.DSL]); go('craft',0,2); assert.equal(t.mat[0],40); go('name','  Ab\u202e<b> '); assert.equal(t.name,'Ab<b>'); go('show',[t.cards[0].id,null,null,null,null]);
  const c=t.coin; go('shop',0,3); assert.equal(t.coin,c-6); assert(Number.isInteger(t.coin)&&t.mat.every(Number.isInteger)); const z=C.tidy(JSON.parse(JSON.stringify({...t,cfg:undefined}))); assert.equal(z.coin,t.coin); assert.equal(z.cfg.packV,C.CFG0.packV); }
// dự đoán qua lệnh: khóa giờ, đúng đội, trả thưởng đúng một lần
{ const t=C.newGame(), A=globalThis.Acts, d=C.vnDate(Date.now()+864e5), base={syncedAt:'',tournaments:[{id:1,name:'T'}],teams:[],games:[],matches:[],upcoming:[{tid:1,date:d,time:'18:00',t1:'SGP',t2:'FPT',bo:5}]}, k=`${d}|SGP|FPT`, h=Object.keys(DATA.heroes).slice(0,6);
  C.setLive(base); T(()=>A.pred(t,k,'BOX',0,[])); T(()=>A.pred(t,k,'SGP',3,[])); T(()=>A.pred(t,k,'SGP',1,h)); T(()=>A.pred(t,k,'SGP',1,[h[0],h[0]])); T(()=>A.pred(t,k,'SGP',1,['__proto__'])); A.pred(t,k,'SGP',1,[h[0],h[1]]); assert.equal(C.unsettled(t),false);
  t.date=d; assert.equal(C.unsettled(t),true); C.setLive({...base,upcoming:[],games:[{mid:9,bp:[h[0]],rp:[]}],matches:[{id:9,tid:1,date:d,t1:'SGP',t2:'FPT',s1:3,s2:1,bo:5}]}); T(()=>A.pred(t,k,'FPT',0,[]),'bắt đầu');
  const c=t.coin; assert.equal(C.settleAll(t).length,1); assert.equal(t.coin,c+12); assert.equal(C.settleAll(t).length,0); assert.equal(C.unsettled(t),false); C.setLive({...base,upcoming:[]}); }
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
// thu nhập Thi đấu mỗi ngày theo trình độ kho thẻ (đi lần lượt từ vòng khó xuống, dùng gợi ý)
for(const [n,r,k] of [['tân thủ',0,3],['kho B, 15 thẻ',2,10],['kho A, 25 thẻ',3,20],['kho S, 40 thẻ',4,35]]){let sum=0,win=0;const D0=400;for(let i=0;i<D0;i++){const t=C.newGame();const P=DATA.players.filter(p=>p.lane!=='COA');for(let j=0;j<k;j++)t.cards.push({id:t.seq++,pid:P[Math.floor(Math.random()*P.length)].id,r,b:C.lo(r)+2,u:0});for(const l of C.LANES){const c=t.cards.filter(c=>C.player(c.pid).lane===l).sort((a,b)=>b.b-a.b)[0];C.setSquad(t,c.id)}
  const R=C.daily(t).rounds;for(const i of [3,2,1,0])if(C.canSend(t,R[i])){sum+=C.send(t,i,C.suggest(t,R[i]).map(c=>c.id));win++}}console.log('Thi đấu,',n+':',(win/D0).toFixed(1),'vòng/ngày,',(sum/D0).toFixed(0),'Coin/ngày')}
const cs={}; let hit2=0,n=0; for(const m of L.played.filter(m=>m.picks.length)){const t=Object.keys(cs).sort((a,b)=>cs[b]-cs[a]).slice(0,5); if(t.length==5){hit2+=t.filter(x=>m.picks.includes(x)).length;n++} for(const x of m.picks)cs[x]=(cs[x]||0)+1}
console.log(`Luôn chọn 5 tướng phổ biến nhất: trúng ${(hit2/n/5*100).toFixed(0)}%, ${(2*hit2/n).toFixed(1)} Coin/trận`);
