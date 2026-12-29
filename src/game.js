
// ================================================================ BREAK HARD
const WALL_Z = 1200, RH = 6.5
const gloss = cel(/*glsl*/`vec3 rf=reflect(-E,N);float hz=rf.y+(n2(rf.xz*5.)-.5)*.12;l=l*.8+.2;add=vec3(.15,.18,.22)*edge(.34,hz)*(1.-edge(.46,hz))*uLit+vec3(.45)*edge(.955,dot(rf,uSun));`)
const glassM = cel(/*glsl*/`vec3 rf=reflect(-E,N);float st=fract((vO.y*.9+vO.z*.55+vO.x*.7)*.7+rf.x*.6+rf.z*.4);base=mix(vec3(.10,.15,.33),vec3(.32,.55,.80),edge(.62,st)*(1.-edge(.8,st))+edge(.86,st)*(1.-edge(.91,st)));l=.4;glow=.35;`)
const uBrake = {value: 0}
const tailM = cel('base=mix(base,vec3(1.,.36,.3),uBrake);glow=.5+.5*uBrake;', {uBrake}, {head: 'uniform float uBrake;'}), lightM = cel('glow=1.;')

// ---------------------------------------------------------------- test track
const uWet = {value: 0}, uHill = {value: 0}
{
  const g = quads(Array.from({length: 450}, (_, i) => [[RH + 1.2, 0, i * 4], [-RH - 1.2, 0, i * 4], [-RH - 1.2, 0, i * 4 + 4], [RH + 1.2, 0, i * 4 + 4]]), '#fff')
  world.add(new T.Mesh(g, cel(/*glsl*/`
    float x=vO.x,s=vO.z,ax=abs(x),d=${WALL_Z}.-s;l=.85;
    float pat=n2(vec2(x*.5,s*.045));base=mix(vec3(.36,.38,.50),vec3(.42,.44,.56),edge(.5,pat));
    base=mix(base,vec3(.30,.32,.45),edge(.8,n2(vec2(x*6.,s*.3)))*.5);
    float wear=edge(.13,n2(vO.xz*3.));
    base=mix(base,vec3(.97,.96,.9),max((1.-edge(.09,abs(ax-5.9))),(1.-edge(.08,abs(ax-2.1)))*step(fract(s/9.),.45))*wear);
    // last 50 m: painted danger zone with a line every 10 m
    float z=step(0.,d)*step(d,50.)*step(ax,5.8);float ht=step(.5,fract((x+s)/3.2));
    base=mix(base,mix(vec3(.93,.29,.22),vec3(.98,.95,.86),ht),z*wear*.92*step(4.9,ax));
    base=mix(base,vec3(.98,.95,.86),z*(1.-edge(.14,abs(fract(d/10.+.5)-.5)*10.))*wear);
    base=mix(base,vec3(.70,.27,.27),z*.35);
    base=mix(base,vec3(.78,.42,.27),step(6.5,ax));
    if(uSnow>.5){float rut=1.-smoothstep(.22,.5,abs(abs(ax-.8)-.0));rut=max(rut,1.-smoothstep(.2,.5,abs(ax-3.6)));
      float cv=edge(.42,n2(vO.xz*vec2(.8,.12))*.6+n2(vO.xz*1.7)*.35+.22-rut*.42);base=mix(base*1.15,mix(vec3(.86,.91,1.),vec3(.97,.98,1.),edge(.5,n2(vO.xz*vec2(.5,.1)))),cv);}
    if(uWet>.5){base*=.72;float pu=edge(.6,n2(vO.xz*vec2(.35,.09))+.12*n2(vO.xz*1.3));base=mix(base,mix(uFog,uLit*.6,.25),pu*.55*step(ax,6.5));}`, {uWet}, {head: 'uniform float uWet;'})))
  // rolling grass either side
  const nx = 56, nz = 180, p = [], ix = [], H = (x, z) => -.12 + smooth(9, 110, abs(x)) * (13 + noise(x * .012, z * .009) * 22 + noise(x * .03, z * .03 + 5) * 7) + smooth(150, 330, abs(x)) * 45
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, x = sign(u) * abs(u) ** 1.7 * 360, z = j * 10 - 60; p.push(x, H(x, z) - (abs(x) < 9 ? .1 : 0), z) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; ix.push(a, c, b, b, c, c + 1) }
  const t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute(p, 3)); t.setIndex(ix); t.computeVertexNormals(); t.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.length).fill(1), 3)); t.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2))
  world.add(new T.Mesh(t, cel(/*glsl*/`float ax=abs(vO.x);
    vec3 a=mix(vec3(.30,.62,.30),vec3(.42,.74,.32),edge(.5,n2(vO.xz*.09)+.2*n2(vO.xz*.5)-.1));
    vec3 b=mix(vec3(.12,.45,.35),vec3(.20,.57,.34),edge(.55,n2(vO.xz*.12)+.25*n2(vO.xz*.45)-.1));
    base=mix(a,b,edge(.5,smoothstep(26.,60.,ax)+(n2(vO.xz*.05)-.5)*.5));
    base=mix(base,vec3(.80,.44,.27),(1.-edge(.5,smoothstep(7.,11.,ax)+(n2(vO.xz*.6)-.5)*.7)));
    if(uHill>0.){float yy=vW.y/2.6+(n2(vO.xz*.12)-.5)*.35;float ln=edge(.78,abs(fract(yy)-.5)*2.);base=mix(base,mix(base*1.18,base*vec3(.62,.7,.72),ln),step(8.2,ax));}
    base=mix(base,mix(vec3(.84,.90,1.),vec3(.98,.99,1.),edge(.45,n2(vO.xz*.08)+.2*n2(vO.xz*.6)-.1)),uSnow*edge(.2,n2(vO.xz*.45+9.)));
    l=l*1.1-.1+(n2(vO.xz*.2)-.5)*.25;`, {uHill}, {head: 'uniform float uHill;'})))
  Object.values(kinds).forEach(inkNormals)
  const inRamp = (x, z) => { const q = z - (WALL_Z - 169); return q > -5 && q < 80 && x > 4 && abs(x - q * q / 150) < 9 }
  const lists = {}; for (let z = 0; z < 1700; z += 7) for (const sd of [1, -1]) {
    if (rnd() < .5 && !(z > 1120 && z < 1290)) { const x = sd * (13 + rnd() ** 1.6 * 70), k = rnd() < .45 ? 'rain' : rnd() < .5 ? 'palm' : 'tall'; if (!inRamp(x, z)) ((lists[k] ||= {})[floor(z / 170)] ||= []).push([x, H(x, z) - .3, z, .8 + rnd() * .6]) }
    if (rnd() < .6) { const x = sd * (9.6 + rnd() * 5); if (z > 1100 && z < 1230 || inRamp(x, z)) continue; ((lists.bush ||= {})[floor(z / 170)] ||= []).push([x, H(x, z) - .1, z, .6 + rnd() * .8]) }
  }
  const m = new T.Matrix4(), q = new T.Quaternion(), up = V(0, 1, 0)
  for (const k in lists) for (const c in lists[k]) { const L = lists[k][c], a = new T.InstancedMesh(kinds[k], M.leaf, L.length), b = new T.InstancedMesh(kinds[k], M.inkThin, L.length); L.forEach(([x, y, z, s], i) => { m.compose(V(x, y, z), q.setFromAxisAngle(up, rnd() * 6), V(s, s, s)); a.setMatrixAt(i, m); b.setMatrixAt(i, m); const t = .85 + rnd() * .3; a.setColorAt(i, new T.Color(t, t, t)) }); a.computeBoundingSphere(); b.computeBoundingSphere(); world.add(a, b) }
}
// The tunnel descent. The order of its bends follows the real road south of the tunnel (long right, left, right), squeezed to game length.
const BENDS = [{a: 655, b: 393, R: 125, dir: -1, lim: 70}, {a: 323, b: 229, R: 90, dir: 1, lim: 60}, {a: 169, b: 110, R: 75, dir: -1, lim: 50}], TOTAL = 755 // metres from the wall
const curve = {n: 900, X: [], Y: [], Z: [], h: [], g: []}
{
  let k = Array.from({length: 900}, (_, i) => { const d = WALL_Z - i * 2, q = BENDS.find(v => d <= v.a && d >= v.b); return q ? q.dir / q.R : 0 }); k = k.map((_, i) => { let t = 0; for (let j = -5; j <= 5; j++) t += k[clamp(i + j, 0, 899)]; return t / 11 })
  let x = 0, z = 0, hd = 0, y = 0; for (let i = 0; i < 900; i++) { const d = WALL_Z - i * 2, gr = .2 * smooth(760, 640, d) * smooth(40, 150, d); curve.X.push(x); curve.Y.push(y); curve.Z.push(z); curve.h.push(hd); curve.g.push(gr); hd += k[i] * 2; x += sin(hd) * 2; z += cos(hd) * 2; y -= gr * 2 }
  const y0 = curve.Y[WALL_Z / 2]; curve.Y = curve.Y.map(v => v - y0); const a = new Float32Array(3600); for (let i = 0; i < 900; i++) a.set([curve.X[i], curve.Y[i], curve.Z[i], curve.h[i]], i * 4)
  const t = new T.DataTexture(a, 900, 1, T.RGBAFormat, T.FloatType); t.needsUpdate = true; G.uCurve.value = t
}
const along = (k, z) => { const f = clamp(z / 2, 0, 898), i = floor(f); return lerp(curve[k][i], curve[k][i + 1], f - i) }
function bendPt(v) { if (!G.uBend.value) return v; const hd = along('h', v.z), ax = abs(v.x), x = ax < 30 ? v.x : sign(v.x) * (30 + 34 * Math.tanh((ax - 30) / 34)); return v.set(along('X', v.z) + x * cos(hd), v.y + along('Y', v.z), along('Z', v.z) - x * sin(hd)) }
const toWorld = v => bendPt(world.localToWorld(v))
const rampX = q => q > 0 ? q * q / 150 : 0, rampY = q => max(0, q - 26) * .1
const descent = new T.Group(); descent.visible = false; world.add(descent)
function limTex(t) { return tex(sheet(256, 256, c => { c.fillStyle = '#e02b2b'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(128, 128, 94, 0, 7); c.fill(); c.fillStyle = '#15183a'; c.font = `122px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 124, 136) }), true) }
function buildDescent() {
  // tunnel: we start inside it
  const z0 = WALL_Z - 830, z1 = WALL_Z - 690, R = 8.6, tube = [], tl = []; for (let z = z0; z < z1; z += 5) for (let i = 0; i < 12; i++) { const p = (j, zz) => { const a = j / 12 * PI; return [cos(a) * R, sin(a) * R * .92 - .2, zz] }; tube.push([p(i, z), p(i + 1, z), p(i + 1, z + 5), p(i, z + 5)]) }
  descent.add(new T.Mesh(quads(tube, '#8b90b4'), cel('base=mix(base,vec3(.95,.93,.84),step(vO.y,2.2)*step(.9,vO.y));base*=.86+.14*step(.08,fract(vO.z/5.));l=.0;', {}, {side: T.DoubleSide})))
  for (let z = z0 + 4; z < z1; z += 9) for (const x of [2.6, -2.6]) tl.push(box(.5, .12, 3.6, x, 7.2, z, '#ffe9a0')); descent.add(new T.Mesh(mergeGeometries(tl), lightM))
  const rim = []; for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * PI; rim.push(paint(new T.BoxGeometry(2, 1.1, 1.4).rotateZ(a + PI / 2).translate(cos(a) * 9.1, sin(a) * 8.4 - .2, z1), i % 2 ? '#fff3dc' : '#ef3e36')) } descent.add(inked(mergeGeometries(rim)))
  // guard rails, open where the escape lane leaves
  const rails = []; for (const sd of [1, -1]) for (let d = 688; d > 62; d -= 4) { if (sd > 0 && d < 152 && d > 128) continue; const z = WALL_Z - d; rails.push(box(.12, .34, 4.02, sd * 7, .66, z + 2, '#dfe6f2')); if (d % 8 === 0) rails.push(box(.14, .8, .14, sd * 7.12, .35, z, '#8e9ab8')) }
  const rg = mergeGeometries(rails); descent.add(inked(rg, M.flat, M.inkThin))
  const chev = tex(sheet(128, 128, (c, w) => { c.fillStyle = '#ffc917'; c.fillRect(0, 0, w, w); c.fillStyle = '#15183a'; c.beginPath(); c.moveTo(26, 12); c.lineTo(68, 12); c.lineTo(108, 64); c.lineTo(68, 116); c.lineTo(26, 116); c.lineTo(66, 64); c.fill() }))
  const cg = mergeGeometries([box(1.5, 1.5, .1, 0, 1.95, 0, '#15183a'), box(.12, 1.6, .12, 0, .6, .06, '#8e9ab8')]); inkNormals(cg)
  const lp = mergeGeometries([paint(new T.CylinderGeometry(1.12, 1.12, .1, 26).rotateX(PI / 2).translate(0, 3.1, 0), '#15183a'), box(.14, 3.2, .14, 0, 1.2, .06, '#8e9ab8')]); inkNormals(lp)
  for (const v of BENDS) {
    for (let d = v.a - 14; d > v.b - 8; d -= 17) { if (v.lim === 50 && d > 127) continue; const g = new T.Group(), f = face(1.36, 1.36, chev); f.position.set(0, 1.95, -.07); f.rotation.y = PI; if (v.dir > 0) f.scale.x = -1; g.add(new T.Mesh(cg, M.flat), new T.Mesh(cg, M.inkThin), f); g.position.set(-v.dir * 8.3, 0, WALL_Z - d); g.rotation.y = -v.dir * -.35; descent.add(g) }
    const m = limTex(v.lim); for (const d of [v.a + 52, v.a + 6]) for (const sd of [1, -1]) { if (d > 688) continue; const g = new T.Group(), f = face(2.1, 2.1, m); f.position.set(0, 3.1, -.07); f.rotation.y = PI; g.add(new T.Mesh(lp, M.flat), new T.Mesh(lp, M.inkThin), f); g.position.set(sd * 8.5, 0, WALL_Z - d); g.rotation.y = -sd * .12; descent.add(g) }
  }
  // gravel escape lane: carries straight on where the last bend turns away, and climbs
  // It peels off the left edge of the road, so the tarmac itself never points at it.
  const rq = [], sk = [], Z0 = WALL_Z - 169; for (let q = 18; q < 63; q += 1.5) { const P = (k, sd, dy = 0) => [sd > 0 ? max(6.3, rampX(k) + 4.4) : max(6.2, rampX(k) - 4), rampY(k) + .07 + dy, Z0 + k]; rq.push([P(q, 1), P(q, -1), P(q + 1.5, -1), P(q + 1.5, 1)]); for (const sd of [1, -1]) { const e = [P(q, sd), P(q + 1.5, sd), P(q + 1.5, sd, -7), P(q, sd, -7)]; if (q > 27) sk.push(sd > 0 ? e : [...e].reverse()) } }
  descent.add(new T.Mesh(quads(rq, '#e2b877'), cel(`float rp=abs(fract(vO.z/1.6+n2(vO.xz*.6)*.35)-.5)*2.;base=mix(base,vec3(.70,.50,.33),edge(.62,rp));base=mix(base,vec3(.95,.80,.55),edge(.72,n2(vO.xz*2.3)));float q=vO.z-${Z0}.;float ck=mod(floor(vO.x/1.3)+floor(vO.z/1.3),2.);base=mix(base,mix(vec3(.93,.22,.18),vec3(1.,.98,.92),ck),step(q,36.));l=.8;`)), new T.Mesh(quads(sk, '#b98a5c'), cel('', {}, {side: T.DoubleSide})))
  // right-turn arrows on the tarmac before the last bend
  const arrow = tex(sheet(256, 512, c => { c.strokeStyle = c.fillStyle = '#fffbe8'; c.lineWidth = 46; c.lineJoin = 'round'; c.beginPath(); c.moveTo(80, 500); c.lineTo(80, 250); c.quadraticCurveTo(80, 160, 160, 160); c.stroke(); c.beginPath(); c.moveTo(150, 70); c.lineTo(250, 160); c.lineTo(150, 250); c.fill() }), true)
  for (const d of [232, 206, 182]) { const z = WALL_Z - d, n = 4, L = 9; const g = []; for (let i = 0; i < n; i++) g.push([[-2.5, .05, z + i * L / n], [-5.5, .05, z + i * L / n], [-5.5, .05, z + (i + 1) * L / n], [-2.5, .05, z + (i + 1) * L / n]]); const m = quads(g, '#fff'), u = m.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (floor(i / 6) + u.getY(i)) / n); descent.add(new T.Mesh(m, arrow)) }
  const tyres = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) tyres.push(paint(new T.CylinderGeometry(.62, .62, .5, 12).translate(rampX(63) - 3 + i * 1.28, rampY(63) + .32 + j * .5, Z0 + 63), j % 2 ? '#ef3e36' : '#20243f')); descent.add(inked(mergeGeometries(tyres)))
  const es = tex(sheet(640, 330, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = '#15183a'; c.font = `92px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ESCAPE LANE', w / 2, 66, w - 40); c.font = '600 58px "Barlow Condensed",sans-serif'; c.fillText('Laluan kecemasan', w / 2, 142); c.fillText('Brake failure only', w / 2, 206); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fffbe8' : '#ef3e36'; c.fillRect(i * 40, 250 + j * 40, 40, 40) } }))
  const ep = mergeGeometries([box(6.2, 3.3, .12, 0, 4.4, 0, '#15183a'), box(.2, 4, .2, -2.2, 1.6, .08, '#8e9ab8'), box(.2, 4, .2, 2.2, 1.6, .08, '#8e9ab8')]); inkNormals(ep)
  { const g = new T.Group(), f = face(5.94, 3.06, es); f.position.set(0, 4.4, -.08); f.rotation.y = PI; g.add(new T.Mesh(ep, M.flat), new T.Mesh(ep, M.inkThin), f); g.position.set(11.6, 0, WALL_Z - 160); g.rotation.y = -.1; descent.add(g) }
}
let zList = null
function setBend(on) {
  G.uBend.value = on ? 1 : 0; descent.visible = !!on; for (const g of rampSigns) g.visible = !on; const all = [world, car.g]
  for (const o of all) o.traverse(m => { if (m.isMesh) { m.userData.fc ??= m.frustumCulled; m.frustumCulled = on ? false : m.userData.fc } })
  if (!zList) { zList = []; world.traverse(m => { if (m.isInstancedMesh && m.boundingSphere) zList.push(m) }) } if (!on) for (const m of zList) m.visible = true
}

