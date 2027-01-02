/* Draws a plan from engine.js in 3D, using the real Saguaro door shapes and wood images. */
{
const RB = globalThis.RB, T3 = globalThis.THREE;
// Room reflections come from a picture of the room itself; keep their glow out of the shadows.
T3.ShaderChunk.lights_fragment_maps = T3.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometry.normal );', 'iblIrradiance += .24 * getIBLIrradiance( geometry.normal );');
// some door shapes have slivers whose normals cancel out; one such pixel would otherwise spread black over the whole picture
for (const [k, a, v] of [['normal_vertex', 'vNormal = normalize( transformedNormal );', 'transformedNormal'], ['normal_fragment_begin', 'vec3 normal = normalize( vNormal );', 'vNormal']]) T3.ShaderChunk[k] = T3.ShaderChunk[k].replace(a, a.replace(`normalize( ${v} )`, `dot( ${v}, ${v} ) > 1e-8 ? normalize( ${v} ) : vec3( 0., 0., 1. )`));
T3.ShaderChunk.bumpmap_pars_fragment = T3.ShaderChunk.bumpmap_pars_fragment.replace('return normalize( abs( fDet ) * surf_norm - vGrad );', 'vec3 bent = abs( fDet ) * surf_norm - vGrad; return dot( bent, bent ) > 0. ? normalize( bent ) : surf_norm;');
T3.ShaderChunk.output_fragment += '\n#if __VERSION__ >= 300\nif ( any( isnan( gl_FragColor ) ) || any( isinf( gl_FragColor ) ) ) gl_FragColor = vec4( diffuseColor.rgb * .5, 1. );\n#endif\n';
// smooth surfaces get their highlights from the room picture, not from the sample lights
{ const k = 'lights_physical_pars_fragment', a = T3.ShaderChunk[k]; T3.ShaderChunk[k] = a.replaceAll('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += smoothstep( .35, .75, material.roughness ) * irradiance *').replace('clearcoatSpecular += ccIrradiance *', 'clearcoatSpecular += 0. * ccIrradiance *'); }
const loader = new T3.TextureLoader(), texs = {}, waits = [];
// fade the edges of a wood picture into each other so it can repeat without a seam
const seamless = t => { const i = t.image, w = i.width, h = i.height, c = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b }); let src = i, W = w, H = h; for (const v of [0, 1]) { const L = v ? H : W, o = Math.round(L * .14), N = L - o, d = v ? c(W, N) : c(N, H), g = d.getContext('2d'), e = v ? c(W, o) : c(o, H), q = e.getContext('2d'); g.drawImage(src, 0, 0); q.drawImage(src, v ? 0 : -N, v ? -N : 0); q.globalCompositeOperation = 'destination-in'; const l = q.createLinearGradient(0, 0, v ? 0 : o, v ? o : 0); l.addColorStop(0, '#000'); l.addColorStop(1, 'transparent'); q.fillStyle = l; q.fillRect(0, 0, e.width, e.height); g.drawImage(e, 0, 0); src = d; if (v) H = N; else W = N; } t.image = src; t.needsUpdate = true; };
const tex = f => texs[f] || (waits.push(new Promise(ok => { texs[f] = loader.load('tex/' + f + '.jpg', t => { seamless(t); ok(); }, undefined, ok); })), Object.assign(texs[f], { wrapS: T3.RepeatWrapping, wrapT: T3.RepeatWrapping, encoding: T3.sRGBEncoding, anisotropy: 8 }));
const lin = h => new T3.Color(h).convertSRGBToLinear();
const std = (h, o = {}) => new T3.MeshStandardMaterial({ color: lin(h), roughness: .6, envMapIntensity: .8, ...o });
const dec = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Float32Array(a.buffer); };
const doorData = {};
// a few door files have empty normals on slivers too thin to see; left alone they turn the whole picture black
const wholeNormals = n => { for (let i = 0; i < n.length; i += 3) if (!(Math.hypot(n[i], n[i + 1], n[i + 2]) > .5)) { n[i] = n[i + 1] = 0; n[i + 2] = 1; } return n; };
const loadDoor = n => doorData[n] || (doorData[n] = fetch(`doors/${n}.json`).then(r => r.json()).then(j => Object.entries(j.parts).map(([k, p]) => ({ k, p: dec(p.p), n: wholeNormals(dec(p.n)), u: dec(p.u) }))));

/* Floor planks, laid the way installers do: end joints are spread out, at least 14% of the pattern (about 24") from those in the next row and
   8% from the row after, all the way round, because the pattern repeats across the floor. Each row lists where its planks start, 0 to 1. */
