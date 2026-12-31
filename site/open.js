// Màn mở thẻ: hầm neon chứa Pack → chớp sáng → sân khấu. Thẻ hạng A trở lên (hoặc VIP) đi qua cổng đá và hầm năng lượng, hé dần khu vực, vị trí, CLB.
// Máy không có tăng tốc phần cứng thì cảnh nền là phim dựng sẵn từ chính cảnh này (film.js), kịch bản và lớp HTML dùng chung.
// Cảnh nền vẽ bằng Three.js, nhịp phim bằng GSAP (site/lib/fx.js); Pack và thẻ là HTML bám theo một điểm trong cảnh 3D nên chữ luôn nét.
import * as T from './lib/fx.js?v=dev';
import { filmWorld, wanted, warpTo, warm, SLOW } from './film.js?v=dev';
import { sfx, stop, wake, hush, prepare, isMuted, setMuted, music, song } from './sound.js?v=dev';
const { gsap } = T, V = (x, y, z) => new T.Vector3(x, y, z), HIGH = 3, CARD_H = 4.6, HERO = V(0, 3.3, -3), PACK = V(0, 2.4, -8.6), END = -60, CY0 = 2.6;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const FONT = 'Barlow,"Be Vietnam Pro",sans-serif';
let el, w, S, tl, raf;

/* ---------- cảnh 3D ---------- */
function canvas(wd, h, draw) { const c = document.createElement('canvas'); c.width = wd; c.height = h; draw?.(c.getContext('2d'), wd, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const flat = (color, o = {}) => new T.MeshBasicMaterial({ color, side: T.DoubleSide, ...o });
const glow = (color, k = 2.2) => { const m = flat(color); m.userData.k = k; m.color.multiplyScalar(k); return m; };
const tint = (m, c) => m.color.set(c).multiplyScalar(m.userData.k || 1);
function bar(g, a, b, mat, t = .06) { const m = new T.Mesh(new T.BoxGeometry(t, t, a.distanceTo(b)), mat); m.position.copy(a).lerp(b, .5); m.lookAt(b); g.add(m); return m; }
function quad(g, p, mat) { // p: 4 góc trái-trên, phải-trên, trái-dưới, phải-dưới theo mắt người xem
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p.flatMap(v => [v.x, v.y, v.z]), 3)); b.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); b.setIndex([0, 2, 1, 2, 3, 1]);
  const m = new T.Mesh(b, mat); g.add(m); return m;
}
// Sàn bóng: bản lật ngược của cảnh nằm dưới một mặt sàn hơi trong
const mirrors = [], mirror = (g, src) => { const c = src.clone(); c.scale.y = -1; g.add(c); mirrors.push(c); };

// Hạt tính hoàn toàn trên GPU. kind: 0 tia pháo, 1 lửa, 2 khói, 3 kim tuyến
function parts(kind, list, { g = 0, period = 0, tail = .07 } = {}) {
  const line = kind === 0, n = line ? 2 : 1, A = { position: [], aV: [], aI: [], aC: [], aE: [] };
  for (const q of list) for (let e = 0; e < n; e++) { A.position.push(...q.p); A.aV.push(...q.v); A.aI.push(q.d || 0, q.l, q.s || 1, Math.random()); A.aC.push(...new T.Color(q.c || '#fff').toArray()); A.aE.push(e); }
  const b = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['aV', 3], ['aI', 4], ['aC', 3], ['aE', 1]]) b.setAttribute(k, new T.Float32BufferAttribute(A[k], s));
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: kind < 2 ? T.AdditiveBlending : 1,
    uniforms: { uT: { value: -1 }, uG: { value: g }, uP: { value: period }, uTail: { value: tail }, uH: { value: 800 }, uOn: { value: 1 }, uC: { value: new T.Color('#fff') } },
    vertexShader: `attribute vec3 aV,aC;attribute vec4 aI;attribute float aE;uniform float uT,uG,uP,uTail,uH;uniform vec3 uC;varying float vA,vR;varying vec3 vC;
void main(){float t=uT-aI.x;if(uP>0.&&t>0.)t=mod(t,uP);float k=t/aI.y;float s=max(0.,t-aE*uTail);
vec3 p=position+aV*${kind === 3 ? '(1.-exp(-s*1.6))/1.6' : kind === 0 ? 's' : '(1.-exp(-s*2.4))/2.4'};p.y+=.5*uG*s*s;${kind === 3 ? 'p.y=position.y+aV.y*(1.-exp(-s*1.6))/1.6-s*1.1;p.x+=sin(s*3.+aI.w*20.)*.25;' : ''}
vA=(t<=0.||k>=1.)?0.:${kind === 0 ? '(1.-k)*(1.-aE)' : kind === 1 ? '1.-k' : kind === 2 ? 'sin(k*3.14)*.3' : 'smoothstep(1.,.8,k)'};vR=${kind === 1 ? 'k' : 's*4.+aI.w*6.'};vC=aC*uC;
vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=vA<=0.?0.:aI.z*${kind === 1 ? '(.6+k*1.6)' : '1.'}*uH/max(.6,-m.z);}`,
    fragmentShader: line ? 'uniform float uOn;varying float vA;varying vec3 vC;void main(){gl_FragColor=vec4(vC*2.4,vA*uOn);}'
      : kind === 3 ? 'uniform float uOn;varying float vA,vR;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float c=cos(vR),s=sin(vR);q=mat2(c,-s,s,c)*q;q.y/=max(.15,abs(cos(vR*1.7)));if(abs(q.x)>.17||abs(q.y)>.32)discard;gl_FragColor=vec4(vC*(.6+.6*abs(cos(vR*1.7))),vA*uOn);}'
        : kind === 1 ? 'uniform float uOn;varying float vA,vR;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,r);vec3 c=mix(vec3(1.7,.95,.22),vec3(1.1,.1,.01),smoothstep(0.,.6,vR+r*.4));gl_FragColor=vec4(c,a*a*vA*uOn*.5);}'
          : 'uniform float uOn;varying float vA,vR;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC,smoothstep(1.,0.,r)*vA*uOn);}',
  });
  const o = new (line ? T.LineSegments : T.Points)(b, mat); o.frustumCulled = false; o.userData.fx = mat.uniforms; return o;
}
const R = (a, b) => a + Math.random() * (b - a);

