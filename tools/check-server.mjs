// Thử máy chủ thật ở máy: chạy wrangler pages dev cổng 8788, rồi node tools/check-server.mjs. Mua trùng, hủy và mua cùng lúc, hết hạn, đổi hạng cùng lúc, xóa tài khoản. Xóa sạch chợ và bảng xếp hạng ở database trên máy
import {execFileSync as x} from 'node:child_process'; import c from 'node:crypto'; import assert from 'node:assert';
import fs from 'node:fs'; import { filler } from './fill.mjs'; import vm from 'node:vm'; for(const f of ['data.js','core.js','act.js']) vm.runInThisContext(fs.readFileSync(new URL('../site/'+f,import.meta.url),'utf8'));
const W='E:/Claude/Extension/wrangler/node_modules/wrangler/bin/wrangler.js', q=s=>JSON.parse(x(process.execPath,[W,'d1','execute','atg-esports-card','--local','--json','--command',s],{cwd:new URL('..',import.meta.url),encoding:'utf8',env:{...process.env,WRANGLER_HIDE_BANNER:'true'}}))[0].results;
const h=t=>c.createHash('sha256').update(t).digest('base64url'), U='http://localhost:8788', N=[901,902,903,904];
const fillArena=filler(Core); const lanes=Core.SIX, mk=(b,coin)=>{const st=Core.newGame(); st.coin=coin; for(let i=0;i<4;i++) for(const l of lanes){const P=DATA.players.filter(p=>p.lane===l); st.cards.push({id:st.seq++,pid:P[i].id,r:2,b,u:0,k:5});} for(let i=0;i<6;i++) st.cards.push({id:st.seq++,pid:'SGP-MID',r:1,b:60+i%5,u:0,k:9}); st.cards.push({id:st.seq++,pid:'LEG-xb',r:4,b:94,u:0,k:3}); st.mat[0]=50; const {cfg,...z}=st; return JSON.stringify(z).replace(/'/g,"''")};
q(['offers','ladder'].map(t=>`DELETE FROM ${t}`).join(';')+';'+N.map((u,i)=>`DELETE FROM games WHERE uid=${u};DELETE FROM accounts WHERE id=${u};DELETE FROM logins WHERE uid=${u};INSERT INTO accounts(id,uname,atg,created) VALUES(${u},'t${u}','a${u}',1);INSERT INTO logins(hash,uid,exp) VALUES('${h('s'+u)}',${u},9999999999);INSERT INTO games(uid,ver,data,at) VALUES(${u},1,'${mk([75,70,72,78][i],1000)}',1)`).join(';'));
const get=(u,p)=>fetch(U+p,{headers:{cookie:'__Host-sid=s'+u}}).then(r=>r.json()), go=(u,a,...v)=>fetch(U+'/api/play',{method:'POST',headers:{origin:U,'content-type':'application/json',cookie:'__Host-sid=s'+u},body:JSON.stringify({a,v})}).then(r=>r.json());
const [A,B,D,E]=N, coin=async u=>(await get(u,'/api/play')).st.coin, C1=async u=>(await get(u,'/api/play')).st.cards.filter(x=>x.pid==='SGP-MID'&&x.r===1);
const sum=async()=>{let n=0,k=0;for(const u of [A,B,D]){const s=(await get(u,'/api/play')).st;n+=s.coin;k+=s.cards.length}return[n,k]};
const s0=await sum(), one=(await C1(A))[0];
let r=await go(A,'list',one.id,40); assert(!r.error,r.error); assert.equal(r.st.market[0].on,1);
await new Promise(r=>setTimeout(r,4100)); let m=await get(B,'/api/market'); const t=m.list.find(o=>o.pid==='SGP-MID'); assert(t&&t.b===one.b&&t.price===40&&t.seller==='t901'); assert.equal((await get(A,'/api/market')).list.length,0,'không thấy tin mình');
assert.match((await go(A,'buy',t.lid)).error,/tin của bạn/); assert.match((await go(B,'buy',999)).error,/không còn/); assert.match((await go(B,'buy',{price:0})).error,/không còn|không hợp lệ/); 
// mua cùng lúc
const race=await Promise.all([go(B,'buy',t.lid),go(D,'buy',t.lid),go(B,'buy',t.lid),go(D,'buy',t.lid)]); assert.equal(race.filter(x=>!x.error).length,1,JSON.stringify(race.map(x=>x.error||'ok')));
const g=await get(A,'/api/play'); assert.equal(g.sold.length,1); assert.equal(g.st.coin,1038,'40 trừ phí 2'); assert(!g.st.cards.some(x=>x.id===one.id)); assert.equal((await get(A,'/api/play')).st.coin,1038,'không trả hai lần');
const s1=await sum(); assert.deepEqual([s1[0]-s0[0],s1[1]-s0[1]],[-2,0],'chỉ mất phí chợ, số thẻ giữ nguyên');
// hủy và mua cùng lúc, nhiều vòng
for(let i=0;i<6;i++){ const k=(await C1(A)).find(Boolean)||(await C1(B))[0]; const b0=await sum(); const l=await go(A,'list',k.id,30); assert(!l.error,l.error); const lid=l.st.market[0].lid, id=q('SELECT max(id) i FROM offers')[0].i;
  const z=i%2?(await Promise.all([go(B,'buy',id),go(A,'unlist',lid)])).reverse():await Promise.all([go(A,'unlist',lid),go(B,'buy',id)]); const b1=await sum(); assert.equal(b1[1],b0[1],'không nhân đôi, không mất thẻ'); assert.equal(b0[0]-b1[0],z[1].error?0:1); process.stdout.write(z[1].error?'huy ':'mua '); }
// nguyên liệu + hết hạn
await go(A,'listMat',0,10,2); q('UPDATE offers SET end=1 WHERE status=0'); r=await get(A,'/api/play'); assert.equal(r.st.mat[0],50); assert.equal(r.st.orders[0].status,'expired'); assert.equal(q('SELECT count(*) n FROM offers WHERE status=0')[0].n,0);
await go(A,'listMat',0,10,2); const id2=q('SELECT max(id) i FROM offers')[0].i; r=await go(B,'buy',id2); assert.equal(r.st.mat[0],60); assert.equal((await get(A,'/api/play')).st.mat[0],40);
assert.match((await go(A,'listMat',0,1,9999)).error,/Giá phải/);
// thẻ S trở lên: phải đợi giờ mở bán
{ const l=(await get(A,'/api/play')).st.cards.find(x=>x.pid==='LEG-xb'), z=await go(A,'list',l.id,300); assert(!z.error,z.error); const o=q('SELECT id,opens FROM offers ORDER BY id DESC LIMIT 1')[0], t0=Date.now()/1000; assert(o.opens>=t0+3590); assert.match((await go(B,'buy',o.id)).error,/chưa tới giờ/); q('UPDATE offers SET opens=1 WHERE id='+o.id); const y=await go(B,'buy',o.id); assert(!y.error,y.error); assert.equal(y.res.b,94); assert.equal((await get(A,'/api/play')).sold.length,1); }
// đấu trường
const fill=async u=>{const s=(await get(u,'/api/play')).st; s.cfg=Core.CFG0; fillArena(s); const z=await go(u,'arteams','atk',s.arena.atk); assert(!z.error,z.error)}; await Promise.all(N.map(fill));
const L=()=>q('SELECT uid,rank,name FROM ladder ORDER BY rank'); let l=L(); assert.deepEqual(l.map(x=>x.rank),[1,2,3,4],JSON.stringify(l)); console.log('\n',JSON.stringify(l));
const last=l[3].uid, ar=await get(last,'/api/arena'); assert.equal(ar.rank,4); assert.equal(ar.foes.length,3); assert.equal(ar.total,4); assert(!/pid|ovr|teams|def/.test(JSON.stringify(ar)),'không lộ đội hình, OVR đối thủ');
const quote=async(u,at)=>{const a=await get(u,'/api/arena'),s=(await get(u,'/api/play')).st; s.cfg=Core.CFG0; s.arena.rank=a.rank; return Core.quote(s,a.foes.find(f=>f.rank===at)).key};
assert.match((await go(last,'fight',1,'bay')).error,/Kèo/); assert.match((await go(last,'fight',4,'x')).error,/Chỉ thách/); assert.match((await go(last,'fight',99,'x')).error,/Chỉ thách/);
// ép người hạng cuối mạnh nhất, đấu
q(`UPDATE games SET data=replace(data,'"b":7','"b":9') WHERE uid=${last}`); const k1=await quote(last,1), rr=await Promise.all([go(last,'fight',1,k1),go(last,'fight',1,k1)]); assert.equal(rr.filter(x=>!x.error).length,1,'một trận chỉ tính một lần'); const w=rr.find(x=>!x.error); assert.equal(w.res.res,'win'); assert.equal(w.res.to,1); l=L(); { const z=q('SELECT uid,win,play FROM ladder WHERE play>0'); assert.deepEqual(z.map(x=>[x.win,x.play]).sort(),[[0,1],[1,1]],'tính trận cho cả hai bên'); assert.equal(z.find(x=>x.win).uid,last); const c=(await get(last,'/api/play')).st.arena.atk[0].MID; assert.match((await go(last,'list',c,20)).error,/đấu trường/); assert.match((await go(last,'dec',[c])).error,/phân rã/); assert.match((await go(last,'qs',c)).error,/không bán/); } assert.equal(l[0].uid,last); assert.deepEqual(l.map(x=>x.rank),[1,2,3,4]);
{ const k=await quote(last,2), z=await go(last,'fight',2,k); assert.equal(z.res.res,'win'); assert.deepEqual([z.res.from,z.res.to],[1,1]); assert.deepEqual(L(),l,'thắng người dưới thì bảng giữ nguyên'); }
// hai người cùng thách đấu một hạng
q(`UPDATE games SET data=replace(data,'"b":7','"b":9') WHERE uid IN (${l[2].uid},${l[3].uid})`); const [p,o]=[l[2].uid,l[3].uid], [kp,ko]=[await quote(p,2),await quote(o,2)]; const f2=await Promise.all([go(p,'fight',2,kp),go(o,'fight',2,ko)]); l=L(); assert.deepEqual(l.map(x=>x.rank),[1,2,3,4],JSON.stringify(l)); assert.equal(new Set(l.map(x=>x.uid)).size,4); console.log(f2.map(x=>x.error||x.res.res));
// xóa tài khoản
const del=l[1].uid; await go(del,'listMat',0,1,1); await fetch(U+'/api/auth/account',{method:'DELETE',headers:{origin:U,'content-type':'application/json',cookie:'__Host-sid=s'+del},body:'{}'}); assert.deepEqual(L().map(x=>x.rank),[1,2,3]); assert.equal(q('SELECT count(*) n FROM offers WHERE status=0')[0].n,0);
console.log('P2P OK');