function staggered(n) {
  const gap = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); }, rows = [];
  for (let i = 0; i < n; i++) { let best = null, score = -1; for (let k = 0; k < 60; k++) { const s = rnd() / 3, r = [s, s + .27 + rnd() * .13, s + .6 + rnd() * .13], near = (j, need) => { const q = rows[(j + n) % n]; return q ? Math.min(...r.flatMap(a => q.map(b => gap(a, b)))) / need : 9; }, v = Math.min(near(i - 1, .14), near(i - 2, .08), i > n - 3 ? near(i + 1, .14) : 9, i > n - 3 ? near(i + 2, .08) : 9); if (v > score) { score = v; best = r; } if (v >= 1) break; } rows.push(best); }
  return rows;
}
function woodMat(f) {
  const solid = f.kind === 'paint' || f.kind === 'panel' && f.tex === 'paint' || f.kind === 'natural' && RB.PAINTWOODS.includes(f.wood), m = new T3.MeshPhysicalMaterial({ roughness: solid ? .42 : .46, envMapIntensity: .8, clearcoat: solid ? .12 : .18, clearcoatRoughness: .38 }), w = f.kind === 'panel' ? f.tex : RB.WOOD[f.wood][0], lum = ['cherry', 'walnut'].includes(w) ? 'maple' : w;
  m.map = tex(f.kind === 'natural' && !solid ? 'nat-' + w : solid ? 'lum-paint' : 'lum-' + lum); m.bumpMap = tex(solid ? 'lum-paint' : 'lum-' + lum); m.bumpScale = solid ? .006 : .03;
  const hex = RB.finishHex(f); if (f.kind !== 'natural' || solid) m.color.copy(lin(hex));
  if (f.glaze) { const g = lin(RB.GLAZES[f.glaze]), b = lin(hex); m.vertexColors = true; m.userData.glaze = ['r', 'g', 'b'].map(k => Math.min(6, g[k] / Math.max(b[k], .02))); }
  return m;
}
// stretch a door to size while its frame keeps its real width; M is how much of each edge stays as it is
const remap = (v, half, size, M) => { const a = Math.abs(v), s = Math.sign(v) || 1, nh = size / 2, b = Math.min(M, nh * .6); return a > half - M ? s * (nh - (half - a) * b / M) : v * (nh - b) / (half - M); };
// 107 and 108 (Ghost Flower, Firewheel) have corner pieces, so they are stretched and given plain drawers like the arched ones
const group = n => n === 107 || n === 108 ? 'Arched' : (RB.DOORS[n - 1] || [])[1];
// arched doors get a plain matching front on drawers and short doors, as a shop would build them
const drawerDoor = n => n === 7 ? 3 : group(n) === 'Arched' ? n < 79 ? 77 : 95 : n;
// vertical reeds keep their size, so this door is drawn to fit instead of stretched
// a reeded slab with the Ocotillo molding around it: 3/4" face, standing 1/4" above the slab
function reeds(w, h) {
  const P = [], N = [], U = [], F = .75, T = 1, q = (a, b, c, d, n) => { for (const v of [a, b, c, a, c, d]) { P.push(...v); N.push(...n); U.push((v[0] + 9) / 30, (v[1] + 15) / 30); } }, X = w / 2, Y = h / 2, z = .25, zz = z - T;
  q([-X, -Y, zz], [-X, -Y, z], [-X, Y, z], [-X, Y, zz], [-1, 0, 0]); q([X, -Y, z], [X, -Y, zz], [X, Y, zz], [X, Y, z], [1, 0, 0]); q([-X, Y, z], [X, Y, z], [X, Y, zz], [-X, Y, zz], [0, 1, 0]); q([-X, -Y, zz], [X, -Y, zz], [X, -Y, z], [-X, -Y, z], [0, -1, 0]);
  for (const [a, b, c, d] of [[-X, -Y, -X + F, Y], [X - F, -Y, X, Y], [-X + F, -Y, X - F, -Y + F], [-X + F, Y - F, X - F, Y]]) q([a, b, z], [c, b, z], [c, d, z], [a, d, z], [0, 0, 1]);
  const W = w - 2 * F, n = Math.max(1, Math.round(W / .375)), t = W / n, zb = z - .25 - t / 2, x = X - F, y = Y - F;
  q([-x, -y, z], [-x, -y, zb], [-x, y, zb], [-x, y, z], [1, 0, 0]); q([x, -y, zb], [x, -y, z], [x, y, z], [x, y, zb], [-1, 0, 0]); q([-x, y, zb], [x, y, zb], [x, y, z], [-x, y, z], [0, -1, 0]); q([-x, -y, z], [x, -y, z], [x, -y, zb], [-x, -y, zb], [0, 1, 0]);   // inner edge of the molding
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const x0 = -X + F + i * t, a = PI0 * k / 4, b = PI0 * (k + 1) / 4, f = e => [x0 + t / 2 - Math.cos(e) * t / 2, zb + Math.sin(e) * t * .5], [ax, az] = f(a), [bx, bz] = f(b), m = (a + b) / 2; q([ax, -Y + F, az], [bx, -Y + F, bz], [bx, Y - F, bz], [ax, Y - F, az], [-Math.cos(m), 0, Math.sin(m)]); }
  return [{ k: 'wood', p: new Float32Array(P), n: new Float32Array(N), u: new Float32Array(U), made: 1 }];
}
const PI0 = Math.PI;
const geoCache = new Map();
function doorGeo(style, parts, w, h, slab, num = 3) {
  const k = [style, w.toFixed(2), h.toFixed(2)].join(); if (geoCache.has(k)) return geoCache.get(k);
  const Mx = Math.max(3.6, ((RB.DOORS[num - 1] || [])[3] || 0) + 1.35), My = group(num) === 'Arched' ? 8.5 : Mx; if (num === 110 && !slab) parts = reeds(w, h);
  const out = parts.map(q => { const P = new Float32Array(q.p.length); for (let i = 0; i < P.length; i += 3) { P[i] = q.made ? q.p[i] : slab ? q.p[i] * w / 18 : remap(q.p[i], 9, w, Mx); P[i + 1] = q.made ? q.p[i + 1] : slab ? q.p[i + 1] * h / 30 : remap(q.p[i + 1], 15, h, My); P[i + 2] = q.p[i + 2]; }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(q.n, 3)); g.setAttribute('uv', new T3.BufferAttribute(q.u, 2)); g.shared = 1;
    // where glaze settles: the slopes and corners of the frame
    let zm = -9; for (let i = 2; i < P.length; i += 3) zm = Math.max(zm, P[i]); const G = g.gz = new Float32Array(P.length / 3); for (let i = 0; i < G.length; i++) { const e = Math.min(w / 2 - Math.abs(P[i * 3]), h / 2 - Math.abs(P[i * 3 + 1])), nz = q.n[i * 3 + 2]; G[i] = e < .3 || nz < -.5 ? 0 : nz < .96 ? .85 : P[i * 3 + 2] < zm - .06 ? .22 : 0; } return { k: q.k, g }; });
  geoCache.set(k, out); return out;
}
function canvasTex(w, h, draw, rx, ry) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx, ry); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// a box with softened edges, so light catches them
function softBox(w, h, d, r) {
  const g = new T3.BoxGeometry(w, h, d, 5, 5, 5).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, v = new T3.Vector3(), c = new T3.Vector3(), H = [w / 2, h / 2, d / 2];
  const at = (q, L) => { const k = Math.round((q / L + .5) * 5), s = [-L / 2, -L / 2 + r * .5, -L / 2 + r, L / 2 - r, L / 2 - r * .5, L / 2]; return s[k]; };
  for (let i = 0; i < p.count; i++) { v.set(at(p.getX(i), w), at(p.getY(i), h), at(p.getZ(i), d)); c.set(...['x', 'y', 'z'].map((a, j) => Math.max(-H[j] + r, Math.min(H[j] - r, v[a])))); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
// one mesh per material: far fewer draw calls, so many light samples stay quick
function merge(root) {
  root.updateMatrixWorld(true); const by = new Map(), gone = [];
  root.traverse(o => { if (!o.isMesh || o.userData.keep) return; const k = o.material.uuid + (o.castShadow ? 1 : 0) + o.layers.mask; if (!by.has(k)) by.set(k, { m: o.material, c: o.castShadow, l: o.layers.mask, a: [] }); by.get(k).a.push(o); gone.push(o); });
  const out = new T3.Group(), v = new T3.Vector3(), nm = new T3.Matrix3(), boxes = new Map(), grow = (k, x) => { if (!k) return; let b = boxes.get(k); if (!b) boxes.set(k, b = new T3.Box3()); b.expandByPoint(x); };
  root.traverse(o => { if (o.isMesh && o.userData.keep && o.userData.part) { const b = new T3.Box3().setFromObject(o); grow(o.userData.part, b.min); grow(o.userData.part, b.max); } });
  for (const { m, c, l, a } of by.values()) {
    let n = 0; for (const o of a) n += (o.geometry.index || o.geometry.attributes.position).count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = m.userData.glaze && new Float32Array(n * 3), parts = []; let i = 0;
    for (const o of a) { const g = o.geometry, ix = g.index, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv, k = (ix || p).count; nm.getNormalMatrix(o.matrixWorld); for (let j = 0; j < k; j++, i++) { const t = ix ? ix.getX(j) : j; v.fromBufferAttribute(p, t).applyMatrix4(o.matrixWorld).toArray(P, i * 3); grow(o.userData.part, v); if (C) { const e = g.gz ? g.gz[t] : 0; for (let c = 0; c < 3; c++) C[i * 3 + c] = 1 + (m.userData.glaze[c] - 1) * e; } v.fromBufferAttribute(q, t).applyMatrix3(nm).normalize().toArray(N, i * 3); if (u) { U[i * 2] = u.getX(t); U[i * 2 + 1] = u.getY(t); } } if (!g.shared) g.dispose(); parts.push([i / 3, o.userData.part || '']); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 3)); g.setAttribute('uv', new T3.BufferAttribute(U, 2)); if (C) g.setAttribute('color', new T3.BufferAttribute(C, 3)); const x = new T3.Mesh(g, m); x.userData.parts = parts; x.castShadow = c; x.receiveShadow = !m.transparent; x.layers.mask = l; x.frustumCulled = false; out.add(x);
  }
  gone.forEach(o => o.parent.remove(o)); root.add(out); return boxes;
}
// smooth noise, for stone and other surfaces
const NZ = new Float32Array(65536); { let q = 11; for (let i = 0; i < 65536; i++) NZ[i] = (q = q * 16807 % 2147483647) / 2147483647; }
const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const g = (i, j) => NZ[(i & 255) + (j & 255) * 256], p = g(a, b), q = g(a, b + 1); return (p + (g(a + 1, b) - p) * u) * (1 - v) + (q + (g(a + 1, b + 1) - q) * u) * v; };
const fbm = (x, y, n = 4) => { let a = .5, t = 0; for (let i = 0; i < n; i++) { t += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a /= 2; } return t; };
function pixels(w, h, f) { return (g) => { const im = g.createImageData(w, h), d = im.data, o = [0, 0, 0]; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { f(x / w, y / h, o); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); }; }
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const grey = t => { t.encoding = T3.LinearEncoding; return t; };
function stone(c, veins) {
  const C = rgb(c), dk = C[0] * .3 + C[1] * .6 + C[2] * .1 < 110;
  return canvasTex(640, 640, pixels(640, 640, (u, v, o) => {
    const wx = fbm(u * 3 + 5, v * 3, 4) - .5, wy = fbm(u * 3, v * 3 + 9, 4) - .5, cl = fbm(u * 4 + wx * 2, v * 4 + wy * 2, 3) - .45, sp = NZ[(u * 640 * 7 + v * 640 * 7919 | 0) & 65535] - .5; let k = 1 + cl * (veins ? .07 : .04) + sp * (dk ? .16 : .035);
    if (veins) { const a = Math.abs(noise(u * 2.1 + v * 1.1 + wx * 2.6, v * 1.5 - u * .7 + wy * 2.6 + 3) - .5), b = Math.abs(noise(u * 5 + wx * 4 + 40, v * 4 - u * 2 + wy * 4) - .5), f = Math.max(0, fbm(u * 3 + 60, v * 3, 2) - .2) * 1.6; const l = Math.exp(-a * 60) * .75 * f + Math.exp(-a * 9) * .16 * f + Math.exp(-b * 80) * .3 * f; k = dk ? k + l * 1.5 : k * (1 - l * .5); }
    o[0] = C[0] * k; o[1] = C[1] * k; o[2] = C[2] * k * (veins && !dk ? 1.004 : 1); }), 1, 1);
}
// surfaces are drawn once and kept, since the three designs share most of them
const made = new Map(), once = (k, f, rx, ry) => { let t = made.get(k); if (!t) { t = f(); t.kept = 1; made.set(k, t); } if (rx === undefined) return t; const c = t.clone(); c.kept = 1; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const PI = Math.PI, NL = 4, FOV = 46;
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// normals along a moulding profile: rounded parts shade smoothly, real edges stay sharp
const smoothProf = P => { const n = []; for (let j = 0; j + 1 < P.length; j++) { const a = P[j], b = P[j + 1], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; n.push([(b[1] - a[1]) / s, -(b[0] - a[0]) / s]); } const mid = (p, q) => { if (!q || p[0] * q[0] + p[1] * q[1] < .82) return p; const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l]; }; return n.map((q, j) => [mid(q, n[j - 1]), mid(q, n[j + 1])]); };
class View {
  constructor(el) {
    this.el = el; const r = this.r = new T3.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.physicallyCorrectLights = true; r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFShadowMap; r.autoClear = true;
    this.dpr = Math.min(devicePixelRatio || 1, 1.75); el.prepend(r.domElement);
    const s = this.scene = new T3.Scene(); s.background = lin('#D9D3C8'); this.cam = new T3.PerspectiveCamera(FOV, 1.5, 3, 1500);
    const es = new T3.Scene(); es.add(new T3.Mesh(new T3.BoxGeometry(40, 40, 40), new T3.MeshBasicMaterial({ color: 0x9a948c, side: T3.BackSide })));
    for (const [x, y, z, w, h] of [[0, 19, 0, 24, 24], [0, 6, 19.5, 26, 14], [-19.5, 5, 6, 10, 16], [19.5, 5, 6, 10, 16]]) { const p = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); es.add(p); }
    this.pm = new T3.PMREMGenerator(r); this.env0 = this.pm.fromScene(es, .03).texture;
    // lights for the moving view: a fixed spread of the same sources, with shadows drawn once per design
    const q = this.quick = new T3.Group(); s.add(q); this.Q = []; for (let i = 0; i < 12; i++) { const l = new T3.SpotLight(0xffffff, 0, 0, 1, 1, 2); l.castShadow = i < 6; if (i < 6) { l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 6; l.shadow.camera.far = 700; l.shadow.bias = -.0012; l.shadow.normalBias = .9; l.shadow.radius = 6; l.shadow.autoUpdate = false; } q.add(l, l.target); this.Q.push(l); }
    // sample lights: each frame they stand somewhere new on the windows, lamps, ceiling, floor and walls; the frames are averaged
    this.soft = new T3.Group(); this.soft.visible = false; s.add(this.soft); this.L = [];
    for (let i = 0; i < NL; i++) { const l = new T3.SpotLight(0xffffff, 1, 0, 1.2, 1, 2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 3; l.shadow.camera.far = 700; l.shadow.bias = -.0004; l.shadow.normalBias = .5; this.soft.add(l, l.target); this.L.push(l); }
    // averaging and final picture
    const F = r.extensions.has('EXT_color_buffer_float') && r.extensions.has('OES_texture_float_linear') ? T3.FloatType : T3.HalfFloatType, rt = (t, n) => new T3.WebGLRenderTarget(4, 4, { type: t, samples: n, depthBuffer: true, depthTexture: new T3.DepthTexture(4, 4, T3.UnsignedIntType) }), flat = () => new T3.WebGLRenderTarget(4, 4, { type: F, depthBuffer: false });
    this.rt = { fast: rt(T3.HalfFloatType, 4), one: rt(T3.HalfFloatType, 0), a: flat(), b: flat(), floor: rt(T3.HalfFloatType, 0), mirror: rt(T3.HalfFloatType, 0), r0: flat(), r1: flat(), dot: new T3.WebGLRenderTarget(40, 26, { depthBuffer: false }) }; this.fv = new T3.Matrix4(); this.k = 0;
    const qs = this.qs = new T3.Scene(); this.quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; qs.add(this.quad); this.qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const sm = (f, u) => new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.mix = sm('uniform sampler2D p, c; uniform float k; void main(){ gl_FragColor = vec4(mix(texture2D(p, u).rgb, min(texture2D(c, u).rgb, vec3(4.)), k), 1.); }', { p: { value: null }, c: { value: null }, k: { value: 1 } });
    // While the view moves, the soft light worked out for the last resting view is carried along: every point looks up
    // where it was in that view and keeps the light it had. New points get the average light. So nothing jumps.
    const carry = `uniform sampler2D f, a, d, r; uniform float k, on; uniform vec2 px, nf; uniform vec3 g; uniform mat4 ip, iv, rv, rp;
      vec4 lit(){ vec3 F = texture2D(f, u).rgb; float D = texture2D(d, u).r, z = nf.x * nf.y / (nf.y - D * (nf.y - nf.x)); vec3 m = g;
        if (on > .5) { vec4 q = ip * vec4(u * 2. - 1., D * 2. - 1., 1.); vec4 w = rv * (iv * vec4(q.xyz / q.w, 1.)); float zr = -w.z; if (zr > 1.) { vec4 c = rp * w; vec2 s = c.xy / c.w * .5 + .5, e = min(s, 1. - s); float t = smoothstep(0., .04, min(e.x, e.y));
          if (t > 0.) { vec4 b = texture2D(r, s); float W = 1. - smoothstep(.012, .03, abs(b.a - zr) / zr); vec3 S = b.rgb * W;
            if (W < .9) for (int i = 0; i < 8; i++) { float A = float(i) * .7854, R = i < 4 ? 1.5 : 3.5; vec4 o = texture2D(r, s + vec2(cos(A * 2. + R), sin(A * 2. + R)) * R * px); float h = (1. - smoothstep(.012, .03, abs(o.a - zr) / zr)) * .3; S += o.rgb * h; W += h; }
            if (W > 0.) m = mix(g, S / W, t * min(1., W * 1.5)); } } }
        return vec4(mix(F * m, texture2D(a, u).rgb, k), z); }`, U = () => ({ f: { value: null }, a: { value: null }, d: { value: null }, r: { value: null }, k: { value: 0 }, on: { value: 0 }, e: { value: 1.02 }, px: { value: new T3.Vector2() }, nf: { value: new T3.Vector2(3, 1500) }, g: { value: new T3.Vector3(1, 1, 1) }, ip: { value: new T3.Matrix4() }, iv: { value: new T3.Matrix4() }, rv: { value: new T3.Matrix4() }, rp: { value: new T3.Matrix4() } });
    this.cu = U(); this.keepM = sm(carry + 'void main(){ vec4 c = lit(); gl_FragColor = vec4(clamp((c.rgb + .002) / (texture2D(f, u).rgb + .002), .3, 3.2), c.a); }', this.cu); this.dot = sm('uniform sampler2D f; void main(){ gl_FragColor = vec4(min(texture2D(f, u).rgb * .5, 1.), 1.); }', { f: { value: null } });
    this.out = sm(carry + `uniform float e;
      vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .72) return c; float d = .28, n = 1. - d * d / (p + d - .72); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = lit().rgb * e; vec2 v = u - .5; c *= 1. - .28 * dot(v, v); c = neutral(c); c = mix(1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, c * 12.92, vec3(lessThan(c, vec3(.0031308)))); gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - .5) / 255., 1.); }`, this.cu);
    this.n = 0; this.max = 72; this.a = 0; this.t = .1; this.z = 1; this.fs = 1; this.mode = 'room'; this.p = new T3.Vector3(); this.yaw = 0; this.pit = 0; this.push = new T3.Vector3(); this.spin = { a: 0, t: 0 }; this.keys = new Set(); this.ray = new T3.Raycaster(); this.controls();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.draw(); });
  }
  /* Two ways to look. "room": turn around the whole room from outside. "walk": stand anywhere in it.
     Drag looks around, the wheel or a pinch moves toward whatever is under the pointer, a click on the
     floor walks there, a click on anything else picks it, a double-click goes up close. */
  controls() {
    const c = this.r.domElement, P = new Map(); let pd = 0, mid = null, moved = 0, down = 0, last = 0, hov = 0, first = null, slop = 5; c.style.touchAction = 'none'; c.style.cursor = 'grab'; c.tabIndex = 0; c.setAttribute('role', 'application'); c.setAttribute('aria-label', 'Room in 3D. Arrow keys walk and turn. W, A, S and D also walk. Plus and minus zoom.');
    const pan = (dx, dy) => { this.enter(); const k = Math.max(20, Math.min(160, this.far || 90)) * 1.1 / this.el.clientHeight, e = this.cam.matrixWorld.elements; this.go(new T3.Vector3(e[0], e[1], e[2]).multiplyScalar(-dx * k).add(new T3.Vector3(e[4], e[5], e[6]).multiplyScalar(dy * k)), 1); };
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch {} if (P.size === 1) { moved = 0; slop = e.pointerType === 'mouse' ? 5 : 11; down = performance.now(); this.pan = e.button === 2 || e.shiftKey; if (this.pan) { const h = this.hit(e.clientX, e.clientY); this.far = h ? h.distance : 90; } else if (e.button === 0 && this.marked && this.movable) { const m = this.movable(this.marked), h = m && this.hit(e.clientX, e.clientY); if (h && h.part === this.marked) this.grab = { m, off: null, sink: m.key === 'sink' }; } } else this.letGo(); this.tw = null; });
    c.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse' && this.onhover && performance.now() - hov > 90) { hov = performance.now(); const h = this.hit(e.clientX, e.clientY); c.style.cursor = h && h.part ? 'pointer' : 'grab'; this.onhover(h ? h.part : null); } return; }
      const dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (P.size === 2) { moved = 99; this.focused = null; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pd) this.zoom(pd / d, m[0], m[1]); if (mid) pan(m[0] - mid[0], m[1] - mid[1]); pd = d; mid = m; return; }
      if (moved < slop) return; c.style.cursor = 'grabbing'; if (this.grab) return this.carryTo(e.clientX, e.clientY); this.focused = null;
      if (this.pan) pan(dx, dy); else if (this.mode === 'room') { this.spin.a -= dx * .005; this.spin.t += dy * .004; this.draw(); }
      else { const k = this.cam.fov * PI / 180 / this.el.clientHeight * 1.15; this.spin.a -= dx * k; this.spin.t += dy * k; this.draw(); } });
    const up = e => { const had = P.delete(e.pointerId), G = this.grab; if (G) { const s = G.at; this.letGo(); if (s && e.type === 'pointerup') { c.style.cursor = 'grab'; if (this.ondrop) this.ondrop(this.marked, s.wall, s.x); pd = 0; mid = null; return; } } pd = 0; mid = null; c.style.cursor = 'grab'; if (!had || e.type !== 'pointerup' || P.size || moved > slop + 1 || performance.now() - down > 700 || this.pan) return; const t = e.timeStamp;
      // a second tap at the same spot means the thing under the first one, even if the page or the picture moved in between
      if (first && t - last < (e.pointerType === 'mouse' ? 500 : 400) && Math.hypot(e.clientX - first.x, e.clientY - first.y) < 34) { const f = first; first = null; this.focus(f.h.part, f.h, f.on); return; }
      const h = this.hit(e.clientX, e.clientY); if (!h) { first = null; return; } first = { h, x: e.clientX, y: e.clientY, on: this.focused }; last = t; if (h.part === 'floor' && this.onpick('floor', h) !== true) return this.walkTo(h.point); if (h.part !== 'floor') this.onpick(h.part, h); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(Math.max(-90, Math.min(90, e.deltaMode ? e.deltaY * 30 : e.deltaY)) * .0022), e.clientX, e.clientY); }, { passive: false });
    const K = { ArrowUp: 'f', w: 'f', ArrowDown: 'b', s: 'b', ArrowLeft: 'tl', ArrowRight: 'tr', a: 'l', d: 'r', e: 'u', q: 'd' };
    c.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = K[e.key] || K[e.key.toLowerCase()]; if (k) { e.preventDefault(); this.hold(k, true); } else if (e.key === '+' || e.key === '=') this.zoom(.8); else if (e.key === '-') this.zoom(1.25); else if (e.key === 'Home') this.reset(); });
    c.addEventListener('keyup', e => { const k = K[e.key] || K[e.key.toLowerCase()]; if (k) this.hold(k, false); }); c.addEventListener('blur', () => this.keys.clear()); this.onpick = () => {};
  }
  /* Dragging the picked appliance: a see-through box follows the pointer along the walls that have cabinets. */
  carryTo(cx, cy) {
    const G = this.grab, R = this.plan.room, W = this.plan.walls, { w, h, y = 0, wall, x } = G.m, b = this.r.domElement.getBoundingClientRect(); this.frame(); this.ray.setFromCamera({ x: (cx - b.left) / b.width * 2 - 1, y: 1 - (cy - b.top) / b.height * 2 }, this.cam); const { origin: o, direction: d } = this.ray.ray;
    const on = (n, any) => { if (!W[n]) return null; if (n === 'D' || n === 'E') { const f = Math.SQRT1_2, l = n === 'D', a = l ? -(R.cl || 0) : R.A, b = l ? R.cl || 0 : 0, k = l ? 1 : -1, v = (x, z) => k * f * (x - a) + f * (z - b), t = (25 - v(o.x, o.z)) / (k * f * d.x + f * d.z); if (!(t > 0)) return null; const s = f * (o.x + d.x * t - a) - k * f * (o.z + d.z * t - b), Y = o.y + d.y * t; return !any && (s < 0 || s > R[n] || Y < -25 || Y > R.ceiling + 15) ? null : { wall: n, x: s, t }; } const t = n === 'A' ? (25 - o.z) / d.z : ((n === 'B' ? 25 - (R.cl || 0) : R.A + (R.cr || 0) - 25) - o.x) / d.x; if (!(t > 0)) return null; const X = o.x + d.x * t, Y = o.y + d.y * t, Z = o.z + d.z * t, L = R[n], s = n === 'A' ? X : n === 'B' ? R.B + (R.cl || 0) - Z : Z - (R.cr || 0); return !any && (s < 0 || s > L || Y < -25 || Y > R.ceiling + 15) ? null : { wall: n, x: s, t }; };
    // the sink can also be dropped on the island
    const I = this.plan.island, hitI = I && G.sink && this.ray.ray.intersectBox(new T3.Box3(new T3.Vector3(I.x - 3, 0, I.z - 3), new T3.Vector3(I.x + I.used + 3, 38, I.z + I.d + I.overhang + 2)), new T3.Vector3()), over = !!hitI, ix = over ? hitI.x : 0;
    const now = G.at ? G.at.wall : wall; if (G.off === null) { const s = on(wall, 1); G.off = s ? Math.max(-w / 2, Math.min(w / 2, x - s.x)) : 0; } const s = over ? { wall: 'I', x: ix } : ['A', 'B', 'C', 'D', 'E'].map(n => on(n)).filter(Boolean).sort((p, q) => p.t - q.t)[0] || on(now, 1); if (!s) return;
    const L = R[s.wall], X = over ? Math.max(I.x + w / 2, Math.min(I.x + I.used - w / 2, ix)) : Math.max(w / 2, Math.min(L - w / 2, s.x + (s.wall === wall ? G.off : 0))); G.at = { wall: s.wall, x: X };
    if (!G.box) { G.box = new T3.Group(); const m = this.ghostM || (this.ghostM = new T3.MeshBasicMaterial({ color: new T3.Color(1.2, .5, .06), transparent: true, opacity: .42, depthWrite: false, depthTest: false })), q = new T3.Mesh(new T3.BoxGeometry(w, h, 26), m); q.renderOrder = 9; q.position.set(0, y + h / 2, 13.5); G.box.add(q); this.scene.add(G.box); }
    if (over) { G.box.position.set(X, 0, I.z + 24); G.box.rotation.y = PI; this.draw(); return; }
    if (s.wall === 'D' || s.wall === 'E') { const f = Math.SQRT1_2, l = s.wall === 'D'; G.box.position.set(l ? -(R.cl || 0) + f * X : R.A + f * X, 0, l ? (R.cl || 0) - f * X : f * X); G.box.rotation.y = l ? PI / 4 : -PI / 4; this.draw(); return; }
    G.box.position.set(s.wall === 'A' ? X : s.wall === 'B' ? -(R.cl || 0) : R.A + (R.cr || 0), 0, s.wall === 'A' ? 0 : s.wall === 'B' ? R.B + (R.cl || 0) - X : X + (R.cr || 0)); G.box.rotation.y = s.wall === 'A' ? 0 : s.wall === 'B' ? PI / 2 : -PI / 2; this.draw();
  }
  letGo() { const G = this.grab; this.grab = null; if (G && G.box) { this.scene.remove(G.box); G.box.children[0].geometry.dispose(); this.draw(); } }
  hold(k, on) { if (on) { this.focused = null; this.enter(); this.tw = null; this.keys.add(k); this.draw(); } else this.keys.delete(k); }
  // from the outside view to standing in the room, without a jump
  enter() { if (this.mode === 'walk') return; this.frame(); const d = this.cam.getWorldDirection(new T3.Vector3()); this.p.copy(this.cam.position); this.yaw = Math.atan2(d.x, -d.z); this.pit = Math.asin(d.y); this.mode = 'walk'; if (this.onmode) this.onmode('walk'); }
  dir(yaw = this.yaw, pit = this.pit) { return new T3.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)); }
  hit(x, y) {
    if (!this.root) return null; const b = this.r.domElement.getBoundingClientRect(); this.frame(); this.ray.setFromCamera({ x: (x - b.left) / b.width * 2 - 1, y: 1 - (y - b.top) / b.height * 2 }, this.cam); this.ray.layers.mask = this.cam.layers.mask;
    const h = this.ray.intersectObject(this.root, true)[0]; if (!h) return null; const L = h.object.userData.parts; h.part = h.object.userData.part || ''; if (L) { const q = L.find(e => h.faceIndex < e[0]); h.part = q ? q[1] : ''; } h.n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new T3.Vector3(0, 0, 1); return h;
  }
  zoom(k, x, y) {
    this.focused = null;
    const b = this.r.domElement.getBoundingClientRect(); if (x === undefined) { x = b.left + b.width / 2; y = b.top + b.height / 2; } this.tw = null;
    if (this.mode === 'room' && k > 1) { this.z = Math.min(1.35, this.z * k); this.draw(); return; }
    const h = this.hit(x, y), D = Math.min(h ? h.distance : 120, 320), d = this.ray.ray.direction.clone(); this.enter();
    if (k < 1) this.push.addScaledVector(d, Math.min(D * (1 - k), Math.max(0, D - 9))); else { this.push.addScaledVector(d, -Math.max(D, 40) * (k - 1)); if (this.p.z > this.homeZ * .98) { this.push.set(0, 0, 0); return this.reset(); } } this.draw();
  }
  turn(d) { this.focused = null; this.spin.a += this.mode === 'room' ? -d : d * 1.6; this.draw(); }
  reset() { this.focused = null; const f = { ...this.pose(), fov: this.cam.fov }; this.cam.fov = FOV; this.mode = 'room'; this.push.set(0, 0, 0); this.a = this.home || 0; this.t = .1; this.z = 1; this.frame(); const d = this.cam.getWorldDirection(new T3.Vector3()); this.tween(f, { p: this.cam.position.clone(), yaw: Math.atan2(d.x, -d.z), pit: Math.asin(d.y) }, 'room'); if (this.onmode) this.onmode('room'); }
  // step inside, looking at the main wall from the back of the room
  walkIn() { this.focused = null; this.enter(); const R = this.plan.room; this.tween(this.pose(), { p: this.solid(new T3.Vector3(R.A * .56, 62, this.back - 22), 10), yaw: R.shape === 'L-left' ? -.12 : R.shape === 'L-right' ? .12 : 0, pit: -.1 }); }
  // straight to the island: the cabinet side seen from the range, or the seating side seen from the room
  seeIsland(back) {
    const I = this.plan.island; if (!I) return; this.focused = null; this.enter(); const w = I.used + 12, cx = I.x + I.used / 2, Z = I.z + I.d + I.overhang, as = this.cam.aspect; let p, q, fov = FOV;
    if (back) { const d = Math.max(64, (w / 2 + 12) / (Math.tan(FOV * PI / 360) * as)); p = new T3.Vector3(cx + Math.min(26, d * .2), 60, Math.min(Z + d, this.homeZ)); q = new T3.Vector3(cx, 24, Z - 6); }
    else { p = new T3.Vector3(cx, 53, 28); q = new T3.Vector3(cx, 20, I.z); fov = Math.max(FOV, Math.min(100, 360 / PI * Math.atan(w / 2 / p.distanceTo(q) / as))); }
    const v = q.clone().sub(p).normalize(); this.tween(this.pose(), { p, yaw: Math.atan2(v.x, -v.z), pit: Math.asin(v.y), fov });
  }
  pose() { this.frame(); const d = this.cam.getWorldDirection(new T3.Vector3()); return { p: this.cam.position.clone(), yaw: Math.atan2(d.x, -d.z), pit: Math.asin(d.y) }; }
  tween(a, b, end) { let y = (b.yaw - a.yaw) % (2 * PI); if (y > PI) y -= 2 * PI; if (y < -PI) y += 2 * PI; const still = matchMedia('(prefers-reduced-motion:reduce)').matches; this.spin.a = this.spin.t = 0; this.tw = { a: { fov: this.cam.fov, ...a }, b: { fov: FOV, ...b, yaw: a.yaw + y }, t0: performance.now(), ms: still ? 1 : 350 + Math.min(700, a.p.distanceTo(b.p) * 4), end }; this.draw(); }
  walkTo(q) { this.focused = null; this.enter(); const t = this.solid(new T3.Vector3(q.x, 62, Math.min(q.z, this.back - 12)), 10); this.tween(this.pose(), { p: t, yaw: this.yaw, pit: Math.max(-.25, Math.min(.1, this.pit)) }); }
  closer(h) { this.enter(); const n = h.n.clone(); if (h.part === 'floor') return; if (Math.abs(n.y) > .7) n.set(0, .7, .7); const d = Math.max(24, Math.min(52, h.distance * .45)), p = h.point.clone().addScaledVector(n, d); p.y = Math.max(14, p.y + 4); const v = h.point.clone().sub(this.solid(p, 3)).normalize(); this.tween(this.pose(), { p, yaw: Math.atan2(v.x, -v.z), pit: Math.asin(v.y) }); }
  /* Which way a part faces, and its place in the plan if it has one. */
  facing(part, h) {
    const p = this.plan, R = p.room, s = Math.SQRT1_2, N = { A: [0, 0, 1], B: [1, 0, 0], C: [-1, 0, 0], D: [s, 0, s], E: [-s, 0, s], I: [0, 0, -1], J: [0, 0, 1] }, id = part.startsWith('cab:') ? part.slice(4) : '';
    const is = c => id ? c.id === id || c.pid === id : part === 'hood' ? c.kind === 'hoodx' || c.fam === 'H' || c.hood && c.kind === 'cab' : part === 'micro' ? c.kind === 'otr' : part === 'mantel' ? c.fam === 'MAN' : c.spot === part || c.kind === part || part === 'range' && ['cooktop', 'rangetop'].includes(c.kind) || part === 'sink' && c.kind === 'basin';
    const win = Object.keys(RB.WINKEYS).find(k => RB.WINKEYS[k] === part); let wall = win || (['surround', 'mirror', 'tv', 'fire'].includes(part) ? 'A' : ''), c = null; const I = p.island;
    if (!wall && I) { if (part === 'sink' && I.sink || part === 'idw' || (c = I.items.find(is))) wall = 'I'; else if (c = I.back.find(is)) wall = 'J'; }
    if (!wall) for (const k in p.walls) if (c = p.walls[k].find(is)) { wall = k; break; }
    if (c && c.corner && wall !== 'I') { const l = wall === 'A' ? c.corner === 'l' : wall === 'B'; return { n: l ? N.D : N.E, wall }; }
    if (wall) return { n: N[wall], wall, w: c && c.w };
    if (!h) return null; const q = h.n, o = h.point; if (I && ['island', 'itop', 'stools', 'pendants'].includes(part)) return { n: (Math.abs(q.z) > .6 ? q.z : this.cam.position.z - I.z - I.d / 2) < 0 ? N.I : N.J, wall: 'I' };
    if (Math.abs(q.y) < .4) return { n: [q.x, 0, q.z] };
    const near = Object.keys(p.walls).filter(k => 'ABC'.includes(k)).map(k => [k === 'A' ? o.z : k === 'B' ? o.x + (R.cl || 0) : R.A + (R.cr || 0) - o.x, k]).sort((a, b) => a[0] - b[0])[0]; return { n: N[near && near[0] < 40 ? near[1] : 'A'] };
  }
  /* Turn to the front of one thing, close enough to work on it. It stays in view while it is changed. Twice on the same thing goes back to the whole room.
     The camera looks for a free spot in front: straight ahead first, then higher or closer when an island or other cabinets are in the way. */
  focus(part, h, was) {
    if (!part || part === 'floor' || part === 'ceiling') return; if (h && was === part) { this.reset(); if (this.onfocus) this.onfocus(part, false); return; }
    const f = this.facing(part, h), V = T3.Vector3; if (!f) return; const n = new V(...f.n).normalize(), t = new V(-n.z, 0, n.x), big = ['wall', 'counter', 'splash', 'crown', 'body', 'corner', 'peninsula'].includes(part), b = !big && this.boxes && this.boxes.get(part); if (!b && !h) return;
    let C, w, tall, deep; if (b) { const s = b.getSize(new V()); C = b.getCenter(new V()); w = f.w || Math.abs(t.x) * s.x + Math.abs(t.z) * s.z; tall = s.y; deep = (Math.abs(n.x) * s.x + Math.abs(n.z) * s.z) / 2; if (f.wall === 'D' || f.wall === 'E' || Math.abs(n.x * n.z) > .1) deep *= .5; } else { C = h.point.clone(); w = 44; tall = 30; deep = 1; }
    const sink = part === 'sink', W = Math.max(w, sink ? 34 : 24) + 14, H = Math.max(tall, 22) + 14, as = this.cam.aspect, front = C.clone().addScaledVector(n, deep), low = C.y < 40, want = Math.max(44, H / 2 / Math.tan(FOV * PI / 360), W / 2 / Math.tan(FOV * PI / 360) / as);
    const S = this.solids || [], cut = (p, q) => S.some(B => { let a = 0, z = 1; for (let i = 0; i < 3; i++) { const o = p.getComponent(i), d = q.getComponent(i) - o; if (Math.abs(d) < 1e-6) { if (o <= B[i] || o >= B[i + 3]) return false; continue; } const u = (B[i] - o) / d, v = (B[i + 3] - o) / d; a = Math.max(a, Math.min(u, v)); z = Math.min(z, Math.max(u, v)); if (a >= z) return false; } return true; });
    const ends = [-.42, 0, .42].flatMap(k => (sink ? [0] : [-.38, .3]).map(v => { const q = front.clone().addScaledVector(t, w * k).addScaledVector(n, 1.5); q.y += tall * v; return q; })); let best = null;
    for (const up of low ? sink ? [.5, .7, .9] : [.24, .42, .62, .85] : [0, .2, -.15]) for (let d = want; d > 20; d -= 4) {
      const p = front.clone().addScaledVector(n, d); p.y = Math.min(this.plan.room.ceiling - 8, C.y + d * up); const s = this.solid(p.clone(), 3); if (s.distanceTo(p) > 1.5) continue; const hid = ends.filter(q => cut(p, q)).length / ends.length, cost = (want - d) / want * 1.2 + Math.abs(up - (low ? sink ? .5 : .24 : 0)) * .9 + hid * 2; if (!best || cost < best.cost) best = { p, d, cost };
    }
    if (!best) { if (h) this.closer(h); return; } this.enter(); const p = best.p, v = C.clone().sub(p), far = p.distanceTo(front); v.normalize(); const fov = Math.max(34, Math.min(96, 360 / PI * Math.atan(Math.max(H / 2, W / 2 / as) / far)));
    this.focused = part; this.focC = C; this.tween(this.pose(), { p, yaw: Math.atan2(v.x, -v.z), pit: Math.asin(v.y), fov }); if (h && this.onfocus) this.onfocus(part, true);
  }
  // keep out of cabinets and walls; a walking person keeps clear of anything below eye level
  solid(p, m) {
    const R = this.plan.room; p.x = Math.max(6 - (R.xl || 0), Math.min(R.A + (R.xr || 0) - 6, p.x)); p.y = Math.max(6, Math.min(R.ceiling - 5, p.y)); if (m > 5) p.z = Math.min(p.z, this.back - 8); p.z = Math.max(5, Math.min(p.z, this.homeZ * 1.05));
    for (let k = 0; k < 2; k++) for (const b of this.solids || []) { if (p.x <= b[0] - m || p.x >= b[3] + m || p.z <= b[2] - m || p.z >= b[5] + m || (m > 5 ? b[1] > 64 : p.y <= b[1] - m || p.y >= b[4] + m)) continue; const o = [[p.x - b[0] + m, 0, -1], [b[3] + m - p.x, 0, 1], [p.z - b[2] + m, 2, -1], [b[5] + m - p.z, 2, 1]]; if (m <= 5) o.push([b[4] + m - p.y, 1, 1], [p.y - b[1] + m, 1, -1]); o.filter(q => !(q[1] === 0 && (q[2] < 0 ? b[0] < 8 && !R.xl : b[3] > R.A - 8 && !R.xr)) && !(q[1] === 2 && q[2] < 0 && b[2] < 8) && !(q[1] === 1 && (q[2] < 0 ? b[1] < 8 : b[4] > R.ceiling - 6))).sort((x, y) => x[0] - y[0]).slice(0, 1).forEach(q => { const a = 'xyz'[q[1]]; p[a] += q[0] * q[2]; }); }
    return p;
  }
  go(v, fly) { this.p.add(v); this.solid(this.p, fly ? 3 : 10); this.draw(); }
  // one step of motion; true while something is still moving
  move(dt) {
    if (this.tw) { const w = this.tw, k = Math.min(1, (performance.now() - w.t0) / w.ms), e = k * k * (3 - 2 * k); this.p.lerpVectors(w.a.p, w.b.p, e); this.yaw = w.a.yaw + (w.b.yaw - w.a.yaw) * e; this.pit = w.a.pit + (w.b.pit - w.a.pit) * e; this.cam.fov = w.a.fov + (w.b.fov - w.a.fov) * e; if (k === 1) this.tw = null; return true; }
    let on = false; const q = this.spin; if (Math.abs(q.a) + Math.abs(q.t) > 2e-4) { const k = 1 - Math.exp(-dt * 17), a = q.a * k, t = q.t * k; q.a -= a; q.t -= t; on = true; if (this.mode === 'room') { this.a = Math.max(-1.35, Math.min(1.35, this.a + a)); this.t = Math.max(-.02, Math.min(1.15, this.t + t)); } else { this.yaw += a; this.pit = Math.max(-1.3, Math.min(1.2, this.pit + t)); } } else q.a = q.t = 0;
    if (this.mode === 'walk' && this.push.lengthSq() > .01) { const s = this.push.clone().multiplyScalar(1 - Math.exp(-dt * 14)); this.push.sub(s); this.p.add(s); this.solid(this.p, 3); on = true; } else this.push.set(0, 0, 0);
    if (this.keys.size && this.mode === 'walk') { const K = this.keys, f = (K.has('f') ? 1 : 0) - (K.has('b') ? 1 : 0), r = (K.has('r') ? 1 : 0) - (K.has('l') ? 1 : 0), v = 78 * dt; this.yaw += ((K.has('tr') ? 1 : 0) - (K.has('tl') ? 1 : 0)) * dt * 1.25; this.p.x += (Math.sin(this.yaw) * f + Math.cos(this.yaw) * r) * v; this.p.z += (-Math.cos(this.yaw) * f + Math.sin(this.yaw) * r) * v; if (K.has('u') || K.has('d')) this.p.y += ((K.has('u') ? 1 : 0) - (K.has('d') ? 1 : 0)) * v * .6; else if (f || r) this.p.y += (62 - this.p.y) * Math.min(1, dt * 4); this.solid(this.p, 10); on = true; }
    return on;
  }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || h < 60) return; if (this.busy) { this.again = 1; return; } this.setSize(w, h, this.dpr); this.draw(); }
  setSize(w, h, pr) { if (this.k > 0) this.keepLight(); Object.assign(this, { w, h, pr }); this.slow = 0; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); const W = Math.round(w * pr), H = Math.round(h * pr); for (const k of ['one', 'a', 'b']) this.rt[k].setSize(W, H); this.rt.fast.setSize(Math.round(W * this.fs), Math.round(H * this.fs)); for (const k of ['floor', 'mirror']) this.rt[k].setSize(W >> 1, H >> 1); this.W = W; this.H = H; this.cam.aspect = w / h; }
  frame() {
    const { room } = this.plan, c = this.cam, A = room.A, side = room.shape !== 'one'; if (this.mode === 'room' && !this.tw) c.fov = FOV; const v = Math.tan(c.fov * PI / 360);
    const h = Math.min(room.ceiling, 108), depth = side ? 50 : 24, PL = room.cl || (room.xl ? 40 : 0), PR = room.cr || (room.xr ? 40 : 0), wide = (side ? A * 1.02 + PL + PR : A + 26) / 2, d1 = Math.max(wide / (v * c.aspect), (h + 14) / 2 / v) + depth, tx = (A + PR - PL) / 2, tz = side ? 40 : 12; this.homeZ = tz + d1;
    if (this.mode === 'room' && !this.tw) { const d = d1 * this.z, ty = h * .47; c.position.set(tx + Math.sin(this.a) * Math.cos(this.t) * d, Math.max(8, ty + Math.sin(this.t) * d * .8), tz + Math.cos(this.a) * Math.cos(this.t) * d); c.lookAt(tx, ty, tz); }
    else { c.position.copy(this.p); c.lookAt(this.p.clone().add(this.dir())); }
    c.position.z < this.back - 1 && c.position.x > -(room.xl || 0) && c.position.x < A + (room.xr || 0) && c.position.y < room.ceiling ? c.layers.enable(1) : c.layers.disable(1);
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  // The view changed: draw it at once. When it rests, the soft light is worked out unseen and then faded in.
  draw() { this.n = 0; this.dirty = true; this.wake(); }
  wake() { if (this.plan && !this.q && !this.busy) this.q = requestAnimationFrame(() => this.tick()); }
  tick() {
    this.q = 0; if (!this.plan || this.busy) return; const t = performance.now(), dt = this.mv ? Math.min(.15, (t - (this.lt || t)) / 1000 || .016) : .016; this.lt = t;
    if (this.move(dt) || this.dirty) {
      this.dirty = false; this.n = 0; this.fade = 0; this.rest = t + 220; this.fast(); this.present(0);
      // too slow to walk smoothly: draw fewer dots while moving
      if (this.mv) { const g = Math.min(500, t - this.pt); this.av = (this.av || 20) * .7 + g * .3; this.slow = this.av > 50 ? this.slow + (this.av > 110 ? 3 : 1) : 0; if (this.slow > 6 && !this.lite) { if (this.fs > .6) this.fs = Math.max(.6, this.fs - (this.av > 110 ? .35 : .2)); else this.lite = true; this.setSize(this.w, this.h, this.pr); this.dirty = true; } }
      this.mv = true; this.pt = t;
      return this.wake();
    }
    if (t < this.rest) return this.wake(); this.mv = false;
    if (this.n < this.max) {
      this.sample();
      if (this.n < 4) { this.sync(); const ms = performance.now() - t; if (this.n > 1) { this.max = Math.max(ms > 1000 ? 3 : 6, Math.min(96, Math.round(9000 / Math.max(ms, 1)))); this.gap = ms > 120 ? ms : 0; } }
    }
    const ready = this.n >= Math.min(28, this.max); if (ready) { if (!this.fade) this.fade = t; this.present(Math.min(1, (t - this.fade) / 1500)); }
    if (document.hidden) return; if (this.n < this.max || t - this.fade < 1550) { if (this.gap && this.n < this.max) { clearTimeout(this.w8); this.w8 = setTimeout(() => this.wake(), this.gap); } else this.wake(); }
  }
  sync() { const g = this.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.px || (this.px = new Uint8Array(4))); }
  pass(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); this.r.setRenderTarget(null); }
  feed(k) { const u = this.cu; u.f.value = this.rt.fast.texture; u.a.value = this.rt.a.texture; u.d.value = this.rt.fast.depthTexture; u.r.value = this.rt.r0.texture; u.k.value = k; }
  present(k) { this.k = k * k * (3 - 2 * k); this.feed(this.k); this.pass(this.out, null); }
  // before leaving a finished view: remember how its light differs from the quick drawing, and from where
  keepLight() {
    const { rt } = this, u = this.cu; if (rt.r1.width !== this.W || rt.r1.height !== this.H) rt.r1.setSize(this.W, this.H); this.feed(this.k); this.pass(this.keepM, rt.r1); [rt.r0, rt.r1] = [rt.r1, rt.r0]; u.on.value = 1; u.px.value.set(1 / this.W, 1 / this.H); u.rv.value.copy(this.fv).invert(); u.rp.value.copy(this.fp);
    if (this.k > .9) { const m = t => { this.dot.uniforms.f.value = t.texture; this.pass(this.dot, rt.dot); const b = new Uint8Array(40 * 26 * 4), s = [1, 1, 1]; this.r.readRenderTargetPixels(rt.dot, 0, 0, 40, 26, b); for (let i = 0; i < b.length; i++) if (i % 4 < 3) s[i % 4] += b[i]; return s; }, A = m(rt.a), F = m(rt.fast); this.gain = A.map((q, i) => Math.max(.6, Math.min(1.7, q / F[i]))); u.g.value.fromArray(this.gain); }
    this.k = 0;
  }
  fast() { if (this.k > 0) this.keepLight(); this.frame(); this.cam.clearViewOffset(); this.quick.visible = true; this.soft.visible = false; this.reflect(0, this.lite && !this.busy); this.r.setRenderTarget(this.rt.fast); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.fv.copy(this.cam.matrixWorld); this.fp = this.cam.projectionMatrix.clone(); this.cu.iv.value.copy(this.fv); this.cu.ip.value.copy(this.cam.projectionMatrixInverse); }
  sample() {
    const n = this.n; this.frame(); this.quick.visible = false; this.soft.visible = true; this.aim(n);
    this.cam.setViewOffset(this.W, this.H, halton(n + 1, 2) - .5, halton(n + 1, 3) - .5, this.W, this.H); this.reflect(n + 1);
    const { r, rt } = this; r.setRenderTarget(rt.one); r.render(this.scene, this.cam); r.setRenderTarget(null);
    const u = this.mix.uniforms; u.p.value = rt.a.texture; u.c.value = rt.one.texture; u.k.value = 1 / (n + 1); this.pass(this.mix, rt.b); [rt.a, rt.b] = [rt.b, rt.a]; this.n++; this.cam.clearViewOffset();
  }
  // where the light comes from. Each entry: share of samples, strength, color, a point on it, the way it faces.
  sources() {
    const { room } = this.plan, A = room.A, C = room.ceiling, fl = lin(room.floorColor), wl = lin(this.plan.spec.wallColor || room.wallColor), S = [], add = (p, e, c, at, to, o = {}) => S.push({ p, e, c, at, to, ang: 1.25, ...o });
    const ZB = this.back - 3, far = Math.max(1, (ZB - 30) / 165), zt = Math.max(0, ZB - 177) * .4, day = new T3.Color(1, .985, .96), warm = new T3.Color(1, .86, .68), X = Math.max(A, 110), x0 = (A - X) / 2;
    add(5, .62, day, (u, v) => [10 + u * A * .45, 26 + v * (C - 34), ZB], () => [A * .55, 38, zt], { key: 1 });
    add(3, .24, day, (u, v) => [A * .55 + u * (A * .45 - 10), 26 + v * (C - 34), ZB], () => [A * .45, 42, zt], { day: 1 });
    add(4, .36 * far, new T3.Color(1, .98, .95), (u, v) => [A * (.18 + u * .64), C - 1, 14 + v * (ZB - 30)], q => [q[0], 0, q[2] - 1], { d: C * .75, up: 1 });
    add(3, .42 * far, fl.clone().lerp(new T3.Color(1, 1, 1), .12), (u, v) => [A * (.15 + u * .7), -30, 38 + v * (ZB - 50)], q => [q[0], C, q[2] - 6], { d: 92 });     // bounced light starts behind its surface, so nothing close by gets a hot spot
    add(1, .1, wl, (u, v) => [-30 - (room.xl || 0), 10 + u * (C - 20), ZB - 70 + v * 65], q => [A, q[1], q[2] - 40], { d: A * .7 + 30 }); add(1, .1, wl, (u, v) => [A + 30 + (room.xr || 0), 10 + u * (C - 20), ZB - 70 + v * 65], q => [0, q[1], q[2] - 40], { d: A * .7 + 30 });
    const cans = this.cans; add(Math.min(4, Math.max(3, cans.length)), .2 * cans.length, warm, (u, v, i) => { const c = cans[i % cans.length], a = u * 2 * PI, r = 2.2 * Math.sqrt(v); return [c[0] + Math.cos(a) * r, C - .5, c[1] + Math.sin(a) * r]; }, q => [q[0], 0, q[2]], { ang: .78, d: C * .8, can: 1 });
    // the open side of the room, seen when you zoom out
    { const out = (u, v) => [A * (.15 + u * .7), ZB + 25 + v * 150], C2 = new T3.Color(1, .98, .95); add(2, 1.3, C2, (u, v) => { const [x, z] = out(u, v); return [x, C + 40, z]; }, q => [q[0], 0, q[2] + 25], { d: C + 40, ang: 1.1 }); add(2, 1.2, fl.clone().lerp(new T3.Color(1, 1, 1), .3), (u, v) => { const [x, z] = out(u, v); return [x, -60, z]; }, q => [q[0], C, q[2] + 25], { d: C + 60, ang: 1.1 }); }
    for (const [k, w] of Object.entries(room.wins)) if (w) { const e = .34 * Math.min(1.6, w.w * w.h / 1600), t = q => w.from + (q - .5) * w.w; add(k === 'A' ? 3 : 2, e, new T3.Color(.94, .98, 1.06), (u, v) => k === 'A' ? [t(u), w.y + v * w.h, 1.6] : [k === 'B' ? 1.6 - (room.cl || 0) : A + (room.cr || 0) - 1.6, w.y + v * w.h, t(u) + (k === 'B' ? room.cl || 0 : room.cr || 0)], q => k === 'A' ? [q[0], 20, 90] : [k === 'B' ? 90 : A - 90, 20, q[2]], { d: 60 }); }
    if (this.plan.island) add(2, .34, new T3.Color(1, .97, .92), (u, v) => [A * (.2 + u * .6), 62 + v * 18, 30], q => [q[0], 12, 68], { d: 66 });          // light that comes back off the wall cabinets onto the working side of the island
    if (this.fireX) add(1, .14, new T3.Color(1, .5, .18), (u, v) => [this.fireX.x + (u - .5) * this.fireX.w, this.fireX.y + v * 8, this.fireX.z + 2], q => [q[0], 0, 90], { d: 40 });
    add(1, .12, wl.clone().lerp(new T3.Color(1, 1, 1), .4), (u, v) => [A * (.35 + u * .3), 50 + v * (C - 60), 60], q => [A / 2, q[1] - 4, ZB], { d: ZB * .8 });
    const order = []; let tot = S.reduce((a, q) => a + q.p, 0); S.forEach(q => q.c2 = 0); for (let i = 0; i < tot; i++) { S.forEach(q => q.c2 += q.p); const b = S.reduce((a, q) => q.c2 > a.c2 ? q : a); b.c2 -= tot; order.push(b); } S.forEach(q => { q.w = tot / q.p; q.i = 0; }); return { S, order };
  }
  still() {                                                // place the fixed lights
    const { S } = this.sources(), take = [], bare = [], day2 = S.filter(q => q.key || q.day), cans = S.find(q => q.can);
    const put = (l, q, n, list, sh) => { const p = q.at(...list, 1), t = q.to(p); l.position.set(...p); l.target.position.set(...t); let e = q.e / n; if (q.can) { const c = this.cans, k = Math.floor(list[0] * c.length); l.position.set(c.length > 1 ? c[k][0] : c[0][0], this.plan.room.ceiling + 30, c[0][1] + 6); l.target.position.set(l.position.x, 0, c[0][1]); l.angle = .9; } else l.angle = q.up ? 1.05 : q.ang; if (q.up) { l.position.y += 50; } l.color.copy(q.c); const d = (q.d ? q.d + (q.up ? 50 : q.can ? 30 : 0) : l.position.distanceTo(l.target.position)); l.intensity = e * PI * d * d; };
    const Q = this.Q; Q.forEach(l => { l.intensity = 0; }); let i = 0, j = 6;
    for (const q of S) { if (q.key) { put(Q[i++], q, 2, [.28, .6]); put(Q[i++], q, 2, [.75, .4]); } else if (q.day) put(Q[i++], q, 1, [.5, .55]); else if (q.up) put(Q[i++], q, 1, [.5, .4]); else if (q.can) { put(Q[i++], q, 2, [.2, .5]); put(Q[i++], q, 2, [.8, .5]); } else if (j < Q.length) put(Q[j++], q, 1, [.5, .5]); }
    for (let k = 0; k < 6; k++) Q[k].shadow.needsUpdate = true;
  }
  aim(n) {
    if (!n || !this.src) { this.src = this.sources(); this.src.k = 0; } const { order } = this.src;
    for (const l of this.L) { const q = order[this.src.k++ % order.length], i = ++q.i, p = q.at((halton(i, 2) + .13) % 1, (halton(i, 3) + .37) % 1, i), t = q.to(p); l.position.set(...p); l.target.position.set(...t); l.angle = q.ang; l.color.copy(q.c); const d = q.d || l.position.distanceTo(l.target.position); l.intensity = q.e * q.w / NL * PI * d * d; l.shadow.radius = 2; }
  }
  // flat reflections: the floor, and the bath mirror
  reflect(n, lite) {
    const R = this.r, c = this.cam, v = this.vc || (this.vc = new T3.PerspectiveCamera());
    for (const k of ['floor', 'mirror']) {
      const m = this.planes[k]; if (!m) continue; if (lite && k === 'floor') { m.u.rm.value.multiplyScalar(0); continue; } const N = m.n, d = 2 * (c.position.dot(N) - m.d); if (d <= 0) continue;
      v.position.copy(c.position).addScaledVector(N, -d); const look = new T3.Vector3(0, 0, -1).applyQuaternion(c.quaternion), up = new T3.Vector3(0, 1, 0).applyQuaternion(c.quaternion); look.reflect(N); up.reflect(N); v.up.copy(up); v.lookAt(look.add(v.position)); v.projectionMatrix.copy(c.projectionMatrix); v.projectionMatrixInverse.copy(c.projectionMatrixInverse); v.layers.mask = k === 'mirror' ? 3 : c.layers.mask; v.updateMatrixWorld();
      m.u.rm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse); m.u.rj.value.set(halton(n, 5) - .5, halton(n, 7) - .5);
      m.hide.forEach(o => o.visible = false); if (this.markG) this.markG.visible = false; if (k === 'mirror') { const q = new T3.Plane(N.clone(), -m.d - .3); R.clippingPlanes = [q]; } R.setRenderTarget(this.rt[k]); R.render(this.scene, v); R.setRenderTarget(null); R.clippingPlanes = []; m.hide.forEach(o => o.visible = true); if (this.markG) this.markG.visible = true;
    }
  }
  shiny(m, k, rough, str, o) {                             // let a material show the flat reflection of plane k
    const u = { rt: { value: this.rt[k].texture }, rm: { value: new T3.Matrix4().multiplyScalar(0) }, rj: { value: new T3.Vector2() } }; this.planes[k] = { u, ...o };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'uniform mat4 rm; varying vec4 rv;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n rv = rm * modelMatrix * vec4(transformed, 1.);');
      s.fragmentShader = 'uniform sampler2D rt; uniform vec2 rj; varying vec4 rv;\n' + s.fragmentShader.replace('#include <output_fragment>', `if (rv.w > .001) { vec2 q = rv.xy / rv.w; vec3 vd = normalize(vViewPosition); float fr = ${k === 'mirror' ? '1.' : 'mix(.05, .75, pow(1. - clamp(dot(vd, normal), 0., 1.), 4.))'}; vec3 rc = texture2D(rt, q + rj * ${rough.toFixed(4)} * vec2(.6, 1.6)).rgb; outgoingLight = ${k === 'mirror' ? 'rc * vec3(.93, .95, .94)' : `outgoingLight * (1. - fr * .5) + min(rc, vec3(2.)) * fr * ${str.toFixed(3)}`}; }\n#include <output_fragment>`); };
    m.customProgramCacheKey = () => k + rough + str;
  }
  // a finished still, at its own size
  async picture(w = 960, h = 600, reset = true, n = 40, cap = 6000) {
    while (this.busy) await this.busy; let free; this.busy = new Promise(ok => free = ok); const s = [this.a, this.t, this.z, this.mode, this.fs], fov = this.cam.fov, tk = this.token; if (this.markG) this.scene.remove(this.markG); this.fs = 1; if (reset) { this.mode = 'room'; this.a = this.home; this.t = .1; this.z = 1; }
    const tw = this.tw; this.tw = null; if (this.k > 0) this.keepLight(); try { this.setSize(w, h, 1); this.n = 0; this.fast(); let t = performance.now(), t0 = t; for (let i = 0; i < n && (i < 4 || performance.now() - t0 < cap) && tk === this.token; i++) { this.sample(); this.present(1); this.sync(); if (performance.now() - t > 40) { await new Promise(q => setTimeout(q)); t = performance.now(); } } this.present(1); this.k = 0; return this.r.domElement.toDataURL('image/jpeg', .92); }
    finally { this.tw = tw; [this.a, this.t, this.z, this.mode, this.fs] = s; this.cam.fov = fov; if (this.markG) this.scene.add(this.markG); this.busy = null; free(); this.size(); }
  }
  // a small picture of the whole room, taken without disturbing the view
  thumb() {
    if (this.busy || !this.root) return null; const s = [this.a, this.t, this.z, this.mode, this.tw], fov = this.cam.fov, g = this.markG; if (g) this.scene.remove(g); this.mode = 'room'; this.a = this.home; this.t = .1; this.z = 1; this.tw = null; this.fast(); this.present(0);
    const c = document.createElement('canvas'), q = this.r.domElement, k = Math.max(640 / q.width, 400 / q.height); c.width = 640; c.height = 400; c.getContext('2d').drawImage(q, (640 - q.width * k) / 2, (400 - q.height * k) / 2, q.width * k, q.height * k);
    [this.a, this.t, this.z, this.mode, this.tw] = s; this.cam.fov = fov; if (g) this.scene.add(g); this.draw(); return c.toDataURL('image/jpeg', .88);
  }
  async show(plan) {
    const token = this.token = {}, sp = plan.spec, need = [...new Set([sp.door, 7, 1, ...Object.values(sp.edits || {}).map(e => e.door).filter(Boolean)].flatMap(n => [n, drawerDoor(n)]))], D = {}; await Promise.all(need.map(async n => { D[n] = await loadDoor(n); }));
    ['lum-oak', 'lum-maple', 'lum-alder', 'lum-paint'].forEach(tex); await Promise.all(waits); while (this.busy) await this.busy; if (token !== this.token) return false;
    if (this.root) { this.scene.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); (this.old || []).forEach(m => { for (const k of ['map', 'bumpMap', 'roughnessMap']) if (m[k] && m[k].isCanvasTexture && !m[k].kept) m[k].dispose(); m.dispose(); }); this.old = this.mats; }                 // one set is kept back, so its compiled shaders are reused
    geoCache.forEach(a => a.forEach(q => q.g.dispose())); geoCache.clear(); seed = 7; if (made.size > 24) { made.forEach(t => t.dispose()); made.clear(); }
    this.plan = plan; this.D = D; this.build(); this.home = plan.pen ? (plan.pen.wall === 'B' ? -1 : 1) * (plan.room.shape === 'U' ? .24 : .42) : { 'L-left': .2, 'L-right': -.2, one: .24 * Math.max(.1, Math.min(1, (plan.room.A - 70) / 90)), U: 0 }[plan.room.shape]; if (!this.keep) { this.focused = null; this.a = this.home; this.t = .1; this.z = 1; this.tw = null; this.push.set(0, 0, 0); if (this.mode !== 'room') { this.mode = 'room'; if (this.onmode) this.onmode('room'); } } else if (this.mode === 'walk') this.solid(this.p, 3); this.keep = false;
    await Promise.all(waits); if (token !== this.token) return false; this.still(); this.surround(); this.src = null; this.mark(this.marked); this.size();
    // the thing being worked on was moved: follow it
    if (this.focused) { const b = this.marked === this.focused && this.boxes.get(this.focused); if (b && this.focC && b.getCenter(new T3.Vector3()).distanceTo(this.focC) > 2) this.focus(this.focused); } return true;
  }
  surround() {                                             // photograph the room from its middle, for reflections in steel, stone and glass
    const { room } = this.plan, rt = new T3.WebGLCubeRenderTarget(256, { type: T3.HalfFloatType }), cc = new T3.CubeCamera(3, 1500, rt); cc.position.set(room.A / 2, 52, room.shape === 'one' ? 95 : 80); this.scene.add(cc); cc.traverse(o => o.layers.enable(1));
    this.scene.environment = this.env0; this.quick.visible = true; this.soft.visible = false; cc.update(this.r, this.scene); this.scene.remove(cc); if (this.envR) this.envR.dispose(); this.envR = this.pm.fromCubemap(rt.texture); this.scene.environment = this.envR.texture; rt.dispose();
  }

  // an outline around the picked part
  mark(part) {
    this.marked = part; if (this.markG) { this.scene.remove(this.markG); this.markG.traverse(o => o.geometry && o.geometry.dispose()); this.markG = null; } const b = part && this.boxes && this.boxes.get(part);
    if (b && !['wall', 'floor', 'ceiling', 'crown', 'splash'].includes(part)) { const G = this.markG = new T3.Group(), m = this.markM || (this.markM = new T3.MeshBasicMaterial({ color: new T3.Color(1.5, .62, .05) })), a = b.min.clone().subScalar(.35), c = b.max.clone().addScalar(.35), t = .42; const bar = (x, y, z, w, h, d) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); o.position.set(x + w / 2, y + h / 2, z + d / 2); G.add(o); }, W = c.x - a.x, H = c.y - a.y, D = c.z - a.z;
      for (const y of [a.y, c.y - t]) { for (const z of [a.z, c.z - t]) bar(a.x, y, z, W, t, t); for (const x of [a.x, c.x - t]) bar(x, y, a.z, t, t, D); } for (const x of [a.x, c.x - t]) for (const z of [a.z, c.z - t]) bar(x, a.y, z, t, H, t); this.scene.add(G); }
    this.draw();
  }

  // ---------------------------------------------------------------- building
  build() {
    const p = this.plan, { room, spec: s } = p, root = this.root = new T3.Group(); this.scene.add(root); const M = this.M = {}; this.mats = [];
    const mk = (n, m) => { M[n] = m; this.mats.push(m); return m; };
    mk('main', woodMat(s.finish)); mk('accent', woodMat(s.accent)); this.back = Math.max(168, Math.min(280, room.depth || 180), ...['B', 'C'].filter(w => p.walls[w]).map(w => room[w] + (room[w === 'B' ? 'cl' : 'cr'] || 0) + 48 + Math.max(0, room[w] - 132) * .4)); this.solids = [];
    { const [h, mt, ro] = RB.FINISH[s.handles]; mk('metal', std(h, { metalness: mt, roughness: ro, envMapIntensity: 1 })); }
    { const br = once('steel', () => grey(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 110 + rnd() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w - 80, rnd() * h, 60 + rnd() * 200, 1); } }, 1, 2))); mk('steel', std('#B2B4B6', { metalness: 1, roughness: .58, roughnessMap: br, bumpMap: br, bumpScale: .01, envMapIntensity: 1.1 })); } mk('black', std('#0C0D0E', { roughness: .08, envMapIntensity: 1 })); mk('dark', std('#232120', { roughness: .5 })); mk('iron', std('#1B1B1C', { roughness: .62 })); mk('toe', std('#3B342D'));
    mk('glass', new T3.MeshPhysicalMaterial({ color: 0x7d8a8c, roughness: .05, transparent: true, opacity: .15, depthWrite: false, envMapIntensity: 1 })); mk('white', std('#F4F2EE', { roughness: .12, envMapIntensity: 1 }));
    mk('mirror', std('#DCE6EA', { metalness: .95, roughness: .06, envMapIntensity: 1.1 })); mk('trim', std('#F3F0E8', { roughness: .45 })); mk('warm', new T3.MeshBasicMaterial({ color: new T3.Color(3.2, 2.7, 2) })); mk('sky', new T3.MeshBasicMaterial({ color: new T3.Color(1.9, 1.9, 1.9), map: once('sky', () => canvasTex(384, 384, pixels(384, 384, (u, v, o) => { const m = .5 - .1 * fbm(u * 3, 1, 4) * 2, h = .62, n = fbm(u * 14, v * 14, 4), a = [196 + v * 70, 218 + v * 44, 240 + v * 8]; if (v > m) { a[0] = 176; a[1] = 176; a[2] = 188; } const t = h + .1 * (fbm(u * 6 + 9, 2, 4) - .5) * 2; if (v > t) { a[0] = 120 + n * 95; a[1] = 135 + n * 85; a[2] = 88 + n * 70; } if (v > .82) { a[0] = 205 + n * 30; a[1] = 190 + n * 30; a[2] = 162 + n * 30; } o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; }), 1, 1)) }));
    const wt = f => { const m = woodMat(f); m.userData.wood = 1; return m; }, wd = RB.woodTop(s); mk('counter', wd ? wt(wd) : this.stoneMat(s.counter)); M.stone = wd ? s.splash.kind === 'slab' ? mk('stone', this.stoneMat(s.counter)) : null : M.counter; if (s.islandTop) mk('counter2', s.islandTop.fin ? wt(s.islandTop.fin) : this.stoneMat(s.islandTop)); this.slabM = M.counter;
    const wallC = s.wallColor || room.wallColor; { const b = once('wall', () => grey(canvasTex(256, 256, pixels(256, 256, (u, v, o) => { o[0] = o[1] = o[2] = 90 + 150 * fbm(u * 40, v * 40, 3); }), 4, 4))); mk('wall', std(wallC, { roughness: .92, envMapIntensity: .5, bumpMap: b, bumpScale: .03 })); }
    this.planes = {}; this.cans = []; this.fireX = null;
    this.shell(root, room);
    const place = { A: [0, 0, 0, 0], B: [-(room.cl || 0), 0, room.B + (room.cl || 0), Math.PI / 2], C: [room.A + (room.cr || 0), 0, room.cr || 0, -Math.PI / 2], D: [-(room.cl || 0), 0, room.cl || 0, Math.PI / 4], E: [room.A, 0, 0, -Math.PI / 4] };
    for (const w of Object.keys(p.walls)) { const g = new T3.Group(), [x, y, z, r] = place[w]; g.position.set(x, y, z); g.rotation.y = r; root.add(g); this.wall(g, p.walls[w], w); }
    if (p.pen) this.peninsula(root, p.pen); if (p.island) this.island(root, p.island); this.cur = '';
    root.traverse(o => { if (o.isMesh && !o.userData.plain) { o.castShadow = !o.userData.nocast; o.receiveShadow = true; } });
    this.cur = ''; this.dress(root); this.boxes = merge(root);
  }
  // named stones use a drawn slab, 120 by 60 inches; other colors are made on the spot
  stoneMat(c) { const q = RB.STONES.find(e => e[0] === c.look && e[3]); if (!q) return new T3.MeshPhysicalMaterial({ roughness: .22, envMapIntensity: .95, map: once('s' + c.color + !!c.veins, () => stone(c.color, c.veins)) }); const t = tex('st-' + q[3]); t.repeat.set(.5, 1); return new T3.MeshPhysicalMaterial({ roughness: q[5], envMapIntensity: .95, map: t }); }
  box(g, x, y, z, w, h, d, m, o = {}) {
    const rr = o.r && Math.min(o.r, w * .3, h * .3, d * .3), ge = rr ? softBox(w, h, d, rr) : new T3.BoxGeometry(w, h, d); if (rr) { const u = ge.attributes.uv, n = ge.attributes.normal, S = o.s || 30, q = ge.attributes.position; for (let i = 0; i < u.count; i += 3) { const a = ['getX', 'getY', 'getZ'].map(f => Math.abs(n[f](i) + n[f](i + 1) + n[f](i + 2))), X = a.indexOf(Math.max(...a)); for (let j = i; j < i + 3; j++) { const e = q.getX(j) + x, f = q.getY(j) + y, l = q.getZ(j) + z; X === 0 ? u.setXY(j, l / S, f / S) : X === 1 ? u.setXY(j, (o.long ? l : e) / S, (o.long ? e : l) / S) : u.setXY(j, (o.long ? f : e) / S, (o.long ? e : f) / S); } } } else if (!o.uv0) { const uv = ge.attributes.uv, n = ge.attributes.normal, S = o.s || 30; const pos = ge.attributes.position; for (let i = 0; i < uv.count; i++) { const X = pos.getX(i) + x, Y = pos.getY(i) + y, Z = pos.getZ(i) + z; if (Math.abs(n.getX(i)) > .5) uv.setXY(i, Z / S, Y / S); else if (Math.abs(n.getY(i)) > .5) o.long ? uv.setXY(i, Z / S, X / S) : uv.setXY(i, X / S, Z / S); else o.long ? uv.setXY(i, Y / S, X / S) : uv.setXY(i, X / S, Y / S); } }
    if (o.du) { const u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + o.du, u.getY(i) + (o.dv || 0)); } const b = new T3.Mesh(ge, typeof m === 'string' ? this.M[m] : m); b.userData.part = this.cur; b.position.set(x + w / 2, y + h / 2, z + d / 2); if (o.nocast) b.userData.nocast = 1; g.add(b); return b;
  }
  cyl(g, x, y, z, r, len, axis, m, r2) { const c = new T3.Mesh(new T3.CylinderGeometry(r2 ?? r, r, len, r > 3 ? 40 : 18), typeof m === 'string' ? this.M[m] : m); c.position.set(x, y, z); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; c.userData.part = this.cur; g.add(c); return c; }
  plane(g, w, h, x, y, z, m, ry = 0, rx = 0) { const p = new T3.Mesh(new T3.PlaneGeometry(w, h), typeof m === 'string' ? this.M[m] : m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.userData.nocast = 1; p.userData.part = this.cur; g.add(p); return p; }
  shell(g, room) {
    this.cur = 'floor'; const A = room.A, X0 = -(room.xl || 0), X1 = A + (room.xr || 0), XW = X1 - X0, XM = (X0 + X1) / 2, C = room.ceiling, D = 420, c = room.floorColor, W = A + 700, H = D + 500, K = rgb(c), soft = room.floorKind === 'carpet'; let map, bump, rough = { wood: .42, tile: .34, carpet: 1 }[room.floorKind] || .38; const fk = 'f' + room.floorKind + c + (room.floorSize || '') + '|';
    let PX = soft ? 30 : 90, PY = PX; if (room.floorKind === 'wood') { const w = +(room.floorSize || 7); PX = Math.max(4, Math.round(112 / w)) * w; PY = 171; } const TS = room.floorKind === 'tile' ? (room.floorSize || '24x24').split('x').map(Number) : null, TN = TS && (TS[1] > TS[0] * 2.5 ? 6 : TS[0] > 20 ? 2 : 4); if (TS) { PX = TN * TS[0]; PY = 2 * TS[1]; }
    if (made.has(fk + 'm')) ; else if (room.floorKind === 'wood') {                       // real wood grain, one plank at a time
      const src = tex('lum-oak').image, P = 18, w0 = PX / Math.max(4, Math.round(112 / +(room.floorSize || 7))), N = Math.round(PX / w0), q0 = P * w0; const ends = staggered(N); let marks = [];
      map = canvasTex(Math.round(P * PX), 2048, (x, w, h) => { for (let i = 0; i < N; i++) { for (let j = 0; j < ends[i].length; j++) { const y = ends[i][j] * h, l = (j + 1 < ends[i].length ? ends[i][j + 1] : ends[i][0] + 1) * h - y, k = .9 + rnd() * .17, t = (rnd() - .5) * .05; const sx0 = src && src.width ? rnd() : 0, flip = rnd() < .5; for (const Y of y + l > h ? [y, y - h] : [y]) { x.fillStyle = `rgb(${K.map((q, j) => Math.min(255, q * (k + (j ? -t * j * .5 : t)))).join()})`; x.fillRect(i * q0, Y, q0, l); marks.push([i * q0, Y, l]);
        if (src && src.width) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = .85; const sw = src.width * Math.min(.4, .3 * w0 / 7), sh = src.height * .98, sx = sx0 * (src.width - sw); x.save(); x.beginPath(); x.rect(i * q0, Y, q0, l); x.clip(); if (flip) { x.translate(i * 2 * q0 + q0, 0); x.scale(-1, 1); } x.drawImage(src, sx, 0, sw, sh, i * q0, Y, q0, l); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
        x.fillStyle = `rgba(${K.map(q => q * .22 | 0).join()},.75)`; x.fillRect(i * q0, Y, q0, 1.6); } } x.fillRect(i * q0, 0, 1.6, h); } }, 1, 1);
      bump = grey(canvasTex(Math.round(P * PX / 2), 1024, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#555'; marks.forEach(([a, b, l]) => { x.fillRect(a / 2, b / 2, q0 / 2, 1); x.fillRect(a / 2, b / 2, 1, l / 2); }); }, 1, 1));
    } else if (TS) {
      const [a, b] = TS, plank = b > a * 2.5, off = plank ? 0 : b > a ? .5 : 0, OFF = [0, .35, .68, .13, .45, .74], T = Array.from({ length: TN * 2 }, () => (plank ? .9 : .97) + rnd() * (plank ? .15 : .05)), k0 = 1024 / Math.max(PX, PY), cw = Math.round(PX * k0), ch = Math.round(PY * k0), at = (u, v) => { const X = u * PX, Y = v * PY, i = Math.floor(X / a), y = Y + (plank ? OFF[i % 6] : i * off) * b, e = Math.min(X % a, a - X % a, y % b, b - y % b); return [X, Y, i, Math.floor(y / b) % 2, e < .085]; };
      map = canvasTex(cw, ch, pixels(cw, ch, (u, v, o) => { const [X, Y, i, r, g] = at(u, v), n = plank ? fbm(X * 1.3 + i * 9.1, Y * .05 + r * 7.3 + i, 5) : fbm(X * .21 + i * 9, Y * .29 + r * 5 + i * 3, 5), k = g ? .72 : T[i * 2 + r] + (n - .47) * (plank ? .34 : .22); for (let j = 0; j < 3; j++) o[j] = Math.min(255, K[j] * k); }), 1, 1);
      bump = grey(canvasTex(cw, ch, pixels(cw, ch, (u, v, o) => { o[0] = o[1] = o[2] = at(u, v)[4] ? 60 : 230; }), 1, 1));
    } else {
      map = canvasTex(512, 512, pixels(512, 512, (u, v, o) => { const n = soft ? NZ[(u * 512 + v * 512 * 512) & 65535] * .28 + .72 + fbm(u * 60, v * 60, 2) * .2 : .86 + .3 * fbm(u * 4, v * 4, 6); for (let j = 0; j < 3; j++) o[j] = K[j] * n; }), W / (soft ? 30 : 90), H / (soft ? 30 : 90));
      if (soft) bump = grey(canvasTex(512, 512, pixels(512, 512, (u, v, o) => { o[0] = o[1] = o[2] = 255 * NZ[(u * 512 + v * 512 * 512) & 65535]; }), W / 30, H / 30));
    }
    if (map) { [map, bump].forEach((t, j) => { if (t) { t.kept = 1; made.set(fk + 'mb'[j], t); } }); }
    map = once(fk + 'm', 0, 1 / PX, 1 / PY); bump = made.has(fk + 'b') ? once(fk + 'b', 0, 1 / PX, 1 / PY) : null;
    const fm = new T3.MeshStandardMaterial({ map, roughness: rough, envMapIntensity: soft ? .3 : .5 }); if (bump) { fm.bumpMap = bump; fm.bumpScale = soft ? .25 : .06; } this.mats.push(fm);
    const fl = this.plane(g, W, H, A / 2, 0, H / 2 - 200, fm, 0, -PI / 2); { const p = fl.geometry.attributes.position, u = fl.geometry.attributes.uv, t = { h: PI / 2, d: PI / 4 }[room.floorDir] || 0, cs = Math.cos(t), sn = Math.sin(t); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); u.setXY(i, X * cs + Y * sn, Y * cs - X * sn); } } if (!soft) { fl.userData.keep = 1; this.shiny(fm, 'floor', { wood: .02, tile: .012, concrete: .03 }[room.floorKind], .8, { n: new T3.Vector3(0, 1, 0), d: 0, hide: [fl] }); }
    this.cur = 'wall'; const pane = (w, len, c, x, z, ry) => { const sh = new T3.Shape([[0, 0], [len, 0], [len, C], [0, C]].map(q => new T3.Vector2(...q))), a = c - w.w / 2, b = a + w.w, e = w.y, f = w.y + w.h; sh.holes.push(new T3.Path([[a, e], [a, f], [b, f], [b, e]].map(q => new T3.Vector2(...q)))); const ge = new T3.ShapeGeometry(sh), u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / len, u.getY(i) / C); const m = new T3.Mesh(ge, this.M.wall); m.position.set(x, 0, z); m.rotation.y = ry; m.userData.nocast = 1; m.userData.part = 'wall'; g.add(m); }, W3 = room.wins;
    { const a = room.cl ? 0 : X0, b = room.cr ? A : X1; W3.A ? pane(W3.A, b - a, W3.A.from - a, a, 0, 0) : this.plane(g, b - a, C, (a + b) / 2, C / 2, 0, 'wall'); }
    // angled walls across the corners, with their base boards
    for (const [w, x, z, ry] of [[room.cl, X0, room.cl, PI / 4], [room.cr, A, 0, -PI / 4]]) if (w) { const n = w * Math.SQRT2, q = new T3.Group(); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); this.plane(q, n, C, n / 2, C / 2, 0, 'wall'); this.cur = ''; this.box(q, 0, 0, 0, n, 4.6, .55, 'trim'); this.box(q, 0, 4.4, 0, n, .5, .85, 'trim'); this.cur = 'wall'; }
    const c1 = room.cl || 0, c2 = room.cr || 0; W3.B ? pane(W3.B, D - c1, D - c1 - W3.B.from, X0, D, PI / 2) : this.plane(g, D - c1, C, X0, C / 2, (D + c1) / 2, 'wall', PI / 2); W3.C ? pane(W3.C, D - c2, W3.C.from, X1, c2, -PI / 2) : this.plane(g, D - c2, C, X1, C / 2, (D + c2) / 2, 'wall', -PI / 2);
    this.cur = 'ceiling'; const ce = this.plane(g, XW, D, XM, C, D / 2, std('#FBFAF6', { roughness: 1, envMapIntensity: .4 }), 0, PI / 2); this.mats.push(ce.material); this.cur = '';
    for (const [a, b, q] of [[4.6, .55, 0], [.5, .85, 4.4]]) { const e1 = room.cr ? A : X1; let at = room.cl ? 0 : X0; for (const [l, r] of [...(this.plan.walls.A || []).filter(c => c.kind === 'cab' && !c.legs && (c.y || 0) < 5 && !(c.fam === 'KD')).map(c => [c.x, c.x + c.w]).sort((m, n) => m[0] - n[0]), [e1, e1]]) { if (l - at > .5) this.box(g, at, q, 0, l - at, a, b, 'trim'); at = Math.max(at, r); } this.box(g, X0, q, c1, b, a, D - c1, 'trim'); this.box(g, X1 - b, q, c2, b, a, D - c2, 'trim'); }
    const n = Math.max(1, Math.round(XW / 52)); for (let i = 0; i < n; i++) for (const z of [42, 104, 160, 220, 280]) { if (z > this.back - 6) continue; const x = X0 + XW * (i + .5) / n; if (z === 42 || z > 200) this.cans.push([x, z]); const t = this.cyl(g, x, C - .15, z, 3.1, .3, 'y', 'trim'); t.userData.nocast = 1; const e = this.cyl(g, x, C - .32, z, 2.3, .06, 'y', 'warm'); e.userData.plain = 1; }
    // the wall behind you, with tall windows; seen from inside and in mirrors
    { const X = Math.max(A, 110), B = this.back, far = [], day = new T3.MeshBasicMaterial({ map: this.M.sky.map, color: new T3.Color(2.3, 2.3, 2.3) }); this.mats.push(day); const add = (...o) => far.push(...o); this.cur = 'wall'; const lit = (n, k) => { const m = this.M[n].clone(); m.emissive = m.color.clone(); m.emissiveIntensity = k; this.mats.push(m); return this.M[n + 'F'] = m; }; lit('wall', .34); lit('trim', .3); add(this.plane(g, XW, C, XM, C / 2, B, 'wallF', PI)); this.cur = '';
      for (const t of [.24, .72]) { const W2 = Math.min(X * .34, 84), cx = A / 2 - X / 2 + X * t, y0 = 16, h = C - 26, x = cx - W2 / 2; add(this.plane(g, W2, h, cx, y0 + h / 2, B - .2, day, PI)); for (const [a, b, c2, d] of [[x - 3.2, y0 - 3.2, W2 + 6.4, 3.2], [x - 3.2, y0 + h, W2 + 6.4, 3.2], [x - 3.2, y0, 3.2, h], [x + W2, y0, 3.2, h]]) add(this.box(g, a, b, B - 1.1, c2, d, 1, 'trimF', { nocast: 1 })); for (const q of [1, 2]) add(this.box(g, x + W2 * q / 3 - .6, y0, B - .9, 1.2, h, .7, 'trimF', { nocast: 1 })); add(this.box(g, x, y0 + h * .62, B - .9, W2, 1.2, .7, 'trimF', { nocast: 1 })); }
      add(this.box(g, X0, 0, B - .55, XW, 4.6, .55, 'trimF', { nocast: 1 })); far.forEach(o => o.layers.set(1)); }
    const room3 = g; for (const [k, w] of Object.entries(room.wins)) if (w) { const g = new T3.Group(), x = -w.w / 2; if (k === 'A') g.position.set(w.from, 0, 0); else { g.position.set(k === 'B' ? -(room.cl || 0) : A + (room.cr || 0), 0, w.from + (k === 'B' ? room.cl || 0 : room.cr || 0)); g.rotation.y = k === 'B' ? PI / 2 : -PI / 2; } room3.add(g); this.cur = RB.WINKEYS[k]; this.plane(g, w.w + (k === 'A' ? w.w * .5 : 70), w.h * 1.5, 0, w.y + w.h / 2, -14, 'sky').userData.plain = 1; for (const [a, b, c2, d] of [[x, w.y - .5, w.w, .5], [x, w.y + w.h, w.w, .5], [x - .5, w.y, .5, w.h], [x + w.w, w.y, .5, w.h]]) this.box(g, a, b, -5, c2, d, 5, w.bare ? 'wall' : 'trim', { nocast: 1 });
      if (!w.bare) for (const [a, b, c2, d] of [[x - 3.2, w.y + w.h, w.w + 6.4, 3.4], [x - 3.2, w.y, 3.2, w.h], [x + w.w, w.y, 3.2, w.h]]) this.box(g, a, b, 0, c2, d, .9, 'trim', { r: .15 }); if (!w.bare) { this.box(g, x - 4, w.y - 1.3, -1, w.w + 8, 1.3, 3, 'trim', { r: .2 }); this.box(g, x - 3.2, w.y - 4.2, 0, w.w + 6.4, 2.9, .8, 'trim'); }
      for (const [a, b, c2, d] of [[x, w.y, w.w, 1.8], [x, w.y + w.h - 1.8, w.w, 1.8], [x, w.y, 1.8, w.h], [x + w.w - 1.8, w.y, 1.8, w.h], ...(w.w > 26 ? [[-1, w.y, 2, w.h]] : [])]) this.box(g, a, b, -4, c2, d, 1.6, 'trim'); }
  }
  // counter slab with real sink openings; holes: [x, z, w, d, round]
  // a rectangle of stone. ends: which sides show, as [back, right, front, left], see slabOf
  slab(g, x, z, w, d, holes = [], ends = ['', '', 'e', '']) { return this.slabOf(g, [[x, z], [x + w, z], [x + w, z + d], [x, z + d]], ends, holes); }
  /* A piece of stone 1 1/2" thick. pts: its outline. kinds: for each side, from that point to the next: 'e' shows and gets the chosen
     edge profile, 's' meets another piece, '' is plain. uv: which way the veins run, from a place on the floor plan. */
  slabOf(g, pts, kinds, holes = [], uv = (x, z) => [x, z]) {
    const wd = this.slabM.userData.wood, T = (a, c) => wd ? [c / 30, a / 30] : [a / 60, c / 60], b = .05, h = 1.5, n0 = pts.length, E = RB.edgeShape(wd ? 'eased' : this.plan.spec.edge, h), deep = Math.max(E.w, b); if (pts.reduce((t, p, i) => { const q = pts[(i + 1) % n0]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) { pts = [...pts].reverse(); kinds = pts.map((q, i) => kinds[(2 * n0 - 2 - i) % n0]); } // the cut edge of a sink opening faces the right way only for this direction
    const inn = i => { const p = pts[i], q = pts[(i + 1) % n0], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }, N = pts.map((q, i) => inn(i));
    // where corner i goes when the sides that show move in by o
    const at = (i, o, plain) => { const a = (i + n0 - 1) % n0, u = N[a], v = N[i], ou = kinds[a] === 'e' ? o : kinds[a] ? 0 : plain, ov = kinds[i] === 'e' ? o : kinds[i] ? 0 : plain, det = u[0] * v[1] - u[1] * v[0], p = pts[i]; return Math.abs(det) < 1e-6 ? [p[0] + u[0] * Math.max(ou, ov), p[1] + u[1] * Math.max(ou, ov)] : [p[0] + (ou * v[1] - ov * u[1]) / det, p[1] + (ov * u[0] - ou * v[0]) / det]; };
    const S = new T3.Shape(pts.map((p, i) => new T3.Vector2(...at(i, deep, b))));
    for (const [a, e, ww, dd, o, ry] of holes) { const q = new T3.Path(), cx = a + ww / 2, cy = e + dd / 2; if (o) q.absellipse(cx, cy, ww / 2 + b, dd / 2 + b, 0, 2 * PI, true); else { const X0 = cx - ww / 2 - b, X1 = cx + ww / 2 + b, Y0 = cy - dd / 2 - b, Y1 = cy + dd / 2 + b; q.setFromPoints([[X0, Y0], [X0, Y1], [X1, Y1], [X1, Y0]].map(([x, y]) => ry ? new T3.Vector2(cx + (x - cx) * Math.cos(ry) + (y - cy) * Math.sin(ry), cy - (x - cx) * Math.sin(ry) + (y - cy) * Math.cos(ry)) : new T3.Vector2(x, y))); } S.holes.push(q); }
    const ge = new T3.ExtrudeGeometry(S, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 28 }), n = ge.attributes.normal, p = ge.attributes.position, u = ge.attributes.uv; ge.rotateX(PI / 2); ge.translate(0, 36 - b, 0);
    for (let i = 0; i < p.count; i++) { const [a, c] = uv(p.getX(i), p.getZ(i)); Math.abs(n.getY(i)) > .5 ? u.setXY(i, ...T(a, c)) : Math.abs(n.getX(i)) > .5 ? u.setXY(i, ...T(p.getZ(i), p.getY(i))) : u.setXY(i, ...T(p.getX(i), p.getY(i))); }
    const part = this.slabM === this.M.counter2 ? 'itop' : 'counter', m = new T3.Mesh(ge, this.slabM); m.userData.part = part; g.add(m);
    // the edge profile along the sides that show, mitered at the corners; the veins run on over the edge
    const P = [[0, -h], ...[...E.pts].reverse()], sm = smoothProf(P), V = [], Q = [], U = []; let len = 0; const down = P.map((q, k) => k ? len += Math.hypot(q[0] - P[k - 1][0], q[1] - P[k - 1][1]) : 0), run = down.map(q => len - q);
    kinds.forEach((k, i) => { if (k !== 'e') return; const j = (i + 1) % n0, o = [-N[i][0], -N[i][1]]; for (let q = 0; q + 1 < P.length; q++) { const c = (e, r) => { const w = at(e, deep - P[r][0], b); return [w[0], 36 + P[r][1], w[1]]; }, A = c(j, q), B = c(i, q), C = c(i, q + 1), D = c(j, q + 1);
      for (const [v, r, e] of [[A, q, 0], [B, q, 0], [C, q + 1, 1], [A, q, 0], [C, q + 1, 1], [D, q + 1, 1]]) { V.push(...v); const f = sm[q][e]; Q.push(o[0] * f[0], f[1], o[1] * f[0]); const in0 = P[r][0] - run[r]; const t = uv(v[0] - o[0] * in0, v[2] - o[1] * in0); U.push(...T(...t)); } } });
    if (V.length) { const e = new T3.BufferGeometry(); e.setAttribute('position', new T3.Float32BufferAttribute(V, 3)); e.setAttribute('normal', new T3.Float32BufferAttribute(Q, 3)); e.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); const f = new T3.Mesh(e, this.slabM); f.userData.part = part; g.add(f); } return m;
  }
  // the joints between pieces, as thin lines
  seams(g, name) {
    const t = this.plan.spec.joints && RB.stone(this.plan); if (!t) return; this.cur = name === 'I' && this.M.counter2 ? 'itop' : 'counter'; const K = rgb((name === 'I' && this.plan.spec.islandTop || this.plan.spec.counter).color), l = K[0] * .3 + K[1] * .6 + K[2] * .1, m = this.tone('#' + K.map(q => Math.round(l > 70 ? q * .5 : q + 45).toString(16).padStart(2, '0')).join(''));
    for (const j of t.joints) if (j.wall === name && j.from) { const [a, b] = [j.from, j.to], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = this.box(g, 0, 36, 0, L, .015, .11, m, { nocast: 1 }); o.position.set((a[0] + b[0]) / 2, 36.008, (a[1] + b[1]) / 2); o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); if (j.kind === 'straight' && a[0] === b[0]) this.box(g, a[0] - .055, 34.5, b[1] - .1, .11, 1.45, .12, m, { nocast: 1 }); }
  }
  front(g, f, z, mat) {
    if (f.t === 'open' || f.t === 'bev') return;
    if (f.t === 'wine') { // racks: crossing strips, or upright dividers
      const w = f.w - 1.5, h = f.h - 1.5, D = z - 1.2, o = new T3.Group(); o.position.set(f.x + .75, f.y + .75, .5); g.add(o); if (f.k === 'c') { const n = Math.round(w / 5.2); for (let i = 1; i < n; i++) this.box(o, w * i / n - .25, 0, 0, .5, h, D, mat); return; }
      const strip = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), q = new T3.Group(); if (L < 1.5) return; q.position.set(x0, y0, 0); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); o.add(q); this.box(q, 0, -.25, 0, L, .5, D, mat); };
      if (f.k === 'x') { strip(0, 0, w, h); strip(0, h, w, 0); return; } const s = 6; for (let k = s; k < w + h; k += s) { const a = Math.max(0, k - h), b = Math.min(w, k); strip(a, k - a, b, k - b); strip(w - a, k - a, w - b, k - b); } return;
    }
    if (f.t === 'oven' || f.t === 'micro' || f.t === 'mdraw') {
      const S = 'steel', w = f.w, h = f.h, x = f.x, y = f.y;
      if (f.pan && f.t === 'oven') { this.box(g, x, y + h - 5, z - .5, w, 5, 1.5, S, { r: .25 }); this.box(g, x + 1, y + h - 4.4, z + 1, w - 2, 3.8, .2, 'black'); return this.panelDoor(g, x, y, w, h - 5.3, z, mat, 'top'); }
      this.box(g, x, y, z - .5, w, h, 1.6, S, { r: .25 });
      if (f.t === 'mdraw') { this.box(g, x + 2.4, y + 2.4, z + .9, w - 4.8, h - 8.4, .3, 'black'); this.box(g, x + .6, y + h - 4, z + .9, w - 1.2, 3.2, .3, 'black'); return; }
      this.box(g, x + 2, y + 3, z + .9, w - (f.t === 'micro' ? 8 : 4), h - (f.t === 'micro' ? 5 : 11), .3, 'black'); if (f.t === 'micro') this.box(g, x + w - 5, y + 3, z + .9, 3.4, h - 5, .3, 'black');
      if (f.t === 'oven') { this.box(g, x + 1, y + h - 5, z + .9, w - 2, 4, .3, 'black'); this.cyl(g, x + w / 2, y + h - 7, z + 2.4, .45, w - 5, 'x', S); } return;
    }
    const glass = f.t === 'glass', drawer = f.t === 'drawer' || f.t === 'false', st0 = this.style, st = drawer || f.h < 16 ? drawerDoor(st0) : st0 === 7 && !glass ? 3 : st0, slab = st === 1 && !glass || drawer && f.h < 7.2 && st !== 110, D = this.D;
    const grp = new T3.Group(); grp.position.set(f.x + f.w / 2, f.y + f.h / 2, z + .8);
    for (const q of doorGeo(glass ? 'g' : slab ? 's' : 'm' + st, glass ? D[7] : slab ? D[1] : D[st], f.w, f.h, slab, glass ? 7 : st)) { const m = new T3.Mesh(q.g, q.k === 'glass' ? this.M.glass : mat); if (q.k === 'glass') m.userData.nocast = 1; m.userData.part = this.cur; grp.add(m); }
    g.add(grp); const sp = this.plan.spec, own = drawer && sp.pull >= 0 && sp.pull2 >= 0 ? sp.pull2 : sp.pull; let P = RB.PULLS[own]; if (P && drawer && P[2] > f.w - 3 && P[3]) { const k = P[2] - f.w + 3; P = [P[0], P[1], P[2] - k, Math.max(2, P[3] - k), P[4], P[5]]; }     // the same pull, shorter, on a narrow drawer
    if (P && !drawer && P[3] && P[2] > f.h * .45 && f.t !== 'lift' && !(f.t === 'pull' && !f.up)) { const k = P[2] - f.h * .45; P = [P[0], P[1], P[2] - k, Math.max(2, P[3] - k), P[4], P[5]]; }     // and on a short door
    if (f.t === 'false' || f.t === 'deco' || f.noh || !P) return; if (P[1] === 'cup' && !drawer && f.t !== 'pull') P = RB.PULLS[6];   // cup pulls go on drawers, with a round knob on the doors
    const L = P[2], zf = z + .8, put = (x, y, ax) => this.handle(g, x, y, zf, ax, P), e = Math.max(L / 2, .7), edge = P[1] === 'edge';
    if (drawer) { const y = edge ? f.y + f.h : f.y + f.h / 2; if (f.w > 33 && L < 9) { put(f.x + f.w * .25, y, 'x'); put(f.x + f.w * .75, y, 'x'); } else put(f.x + f.w / 2, y, 'x'); }
    else if (f.t === 'pull' && f.up) put(f.x + f.w / 2, f.y + 2 + e, 'y'); else if (f.t === 'pull') put(f.x + f.w / 2, f.y + f.h - (edge ? 0 : 1.6), 'x'); else if (f.t === 'lift') put(f.x + f.w / 2, f.y + (edge ? 0 : 1.6), 'x');
    else put(edge ? (f.hinge === 'l' ? f.x + f.w : f.x) : f.hinge === 'l' ? f.x + f.w - 1.4 : f.x + 1.4, f.up ? f.y + 2 + e : f.mid ? f.y + Math.min(f.h * .8, 36) : f.y + f.h - 2 - e, 'y');
  }
  // one handle: its center on the door face at zf, running along x or y
  handle(g, x, y, zf, ax, [, ty, L, cc, W, pr], m = 'metal') {
    const v = ax === 'y', post = cc ? [-cc / 2, cc / 2] : [0], bar = (w, h, d, z, q = 0, r = .05) => this.box(g, x + (v ? 0 : q) - (v ? w : h) / 2, y + (v ? q : 0) - (v ? h : w) / 2, z, v ? w : h, v ? h : w, d, m, { r });
    if (ty === 'knob') { const k = this.lathe(g, x, y, zf, [[.01, pr], [W * .32, pr * .97], [W * .5, pr * .74], [W * .42, pr * .52], [W * .2, pr * .38], [W * .18, .1], [W * .3, 0]], m, 24); k.rotation.x = PI / 2; return; }
    if (ty === 'rknob') { bar(W, L, .4, zf + pr - .4, 0, .12); this.cyl(g, x, y, zf + pr / 2 - .1, .22, pr - .2, 'z', m); return; }
    if (ty === 'cup') { const s = new T3.Mesh(new T3.SphereGeometry(1, 28, 12, 0, 2 * PI, 0, PI / 2), this.M[m]); s.scale.set(L / 2, W * .72, pr); s.position.set(x, y - W * .35, zf); s.material.side = T3.DoubleSide; s.userData.part = this.cur; g.add(s); this.box(g, x - L / 2 - .1, y - W * .4, zf, L + .2, W * .16, .12, m); return; }
    if (ty === 'edge') { v ? this.box(g, x - .09, y - L / 2, zf - .8, .12, L, .8 + pr, m) : this.box(g, x - L / 2, y - .06, zf - .8, L, .12, .8 + pr, m); v ? this.box(g, x - .35, y - L / 2, zf + pr - .12, .35, L, .12, m) : this.box(g, x - L / 2, y - .5, zf + pr - .12, L, .5, .12, m); return; }
    if (ty === 'arch') { const p = [-1, -.72, 0, .72, 1].map((t, i) => { const a = t * cc / 2, z = zf + [0, pr * .7, pr, pr * .7, 0][i]; return v ? new T3.Vector3(x, y + a, z) : new T3.Vector3(x + a, y, z); }), t = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(p), 20, W / 2, 10), this.M[m]); t.userData.part = this.cur; g.add(t); for (const q of post) this.cyl(g, x + (v ? 0 : q), y + (v ? q : 0), zf + .08, W * .72, .16, 'z', m); return; }
    if (ty === 'foot') { bar(W, cc, W * .7, zf + pr - W * .7, 0, .14); for (const q of post) { bar(W * 1.25, W * 1.25, pr, zf, q, .1); bar(W * 1.7, W * 1.7, .16, zf, q); } return; }
    if (ty === 'round' || ty === 'tknob' || ty === 'knurl') { this.cyl(g, x, y, zf + pr - W / 2, W / 2, L, ax, m); if (ty === 'knurl') for (let q = -cc / 2 + .6; q < cc / 2 - .5; q += .16) this.cyl(g, x + (v ? 0 : q), y + (v ? q : 0), zf + pr - W / 2, W * .54, .08, ax, m); } else bar(W, L, ty === 'flat' ? .22 : W, zf + pr - (ty === 'flat' ? .22 : W));
    for (const q of post) ty === 'square' || ty === 'flat' ? this.box(g, x + (v ? 0 : q) - W * .4, y + (v ? q : 0) - W * .4, zf - .05, W * .8, W * .8, pr - .1, m) : this.cyl(g, x + (v ? 0 : q), y + (v ? q : 0), zf + pr / 2, W * .36, pr, 'z', m);
  }
  // a cabinet-style front on an appliance, with a long pull. side: 'top', 'l' or 'r', where the handle goes
  panelDoor(g, x, y, w, h, z, mat, side) {
    const f = m => { const s = this.plan.spec, fin = m === this.M.accent && this.plan.spec.accentOn !== 'none' ? 'accent' : 'finish'; return s[fin].kind === 'panel' ? 1 : s.door; }, was = this.style; this.style = f(mat); this.front(g, { t: 'door', x: x + .06, y: y + .06, w: w - .12, h: h - .12, noh: 1 }, z, mat); this.style = was;
    const Q = RB.PULLS[this.plan.spec.pull]; if (!Q) return; const L = side === 'top' ? Math.min(w - 8, 18) : Math.min(h * .5, 24), t = { knob: 'round', tknob: 'round', rknob: 'square', cup: 'arch' }[Q[1]] || Q[1], e = t === 'edge', P = [0, t, L, e ? 0 : L - (t === 'arch' ? 0 : 3), e ? Q[4] : Math.max(.55, Math.min(.9, Q[4] * 1.3)), e ? Q[5] : 1.7], zf = z + .8;      // the long appliance version of the chosen handle
    side === 'top' ? this.handle(g, x + w / 2, e ? y + h : y + h - Math.min(2.2, h * .16), zf, 'x', P) : this.handle(g, side === 'l' ? x + (e ? 0 : 1.7) : x + w - (e ? 0 : 1.7), h > 60 ? 44 : y + Math.min(h * .4, 20), zf, 'y', P);
  }
  decor(g, x, y, w, n) { const c = ['#8A6A4B', '#D9CDB8', '#4D5F55', '#B7A48A', '#2F3D4C', '#EFE8DA', '#A5674A']; let u = x + 1.5; const end = x + w - 2; const k = (n * 7 + Math.round(w)) % 3, pg = this.tone('#F2ECDD');
    if (k === 0) { while (u < Math.min(end, x + w * .55)) { const t = .8 + rnd() * 1.2, h = 7.2 + rnd() * 2.8, m = this.tone(c[rnd() * 7 | 0]), z = 2.2 + rnd() * .8; this.box(g, u, y, z, t, h, 6.4, m, { r: .12 }); this.box(g, u + .1, y + h - .02, z + .2, t - .2, .06, 5.9, pg); u += t + .05; } }
    if (k !== 0 || w > 20) { const cx = k === 1 ? x + w * .35 : x + w * .78; if (cx < end) this.pot(g, cx, y, 6, 2.1, 5 + rnd() * 2.4, c[rnd() * 7 | 0]); if (k === 2) { this.box(g, x + 3, y, 3, Math.min(9, w * .4), 1.5, 7, this.tone(c[1]), { r: .15 }); this.box(g, x + 3.6, y + 1.5, 3.4, Math.min(8, w * .35), 1.2, 6, this.tone(c[2]), { r: .15 }); } } }
  lathe(g, x, y, z, pts, m, seg = 32) { const o = new T3.Mesh(new T3.LatheGeometry(new T3.SplineCurve(pts.map(q => new T3.Vector2(...q))).getPoints(pts.length * 5), seg), typeof m === 'string' ? this.M[m] : m); o.material.side = T3.DoubleSide; o.position.set(x, y, z); o.userData.part = this.cur; g.add(o); return o; }
  pot(g, x, y, z, r, h, color) { return this.lathe(g, x, y, z, [[.01, 0], [r * .62, .05], [r, h * .38], [r * .82, h * .72], [r * .42, h * .9], [r * .5, h], [r * .38, h * .97], [r * .34, h * .8]], this.tone(color)); }
  leaves(g, x, y, z, h, n, color = '#6E7F5A') { // branches with leaves
    const m = this.tone(color), st = this.tone('#6B5A44'); m.side = T3.DoubleSide; m.roughness = .6; if (!this.leaf) { const s = new T3.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.62, .9, 0, 2.4); s.quadraticCurveTo(-.62, .9, 0, 0); this.leaf = new T3.ShapeGeometry(s, 5); this.leaf.shared = 1; const p = this.leaf.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .35 * Math.sin(p.getY(i) * 1.3) - p.getX(i) ** 2 * .5); this.leaf.computeVertexNormals(); }
    for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), t = .18 + rnd() * .4, L = h * (.7 + rnd() * .4), c = new T3.QuadraticBezierCurve3(new T3.Vector3(0, 0, 0), new T3.Vector3(Math.cos(a) * L * t * .25, L * .6, Math.sin(a) * L * t * .25), new T3.Vector3(Math.cos(a) * L * t, L, Math.sin(a) * L * t)); const b = new T3.Mesh(new T3.TubeGeometry(c, 8, .07, 5), st); b.position.set(x, y, z); g.add(b);
      for (let j = 0; j < 11; j++) { const q = c.getPoint(.32 + j * .068), l = new T3.Mesh(this.leaf, m), e = .55 + rnd() * .5; l.position.set(x + q.x, y + q.y, z + q.z); l.rotation.set((rnd() - .2) * 1.6, rnd() * 6.28, (j % 2 ? 1 : -1) * (.5 + rnd() * .7)); l.scale.setScalar(e); g.add(l); } } }
  // a few everyday things, so the room reads as lived in
  dress(root) {
    const p = this.plan, room = p.room, A = room.A, oak = this.tone('#A9804F');
    if (p.island) { const I = p.island, x = I.x + I.used * .5, z = I.z + I.d * .62; const sk = I.items.find(c => c.kind === 'sink'); const X = sk ? I.x + I.used * .2 : x; this.lathe(root, X, 36, z, [[.01, .3], [3, .35], [5.6, 2], [6.6, 3.6], [6.4, 3.6], [5.2, 2.1], [.01, .7]], this.tone('#E9E3D6')); for (const [a, b, c] of [[-2, 0, 0], [1.8, 1, .2], [0, -2.2, .2], [.3, .4, 2]]) { const o = new T3.Mesh(new T3.SphereGeometry(1.6, 20, 14), this.tone('#B9C25A')); o.scale.y = .92; o.position.set(X + a, 38.1 + c, z + b); root.add(o); } }
    if (room.group === 'office') { const seat = p.walls.A && p.walls.A.find(c => c.kind === 'seat'); if (seat) this.rug(root, seat.x, 62, Math.min(A - 20, 84), 64); }
    if (room.group === 'media') this.rug(root, A / 2, 92, Math.min(A - 24, 130), 74);
    if (room.group === 'bath') this.rug(root, p.top ? p.top.x + p.top.w / 2 : A / 2, 38, Math.min(40, A * .5), 22);
  }
  rug(root, x, z, w, d) { const m = this.M.rug || (this.M.rug = std('#D8CFBF', { roughness: 1, envMapIntensity: .3, map: once('rug', () => canvasTex(512, 384, pixels(512, 384, (u, v, o) => { const e = Math.min(u, 1 - u) * 1.4 < .04 || Math.min(v, 1 - v) < .055, l = Math.abs((u * 6 + v * 4) % 1 - .5) < .05 || Math.abs((u * 6 - v * 4 + 40) % 1 - .5) < .05, k = (e || l ? .72 : .95) * (.86 + .2 * NZ[(u * 512 * 3 + v * 384 * 1031) & 65535]); o[0] = 255 * k; o[1] = 250 * k; o[2] = 242 * k; }), 1, 1)) })); if (!this.mats.includes(m)) this.mats.push(m); const b = this.box(root, x - w / 2, .02, z - d / 2, w, .45, d, m, { uv0: 1 }); return b; }
  tone(h) { const k = 't' + h; if (!this.M[k]) { this.M[k] = std(h, { roughness: .55, envMapIntensity: .6 }); this.mats.push(this.M[k]); } return this.M[k]; }
  finOf(c) { if (!c.own) return this.M[c.fin] || this.M.main; const k = 'o' + JSON.stringify(c.own); if (!this.M[k]) { this.M[k] = woodMat(c.own); this.mats.push(this.M[k]); } return this.M[k]; }
  // the toe kick under an appliance takes the color of the base cabinets beside it
  toeOf(c) { const p = this.plan, I = p.island, a = [...Object.values(p.walls), ...(I ? [I.items, I.back] : [])].find(l => l.includes(c)) || p.walls.A, b = a.filter(q => q.kind === 'cab' && !q.y && q.toe && !q.panel && !q.filler).sort((q, k) => Math.abs(q.x + q.w / 2 - c.x) - Math.abs(k.x + k.w / 2 - c.x))[0]; return b ? this.finOf(b) : this.M.main; }
  /* One toe kick skin over all the base cabinets of a wall (Chris, 2026-12-30): no joints where cabinets meet, one color, wall to wall, and on around corners
     and angled walls. RB.skin gives its path; it is cut only where a click should find another cabinet, which can't be seen. */
  skin(g, name) {
    const p = this.plan; for (const r of RB.skin(p, name)) {
      const m = r.like ? this.finOf(r.like) : this.M.main; let u = r.at;
      for (let i = 1; i < r.pts.length; i++) { const [x0, z0] = r.pts[i - 1], [x1, z1, c] = r.pts[i], L = Math.hypot(x1 - x0, z1 - z0); if (L < .01) continue; const nx = (z0 - z1) / L, nz = (x1 - x0) / L, ge = new T3.BufferGeometry(), y = r.h, V = [[x0, 0, z0], [x1, 0, z1], [x1, y, z1], [x0, y, z0]], T = [[0, u], [0, u + L], [y, u + L], [y, u]], at = (n, a, k) => ge.setAttribute(n, new T3.Float32BufferAttribute(a.flat(), k));
        at('position', V, 3); at('normal', V.map(() => [nx, 0, nz]), 3); at('uv', T.map(q => q.map(v => v / 30)), 2); ge.setIndex([0, 1, 2, 0, 2, 3]); const o = new T3.Mesh(ge, m); o.userData.part = !c ? 'body' : c.kind === 'dw' ? c.spot || (name === 'I' ? 'idw' : 'dw') : c.id || c.pid ? 'cab:' + (c.id || c.pid) : c.corner ? 'corner' : 'body'; g.add(o); u += L; }
    }
  }
  cabinet(g, c) {
    const m = this.finOf(c), { w, h } = c, d = c.d + (c.flush ? .78 : 0), z0 = c.z || 0; this.cur = c.id || c.pid ? 'cab:' + (c.id || c.pid) : c.fam === 'H' ? 'hood' : c.fam === 'MAN' ? 'mantel' : c.corner ? 'corner' : 'body'; this.style = (c.own || this.plan.spec[c.fin === 'accent' ? 'accent' : 'finish']).kind === 'panel' ? 1 : c.door || this.plan.spec.door; const q = new T3.Group(); q.position.set(c.x, c.y, z0); g.add(q);
    if (c.fam === 'FS') { this.box(q, 0, 0, 0, w, h, d, m, { long: 1, r: .12 }); this.decor(q, 0, h, w, Math.round(c.x + c.y)); if (RB.shelfLit(this.plan.spec)) this.shelfLight(q, 0, w, h, d, Math.min(16, c.y - 37), 13); else if (this.plan.spec.lightUnder) this.glowUnder(q, 1, w - 1, 0, 8, Math.min(16, c.y - 37)); return; }
    if (c.fam === 'DTP' && c.top) { this.cur = 'counter'; if (!RB.woodTop(this.plan.spec)) { const e = new T3.Group(); e.position.y = h - 36; q.add(e); this.slabM = this.M.counter; this.slab(e, 0, 0, w, d, [], ['', RB.deskOpen(this.plan, c, 1) ? 'e' : '', 'e', RB.deskOpen(this.plan, c, -1) ? 'e' : '']); return; } }
    if (c.fam === 'DTP' || c.fam === 'MAN') { this.box(q, 0, 0, 0, w, h, d + (c.fam === 'MAN' ? this.thick : 0), m, { long: 1, r: .14 }); return; }
    if (c.fam === 'WF') { const n = c.shelfN || 2; for (let i = 0; i < n; i++) { const y = 2 + i * Math.min(14, (h - 10) / Math.max(1, n - 1)); this.box(q, 0, y, 0, w, RB.SHELF, 10, m, { long: 1, r: .12 }); this.decor(q, 0, y + RB.SHELF, w, i + Math.round(c.x)); if (RB.shelfLit(this.plan.spec)) this.shelfLight(q, y, w, RB.SHELF, 10, i ? 11 : 13, 10); else if (this.plan.spec.lightUnder) this.glowUnder(q, 1, w - 1, y, 8, 13); } return; }
    if (c.filler && c.wedge) {                              // where cabinets bend around an angled wall: beveled, back to the corner of the wall
      const l = c.wedge === 'l', D = d + .78, y = c.y ? 0 : c.toe, prism = (D, y0, y1, m) => { const t = D * RB.TAN + (d + .78 - D) * RB.TAN, k = (d + .78 - D) * RB.TAN, s = new T3.Shape(), P = l ? [[-(d + .78) * RB.TAN, 0], [w - .02, 0], [w - .02, D], [-k, D]] : [[.02, 0], [w + (d + .78) * RB.TAN, 0], [w + k, D], [.02, D]]; P.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); const ge = new T3.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); ge.rotateX(-PI / 2); ge.translate(0, y0, 0); const p = ge.attributes.position, n = ge.attributes.normal, u = ge.attributes.uv; for (let i = 0; i < p.count; i++) Math.abs(n.getY(i)) > .5 ? u.setXY(i, p.getX(i) / 30, p.getZ(i) / 30) : u.setXY(i, (Math.abs(n.getZ(i)) > .5 ? p.getX(i) : p.getZ(i)) / 30, p.getY(i) / 30); const b = new T3.Mesh(ge, typeof m === 'string' ? this.M[m] : m); b.userData.part = this.cur; q.add(b); };
      prism(D, y, h, m); if (y) prism(d - 3, 0, y, m); return; }
    if (c.filler) { this.box(q, .02, c.y ? 0 : c.toe, 0, w - .04, h - (c.y ? 0 : c.toe), d + .78, m); return; }
    if (c.bot && !c.corner) this.box(q, c.bot[0] + .02, -.75, 0, c.bot[1] - .04, .74, c.d + .12, m, { long: 1, r: .02 });
    if (c.split) { const [a, b] = c.split; this.box(q, 0, 0, 0, w, a - c.y, d, m); this.box(q, 0, b - c.y, 0, w, h - b + c.y, d, m); return; }
    if (c.panel) { const cut = c.notch ? 4 : 0; if (cut) this.box(q, 0, 0, 0, w, cut, c.notch, m, { long: 1, r: .02 }); if (c.end !== 'door') { this.box(q, 0, cut, 0, w, h - cut, d, m); return; }
      // a door-style panel on the side that shows
      const s = c.side, e = new T3.Group(), toe = c.y || h < 30 ? 0 : 4, P = h > 60 ? [[toe, 50 - toe], [50, h - 50]] : [[toe, h - toe]]; this.box(q, s > 0 ? 0 : .75, cut, 0, w - .75, h - cut, d, m); e.position.set(.75, 0, s > 0 ? d : 0); e.rotation.y = s * PI / 2; q.add(e);
      const st = this.style; if (st === 7) this.style = 3; for (const [y, k] of P) this.front(e, { t: 'door', x: .06, y: y + .06, w: d - .12, h: k - .12, noh: 1 }, 0, m); this.style = st; if (toe && !cut) this.box(e, 0, 0, 0, d, toe, .7, m); return; }
    if (c.fam === 'H') return this.hood(q, c, m);
    if (c.corner) return this.corner(q, c, m);
    if (c.fam === 'BEV') return this.bev(q, 0, w);
    if (c.fam === 'TBV') { const k = RB.bevW(w), s = (w - k) / 2; for (const x of [.02, w - s]) this.box(q, x, 0, 0, s - .02, 34.9, d, m, { long: 1 }); this.box(q, .02, 34.9, 0, w - .04, h - 34.9, d, m); this.bev(q, s, k); c.fronts.forEach(f => this.front(q, f, d, m)); return; }
    const toe = c.fam === 'KD' ? 0 : c.toe, lo = c.legs || toe, op = c.fronts.find(f => f.t === 'open' || f.t === 'wine'), see = op || c.fronts.some(f => f.t === 'glass');
    if (c.legs) { for (const x of [.6, w - 2.6]) for (const z of [1, d - 2.6]) this.box(q, x, 0, z, 2, c.legs, 2, m); } else if (toe) this.box(q, .1, 0, 0, w - .2, toe, c.d - 3, m, { long: 1, r: .02 });
    if (see) {
      const y0 = op ? op.y : c.fronts.filter(f => f.t === 'glass').reduce((a, f) => Math.min(a, f.y), 1e9), n = op ? op.n || 0 : Math.max(1, Math.round((h - y0) / 13) - 1);
      if (y0 > lo + 1) this.box(q, 0, lo, 0, w, y0 - lo, d, m);
      const H2 = h - y0; for (const x of [0, w - .75]) this.box(q, x, y0, 0, .75, H2, d, m); this.box(q, .75, y0, 0, w - 1.5, .75, d, m); this.box(q, .75, h - .75, 0, w - 1.5, .75, d, m); this.box(q, .75, y0, 0, w - 1.5, H2, .5, m);
      for (let i = 0; i <= n; i++) { const y = y0 + (H2 - .75) * i / (n + 1); if (i) this.box(q, .75, y, .5, w - 1.5, .75, d - 1.5, m); if (H2 / (n + 1) > 9 && !(op && op.t === 'wine')) this.decor(q, .75, y + .75, w - 1.5, i + Math.round(c.x)); }
      if (c.lit) this.inLight(q, c, .75, w - 1.5, y0, H2, n, d);
    } else if (c.well) { for (const x of [.02, w - .77]) this.box(q, x, lo, 0, .75, h - lo, d, m); this.box(q, .77, lo, 0, w - 1.54, .75, d, m); this.box(q, .77, lo, d - .75, w - 1.54, h - lo - (c.farm ? 10.6 : 0), .75, m); this.box(q, .77, lo, 0, w - 1.54, h - lo, .5, m); }
    else this.box(q, .02, lo, 0, w - .04, h - lo, d, m);
    c.fronts.forEach(f => this.front(q, f, d, m)); if (c.hood === 'hidden') this.box(q, 2, -.3, 2, w - 4, .35, d - 3, 'steel');
  }
  corner(g, c, m) {                                        // drawn for a left corner and mirrored for a right one
    const R = c.corner === 'r', Wm = c.w, W = Wm - (c.ext || 0), X = (x, w) => R ? Wm - x - w : x, low = c.fam === 'LS', D = low ? 24 : 12, blind = /^BB|^WBC/.test(c.ct || ''), easy = blind || ['LS', 'WER', '3DC'].includes(c.ct), open = c.ct === 'WDO', mm = m.clone(); mm.side = T3.DoubleSide; this.mats.push(mm);
    const outline = (d, w = W) => easy ? [[0, 0], [w + Wm - W, 0], [w + Wm - W, d], [d, d], [d, w], [0, w]] : [[0, 0], [w, 0], [w, d], [d, w], [0, w]];
    const solid = (pts, y, h, mat = mm) => { const sh = new T3.Shape(); pts.forEach(([x, z], i) => sh[i ? 'lineTo' : 'moveTo'](R ? Wm - x : x, z)); const ge = new T3.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 30, uv.getY(i) / 30); ge.rotateX(Math.PI / 2); ge.translate(0, y + h, 0); const o = new T3.Mesh(ge, mat); o.userData.part = this.cur; g.add(o); };
    if (c.bot) solid(outline(12), -.75, .74, m);
    // the doors: two that fold back together at the inside corner, with the handle on the outer edge, or one on the angle
    const doors = (y, h, t) => { const f = { t, y, h, ...(low ? {} : { up: 1 }) }, s = new T3.Group(); g.add(s);
      if (easy) { this.front(g, { ...f, x: X(D + .9, 11), w: 11, hinge: R ? 'l' : 'r', noh: 1 }, D, m); s.position.set(X(D, 0), 0, R ? D + .9 : W - .1); s.rotation.y = R ? -PI / 2 : PI / 2; this.front(s, { ...f, x: 0, w: 11, hinge: R ? 'l' : 'r' }, 0, m); }
      else { const L = Math.hypot(W - D, W - D); s.position.set(R ? 0 : D, 0, R ? D : W); s.rotation.y = R ? -PI / 4 : PI / 4; this.front(s, { ...f, x: .9, w: L - 1.8, hinge: c.hinge || (R ? 'r' : 'l') }, 0, m); } };
    if (blind || c.ct === '3DC') { // fronts on both legs: from and to are measured from the corner
      const s = new T3.Group(); g.add(s); s.position.set(X(D, 0), 0, R ? D : W); s.rotation.y = R ? -PI / 2 : PI / 2; const two = (a, b, a2, b2, f, h1, h2) => { this.front(g, { ...f, x: X(a, b - a), w: b - a, hinge: R ? h2 : h1 }, D, m); this.front(s, { ...f, x: R ? a2 - D : W - b2, w: b2 - a2, hinge: R ? h1 : h2 }, 0, m); };
      if (low) { solid(outline(24), 4, 30.5); solid(outline(21), 0, 4, m); } else solid(outline(12), 0, c.h);
      if (!low) return two(15.1, Wm - .1, 15.1, W - .1, { t: 'door', y: .1, h: c.h - .2, up: 1 }, 'l', 'r');
      if (c.ct === '3DC') { // three V-shaped drawers: the two faces of a front meet in the corner and share one handle
        for (const y of [4.1, 14.2, 24.3]) { const f = { t: 'drawer', y, h: 9.9 }; this.front(g, { ...f, x: X(24.8, 11.1), w: 11.1 }, D, m); this.front(s, { ...f, x: R ? .8 : W - 35.9, w: 11.1, noh: 1 }, 0, m); } return; }
      const fh = c.ct === 'BBFH'; if (!fh) two(25, 35.9, 27.1, 35.9, { t: 'drawer', y: 28.4, h: 5.9 }); return two(25, 35.9, 27.1, 35.9, { t: 'door', y: 4.1, h: fh ? 30.2 : 24.2 }, 'l', 'r');
    }
    if (c.ct === 'DSB') { solid(outline(24), 4, 21); solid(outline(21), 0, 4, m); const [cs, cw, cd] = RB.CSINK, o = new T3.Group(), f = new T3.Group(), k = Math.hypot(12, 12); o.position.set(X(cs, 0), 0, cs); o.rotation.y = R ? -PI / 4 : PI / 4; g.add(o); f.position.set(X(30, 0), 0, 30); f.rotation.y = o.rotation.y; g.add(f);
      this.box(f, -k / 2, 25, -.75, k, 9.5, .75, m); this.box(g, X(35.25, .75), 25, 0, .75, 9.5, 24, m); this.box(g, X(0, 24), 25, 35.25, 24, 9.5, .75, m); this.front(f, { t: 'false', x: -k / 2 + .9, w: k - 1.8, y: 28.4, h: 5.9 }, 0, m); this.front(f, { t: 'door', x: -k / 2 + .9, w: k - 1.8, y: 4.1, h: 24.2, hinge: c.hinge || (R ? 'r' : 'l') }, 0, m);
      this.cur = 'cab:' + c.id; this.bowl(o, 0, -cd / 2, cw, cd, 9, 'steel'); this.faucet(o, 0, 36, -cd / 2 - 2.4); return; }
    if (low) { solid(outline(24), 4, 30.5); solid(outline(21), 0, 4, m); doors(4.1, 30, 'door'); return; }
    const st = c.h > 45, gl = c.mods.includes('GP') ? 'glass' : 'door', see = open ? 0 : gl === 'glass' ? st ? c.h - 18 : 0 : c.h, P = outline(open ? D + .78 : D); if (see) solid(P, 0, see);
    if (see < c.h) { // open, or behind glass: a box with shelves
      const h = c.h - see, k = h > 38 ? 3 : h > 28 ? 2 : h > 16 ? 1 : 0, e = open ? D + .78 : D; solid(P, see, .75); solid(P, c.h - .75, .75); for (let i = 1; i <= k; i++) solid(outline(e - (open ? .3 : 1.4), W - .1), see + h * i / (k + 1), .6); this.box(g, 0, see, 0, W, h, .3, m); this.box(g, X(0, .3), see, 0, .3, h, W, m); this.box(g, X(W - .75, .75), see, 0, .75, h, e, m); this.box(g, X(0, e), see, W - .75, e, h, .75, m);
      if (open) for (let i = 0; i <= k; i++) this.pot(g, X(9, 0), (i ? h * i / (k + 1) + .6 : .75), 9, 2.4, Math.min(8, h / (k + 1) - 3), ['#8A6A4B', '#4D5F55', '#D9CDB8', '#2F3D4C'][i]); }
    if (c.lit && see < c.h) { const h = c.h - see, k = h > 38 ? 3 : h > 28 ? 2 : h > 16 ? 1 : 0, e = open ? D + .78 : D, turn = f => { const o = new T3.Group(); o.position.set(X(0, .32), 0, R ? 0 : W); o.rotation.y = R ? -PI / 2 : PI / 2; g.add(o); f(o); };
      if (c.lit === 'sides') { const l = this.ledStrip(); for (const [x, z] of [[X(W - 1.15, .4), e - 3], [X(e - 3, .4), W - 1.15]]) this.box(g, x, see + 1.2, z, .4, h - 2.4, .4, l, { nocast: 1 }).userData.plain = 1; }
      const lit = o => this.inLight(o, { ...c, corner: 1 }, 1, W - 2, see, h, k, e); lit(g); turn(lit); if (c.lit === 'puck') { const l = this.ledStrip(); this.cyl(g, X(10, 0), c.h - .85, 10, 1.2, .2, 'y', l).userData.plain = 1; } }
    if (open) return; doors(.1, (st ? c.h - 18 : c.h) - .2, st ? 'door' : gl); if (st) doors(c.h - 17.9, 17.7, gl);
  }
  sink(g, c) { const [hx, hz, hw, hd] = this.hole(c); if (c.farm) { this.box(g, c.x + .6, 25.6, 24.2, c.w - 1.2, 10.5, 2.8, 'white', { r: .55 }); this.bowl(g, hx + hw / 2, hz, hw, 24.2 - hz, 9, 'white', 35.8); } else this.bowl(g, hx + hw / 2, hz, hw, hd, 9, 'steel'); this.faucet(g, c.x + c.w / 2, 36, 2.4); }
  hood(g, c, m) {
    const { w, h, d } = c; const H = c.hood;
    if (H === 'boxflat') { this.box(g, 0, 0, 0, w, h, d, m, { r: .1 }); this.box(g, -.4, 0, 0, w + .8, 4.5, d + .6, m, { long: 1, r: .1 }); return; }
    if (H === 'shiplap') { this.box(g, .3, 0, 0, w - .6, h, d - .8, m); const n = Math.max(3, Math.round((h - 5) / 6)), k = (h - 5) / n; for (let i = 0; i < n; i++) this.box(g, 0, 5 + i * k + .07, 0, w, k - .14, d, m, { long: 1, r: .05 }); this.box(g, -.5, 0, 0, w + 1, 5, d + .8, m, { long: 1, r: .1 }); return; }
    if (H === 'mantel') { this.box(g, 3, 9, 0, w - 6, h - 9, d - 6, m); this.front(g, { t: 'door', x: 4, y: 10.5, w: w - 8, h: h - 12, noh: 1 }, d - 6, m); this.box(g, 0, 4.4, 0, w, 3.6, d, m, { long: 1, r: .12 }); this.box(g, -1.2, 8, 0, w + 2.4, 1.3, d + 1.4, m, { long: 1, r: .25 }); this.box(g, 1, 0, 0, w - 2, 4.4, d - 2, m, { long: 1 });
      for (const x of [.6, w - 4.1]) { const S = new T3.Shape([[0, 0], [d - 3, 0], [d - 3, -1.4], [d * .52, -3.2], [d * .3, -7], [d * .2, -10], [0, -10.5]].map(q => new T3.Vector2(...q))), ge = new T3.ExtrudeGeometry(S, { depth: 3.5, bevelEnabled: false }), u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 30, u.getY(i) / 30); ge.rotateY(-PI / 2); ge.translate(x + 3.5, .1, 0); const o = new T3.Mesh(ge, m); o.userData.part = this.cur; g.add(o); } return; }
    if (H === 'box') { this.box(g, 0, 0, 0, w, h, d - 1, m); this.front(g, { t: 'door', x: 1, y: 5, w: w - 2, h: h - 6, noh: 1 }, d - 1, m); this.box(g, -.4, 0, 0, w + .8, 4.5, d + .6, m, { long: 1 }); return; }
    const n = c.hood === 'curved' ? 14 : 1, P = [], U = [], I = [], prof = t => c.hood === 'curved' ? 1 - .42 * Math.sin(t * Math.PI / 2) : 1 - .4 * t;
    for (let i = 0; i <= n; i++) { const t = i / n, k = prof(t), y = 5 + (h - 5) * t, W = w * k / 2, D = 9 + (d - 9) * (1 - (1 - k) * 1.9); for (const [x, z, u] of [[-W, 0, 0], [-W, D, D / 30], [-W, D, 0], [W, D, 2 * W / 30], [W, D, 0], [W, 0, D / 30]]) { P.push(w / 2 + x, y, z); U.push(u, y / 30); } if (i) { const b = (i - 1) * 6, a = i * 6; for (const j of [0, 2, 4]) I.push(b + j, b + j + 1, a + j + 1, b + j, a + j + 1, a + j); } }
    const ge = new T3.BufferGeometry(); ge.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); ge.setIndex(I); ge.computeVertexNormals(); { const o = new T3.Mesh(ge, m); o.userData.part = this.cur; g.add(o); } if (c.hood === 'band') { const a = this.M[c.fin === 'accent' ? 'main' : 'accent']; this.box(g, -.35, 0, 0, w + .7, 5.2, d + .5, a, { long: 1, r: .1 }); } else this.box(g, 0, 0, 0, w, 5, d, m, { long: 1, r: .1 });
  }
  hoodx(g, c) {                                            // hoods that are not cabinets
    const { w, h, d } = c, x = c.x; this.cur = 'hood'; if (c.hood === 'steel') { this.box(g, x, c.y, 0, w, 2.2, d, 'steel', { r: .15 }); const P = [], I = [], a = 5.5, b = 11, y0 = c.y + 2.2, y1 = c.y + 11; for (const [X, Y, Z] of [[x, y0, 0], [x, y0, d], [x + w, y0, d], [x + w, y0, 0], [x + w / 2 - a, y1, 0], [x + w / 2 - a, y1, b], [x + w / 2 + a, y1, b], [x + w / 2 + a, y1, 0]]) P.push([X, Y, Z]); const V = [], tri = (...q) => q.forEach(k => V.push(...P[k])); for (const k of [0, 1, 2]) tri(k, k + 1, k + 5, k, k + 5, k + 4); const ge = new T3.BufferGeometry(); ge.setAttribute('position', new T3.Float32BufferAttribute(V, 3)); ge.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); ge.computeVertexNormals(); const o = new T3.Mesh(ge, this.M.steel); o.userData.part = 'hood'; g.add(o); this.box(g, x + w / 2 - a, y1, 0, 2 * a, h - 11, b, 'steel'); return; }
    const m = this.surf('plaster', this.plan.spec.wallColor || this.plan.room.wallColor); this.hood({ add: o => { o.position.x += x; o.position.y += c.y; g.add(o); } }, { w, h, d, hood: 'curved' }, m);
  }
  faucet(g, x, y, z, dir = 1) { this.cyl(g, x, y + 5, z, .5, 10, 'y', 'metal'); const t = new T3.Mesh(new T3.TorusGeometry(3, .42, 10, 20, Math.PI), this.M.metal); t.position.set(x, y + 10, z + 3 * dir); t.rotation.y = Math.PI / 2; g.add(t); this.cyl(g, x, y + 8.8, z + 6 * dir, .42, 2.4, 'y', 'metal'); this.cyl(g, x, y + .2, z, 1.05, .4, 'y', 'metal'); this.cyl(g, x + 1.6, y + 3, z, .22, 2.6, 'x', 'metal'); }
  // z is the back edge; the bowl hangs under the counter opening
  bowl(g, x, z, w, d, dp, m, y = 34.6) { const X = x - w / 2, t = .35; this.box(g, X - t, y - dp, z - t, w + 2 * t, t, d + 2 * t, m); for (const a of [X - t, X + w]) this.box(g, a, y - dp, z - t, t, dp, d + 2 * t, m); for (const a of [z - t, z + d]) this.box(g, X - t, y - dp, a, w + 2 * t, dp, t, m); this.cyl(g, x, y - dp + t + .05, z + d * .4, 1.7, .12, 'y', 'metal'); }
  oval(g, x, z, w, d) { const o = this.lathe(g, x, 34.7, z + d / 2, [[1, 0], [.99, -1.2], [.86, -3.4], [.5, -4.9], [.01, -5.2]], 'white', 48); o.scale.set(w / 2 + .15, 1, d / 2 + .15); this.cyl(g, x, 29.7, z + d / 2, 1, .2, 'y', 'metal'); }
  // remember where solid things are, in room coordinates
  block(name, c) { const w = c.w, d = (c.z || 0) + (c.d || 0); if (!w || !d || !['cab', 'range', 'fridge', 'dw', 'wd', 'chimney', 'hoodx', 'otr'].includes(c.kind)) return; const { A, B, cl = 0, cr = 0 } = this.plan.room, x = c.kind === 'chimney' ? c.x - w / 2 : c.x, y = c.y || 0, h = c.h || 36, y1 = y + h; if (name === 'D' || name === 'E') { const f = Math.SQRT1_2, l = name === 'D', n = Math.max(1, Math.ceil(w / 6)), e = w / n; for (let i = 0; i < n; i++) for (let z = 0; z < d; z += 6) { const s = x + e * (i + .5), v = Math.min(z + 3, d - 1), X = l ? -cl + f * s + f * v : A + f * s - f * v, Z = l ? cl - f * s + f * v : f * s + f * v; this.solids.push([X - 4, y, Z - 4, X + 4, y1, Z + 4]); } return; } this.solids.push(name === 'B' ? [-cl, y, cl + B - x - w, d + 1 - cl, y1, cl + B - x] : name === 'C' ? [A + cr - d - 1, y, cr + x, A + cr, y1, cr + x + w] : [x, y, 0, x + w, y1, d + 1]); }
  wells(items) { for (const s of items) if (s.kind === 'sink' || s.kind === 'basin') { const a = s.kind === 'sink' ? s.x + 1 : s.x - 8, b = s.kind === 'sink' ? s.x + s.w - 1 : s.x + 8; for (const c of items) if (c.kind === 'cab' && c.y + c.h < 36 && c.x < b && c.x + c.w > a) { c.well = 1; if (s.farm) c.farm = 1; } } }
  hole(c) { return RB.sinkHole(c); }
  wall(g, items, name) {
    const p = this.plan, room = p.room, group = room.group; this.wells(items);
    for (const c of items) {
      this.cur = { sink: 'sink', basin: 'sink', dw: c.spot || 'dw', range: 'range', cooktop: 'range', rangetop: 'range', otr: 'micro', fridge: 'fridge', wd: 'wd', mirror: 'mirror', tv: 'tv', fire: 'fire', chimney: 'surround', seat: 'seat' }[c.kind] || ''; this.block(name, c);
      if (c.kind === 'cab') this.cabinet(g, c); else if (c.kind === 'hoodx') this.hoodx(g, c);
      else if (c.kind === 'range') this.range(g, c); else if (c.kind === 'cooktop') this.cooktop(g, c); else if (c.kind === 'rangetop') this.rangetop(g, c); else if (c.kind === 'otr') this.otr(g, c);
      else if (c.kind === 'dw') this.washer(g, c);
      else if (c.kind === 'wd') this.laundry(g, c);
      else if (c.kind === 'fridge') this.fridge(g, c);
      else if (c.kind === 'sink') this.sink(g, c);
      else if (c.kind === 'basin') { const [hx, hz, hw, hd] = this.hole(c); if (c.shape === 'rect') this.bowl(g, c.x, hz, hw, hd, 5.6, 'white'); else this.oval(g, c.x, hz, hw, hd); this.faucet(g, c.x, 36, 3); }
      else if (c.kind === 'mirror') { if (c.round && c.w >= 24) { const r = Math.min(c.w / 2, 16); this.cyl(g, c.x, 62, .5, r + .7, 1, 'z', 'metal'); this.glassy(this.cyl(g, c.x, 62, .8, r, .8, 'z', 'mirror')); } else { this.box(g, c.x - c.w / 2, c.y, 0, c.w, c.h, .9, 'metal'); this.glassy(this.box(g, c.x - c.w / 2 + .7, c.y + .7, .8, c.w - 1.4, c.h - 1.4, .4, 'mirror')); } this.box(g, c.x - 9, 80.5, 0, 18, 1.2, 1.6, 'metal'); for (const s of [-6, 0, 6]) { this.cyl(g, c.x + s, 78.6, 3, 1.5, 4, 'y', 'warm', 1.1).userData.plain = 1; } }
      else if (c.kind === 'seat') { const f = this.tone('#CDBFA8'), z = 40; this.box(g, c.x - 10, 17, z - 9, 20, 3.4, 19, f, { r: 1.3 }); this.box(g, c.x - 9.5, 22, z + 8, 19, 17, 3, f, { r: 1.2 }); this.box(g, c.x - 1.2, 16.5, z + 10.6, 2.4, 14, .7, 'dark', { r: .2 }); this.cyl(g, c.x, 9, z, .9, 15, 'y', 'dark'); this.cyl(g, c.x, 1.2, z, 11, 1.4, 'y', 'dark', 4); this.box(g, c.x - 12, 33, 5, 24, 13.6, .9, 'black', { r: .2 }); this.box(g, c.x - 7, 30.05, 13, 14, .5, 5, this.tone('#E8E6E1'), { r: .2 }); this.box(g, c.x - 1, 30, 5, 2, 4, 1, 'dark'); this.box(g, c.x - 5, 30, 4, 10, .5, 6, 'dark'); }
      else if (c.kind === 'tv') { const z = (c.z || 0) + (c.z || p.back ? this.thick : 0); this.box(g, c.x - c.w / 2, c.y, z + .4, c.w, c.h, 1.8, 'dark', { r: .2 }); this.box(g, c.x - c.w / 2 + .5, c.y + .5, z + 2.1, c.w - 1, c.h - 1, .2, 'black'); }
      else if (c.kind === 'chimney') this.chimney(g, c, items.find(q => q.kind === 'fire'));
      else if (c.kind === 'fire') { const X = c.x - c.w / 2, zf = c.z + this.thick, t = canvasTex(1024, 256, (x, w, h) => { x.fillStyle = '#0a0807'; x.fillRect(0, 0, w, h); const n = Math.round(c.w * 1.1); for (let i = 0; i < n; i++) { const X = rnd() * w, H = 40 + rnd() * 150, q = x.createLinearGradient(0, h, 0, h - H), b = 10 + rnd() * 12; q.addColorStop(0, 'rgba(255,205,110,.9)'); q.addColorStop(.35, 'rgba(250,140,40,.6)'); q.addColorStop(1, 'rgba(200,50,10,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(X - b, h); x.quadraticCurveTo(X - b, h - H * .4, X + (rnd() - .5) * 14, h - H); x.quadraticCurveTo(X + b, h - H * .4, X + b, h); x.fill(); } }, 1, 1), m = new T3.MeshBasicMaterial({ map: t, color: new T3.Color(2, 1.8, 1.6) }); this.mats.push(m); this.fireX = { x: c.x, y: c.y + 1, w: c.w - 6, z: zf };
        for (const [a, b, w, h] of [[X, c.y, c.w, 1.2], [X, c.y + c.h - 1.2, c.w, 1.2], [X, c.y, 1.2, c.h], [X + c.w - 1.2, c.y, 1.2, c.h]]) this.box(g, a, b, c.z - 7, w, h, 7 + this.thick + .35, 'dark'); this.box(g, X, c.y, c.z - 7.2, c.w, c.h, .2, 'iron'); this.plane(g, c.w - 2.4, c.h * .72, c.x, c.y + 1.8 + c.h * .36, c.z - 5, m).userData.plain = 1; for (let i = 0; i < c.w / 2.2; i++) { const o = new T3.Mesh(new T3.IcosahedronGeometry(.7 + rnd() * .7, 0), rnd() < .3 ? this.M.warm : this.tone('#5F5A55')); o.userData.part = 'fire'; o.position.set(X + 2 + rnd() * (c.w - 4), c.y + 1.8, c.z - 4.2 + rnd() * 2.6); o.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(o); } }
    }
    this.skin(g, name);
    if (p.back && this.kind !== 'paint') { this.cur = 'surround'; this.clad(g, p.back.x, p.back.y, p.back.w, p.back.y1 - p.back.y, 0, []); }
    if (RB.kit(group)) { this.tops(g, items, name); this.lights(g, name); }
    if (group === 'bath') { this.cur = 'splash'; const t = p.top; this.slab(g, t.x - .4, 0, t.w + .8, t.d, items.filter(c => c.kind === 'basin').map(c => this.hole(c)), ['', t.x + t.w < room.A - 1 ? 'e' : '', 'e', t.x > 1 ? 'e' : '']); this.seams(g, name); if (p.spec.splash.kind !== 'none') { const y = p.spec.splash.kind === 'slab' ? 4 : 0; if (y) this.box(g, t.x, 36, 0, t.w, y, .75, 'stone', { s: 60 }); else { const q = room.wins.A, a = q && q.center - q.w / 2 - q.m, b = q && q.center + q.w / 2 + q.m, T = RB.shelfSpans(items).length ? room.ceiling : 84, e = q && Math.max(36, q.y - q.mb), f = q && Math.min(T, q.y + q.h + q.m); for (const [x0, x1, y0, y1] of q ? [[0, a, 36, T], [b, room.A, 36, T], [a, b, 36, e], [a, b, f, T]] : [[0, room.A, 36, T]]) if (x1 - x0 > .2 && y1 - y0 > .2) this.box(g, x0, y0, 0, x1 - x0, y1 - y0, .3, this.splashMat(x1 - x0, y1 - y0), { uv0: 1, nocast: 1 }); } } }
    if (p.crown) this.crown(g, items, name);
  }
  crown(g, items, name) {                                    // the chosen profile, mitered around each run of cabinets
    const K = this.plan.crown, P0 = RB.CROWNS[K.code][3], prof = [...P0, [-1.5, P0[P0.length - 1][1]]]; this.cur = 'crown'; this.follow(g, name, 'crown', prof, K.y); if (K.rise) this.follow(g, name, 'crown', [[0, 0], [0, K.rise]], K.base);
    for (const q of K.more || []) { this.follow(g, name, 'crown', prof, q.y, q.base); if (q.rise) this.follow(g, name, 'crown', [[0, 0], [0, q.rise]], q.base, q.base); }      // over a cabinet that stands on a tall one
  }
  follow(g, name, what, prof, y, base) { for (const P of RB.trim(this.plan, name, what, base)) for (let i = 0; i + 1 < P.length;) { const m = this.finOf(P[i][4]); let j = i + 1; while (j + 1 < P.length && this.finOf(P[j][4]) === m) j++; this.sweep(g, P.slice(i, j + 1), prof, y, m); i = j; } }
  sweep(g, path, prof, y, m) {
    const V = [], N = [], U = []; let run = 0;
    for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, ox = -tz, oz = tx; let pl = 0;
      for (let j = 0; j + 1 < prof.length; j++) { const [o1, u1] = prof[j], [o2, u2] = prof[j + 1], s = Math.hypot(o2 - o1, u2 - u1), no = (u2 - u1) / s, nu = -(o2 - o1) / s, sm = prof.smooth || (prof.smooth = smoothProf(prof)), at = (q, o, u) => [q[0] + q[2] * o, y + u, q[1] + q[3] * o], A = at(a, o1, u1), B = at(b, o1, u1), C = at(b, o2, u2), D = at(a, o2, u2), nn = q => [ox * q[0], q[1], oz * q[0]], n1 = nn(sm[j][0]), n2 = nn(sm[j][1]); for (const [p, uu, vv, n] of [[A, pl, run, n1], [B, pl, run + len, n1], [C, pl + s, run + len, n2], [A, pl, run, n1], [C, pl + s, run + len, n2], [D, pl + s, run, n2]]) { V.push(...p); N.push(...n); U.push(uu / 30, vv / 30); } pl += s; } run += len; }
    const ge = new T3.BufferGeometry(); ge.setAttribute('position', new T3.Float32BufferAttribute(V, 3)); ge.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); ge.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); const o = new T3.Mesh(ge, m); o.userData.part = this.cur; g.add(o);
  }
  // ---------- feature walls
  get kind() { const q = this.plan.spec.surround; return q ? q.kind : 'paint'; }
  get thick() { return { stack: 1.5, stone: 1.3, shiplap: .8, plaster: .3, tile: .5, paint: 0 }[this.kind] || 0; }
  // Venetian plaster in ten finishes, 160 inches to a side, mirrored where it repeats so no seam shows
  plasterMat(color, style) {
    const k = 'pl' + style + color; if (this.M[k]) return this.M[k]; const K = rgb(color), dark = K[0] + K[1] + K[2] < 260, tr = (u, v, a, b) => fbm(u * a + 2.4 * fbm(u * a * .8 + 3, v * b * .8, 3), v * b + 2.4 * fbm(u * a * .7, v * b * .7 + 5, 3), 4) - .47, grain = (u, v) => NZ[(u * 997 * 7 + (v * 1009 | 0) * 6151) & 65535] - .5;
    const X = {   // brightness, bump (0 to 1), roughness, shine, metal, bump scale
      marmorino: [(u, v) => 1 + .5 * tr(u, v, 7, 9), (u, v) => .5 + tr(u, v, 16, 20), .55, .7, 0, .05], grassello: [(u, v) => 1 + .55 * tr(u, v, 4, 5), null, .13, 1.15, 0, 0], tadelakt: [(u, v) => 1 + .24 * tr(u, v, 5, 5), (u, v) => fbm(u * 9, v * 9, 2), .34, .95, 0, .5],
      travertino: [(u, v) => { const q = fbm(u * 26, v * 150, 3); return (1 + .3 * tr(u, v, 3, 12) + .1 * fbm(u * 5, v * 90, 2) - .05) * (q > .62 ? Math.max(.74, .9 - (q - .62) * 2) : 1); }, (u, v) => fbm(u * 26, v * 150, 3) > .62 ? .1 : .7 + .3 * fbm(u * 60, v * 60, 2), .82, .5, 0, .35], intonachino: [(u, v) => 1 + .1 * tr(u, v, 6, 6) + .16 * grain(u, v), (u, v) => .5 + grain(u, v), .98, .35, 0, .16],
      metallic: [(u, v) => 1 + .6 * tr(u, v, 9, 6), (u, v) => .5 + tr(u, v, 14, 10), .36, 1.5, .72, .05], concrete: [(u, v) => (1 + .5 * tr(u, v, 5, 5) + .05 * grain(u, v)) * (Math.abs(u * 4 % 1 - .5) > .4965 || Math.abs(v * 4 % 1 - .5) > .4965 ? .78 : 1), (u, v) => .6 + .3 * grain(u, v), .86, .45, 0, .08],
      scagliola: [(u, v) => { const a = Math.abs(fbm(u * 7 + 3 * fbm(u * 5, v * 5, 4), v * 9 + 3 * fbm(u * 5 + 7, v * 5, 4), 4) - .47); return (1 + .3 * tr(u, v, 4, 4)) * (a < .012 ? (dark ? 1.7 : .6) : a < .03 ? (dark ? 1.25 : .86) : 1); }, null, .16, 1.1, 0, 0], velvet: [(u, v) => 1 + .09 * tr(u, v, 5, 5), (u, v) => .5 + .5 * grain(u, v), .95, .4, 0, .04], pearl: [(u, v) => 1 + .3 * tr(u, v, 18, 5), (u, v) => .5 + tr(u, v, 40, 8), .4, 1.25, .28, .06]
    }[style] || null; if (!X) return this.plasterMat(color, 'marmorino'); const wrap = t => { t.wrapS = t.wrapT = T3.MirroredRepeatWrapping; return t; };
    const map = once(k, () => wrap(canvasTex(768, 768, pixels(768, 768, (u, v, o) => { const q = X[0](u, v); for (let j = 0; j < 3; j++) o[j] = Math.min(255, K[j] * q); }), 1, 1))), bump = X[1] && once('plb' + style, () => grey(wrap(canvasTex(512, 512, pixels(512, 512, (u, v, o) => { o[0] = o[1] = o[2] = 255 * Math.max(0, Math.min(1, X[1](u, v))); }), 1, 1))));
    const m = this.M[k] = new T3.MeshStandardMaterial({ map, roughness: X[2], envMapIntensity: X[3], metalness: X[4], ...(bump && { bumpMap: bump, bumpScale: X[5] }) }); this.mats.push(m); return m;
  }
  surf(kind, color) {
    if (kind === 'plaster') return this.plasterMat(color, (this.plan.spec.surround || {}).style || 'marmorino'); const k = 'sf' + kind + color; if (this.M[k]) return this.M[k]; const K = rgb(color); let m; const px = (f, n = 512) => once(k, () => canvasTex(n, n, pixels(n, n, (u, v, o) => { const q = f(u, v); for (let j = 0; j < 3; j++) o[j] = K[j] * q; }), 1, 1)), gr = once('grit', () => grey(canvasTex(512, 512, pixels(512, 512, (u, v, o) => { o[0] = o[1] = o[2] = 255 * (.2 + .75 * fbm(u * 26, v * 26, 5)); }), 1, 1)));
    if (kind === 'stack' || kind === 'stone') m = new T3.MeshStandardMaterial({ roughness: .88, envMapIntensity: .5, map: px((u, v) => .66 + .5 * fbm(u * 5, v * 5, 3) + .3 * (fbm(u * 40, v * 60, 3) - .45)), bumpMap: gr, bumpScale: .35 });
    else if (kind === 'tile') { const q = RB.SURROUND.tile[1].find(e => e[1] === color); m = new T3.MeshPhysicalMaterial({ roughness: .3, envMapIntensity: .8, map: once(k, () => stone(color, !!(q && q[2]))) }); }
    else { const q = RB.SURROUND.shiplap[1].find(e => e[1] === color), t = q && q[2]; m = new T3.MeshStandardMaterial({ roughness: .5, envMapIntensity: .7, color: lin(color), map: tex(t ? 'lum-' + t : 'lum-paint') }); }
    this.M[k] = m; this.mats.push(m); return m;
  }
  clad(g, x, y, w, h, z, holes, deep = .3) {
    const kind = this.kind; if (kind === 'paint') return; const m = this.surf(kind, this.plan.spec.surround.color), S = { stack: 60, stone: 70, shiplap: 30, plaster: 160, tile: 60 }[kind];
    const piece = (a, b, c, d, t, o = {}) => { let L = [[a, b, a + c, b + d]]; for (const [hx, hy, hw, hh] of holes) L = L.flatMap(q => { if (q[2] <= hx || q[0] >= hx + hw || q[3] <= hy || q[1] >= hy + hh) return [q]; const r = []; if (q[0] < hx) r.push([q[0], q[1], hx, q[3]]); if (q[2] > hx + hw) r.push([hx + hw, q[1], q[2], q[3]]); const l = Math.max(q[0], hx), e = Math.min(q[2], hx + hw); if (q[1] < hy) r.push([l, q[1], e, hy]); if (q[3] > hy + hh) r.push([l, hy + hh, e, q[3]]); return r; }); const du = kind === 'plaster' ? 0 : rnd() * 7, dv = kind === 'plaster' ? 0 : rnd() * 7; for (const q of L) if (q[2] - q[0] > .15 && q[3] - q[1] > .15) this.box(g, q[0], q[1], z, q[2] - q[0], q[3] - q[1], t, m, { s: S, du: du || 1e-9, dv, ...o }); };
    if (kind === 'plaster') { // one skin, with the fireplace cut out of it
      const sh = new T3.Shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(q => new T3.Vector2(...q))); for (const [a, b, c, d] of holes) sh.holes.push(new T3.Path([[a, b], [a, b + d], [a + c, b + d], [a + c, b]].map(q => new T3.Vector2(...q))));
      const ge = new T3.ExtrudeGeometry(sh, { depth: deep, bevelEnabled: false }), p = ge.attributes.position, u = ge.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + p.getZ(i)) / 160, p.getY(i) / 160); const o = new T3.Mesh(ge, m); o.position.z = z; o.castShadow = o.receiveShadow = true; o.userData.part = this.cur; g.add(o); return;
    } const X1 = x + w, Y1 = y + h; let b = y, i = 0;
    if (kind !== 'stack') { const j = this.tone(kind === 'stone' ? '#8C8275' : kind === 'tile' ? '#8E8A82' : '#2B2724'), q = holes[0]; for (const [a, b2, c2, d2] of q ? [[x, y, q[0] - x, h], [q[0] + q[2], y, X1 - q[0] - q[2], h], [q[0], y, q[2], q[1] - y], [q[0], q[1] + q[3], q[2], Y1 - q[1] - q[3]]] : [[x, y, w, h]]) this.box(g, a, b2, z, c2, d2, .02, j); } // joints
    const sd = this.plan.spec.surround, bw = sd.board || 6; if (kind === 'shiplap' && sd.dir === 'v') { for (let a = x; a < X1 - .2; a += bw) piece(a, y, Math.min(bw, X1 - a) - .14, h, .75, { r: .06 }); return; }
    while (b < Y1 - .2) {
      const rh = Math.min(Y1 - b, kind === 'stack' ? 1.5 + rnd() * 1.6 : kind === 'stone' ? 4.5 + rnd() * 4.5 : kind === 'shiplap' ? bw : 24); let a = x - (kind === 'tile' ? (i % 2) * 24 : kind === 'stack' ? rnd() * 8 : kind === 'stone' ? rnd() * 7 : 0);
      while (a < X1 - .1) { let c = kind === 'stack' ? 6 + rnd() * 13 : kind === 'stone' ? 7 + rnd() * 12 : kind === 'shiplap' ? w : 48; const a0 = Math.max(a, x), a1 = Math.min(a + c, X1), gap = { stack: .04, stone: .32, shiplap: 0, tile: .1 }[kind]; if (a1 - a0 > .5) { if (kind === 'shiplap') piece(a0, b, a1 - a0, rh - .14, .75, { long: 1, r: .06 }); else if (kind === 'stone' && rh > 7 && rnd() < .35) { piece(a0, b, a1 - a0 - gap, rh * .45, .8 + rnd() * .5, { r: .3 }); piece(a0, b + rh * .45 + gap, a1 - a0 - gap, rh * .55 - 2 * gap, .8 + rnd() * .5, { r: .3 }); } else piece(a0, b, a1 - a0 - gap, rh - gap, kind === 'stack' ? .35 + rnd() * 1.1 : kind === 'stone' ? .8 + rnd() * .5 : .5, kind === 'stone' ? { r: .3 } : kind === 'tile' ? { r: .04 } : {}); } a += c; }
      b += rh; i++;
    }
  }
  chimney(g, c, f) {
    const x = c.x - c.w / 2, t = this.thick, m = this.kind === 'paint' ? 'wall' : this.kind === 'plaster' ? this.surf('plaster', this.plan.spec.surround.color) : this.tone('#8A8176'), hole = f ? [f.x - f.w / 2, f.y, f.w, f.h] : null, o = { s: 90, nocast: 0 }; if (this.kind === 'plaster') return this.clad(g, x, 0, c.w, c.h, 0, hole ? [hole] : [], c.d + .3);
    if (!hole) this.box(g, x, 0, 0, c.w, c.h, c.d, m, o); else { const [a, b, w, h] = hole; this.box(g, x, 0, 0, a - x, c.h, c.d, m, o); this.box(g, a + w, 0, 0, x + c.w - a - w, c.h, c.d, m, o); this.box(g, a, 0, 0, w, b, c.d, m, o); this.box(g, a, b + h, 0, w, c.h - b - h, c.d, m, o); }
    this.clad(g, x - (t > .4 ? t : 0), 0, c.w + (t > .4 ? 2 * t : 0), c.h, c.d, hole ? [hole] : []);
    for (const [px, pz, ry] of [[x, 0, -PI / 2], [x + c.w, c.d, PI / 2]]) { const q = new T3.Group(); q.position.set(px, 0, pz); q.rotation.y = ry; g.add(q); this.clad(q, 0, 0, c.d, c.h, 0, []); }
  }
  splashMat(w, h) {
    const s = this.plan.spec.splash, c = s.color; let m; const q = s.kind === 'slab' && RB.STONES.find(e => e[3] && e[1].toLowerCase() === c.toLowerCase());
    if (q && c.toLowerCase() !== this.plan.spec.counter.color.toLowerCase()) { m = this.M['sp' + q[3]] || (this.M['sp' + q[3]] = this.stoneMat({ look: q[0] })); if (!this.mats.includes(m)) this.mats.push(m); return m; }
    if (s.kind === 'slab') { m = this.M.stone; if (c.toLowerCase() !== this.plan.spec.counter.color.toLowerCase()) { m = std(c, { roughness: .35 }); this.mats.push(m); } return m; }
    const K = rgb(c), T = Array.from({ length: 32 }, () => [.94 + rnd() * .1, rnd() - .5, rnd() - .5]), at = (u, v) => { const r = v * 8 | 0, a = u * 4 + (r % 2) * .5, e = Math.min(a % 1 * 4, 4 - a % 1 * 4, v * 8 % 1 * 2, 2 - v * 8 % 1 * 2); return [T[(r * 4 + (a | 0) % 4) % 32], e, a % 1, v * 8 % 1]; }, R = [w / 32, h / 24];
    m = new T3.MeshPhysicalMaterial({ roughness: .14, envMapIntensity: 1, bumpScale: .12, map: once('t' + c, () => canvasTex(512, 384, pixels(512, 384, (u, v, o) => { const [t, e] = at(u, v), k = e < .05 ? .8 : t[0] + (fbm(u * 20, v * 20, 2) - .37) * .08; for (let j = 0; j < 3; j++) o[j] = K[j] * k; }), 1, 1), ...R), bumpMap: once('tb', () => grey(canvasTex(512, 384, pixels(512, 384, (u, v, o) => { const [t, e, a, b] = at(u, v); o[0] = o[1] = o[2] = e < .05 ? 60 : 130 + 60 * Math.min(1, (e - .05) / .12) + t[1] * 30 * (a - .5) + t[2] * 22 * (b - .5) + 14 * noise(u * 40, v * 30); }), 1, 1)), ...R) }); this.mats.push(m); return m;
  }
  glassy(o) { o.userData.keep = 1; if (this.planes.mirror) this.planes.mirror.hide.push(o); else this.shiny(this.M.mirror, 'mirror', .002, 1, { n: new T3.Vector3(0, 0, 1), d: 1.2, hide: [o] }); }
  clutter(g, items, runs, name) { // on the counter, clear of the sink and range
    if (name !== 'A') return; const no = (p => ['l', 'r'].filter(k => RB.sinkCorner(p, k)).map(k => k === 'l' ? [0, 38] : [p.room.A - 38, p.room.A]))(this.plan).concat(items.filter(c => ['sink', 'range', 'cooktop', 'rangetop'].includes(c.kind)).map(c => [c.x - 4, c.x + c.w + 4])), free = (x, w) => runs.some(([a, b]) => x - w > a + 1 && x + w < b - 1) && !no.some(([a, b]) => x + w > a && x - w < b), put = (w, list, f) => { const x = list.find(q => free(q, w)); if (x !== undefined) { no.push([x - w - 3, x + w + 3]); f(x); } };
    const R = items.find(c => ['range', 'cooktop', 'rangetop'].includes(c.kind)), S = items.find(c => c.kind === 'sink'), near = (c, d) => c ? [c.x + c.w + d, c.x - d, c.x + c.w + d + 6, c.x - d - 6] : runs.map(([a]) => a + d), wood = this.tone('#B0865A');
    put(7, near(R, 13), x => { for (const [a, w, h, t] of [[-6, 11, 15, .12], [-1, 9, 12, .17]]) { const b = this.box(g, x + a, 0, 0, w, h, .8, wood, { r: .3 }); b.position.set(x + a + w / 2, 36.1 + h / 2, 2 + (a > -3 ? 1.4 : 0)); b.rotation.x = -t; } });
    put(3, near(R, 6), x => { this.lathe(g, x, 36, 8, [[.01, .1], [2.2, .1], [2.4, 3], [2.4, 6], [2.15, 6], [2.1, 1]], this.tone('#EDE8DD')); for (let i = 0; i < 4; i++) { const u = this.cyl(g, x + (i - 1.5) * .8, 43.5, 8 + (i % 2 - .5), .22, 9, 'y', wood); u.rotation.z = (1.5 - i) * .12; } });
    put(5, near(S, 11), x => { this.pot(g, x, 36, 9, 3, 8, '#DAD2C3'); this.leaves(g, x, 43, 9, this.plan.walls.A.some(c => ['WDO', 'WDG'].includes(c.ct)) ? 7 : 13, 7); });
  }
  // ---------- appliances. pan: covered with a matching cabinet front
  finA(c) { return this.M[c.fin] || this.M.main; }
  washer(g, c) {
    this.box(g, c.x + .1, 4, 0, 23.8, 30.4, 23.6, this.tone('#55585A')); this.box(g, c.x + .1, 0, 0, 23.8, 4, 21, this.toeOf(c), { long: 1, r: .02 }); const P = c.two ? [[4.2, 14.9], [19.3, 14.9]] : [[4.2, 30]];
    for (const [y, h] of P) { if (c.pan) { this.panelDoor(g, c.x + .1, y, 23.8, h, 23.9, this.finA(c), 'top'); continue; } this.box(g, c.x + .15, y, 23.6, 23.7, h, 1.3, 'steel', { r: .25 }); const u = y + h - 3; this.cyl(g, c.x + 12, u, 26.8, .42, 20, 'x', 'steel'); for (const s of [-9, 9]) this.cyl(g, c.x + 12 + s, u, 25.8, .3, 2, 'z', 'steel'); }
  }
  grates(g, X, W, y, n) {
    for (let i = 0; i < n; i++) { const w = (W - 2.4) / n, x = X + 1.2 + i * w; for (const a of [x + .2, x + w - .8]) this.box(g, a, y, 2, .6, .7, 21, 'iron', { r: .15 }); for (const b of [2, 12.2, 22.4]) this.box(g, x + .2, y, b, w - .4, .7, .6, 'iron', { r: .15 }); this.box(g, x + w / 2 - .3, y, 2, .6, .7, 21, 'iron', { r: .15 }); for (const b of [7.2, 17.4]) { this.box(g, x + .2, y, b - .3, w - .4, .7, .6, 'iron', { r: .15 }); this.cyl(g, x + w / 2, y - .4, b, 1.9, .7, 'y', 'iron', 1.7); } for (const a of [x + .2, x + w - .8]) for (const b of [2, 22.4]) this.box(g, a, y - .7, b, .6, .8, .6, 'iron'); }
  }
  knobs(g, x, w, y, z, n) { for (let i = 0; i < n; i++) { const u = x + w * (.5 + (i - (n - 1) / 2) * .76 / Math.max(1, n - 1)); this.cyl(g, u, y, z, 1.15, .4, 'z', 'steel'); this.cyl(g, u, y, z + .9, .88, 1.5, 'z', 'steel', .8); } }
  range(g, c) {
    const X = c.x + .1, W = c.w - .2; this.box(g, X, 4, 0, W, 31.6, 24.4, 'steel'); this.box(g, X, 0, 0, W, 4, 21, 'toe'); this.box(g, X, 35.4, .4, W, .8, 25.4, 'steel', { r: .2 }); this.box(g, X + 1, 36.2, 1.5, W - 2, .12, 22, 'black'); this.box(g, X, 30.2, 24, W, 5.2, 2, 'steel', { r: .3 }); this.knobs(g, c.x, c.w, 32.8, 26.4, c.w > 40 ? 8 : c.w > 33 ? 6 : 5);
    for (const [x, w] of c.w > 40 ? [[X, W * .62 - .1], [X + W * .62 + .1, W * .38 - .1]] : [[X, W]]) {
      if (c.pan) { this.panelDoor(g, x, 4.4, w, 25.4, 24.4, this.finA(c), 'top'); continue; }
      this.box(g, x, 4.4, 24.4, w, 5.4, 1.5, 'steel', { r: .25 }); this.box(g, x, 10.2, 24.4, w, 19.6, 1.5, 'steel', { r: .25 }); this.box(g, x + 3.4, 13, 25.8, w - 6.8, 11, .2, 'black'); this.cyl(g, x + w / 2, 27.4, 28, .48, w - 3, 'x', 'steel'); for (const s of [-1, 1]) this.cyl(g, x + w / 2 + s * (w / 2 - 3), 27.4, 26.8, .35, 2.4, 'z', 'steel');
    }
    this.grates(g, X, W, 37, c.w > 40 ? 4 : c.w > 34 ? 3 : 2);
  }
  cooktop(g, c) { const x = c.x + .6, w = c.w - 1.2; this.box(g, x, 36, 1.2, w, .35, 21.6, 'steel', { r: .12 }); this.grates(g, x, w, 36.9, c.w > 34 ? 3 : 2); for (let i = 0; i < 5; i++) this.cyl(g, c.x + c.w / 2 + (i - 2) * 2.6, 36.8, 22, .7, 1, 'y', 'steel'); }
  rangetop(g, c) { const X = c.x + .1, W = c.w - .2; this.box(g, X, 27.4, 1, W, 8.4, 23.4, 'steel'); this.box(g, X, 28, 24, W, 8, 2.4, 'steel', { r: .5 }); this.box(g, X, 35.6, .4, W, .6, 25.6, 'steel', { r: .2 }); this.box(g, X + 1, 36.2, 1.5, W - 2, .12, 22, 'black'); this.knobs(g, c.x, c.w, 32, 26.6, c.w > 40 ? 8 : c.w > 33 ? 6 : 4); this.grates(g, X, W, 37, c.w > 40 ? 4 : c.w > 34 ? 3 : 2); }
  otr(g, c) { const { x, y, w, h, d } = c; this.box(g, x + .1, y, .1, w - .2, h - .1, d - 1.6, this.tone('#5B5D5F')); this.box(g, x + 1, y - .1, 2, w - 2, .2, d - 5, 'dark'); { this.box(g, x + .1, y + 1.5, d - 1.6, w - .2, h - 1.6, 1.5, 'steel', { r: .25 }); this.box(g, x + 1.6, y + 3.4, d - .2, w - 10, h - 5.4, .2, 'black'); this.box(g, x + w - 6.6, y + 2.4, d - .2, 5.6, h - 3.4, .2, 'black'); this.cyl(g, x + w - 7.8, y + h / 2 + .8, d + 1.2, .36, h - 5, 'y', 'steel'); } }
  // a built-in beverage fridge: a steel and glass door, lit shelves with cans and bottles, and a grille at the floor
  bev(g, x0, W) {
    const x = x0 + .12, w = W - .24, h = 34.2, D = 22.6, y0 = 4.2, dk = this.tone('#1E2022'), B = (...a) => this.box(g, ...a); B(x, .3, 1, w, 3.9, D - 2.6, dk); for (let i = 0; i < 5; i++) B(x + .8, .9 + i * .6, D - 1.6, w - 1.6, .28, .3, 'dark');
    B(x, y0, .4, .7, h - y0, D - .4, dk); B(x + w - .7, y0, .4, .7, h - y0, D - .4, dk); B(x + .7, y0, .4, w - 1.4, h - y0, .7, dk); B(x + .7, y0, 1.1, w - 1.4, .8, D - 1.1, dk); B(x + .7, h - 1.1, 1.1, w - 1.4, 1.1, D - 1.1, dk); B(x + 1.6, h - 1.35, D - 3, w - 3.2, .22, .5, this.ledStrip(), { nocast: 1 }).userData.plain = 1;
    const C = ['#B9402F', '#D8D9D6', '#2F5D8A', '#D9A441', '#3C7A5A', '#8E9396'], n = Math.floor((w - 2.6) / 2.75), gap = (w - 2.6) / n, tall = [5, 12.6, 19.4, 26.2];
    tall.forEach((y, r) => { if (r) B(x + .7, y - .3, 1.6, w - 1.4, .28, D - 3.4, 'steel'); for (const z of [D - 4.2, D - 7.4]) for (let i = 0; i < n; i++) { const X = x + 1.3 + gap * (i + .5); if (r === 0 || r === 2) { const G = this.tone(r ? ['#7A4A1E', '#2F4A34'][Math.floor(i / 3) % 2] : ['#2F4A34', '#6B2A20'][Math.floor(i / 2) % 2]); this.cyl(g, X, y + 2, z, 1.05, 3.6, 'y', G); this.cyl(g, X, y + 4.6, z, .42, 1.8, 'y', G); } else this.cyl(g, X, y + 2.3, z, 1.2, 4.5, 'y', this.tone(C[(Math.floor(i / 2) + r) % 6])); } });
    const F = 1.5; for (const [a, b, c, e] of [[0, 0, w, F], [0, h - y0 - F, w, F], [0, F, F, h - y0 - 2 * F], [w - F, F, F, h - y0 - 2 * F]]) B(x + a, y0 + b, D, c, e, 1.5, 'steel', { r: .12 });
    const p = this.box(g, x + F, y0 + F, D + .7, w - 2 * F, h - y0 - 2 * F, .16, this.M.glass, { nocast: 1 }); p.userData.nocast = 1; const u = x + w - .9; this.cyl(g, u, (h + y0) / 2 + 2, D + 3, .34, 20, 'y', 'steel'); for (const q of [-8, 8]) this.cyl(g, u, (h + y0) / 2 + 2 + q, D + 2.2, .22, 1.6, 'z', 'steel');
  }
  // front-loading washers and dryers
  laundry(g, c) {
    const col = { white: '#EDEEEE', graphite: '#4A4D50', steel: '#A9ACAE' }[this.plan.spec.wdColor], m = this.tone(col), dk = this.tone('#1B1D1F'), w = c.w, F = c.d - 1.2, one = (y, h, dry) => {
      this.box(g, c.x, y + .8, 1, w, h - .8, F - 1, m, { r: .6 }); this.box(g, c.x + 1, y, 3, w - 2, .9, F - 5, dk); this.box(g, c.x + .5, y + h - 5.4, F, w - 1, 4.6, .45, this.tone(col === '#EDEEEE' ? '#DADCDD' : '#2C2F32'), { r: .15 });
      this.cyl(g, c.x + w / 2, y + h - 3.1, F + .8, 1.45, .8, 'z', 'steel'); this.box(g, c.x + w - 9.5, y + h - 4.3, F + .4, 7, 2.4, .12, 'black'); if (!dry) this.box(g, c.x + 1.6, y + h - 4.8, F + .4, 7.4, 3.4, .14, m, { r: .1 });
      const cy = y + (h - 5) / 2 + .8, ring = new T3.Mesh(new T3.TorusGeometry(8.4, 1.25, 16, 48), this.M.steel); ring.position.set(c.x + w / 2, cy, F + .5); ring.userData.part = this.cur; g.add(ring); this.cyl(g, c.x + w / 2, cy, F + .35, 8.3, .9, 'z', 'black'); this.box(g, c.x + w / 2 + (dry ? -10.4 : 8.2), cy - 2.6, F + 1, 2.2, 5.2, .9, 'steel', { r: .3 }); };
    if (c.ped) { this.box(g, c.x, .8, 1, w, c.ped - 1, F - 1, m, { r: .4 }); this.box(g, c.x + .8, 1.8, F, w - 1.6, c.ped - 3, .5, m, { r: .3 }); this.box(g, c.x + w / 2 - 6, c.ped - 3.4, F + .5, 12, .6, .7, 'steel', { r: .2 }); }
    if (c.what === 'combo') {                                  // one tall machine: a wide control panel with a screen, a large door, and a service flap at the bottom
      const h = c.h, X = c.x + w / 2, cy = 23, pn = this.tone(col === '#EDEEEE' ? '#DADCDD' : '#2C2F32'), ring = new T3.Mesh(new T3.TorusGeometry(9.9, 1.35, 16, 56), this.M.steel);
      this.box(g, c.x, .8, 1, w, h - .8, F - 1, m, { r: .7 }); this.box(g, c.x + 1, 0, 3, w - 2, .9, F - 5, dk); this.box(g, c.x + .5, h - 7, F, w - 1, 6.2, .45, pn, { r: .15 }); this.box(g, X - 5.5, h - 5.9, F + .4, 11, 4, .14, 'black', { r: .1 }); this.cyl(g, c.x + w - 5, h - 3.9, F + .8, 1.35, .8, 'z', 'steel'); this.box(g, c.x + 1.8, h - 5.8, F + .4, 5.4, 3.8, .14, m, { r: .1 });
      ring.position.set(X, cy, F + .5); ring.userData.part = this.cur; g.add(ring); this.cyl(g, X, cy, F + .35, 9.8, .9, 'z', 'black'); this.box(g, X + 9.6, cy - 3, F + 1, 2.2, 6, .9, 'steel', { r: .3 }); this.box(g, c.x + 1.4, 2.4, F, w - 2.8, 6.4, .35, m, { r: .2 }); this.box(g, c.x + 1.4, 8.9, F, w - 2.8, .18, .2, dk);
    } else if (c.what === 'stack') { one(0, 39); one(39, 39, 1); } else one(c.ped, c.h - c.ped, c.what === 'dryer');
  }
  fridge(g, c) {
    const { x, w, h } = c, b = c.built, f = b ? 24 : c.d - 2.2, y0 = b ? 4.2 : 2, top = h - (b ? .3 : 0), T = b ? 1.1 : 2.4, D = []; this.box(g, x + .3, b ? 4 : 1, 0, w - .6, h - (b ? 4 : 1), f - .1, this.tone('#3A3B3C')); if (b) this.box(g, x + .2, 0, 0, w - .4, 4, 21, this.toeOf(c), { long: 1, r: .02 });
    // doors: [left, width, bottom, height, handle side]
    if (Array.isArray(c.face)) { D.push([0, c.face[0], y0, top - y0, 'r'], [c.face[0], c.face[1], y0, top - y0, 'l']); }
    else if (c.face === 'side') { const k = w * .42; D.push([0, k, y0, top - y0, 'r'], [k, w - k, y0, top - y0, 'l']); }
    else if (c.face === 'bottom') D.push([0, w, b ? 32 : 25, top - (b ? 32 : 25), 'l'], [0, w, y0, (b ? 31.7 : 24.7) - y0, 'top']);
    else if (b) D.push([0, w / 2, 32, top - 32, 'r'], [w / 2, w / 2, 32, top - 32, 'l'], [0, w, y0, 27.5, 'top']); else D.push([0, w / 2, 26.2, top - 26.2, 'r'], [w / 2, w / 2, 26.2, top - 26.2, 'l'], [0, w, 2, 11.7, 'top'], [0, w, 14, 11.9, 'top']);
    for (const [a, dw, y, dh, s] of D) {
      if (c.pan) { this.panelDoor(g, x + a + .1, y, dw - .2, dh - .2, 24, this.M.main, s); continue; }
      this.box(g, x + a + .2, y, f, dw - .4, dh - .25, T, 'steel', { r: .3 }); const z = f + T; if (s === 'top') { const u = y + dh - 2.6; this.cyl(g, x + a + dw / 2, u, z + 2, .42, dw - 8, 'x', 'steel'); for (const q of [-1, 1]) this.cyl(g, x + a + dw / 2 + q * (dw / 2 - 6), u, z + 1, .3, 2.2, 'z', 'steel'); } else { const u = s === 'l' ? x + a + 1.9 : x + a + dw - 1.9, m = b ? 48 : 47, l = b ? 40 : 30; this.cyl(g, u, m, z + 2, .42, l, 'y', 'steel'); for (const q of [-1, 1]) this.cyl(g, u, m + q * (l / 2 - 3), z + 1, .3, 2.2, 'z', 'steel'); }
    }
  }
  // ---------- LED light: a bright strip and the light it throws on what is beside it
  get led() { return { warm: [1, .72, .42], soft: [1, .84, .64], cool: [1, .95, .88] }[this.plan.spec.lightTone] || [1, .72, .42]; }
  ledStrip() { if (!this.M.led) { const c = this.led; this.M.led = new T3.MeshBasicMaterial({ color: new T3.Color(c[0] * 4, c[1] * 4, c[2] * 4) }); this.mats.push(this.M.led); } return this.M.led; }
  // kind: 'down' fades from the top edge, 'spot' is brightest in the middle, 'floor' fades from the back edge
  glow(g, x, y, z, w, h, kind, color, k, flat) {
    const id = 'g' + kind + color + k + (flat ? 'f' : ''); if (!this.M[id]) { const c = this.led, a = lin(color), t = once('glow' + kind, () => canvasTex(64, 128, (q, W, H) => { const im = q.createImageData(W, H); for (let j = 0; j < H; j++) { const v = j / (H - 1), e = kind === 'spot' ? Math.exp(-(((v - .42) / .26) ** 2)) : kind === 'floor' ? Math.exp(-v * 3.6) * (1 - v) : (.16 + .84 * Math.exp(-v * 4.5)) * (1 - v * .6); for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, q0 = Math.min(1, (Math.min(i, W - 1 - i) + .5) / 5), c0 = Math.abs(i / (W - 1) - .5), u = Math.round(255 * Math.pow(kind === 'even' ? .8 : kind === 'cone' ? Math.max(0, 1 - (c0 / (.1 + .4 * Math.sqrt(v))) ** 2) ** 1.5 * Math.exp(-v * 1.3) : kind === 'pool' ? Math.max(0, 1 - (c0 * c0 + (v - .5) ** 2) * 4) ** 1.5 * .6 : e * (.25 + .75 * q0 * q0 * (3 - 2 * q0)), 1 / 2.2)); im.data[o] = im.data[o + 1] = im.data[o + 2] = u; im.data[o + 3] = 255; } } q.putImageData(im, 0, 0); }, 1, 1)); t.wrapS = t.wrapT = T3.ClampToEdgeWrapping;
      const m = this.M[id] = new T3.MeshBasicMaterial({ map: t, color: new T3.Color(c[0] * k * (.12 + a.r), c[1] * k * (.12 + a.g), c[2] * k * (.12 + a.b)), transparent: true, blending: T3.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: flat ? 0 : -2, polygonOffsetUnits: -2 }); this.mats.push(m); }
    const was = this.cur, o = this.plane(g, w, h, x + w / 2, flat ? y : y + h / 2, flat ? z + h / 2 : z, id, 0, flat ? -PI / 2 : 0); o.userData.plain = 1; o.userData.part = was; o.renderOrder = -1; return o;
  }
  // lights inside a glass or open cabinet: the box starts at x, w wide, from y0 up H tall with n shelves, d deep
  inLight(q, c, x, w, y0, H, n, d) {
    const was = this.cur, col = RB.finishHex(c.own || this.plan.spec[c.fin === 'accent' ? 'accent' : 'finish']), l = this.ledStrip(), G = RB.lightKind({ ...c, corner: c.ct ? c.corner : 0 }) === 'glass' ? 1.5 : 1, z = c.corner ? .36 : .56, hh = (H - .75) / (n + 1), side = (px, ry, y, h, kind, k) => { const o = this.glow(q, 0, y, 0, d - 1.4, h, kind, col, k); o.position.set(px, y + h / 2, (d - 1.4) / 2 + .5); o.rotation.y = ry; };
    if (c.lit === 'sides' && !c.corner) for (const a of [x, x + w - .3]) this.box(q, a, y0 + 1, d - 3.4, .3, H - 2, .4, l, { nocast: 1 }).userData.plain = 1;
    for (let i = 0; i <= n; i++) { const a = y0 + hh * i + .75, h = hh - .78, top = i === n; if (h < 3) continue;
      if (c.lit === 'sides') { this.glow(q, x, a, z, w, h, 'even', col, .75 * G); this.glow(q, x, a + .02, .6, w, d - 2, 'even', col, .5 * G, 1); if (!c.corner) { side(x + .02, PI / 2, a, h, 'even', .8 * G); side(x + w - .02, -PI / 2, a, h, 'even', .8 * G); } }
      if (c.lit === 'back') { this.box(q, x + .3, a + h - .28, z + .25, w - .6, .24, .4, l, { nocast: 1 }).userData.plain = 1; this.glow(q, x, a, z, w, h, 'down', col, 1.25 * G); this.glow(q, x, a + .02, .6, w, d * .7, 'floor', col, .6 * G, 1); }
      if (c.lit === 'puck' && top) { const N = 1; for (let j = 0; j < N; j++) { const px = x + w * (j + .5) / N, r = Math.min(w / N, Math.max(12, h * 1.1)); if (!c.corner) this.cyl(q, px, a + h - .1, d / 2, 1.2, .2, 'y', l).userData.plain = 1; this.glow(q, px - r / 2, a, z, r, h, 'cone', col, 1.5 * G); this.glow(q, px - r / 2, a + .02, .6, r, d - 2, 'pool', col, 1.3 * G, 1); } if (!c.corner) { side(x + .02, PI / 2, a, h, 'cone', .5 * G); side(x + w - .02, -PI / 2, a, h, 'cone', .5 * G); } } }
    this.cur = was;
  }
  // lights on a floating shelf whose underside is at y; dn and up are the open heights below and above it
  shelfLight(q, y, w, t, d, dn, up) {
    const s = this.plan.spec, col = RB.kit(this.plan.room.group) && s.splash.kind !== 'none' ? s.splash.color : s.wallColor || this.plan.room.wallColor, l = this.ledStrip(), wood = RB.finishHex(s.accent);
    const above = (z, h, k) => { const o = this.glow(q, -1, y + t, z, w + 2, h, 'down', col, k); o.rotation.z = PI; };
    if (s.shelfUp) { this.box(q, .5, y + t, .9, w - 1, .2, .4, l, { nocast: 1 }).userData.plain = 1; above(.4, up, 1.6); this.glow(q, 0, y + t + .03, .4, w, d - 1, 'floor', wood, .7, 1); }
    if (s.shelfDown && dn > 4) { this.strip(q, .5, y - .22, d - 3, w - 1); this.glow(q, -1, y - dn, .4, w + 2, dn, 'down', col, 1.5); }
    if (s.shelfBack) { above(.42, Math.min(up, 7), 2.3); if (dn > 3) this.glow(q, -1, y - Math.min(dn, 7), .42, w + 2, Math.min(dn, 7), 'down', col, 2.3); this.box(q, .2, y + t - .02, 0, w - .4, .12, .3, l, { nocast: 1 }).userData.plain = 1; }
    if (s.shelfPuck && dn > 4) { const N = RB.pucks(w, 1), r = Math.min(w / N, 30); for (let j = 0; j < N; j++) { const px = w * (j + .5) / N; this.cyl(q, px, y - .1, d * .55, 1.2, .2, 'y', l).userData.plain = 1; this.glow(q, px - r / 2, y - dn, .43, r, dn, 'cone', col, 2.1); } }
  }
  strip(g, x, y, z, w) { this.box(g, x, y, z, w, .22, .4, this.ledStrip(), { nocast: 1 }).userData.plain = 1; }
  glowUnder(g, x0, x1, y, z, h, a = x0 - 1, b = x1 + 1) { if (h < 4) return; this.strip(g, x0, y - .24, z, x1 - x0); const s = this.plan.spec; this.glow(g, a, y - h, .4, b - a, h, 'down', s.splash.kind === 'none' ? s.wallColor || this.plan.room.wallColor : s.splash.color, .85); }
  lights(g, name) {
    const p = this.plan, s = p.spec, R = q => RB.runs(p, q).filter(r => r[0] === name), C = p.room.ceiling, wc = s.wallColor || p.room.wallColor; this.cur = '';
    if (s.rail !== 'none') { const h = { LTR15: 1.5, LTR20: 2, LTR25: 2.5 }[s.rail]; this.cur = 'crown'; this.follow(g, name, 'rail', [[-.8, 0], [-.8, -h], [0, -h], [0, 0]], 54); this.cur = ''; }
    if (s.lightUnder) for (const [, a, b, d, y] of R('under')) { this.cur = ''; const at = (e, x) => p.walls[name].some(c => c.wedge === e && c.y >= 50 && c.y < 60 && Math.abs((e === 'l' ? c.x + c.w : c.x) - x) < .3), l = at('l', a), r = at('r', b), A = l ? 0 : a, B = r ? p.room[name] : b;     // around a bend the light runs on to where the walls meet
      this.glowUnder(g, a + .8, b - .8, y - .75, d - 3, y - 36.2, l ? 0 : a - .2, r ? B : b + .2); const m = this.glow(g, A, 36.07, 1, B - A, 24, 'spot', s.counter.color, .62, 1), q = m.geometry.attributes.position; if (l || r) for (let i = 0; i < 4; i++) { const f = (q.getY(i) > 0 ? 1 : 25) * RB.TAN; if (q.getX(i) < 0 && l) q.setX(i, q.getX(i) + f); if (q.getX(i) > 0 && r) q.setX(i, q.getX(i) - f); } }
    if (s.lightAbove) for (const [, a, b, d, y] of R('above')) { const y0 = y + (p.crown ? p.crown.h + p.crown.rise : 0), gap = C - y0; if (gap < 4) continue; const m = this.glow(g, a, y0, .12, b - a, Math.min(gap, 40), 'down', wc, 1.1); m.rotation.z = PI; if (gap < 42) { const q = this.glow(g, a, C - .15, 0, b - a, d + 26, 'floor', '#FBFAF6', 1.1 * Math.max(.3, 1 - gap / 50), 1); q.rotation.set(PI / 2, 0, 0); q.scale.y = -1; q.material.side = T3.DoubleSide; } }
    if (s.lightToe) for (const [, a, b, d] of R('toe')) this.toeGlow(g, a, b, d);
  }
  toeGlow(g, a, b, d) { this.cur = 'floor'; this.strip(g, a + .5, 3.7, d - 2.6, b - a - 1); this.glow(g, a, 0, d - 2.7, b - a, 4, 'down', '#8A7A68', .7); this.glow(g, a, .09, d - 2.9, b - a, 20, 'floor', this.plan.room.floorColor, 1.5, 1); this.cur = ''; }
  tops(g, items, name) { this.cur = 'splash';
    const p = this.plan, room = p.room, L = room[name], D = 25.4, { runs } = RB.topRuns(p, name), legs = RB.topLegs(p), miter = p.spec.corner === 'miter' && !RB.woodTop(p.spec);
    const farms = (its, a, b) => its.filter(c => c.kind === 'sink' && c.farm && c.x >= a - 1 && c.x < b).map(c => this.hole(c)).sort((q, r) => q[0] - r[0]), sinks = (its, a, b) => its.filter(c => c.kind === 'sink' && !c.farm && c.x >= a - 1 && c.x < b).map(c => this.hole(c));
    // the front edge from a to b as [x, z, kind of the side to the next point], stepping back behind an apron sink
    const front = (its, a, b) => { const o = [[a, D, 'e']]; for (const [x, z, w] of farms(its, a, b)) { if (x - a > .5) o.push([x, D, ''], [x, z, '']); else o[0] = [a, z, '']; if (b - x - w > .5) o.push([x + w, z, ''], [x + w, D, 'e']); else { o.push([b, z, '']); return o; } } o.push([b, D, '']); return o; };
    // does the end of a run at x show?
    const open = (wall, x, s) => RB.topOpen(p, wall, x, s) ? 'e' : '';
    const draw = (l, hs, uv) => { l = l.filter((q, i) => { const n = l[(i + 1) % l.length]; return Math.hypot(q[0] - n[0], q[1] - n[1]) > .02; }); return this.slabOf(g, l.map(q => [q[0], q[1]]), l.map(q => q[2]), hs, uv); }, G = RB.DIAG[0], M = RB.DIAG[1], ang = k => p.walls.A.some(c => c.corner === k && ['DLS', 'DSB'].includes(c.ct)), sb = k => RB.sinkCorner(p, k);
    for (const [a, b] of runs) {
      if (name === 'B' && legs.l && legs.l[0] && legs.l[0][0] === a || name === 'C' && legs.r && legs.r[0] && legs.r[0][0] === a) continue; // drawn with the main wall
      const lf = name === 'A' && a < .3 && legs.l, rt = name === 'A' && b > L - .3 && legs.r, al = lf && ang('l'), ar = rt && ang('r'), tl = RB.topBend(p, name, a, -1), tr = RB.topBend(p, name, b, 1), T = D * RB.TAN, sl = lf && sb('l'), sr = rt && sb('r'), [cs, cw, cd] = RB.CSINK, f = front(items, al ? G : lf ? D : tl ? T : a, ar ? L - G : rt ? L - D : tr ? L - T : b); const eB = p.pen && p.pen.wall === 'B' ? p.pen.over : 0, eC = p.pen && p.pen.wall === 'C' ? p.pen.over : 0, oB = eB ? 'e' : '', oC = eC ? 'e' : ''; f[f.length - 1][2] = ar && (miter || sr) ? 'e' : rt || tr ? 's' : open(name, b, 1);
      const main = sl ? [[-eB, 0, oB], [-eB, G, lf[0] ? 's' : 'e'], [D, G, 'e']] : lf ? miter ? al ? [[0, 0, 's'], [M, M, 'e']] : [[0, 0, 's']] : [[-eB, 0, oB], [-eB, D, 's']] : [[a, 0, tl ? 's' : open(name, a, -1)]], back = sr ? [[L - D, G, rt[0] ? 's' : 'e'], [L + eC, G, oC], [L + eC, 0, '']] : rt ? miter ? ar ? [[L - M, M, 's'], [L, 0, '']] : [[L, 0, '']] : [[L + eC, D, oC], [L + eC, 0, '']] : [[b, 0, '']]; draw([...main, ...f, ...back], [...sinks(items, a, b), ...(sl ? [[cs - cw / 2, cs - cd / 2, cw, cd, 0, PI / 4]] : []), ...(sr ? [[L - cs - cw / 2, cs - cd / 2, cw, cd, 0, -PI / 4]] : [])]);
      // each side wall's top is its own piece, with its veins turned to follow it: at a miter they meet the main wall's veins
      if (lf && !(sl && !lf[0])) { const q = lf[0] || [room.B - 36], its = p.walls.B || [], y = room.B - q[0], e = q.length > 1 ? front(its, q[0], room.B - (al ? G : D)) : [[q[0], D, 'e'], [room.B - (al ? G : D), D, '']], z0 = sl ? G : miter ? 0 : D;
        const l = e.slice(0, -1).reverse().map(([x, z], i, A) => { const k = i + 1 < A.length ? A[i + 1][2] : ''; return [z, room.B - x, k]; }); l[l.length - 1][2] = open('B', q[0], -1); draw([[0, z0, 's'], ...(al && !sl ? [miter ? [M, M, 'e'] : [G, D, 'e']] : []), [D, al ? G : D, e[e.length - 2][2]], ...l, [-eB, y, oB], ...(eB ? [[-eB, z0, z0 ? 's' : '']] : [])], q.length > 1 ? sinks(its, ...q).map(([x, z, w, d, o]) => [z, room.B - x - w, d, w, o]) : [], (x, z) => [z, x]); }
      if (rt && !(sr && !rt[0])) { const q = rt[0] || [0, 36], its = p.walls.C || [], y = q[1], e = rt[0] ? front(its, ar ? G : D, y) : [[ar ? G : D, D, 'e'], [y, D, '']], z0 = sr ? G : miter ? 0 : D, l = e.slice(1).map(([x, z, k]) => [L - z, x, k]); l[l.length - 1][2] = open('C', y, 1);
        draw([[L, z0, 's'], ...(ar && !sr ? [miter ? [L - M, M, 'e'] : [L - G, D, 'e']] : []), [L - D, ar ? G : D, e[0][2]], ...l, [L + eC, y, oC], ...(eC ? [[L + eC, z0, z0 ? 's' : '']] : [])], rt[0] ? sinks(its, ...q).map(([x, z, w, d, o]) => [L - z - d, x, d, w, o]) : [], (x, z) => [L - z, L - x]); }
    }
    this.seams(g, name);
    this.cur = ''; this.clutter(g, items, runs, name); this.cur = 'splash';
    for (const [a, b, y0, y1] of RB.splashOn(p, name)) this.box(g, a, y0, .02, b - a, y1 - y0, .32, this.splashMat(b - a, y1 - y0), p.spec.splash.kind === 'slab' ? { s: 60, nocast: 1 } : { uv0: 1, nocast: 1 });
  }
  // the back of a peninsula: the finished panel, brackets, and stools under the overhang
  peninsula(root, P) {
    const R = this.plan.room, B = P.wall === 'B', L = R[P.wall], g = new T3.Group(), m = this.M[P.fin]; g.position.set(B ? 0 : R.A, 0, B ? 0 : L); g.rotation.y = B ? -PI / 2 : PI / 2; root.add(g); this.cur = 'peninsula'; this.style = this.plan.spec[P.fin === 'accent' ? 'accent' : 'finish'].kind === 'panel' ? 1 : this.plan.spec.door === 7 ? 3 : this.plan.spec.door;     // x runs along the back, z away from it
    this.box(g, 0, 0, 0, L, 34.5, .75, m); const n = Math.max(2, Math.round(L / 26)); for (let i = 0; i < n; i++) this.front(g, { t: 'door', x: i * L / n + .4, y: 4, w: L / n - .8, h: 30, noh: 1 }, .1, m); this.box(g, 0, 0, .8, L, 4, .6, m);
    this.solids.push(B ? [-P.over, 0, 0, 0, 36, L] : [R.A, 0, 0, R.A + P.over, 36, L]);
    const t = RB.stone(this.plan), b = t && t.penBrackets; if (b) for (let i = 0; i < b.n; i++) this.box(g, 6 + (L - 12) * i / (b.n - 1) - 1.25, 34.1, .75, 2.5, .38, Math.min(b.over - 3, b.over * .8), 'dark');
    this.cur = 'stools'; const w = L - 12; for (let i = 0; i < P.stools; i++) this.stool(g, 6 + w * (i + .5) / P.stools, P.over + 5, 0, 0); this.cur = '';
  }
  stool(g, x, z, ry, lo) { const q = new T3.Group(); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); this.lathe(q, 0, 23.6 - lo, 0, [[.01, 0], [6.6, .1], [7.6, .9], [7.4, 2.1], [5, 2.7], [.01, 2.5]], this.tone('#C9B79B'), 40); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.cyl(q, a * 5, 12 - lo / 2, c * 5, .55, 24 - lo, 'y', 'dark'); this.box(q, -5, 8, -5.3, 10, .7, .7, 'dark'); this.box(q, -5, 8, 4.7, 10, .7, .7, 'dark'); }
  island(root, I) {
    const s = this.plan.spec, g = new T3.Group(), fin = I.fin, m = this.M[fin], w = I.used, D = I.d, Z1 = I.z + D, wf = I.ends === 'waterfall', top = this.M.counter2 || this.M.counter, out = wf || I.ends === 'shelves' ? 1.5 : 2.5; g.position.set(I.x + w, 0, I.z + 24); g.rotation.y = Math.PI; root.add(g);
    this.wells(I.items); this.solids.push([I.x - out, 0, I.z - 1, I.x + w + out, 36, Z1 + I.overhang + 1]);
    for (const c of I.items) { if (c.kind === 'cab') this.cabinet(g, c); else if (c.kind === 'dw') { this.cur = 'idw'; this.washer(g, c); } else if (c.kind === 'sink') { this.cur = 'sink'; this.sink(g, c); } } this.cur = 'island';
    const own = () => s[fin === 'accent' ? 'accent' : 'finish'].kind === 'panel' ? 1 : s.door === 7 ? 3 : s.door; this.style = own();
    // the seating side: cabinets, or a finished back panel
    const b = new T3.Group(); b.position.set(I.x, 0, I.z + 24); root.add(b);
    if (I.back.length) { for (const c of I.back) this.cabinet(b, c); this.cur = 'island'; this.style = own(); }
    else if (I.table) { this.box(b, 0, 0, 0, w, 34.5, .75, m); this.box(b, 0, 0, .75, w, 4, .6, m, { long: 1, r: .1 }); } else { this.box(b, 0, 0, 0, w, 34.5, .75, m); const n = Math.max(2, Math.round(w / 26)); for (let i = 0; i < n; i++) this.front(b, { t: 'door', x: i * w / n + .4, y: 4, w: w / n - .8, h: 30, noh: 1 }, .1, m); this.box(b, 0, 0, .8, w, 4, .6, m); }
    this.skin(g, 'I'); if (I.back.length) this.skin(b, 'J');
    // ends
    for (const k of [-1, 1]) {
      const e = new T3.Group(); e.position.set(k < 0 ? I.x + I.end : I.x + w - I.end, 0, k < 0 ? I.z : Z1); e.rotation.y = k * PI / 2; root.add(e); const L = D + 1.55, x0 = k < 0 ? -.8 : -.75;
      if (I.ends === 'shelves') { this.cabinet(e, { fam: 'BOE', w: D, h: 34.5, d: 12, x: 0, y: 0, toe: 4, fin, fronts: [{ t: 'open', x: 0, y: 4, w: D, h: 30.5, n: 2 }] }); this.cur = 'island'; this.style = own(); }
      else if (wf) { this.cur = 'itop'; const L = k < 0, X = L ? I.x - 1.52 : I.x + w, q = this.box(root, X, 0, I.z - 1.5, 1.52, 35.98, D + 1.5 + I.overhang, top, { s: 60 }), u = q.geometry.attributes.uv, a = q.geometry.attributes.position, xe = L ? I.x - 1.5 : I.x + w + 1.5; // mitered to the top: its veins carry on down
        for (let i = 0; i < u.count; i++) { const y = a.getY(i) + q.position.y, xx = a.getX(i) + q.position.x, zz = a.getZ(i) + q.position.z; u.setXY(i, (xe + (L ? y - 36 : 36 - y)) / 60, (zz + Math.abs(xx - xe)) / 60); } q.userData.part = 'itop'; this.cur = 'island'; }
      else { const door = I.ends === 'door'; this.box(e, x0, 0, 0, L, 34.5, door ? .9 : 1.5, m); if (door) { const n = Math.round(D / 24) || 1; for (let i = 0; i < n; i++) this.front(e, { t: 'door', x: i * D / n + .3, y: 4, w: D / n - .6, h: 30, noh: 1 }, .85, m); this.box(e, x0, 0, .9, L, 4, .6, m); } }
    }
    if (I.legs !== 'none') { const t = this.M.leg || (this.M.leg = m.clone()); this.mats.push(t); const X0 = I.x - out + 3.2, X1 = I.x + w + out - 3.2, zl = Z1 + I.overhang - 3.2, ap = { long: 1, r: .1 }; for (const x of [X0, X1]) this.leg(root, x, zl, I.legs, m, t);
      this.box(root, X0 + 1.7, 31, zl - .4, X1 - X0 - 3.4, 3.5, 1, m, ap); for (const x of [X0 - .6, X1 - .4]) this.box(root, x, 31, Z1 + .7, 1, 3.5, zl - Z1 - 2.4, m); }
    if (s.lightToe) for (const [r, d] of [['I', g], ['J', b]]) for (const [, a, e, dd] of RB.runs(this.plan, 'toe').filter(q => q[0] === r)) this.toeGlow(d, a, e, dd);
    this.cur = 'island'; this.slabM = top;
    { const X = I.x - out, Z = I.z - 1.5, W = w + 2 * out, H = D + 1.5 + I.overhang, sk = I.items.find(c => c.kind === 'sink'), zz0 = I.z + 24; const end = wf ? 's' : 'e', hl = sk && this.hole(sk);
      if (sk && sk.farm) { const [hx, hz, hw] = hl, a = I.x + w - hx - hw, zz = zz0 - hz; this.slabOf(root, [[X, Z], [a, Z], [a, zz], [a + hw, zz], [a + hw, Z], [X + W, Z], [X + W, Z + H], [X, Z + H]], ['e', '', '', '', 'e', end, 'e', end]); }
      else this.slab(root, X, Z, W, H, sk ? [[I.x + w - hl[0] - hl[2], zz0 - hl[1] - hl[3], hl[2], hl[3], 0]] : [], ['e', end, 'e', end]);
      this.seams(root, 'I'); const br = RB.stone(this.plan); if (br && br.brackets) { this.cur = 'island'; const { n, over } = br.brackets, bl = Math.min(over - 3, over * .8); for (let i = 0; i < n; i++) this.box(root, I.x + (n < 2 ? w / 2 : 6 + (w - 12) * i / (n - 1)) - 1.25, 34.1, Z1 + .75, 2.5, .38, bl, 'dark'); } } this.slabM = this.M.counter; this.cur = 'stools';
    const k = I.stools, sx = I.table ? 5 : 0, lo = I.table ? 2.4 : 0, stool = (x, z, ry) => this.stool(root, x, z, ry, lo);
    for (let i = 0; i < k; i++) stool(I.x + sx + (w - 2 * sx) * (i + .5) / k, Z1 + I.overhang + 5, 0); if (I.sides) for (const x of [I.x - out - 5, I.x + w + out + 5]) stool(x, Z1 + I.overhang / 2 - 1, PI / 2);
    this.cur = 'pendants'; const C = this.plan.room.ceiling, np = w > 100 ? 3 : w < 48 ? 1 : 2; for (let i = 0; i < np; i++) { const x = I.x + w * (np === 1 ? .5 : np === 2 ? (i ? .74 : .26) : .18 + .32 * i), zz = I.z + (I.table ? (D + I.overhang) / 2 : D * .6); this.cyl(root, x, (C + 76) / 2, zz, .18, C - 76, 'y', 'metal'); this.lathe(root, x, 69, zz, [[6.2, 0], [5.9, 2], [4.4, 5], [2, 7], [.6, 8.2], [.3, 9]], 'metal', 44); const u = new T3.Mesh(new T3.SphereGeometry(1.7, 20, 14), this.M.warm); u.position.set(x, 71.4, zz); u.userData.plain = 1; root.add(u); }
  }
  leg(g, x, z, kind, m, t) {
    const B = (y, h, a) => this.box(g, x - a / 2, y, z - a / 2, a, h, a, m, { long: 1, r: .12 });
    if (kind === 'square') { B(0, 34.5, 3.5); B(0, 4.5, 4.4); B(4.5, .6, 4); B(32.4, 2.1, 4.2); return; }
    if (kind === 'tapered') { B(27, 7.5, 3.5); const o = this.cyl(g, x, 13.5, z, 1.25, 27, 'y', m, 2.47); o.geometry.dispose(); o.geometry = new T3.CylinderGeometry(2.47, 1.25, 27, 4, 1).toNonIndexed(); o.geometry.rotateY(PI / 4); o.geometry.computeVertexNormals(); const u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * .9, u.getX(i) * .4); return; }
    B(27.5, 7, 3.5); B(3.2, 4.2, 3.5);
    // turned: bead, cove, urn, long taper, ring, foot; each piece keeps its crisp edges
    const seg = P => { const o = new T3.Mesh(new T3.LatheGeometry(P.map(q => new T3.Vector2(...q)), 36), t); t.side = T3.DoubleSide; o.position.set(x, 0, z); o.userData.part = this.cur; const u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * .9, u.getX(i) * .4); g.add(o); }, arc = (y0, y1, r0, r1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n; return [r0 + (r1 - r0) * Math.sin(a * PI), y0 + (y1 - y0) * a]; });
    seg(arc(26.8, 27.5, 1.35, 1.72)); seg(arc(26.1, 26.8, 1.2, 1.0)); seg([[1.2, 26.1], [1.55, 25.9], [1.55, 25.5], [1.1, 25.3]]); seg(Array.from({ length: 25 }, (_, i) => { const a = i / 24, y = 25.3 - 14.8 * a; return [1.05 + .75 * Math.pow(Math.sin(Math.min(1, a * 1.02) * PI * .82 + .1), 1.6) * (1 - .25 * a), y]; })); seg([[1.1, 10.5], [1.5, 10.3], [1.5, 9.9], [1.15, 9.7]]); seg(arc(8.6, 9.7, 1.1, 1.62)); seg(arc(7.4, 8.6, 1.35, 1.05)); seg([[1.1, 3.2], [1.5, 2.9], [1.62, 2], [1.4, .8], [1, 0]]);
  }
}
RB.View = View;
}