function world(cv) {
  const r = new T.WebGLRenderer({ canvas: cv, powerPreference: 'high-performance' }); r.toneMapping = T.NeutralToneMapping; r.setClearColor(0x050507);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 200), M = {}, fx = [], add = (g, p) => { g.add(p); fx.push(p); return p; };
  const G = n => { const g = new T.Group(); g.visible = false; sc.add(g); return g; };
  const plane = (g, wd, len, z, mat, y = 0) => { const m = new T.Mesh(new T.PlaneGeometry(wd, len), mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); g.add(m); return m; };
  const floorTex = canvas(512, 512, (x, a) => { x.fillStyle = '#17181c'; x.fillRect(0, 0, a, a); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(255,255,255,${R(0, .05)})`; x.fillRect(R(0, a), R(0, a), R(10, 90), 1); } }); floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping;

  /* 1. hầm neon chứa Pack */
  const room = G(), rw = new T.Group(); room.add(rw);
  const wall = fade => canvas(1024, 512, (x, a, b) => {
    x.fillStyle = '#08090b'; x.fillRect(0, 0, a, b); const g = x.createLinearGradient(fade ? 0 : a, 0, fade ? a : 0, b * .5); g.addColorStop(0, '#fff'); g.addColorStop(.34, '#8a8a8a'); g.addColorStop(.75, '#15161a'); x.fillStyle = g; x.fillRect(0, 0, a, b);
    x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < b; i += 5) x.fillRect(0, i, a, 1.4); for (let i = 0; i < a; i += 5) x.fillRect(i, 0, 1.4, b);
  });
  const label = canvas(1024, 256, (x, a, b) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 124px ${FONT}`; x.fillText('ATG ESPORTS', a / 2, b * .36); x.font = `italic 800 62px ${FONT}`; x.fillText('C A R D   2 0 2 6', a / 2, b * .78); });
  M.wallL = flat('#fff', { map: wall(true) }); M.wallR = flat('#fff', { map: wall(false) }); M.neon = glow('#18e0a0', 2.4);
  const O = [8, 7.6], I = [2.5, 4.7], D = -9, ol = V(-O[0], O[1], 0), or = V(O[0], O[1], 0), ob = V(-O[0], .5, 0), oc = V(O[0], .5, 0), il = V(-I[0], I[1], D), ir = V(I[0], I[1], D), ib = V(-I[0], .3, D), ic = V(I[0], .3, D);
  quad(rw, [ol, il, ob, ib], M.wallL); quad(rw, [ir, or, ic, oc], M.wallR);
  quad(rw, [ol, or, il, ir], flat('#0c0d10')); for (const s of [-1, 1]) quad(rw, [V(s * 9.5, 12, .1), V(s * 40, 12, 8), V(s * 9.5, -1, .1), V(s * 40, -1, 8)], flat('#101013'));
  quad(rw, [V(-40, 26, 4), V(40, 26, 4), V(-9.5, O[1] + 1.4, .1), V(9.5, O[1] + 1.4, .1)], flat('#0e0e11'));
  for (const s of [-1, 1]) { // chữ trên hai vách
    const a = s < 0 ? ol : ir, b = s < 0 ? il : or, c = s < 0 ? ob : ic, d = s < 0 ? ib : oc, L = (u, v) => a.clone().lerp(b, u).lerp(c.clone().lerp(d, u), v).add(V(-s * .06, 0, .02));
    const u0 = s < 0 ? .3 : .22, u1 = s < 0 ? .78 : .7; quad(rw, [L(u0, .34), L(u1, .34), L(u0, .62), L(u1, .62)], flat('#c9c9c9', { map: label, transparent: true }));
  }
  const frame = (g, x, y, z, m, t) => { bar(g, V(-x, 0, z), V(-x, y, z), m, t); bar(g, V(x, 0, z), V(x, y, z), m, t); bar(g, V(-x, y, z), V(x, y, z), m, t); };
  frame(rw, 8.25, 7.85, 0, M.neon, .11); frame(rw, 2.55, 4.85, D, M.neon, .09); frame(rw, 2.05, 4.4, D - 1.2, M.neon, .06); frame(rw, 1.75, 4.1, D - 4, glow('#18e0a0', .5), .05);
  M.neon2 = rw.children.at(-1).material; quad(rw, [V(-2.5, 5, D - 9), V(2.5, 5, D - 9), V(-2.5, 0, D - 9), V(2.5, 0, D - 9)], flat('#020203'));
  mirror(room, rw); plane(room, 60, 60, -6, flat('#fff', { map: floorTex, transparent: true, opacity: .9 }));
  for (const s of [-1, 1]) bar(room, V(s * 1.9, .02, D), V(s * 6, .02, 9), M.neon, .05);
  // quầng sáng nổ sau Pack
  const burst = canvas(512, 512, (x, a) => { const c = a / 2, g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(225,238,255,.95)'); g.addColorStop(.6, 'rgba(140,180,255,.35)'); g.addColorStop(1, 'rgba(90,140,255,0)'); x.fillStyle = g; x.fillRect(0, 0, a, a); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { const q = R(0, 6.3), k = R(.012, .05); x.fillStyle = `rgba(0,0,0,${R(.1, .5)})`; x.beginPath(); x.moveTo(c + Math.cos(q) * 70, c + Math.sin(q) * 70); x.arc(c, c, c, q, q + k); x.fill(); } });
  const nova = new T.Mesh(new T.PlaneGeometry(8, 8), flat('#fff', { map: burst, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending })); nova.position.copy(PACK).add(V(0, 0, .3)); nova.scale.setScalar(.001); nova.renderOrder = 5; room.add(nova);

  /* 2. cổng đá → hầm năng lượng → xoáy sáng. Màu theo hạng thẻ: uC sáng, uB tối (dye) */
  const tun = G(), CY = CY0, dyes = { uT: { value: 0 }, uC: { value: new T.Color('#ffe15a') }, uB: { value: new T.Color('#2a1d5e') } }; M.line = glow('#ffe15a', 1.5);
  const shade = (frag, o = {}) => new T.ShaderMaterial({ uniforms: dyes, ...o, vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uT;uniform vec3 uC,uB;varying vec2 vU;varying vec3 vP;void main(){${frag}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  // vách tròn ghép ô hình thoi: mạch sáng chạy dọc hầm về phía người xem, vài ô nhấp nháy, xa dần chìm vào quầng sáng
  const tubeG = new T.CylinderGeometry(5.4, 5.4, 60.5, 72, 1, true); tubeG.rotateX(Math.PI / 2);
  const tube = new T.Mesh(tubeG, shade(`float z=vP.z,d=cameraPosition.z-z;vec2 q=vec2(vU.x*20.+z*.36,vU.x*20.-z*.36),f=abs(fract(q)-.5);float e=max(f.x,f.y),w=.012+d*.0016,h=fract(sin(dot(floor(q),vec2(12.99,78.23)))*43758.5);
float seam=smoothstep(.485-w*1.6,.5,e)*exp(-d*.02),inn=smoothstep(.5,.12,e),run=pow(max(0.,1.-abs(fract(z*.042-uT*.75)-.5)*5.),2.),neb=.5+.5*sin(vU.x*12.566+z*.12+sin(z*.2+uT*.5)*1.4);
vec3 c=mix(vec3(.007,.005,.026),uB*.26,neb*.8)*(.35+.65*inn);c+=uC*(seam*(.10+1.1*run)+step(.9,h)*inn*(.10+.14*sin(uT*5.+h*90.))+run*inn*.07);c=mix(c,uC*.16+uB*.22,smoothstep(24.,64.,d));gl_FragColor=vec4(c,1.);`, { side: T.BackSide })); tube.position.set(0, CY, END / 2 + .25); tun.add(tube);
  // xoáy sáng cuối hầm
  const vortex = new T.Mesh(new T.CircleGeometry(5.4, 64), shade(`vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x),l=log(r+.03),s=.5+.5*sin(a*3.+l*5.+uT*5.),k=.5+.5*sin(a*5.-l*8.-uT*7.);
vec3 c=uB*.5+uC*(pow(s,2.)*(.25+k*.9)*(1.15-r)+smoothstep(.09,0.,abs(r-.9))*1.2);c+=mix(uC,vec3(1.),.65)*exp(-r*r*(9.+2.*sin(uT*9.)))*3.;gl_FragColor=vec4(c,1.);`)); vortex.position.set(0, CY, END); tun.add(vortex);
  // vòng cổng xoay: khung bát giác tối, cung sáng và bốn mũi thoi
  const steel = flat('#0f0c1f'), gem = new T.RingGeometry(.24, .36, 4), gates = Array.from({ length: 9 }, (_, i) => {
    const g = new T.Group(); g.position.set(0, CY, -4 - i * 6.2); g.add(new T.Mesh(new T.RingGeometry(4.25, 5.6, 8), steel));
    for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2, m = new T.Mesh(gem, M.line), arc = new T.Mesh(new T.RingGeometry(4.02, 4.09, 14, 1, q + .2, Math.PI / 2 - .4), M.line); arc.position.z = .06; g.add(arc); m.position.set(Math.cos(q) * 4.3, Math.sin(q) * 4.3, .06); m.rotation.z = q; m.scale.x = 1.9; g.add(m); }
    tun.add(g); return g;
  });
  // cầu dẫn với mũi tên chạy
  const way = canvas(128, 256, (x, a, b) => { x.fillStyle = '#0a0815'; x.fillRect(0, 0, a, b); x.lineJoin = 'miter'; for (const [y, w, c] of [[70, 20, '#fff'], [140, 9, '#8a8a8a']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(22, y + 46); x.lineTo(a / 2, y); x.lineTo(a - 22, y + 46); x.stroke(); } }); way.wrapS = way.wrapT = T.RepeatWrapping; way.repeat.set(1, 22);
  M.way = flat('#ffe15a', { map: way, transparent: true, opacity: .8 }); M.way.userData.k = .55; plane(tun, 2.4, 80, -22, M.way, -.6); for (const s of [-1, 1]) bar(tun, V(s * 1.3, -.58, 17), V(s * 1.3, -.58, END), M.line, .05);
  // cổng đá hai cánh: lớp đá khắc chìm và lớp nét sáng theo màu hạng, cùng một bản vẽ
  const crest = (x, a, b, put) => { const c = a / 2, m = b / 2, dia = (w, h) => { x.beginPath(); x.moveTo(c, m - h); x.lineTo(c + w, m); x.lineTo(c, m + h); x.lineTo(c - w, m); x.closePath(); };
    for (const [w, h, l] of [[250, 330, 10], [205, 272, 4]]) { dia(w, h); put(l); }
    for (const d of [-1, 1]) { for (let i = 0; i < 4; i++) { x.beginPath(); const u = 262 + i * 26, y = m - 262 + i * 62, k = 660 - i * 74; x.moveTo(c + d * u, y); x.lineTo(c + d * k, y - (k - u) * .42); x.lineTo(c + d * (k - 46), y - (k - u) * .42 + 62); x.lineTo(c + d * (u + 18), y + 44); x.closePath(); put(5); }
      x.beginPath(); x.moveTo(c + d * 1000, m - 430); x.lineTo(c + d * 700, m - 430); x.lineTo(c + d * 640, m - 490); x.lineTo(c + d * 60, m - 490); x.moveTo(c + d * 1000, m + 430); x.lineTo(c + d * 700, m + 430); x.lineTo(c + d * 640, m + 490); x.lineTo(c + d * 60, m + 490); x.moveTo(c + d * 270, m); x.lineTo(c + d * 420, m + 120); x.lineTo(c + d * 1000, m + 120); put(6, 1); } };
  const stone = canvas(2048, 1536, (x, a, b) => { const g = x.createRadialGradient(a / 2, b / 2, 60, a / 2, b / 2, a * .55); g.addColorStop(0, '#4a4170'); g.addColorStop(.45, '#231d3d'); g.addColorStop(1, '#0a0814'); x.fillStyle = g; x.fillRect(0, 0, a, b);
    for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${R(0, .06)})`; x.fillRect(R(0, a), R(0, b), R(2, 40), R(1, 3)); }
    crest(x, a, b, (l, open) => { if (!open) { x.fillStyle = 'rgba(10,7,24,.55)'; x.fill(); } x.lineWidth = l + 12; x.strokeStyle = '#07050f'; x.stroke(); x.lineWidth = l + 4; x.strokeStyle = '#c79a45'; x.stroke(); x.lineWidth = 2; x.strokeStyle = '#ffe9b0'; x.stroke(); });
    x.fillStyle = '#ffe15a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 170px ${FONT}`; x.fillText('ATG', a / 2 - 8, b / 2 + 8); });
  const runes = canvas(2048, 1536, (x, a, b) => { x.shadowColor = '#fff'; x.shadowBlur = 26; crest(x, a, b, l => { x.lineWidth = l * .6; x.strokeStyle = '#fff'; x.stroke(); }); });
  M.rune = flat('#ffe15a', { map: runes, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); M.rune.userData.k = 1.3; const stoneM = flat('#d8d4e6', { map: stone });
  const doors = [-1, 1].map(s => { const g = new T.Group(), u = s < 0 ? 0 : .5; for (const [m, z] of [[stoneM, 0], [M.rune, .02]]) { const q = quad(g, [V(s < 0 ? -11 : 0, CY + 8.25, z), V(s < 0 ? 0 : 11, CY + 8.25, z), V(s < 0 ? -11 : 0, CY - 8.25, z), V(s < 0 ? 0 : 11, CY - 8.25, z)], m); q.geometry.setAttribute('uv', new T.Float32BufferAttribute([u, 1, u + .5, 1, u, 0, u + .5, 0], 2)); } bar(g, V(0, CY - 8, .04), V(0, CY + 8, .04), M.line, .07); g.position.z = .6; tun.add(g); return g; });
  const scr = new T.Mesh(new T.PlaneGeometry(8.8, 5.6), flat('#c4c4c4', { transparent: true, depthTest: false, depthWrite: false })); scr.renderOrder = 4; tun.add(scr);
  const warp = add(tun, parts(0, Array.from({ length: 420 }, () => { const q = R(0, 6.3), r = R(2.4, 5); return { p: [Math.cos(q) * r, CY + Math.sin(q) * r, R(-66, -8)], v: [0, 0, R(34, 62)], l: R(.6, 1.25), d: R(0, 1.3) }; }), { period: 1.3, tail: .05 }));
  const fire = add(tun, parts(1, Array.from({ length: 360 }, (_, i) => { const s = i % 2 ? 1 : -1; return { p: [s * R(4.6, 5.2), R(-.4, .8), R(1, 2.2)], v: [-s * R(.5, 6), R(.5, 6.5), R(-1, 4)], l: R(.35, .95), d: Math.floor(i / 180) * .45 + R(0, .28), s: R(.35, 1.3) }; }), { g: 1.5 })); fire.renderOrder = 2;
  const smoke = add(tun, parts(2, Array.from({ length: 26 }, () => ({ p: [R(-6, 6), R(.4, 4), R(-10, 3)], v: [R(-1, 1), R(-.2, .5), R(0, 1.5)], l: R(1, 1.8), d: R(-.8, 0), s: R(2, 4.5), c: '#3b3560' }))));

  /* 3. sân khấu */
  const arena = G(), aw = new T.Group(); arena.add(aw);
  const led = canvas(2048, 900), ledM = flat('#c4c4c4', { map: led, side: T.BackSide }); led.wrapS = T.RepeatWrapping; led.repeat.x = -1; led.generateMipmaps = false; led.minFilter = T.LinearFilter;
  const ledG = new T.CylinderGeometry(13, 13, 1, 72, 1, true, Math.PI - .96, 1.92), screen = new T.Mesh(ledG, ledM); screen.position.z = 6; aw.add(screen);
  const edge = glow('#ffe15a', 1.6), rim = new T.Mesh(new T.CylinderGeometry(12.98, 12.98, .012, 72, 1, true, Math.PI - .96, 1.92), edge), rim2 = rim.clone(); rim.position.z = rim2.position.z = 6; aw.add(rim, rim2); M.edge = edge;
  const back = new T.Mesh(ledG, flat('#050506', { side: T.DoubleSide })); back.position.z = 5.8; back.scale.set(1.01, 1, 1.01); aw.add(back);
  const podT = canvas(4096, 108, (x, a, b) => { x.fillStyle = '#f7f1df'; x.fillRect(0, 0, a, b); x.fillStyle = '#141414'; x.font = `italic 800 60px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 7; i++) x.fillText('ATG ESPORTS CARD', (i + .5) * a / 7, b / 2 + 3); }); podT.wrapS = T.RepeatWrapping;
  const pod = new T.Mesh(new T.CylinderGeometry(3.3, 3.3, .55, 80, 1, true), flat('#cfcabb', { map: podT })), top = new T.Mesh(new T.CircleGeometry(3.3, 80), flat('#26262b')), ring = new T.Mesh(new T.RingGeometry(3.12, 3.32, 80), edge);
  pod.position.set(0, .275, HERO.z); pod.rotation.y = Math.PI; top.position.set(0, .55, HERO.z); ring.position.set(0, .56, HERO.z); top.rotation.x = ring.rotation.x = -Math.PI / 2; aw.add(pod, top, ring);
  mirror(arena, aw); const ground = plane(arena, 90, 60, 0, flat('#fff', { map: floorTex.clone(), transparent: true, opacity: .8 })); ground.material.map.repeat.set(5, 4);
  for (const q of [5.2, 8.5, 12]) { const m = new T.Mesh(new T.RingGeometry(q, q + .05, 96), M.ringG ||= glow('#ffe15a', .9)); m.rotation.x = -Math.PI / 2; m.position.set(0, .012, HERO.z); arena.add(m); }
  const crowd = canvas(2048, 512, (x, a, b) => { x.fillStyle = '#060608'; x.fillRect(0, 0, a, b); for (let j = 0; j < 40; j++) for (let i = 0; i < 330; i++) { const l = R(18, 78); x.fillStyle = `hsl(0 0% ${l}% / ${.25 + j / 90})`; x.fillRect(i * 6.2 + R(-2, 2) + (j % 2) * 3, 20 + j * 12 + R(-2, 2), R(2, 4.2), R(3, 6)); } for (let i = 0; i < 90; i++) { x.fillStyle = '#fff'; x.fillRect(R(0, a), R(0, b), 3, 3); } for (const y of [150, 330]) { x.fillStyle = '#000'; x.fillRect(0, y, a, 14); } });
  M.crowd = flat('#555', { map: crowd, side: T.BackSide }); const bowl = new T.Mesh(new T.CylinderGeometry(42, 30, 15, 64, 1, true, Math.PI - 1.5, 3), M.crowd); bowl.position.set(0, 9.5, 8); arena.add(bowl);
  M.truss = glow('#ffe15a', 1.3); for (let i = -7; i <= 7; i++) bar(arena, V(i * .9, 8.6, -14), V(i * 5.4, 17, 14), M.truss, .1);
  const bt = canvas(64, 512, (x, a, b) => { const g = x.createLinearGradient(0, 0, 0, b); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, a, b); x.globalCompositeOperation = 'destination-in'; const h = x.createLinearGradient(0, 0, a, 0); h.addColorStop(0, 'transparent'); h.addColorStop(.5, '#000'); h.addColorStop(1, 'transparent'); x.fillStyle = h; x.fillRect(0, 0, a, b); });
  M.beam = flat('#fff', { map: bt, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .4 }); const beams = [], bg = new T.PlaneGeometry(2.2, 17); bg.translate(0, -8.5, 0);
  for (let i = 0; i < 8; i++) { const m = new T.Mesh(bg, M.beam); m.position.set((i - 3.5) * 3.4, 13, -8.5 - (i % 2)); arena.add(m); beams.push(m); }
  const jets = add(arena, parts(0, Array.from({ length: 1500 }, (_, i) => { const s = i % 2 ? 1 : -1; return { p: [s * (6.2 + (i % 4 > 1 ? 1.2 : 0)), .1, -3.6], v: [R(-.55, .55), R(5, 13), R(-.5, .5)], l: R(.45, 1), d: R(0, 1), c: i % 5 ? '#fff' : '#ffd9f4' }; }), { g: -9, period: 1.05, tail: .06 }));
  const fan = add(arena, parts(0, Array.from({ length: 2800 }, (_, i) => { const k = i % 7, q = R(.35, 2.79), v = R(6, 15); return { p: [(k - 3) * 2.7, 5.6, -9.5], v: [Math.cos(q) * v, Math.sin(q) * v * .8, R(-1, 1)], l: R(.45, .95), d: (k * 5 % 7) * .16 + R(0, .3) }; }), { g: -3, period: 1.4, tail: .1 }));
  const conf = add(arena, parts(3, Array.from({ length: 420 }, (_, i) => { const s = i % 2 ? 1 : -1; return { p: [s * R(5, 9), R(2, 5), R(-6, 2)], v: [-s * R(1, 13), R(5, 15), R(-2, 7)], l: R(3, 6.5), d: R(0, .5), s: R(.16, .34), c: ['#ffe15a', '#ffffff', '#ffcf3a', '#b9fff0', '#ff9ad5'][i % 5] }; })));
  const haze = add(arena, parts(2, Array.from({ length: 26 }, () => ({ p: [R(-12, 12), R(0, 1.4), R(-6, 3)], v: [R(-.4, .4), R(0, .25), 0], l: R(3, 5), d: R(-5, 0), s: R(4, 7), c: '#4a4d58' })), { period: 5 }));

  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), comp = new T.EffectComposer(r, rt), bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), .5, .5, .6);
  comp.addPass(new T.RenderPass(sc, cam)); comp.addPass(bloom); comp.addPass(new T.OutputPass());
  const W = { r, sc, cam, comp, bloom, M, room, tun, arena, nova, scr, doors, gates, dyes, way, warp, screen, rim, rim2, back, led, ledM, beams, fx, fire, smoke, jets, fan, conf, haze, q: 0 };
  return W;
}
// Mã màu của thẻ, trùng tên phim: r0–r4, vip, leg
const kind = c => { const m = S.o.back(c).match(/card r(\d)( leg| vip)?/); return m[2]?.trim() || 'r' + Math.min(4, m[1]); };
const GROUPS = ['room', 'tun', 'arena'];
const show = n => { if (w?.film) { if (n === 'room') w.film.room(S.o.type); if (n === 'tun') w.film.show('tunnel-' + kind(S.cs[S.cur])); $('.osign').hidden = n !== 'tun'; el.querySelectorAll('.oled').forEach(e => e.hidden = n !== 'arena'); } else if (w) { GROUPS.forEach(k => w[k].visible = k === n); w.bloom.strength = n === 'tun' ? .3 : .5; w.bloom.threshold = { room: .4, tun: .92 }[n] || .6; } S.scene = n; requeue(); $('.opk').hidden = n !== 'room'; $('.hero').hidden = n !== 'arena'; };
const fire = (p, on = true) => { if (w) w[p].userData.fx.uT.value = on ? 0 : -1; };
const paint = (names, c) => { if (w) names.forEach(n => tint(w.M[n], c)); };

/* ---------- khung hình ---------- */
const view = { x: 0, y: 3, z: 14, ty: 2.8, roll: 0, shake: 0 }, hero = { s: 1, y: 0, r: 0, o: 0 }, sign = { d: 40, o: 0 }, pk = { s: 1, o: 1 }, P3 = V(0, 0, 0);
let vw, vh, tall, rest, heroW, packW;
function layout() {
  vw = innerWidth; vh = innerHeight; tall = !w?.film && vw / vh < .9; const fov = tall ? 60 : 42, t = 2 * Math.tan(fov * Math.PI / 360);
  const h = w?.film ? vh * .55 : tall ? Math.min(vw * .64 * 1.5, vh * .5) : Math.min(vh * .55, vw * .5); rest = { z: HERO.z + CARD_H * vh / (h * t), h };
  rest.y = HERO.y - (tall ? .06 : .1) * (rest.z - HERO.z) * t; rest.ty = rest.y; heroW = Math.round(h / 1.5);
  el.style.setProperty('--hw', heroW + 'px'); packW = Math.round(Math.min(vh * .42, vw * .9) * 626 / 1060); el.style.setProperty('--pw', packW + 'px');
  if (w) {
    w.cam.fov = fov; w.cam.aspect = vw / vh; w.cam.updateProjectionMatrix(); }
  if (w?.film) ledQuads();
  else if (w) {
    // Bậc chất lượng, máy chậm thì tự hạ: 0 đủ nét + khử răng cưa, 1 bỏ khử răng cưa, 2 bỏ quầng sáng, 3 bản nhẹ: 60% độ phân giải, bỏ sương, đèn quét và máy quay đung đưa
    const lite = w.q === 3; el.classList.toggle('lite', w.q > 1); w.haze.visible = !lite; w.beams.forEach(b => b.visible = !lite); mirrors.forEach(m => m.visible = !lite);
    const d = lite ? .6 : Math.min(devicePixelRatio, w.q ? 1.25 : 2), ms = w.q ? 0 : 4; for (const b of [w.comp.renderTarget1, w.comp.renderTarget2]) if (b.samples !== ms) { b.samples = ms; b.dispose(); }
    w.r.setPixelRatio(d); w.r.setSize(vw, vh, false); w.comp.setPixelRatio(d); w.comp.setSize(vw, vh); w.bloom.setSize(vw * d / 2, vh * d / 2);
    w.fx.forEach(f => f.userData.fx.uH.value = vh * d / t); const H = tall ? 11 : 5.7; for (const m of [w.screen, w.back]) { m.scale.y = H; m.position.y = .35 + H / 2; } w.rim.position.y = .35 + H; w.rim2.position.y = .35;
    w.jets.scale.x = tall ? .42 : 1; w.fan.scale.x = tall ? .5 : 1; w.fan.position.set(0, tall ? 1.6 : 0, tall ? 5.2 : 0); // màn dọc: kéo pháo vào trong khung nhìn
  }
  if (S.scene === 'arena' && !tl?.isActive()) toRest();
  if (S.led) drawLed(...S.led);
}
const toRest = () => Object.assign(view, { x: 0, y: rest.y, ty: rest.ty, z: rest.z, roll: 0 });
const roomZ = () => tall ? 5 : 7.5; // màn dọc đứng gần hơn để Pack đủ lớn
// Đo 40 khung một lần: chậm thì hạ một bậc, quá chậm (dưới 20 hình/giây) thì về thẳng bản nhẹ; hạ mà không nhanh hơn (màn hình khóa 30 Hz, pin yếu) thì trả lại và thôi
const Q = { g: [], prev: 0, off: false }, requeue = () => { Q.g = []; Q.prev = 0; }, mid = () => [...Q.g].sort((a, b) => a - b)[Q.g.length >> 1];
// Đã phải hạ bậc trên màn ngang thì từ lần vào sau dùng phim dựng sẵn, vừa mượt vừa không mất khử răng cưa
const heavy = () => { if (!tall) try { localStorage.setItem(SLOW, 1); } catch {} layout(); };
function tune(gap) {
  if (Q.off || w.q === 3) return; const n = Q.g.push(gap);
  if (n === 16 && mid() > 50) { requeue(); w.q = 3; return heavy(); } if (n < 48) return; const m = mid(), before = Q.prev; requeue();
  if (before && m > before * .88) { w.q--; Q.off = true; try { localStorage.removeItem(SLOW); } catch {} layout(); } else if (m > 20) { Q.prev = m; w.q++; heavy(); }
}
let last = 0, drawn = 0;
function frame(now) {
  raf = requestAnimationFrame(frame); const gap = now - last, dt = Math.min(.05, gap / 1000); last = now;
  if (w?.film) {
    w.cam.position.set(view.x, view.y, view.z); w.cam.lookAt(view.x * .4, view.ty, view.z - 20); w.cam.updateMatrixWorld(); // phim tự có máy quay, ở đây chỉ tính chỗ đặt Pack và thẻ
    if (S.scene === 'room' && !w.film.live) { P3.copy(PACK).project(w.cam); w.film.push((roomZ() - PACK.z) / (view.z - PACK.z), vw / 2 * (1 + P3.x), vh / 2 * (1 - P3.y)); }
    if (S.scene === 'tun') { const e = $('.osign'), k = 5.6 * vh / (2 * Math.tan(w.cam.fov * Math.PI / 360) * sign.d) / 700; e.style.opacity = sign.o; e.style.transform = `translate(-50%,-50%) scale(${k.toFixed(4)})`; }
  } else if (w) {
    if (gap < 200) tune(gap);
    const t = now / 1000, k = view.shake, sway = w.q === 3 ? 0 : 1; w.cam.position.set(view.x + Math.sin(t * 61) * k + Math.sin(t * .6) * .05 * sway, view.y + Math.cos(t * 53) * k + Math.sin(t * .8) * .03 * sway, view.z);
    w.cam.lookAt(view.x * .4, view.ty, view.z - 20); w.cam.rotation.z += view.roll; w.cam.updateMatrixWorld();
    for (const f of w.fx) { const u = f.userData.fx.uT; if (u.value >= 0) u.value += dt; }
    w.beams.forEach((b, i) => b.rotation.z = Math.sin(t * .55 + i * 1.7) * .42 + (i - 3.5) * .09); w.nova.rotation.z = t * .7;
    if (w.q < 2) w.comp.render(dt); else if (w.q === 2 || now - drawn > 28) { drawn = now; w.r.render(w.sc, w.cam); }
  }
  if (w && !w.film && S.scene === 'tun') { // bảng thông tin bay trước máy quay, vòng cổng xoay so le
    w.dyes.uT.value += dt; w.way.offset.y -= dt * 2.4; w.gates.forEach((g, i) => g.rotation.z = (i % 2 ? 1 : -1) * w.dyes.uT.value * .5 + i * .39); w.M.rune.opacity = .65 + .35 * Math.sin(now / 130);
    w.scr.visible = sign.o > .01; w.scr.position.set(view.x * .6, view.y + .1, view.z - sign.d); w.scr.rotation.z = view.roll; w.scr.scale.setScalar(tall ? .72 : 1); w.scr.material.opacity = sign.o;
  }
  if (S.scene === 'room') put('.opk', PACK, 3.7, packW * 1060 / 626, pk.s, pk.o, 0);
  if (S.scene === 'arena') { put('.hero', HERO, CARD_H, rest.h, hero.s, hero.o, hero.y); if (S.r !== hero.r) S.h3.style.transform = `rotateY(${S.r = hero.r}deg)`; }
}
function put(q, at, hw, px, s, o, dy) {
  let x = 0, y = 0, k = 1; if (w) { P3.copy(at); P3.y += dy; P3.project(w.cam); x = P3.x * vw / 2; y = -P3.y * vh / 2; k = hw * vh / (2 * Math.tan(w.cam.fov * Math.PI / 360) * Math.abs(w.cam.position.z - at.z)) / px; }
  const e = S.q[q] ||= el.querySelector(q), m = `translate3d(${(vw / 2 + x).toFixed(1)}px,${(vh / 2 + y).toFixed(1)}px,0) translate(-50%,-50%) scale(${(k * s).toFixed(4)})`;
  if (e.m !== m) e.style.transform = e.m = m; if (e.o !== o) { e.style.opacity = e.o = o; e.style.visibility = o < .01 ? 'hidden' : ''; }
}

/* ---------- màn LED ---------- */
const imgs = {}, pic = u => !u ? null : imgs[u] ||= Object.assign(new Image(), { src: u });
const fit = (x, im, cx, cy, s) => { if (!im?.complete || !im.naturalWidth) return; const k = s / Math.max(im.naturalWidth, im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; x.drawImage(im, cx - a / 2, cy - b / 2, a, b); };
// Phim không có số trên màn LED: vẽ số ra hai tấm HTML rồi ép phối cảnh vào đúng hai bên màn cong
const LEDS = [[.16, .44], [.56, .84]];
function ledQuads() {
  const c = w.cam.clone(), at = (f, y) => { const q = Math.PI + .96 - 1.92 * f; P3.set(13 * Math.sin(q), y, 13 * Math.cos(q) + 6).project(c); return [vw / 2 * (1 + P3.x), vh / 2 * (1 - P3.y)]; };
  c.position.set(0, rest.y, rest.z); c.lookAt(0, rest.ty, rest.z - 20); c.updateMatrixWorld();
  el.querySelectorAll('.oled').forEach((e, i) => { const [l, r] = LEDS[i]; e.style.transform = warpTo(e.width, e.height, [at(l, 6.05), at(r, 6.05), at(r, .35), at(l, .35)]); });
}
function drawLed(c, a) { // a: 0 = chỉ nền, 1 = đủ số
  S.led = [c, a]; if (!w) return; const cv = w.led.image, x = cv.getContext('2d'), W = cv.width, H = cv.height, i = c && S.o.info(c), q = c ? S.col : { p0: '#120d24', p1: '#241a45', p2: '#3b2b6b', ln: '#ffe15a', a1: '#fff', a2: '#ffe15a' };
  const sy = tall ? 1 : 11 / 5.7; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  if (w.film) x.clearRect(0, 0, W, H); else {
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, q.p2); g.addColorStop(.3, q.p1); g.addColorStop(.5, q.p0); g.addColorStop(.7, q.p1); g.addColorStop(1, q.p2); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalAlpha = .13; x.fillStyle = q.ln; for (const s of [0, 1]) for (let j = 0; j < 7; j++) { const b = s ? W - j * 150 : j * 150, d = s ? -1 : 1; x.beginPath(); x.moveTo(b, 0); x.lineTo(b + d * 46, 0); x.lineTo(b + d * 300, H / 2); x.lineTo(b + d * 46, H); x.lineTo(b, H); x.lineTo(b + d * 254, H / 2); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
  }
  if (i && a > 0) {
    const tx = (s, px, cx, cy, col = '#fff', al = 'center') => { x.font = `800 ${px}px "Barlow Condensed",${FONT}`; x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.setTransform(1, 0, 0, sy, 0, cy); x.fillText(s, cx, 0); x.setTransform(1, 0, 0, 1, 0, 0); };
    const logo = (cx, cy, d) => { x.setTransform(1, 0, 0, sy, cx, cy); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, d / 2, 0, 7); x.fill(); fit(x, pic(i.logo), 0, 0, d * .72); x.setTransform(1, 0, 0, 1, 0, 0); };
    const sec = a * RUN(c), [ov, oz] = count(c, i.ovr, -1, sec); x.globalAlpha = Math.min(1, sec * 5);
    if (tall) { const y = 305; logo(W / 2 - 150, y, 104); tx(ov, 140 * oz, W / 2, y + 6, q.a1); tx(i.rank, 96, W / 2 + 150, y + 6, q.a2); }
    else {
      const L1 = W * .3, R1 = W * .7; logo(L1 - 135, H * .33, 124); tx(ov, 180 * oz, L1 + 55, H * .34, q.a1); tx(`${i.rank} · ${i.lane}`, 50, L1 - 5, H * .62); tx(i.club, 40, L1 - 5, H * .78, q.ln);
      i.stats.forEach(([l, v], j) => { const [n, z, on] = count(c, v, j, sec); if (!on) return; const cx = R1 - 125 + (j % 3) * 125, y = H * (j < 3 ? .3 : .68); tx(l, 30, cx, y - H * .1, q.ln); tx(n, 88 * z, cx, y + H * .05); });
    }
    x.globalAlpha = 1;
  }
  if (w.film) el.querySelectorAll('.oled').forEach((e, i) => { const o = e.getContext('2d'); o.clearRect(0, 0, e.width, e.height); if (i || c) o.drawImage(cv, -LEDS[i][0] * W, 0); }); else w.led.needsUpdate = true;
}

/* ---------- bảng hé thông tin ---------- */
const FLAG = {
  VN: (x, a, b) => { x.fillStyle = '#da251d'; x.fillRect(0, 0, a, b); x.fillStyle = '#ff0'; x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, r = b * (i % 2 ? .115 : .3); x.lineTo(a / 2 + Math.cos(q) * r, b / 2 + Math.sin(q) * r); } x.fill(); },
  TH: (x, a, b) => { [['#a51931', 1], ['#f4f5f8', 1], ['#2d2a4a', 2], ['#f4f5f8', 1], ['#a51931', 1]].reduce((y, [c, k]) => { x.fillStyle = c; x.fillRect(0, y, a, b * k / 6 + 1); return y + b * k / 6; }, 0); },
};
const HEAD = { title: 'DANH HIỆU', flag: 'KHU VỰC', lane: 'VỊ TRÍ', logo: 'CÂU LẠC BỘ' };
function teaser(kind, i) {
  const q = S.col, t = canvas(1100, 700, (x, a, b) => {
    const hex = p => { x.beginPath(); for (const [u, v] of [[100, 50], [1000, 50], [1080, b / 2], [1000, b - 50], [100, b - 50], [20, b / 2]]) x.lineTo(u + (u < a / 2 ? p : -p), v + (v < b / 2 ? p : v > b / 2 ? -p : 0)); x.closePath(); };
    const gem = (u, v, r) => { x.beginPath(); x.moveTo(u, v - r * 1.5); x.lineTo(u + r, v); x.lineTo(u, v + r * 1.5); x.lineTo(u - r, v); x.closePath(); x.fill(); };
    let g = x.createLinearGradient(0, 0, 0, b); g.addColorStop(0, q.p1); g.addColorStop(.5, q.p0); g.addColorStop(1, q.p1); hex(0); x.globalAlpha = .97; x.fillStyle = g; x.fill(); x.globalAlpha = 1;
    x.save(); hex(0); x.clip(); x.globalAlpha = .16; x.fillStyle = q.ln; for (let k = 0; k < 18; k++) { const r = k * Math.PI / 9; x.beginPath(); x.moveTo(a / 2, b / 2); x.arc(a / 2, b / 2, 700, r, r + .16); x.fill(); } x.restore();
    x.strokeStyle = q.ln; x.shadowColor = q.ln; x.shadowBlur = 24; x.lineWidth = 7; hex(4); x.stroke(); x.shadowBlur = 0; x.lineWidth = 2; x.globalAlpha = .6; hex(24); x.stroke(); x.globalAlpha = 1; x.fillStyle = q.a1; gem(24, b / 2, 17); gem(a - 24, b / 2, 17);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const word = (s, px, y, grad) => { x.font = `800 ${px}px "Barlow Condensed",${FONT}`; const m = x.measureText(s).width, k = Math.min(1, a * .76 / m); x.font = `800 ${px * k}px "Barlow Condensed",${FONT}`; if (grad) { const h = x.createLinearGradient(0, y - px * k * .4, 0, y + px * k * .4); h.addColorStop(.1, '#fff'); h.addColorStop(.55, q.a1); h.addColorStop(1, q.a2); x.fillStyle = h; } else x.fillStyle = q.ln; x.shadowColor = '#000a'; x.shadowBlur = 14; x.fillText(s, a / 2, y); x.shadowBlur = 0; };
    word(HEAD[kind], 44, 112); x.fillStyle = q.ln; for (const d of [-1, 1]) { x.fillRect(a / 2 + d * 220 - 80, 110, 160, 3); gem(a / 2 + d * 140, 111, 7); }
    if (kind === 'flag' && FLAG[i.region]) { // cờ bay: cắt từng cột, đẩy theo sóng và phủ sáng tối
      const W = 480, H = 320, f = document.createElement('canvas'); f.width = W; f.height = H; FLAG[i.region](f.getContext('2d'), W, H); const l = (a - W) / 2;
      for (let c = 0; c < W; c += 2) { const v = Math.sin(c / 62), y = 176 + v * 13; x.drawImage(f, c, 0, 2, H, l + c, y, 2.5, H); x.fillStyle = v > 0 ? `rgba(255,255,255,${v * .16})` : `rgba(0,0,0,${-v * .28})`; x.fillRect(l + c, y, 2.5, H); }
      word(i.regionName.toUpperCase(), 92, 578, 1);
    } else if (kind === 'flag') word(i.regionName.toUpperCase(), 210, b * .55, 1);
    if (kind === 'lane') { if (i.laneIcon) { x.shadowColor = q.ln; x.shadowBlur = 40; fit(x, pic(i.laneIcon), a / 2, 300, 250); x.shadowBlur = 0; } word(i.lane.toUpperCase(), i.laneIcon ? 150 : 200, i.laneIcon ? 525 : b * .55, 1); }
    if (kind === 'logo') { x.save(); x.shadowColor = '#fff'; x.shadowBlur = 16; fit(x, pic(i.logo), a / 2, 315, 300); x.restore(); word(i.club.toUpperCase(), 96, 565, 1); }
    if (kind === 'title') { word(i.title[0], 120, 235, 1); word(i.title[1], 270, 440, 1); }
  });
  if (w.film) { const e = $('.osign').getContext('2d'); e.clearRect(0, 0, 1100, 700); return e.drawImage(t.image, 0, 0); }
  const m = w.scr.material; m.map?.dispose(); m.map = t; m.needsUpdate = true;
}
const dye = () => { const { uC, uB } = w.dyes; uC.value.set(S.col.ln); uB.value.set(S.col.p2).lerp(new T.Color('#2a1d5e'), .45); w.warp.userData.fx.uC.value.set(S.col.ln); paint(['line', 'way', 'rune'], S.col.ln); };

/* ---------- kịch bản ---------- */
const $ = q => el.querySelector(q), flash = (t, at, a = .18, b = .7) => t.to($('.ofl'), { opacity: 1, duration: a, ease: 'power2.in' }, at).to($('.ofl'), { opacity: 0, duration: b, ease: 'power2.out' }, at + a + .05);
function run(t) { tl?.kill(); tl = t; el.classList.add('busy'); return t.eventCallback('onComplete', () => { el.classList.remove('busy'); tl = null; if (S.scene === 'arena') toRest(); ui(); }); }
const colors = c => { const s = getComputedStyle($('.hf .card')); return Object.fromEntries(['p0', 'p1', 'p2', 'ln', 'a1', 'a2'].map(k => [k, s.getPropertyValue('--' + k).trim()])); };
function mount(i, up) { // đặt thẻ i vào giữa sân khấu
  const c = S.cs[i]; S.cur = i;
  if (S.on !== i) { S.on = i; $('.hb .hc').innerHTML = S.o.back(c); $('.hf .hc').innerHTML = S.o.card(c); S.col = colors(c); } hero.r = up ? 180 : 0; hero.s = 1; hero.y = 0; hero.o = 1; gsap.set(white(), { opacity: 0 });
}
function mood(c) { // màu sân khấu theo hạng thẻ đang ngửa; null = sân tối chờ lật
  if (w?.film && S.scene === 'arena') w.film.show('idle-' + (c ? kind(c) : 'n'), { fade: .3 });
  const hi = c && big(c), ln = c ? S.col.ln : '#ffe15a'; paint(['edge', 'truss', 'ringG'], c ? ln : '#c9a94a'); if (!w) return;
  w.M.beam.color.set(c ? ln : '#ffffff'); w.M.beam.opacity = hi ? .38 : c ? .3 : .26; w.M.crowd.color.set(c ? S.col.ln : '#6a6a72').multiplyScalar(hi ? .75 : c ? .4 : .45); for (const f of ['jets', 'fan']) w[f].userData.fx.uC.value.set(c ? ln : '#fff').lerp(new T.Color('#fff'), .35);
  for (const f of ['fan', 'conf', 'jets']) fire(f, !!hi);
}
const big = c => c.r >= HIGH || !!S.o.info(c).title;
// Chỉ số đếm từ 0 rồi nảy một cái khi tới đích. pace trả [giây bắt đầu, số giây chạy], k = -1 là OVR, 0–5 là sáu chỉ số.
// Hạng S trở lên diễn chậm: OVR chạy trước 2 giây, xong mới tới từng chỉ số, mỗi số 1 giây, gối nhau. Hạng dưới chạy gần như cùng lúc
const slow = c => c.r >= 4, RUN = c => slow(c) ? 5.6 : 1.9, pace = (c, k) => slow(c) ? (k < 0 ? [.1, 2] : [2.2 + k * .35, 1]) : k < 0 ? [.2, 1.1] : [k * .11, .7];
// Trả về [số đang hiện, cỡ chữ, đã tới lượt chưa]
function count(c, v, k, sec) { const [d, n] = pace(c, k), p = Math.min(1, Math.max(0, (sec - d) / n)), e = sec - d - n; return [Math.round(v * (1 - (1 - p) ** 2)), e > 0 && sec < RUN(c) ? 1 + (k < 0 ? .5 : .42) * Math.exp(-6.5 * e) * Math.sin(19 * e) : 1, sec >= d]; }
function tally(c, a) { // số trên mặt thẻ
  const put = (e, v, k) => { const [n, z, on] = count(c, v, k, a * RUN(c)); e.textContent = n; e.style.opacity = on || k < 0 ? '' : 0; e.style.transform = z === 1 ? '' : `scale(${z.toFixed(3)})`; }, i = S.o.info(c);
  put($('.hf .ov'), i.ovr, -1); $('.hf .sts').querySelectorAll('b').forEach((e, k) => put(e, i.stats[k][1], k));
}
const nums = (t, c, at, sp = 1) => { const k = { a: 0 }, R = RUN(c), n = Math.round([48, 32, 16, 6][w.q] * R / 1.9); let was = -1; t.to(k, { a: 1, duration: R * sp, ease: 'none', onUpdate: () => { tally(c, k.a); const f = Math.ceil(k.a * n); if (f !== was) { was = f; drawLed(c, f / n); } } }, at);
  const [d, len] = pace(c, -1), taps = Math.floor(len / .13); for (let j = 0; j <= taps; j++) cue(t, at + (d + j * .13) * sp, 'tap', { gain: .25 + .4 * j / taps }); cue(t, at + (d + len) * sp, 'thud', { gain: .75 });
  if (slow(c)) for (let k = 0; k < 6; k++) { const [s, m] = pace(c, k); for (let j = 0; j < 3; j++) cue(t, at + s + j * .12, 'tap', { gain: .3 }); cue(t, at + s + m, 'thud', { gain: .35 }); } };
const cue = (t, at, n, o) => t.add(() => sfx(n, o), at); // tiếng n ở giây at của phim
const cheer = c => { sfx('win', { gain: .5 }); sfx('sparks'); if (c.r > HIGH) sfx('crowd'); music(S.song, { delay: .9, chorus: true }); }, land = c => big(c) ? cheer(c) : sfx('card' + Math.min(c.r, 2));
const white = () => el.querySelectorAll('.hw');

// Phim cần cho Pack đang mở: xé Pack, sân chờ, và với từng thẻ là sân đúng màu, thẻ lớn thêm đoạn hầm và đoạn ra mắt
const reels = () => ['burst-' + S.o.type.toLowerCase(), 'idle-n', ...S.cs.flatMap(c => big(c) ? ['tunnel-', 'land-', 'idle-'].map(k => k + kind(c)) : ['idle-' + kind(c)])];
const plain = () => calm.matches || !w;
function burst() { // xé Pack
  if (S.torn) return;
  S.torn = true; ui();
  if (plain()) { enter(); sfx('thud'); music('stage'); el.classList.remove('busy'); return ui(); }
  gsap.killTweensOf([view, pk]); pk.o = 1; Object.assign(view, { x: 0, y: 3, z: roomZ() }); w.film?.show('burst-' + S.o.type.toLowerCase()); const t = run(gsap.timeline());
  t.to('.opk .pkw', { opacity: 1, duration: .45, ease: 'power2.in' }, 0).to(pk, { s: 1.06, duration: .5, ease: 'power2.out' }, 0)
    .fromTo('.opk .pks', { opacity: 1, xPercent: -130 }, { xPercent: 130, duration: .42, ease: 'power1.inOut', repeat: 2 }, .5)
    .to(view, { shake: .05, duration: 1, ease: 'power2.in' }, .6).to(pk, { s: 1.16, duration: .8, ease: 'elastic.in(1,.45)' }, .7)
    .to(w.nova.scale, { x: .62, y: .62, duration: .5, ease: 'expo.out' }, 1.45).to(pk, { o: 0, duration: .18 }, 1.5)
    .to(view, { z: PACK.z + 3.6, ty: PACK.y, y: PACK.y, duration: 1.05, ease: 'power3.in' }, 1.3).to(w.nova.scale, { x: 1.7, y: 1.7, duration: .8, ease: 'power2.in' }, 1.75);
  cue(t, 0, 'charge'); cue(t, 2.17, 'boom'); t.add(() => music(null, { fade: 1.2 }), .9).add(() => music('stage'), 2.17); flash(t, 2.15, .22, .75); t.add(enter, 2.38); t.fromTo(view, { z: () => rest.z + 7 }, { z: () => rest.z, duration: 1.1, ease: 'power3.out', immediateRender: false }, 2.39); drop(t, 2.45);
}
function enter() { show('arena'); view.shake = 0; toRest(); fire('haze'); mount(0, false); mood(null); drawLed(null, 0); }
function drop(t, at) { cue(t, at, 'whoosh', { gain: .5 }); cue(t, at + .22, 'thud'); t.fromTo(hero, { y: 5, o: 0 }, { y: 0, o: 1, duration: .6, ease: 'bounce.out', immediateRender: false }, at).fromTo(hero, { r: -200 }, { r: 0, duration: .75, ease: 'power3.out', immediateRender: false }, at); }

function shown(i) { S.f[i] = true; S.say.textContent = S.o.info(S.cs[i]).say; }
function flip(i = S.cur) {
  if (S.f[i]) return; const c = S.cs[i];
  if (plain()) { mount(i, true); shown(i); mood(c); drawLed(c, 1); sfx('flip'); land(c); return ui(); }
  if (big(c) && (!w.film || ['tunnel-', 'land-'].every(k => w.film.has(k + kind(c))))) return walkout(i); // phim ra mắt chưa tải kịp thì lật luôn, không chờ
  const t = run(gsap.timeline()); cue(t, .06, 'flip'); big(c) ? t.add(() => cheer(c), .26) : cue(t, .26, 'card' + c.r);
  t.to(hero, { s: 1.12, duration: .16, ease: 'power2.out' }, 0).to(white(), { opacity: .9, duration: .16 }, .04).to(hero, { r: 180, duration: .55, ease: 'back.out(1.5)' }, .08)
    .add(() => { mood(c); tally(c, 0); drawLed(c, 0); shown(i); }, .22).to(white(), { opacity: 0, duration: .45 }, .28).to(hero, { s: 1, duration: .4, ease: 'back.out(2)' }, .3); nums(t, c, .3, .7);
}
function walkout(i) {
  const c = S.cs[i], f = S.o.info(c), t = run(gsap.timeline()), L = f.title ? ['flag', 'lane', 'logo', 'title'] : ['flag', 'lane', 'logo'], T0 = 2.25, ST = .85, out = T0 + L.length * ST;
  t.add(() => music(null, { fade: .5 }), 0); cue(t, 0, 'dash', { gain: .7 }); cue(t, .56, 'boom'); cue(t, .7, 'fire'); L.forEach((_, j) => cue(t, T0 + j * ST, 'beat' + (j + 4 - L.length))); cue(t, out - .05, 'dash'); cue(t, out + .74, 'boom', { gain: .8 }); cue(t, out + .9, 'spin');
  t.to(hero, { s: 1.1, duration: .25 }, 0).to(white(), { opacity: 1, duration: .3, ease: 'power2.in' }, 0).to(view, { z: HERO.z + 4, y: HERO.y, ty: HERO.y, duration: .55, ease: 'power3.in' }, .1); flash(t, .4, .2, .9);
  t.add(() => { show('tun'); hero.o = sign.o = 0; dye(); w.doors.forEach(d => d.position.x = 0); Object.assign(view, { x: 0, y: 2.5, ty: 2.5, z: 13, roll: 0 }); fire('fire'); fire('smoke'); fire('warp'); }, .62)
    .to(view, { z: 9.8, duration: 1.05, ease: 'power1.out' }, .63); w.doors.forEach((d, j) => t.fromTo(d.position, { x: 0 }, { x: j ? 11 : -11, duration: .75, ease: 'power3.in', immediateRender: false }, 1.4));
  t.to(view, { z: -6, duration: T0 + .15 - 1.68, ease: 'power2.inOut' }, 1.68).to(view, { z: END + 24, duration: L.length * ST, ease: 'none' }, T0 + .15).fromTo(view, { shake: .06 }, { shake: 0, duration: .9, immediateRender: false }, .7);
  L.forEach((k, j) => { // mỗi nhịp: bảng lao tới, dừng cho đọc, rồi bay xuyên qua người xem; máy quay nghiêng theo
    const at = T0 + j * ST, d = j % 2 ? 1 : -1; t.add(() => teaser(k, f), at).fromTo(sign, { d: 44, o: 0 }, { d: 11.5, o: 1, duration: .3, ease: 'expo.out', immediateRender: false }, at).to(sign, { d: 10.4, duration: .34, ease: 'none' }, at + .3).to(sign, { d: 3.4, o: 0, duration: .2, ease: 'power2.in' }, at + .64)
      .to(view, { roll: d * .07, x: d * .5, duration: ST, ease: 'sine.inOut' }, at).fromTo(w.M.line.color, { r: 2.6, g: 2.6, b: 2.6 }, { ...new T.Color(S.col.ln).multiplyScalar(1.5), duration: .5, immediateRender: false }, at); });
  if (w.film) t.add(() => w.film.rate(4 / L.length), T0 + .15).add(() => w.film.rate(1), out); // phim quay cho bốn nhịp
  t.to(view, { z: END + 3, y: CY0, ty: CY0, x: 0, roll: 0, duration: .85, ease: 'power3.in' }, out - .05); flash(t, out + .55, .25, 1.1);
  const A = out + .85; // sân khấu: thẻ phát sáng xoay chậm dần rồi hiện mặt
  t.add(() => { show('arena'); mount(i, true); gsap.set(white(), { opacity: 1 }); mood(c); if (w.film) { w.film.show('land-' + kind(c)); w.film.then('idle-' + kind(c), { fade: .8 }); } for (const p of ['fan', 'conf']) fire(p, false); tally(c, 0); drawLed(c, 0); toRest(); }, A)
    .fromTo(view, { z: HERO.z + 5.5, y: HERO.y + .6, ty: HERO.y, x: -2.6, roll: .05 }, { z: () => rest.z, y: () => rest.y, ty: () => rest.ty, x: 0, roll: 0, duration: 1.7, ease: 'power3.out', immediateRender: false }, A + .01)
    .fromTo(hero, { r: -900, s: .8 }, { r: 180, s: 1, duration: 1.75, ease: 'power3.out', immediateRender: false }, A + .01)
    .fromTo('.hero .hs', { opacity: 1, xPercent: -130 }, { xPercent: 130, duration: .5, repeat: 2, ease: 'power1.inOut', immediateRender: false }, A + .3)
    .to(hero, { s: 1.09, duration: .14, ease: 'power2.out' }, A + 1.6).add(() => { shown(i); cheer(c); fire('fan'); fire('conf'); }, A + 1.66).to(white(), { opacity: 0, duration: .7, ease: 'power2.out' }, A + 1.68).to(hero, { s: 1, duration: .7, ease: 'elastic.out(1,.55)' }, A + 1.74)
    .fromTo(view, { shake: .09 }, { shake: 0, duration: .6, immediateRender: false }, A + 1.66);
  nums(t, c, A + 1.8);
}
function go(i) { // đổi thẻ đang đứng giữa
  if (i === S.cur) return; const up = S.f[i], c = S.cs[i], set = () => { mount(i, up); mood(up ? c : null); drawLed(up ? c : null, up ? 1 : 0); }; stop(.4); hum();
  if (plain()) { set(); return ui(); }
  const t = run(gsap.timeline()); t.to(hero, { s: .3, y: -3, o: 0, duration: .24, ease: 'power2.in' }, 0).add(set, .25); if (up) cue(t, 0, 'whoosh', { gain: .5 }); up ? t.fromTo(hero, { s: .3, y: -3, o: 0 }, { s: 1, y: 0, o: 1, duration: .45, ease: 'back.out(1.6)', immediateRender: false }, .26) : drop(t, .26);
}
const nextUp = () => { for (let k = 1; k <= S.cs.length; k++) { const i = (S.cur + k) % S.cs.length; if (!S.f[i]) return i; } return -1; };
function all() { // Lật nhanh: thẻ thường ngửa luôn, thẻ cao nhất còn úp được diễn trọn
  const left = S.cs.map((_, i) => i).filter(i => !S.f[i]), best = left.reduce((a, b) => S.o.rate(S.cs[b]) > S.o.rate(S.cs[a]) ? b : a); left.forEach(i => { if (i !== best) S.f[i] = true; });
  if (best !== S.cur) { mount(best, false); mood(null); drawLed(null, 0); } flip(best);
}
const hum = () => sfx('hum', { loop: true });
// Bỏ qua: tới thẳng cuối đoạn, chỉ giữ tiếng của kết quả
function skip() { if (!tl) return; const was = S.f[S.cur]; stop(); hush(() => tl.progress(1)); w?.film?.jump(1.7); hum(); S.f[S.cur] && !was ? land(S.cs[S.cur]) : sfx('thud'); }
const next = () => !S.torn ? burst() : !S.f[S.cur] ? flip() : nextUp() >= 0 ? go(nextUp()) : 0;

/* ---------- lớp HTML ---------- */
function thumbs() {
  if (!S.th.children.length) S.th.innerHTML = S.cs.map((_, i) => `<button class="oth" data-o="t${i}"></button>`).join('');
  S.cs.forEach((c, i) => { const b = S.th.children[i], up = S.f[i]; b.classList.toggle('on', i === S.cur); if (b.up === up) return; b.up = up; b.innerHTML = up ? S.o.card(c, 1) : S.o.back(c, 1); b.setAttribute('aria-label', up ? S.o.info(c).say : `Thẻ ${i + 1}, chưa lật`); });
}
function ui() {
  if (S.torn && !tl) thumbs(); // vẽ lại thẻ nhỏ khi đã diễn xong để không khựng giữa chừng
  const left = S.f.filter(v => !v).length, b = (o, t, k, p) => `<button ${p ? 'class="pri"' : ''} data-o="${o}" data-k="${k}">${t}<kbd>${k}</kbd></button>`;
  el.classList.toggle('torn', S.torn); $('.octr').textContent = S.torn ? `${S.cs.length - left} / ${S.cs.length}` : '';
  const had = el.contains(document.activeElement) || document.activeElement === document.body;
  // Nút chính luôn ở giữa hàng trên, lúc đang diễn thì chính chỗ đó là Bỏ qua: chuột để yên một chỗ hoặc bấm Space là chơi hết Pack
  $('.opb').innerHTML = !S.torn ? b('next', 'Mở Pack', 'Space', 1) : left ? (left > 1 || S.f[S.cur] ? b('all', `Lật nhanh (${left})`, 'A') : '') + b('next', S.f[S.cur] ? 'Thẻ tiếp' : 'Lật thẻ', 'Space', 1) : S.o.done();
  clearTimeout(S.wait); $('.opb').classList.toggle('hold', S.torn && !left); if (S.torn && !left) S.wait = setTimeout(() => $('.opb').classList.remove('hold'), 700); // vừa Bỏ qua xong bấm dồn thì không mua nhầm Pack tiếp
  if (had) $('.opb .pri')?.focus({ preventScroll: true });
}
// Màu chủ đạo của túi Pack: nhóm màu đậm chiếm nhiều chỗ nhất
function vivid(im) {
  const c = document.createElement('canvas'), h = {}, bin = []; c.width = 24; c.height = 40; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 40); const d = x.getImageData(0, 0, 24, 40).data, q = new T.Color();
  for (let i = 0; i < d.length; i += 4) { q.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255).getHSL(h); const k = Math.floor(h.h * 12), v = h.s * d[i + 3] * (1 - Math.abs(2 * h.l - 1)), b = bin[k] ||= { n: 0, m: 0 }; b.n += v; if (v > b.m) { b.m = v; b.h = h.h; } }
  const top = bin.filter(Boolean).sort((a, b) => b.n - a.n)[0]; return top?.n > 9e3 ? q.setHSL(top.h, .85, .5).getStyle() : '#ffe15a';
}
// Phím tắt: Space, Enter hoặc → là nút chính (đang diễn thì bỏ qua), A lật nhanh, S so đội hình, Esc đóng
const onKey = e => {
  if (e.key === 'Escape') { e.stopPropagation(); return S.o.close(); }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const main = [' ', 'Enter', 'ArrowRight'].includes(e.key), f = document.activeElement;
  if (main && e.key !== 'ArrowRight' && f?.matches('#op button:not(.pri):focus-visible')) return; // đang Tab tới nút khác thì bấm đúng nút đó
  const k = main ? 'Space' : e.key.toUpperCase(); if (!main && !/^[AS]$/.test(k)) return;
  e.preventDefault(); if (e.repeat || e.type === 'keyup') return;
  if (el.classList.contains('busy')) return main ? skip() : 0;
  if (!$('.opb').classList.contains('hold')) $(`.opb [data-k="${k}"]`)?.click();
};

export function close() { if (!el || el.hidden) return; cancelAnimationFrame(raf); tl?.kill(); tl = null; stop(.3); music(null, { fade: .4 }); w?.film?.stop(); el.hidden = true; document.body.classList.remove('opening'); for (const t of ['keydown', 'keyup']) document.removeEventListener(t, onKey); removeEventListener('resize', layout); }
// Dựng lớp HTML và cảnh 3D một lần; vẽ thử đủ ba cảnh để shader và ảnh nạp xong trước khi mở Pack, nhờ vậy lúc diễn không khựng
export function build() {
  if (el) return;
  el = document.createElement('div'); el.id = 'op'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Mở Pack'); el.tabIndex = -1; el.hidden = true; document.body.append(el);
  el.innerHTML = `<canvas></canvas><div class="ofilm"></div><canvas class="osign" width="1100" height="700" hidden></canvas>${LEDS.map(([a, b]) => `<canvas class="oled" width="${Math.round((b - a) * 2048)}" height="900" hidden></canvas>`).join('')}<div class="opk" data-o="next"></div><div class="hero" data-o="next"><div class="h3">${['hb', 'hf'].map(k => `<div class="${k}"><div class="hc"></div><svg class="hw" viewBox="0 0 1024 1536" aria-hidden="true"><use href="#cardwhite"/></svg></div>`).join('')}</div><div class="hs0"><i class="hs"></i></div></div><div class="ofl"></div>
<div class="oph"><h2></h2><b class="octr num"></b><button class="osnd" data-o="snd" aria-label="Âm thanh"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4.5v-15L7 9z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/><path class="off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button><button data-o="x" aria-label="Đóng">✕</button></div><div class="obot"><div class="oths"></div><div class="opb"></div></div><button class="oskip" data-o="skip">Bỏ qua<kbd>Space</kbd></button><p class="osay" role="status"></p>`;
  if (wanted()) { $('canvas').remove(); w = filmWorld($('.ofilm')); }
  else try { w = world($('canvas')); } catch (e) { console.warn('Không dựng được cảnh 3D, mở thẻ kiểu đơn giản', e); w = null; }
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-o]')?.dataset.o; if (!a) return; wake();
    if (a === 'x') return S.o.close(); if (a === 'skip') return skip(); if (a === 'snd') { setMuted(!isMuted()); snd(); return hum(); } if (tl) return;
    if (a === 'next') next(); else if (a === 'all') all(); else if (a[0] === 't') go(+a[1]);
  });
  prepare(); if (!w) return;
  if (w.film) { return; }
  S = { scene: '' }; layout(); drawLed(null, 0); w.fx.forEach(f => f.userData.fx.uT.value = .5);
  // vẽ thử từng cảnh, mỗi cảnh một nhịp riêng để trang không đứng hình; đang mở Pack thì thôi
  const warmUp = ([k, ...rest]) => { if (!k || !el.hidden) return; GROUPS.forEach(g => w[g].visible = g === k); w.cam.position.set(0, 3, k === 'tun' ? 13 : rest0); w.cam.lookAt(0, 3, -20); w.q < 2 ? w.comp.render(0) : w.r.render(w.sc, w.cam); setTimeout(warmUp, 120, rest); }, rest0 = rest.z;
  setTimeout(warmUp, 120, GROUPS);
}
// Vào trang Pack là tải ngầm phim: xé Pack và sân khấu trước, rồi đoạn ra mắt của hạng hay gặp; còn lại khi mở Pack mới tải
export function ahead(types) {
  if (!wanted() || navigator.connection?.saveData) return; const t = types.map(x => x.toLowerCase()), ks = ['n', 'r0', 'r1', 'r2', 'r3', 'r4', 'vip', 'leg'];
  warm([...t.map(x => `room-${x}.webp`), 'idle-n.webp', ...t.map(x => `burst-${x}.mp4`), 'idle-n.mp4', ...ks.slice(1).map(k => `idle-${k}.webp`), 'tunnel-r3.mp4', 'land-r3.mp4']);
}
const snd = () => $('.osnd').setAttribute('aria-pressed', !isMuted());
export function play(o) {
  close();
  build(); snd(); wake(); music('wait'); prepare().then(() => { if (!el.hidden && S.o === o) hum(); });
  S = { o, song: song(o.type), cs: o.cs, f: o.cs.map(() => false), cur: 0, torn: false, q: {}, scene: '', led: null, h3: $('.h3'), th: $('.oths'), say: $('.osay') };
  S.say.textContent = ''; S.th.innerHTML = ''; $('.oph h2').textContent = o.title; o.cs.forEach(c => { const i = o.info(c); pic(i.logo); pic(i.laneIcon); });
  const u = `img/packs/${o.type.toLowerCase()}.webp`; $('.opk').innerHTML = `${o.pack}<i class="pkw" style="--m:url(${u})"></i><i class="pkm" style="--m:url(${u})"><i class="pks"></i></i>`;
  if (w?.film) { const list = reels(); w.film.trim(list); S.reel = list; }
  el.hidden = false; el.classList.remove('busy'); document.body.classList.add('opening'); show('room'); w?.film?.need(S.reel); // ảnh căn hầm trước, phim sau
  Object.assign(hero, { s: 1, y: 0, r: 0, o: 0 }); Object.assign(pk, { s: 1, o: 1 });
  gsap.set($('.ofl'), { opacity: 0 }); layout(); Object.assign(view, { x: 0, y: 3, ty: tall ? 2.6 : 2.95, z: roomZ(), roll: 0, shake: 0 });
  if (w) { w.nova.scale.setScalar(.001); w.fx.forEach(f => f.userData.fx.uT.value = -1); const im = pic(u), c = () => { const v = vivid(im); paint(['wallL', 'wallR', 'neon', 'neon2'], v); }; im.complete && im.naturalWidth ? c() : im.addEventListener('load', c, { once: true }); }
  if (!calm.matches && w) { gsap.from(view, { z: view.z + 4, duration: .9, ease: 'power3.out' }); gsap.from(pk, { s: .6, o: 0, duration: .7, ease: 'back.out(1.6)' }); }
  el.focus({ preventScroll: true }); ui(); for (const t of ['keydown', 'keyup']) document.addEventListener(t, onKey); addEventListener('resize', layout); last = performance.now(); raf = requestAnimationFrame(frame);
}
if (new URLSearchParams(location.search).has('fx')) globalThis.FX = { get w() { return w; }, get tl() { return tl; }, get S() { return S; }, view, hero, Q, layout, frame, gsap }; // soi cảnh khi chỉnh: ?fx