// the flood: a brown pool across the road, before the wall
const F0 = 84, F1 = 58, LIM = 50 / 3.6, uV = {value: 0} // metres from the wall; limit in m/s
const water = new T.Group(); water.visible = false; world.add(water)
{
  const g = paint(new T.PlaneGeometry(64, 40, 1, 1).rotateX(-PI / 2).translate(0, .2, WALL_Z - (F0 + F1) / 2), '#fff')
  water.add(new T.Mesh(g, cel(/*glsl*/`
    float hz=${((F0 - F1) / 2).toFixed(1)};float dz=abs(vO.z-${(WALL_Z - (F0 + F1) / 2).toFixed(1)}),ax=abs(vO.x);
    float sd=min(hz-dz,(24.-ax)*.5)+(n2(vO.xz*vec2(.22,.5))-.5)*3.2;if(sd<0.)discard;
    float t=uTime;float w=n2(vO.xz*vec2(.35,.9)+vec2(t*.25,t*.5))+.4*n2(vO.xz*vec2(1.1,2.3)-vec2(t*.5,0.));
    base=mix(vec3(.55,.40,.30),vec3(.68,.51,.36),edge(.62,w));base=mix(base,mix(uFog,vec3(.5,.72,.85),.4),edge(.88,w)*.8);
    float foam=1.-edge(.3,sd);foam=max(foam,(1.-edge(.1,abs(sd-1.3-.35*sin(t*1.6+vO.x))))*.8);base=mix(base,vec3(.98,.97,.92),foam);l=.75;`)))
}
function floodSigns() {
  const post = mergeGeometries([paint(new T.CylinderGeometry(1.12, 1.12, .1, 26).rotateX(PI / 2).translate(0, 3.3, 0), '#15183a'), box(.14, 3.2, .14, 0, 1.2, .06, '#8e9ab8'), box(2.5, .72, .1, 0, 1.75, 0, '#15183a')]); inkNormals(post)
  const lim = tex(sheet(256, 256, (c, w) => { c.fillStyle = '#e02b2b'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(128, 128, 94, 0, 7); c.fill(); c.fillStyle = '#15183a'; c.font = `122px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 124, 136) }), true)
  const txt = tex(sheet(384, 104, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = '#15183a'; c.font = `84px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANJIR', w / 2, h / 2 + 6) }))
  for (const d of [F0 + 6, F0 + 75]) for (const s of [1, -1]) { const g = new T.Group(), a = face(2.1, 2.1, lim), t = face(2.36, .6, txt); a.position.set(0, 3.3, -.07); t.position.set(0, 1.75, -.07); a.rotation.y = t.rotation.y = PI; g.add(new T.Mesh(post, M.flat), new T.Mesh(post, M.inkThin), a, t); if (s < 0) rightSigns.push(g); g.position.set(s * 8.1, 0, WALL_Z - d); g.rotation.y = -s * .12; water.add(g) }
}
// stone blocks with level tops, stepping down beside the hill: geometry is pre-tilted the other way, so the shear leaves it upright
const steps = new T.Group(); steps.visible = false; world.add(steps)
function hillSteps(k) {
  const L = 9, parts = []; for (let z = WALL_Z - 430, i = 0; z < WALL_Z - 58; z += L, i++) for (const sd of [1, -1]) {
    const h = k * L + .55, g = new T.BoxGeometry(1.3, h, L - .12).translate(sd * 10.6, .55 - h / 2 + k * L * .5, z), p = g.attributes.position
    const cap = new T.BoxGeometry(1.6, .22, L).translate(sd * 10.6, .62 + k * L * .5, z)
    for (const q of [g, cap]) { const a = q.attributes.position; for (let j = 0; j < a.count; j++) a.setY(j, a.getY(j) + k * (a.getZ(j) - z)) }
    parts.push(paint(g, i % 2 ? '#c9b8a8' : '#b8a69c'), paint(cap, '#fff3dc'))
  }
  steps.add(inked(mergeGeometries(parts), M.flat, M.inkThin))
  const m = tex(sheet(256, 256, (c, w) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, w); c.fillStyle = '#15183a'; c.beginPath(); c.moveTo(24, 92); c.lineTo(232, 176); c.lineTo(24, 176); c.fill(); c.font = `64px ${FONT}`; c.textAlign = 'center'; c.fillText('CURAM', w / 2, 240, 220); c.font = `58px ${FONT}`; c.fillText('38%', 180, 74) }))
  const post = mergeGeometries([box(2.3, 2.3, .1, 0, 3, 0, '#15183a'), box(.14, 3, .14, 0, 1, .06, '#8e9ab8')]); inkNormals(post)
  for (const d of [330, 250]) { const g = new T.Group(), f = face(2.12, 2.12, m); f.position.set(0, 3, -.07); f.rotation.y = PI; g.add(new T.Mesh(post, M.flat), new T.Mesh(post, M.inkThin), f); g.position.set(8.6, 0, WALL_Z - d); steps.add(g) }
}
const rightSigns = [], rampSigns = []
function props() {
  hillSteps(.38); buildDescent()
  floodSigns()
  const post = mergeGeometries([box(2.5, 1.7, .1, 0, 2.6, 0, '#15183a'), box(.12, 2, .12, -.8, .9, 0, '#8e9ab8'), box(.12, 2, .12, .8, .9, 0, '#8e9ab8')]); inkNormals(post)
  for (const d of [500, 400, 300, 200, 150, 100, 50]) {
    const hot = d <= 100, m = tex(sheet(256, 170, (c, w, h) => { c.fillStyle = hot ? '#ef3e36' : '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = hot ? '#fff8ea' : '#15183a'; c.font = `124px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, w / 2, h / 2 + 8, w - 24) }))
    for (const s of [1, -1]) { const g = new T.Group(), f = face(2.34, 1.54, m); f.position.set(0, 2.6, -.07); f.rotation.y = PI; g.add(new T.Mesh(post, M.flat), new T.Mesh(post, M.inkThin), f); if (s < 0) rightSigns.push(g); else if (d === 150 || d === 100) rampSigns.push(g); g.position.set(s * 8.9, 0, WALL_Z - d); g.rotation.y = -s * .12; world.add(g) }
  }
  // grandstand of crash-test dummies, on the left of the finish
  const st = []; for (let i = 0; i < 5; i++) st.push(box(2, .9 + i * .9, 46, 12.6 + i * 2, (.9 + i * .9) / 2 - .1, WALL_Z - 27, i % 2 ? '#2f9bb5' : '#48b7c8'))
  st.push(box(12, .3, 48, 17, 8.6, WALL_Z - 27, '#ef3e36')); for (const z of [-50, -27, -4]) st.push(box(.3, 9, .3, 22.4, 4.2, WALL_Z + z, '#8e9ab8'))
  world.add(inked(mergeGeometries(st)))
  const dg = mergeGeometries([paint(new T.CylinderGeometry(.24, .3, .62, 8).translate(0, .31, 0), '#ffffff'), paint(new T.IcosahedronGeometry(.25, 1).translate(0, .84, 0), '#ffc21a')]); inkNormals(dg)
  const n = 150, a = new T.InstancedMesh(dg, M.flat, n), b = new T.InstancedMesh(dg, M.inkThin, n), cols = ['#ffffff', '#ffb4a6', '#b7ecff', '#ffe58a', '#c9f2b0'].map(h => new T.Color(h)); crowd.a = a; crowd.b = b
  for (let i = 0; i < n; i++) { const r = i % 5; crowd.p.push([12.4 + r * 2, .8 + r * .9, WALL_Z - 49 + floor(i / 5) * 1.5 + rnd() * .5, rnd() * 6]); a.setColorAt(i, cols[floor(rnd() * 5)]) }
  a.frustumCulled = b.frustumCulled = false; world.add(a, b); cheer(0, 0)
}
const crowd = {p: [], hop: 0}
function cheer(t, k) { const m = new T.Matrix4(); crowd.p.forEach(([x, y, z, o], i) => { m.makeRotationY(-PI / 2 - .3); m.setPosition(x, y + abs(sin(t * 9 + o)) * .45 * k, z); crowd.a.setMatrixAt(i, m); crowd.b.setMatrixAt(i, m) }); crowd.a.instanceMatrix.needsUpdate = crowd.b.instanceMatrix.needsUpdate = true }

// ---------------------------------------------------------------- loose things: wall bricks and lorry cargo
class Loose {
  constructor(geo, mat, homes, parent, r) { this.a = new T.InstancedMesh(geo, mat, homes.length); this.b = new T.InstancedMesh(geo, M.ink, homes.length); this.a.frustumCulled = this.b.frustumCulled = false; this.r = r; this.d = homes.map(h => ({h: h.clone(), p: h.clone(), v: V(0, 0, 0), q: new T.Quaternion(), w: V(0, 0, 0), on: false})); parent.add(this.a, this.b); this.m = new T.Matrix4(); this.one = V(1, 1, 1); this.reset() }
  reset() { for (const o of this.d) { o.p.copy(o.h); o.q.identity(); o.on = false } this.write() }
  write() { this.d.forEach((o, i) => { this.m.compose(o.p, o.q, this.one); this.a.setMatrixAt(i, this.m); this.b.setMatrixAt(i, this.m) }); this.a.instanceMatrix.needsUpdate = this.b.instanceMatrix.needsUpdate = true }
  kick(o, vx, vy, vz) { o.on = true; o.v.set(vx, vy, vz); o.w.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(2 + hypot(vx, vy, vz) * .7) }
  step(dt) {
    let any = false; const dq = new T.Quaternion()
    for (const o of this.d) if (o.on) { any = true; o.v.y -= 17 * dt; o.p.addScaledVector(o.v, dt); const w = o.w.length(); if (w > .01) o.q.premultiply(dq.setFromAxisAngle(o.w.clone().divideScalar(w), w * dt)); if (o.p.y < this.r && o.v.y < 0) { o.p.y = this.r; o.v.y *= -.34; o.v.x *= .72; o.v.z *= .72; o.w.multiplyScalar(.6); if (o.v.length() < .7) o.on = false } }
    if (any) this.write()
  }
}
let bricks
function buildWall() {
  const BW = 1.4, BH = .7, homes = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 11; c++) { const off = r % 2 ? .5 : 0, x = (c - 5 + off - .25) * BW; if (r % 2 && c === 10) continue; homes.push(V(x, BH / 2 + r * BH, WALL_Z + .5)) }
  const g = paint(new T.BoxGeometry(BW * .99, BH * .985, 1), '#fff'); inkNormals(g)
  const art = sheet(1024, 440, (c, w, h) => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, h); const X = w / 2, Y = h * .5; for (const [r, k] of [[205, '#ef3e36'], [158, '#fff3dc'], [112, '#ef3e36'], [62, '#ffd21f']]) { c.fillStyle = k; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill() } c.save(); c.beginPath(); c.rect(0, 0, 250, h); c.rect(w - 250, 0, 250, h); c.clip(); for (let i = -8; i < 24; i++) { c.fillStyle = i % 2 ? '#15183a' : '#ffd21f'; c.beginPath(); c.moveTo(i * 74, 0); c.lineTo(i * 74 + 74, 0); c.lineTo(i * 74 + 74 - 220, h); c.lineTo(i * 74 - 220, h); c.fill() } c.restore() })
  const mat = cel('base=texture2D(map,clamp(vU,.002,.998)).rgb;base*=.94+.12*step(.5,fract(vR*7.3));glow=uHead*.45;', {map: {value: art}}, {head: 'uniform sampler2D map;varying float vR;'})
  mat.vertexShader = VERT.replace('varying vec2 vU;', 'varying vec2 vU;varying float vR;attribute vec3 home;').replace('vU=uv;', 'vU=vec2(.5-(home.x+position.x)/15.4,(home.y+position.y)/6.3);vR=home.x*.37+home.y*.71;')
  g.setAttribute('home', new T.InstancedBufferAttribute(new Float32Array(homes.flatMap(h => h.toArray())), 3))
  bricks = new Loose(g, mat, homes, world, .38)
}

// ---------------------------------------------------------------- vehicles
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const fl = p => [-p[0], p[1], p[2]]
function loft(st, hex, low, split = .46) { // rings nose to tail: [z, half width, sill, shoulder, deck]
  const R = st.map(([z, w, s, sh, d]) => [[w * .92, s, z], [w, s + .1, z], [w, lerp(s, sh, split), z], [w * .975, sh, z], [w * .84, d, z], [0, d + .015, z]]), top = [], bot = []
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 5; k++) { const a = R[i][k], b = R[i][k + 1], c = R[i + 1][k + 1], d = R[i + 1][k]; (k < 2 ? bot : top).push([a, d, c, b], [fl(b), fl(c), fl(d), fl(a)]) }
  for (let k = 0; k < 5; k++) { const a = R[0], z = R[R.length - 1]; (k < 2 ? bot : top).push([fl(a[k]), a[k], a[k + 1], fl(a[k + 1])], [z[k], fl(z[k]), fl(z[k + 1]), z[k + 1]]) }
  return mergeGeometries([quads(top, hex), quads(bot, low || hex)])
}
function inset(f, u0, u1, v0, v1, o = .012) { const [a, b, c, d] = f.map(p => V(...p)), n = b.clone().sub(a).cross(d.clone().sub(a)).normalize().multiplyScalar(o), P = (u, v) => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v).add(n).toArray(); return [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)] }
function cabin([fb, rb, ft, rt], hex, split) { // each [half width, height, z]
  const F = [[fl(fb), fb, ft, fl(ft)], [rb, fl(rb), fl(rt), rt], [fb, rb, rt, ft], [fl(rb), fl(fb), fl(ft), fl(rt)], [fl(ft), ft, rt, fl(rt)]], w = [inset(F[0], .07, .93, .1, .92), inset(F[1], .09, .91, .18, .9)]
  for (const [a, b] of split) w.push(inset(F[2], a, b, .12, .88), inset(F[3], 1 - b, 1 - a, .12, .88))
  return [quads(F, hex), quads(w, '#fff')]
}
function wheelGeo(r, w, spokes) { const g = mergeGeometries([paint(new T.CylinderGeometry(r, r, w, 18).rotateZ(PI / 2), '#20243f'), paint(new T.CylinderGeometry(r * .64, r * .64, w * 1.03, 14).rotateZ(PI / 2), '#8a93b8'), ...Array.from({length: spokes}, (_, i) => box(w * .3, r * .58, r * .2, w * .42, r * .36, 0, '#fff8ea').rotateX(i / spokes * PI * 2)), paint(new T.CylinderGeometry(r * .2, r * .2, w * 1.2, 8).rotateZ(PI / 2), '#fff8ea')]); return inkNormals(g) }
function chassis(v, shell, r, w, track, axles, spokes = 5, shadow = true) {
  v.g = new T.Group(); v.shell = shell; v.wheels = []; v.g.add(shell); const wg = wheelGeo(r, w, spokes)
  for (const z of axles) for (const x of [1, -1]) { const p = new T.Group(), s = new T.Group(), q = new T.Group(); q.add(new T.Mesh(wg, M.flat), new T.Mesh(wg, M.inkThin)); if (x < 0) q.rotation.y = PI; s.add(q); p.add(s); p.position.set(x * track, r, z); v.g.add(p); v.wheels.push(s) }
  v.rear = axles[axles.length - 1]; v.track = track; v.r = r
  if (!shadow) return
  const sh = new T.Mesh(new T.PlaneGeometry(v.W + .7, v.L + .6).rotateX(-PI / 2).translate(0, .03, 0), shadowM); sh.renderOrder = 1; v.g.add(sh)
}
const shadowM = new T.ShaderMaterial({uniforms: G, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vertexShader: BEND + 'varying vec2 u;void main(){u=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vec3 n=vec3(0.);bend(w.xyz,n);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec2 u;uniform vec3 uInk;void main(){vec2 a=abs(u);if(pow(a.x,6.)+pow(a.y,12.)>.9)discard;gl_FragColor=vec4(uInk,.6);}'})
const arch = (x, y, z, r) => paint(new T.CylinderGeometry(r, r, .05, 18).rotateZ(PI / 2).translate(x, y, z), '#0f1230')
const plate = (t, w = .62) => { const f = face(w, w * .27, tex(sheet(256, 70, (c, W, H) => { c.fillStyle = '#12142a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H / 2 + 3) }))); f.rotation.y = PI; return f }
const lamps2 = (shell, front, back) => { shell.add(inked(mergeGeometries(front), lightM, M.inkThin), inked(mergeGeometries(back), tailM, M.inkThin)) }

// A prime mover pulling a hinged trailer. o: {L, cab, stripe, blocks} or {box: colour} for a container
function rig(v, o) {
  const s = new T.Group(), F = v.L / 2, B = -v.L / 2, hz = F - 4.3
  const cab = loft([[F, 1.06, .5, 1.55, 1.7], [F - .1, 1.16, .42, 1.66, 1.82], [F - 2.1, 1.18, .42, 1.68, 1.84], [F - 2.14, 1.16, .46, 1.66, 1.82]], o.cab, o.stripe, .3), [top, gl] = cabin([[1.14, 1.78, F - .08], [1.14, 1.78, F - 2.1], [1.04, 3.02, F - .4], [1.06, 3.04, F - 2.08]], o.cab, [[.12, .72]])
  s.add(inked(cab, gloss), inked(top, gloss), new T.Mesh(gl, glassM))
  const bits = [box(2.26, .26, .2, 0, .5, F, '#1b1f3d'), box(1.6, .56, .06, 0, 1.2, F, '#1b1f3d'), box(1.1, .3, 3.1, 0, .78, F - 3.6, '#1b1f3d'), box(1.3, .16, 1.1, 0, 1.02, hz, '#59628c'), box(.1, .56, .26, 1.3, 2.3, F - .3, '#1b1f3d'), box(.1, .56, .26, -1.3, 2.3, F - .3, '#1b1f3d'), box(.55, .5, 1, .86, .74, F - 2.75, '#8e9ab8'), box(.55, .5, 1, -.86, .74, F - 2.75, '#8e9ab8'), paint(new T.CylinderGeometry(.09, .09, 2.2, 8).translate(.95, 2.1, F - 2.35), '#c8d3e4'), box(1.9, .34, .5, 0, 3.2, F - 1.1, o.stripe)]
  s.add(inked(mergeGeometries(bits)))
  const box2 = (x, y, h) => box(.36, .26, .07, x, y, F + .01, h); s.add(inked(mergeGeometries([box2(.82, .9, '#fff7c8'), box2(-.82, .9, '#fff7c8')]), lightM, M.inkThin))
  chassis(v, s, .5, .32, 1.02, [F - 1.15, F - 4.2], 6, false)
  const t = v.trailer = new T.Group(); t.position.z = hz; v.g.add(t); const Z = z => z - hz, D0 = F - 3.1, D1 = B, mid = (D0 + D1) / 2, len = D0 - D1, tb = []
  tb.push(box(2.46, .2, len, 0, 1.24, Z(mid), o.box ? '#59628c' : '#c98a4e'), box(.9, .3, len - 1.2, 0, .98, Z(mid - .3), '#1b1f3d'), box(.14, .9, .14, .7, .55, Z(F - 6.2), '#8e9ab8'), box(.14, .9, .14, -.7, .55, Z(F - 6.2), '#8e9ab8'), box(2.4, .18, .14, 0, .62, Z(B + .02), '#ef3e36'))
  for (const x of [1.2, -1.2]) tb.push(box(.05, .3, len * .5, x, .82, Z(mid - .4), '#fff3dc'))
  if (o.box) {
    const h = 2.6; tb.push(box(2.44, h, len - .3, 0, 1.34 + h / 2, Z(mid), o.box)); for (let i = 0; i < floor(len / .42) - 1; i++) for (const x of [1.24, -1.24]) tb.push(box(.05, h - .36, .18, x, 1.34 + h / 2, Z(D0 - .5 - i * .42), o.dark))
    for (const x of [.6, -.6]) tb.push(box(.07, h - .3, .08, x, 1.34 + h / 2, Z(B + .13), '#c8d3e4')); tb.push(box(2.5, .14, len - .24, 0, 1.36 + h, Z(mid), o.dark), box(.04, h - .1, .06, 0, 1.34 + h / 2, Z(B + .13), '#1b1f3d'))
    const m = tex(sheet(1024, 256, (c, w, H) => { c.fillStyle = o.box; c.fillRect(0, 0, w, H); c.fillStyle = '#fff8ea'; c.font = `170px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BERAT', w / 2, H / 2 + 10) })); for (const q of [1, -1]) { const f = face(5.2, 1.3, m); f.position.set(q * 1.29, 2.75, Z(mid)); f.rotation.y = q * PI / 2; t.add(f) }
  } else tb.push(box(2.46, 1.1, .12, 0, 1.88, Z(D0 - .06), '#a96b3a'))
  t.add(inked(mergeGeometries(tb)), inked(mergeGeometries([box(.42, .18, .07, .92, .86, Z(B - .02), '#c81838'), box(.42, .18, .07, -.92, .86, Z(B - .02), '#c81838')]), tailM, M.inkThin))
  const pl = plate(o.plate); pl.position.set(0, .88, Z(B - .06)); t.add(pl)
  const wg = wheelGeo(.5, .34, 6), ax = o.box ? [B + 1.1, B + 2.25, B + 3.4] : v.L > 11 ? [B + 1.1, B + 2.25] : [B + 1.3]; for (const z of ax) for (const x of [1, -1]) { const p = new T.Group(), q = new T.Group(); q.add(new T.Mesh(wg, M.flat), new T.Mesh(wg, M.inkThin)); if (x < 0) q.rotation.y = PI; p.add(q); const spin = new T.Group(); spin.add(p); spin.position.set(x * 1.02, .5, Z(z)); t.add(spin); v.wheels.push(spin) }
  v.rear = ax[0]
  const shade = (w, l, z, par) => { const m = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-PI / 2).translate(0, .03, z), shadowM); m.renderOrder = 1; par.add(m) }; shade(3.1, 5.6, F - 2.5, v.g); shade(3.1, len + .4, Z(mid), t)
  if (o.blocks) { // concrete test weights, one ton each
    const m = tex(sheet(256, 200, (c, w, h) => { c.fillStyle = '#cfc8c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26); c.fillStyle = '#15183a'; c.font = `78px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1 TON', w / 2, h / 2 + 5, w - 26) }))
    const g = paint(new T.BoxGeometry(1.7, 1.15, 1.28), '#fff'); inkNormals(g); const n = o.blocks, homes = []; for (let i = 0; i < n; i++) homes.push(V(0, 1.34 + .575, Z(D0 - 1.15 - (n === 1 ? len * .32 : i * (len - 2.1) / max(1, n - 1)))))
    v.load = new Loose(g, m, homes, t, .6)
  }
}

/* How each one brakes
   v real-world top speed (never exceeded), a best deceleration, rise/fall brake pressure per second, lock pressure where wheels lock, drag slowing with the brake released, air cost per full release */
const cars = [
  {id: 'hatch', name: 'Kancil Kilat', kind: 'City hatchback', note: 'Light and quick to bite, but the wheels lock in a blink. Short, fast pumps.', L: 3.5, W: 1.56, H: 1.5, v: 115 / 3.6, a: 9.2, rise: 2.3, fall: 4.6, lock: .74, drag: 1.3, air: 0, pitch: .05,
    build() {
      const s = new T.Group(), body = loft([[1.75, .62, .3, .6, .66], [1.66, .72, .22, .72, .8], [1.05, .77, .2, .82, .92], [-1.3, .78, .2, .86, .98], [-1.66, .74, .24, .84, .96], [-1.75, .68, .34, .74, .84]], '#ffc21a', '#ffc21a'), [cab, gl] = cabin([[.69, .9, .98], [.69, .95, -1.68], [.57, 1.46, .42], [.58, 1.47, -1.42]], '#ffc21a', [[.08, .46], [.52, .92]])
      s.add(inked(body, gloss), inked(cab, gloss), new T.Mesh(gl, glassM)); const bits = [box(1.36, .13, .14, 0, .28, 1.72, '#1b1f3d'), box(1.4, .13, .12, 0, .3, -1.74, '#1b1f3d'), box(.62, .02, 1.7, 0, 1.48, -.5, '#1b1f3d'), box(.16, .12, .09, .82, .98, .74, '#1b1f3d'), box(.16, .12, .09, -.82, .98, .74, '#1b1f3d')]
      for (const x of [.77, -.77]) for (const z of [1.08, -1.1]) bits.push(arch(x, .32, z, .37)); s.add(inked(mergeGeometries(bits)))
      const rnd_ = (x, y, z, r, h) => paint(new T.CylinderGeometry(r, r, .07, 14).rotateX(PI / 2).translate(x, y, z), h); lamps2(s, [rnd_(.44, .55, 1.74, .14, '#fff7c8'), rnd_(-.44, .55, 1.74, .14, '#fff7c8')], [box(.14, .3, .06, .58, .68, -1.73, '#c81838'), box(.14, .3, .06, -.58, .68, -1.73, '#c81838')])
      const p = plate('KLT 1', .5); p.position.set(0, .56, -1.77); s.add(p); chassis(this, s, .29, .19, .71, [1.08, -1.1], 4)
    }},
  {id: 'sedan', name: 'Balik Kampung', kind: 'Family sedan', note: 'The all-rounder, with roof luggage. Balanced brakes, so steady pumps work best.', L: 4.6, W: 1.76, H: 1.45, v: 130 / 3.6, a: 8.6, rise: 1.8, fall: 3.9, lock: .84, drag: 1.2, air: 0, pitch: .055,
    build() {
      const s = new T.Group(), body = loft([[2.3, .72, .3, .56, .62], [2.2, .82, .22, .68, .74], [1.2, .87, .2, .78, .87], [-1.3, .88, .2, .84, .95], [-2.1, .84, .24, .82, .93], [-2.3, .76, .34, .72, .82]], '#19a0b4', '#eef6f2', .4), [cab, gl] = cabin([[.77, .88, .92], [.77, .94, -1.52], [.61, 1.4, .22], [.61, 1.41, -.98]], '#19a0b4', [[.06, .47], [.52, .93]])
      s.add(inked(body, gloss), inked(cab, gloss), new T.Mesh(gl, glassM)); const bits = [box(1.56, .13, .14, 0, .27, 2.27, '#1b1f3d'), box(1.6, .13, .12, 0, .3, -2.28, '#1b1f3d'), box(.7, .12, .06, 0, .48, 2.3, '#c8d3e4'), box(.18, .13, .1, .93, .96, .7, '#19a0b4'), box(.18, .13, .1, -.93, .96, .7, '#19a0b4'),
        box(1.1, .05, 1.1, 0, 1.47, -.4, '#1b1f3d'), box(.62, .3, .82, .2, 1.64, -.4, '#b5623c'), box(.4, .24, .6, -.34, 1.61, -.5, '#ef3e36'), box(.5, .22, .36, .16, 1.9, -.3, '#ffd21f'), box(.05, .32, .84, .2, 1.65, -.4, '#7d3f2a')]
      for (const x of [.875, -.875]) for (const z of [1.42, -1.4]) bits.push(arch(x, .35, z, .41)); s.add(inked(mergeGeometries(bits)))
      lamps2(s, [box(.4, .13, .06, .52, .5, 2.28, '#fff7c8'), box(.4, .13, .06, -.52, .5, 2.28, '#fff7c8')], [box(.42, .14, .06, .5, .62, -2.29, '#c81838'), box(.42, .14, .06, -.5, .62, -2.29, '#c81838')]); const p = plate('RAYA 8'); p.position.set(0, .46, -2.33); s.add(p); chassis(this, s, .325, .21, .8, [1.42, -1.4])
    }},
  {id: 'bus', name: 'Ekspres Sampai', kind: 'Express bus', note: 'Air brakes answer late and it needs a lot of road. Start early, hold longer.', L: 11, W: 2.5, H: 3.4, v: 100 / 3.6, a: 5.4, rise: 1.1, fall: 2.6, lock: .86, drag: .8, air: .085, pitch: .035,
    build() {
      const s = new T.Group(), body = loft([[5.5, 1.14, .42, 2.7, 2.98], [5.3, 1.22, .34, 3, 3.26], [3, 1.25, .32, 3.08, 3.36], [-5.2, 1.25, .32, 3.08, 3.36], [-5.5, 1.18, .42, 2.95, 3.2]], '#fff3dc', '#7a4fe0', .34), q = [], doors = []
      for (const sd of [1, -1]) { for (let i = 0; i < 6; i++) { const z1 = 3.9 - i * 1.52, z0 = z1 - 1.4, x = sd * 1.262, f = [[x, 1.62, z1], [x, 1.62, z0], [x * .986, 2.86, z0], [x * .986, 2.86, z1]]; q.push(sd > 0 ? f : [f[1], f[0], f[3], f[2]]) } }
      q.push([[-1.08, 1.35, 5.52], [1.08, 1.35, 5.52], [1.04, 2.62, 5.5], [-1.04, 2.62, 5.5]], [[.95, 1.9, -5.52], [-.95, 1.9, -5.52], [-.92, 2.8, -5.5], [.92, 2.8, -5.5]])
      s.add(inked(body, gloss), new T.Mesh(quads(q, '#fff'), glassM)); const bits = [box(2.3, .24, .2, 0, .5, 5.5, '#1b1f3d'), box(2.36, .24, .16, 0, .52, -5.52, '#1b1f3d'), box(1.5, .26, 2.4, 0, 3.46, -2.6, '#c8d3e4'), box(.04, 2.3, 1, -1.26, 1.6, 4.72, '#1b1f3d'), box(.08, .5, .24, 1.42, 2.3, 5.5, '#1b1f3d'), box(.08, .5, .24, -1.42, 2.3, 5.5, '#1b1f3d'), box(.34, .06, .06, 1.28, 2.55, 5.5, '#1b1f3d'), box(.34, .06, .06, -1.28, 2.55, 5.5, '#1b1f3d'), box(2.54, .12, 9.6, 0, 1.36, -.3, '#ff8fb4')]
      for (const x of [1.25, -1.25]) for (const z of [3.3, -3.2]) bits.push(arch(x, .5, z, .6)); s.add(inked(mergeGeometries(bits)))
      lamps2(s, [box(.42, .22, .07, .8, .86, 5.47, '#fff7c8'), box(.42, .22, .07, -.8, .86, 5.47, '#fff7c8')], [box(.2, .6, .07, 1, 1.2, -5.52, '#c81838'), box(.2, .6, .07, -1, 1.2, -5.52, '#c81838')])
      const b = face(1.7, .3, tex(sheet(512, 90, (c, w, h) => { c.fillStyle = '#15183a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.font = `64px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BRAKE LAH', w / 2, h / 2 + 4) }))); b.position.set(0, 2.86, 5.44); b.rotation.x = -.3; const b2 = b.clone(); b2.position.set(0, 1.5, -5.54); b2.rotation.set(0, PI, 0); s.add(b, b2); const p = plate('BAS 11'); p.position.set(0, .82, -5.55); s.add(p); chassis(this, s, .5, .3, 1.08, [3.3, -3.2], 6)
    }},
  {id: 'lorry', name: 'Raja Durian', kind: 'Loaded lorry', note: 'Heavy, late to respond and easy to lock. Every pump uses air, so make each one count.', L: 8.6, W: 2.4, H: 3.1, v: 90 / 3.6, a: 4.5, rise: 1.25, fall: 2.4, lock: .66, drag: .7, air: .15, pitch: .04,
    build() {
      const s = new T.Group(), cab = loft([[4.3, 1.02, .5, 1.5, 1.62], [4.2, 1.1, .42, 1.6, 1.74], [2.4, 1.12, .42, 1.62, 1.76], [2.36, 1.1, .46, 1.6, 1.74]], '#ef3e36', '#fff3dc', .3), [top, gl] = cabin([[1.08, 1.7, 4.22], [1.08, 1.7, 2.4], [.98, 2.68, 3.86], [1, 2.7, 2.42]], '#ef3e36', [[.14, .8]])
      s.add(inked(cab, gloss), inked(top, gloss), new T.Mesh(gl, glassM)); const wood = '#c98a4e', w2 = '#a96b3a', bits = [box(2.14, .22, .2, 0, .5, 4.3, '#1b1f3d'), box(1.5, .5, .06, 0, 1.12, 4.3, '#1b1f3d'), box(1.3, .3, 6.6, 0, .72, -.9, '#1b1f3d'), box(2.4, .18, 6.4, 0, 1.06, -1.1, wood), box(2.4, 1.9, .12, 0, 2.05, 2.05, w2), box(2.4, 1.0, .12, 0, 1.62, -4.26, wood), box(.5, .16, .5, 0, 2.8, 3.1, '#ffd21f'), box(.1, .5, .26, 1.24, 2.1, 4.1, '#1b1f3d'), box(.1, .5, .26, -1.24, 2.1, 4.1, '#1b1f3d'), box(2.3, .16, .12, 0, .6, -4.26, '#1b1f3d')]
      for (const x of [1.18, -1.18]) { for (const y of [1.34, 1.78, 2.22]) bits.push(box(.08, .3, 6.4, x, y, -1.1, y > 1.5 && y < 2 ? w2 : wood)); for (let i = 0; i < 5; i++) bits.push(box(.12, 1.4, .14, x * 1.02, 1.78, 1.9 - i * 1.5, '#7d4b2b')); bits.push(box(.4, .4, 1.1, x * .8, .7, 1.2, '#8e9ab8')) }
      s.add(inked(mergeGeometries(bits))); lamps2(s, [box(.34, .24, .07, .78, .84, 4.31, '#fff7c8'), box(.34, .24, .07, -.78, .84, 4.31, '#fff7c8')], [box(.4, .16, .07, .92, .82, -4.3, '#c81838'), box(.4, .16, .07, -.92, .82, -4.3, '#c81838')])
      const p = plate('DRN 99'); p.position.set(0, .82, -4.32); s.add(p); chassis(this, s, .47, .3, 1, [3.2, -2.1, -3.15], 6)
      // the load: spiky, and not tied down
      const g = new T.IcosahedronGeometry(.36, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = V(P.getX(i), P.getY(i), P.getZ(i)).normalize(), k = .33 * (1 + .22 * (abs(sin(a.x * 11) * sin(a.y * 11 + 1) * sin(a.z * 11 + 2)) > .22 ? 1 : 0)); P.setXYZ(i, a.x * k, a.y * k * 1.15, a.z * k) } g.computeVertexNormals(); const d = paint(g, '#a9b93a'); inkNormals(d)
      const homes = []; for (let y = 0; y < 3; y++) for (let z = 0; z < 9 - y; z++) for (let x = 0; x < 3 - (y > 1); x++) homes.push(V((x - (y > 1 ? .5 : 1)) * .72 + (rnd() - .5) * .1, 1.5 + y * .52, 1.5 - (z + y * .5) * .68 + (rnd() - .5) * .12)); this.load = new Loose(d, M.flat, homes, s, .36)
    }},
  {id: 'sport', name: 'Halilintar', kind: 'Sports car', note: 'Hugely fast with huge brakes. Everything happens at once, so wait, then pump fast.', L: 4.4, W: 1.94, H: 1.14, v: 240 / 3.6, a: 12.5, rise: 2.9, fall: 6, lock: .8, drag: 1.5, air: 0, pitch: .03,
    build() {
      const s = new T.Group(), body = loft([[2.2, .7, .2, .4, .46], [2.05, .88, .15, .5, .58], [1.25, .95, .14, .64, .74], [.4, .93, .14, .66, .78], [-.7, .97, .14, .74, .86], [-1.7, .96, .16, .8, .92], [-2.1, .9, .22, .78, .9], [-2.2, .84, .32, .72, .84]], '#b7e02a', '#20243f', .3), [cab, gl] = cabin([[.8, .72, 1.05], [.82, .84, -1.5], [.56, 1.13, -.02], [.54, 1.12, -.72]], '#b7e02a', [[.1, .62]])
      s.add(inked(body, gloss), inked(cab, gloss), new T.Mesh(gl, glassM))
      const bits = [box(1.7, .07, .3, 0, .17, 2.12, '#20243f'), box(1.6, .2, .16, 0, .32, -2.18, '#20243f'), box(1.84, .06, .42, 0, 1.24, -1.96, '#20243f'), box(.07, .38, .26, .62, 1.04, -1.92, '#20243f'), box(.07, .38, .26, -.62, 1.04, -1.92, '#20243f'), box(.2, .1, .09, .98, .9, .62, '#20243f'), box(.2, .1, .09, -.98, .9, .62, '#20243f'), box(.05, .26, .7, .965, .56, -.5, '#20243f'), box(.05, .26, .7, -.965, .56, -.5, '#20243f')]
      for (const x of [.3, -.3]) bits.push(paint(new T.CylinderGeometry(.08, .08, .16, 10).rotateX(PI / 2).translate(x, .34, -2.28), '#c8d3e4')); for (let k = 0; k < 4; k++) bits.push(box(1.05, .03, .1, 0, .985 - k * .022, -1 - k * .2, '#20243f'))
      for (const x of [.95, -.95]) for (const z of [1.36, -1.34]) bits.push(arch(x, .35, z, .43)); s.add(inked(mergeGeometries(bits)))
      lamps2(s, [box(.46, .07, .1, .58, .47, 2.12, '#fff7c8'), box(.46, .07, .1, -.58, .47, 2.12, '#fff7c8')], [box(1.5, .08, .06, 0, .64, -2.21, '#c81838')]); const p = plate('KILAT 9'); p.position.set(0, .48, -2.24); s.add(p); chassis(this, s, .35, .27, .86, [1.36, -1.34], 7)
    }},
  {id: 't1', name: 'Satu Ton', kind: 'Trailer, 1 ton load', note: 'A light load on a hinged trailer. Lock the wheels too long and it jackknifes.', L: 10.6, W: 2.5, H: 3.3, v: 90 / 3.6, a: 5.0, rise: 1.35, fall: 2.7, lock: .78, drag: .8, air: .09, pitch: .035, build() { rig(this, {cab: '#2f7fe0', stripe: '#fff3dc', blocks: 1, plate: 'TRL 1'}) }},
  {id: 't3', name: 'Tiga Ton', kind: 'Trailer, 3 ton load', note: 'The weight pushes from behind, so it needs more road. Brake earlier than feels right.', L: 12.4, W: 2.5, H: 3.3, v: 85 / 3.6, a: 4.3, rise: 1.25, fall: 2.5, lock: .74, drag: .7, air: .09, pitch: .032, build() { rig(this, {cab: '#ff7a1f', stripe: '#15183a', blocks: 3, plate: 'TRL 3'}) }},
  {id: 't5', name: 'Lima Ton', kind: 'Trailer, 5 ton load', note: 'Five tons on the back. Slow to respond and very long to stop. Save your air.', L: 14, W: 2.5, H: 3.3, v: 80 / 3.6, a: 3.6, rise: 1.15, fall: 2.4, lock: .7, drag: .6, air: .085, pitch: .03, build() { rig(this, {cab: '#8a4be0', stripe: '#ffd21f', blocks: 5, plate: 'TRL 5'}) }},
  {id: 'box', name: 'Kotak Besi', kind: 'Container trailer', note: 'The heaviest of all, and the hardest to stop. Start braking when it seems far too soon.', L: 15.2, W: 2.5, H: 4, v: 80 / 3.6, a: 3.0, rise: 1.05, fall: 2.3, lock: .68, drag: .55, air: .08, pitch: .028, build() { rig(this, {cab: '#fff3dc', stripe: '#ef3e36', box: '#e0402f', dark: '#a92a26', plate: 'BOX 20'}) }}
]

// ---------------------------------------------------------------- walls to face
const stages = [
  {name: 'Dry and easy', mood: 'pagi', k: .86, grip: 1, slope: 0},
  {name: 'Full speed', mood: 'senja', k: 1, grip: 1, slope: 0},
  {name: 'Wet road', mood: 'hujan', k: .92, grip: .7, slope: 0, wet: 1},
  {name: 'Steep downhill', mood: 'pagi', k: .95, grip: 1, slope: .17, tilt: .38},
  {name: 'Flooded road', mood: 'hujan', k: .92, grip: .8, slope: 0, wet: 1, flood: 1, tip: 'under 50 km/h into the water'},
  {name: 'Snow', mood: 'salji', k: .8, grip: .46, slope: 0, snow: 1, tip: 'very little grip'},
  {name: 'Wet night', mood: 'malam', k: 1, grip: .76, slope: 0, wet: 1},
  {name: 'Tunnel descent', mood: 'pagi', k: .95, grip: 1, slope: .15, bend: 1, max: 44, tip: 'slow for each bend, mind the brake heat'}
]
let tilt = 0
const S = {z: 0, v: 0, P: 0, air: 1, locked: false, over: 0, first: 0, acc: 0, yaw: 0, yv: 0, pitch: 0, pv: 0, sq: 0, hit: 0, shake: 0, sk: 0, bounce: 0}
const run = {mode: 'title', car: 1, stage: 0, total: 0, log: [], t: 0, wait: 0, ts: 1}
let car = cars[1], pedal = 0
const front = () => S.z + car.L / 2, gap = () => WALL_Z - front()
const needSlow = (c, st) => { const v = spd(c, st), a = c.a * st.grip; return max(8, (v * v - LIM * LIM) / (2 * a) + v * c.lock * lockK(st) / c.rise * .5) } // to be at the limit by the water's edge
const spd = (c, st) => min(c.v * st.k, st.max || 99)
const need = (c, st) => { if (st.bend) return TOTAL; if (st.flood) return F0 + needSlow(c, st); const v = spd(c, st), a = c.a * st.grip - 9.81 * st.slope, L = c.lock * lockK(st); return v * v / (2 * a) + v * L / c.rise * .5 }
const lockK = st => .55 + .45 * st.grip
function setCar(i) { run.car = (i + cars.length) % cars.length; for (const c of cars) if (c.g) c.g.visible = false; car = cars[run.car]; if (!car.g) { car.build(); scene.add(car.g); car.g.rotation.order = 'YXZ' } car.g.visible = true; ui() }
const tape = new T.Mesh(paint(new T.BoxGeometry(.1, .26, 1), '#fff'), cel('base=mix(vec3(.94,.24,.21),vec3(1.,.98,.88),step(.5,fract(vW.z*1.)));glow=.7;')); tape.visible = false; world.add(tape)
function resetScene(st) { tape.visible = false; bricks.reset(); car.load?.reset(); car.shell.scale.set(1, 1, 1); car.shell.position.set(0, 0, 0); puff.d.forEach(d => d.t = 9); skP.fill(0); skG.attributes.position.needsUpdate = true; skLast[0] = skLast[1] = null; Object.assign(S, {P: 0, air: 1, locked: false, over: 0, first: 0, acc: 0, yaw: 0, yv: 0, pitch: 0, pv: 0, sq: 0, hit: 0, shake: 0, bounce: 0, aqua: false, wv: 0, inW: false, jack: 0, jd: 1, jk: false, in3: 0, lat: 0, lv: 0, y: 0, heat: 0, touch: 0, on: false, ramp: false, off: false, tm: 0}); tilt = st.tilt || 0; world.matrixAutoUpdate = false; world.matrix.set(1, 0, 0, 0, 0, 1, -tilt, tilt * WALL_Z, 0, 0, 1, 0, 0, 0, 0, 1); world.matrixWorldNeedsUpdate = true; G.uSnow.value = st.snow || 0; uHill.value = tilt; steps.visible = !!tilt; water.visible = !!st.flood; rU.snow.value = st.snow || 0; $('pool').hidden = !st.flood; setBend(st.bend); if (st.bend) uHill.value = 1; $('heatbox').hidden = !st.bend; uWet.value = st.wet || 0; rain.visible = !!(st.wet || st.snow); if (mood !== st.mood) setMood(st.mood); world.updateMatrixWorld(true) }
function begin(n) {
  const st = stages[n]; run.stage = n; resetScene(st); run.mode = 'run'; run.t = 0; run.ts = 1; run.held = false; S.v = spd(car, st); S.v0 = S.v
  const d = st.bend ? TOTAL : (st.flood ? F0 + needSlow(car, st) * 1.5 : need(car, st) * 1.4) + S.v * (2.9 + rnd() * 1.7); S.z = WALL_Z - d - car.L / 2; S.start = d; first = true; crowd.hop = 0
  document.body.dataset.mode = 'run'; $('stage').textContent = `Wall ${n + 1} of ${stages.length}`; $('cond').textContent = st.name; $('pts').textContent = run.total; $('airbox').hidden = !car.air; $('zone').style.left = `${car.lock * lockK(st) * .72 / 1.1 * 100}%`; $('zone').style.width = `${car.lock * lockK(st) * .28 / 1.1 * 100}%`
  $('pool').style.left = `${(1 - F0 / d) * 100}%`; $('pool').style.width = `${(F0 - F1) / d * 100}%`
  say(n ? st.name + '!' : 'Wait for it…', n ? st.tip || 'pump the brakes' : 'then pump the brakes', 1700)
}
const wDrag = () => .9 * 26 / (26 + max(0, car.L - 4)) // long vehicles spend longer in the water, so it holds them less
function step(dt) {
  if (run.mode === 'title' || run.mode === 'final') return
  const st = stages[run.stage], lk = car.lock * lockK(st), inp = run.mode === 'run' ? pedal : 0
  if (S.hit) { // after the crash everything just slides to rest
    S.v *= 1 - min(1, dt * 5.5); S.z += S.v * dt; return
  }
  // brake pressure: builds while held, bleeds when released; air systems have a tank to spend
  if (inp && !run.held && !S.first && run.mode === 'run') { S.first = gap(); }
  if (inp && !run.held) S.P = max(S.P, min(car.air ? S.air * 2.2 : 1, lk * (car.air ? .28 : .42))) // the pedal bites at once
  if (!inp && run.held && car.air) { S.air = max(0, S.air - car.air * min(1, S.P / lk)); hiss() }
  run.held = !!inp
  const cap = car.air ? clamp(S.air * 2.2, .16, 1.1) : 1.1
  S.P = inp ? min(cap, S.P + car.rise * dt * (1 - S.P * .35)) : max(0, S.P - car.fall * dt); if (car.air && !inp) S.air = min(1, S.air + .02 * dt)
  // past the grip limit the wheels lock, and a sliding tyre stops you far more slowly
  if (S.P > lk) { S.over += dt; if (S.over > .07 && !S.locked && S.v > 2) { S.locked = true; S.yv = (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .25); navigator.vibrate?.(60) } } else S.over = 0
  if (S.locked && (S.P < lk * .5 || S.v < .5)) S.locked = false
  // the flood: over the limit the tyres float and stay useless; under it the water only drags a little
  const wd = WALL_Z - front(), inW = st.flood && wd < F0 && wd > F1 - car.L
  if (st.flood && !S.wv && wd < F0) { S.wv = S.v; S.aqua = S.v > LIM; S.yv = (rnd() < .5 ? -1 : 1) * .35; splash(S.v); if (S.aqua) { say('Too fast!', 'the tyres are floating', 1200); S.shake = .5 } }
  const grip = st.grip * (S.aqua ? .14 : inW ? .7 : 1)
  if (car.trailer) { // the trailer swings while its wheels are locked, and past a point it folds
    if (S.locked && !S.jack) S.jd = rnd() < .5 ? -1 : 1
    if (S.locked && S.v > 3 && !S.jk) S.jack = min(.95, S.jack + dt * (.5 + S.v * .016)); else if (!S.jk) S.jack = S.jack < .01 ? 0 : S.jack * (1 - 1.7 * dt)
    if (S.jack > .72 && !S.jk) { S.jk = true; S.jack = .85; S.shake = .4; say('Jackknife!', 'let go of the brake sooner', 1200) }
  }
  const wd2 = WALL_Z - front(), bd = st.bend && BENDS.find(v => wd2 <= v.a && wd2 >= v.b)
  if (st.bend) { // long descents cook the brakes: they cool only while released
    S.tm += dt; S.heat = clamp(S.heat + (S.P > .05 ? min(1.2, S.P / lk) * (.35 + S.v / 34) * .25 : -.085) * dt, 0, 1); S.air = min(1, S.air + (inp ? 0 : .05) * dt)
    if (bd && bd.lim === 50 && !S.in3) { S.in3 = 1; if (S.v > 1.25 * 50 / 3.6) { S.ramp = true; S.rd = max(8, S.v * S.v / 104); say('Escape lane!', 'hold on', 1200) } } if (!bd) S.in3 = 0
    if (S.ramp) { S.v = max(0, S.v - S.rd * dt); S.z += S.v * dt; const q = 169 - (WALL_Z - front()); S.lat = rampX(q); S.y = rampY(q - car.L / 2); S.yaw = q / 75 * .9; S.acc = -S.rd; if (S.v < .3) { S.v = 0; escaped() } return }
    const L = bd ? bd.lim / 3.6 : 99, out = bd ? -bd.dir : 0, push = bd ? (S.locked ? S.v * S.v * .7 : max(0, S.v * S.v - L * L)) / bd.R : 0, edge = 6.75 - car.W / 2
    S.lv += (out * push * 1.15 - S.lv * (push ? .5 : 3) - (push ? 0 : S.lat * 1.6)) * dt; S.lat += S.lv * dt
    if (abs(S.lat) > edge) { const o = sign(S.lat); if (bd && S.v > L * (car.L > 8 ? 1.15 : 1.3)) return offRoad(o); S.lat = o * edge; S.lv = 0; S.v = max(0, S.v - 3.2 * dt); if (!S.on) { S.touch++; S.shake = .35; thud(3) } S.on = true; if (rnd() < dt * 45) emitL(V(o * 6.8, .5 + rnd() * .3, front() - rnd() * car.L), -o * rnd() * 3, 1 + rnd() * 3, S.v * .7, .16 + rnd() * .16, .3 + rnd() * .2, 1) } else if (abs(S.lat) < edge - .5) S.on = false
  }
  const fade = st.bend ? 1 - .62 * smooth(.6, 1, S.heat) : 1
  const brake = fade * (S.jk ? .6 : 1) * (S.locked ? car.a * grip * .5 : car.a * grip * min(1, S.P / lk)), slope = st.bend ? along('g', S.z) * .75 : st.slope
  // first touch of the brake cuts the engine: from then on it only ever slows, even between pumps or downhill
  S.acc = S.first ? min(st.bend ? (gap() > 32 ? 0 : -car.drag) : -(inW ? wDrag() : car.drag), 9.81 * slope - brake - (inW ? wDrag() : car.drag)) : 0; S.inW = inW; const old = S.v; S.v = max(0, S.v + S.acc * dt); S.z += S.v * dt
  if (S.locked || S.aqua) { S.yaw += S.yv * dt * min(1, S.v / 12); S.yv += S.yv * dt * .8 } else { S.yaw *= 1 - min(1, dt * 3.4); S.yv = 0 } S.yaw = clamp(S.yaw, -.42, .42)
  if (run.mode === 'run') {
    if (gap() <= 0) return crash()
    if (S.first && S.v < .25 && old >= S.v) { S.v = 0; S.P = 1; return stopped() }
  }
}
function result(kind, g, pts, nerve) { run.log[run.stage] = {kind, g, pts}; run.total = run.log.reduce((a, r) => a + (r?.pts || 0), 0) }
function escaped() {
  result('ramp', 0, 150); run.mode = 'after'; document.body.dataset.mode = 'after'; run.wait = 1; crowd.hop = 0
  card('Saved!', 'Escape lane', S.heat > .7 ? 'The brakes overheated. Pump, and let them cool between pumps.' : 'Too fast for the last bend, but the gravel caught you.', 150, '', 'safe, but no stop at the wall')
}
function offRoad(o) {
  const v = S.v; S.off = true; S.hit = v; S.lat = o * (6.75 - car.W / 2); S.yaw = -o * .28 * -1; result('crash', 0, 0); run.mode = 'after'; document.body.dataset.mode = 'after'; run.wait = 1.8; run.ts = .3; S.shake = 1; thud(v); navigator.vibrate?.(180); S.squash = .1; S.pv = v * .05
  for (let i = 0; i < 26; i++) emitL(V(o * 6.6, .4 + rnd() * 1.4, front() - rnd() * 2), -o * rnd() * 7, rnd() * 6, S.v * rnd() * .5, i % 3 ? .6 + rnd() * .8 : .4 + rnd() * .4, .8 + rnd() * .6, i % 3 ? 0 : 1)
  const bd = BENDS.find(q => WALL_Z - front() <= q.a && WALL_Z - front() >= q.b); card('BAM!', Math.round(v * 3.6) + ' km/h', S.locked ? 'Locked wheels cannot steer. Let go of the brake in the bend.' : `Too fast for a ${bd?.lim || 70} bend. ${S.heat > .7 ? 'Your brakes had overheated.' : 'Slow down before you reach it.'}`, 0, '', 'into the barrier')
}
function stopped() {
  if (stages[run.stage].bend) {
    const g = gap(); if (g > 112) { result('short', g, 0); run.mode = 'after'; document.body.dataset.mode = 'after'; run.wait = .9; return card('Too early!', Math.round(g) + ' m', 'You stopped before the last bend. Keep some speed for the whole descent.', 0, '', 'short of the wall') }
    const close = 600 * exp(-g / 7), par = BENDS.reduce((a, v) => a + (v.a - v.b) / (v.lim / 3.6), 0) + 17, pace = 200 * clamp(par / S.tm, 0, 1), clean = max(0, 200 - S.touch * 70), pts = Math.round(close + pace + clean)
    result('stop', g, pts); run.mode = 'after'; document.body.dataset.mode = 'after'; tape.visible = true; tape.scale.z = max(.02, g); tape.position.set(S.lat - (car.W / 2 + .25), .55, front() + g / 2); run.wait = 1.1; crowd.hop = g < 6 ? 1 : .4; cheerS()
    return card(g < .5 ? 'PADU!' : g < 2 ? 'CUN!' : g < 6 ? 'Nice stop!' : g < 15 ? 'Safe' : 'Too shy', g.toFixed(2) + ' m', `Closeness ${Math.round(close)}, pace ${Math.round(pace)}, clean ${clean}`, pts, S.touch ? `You touched the barrier ${S.touch === 1 ? 'once' : S.touch + ' times'}.` : 'Clean through every bend.')
  }
  const g = gap(), st = stages[run.stage], half = S.aqua ? .5 : 1, close = 600 * exp(-g / 7) * half, nerve = 400 * half * clamp((st.flood ? needSlow(car, st) * 1.05 / max(1, S.first - F0) : need(car, st) * 1.05 / S.first), 0, 1) ** 2, pts = Math.round(close + nerve)
  if (st.flood && g > F1 - car.L) { result('short', g, 0); run.mode = 'after'; document.body.dataset.mode = 'after'; run.wait = .9; return card('Stuck!', Math.round(S.v0 * 0 + (g > F0 ? g - F0 : 0)) + ' m', g > F0 ? 'You stopped before the water. Roll in at 30 to 50 km/h.' : 'You ran out of roll in the water. Go in at 30 to 50 km/h.', 0, '', g > F0 ? 'short of the water' : 'left in the flood') }
  result('stop', g, pts); run.mode = 'after'; document.body.dataset.mode = 'after'; tape.visible = true; tape.scale.z = max(.02, g); tape.position.set(-(car.W / 2 + .25), .55, front() + g / 2); run.wait = 1.1; run.ts = 1; crowd.hop = g < 6 ? 1 : g < 15 ? .4 : 0; if (g < 6) cheerS()
  card(g < .5 ? 'PADU!' : g < 2 ? 'CUN!' : g < 6 ? 'Nice stop!' : g < 15 ? 'Safe' : 'Too shy', (g < 10 ? g.toFixed(2) : g.toFixed(1)) + ' m', `Closeness ${Math.round(close)}, nerve ${Math.round(nerve)}`, pts, S.aqua ? `You hit the water at ${Math.round(S.wv * 3.6)} km/h, so the points are halved.` : st.flood ? `You entered the water at ${Math.round(S.wv * 3.6)} km/h.` : g > 15 ? `You braked ${Math.round(S.first)} m out. Try leaving it later.` : `You braked ${Math.round(S.first)} m out.`)
}
function crash() {
  const v = S.v, soft = v < 2.5; S.hit = v; S.z = WALL_Z - car.L / 2; result('crash', 0, 0); run.mode = 'after'; document.body.dataset.mode = 'after'; run.wait = soft ? 1.1 : 2; run.ts = soft ? 1 : .22; S.shake = clamp(v / 14, .15, 1.3); thud(v); navigator.vibrate?.(180)
  const mass = car.L > 14.5 ? 1.8 : car.L > 6 ? 1.35 : 1
  for (const o of bricks.d) { const dx = o.h.x, near = exp(-((dx / (car.W * .5 + v * .1)) ** 2)) * exp(-((max(0, o.h.y - car.H * .8) / (1 + v * .13)) ** 2)); if (rnd() < near * clamp((v - 1.5) / 6, 0, 1) * 1.25) bricks.kick(o, dx * (.5 + rnd()) * v * .09 + (rnd() - .5) * 2, (.15 + rnd() * .5) * v * .5, v * mass * (.25 + rnd() * .7) * near + (rnd() - .4) * v * .22) }
  // courses are stored bottom up: a brick with a missing support comes down too
  for (const o of bricks.d) if (!o.on && o.h.y > 1) { const under = bricks.d.filter(b => abs(b.h.y - o.h.y + .7) < .1 && abs(b.h.x - o.h.x) < 1), up = under.filter(b => !b.on); if (!up.length || up.length < under.length && !up.some(b => abs(b.h.x - o.h.x) < .1) && rnd() < .6) bricks.kick(o, (rnd() - .5) * 2, rnd() * 1.5, (rnd() - .4) * 3) }
  S.squash = clamp(v / 45, 0, .3) * (car.L > 6 ? .45 : 1); S.pv = v * .07
  if (car.load && v > 4) for (const o of car.load.d) car.load.kick(o, (rnd() - .5) * v * .35, v * (.12 + rnd() * .3), v * (.25 + rnd() * .55))
  for (let i = 0; i < clamp(v * 1.4, 4, 46); i++) { const p = V((rnd() - .5) * car.W * 1.3, .4 + rnd() * car.H * .8, WALL_Z - .3); emitL(p, (rnd() - .5) * 11, rnd() * 7, -rnd() * 8, i % 3 ? .7 + rnd() * 1.1 : .5 + rnd() * .5, i % 3 ? 1 + rnd() * .8 : .5 + rnd() * .4, i % 3 ? 0 : 1) }
  card(soft ? 'Boop!' : 'BAM!', Math.max(1, Math.round(v * 3.6)) + ' km/h', soft ? 'Just a tap, but a tap is a crash.' : S.aqua ? `You hit the water at ${Math.round(S.wv * 3.6)} km/h. The limit is 50.` : S.first ? `You braked ${Math.round(S.first)} m out. ${S.jk ? 'The trailer jackknifed. Pump, and never hold.' : S.lockT > .8 ? 'The wheels were locked for ' + S.lockT.toFixed(1) + ' s, so pump more.' : 'Go a little earlier.'}` : 'You never touched the brakes!', 0, 'Speed at the wall')
}
let cardT = null
function card(h, big, line, pts, sub, unit) { cardT = {h, big, line, pts, sub, unit} }
function splash(v) { for (let i = 0; i < clamp(v * 2.4, 14, 80); i++) { const sd = i % 2 ? 1 : -1; emitL(V(sd * (car.W * .5 + rnd() * .4), .3, front() - rnd() * 2), sd * (1 + rnd() * v * .32), 2 + rnd() * (3 + v * .26), v * (.55 + rnd() * .45), .14 + rnd() * .34 + v * .004, .6 + rnd() * .5, .3) } burst(900, 'bandpass', clamp(v * .05, .2, 1), .7) }
function showCard() {
  const c = cardT, last = run.stage === stages.length - 1; cardT = null; document.body.dataset.mode = 'card'; $('cH').textContent = c.h; $('cH').className = 'd out' + (c.pts ? '' : ' bad'); $('cB').textContent = c.big; $('cU').textContent = c.unit || (c.pts ? 'from the wall' : 'at the wall'); $('cL').textContent = c.line; $('cS').textContent = c.pts ? c.sub : ''; $('cP').textContent = '+' + c.pts; $('next').textContent = last ? 'See your score' : 'Next wall'; run.mode = 'card'
}
const bestOf = id => { try { return +localStorage.getItem('brakehard8-' + id) || 0 } catch { return 0 } }
function next() { if (run.stage < stages.length - 1) return begin(run.stage + 1); const b = bestOf(car.id), rec = !run.from && run.total > b; if (rec) try { localStorage.setItem('brakehard8-' + car.id, run.total) } catch {} run.mode = 'final'; document.body.dataset.mode = 'final'; $('fH').textContent = rec ? 'New best!' : run.from ? 'Practice done' : 'All walls done'; $('fP').textContent = run.total.toLocaleString('en'); $('fL').innerHTML = run.log.map((r, i) => !r ? '' : `<li><span>${stages[i].name}</span><b>${r.kind === 'crash' ? 'Crash' : r.kind === 'short' ? 'Stuck' : r.kind === 'ramp' ? 'Escape lane' : r.g.toFixed(r.g < 10 ? 2 : 1) + ' m'}</b><b>${r.pts}</b></li>`).join(''); $('fB').textContent = `Best in the ${car.kind.toLowerCase()}: ${(run.from ? b : max(b, run.total)).toLocaleString('en')}` }
run.from = 0
function startRun() { audio(); run.total = 0; run.log = []; begin(run.from) }
function setFrom(n) { run.from = n; for (const b of document.querySelectorAll('[data-from]')) b.setAttribute('aria-pressed', +b.dataset.from === n); $('fromN').textContent = n ? `Start at wall ${n + 1}: ${stages[n].name}` : 'Start at wall 1: full run' }
$('from').innerHTML = stages.map((_, i) => `<button data-from="${i}">${i + 1}</button>`).join(''); for (const b of document.querySelectorAll('[data-from]')) b.onclick = () => setFrom(+b.dataset.from)
function retry() { run.log[run.stage] = null; run.log.length = run.stage; run.total = run.log.reduce((a, r) => a + (r?.pts || 0), 0); begin(run.stage) }
function title() { run.mode = 'title'; document.body.dataset.mode = 'title'; run.ts = 1; setCar(run.car); resetScene(stages[0]); S.v = 0; S.z = WALL_Z - 9 - car.L / 2; fxU.k.value = 0; first = true; ui() }
function ui() { $('vN').textContent = car.name; $('vK').textContent = `${car.kind}, ${Math.round(car.v * 3.6)} km/h (${run.car + 1}/${cars.length})`; $('vD').textContent = car.note; const b = bestOf(car.id); $('vB').textContent = b ? `Best ${b.toLocaleString('en')} of ${(stages.length * 1000).toLocaleString('en')}` : 'No score yet'; for (const [id, k] of [['s1', car.v * 3.6 / 240], ['s2', need(car, stages[1]) / 200], ['s3', 1.12 - car.lock / car.rise * 1.25]]) $(id).style.transform = `scaleX(${clamp(k, .08, 1)})`; if (run.mode === 'title') { S.z = WALL_Z - 9 - car.L / 2; first = true } }
let sayT; function say(a, b, ms = 1400) { $('call').innerHTML = `<b>${a}</b><i>${b}</i>`; $('call').className = ''; void $('call').offsetWidth; $('call').className = 'on'; clearTimeout(sayT); sayT = setTimeout(() => $('call').className = '', ms) }

// ---------------------------------------------------------------- sound
let ac, snd, muted = false
function audio() {
  if (ac) { ac.resume(); return } try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return }
  const g = ac.createGain(); g.gain.value = .5; g.connect(ac.destination); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; const eg = ac.createGain(); eg.gain.value = 0; lp.connect(eg).connect(g)
  const os = [['sawtooth', 1, .3], ['square', .5, .24], ['sawtooth', 1.51, .1]].map(([t, m, v]) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = t; a.gain.value = v; o.connect(a).connect(lp); o.start(); return [o, m] })
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const ns = (f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const a = ac.createGain(); a.gain.value = 0; s.connect(b).connect(a).connect(g); s.start(); return [a, b] }
  snd = {g, lp, eg, os, sq: ns(1300, 9), rub: ns(620, 3), wind: ns(480, .6), nb}
}
function burst(f, type, vol, len) { if (!snd || muted) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = snd.nb; b.type = type; b.frequency.value = f; a.gain.setValueAtTime(vol, ac.currentTime); a.gain.exponentialRampToValueAtTime(.001, ac.currentTime + len); s.connect(b).connect(a).connect(snd.g); s.start(0, rnd() * .4, len + .05) }
const thud = v => { burst(300, 'lowpass', clamp(v * .1, .3, 1.6), .9); burst(2600, 'highpass', clamp(v * .02, .05, .5), .5) }, hiss = () => burst(4200, 'highpass', .22, .28), cheerS = () => burst(1500, 'bandpass', .5, 1.3)
function hum() {
  if (!snd) return; const t = ac.currentTime, on = !muted && !S.hit && (run.mode === 'run' || run.mode === 'after' && S.v > 0), v = S.v, big = car.L > 6
  const f = (big ? 30 : 48) + v / S.v0 * (big ? 62 : 150) * (S.first ? .6 : 1) + (pedal ? 0 : 8); snd.os.forEach(([o, m]) => o.frequency.setTargetAtTime(max(10, f * m || 20), t, .05)); snd.lp.frequency.setTargetAtTime(big ? 700 : 1500, t, .05); snd.eg.gain.setTargetAtTime(on ? (S.first ? .1 : .24) : 0, t, .08)
  snd.sq[0].gain.setTargetAtTime(on && S.locked ? .34 : 0, t, .025); snd.sq[1].frequency.setTargetAtTime((big ? 760 : 1250) + v * 9, t, .1); snd.rub[0].gain.setTargetAtTime(on && !S.locked ? min(.16, S.P * .16) * min(1, v / 5) : 0, t, .04); snd.wind[0].gain.setTargetAtTime(on ? (v / 42) ** 2 * .2 : 0, t, .1)
}

// ---------------------------------------------------------------- rain
const rn = 420, rp = [], rb = []; for (let i = 0; i < rn; i++) { const a = [rnd(), rnd(), rnd()]; rp.push(...a, ...a, ...a); rb.push(0, 1, 2) }
const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('b', new T.Float32BufferAttribute(rb, 1)); const rU = {t: G.uTime, c: {value: V(0, 0, 0)}, wv: {value: 0}, uLit: G.uLit, snow: {value: 0}}
const rain = new T.Mesh(rg, new T.ShaderMaterial({uniforms: rU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float b;uniform float t,wv,snow;uniform vec3 c;void main(){vec3 S=vec3(26.,15.,34.);vec3 p=position*S;p.y-=t*mix(26.,2.6,snow);p.x+=snow*sin(t*1.3+position.z*40.)*.7;p.z-=0.;vec3 w=mod(p-c,S)+c-S*vec3(.5,.42,.5);vec3 e=vec3(0.,1.,0.)*.75+vec3(0.,0.,1.)*wv*.022;vec4 m=viewMatrix*vec4(w+(b>1.5&&snow<.5?e:vec3(0.)),1.);if(b>.5&&b<1.5)m.x+=mix(.022,.11,snow);if(snow>.5&&b>1.5)m.xy+=vec2(.055,.1);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uLit;void main(){gl_FragColor=vec4(vec3(.94,.98,1.)*min(uLit+.3,1.),.78);}'})); rain.frustumCulled = false; scene.add(rain)

// ---------------------------------------------------------------- frame
const tmp = V(0, 0, 0), emitL = (p, vx, vy, vz, s, life, k) => { world.localToWorld(p); emit(p, vx, vy, vz, s, life, k) }
let first = true, side = 0, smokeT = 0; const cp = V(0, 0, 0), cl = V(0, 0, 0)
function aim(dt) {
  const L = car.L, H = car.H, t = G.uTime.value, asp = camera.aspect, tall = asp < 1; let fov, P, Q
  if (run.mode === 'title') {
    const a = -.62 + sin(t * .3) * .16, R = L * .72 + 4.4; P = [sin(a) * R * -1 * -1, H * .55 + .7, S.z + cos(a) * R * .0 - R * .82]; P[0] = -R * .72; Q = [tall ? 0 : L * .16 + .6, H * (tall ? -.62 : .4), S.z - (tall ? 0 : 1.1 + L * .13)]; P[0] += sin(t * .3) * .8; if (L > 8) { P[0] *= tall ? 1.05 : 1.12; P[2] -= tall ? 1 : L * .12; Q[2] = S.z - (tall ? L * .06 : L * .33) } fov = 40; if (tall) { P[0] *= 1.22; P[2] -= R * .2 }
  } else {
    const g = max(0, gap()), want = run.mode === 'run' ? smooth(34, 12, g) * smooth(17, 7, S.v) : S.hit ? .8 : 1; side += (want - side) * (first ? 1 : 1 - exp(-dt / max(.2, run.ts) * 3.2)); const s = smooth(0, 1, side); for (const q of rightSigns) q.visible = side < .45
    const A = [-(car.W / 2 + 1.5 + L * .1), H * .72 + 1.25, S.z - L / 2 - 4.2 - L * .08], B = [.5, H * .42, front() + 15], mid = front() + min(g, 14) * .5 - 1.4, D = [-(9.5 + min(g, 14) * .45 + (L > 6 ? 2.5 : 0)), 2.5 + H * .2, mid - 3.2], E2 = [0, run.mode === 'run' ? 1.25 + H * .12 : .5, mid]
    if (tall) A[0] *= .62; if (G.uBend.value) B[2] += tall ? 13 : 7
    if (L > 10) { A[1] += .7; A[0] -= .5 }
    if (tall && L > 6) { A[0] -= .8; A[1] += 1.6; A[2] -= L * .3; B[0] = -1 }
    if (S.hit) { D[0] = -12 - H; D[1] = 3.4 + H * .3; D[2] = WALL_Z - 9; E2[2] = WALL_Z - .5; E2[1] = 2 }
    P = lerp3(A, D, s); Q = lerp3(B, E2, s); fov = lerp(58 + 20 * clamp(S.v / 42, 0, 1) ** 2, S.hit ? 52 : 44, s)
  }
  if (G.uBend.value && run.mode !== 'title') {
    if (S.off || S.ramp) { const c = min(1, S.off ? 1 : S.ramp && !S.v ? 1 : .0); const A = [S.lat - 3 - car.W, S.y + H * .8 + 1.8, S.z - L / 2 - 6], D = [S.lat - 8 - L * .3, S.y + H * .5 + 3, S.z - L * .4 - 5]; P = lerp3(A, D, c); Q = [S.lat + (S.ramp ? 1.5 : 0), S.y + H * .35, S.z + L * .3 + (1 - c) * 8]; fov = 60 } else { P[0] += S.lat * .6; Q[0] += S.lat * .6 }
  }
  const e = first ? 1 : 1 - exp(-dt / max(.25, run.ts) * 14); cp.x += (P[0] - cp.x) * e; cp.y += (P[1] - cp.y) * e; cp.z = run.mode === 'title' || first || S.v < 6 ? lerp(cp.z, P[2], e) : P[2]; cl.set(...Q)
  S.shake *= exp(-dt * 3); const k = S.shake * .55 + (S.locked ? .02 : 0)
  camera.position.copy(toWorld(tmp.set(cp.x + (rnd() - .5) * k, cp.y + (rnd() - .5) * k, cp.z))); camera.lookAt(toWorld(cl)); camera.rotateZ(S.locked ? S.yaw * .12 : 0)
  if (tall) fov = min(92, 2 * Math.atan(Math.tan(fov * PI / 360) * lerp(1, 1 / asp, run.mode === 'title' ? .82 : .55 + side * .25)) * 180 / PI); camera.fov = first ? fov : camera.fov + (fov - camera.fov) * (1 - exp(-dt * 6)); camera.updateProjectionMatrix(); first = false
}
function pose(dt) {
  const t = G.uTime.value; if (S.squash && S.hit) { const s = car.shell.scale; s.z += (1 - S.squash - s.z) * min(1, dt * 26); s.y += (1 + S.squash * .25 - s.y) * min(1, dt * 26); car.shell.position.z = car.L * (1 - s.z) * .5 }
  const want = S.hit ? 0 : clamp(-S.acc * car.pitch / 9 * (car.a < 6 ? 1.6 : 1), -.03, .09); S.pv += ((want - S.pitch) * 95 - S.pv * 8) * dt; S.pitch += S.pv * dt; car.shell.rotation.set(clamp(S.pitch, -.1, .3), 0, S.yaw * -.12)
  car.shell.position.y = max(0, S.pitch) * car.L * .16 + (run.mode === 'title' ? sin(t * 34) * .004 : sin(t * 41) * .006 * min(1, S.v / 9))
  if (G.uBend.value) { // undo the shader's local shear so the body pitches rigidly
    const k = along('g', S.z) - (S.ramp ? .075 : 0); car.g.matrixAutoUpdate = false; car.g.matrix.makeRotationFromEuler(new T.Euler(Math.atan(k), S.yaw, 0, 'YXZ')).premultiply(new T.Matrix4().set(1, 0, 0, 0, 0, 1, along('g', S.z), 0, 0, 0, 1, 0, 0, 0, 0, 1)).setPosition(S.lat, S.y, S.z); car.g.matrixWorldNeedsUpdate = true; for (const m of zList) m.visible = m.boundingSphere.center.z > S.z - 120 && m.boundingSphere.center.z < S.z + 400
  } else { car.g.matrixAutoUpdate = true; world.localToWorld(car.g.position.set(0, 0, S.z)); car.g.rotation.y = S.yaw; car.g.rotation.x = Math.atan(tilt) } const w = S.locked || S.hit ? 0 : S.v * dt / car.r; for (const q of car.wheels) q.rotation.x += w
  if (car.trailer) { const want = S.jack * S.jd + (S.ramp ? 0 : -S.yaw * .4); car.trailer.rotation.y += (want - car.trailer.rotation.y) * (dt ? min(1, dt * 12) : 1); car.trailer.position.z = car.L / 2 - 4.3 + (S.hit && S.squash ? min(.9, S.squash * 5) : 0) }
  uBrake.value = pedal && !S.hit || run.mode === 'after' || run.mode === 'card' ? 1 : 0; world.localToWorld(G.uCar.value.set(0, 0, front() - 1.6)); G.uDir.value.set(sin(S.yaw), -.05 - tilt, cos(S.yaw)).normalize()
  if (S.locked) S.lockT = (S.lockT || 0) + dt; if (!S.first) S.lockT = 0
  for (const i of [0, 1]) { const o = (i ? 1 : -1) * car.track, x = S.lat + o * cos(S.yaw) + car.rear * sin(S.yaw), z = S.z + car.rear * cos(S.yaw) - o * sin(S.yaw); if (S.locked) mark(i, V(x - .13, .04, z), V(x + .13, .04, z)); else skLast[i] = null; if (S.locked && smokeT <= 0) emitL(V(x, .35, z - .3), (rnd() - .5) * 2.5, .8 + rnd() * 1.2, S.v * .45, .5 + rnd() * .45 + car.W * .1, .7 + rnd() * .5, 0) }
  smokeT = smokeT <= 0 ? .035 : smokeT - dt
  if (S.inW && S.v > 1 && !S.hit) for (const sd of [1, -1]) for (let n = 0; n < 2; n++) if (rnd() < .3 + S.v * .04) emitL(V(sd * car.W * .55, .25, front() - .6 - rnd()), sd * (.8 + S.v * .26 * rnd()), 1.6 + S.v * .26 * rnd(), S.v * .75, .12 + S.v * .006 + rnd() * .22, .6, .3)
  if (G.uSnow.value && S.v > 5 && !S.hit && rnd() < .6) emitL(V((rnd() < .5 ? 1 : -1) * car.track, .2, S.z + car.rear - .5), (rnd() - .5) * 2, .8 + rnd(), S.v * .5, .25 + rnd() * .3, .45, 0)
  if (uWet.value && S.v > 6 && rnd() < .5) emitL(V((rnd() < .5 ? 1 : -1) * car.track, .25, S.z + car.rear - .4), (rnd() - .5) * 2, 1, S.v * .5, .3 + rnd() * .25, .3, 0)
}
let W = 0, H = 0, ratio = min(devicePixelRatio || 1, touch ? 1.75 : 2)
function size() { W = innerWidth; H = innerHeight; if (!W || !H) return; renderer.setPixelRatio(ratio); renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix(); G.uRes.value.set(W * ratio, H * ratio); G.uPx.value = ratio * clamp(min(W, H) / 620, .72, 1.5); fxU.asp.value = W / H }
addEventListener('resize', size)
function render() { renderer.clear(); renderer.render(scene, camera); const k = run.mode === 'run' ? clamp((S.v - 17) / 20, 0, 1) : 0; fxU.k.value += (k - fxU.k.value) * .12; fxU.t.value = G.uTime.value; if (fxU.k.value > .03) renderer.render(fx, fsCam) }
function hud() {
  $('kmh').textContent = Math.round(S.v * 3.6); $('kmh').style.color = stages[run.stage].flood && run.mode === 'run' && !S.wv ? S.v > LIM ? '#ff6a55' : '#7df08f' : ''; $('needle').style.transform = `scaleX(${clamp(S.P / 1.1, 0, 1)})`; $('gauge').className = S.locked ? 'lock' : ''; $('lockmsg').textContent = S.locked ? 'Locked! Let go' : S.P > .02 ? 'Biting' : 'Brake pressure'; if (car.air) $('airfill').style.transform = `scaleX(${S.air})`
  if (stages[run.stage].bend) { const d = gap(), v = BENDS.find(q => d >= q.b); $('heatfill').style.transform = `scaleX(${S.heat})`; $('heatbox').className = S.heat > .7 ? 'hot' : ''; $('limit').hidden = !v; if (v) { $('limit').textContent = `Bend ${v.lim}`; $('kmh').style.color = run.mode === 'run' && d < v.a + 110 ? S.v * 3.6 > v.lim ? '#ff6a55' : '#7df08f' : '' } } else $('limit').hidden = true
  $('dot').style.left = `${clamp(1 - gap() / (S.start || 1), 0, 1) * 100}%`
}
let acc = 0, lastT = 0, slow = 0, frames = 0
function advance(raw) {
  const dt = raw * run.ts; G.uTime.value += dt; if (run.ts < 1 && run.mode === 'after') run.ts = min(1, run.ts + raw * .42)
  acc += dt; while (acc >= 1 / 240) { step(1 / 240); acc -= 1 / 240 } pose(dt); puffs(dt); bricks.step(dt); car.load?.step(dt); if (crowd.hop > 0 || crowd.was) cheer(G.uTime.value, crowd.hop); crowd.was = crowd.hop > 0
  if (run.mode === 'after' && (run.wait -= raw) <= 0) showCard(); hum(); aim(dt); hud(); rU.c.value.copy(camera.position); rU.wv.value = S.v
}
function frame(t) { requestAnimationFrame(frame); const raw = (t - lastT) / 1000; lastT = t; if (window.__hold || raw <= 0 || run.mode === 'pause') return; advance(min(raw, .05)); render(); if (++frames > 60 && raw < .2) { slow = lerp(slow, raw, .04); if (slow > .026 && ratio > .85) { ratio = max(.85, ratio * .85); slow = .016; frames = 0; size() } } }

// ---------------------------------------------------------------- input
const held = new Set(), press = (k, on) => { on ? held.add(k) : held.delete(k); pedal = held.size && run.mode === 'run' ? 1 : 0; $('pedal').classList.toggle('dn', !!pedal) }
addEventListener('pointerdown', e => { if (run.mode === 'run' && !e.target.closest('button')) { e.preventDefault(); press('p' + e.pointerId, 1) } }, {passive: false})
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => press('p' + e.pointerId, 0)); addEventListener('contextmenu', e => e.preventDefault())
addEventListener('keydown', e => { if (/^(Space|ArrowDown|KeyS)$/.test(e.code) && run.mode === 'run') { e.preventDefault(); if (!e.repeat) press(e.code, 1); return } if (e.repeat) return; if (run.mode === 'title') { if (e.code === 'ArrowLeft') setCar(run.car - 1); if (e.code === 'ArrowRight') setCar(run.car + 1) } if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') { run.mode === 'title' ? startRun() : run.mode === 'card' ? next() : 0 } if (e.code === 'KeyR' && (run.mode === 'card')) retry(); if (e.code === 'KeyM') mute(); if (e.code === 'Escape' || e.code === 'KeyP') pause(run.mode === 'run') })
addEventListener('keyup', e => press(e.code, 0)); addEventListener('blur', () => { held.clear(); pedal = 0; $('pedal').classList.remove('dn') })
function pause(on) { if (on && run.mode === 'run') { run.mode = 'pause'; held.clear(); pedal = 0; document.body.dataset.mode = 'pause'; ac?.suspend() } else if (!on && run.mode === 'pause') { run.mode = 'run'; document.body.dataset.mode = 'run'; ac?.resume() } }
document.addEventListener('visibilitychange', () => document.hidden && pause(true))
const mute = () => { muted = !muted; $('snd').textContent = muted ? 'Sound off' : 'Sound on' }
$('prev').onclick = () => setCar(run.car - 1); $('nextV').onclick = () => setCar(run.car + 1); $('go').onclick = startRun; $('next').onclick = next; $('retry').onclick = retry; $('again').onclick = startRun; $('swap').onclick = $('quit').onclick = () => { ac?.resume(); title() }; $('bPause').onclick = () => pause(true); $('resume').onclick = () => pause(false); $('snd').onclick = mute
document.body.classList.toggle('touch', touch); renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); $('fail').hidden = false })
;(async () => {
  try { await Promise.race([Promise.all([document.fonts.load(`40px "Racing Sans One"`), document.fonts.load('600 20px "Barlow Condensed"')]), new Promise(r => setTimeout(r, 1500))]) } catch {}
  size(); props(); buildWall(); for (let i = 0; i < cars.length; i++) setCar(i); setMood('pagi'); run.car = 1; setFrom(0); title(); $('load').remove(); requestAnimationFrame(frame)
  window.__g = {S, run, cars, stages, begin, startRun, next, retry, title, setCar, advance, render, renderer, need, lockK, needSlow, F0, F1, LIM, BENDS, setFrom, size, gap, press: v => { pedal = v }, bricks, setMood}
})()
