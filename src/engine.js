import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

T.ColorManagement.enabled = false
const {sin, cos, abs, min, max, PI, sqrt, floor, hypot, atan2, exp, sign} = Math
const clamp = (x, a, b) => max(a, min(b, x))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }
const wrap = a => atan2(sin(a), cos(a))
const $ = id => document.getElementById(id)
let seed = 7
const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const hash = (i, j) => { let k = Math.imul(i * 374761393 + j * 668265263, 1274126177); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0) / 4294967296 }
function noise(x, y) {
  const i = floor(x), j = floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j)
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1
}
const touch = matchMedia('(pointer:coarse)').matches

// ---------------------------------------------------------------- renderer
const renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'})
renderer.outputColorSpace = T.LinearSRGBColorSpace
renderer.autoClear = false
$('stageC').appendChild(renderer.domElement)
const scene = new T.Scene(), world = new T.Group(); scene.add(world)
const camera = new T.PerspectiveCamera(62, 1, .3, 1600)

// ---------------------------------------------------------------- moods
const V = (r, g, b) => new T.Vector3(r, g, b)
const C = h => { const c = new T.Color(h); return V(c.r, c.g, c.b) }
const moods = {
  pagi: {sun: V(.52, .66, -.42), lit: V(1.09, 1.06, .97), mid: V(.86, .9, .96), shade: V(.47, .52, .8), fog: C('#bfe5e6'), top: C('#0f7fcb'), sky: C('#4dbbe6'), low: C('#d3f1e8'), cloud: C('#ffffff'), cshade: C('#a4bcf0'), disc: C('#fffbe0'), ink: C('#14183a'), head: 0},
  senja: {sun: V(-.62, .3, .5), lit: V(1.2, .95, .74), mid: V(.92, .7, .78), shade: V(.42, .33, .66), fog: C('#f49c8a'), top: C('#35338f'), sky: C('#bd4f9b'), low: C('#ffb668'), cloud: C('#ffd0a0'), cshade: C('#a0509f'), disc: C('#fff0b0'), ink: C('#23103a'), head: 0},
  salji: {sun: V(-.5, .5, -.45), lit: V(1.03, 1.03, 1.02), mid: V(.8, .88, 1), shade: V(.56, .64, .94), fog: C('#dbe9f3'), top: C('#5f9fd0'), sky: C('#9cc8e6'), low: C('#eef4f4'), cloud: C('#ffffff'), cshade: C('#b4c8ea'), disc: C('#fffdf0'), ink: C('#1a2146'), head: 0},
  hujan: {sun: V(-.4, .75, -.35), lit: V(.94, .98, 1.02), mid: V(.72, .78, .88), shade: V(.42, .48, .7), fog: C('#a9bfca'), top: C('#50708f'), sky: C('#7f9db2'), low: C('#c4d3d6'), cloud: C('#dfe8ea'), cshade: C('#7088a4'), disc: C('#e8eeee'), ink: C('#151a36'), head: 0},
  malam: {sun: V(.3, .7, .55), lit: V(.56, .68, 1.04), mid: V(.36, .44, .8), shade: V(.17, .2, .47), fog: C('#263a78'), top: C('#080d2e'), sky: C('#142058'), low: C('#35559c'), cloud: C('#5a78c4'), cshade: C('#2a3a80'), disc: C('#f4f6e4'), ink: C('#060818'), head: 1}
}
const G = {
  uSun: {value: V(0, 1, 0)}, uLit: {value: V(1, 1, 1)}, uMid: {value: V(1, 1, 1)}, uShade: {value: V(1, 1, 1)},
  uFog: {value: V(1, 1, 1)}, uInk: {value: V(0, 0, 0)}, uHead: {value: 0},
  uCar: {value: V(0, 0, 0)}, uDir: {value: V(0, 0, 1)}, uRes: {value: new T.Vector2(1, 1)}, uPx: {value: 1}, uTime: {value: 0}, uSnow: {value: 0}, uBend: {value: 0}, uCurve: {value: null}
}
const NOISE = /*glsl*/`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
const COMMON = NOISE + /*glsl*/`
uniform vec3 uSun,uLit,uMid,uShade,uFog,uInk,uCar,uDir;uniform float uHead,uTime,uSnow;
// three flat tones, with an antialiased hard edge between them
float edge(float t,float x){float w=fwidth(x)*.8+1e-4;return smoothstep(t-w,t+w,x);}
vec3 cel(vec3 base,float l){return base*mix(uShade,mix(uMid,uLit,edge(.52,l)),edge(.08,l));}
vec3 lamps(vec3 col,vec3 base,vec3 w){
  if(uHead<.5)return col;
  vec3 d=w-uCar-vec3(0.,.6,0.);float r=length(d);float c=dot(d/max(r,.01),uDir);
  float a=edge(.84,c)*step(r,64.)*step(1.8,dot(d,uDir));float b=edge(.93,c)*step(r,38.);
  return mix(col,base*vec3(1.12,1.03,.74),a*.55+b*a*.4);
}
vec3 mist(vec3 col,vec3 w){
  float r=distance(w,cameraPosition);
  float f=1.-exp(-pow(r/430.,1.7));
  f=floor(f*9.+.5+(n2(w.xz*.05+w.y*.07)-.5)*.5)/9.;
  return mix(col,uFog,clamp(f,0.,1.));
}
`
const BEND = /*glsl*/`uniform highp sampler2D uCurve;uniform float uBend;
void bend(inout vec3 p,inout vec3 n){if(uBend<.5)return;float f=clamp(p.z*.5,0.,898.),i=floor(f);vec4 a=mix(texelFetch(uCurve,ivec2(int(i),0),0),texelFetch(uCurve,ivec2(int(i)+1,0),0),f-i);
float ax=abs(p.x),x=ax<30.?p.x:sign(p.x)*(30.+34.*tanh((ax-30.)/34.)),c=cos(a.w),s=sin(a.w);p=vec3(a.x+x*c,p.y+a.y,a.z-x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);}
`
const VERT = BEND + /*glsl*/`
attribute vec3 color;
varying vec3 vN,vW,vC,vO;varying vec2 vU;
void main(){
  vec4 p=vec4(position,1.);vec3 n=normal;vC=color;vO=position;vU=uv;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #ifdef USE_INSTANCING_COLOR
  vC*=instanceColor;
  #endif
  #endif
  vec4 w=modelMatrix*p;n=mat3(modelMatrix)*n;bend(w.xyz,n);vW=w.xyz;vN=normalize(n);
  gl_Position=projectionMatrix*viewMatrix*w;
}`
function cel(body = '', extra = {}, opts = {}) {
  return new T.ShaderMaterial({
    uniforms: {...G, ...extra}, vertexShader: VERT,
    fragmentShader: COMMON + 'varying vec3 vN,vW,vC,vO;varying vec2 vU;' + (opts.head || '') + /*glsl*/`
    void main(){
      vec3 N=normalize(vN);vec3 E=normalize(cameraPosition-vW);vec3 base=vC;float l=dot(N,uSun);float glow=0.;vec3 add=vec3(0.);
      ${body}
      vec3 col=lamps(cel(base,l),base,vW);col=mix(col,base,glow)+add;
      gl_FragColor=vec4(mist(col,vW),1.);
    }`, side: opts.side ?? T.FrontSide, polygonOffset: !!opts.offset, polygonOffsetFactor: -(opts.offset || 0), polygonOffsetUnits: -(opts.offset || 0) * 2
  })
}
// Ink: back faces pushed outward in screen space so line weight is drawn, not modelled
const inkMat = (w, lo = .3) => new T.ShaderMaterial({
  uniforms: {...G}, side: T.BackSide,
  vertexShader: BEND + /*glsl*/`attribute vec3 sn;uniform vec2 uRes;uniform float uPx;varying vec3 vW;
  void main(){vec4 p=vec4(position,1.);vec3 n=sn;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*p;n=mat3(modelMatrix)*n;bend(w.xyz,n);vW=w.xyz;n=normalize(n);
  vec4 c=projectionMatrix*viewMatrix*w;vec2 d=(projectionMatrix*viewMatrix*vec4(n,0.)).xy;
  d*=uRes;d/=max(length(d),1e-4);
  c.xy+=d*${w.toFixed(2)}*uPx*clamp(13./c.w,${lo.toFixed(2)},1.25)*2./uRes*c.w;gl_Position=c;}`,
  fragmentShader: COMMON + 'varying vec3 vW;void main(){gl_FragColor=vec4(mist(uInk,vW),1.);}'
})
const M = {
  flat: cel(),
  leaf: cel('base=mix(base,vec3(.95,.97,1.),uSnow*edge(.3,N.y+(n3(vW*1.7)-.5)*.55));l=l*.85+.1+(n3(vW*1.35)-.5)*.75;'),
  ink: inkMat(2.5), inkThin: inkMat(1.7, .25)
}

// ---------------------------------------------------------------- geometry helpers
function paint(g, hex) {
  g = g.index ? g.toNonIndexed() : g
  if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('color', new T.BufferAttribute(a, 3))
  return g
}
function inkNormals(g) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 500)).join()
  for (let i = 0; i < p.count; i++) {
    const k = key(i); let s = map.get(k); if (!s) map.set(k, s = {v: V(0, 0, 0), l: []})
    const v = V(n.getX(i), n.getY(i), n.getZ(i))
    if (!s.l.some(o => o.dot(v) > .98)) { s.l.push(v); s.v.add(v) }
  }
  const a = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { const s = map.get(key(i)).v.clone().normalize(); a.set([s.x, s.y, s.z], i * 3) }
  g.setAttribute('sn', new T.BufferAttribute(a, 3)); return g
}
const box = (w, h, d, x, y, z, hex) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), hex)
const cyl = (r, R, h, s, x, y, z, hex) => paint(new T.CylinderGeometry(r, R, h, s).translate(x, y, z), hex)
function inked(geo, mat = M.flat, ink = M.ink) {
  const g = new T.Group(); inkNormals(geo); g.add(new T.Mesh(geo, mat), new T.Mesh(geo, ink)); return g
}
function quads(list, hex) { // list of [a,b,c,d] corner arrays, counter-clockwise from outside
  const p = [], u = []
  for (const [a, b, c, d] of list) { p.push(...a, ...b, ...c, ...a, ...c, ...d); u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return paint(g, hex)
}

function blob(r, x, y, z, hex, sy = .8) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = V(p.getX(i), p.getY(i), p.getZ(i)), m = 1 + noise(a.x * 2.3 + x * 3 + 7, a.y * 2.3 + a.z * 1.7 + z) * .16; p.setXYZ(i, a.x * m, a.y * m * sy, a.z * m) } g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i) / sy, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z) } return paint(g.translate(x, y, z), hex) }
function palm() {
  const parts = [cyl(.16, .3, 7, 6, 0, 3.5, 0, '#9a7560')]
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .2, q = []; let px = .1, py = 7.1; for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5, X = 3.6 * t1, Y = 7.1 + 1.1 * sin(t1 * 2.1) - 2.3 * t1 * t1, w0 = .12 + .62 * sin(PI * min(1, t0 + .12)), w1 = k === 4 ? .02 : .12 + .62 * sin(PI * min(1, t1 + .12)); for (const s of [1, -1]) { const e = [[px, py, 0], [px, py - .26, s * w0], [X, Y - .26, s * w1], [X, Y, 0]]; q.push(e, [...e].reverse()) } px = X; py = Y } parts.push(quads(q, i % 2 ? '#3fa04c' : '#6cc04a').rotateY(a)) }
  return mergeGeometries(parts)
}
const kinds = {
  rain: mergeGeometries([cyl(.22, .42, 5, 6, 0, 2.3, 0, '#7d5a58'), blob(2.9, 0, 6.2, 0, '#2f9a5a'), blob(2.1, 2, 5.3, .8, '#2a8a58'), blob(2.2, -1.7, 5.4, -1, '#3aa858'), blob(1.8, .3, 7.8, -.4, '#58ba54')]),
  tall: mergeGeometries([cyl(.2, .5, 13, 6, 0, 6.3, 0, '#d8c3ae'), blob(2.7, 0, 13.6, 0, '#46a94e', .6), blob(1.9, 2.1, 12.6, .6, '#2f9156', .6), blob(1.9, -1.9, 12.9, -.8, '#38a050', .6)]),
  palm: palm(),
  bush: mergeGeometries([blob(.95, 0, .5, 0, '#4fb14a'), blob(.7, .9, .4, .3, '#3a9c50'), blob(.6, -.7, .35, .5, '#7cc84a')])
}
function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return t }
const tex = (map, cut) => cel(`vec4 m=texture2D(map,vU);${cut ? 'if(m.a<.5)discard;' : ''}base=m.rgb;l=max(l,.3);`, {map: {value: map}}, {head: 'uniform sampler2D map;', offset: cut ? 2 : 0, side: T.DoubleSide})
const FONT = '"Racing Sans One",Impact,sans-serif'
function face(w, h, mat) { const g = paint(new T.PlaneGeometry(w, h), '#fff'); return new T.Mesh(g, mat) }
// ---------------------------------------------------------------- skid marks and drawn smoke
const SK = 700, skP = new Float32Array(SK * 18), skG = new T.BufferGeometry(); skG.setAttribute('position', new T.BufferAttribute(skP, 3).setUsage(T.DynamicDrawUsage))
const skid = new T.Mesh(skG, new T.ShaderMaterial({uniforms: G, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: BEND + 'void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 n=vec3(0.);bend(w.xyz,n);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform vec3 uInk;void main(){gl_FragColor=vec4(uInk,.55);}'})); skid.frustumCulled = false; world.add(skid)
let skI = 0; const skLast = [null, null]
function mark(side, a, b) { const l = skLast[side]; if (l && l[0].distanceToSquared(a) < 9) { const q = [l[0], l[1], a, l[1], b, a]; q.forEach((v, i) => skP.set([v.x, v.y, v.z], skI * 18 + i * 3)); skI = (skI + 1) % SK; skG.attributes.position.needsUpdate = true } skLast[side] = [a, b] }
const PN = touch ? 110 : 170, puff = {i: 0, d: Array.from({length: PN}, () => ({t: 9, life: 1, p: V(0, 0, 0), v: V(0, 0, 0), s: 1, k: 0, r: 0}))}
const pg = new T.InstancedBufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3])
const pA = new T.InstancedBufferAttribute(new Float32Array(PN * 4), 4), pB = new T.InstancedBufferAttribute(new Float32Array(PN * 3), 3); pg.setAttribute('a', pA); pg.setAttribute('b', pB)
const smoke = new T.Mesh(pg, new T.ShaderMaterial({
  uniforms: G, vertexShader: BEND + 'attribute vec4 a;attribute vec3 b;varying vec2 u;varying vec3 vb;varying vec3 vW;void main(){u=position.xy;vb=b;vec3 w=a.xyz,n=vec3(0.);bend(w,n);vec4 m=viewMatrix*vec4(w,1.);vW=w;m.xy+=position.xy*a.w*smoothstep(1.4,4.6,-m.z);gl_Position=projectionMatrix*m;}',
  fragmentShader: COMMON + /*glsl*/`varying vec2 u;varying vec3 vb,vW;void main(){
    float t=vb.x,sd=vb.y,c=cos(sd),s=sin(sd);vec2 q=mat2(c,s,-s,c)*u;float r=length(q),a=atan(q.y,q.x);
    if(vb.z>.5){float st=.34+.55*pow(abs(cos(a*2.5)),7.);if(r>st)discard;gl_FragColor=vec4(r>st-.12?uInk:vec3(1.,.86,.2),1.);return;}
    float R=.76+.1*abs(sin(a*3.+sd))+.06*sin(a*5.+sd*2.);if(r>R)discard;
    vec2 hc=vec2(.18,-.12);float hole=smoothstep(.42,1.,t)*1.15;float hr=length(q-hc)+.09*sin(a*4.+sd);if(hr<hole)discard;
    float ink=step(R-.085*(1.-t*.4),r);
    float sp=abs(fract((a/6.2832)+r*1.9)-.5);ink=max(ink,step(vb.z,.1)*step(sp,.045)*step(.2,r)*step(r,.55)*step(.0,sin(a+sd)));
    if(hole>.02)ink=max(ink,step(hr,hole+.06));
    vec3 col=cel(vb.z>.1?vec3(.70,.88,.95):vec3(.98,.98,1.),dot(normalize(vec3(u,.6)),normalize(vec3((viewMatrix*vec4(uSun,0.)).xy,.5)))-.15);
    gl_FragColor=vec4(mist(mix(col,uInk,ink),vW),1.);}`
})); smoke.frustumCulled = false; scene.add(smoke)
function emit(p, vx, vy, vz, s, life, k = 0) { const d = puff.d[puff.i = (puff.i + 1) % PN]; d.t = 0; d.life = life; d.p.copy(p); d.v.set(vx, vy, vz); d.s = s; d.k = k; d.r = rnd() * 6.3 }
function puffs(dt) { puff.d.forEach((d, i) => { d.t += dt; const t = d.t / d.life; if (t < 1) { d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - (d.k === .3 ? .5 : 1.8) * dt); if (d.k === .3) d.v.y -= 15 * dt; pA.setXYZW(i, d.p.x, d.p.y, d.p.z, d.s * (d.k ? 1 - t * .6 : .35 + .9 * sqrt(t))) } else pA.setW(i, 0); pB.setXYZ(i, t, d.r, d.k) }); pA.needsUpdate = pB.needsUpdate = true }

// ---------------------------------------------------------------- painted sky: drawn once per mood into a texture
const skyRT = new T.WebGLRenderTarget(touch ? 2048 : 3072, 1024, {depthBuffer: false})
const fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.PlaneGeometry(2, 2)
const skyU = {top: {value: V(0, 0, 0)}, sky: {value: V(0, 0, 0)}, low: {value: V(0, 0, 0)}, cloud: {value: V(0, 0, 0)}, cshade: {value: V(0, 0, 0)}, disc: {value: V(0, 0, 0)}, uSun: G.uSun, uFog: G.uFog, uInk: G.uInk, uHead: G.uHead}
const painter = new T.Scene(); painter.add(new T.Mesh(tri, new T.ShaderMaterial({
  uniforms: skyU, depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: NOISE + /*glsl*/`varying vec2 u;uniform vec3 top,sky,low,cloud,cshade,disc,uSun,uFog,uInk;uniform float uHead;
  float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.14+n3(p*9.+1.)*.09;}
  float e(float t,float x,float w){return smoothstep(t-w,t+w,x);}
  void main(){float az=u.x*6.28318,el=u.y*1.3-.06;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
    float g=el+(fb(d*2.)-.5)*.1;vec3 c=mix(low,sky,e(.13,g,.012)*.5+e(.26,g,.012)*.5);c=mix(c,top,e(.5,g,.014)*.55+e(.82,g,.014)*.45);
    vec3 S=normalize(uSun);float sd=dot(d,S);c=mix(c,disc,e(.972,sd,.0006)*.28);c=mix(c,disc,e(.9955,sd,.0004));
    if(uHead>.5){vec3 q=d*150.;float st=step(.9972,h31(floor(q)))*step(length(fract(q)-.5),.3);c+=st*.8*step(.2,el);}
    float cov=.6-.17*e(.12,el,.1)*(1.-e(.42,el,.2));vec3 p=d*vec3(3.1,5.2,3.1)+vec3(1.7,0.,4.2);float n=fb(p),m=fb(p+S*.17);
    float in_=e(cov,n,.0035);vec3 cc=mix(cshade,cloud,e(-.012,n-m+(n-cov)*.25,.004));cc=mix(cc,mix(cshade,cloud,.55),(1.-e(.03,n-cov,.003))*.5);
    c=mix(c,cc,in_);c=mix(c,mix(uInk,cshade,.45),(1.-smoothstep(.0016,.0044,abs(n-cov)))*.85);
    for(int i=0;i<3;i++){float k=float(i);vec3 a=vec3(sin(az),k*5.,cos(az))*(2.6+k*1.6);float h=.155-.048*k+(n3(a)-.5)*.17+(n3(a*3.1)-.5)*.05+(n3(a*11.)-.5)*.012;
      vec3 rc=mix(uFog,mix(uInk,sky,.42)*vec3(.7,1.05,.95),.24+.15*k);float mi=e(h-.05-.02*n3(a*4.),el,.004);rc=mix(mix(rc,uFog,.5),rc,mi);
      float w=1.-e(h,el,.0014);c=mix(c,rc,w);c=mix(c,mix(uInk,uFog,.35-.1*k),(1.-smoothstep(.0012,.003,abs(el-h)))*.8);}
    c=mix(uFog,c,smoothstep(-.03,.03,el));gl_FragColor=vec4(c,1.);}`
})))
const dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({uniforms: {m: {value: skyRT.texture}}, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}', fragmentShader: 'varying vec3 d;uniform sampler2D m;void main(){vec3 n=normalize(d);gl_FragColor=texture2D(m,vec2(fract(atan(n.x,n.z)/6.28318),clamp((asin(clamp(n.y,-1.,1.))+.06)/1.3,.002,.998)));}'})); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome)
let mood = 'pagi'
function setMood(k) {
  mood = k; const m = moods[k]; G.uSun.value.copy(m.sun).normalize(); for (const [u, f] of [['uLit', 'lit'], ['uMid', 'mid'], ['uShade', 'shade'], ['uFog', 'fog'], ['uInk', 'ink']]) G[u].value.copy(m[f]); G.uHead.value = m.head
  for (const f of ['top', 'sky', 'low', 'cloud', 'cshade', 'disc']) skyU[f].value.copy(m[f])
  renderer.setRenderTarget(skyRT); renderer.render(painter, fsCam); renderer.setRenderTarget(null)
}

// ---------------------------------------------------------------- speed lines
const fxU = {k: {value: 0}, t: {value: 0}, asp: {value: 1}, c: {value: new T.Vector2(0, 0)}}
const fx = new T.Scene(); fx.add(new T.Mesh(tri, new T.ShaderMaterial({uniforms: fxU, transparent: true, depthTest: false, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: NOISE + /*glsl*/`varying vec2 u;uniform float k,t,asp;uniform vec2 c;void main(){vec2 q=(u-c)*vec2(max(asp,.8),max(1.,1./asp)*.9);float r=length(q),a=atan(q.y,q.x)/6.28318;
  float n=0.;for(int i=0;i<2;i++){float m=i==0?90.:151.;float id=floor(a*m),f=abs(fract(a*m)-.5);float h=h21(vec2(id+m,floor(t*14.)+float(i)*7.));float r0=1.28-.42*k+h*.5;float w=smoothstep(r0,r0+.9,r)*.46;n=max(n,step(.62-.2*k,h21(vec2(id,m+floor(t*14.))))*step(f,w));}
  if(n<.5||k<.03)discard;gl_FragColor=vec4(1.,1.,1.,.88*min(1.,k*1.6));}`})))

