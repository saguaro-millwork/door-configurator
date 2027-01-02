/* How the stone is cut: every piece of countertop, island and slab backsplash, where the joints fall, and how many slabs
   it takes. scene.js draws the tops from the same runs and shows the joints this finds. */
{
const RB = globalThis.RB;
const D = 25.5, EDGE = 1, SAW = .25;                          // counter depth, what is trimmed off each slab edge, the saw cut between pieces
/* Slab sizes in inches, length by width, as listed by the maker or by stone yards in December 2026.
   Quartz comes in fixed sizes. Natural stone differs from block to block, so those are typical sizes. */
RB.SLABS = {
  'Taj Mahal quartzite': [118, 78], 'Perla Venata quartzite': [119, 74], 'Calacatta Gold quartz': [126, 63], 'Calacatta Laza quartz': [126, 63], 'Brittanicca Warm quartz': [132, 65.5], 'Calacatta Viola marble': [112, 78],
  'White Macaubas quartzite': [118, 78], 'Super White quartzite': [128, 74], 'Pure white quartz': [128, 64], 'Fantasy Brown': [118, 68], 'Patagonia quartzite': [120, 66], 'Verde Fantastico quartzite': [120, 75], 'Rugged Concrete quartz': [128, 64.5], 'Charcoal Soapstone quartz': [128, 62.5], 'Absolute Black granite, leathered': [114, 79]
};
const PLAIN = RB.slabGuess = [126, 63];
const natural = look => { const q = RB.STONES.find(e => e[0] === look); return !!(q && q[4] && q[4] !== 'Quartz'); };
const n1 = v => Math.round(v * 10) / 10, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- where the tops are
// over a corner base with an angled door: how far along each wall the angled front edge starts, and where it crosses the miter line
RB.DIAG = [36, 30.7];
// the sink in a corner sink base: the middle of its opening from both walls, its width and depth. It leaves 3" of stone to the joint and to the front. The main wall's top covers that whole corner in one piece.
RB.CSINK = [20.9, 18, 15]; RB.sinkCorner = (plan, k) => (plan.walls.A || []).some(c => c.corner === k && c.ct === 'DSB');
RB.sinkHole = c => c.kind === 'basin' ? c.shape === 'rect' ? [c.x - 9, 5.4, 18, 12.2, 0] : [c.x - 8.2, 6, 16.4, 11.6, 1] : c.farm ? [c.x + 1.8, 5, c.w - 3.6, 23, 0] : [c.x + 2.8, 4.8, c.w - 5.6, 16.4, 0];
// the stretches of base cabinets that carry one top, and the ones that join around a corner
RB.topRuns = (plan, name) => {
  // panels and fillers at the side of a bench are as low as the bench: no stone at counter height on them
  const all = plan.walls[name] || [], flat = c => c.panel || c.filler, std = all.filter(c => c.kind === 'cab' && !c.y && !flat(c) && !c.odd && c.fam !== 'KD' && c.fam !== 'DTP' && c.h < 36), bh = std.length ? Math.max(...std.map(c => c.h)) : 34.5, items = all.filter(c => !(flat(c) && !c.y && c.h < bh - 1));
  const low = items.filter(c => (c.kind === 'cab' && !c.y && (c.h < 36 || c.odd) && c.fam !== 'RTB') || c.kind === 'dw').map(c => [c.x, c.x + c.w, c.odd ? 1 : 0]).sort((a, b) => a[0] - b[0]), runs = [];      // odd: a cabinet of its own height or depth, with a top of its own
  for (const r of low) { if (r[2]) continue; const q = runs[runs.length - 1]; if (q && r[0] - q[1] < .3) q[1] = Math.max(q[1], r[1]); else runs.push([r[0], r[1]]); } const L = plan.room[name], z = (plan.walls[name] || []).filter(c => c.wedge && !c.y); for (const r of runs) for (const c of z) { if (c.wedge === 'l' && Math.abs(c.x - r[0]) < .3) r[0] = 0; if (c.wedge === 'r' && Math.abs(c.x + c.w - r[1]) < .3) r[1] = L; }     // around a bend the tops meet at the corner of the wall
  // a panel or filler left standing alone, beside a bench or an open space, carries no stone: a top needs a cabinet or a dishwasher under it, or the corner it goes on from
  const body = [...std, ...items.filter(c => c.kind === 'dw')], cor = name === 'A' ? [] : [36, L - 36], bare = ([a, b]) => !body.some(c => c.x < b - .3 && c.x + c.w > a + .3) && !cor.some(x => Math.abs(a - x) < .5 || Math.abs(b - x) < .5) && !z.some(c => c.x < b && c.x + c.w > a);
  for (const r of runs.filter(bare)) { runs.splice(runs.indexOf(r), 1); for (let i = low.length - 1; i >= 0; i--) if (!low[i][2] && low[i][0] > r[0] - .1 && low[i][1] < r[1] + .1) low.splice(i, 1); }
  if (z.length && low.length && runs.length) { low[0][0] = Math.min(low[0][0], runs[0][0]); const m = low.reduce((p, q) => q[1] > p[1] ? q : p); m[1] = Math.max(m[1], runs[runs.length - 1][1]); }
  return { low, runs };
};
// does the end of a top at x show? s: 1 for a right end, -1 for a left end
RB.topOpen = (plan, wall, x, s) => { const q = plan.room[wall]; if (plan.pen && plan.pen.wall === wall && (wall === 'B' ? s < 0 && x < 3 : s > 0 && x > q - 3)) return true; const g = RB.angAt(plan.room, wall), al = g.includes('l'), ar = g.includes('r'); return (x > .5 || al) && (x < q - .5 || ar) && !(plan.walls[wall] || []).some(c => ['cab', 'fridge', 'range'].includes(c.kind) && c.fam !== 'DTP' && (c.y || 0) < 30 && !(c.kind === 'cab' && c.h < 36 && !c.panel) && (s > 0 ? c.x > x - 1 && c.x < x + 1 : c.x + c.w > x - 1 && c.x + c.w < x + 1)) || (wall === 'B' && s < 0 && x > .5) || (wall === 'C' && s > 0 && x < q - .5); };
// does the end of a desk or bench top show? s: 1 right, -1 left
// does a top that starts or ends at x go on around a bend?
RB.topBend = (plan, wall, x, s) => (plan.walls[wall] || []).some(c => c.wedge === (s < 0 ? 'l' : 'r') && !c.y && c.h < 60) && (s < 0 ? x < .3 : x > plan.room[wall] - .3);
RB.deskOpen = (plan, c, s) => { const wall = Object.keys(plan.walls).find(k => plan.walls[k].includes(c)) || 'A', x = s > 0 ? c.x + c.w : c.x, L = plan.room[wall]; const g = RB.angAt(plan.room, wall), al = g.includes('l'), ar = g.includes('r'); return (x > .8 || al) && (x < L - .8 || ar) && !plan.walls[wall].some(q => { if (q === c || !['cab', 'chimney'].includes(q.kind)) return false; const a = q.kind === 'chimney' ? q.x - q.w / 2 : q.x, y = q.y || 0; return y < c.y + 1 && y + q.h > c.y + 1.6 && (s > 0 ? Math.abs(a - x) < 1 : Math.abs(a + q.w - x) < 1); }); };
RB.topLegs = plan => {                                       // side wall stretches that meet a main wall corner cabinet
  const R = plan.room, ls = k => (plan.walls.A || []).some(c => c.fam === 'LS' && c.corner === k), B = RB.topRuns(plan, 'B').runs, C = RB.topRuns(plan, 'C').runs;
  return { l: ls('l') && [B.find(r => Math.abs(r[1] - R.B + 36) < .3)], r: ls('r') && [C.find(r => Math.abs(r[0] - 36) < .3)] };
};
/* Where floating shelves hang on a wall, as [from, to]. Shelves on both sides of a hood count as one stretch. */
RB.shelfSpans = (items, len = 1e4) => { const f = items.filter(c => c.fam === 'FS' || c.fam === 'WF').map(c => [c.x, c.x + c.w]).sort((a, b) => a[0] - b[0]), hd = items.find(c => c.fam === 'H'), L = []; for (const [a, b] of f) { const l = L[L.length - 1]; if (l && (a - l[1] < 6.1 || hd && l[1] <= hd.x + 1 && a >= hd.x + hd.w - 1 && a - l[1] < hd.w + 30 && !items.some(c => c.kind === 'cab' && c.y >= 50 && c !== hd && !['FS', 'WF', 'H'].includes(c.fam) && !c.filler && c.x > l[1] - 1 && c.x < a - 1))) l[1] = Math.max(l[1], b); else L.push([a, b]); }
  // no thin strips of bare wall: the stretch runs on to the hood, cabinet or side wall next to it
  const ups = items.filter(c => !['FS', 'WF'].includes(c.fam) && (c.fam === 'H' || c.kind === 'fridge' || c.kind === 'cab' && (c.y >= 50 || c.h > 60))); return L.map(([a, b]) => { const l = Math.max(0, ...ups.filter(c => c.x + c.w <= a + .1).map(c => c.x + c.w)), r = Math.min(len, ...ups.filter(c => c.x >= b - .1).map(c => c.x)); return [a - l < 18 ? l : a, r - b < 18 ? r : b]; }); };
// the backsplash on one wall, as [from, to, bottom, top]
RB.splashOn = (plan, name) => {
  const p = plan, room = p.room, L = room[name], items = p.walls[name] || [], { low } = RB.topRuns(p, name), out = [], kind = p.spec.splash.kind; if (kind === 'none' || room.pen === name) return out;
  const solid = items.filter(c => c.kind === 'fridge' || (c.kind === 'cab' && !c.y && c.h > 60)).map(c => [c.x, c.x + c.w]), lo = low.length ? [low[0][0], Math.max(...low.map(q => q[1]))] : [0, L], spans = []; let at = name === 'B' ? lo[0] : 0; const to = name === 'C' ? lo[1] : L; // on every stretch between tall cabinets
  for (const [a, b] of [...solid.sort((q, r) => q[0] - r[0]), [to, to]]) { if (Math.min(a, to) - at >= 3) spans.push([at, Math.min(a, to)]); at = Math.max(at, b); } if (!spans.length) return out;
  const hd = items.find(c => c.fam === 'H'), hasUp = items.some(c => c.kind === 'cab' && c.y >= 50 && c.fam !== 'H' && c.fam !== 'WR' && c.fam !== 'FS'), top = p.H.roof || p.H.top, C = room.ceiling, sheet = kind === 'slab', shelves = p.spec.uppers === 'shelves', hi = shelves ? C : sheet ? top : hasUp ? 54 : 66, win = room.wins[name];
  const seg = (a, b, y0, y1) => { if (b - a > .5 && y1 - y0 > .5) out.push([a, b, y0, y1]); };
  for (const [a0, b0] of spans) if (win) { const x0 = win.center - win.w / 2 - win.m, x1 = win.center + win.w / 2 + win.m; seg(a0, Math.min(b0, x0), 36, hi); seg(Math.max(a0, x1), b0, 36, hi); seg(Math.max(a0, x0), Math.min(b0, x1), 36, Math.min(hi, win.y - win.m)); if (sheet || shelves) seg(Math.max(a0, x0), Math.min(b0, x1), win.y + win.h + win.mt, hi); } else seg(a0, b0, 36, hi);
  for (const c of items) if (c.odd && c.h < 34 && !c.filler) {
    // over a bench there is no counter, so no backsplash, unless floating shelves hang there: then the tile comes down to the seat
    if (c.fam === 'BNH' && !shelves && !items.some(q => ['FS', 'WF'].includes(q.fam) && q.x < c.x + c.w - 3 && q.x + q.w > c.x + 3)) { for (const s of out.splice(0)) { if (s[2] !== 36) { out.push(s); continue; } if (c.x > s[0]) seg(s[0], Math.min(s[1], c.x), 36, s[3]); if (c.x + c.w < s[1]) seg(Math.max(s[0], c.x + c.w), s[1], 36, s[3]); } }
    else seg(c.x, c.x + c.w, c.h + 1.5, 36); }
  // beside a bench, or where cabinets were taken away, no strip of backsplash stays on the bare wall
  if (!shelves && (items.some(c => c.fam === 'BNH') || (p.gone || []).some(g => g.wall === name))) { const on = items.filter(c => ['range', 'cooktop', 'rangetop', 'dw', 'wd', 'fridge', 'sink'].includes(c.kind) || c.kind === 'cab' && (c.y || 0) < 36 && (c.y || 0) + c.h > 33 && c.h < 50 && c.fam !== 'FS' && !c.panel).map(c => [c.x, c.x + c.w]).sort((q, r) => q[0] - r[0]), cv = []; for (const [a, b] of on) { const q = cv[cv.length - 1]; if (q && a - q[1] < 3.1) q[1] = Math.max(q[1], b); else cv.push([a, b]); }
    const sh = RB.shelfSpans(items, L); for (const s of out.splice(0)) { if (s[2] !== 36) { out.push(s); continue; } for (const [a, b] of cv.concat(sh.filter(([a, b]) => !cv.some(c => c[0] < b && c[1] > a)))) if (Math.min(b, s[1]) - Math.max(a, s[0]) > 3) seg(Math.max(a, s[0]), Math.min(b, s[1]), 36, s[3]); } }
  if (hd && hi < 66) seg(hd.x, hd.x + hd.w, 54, 66);
  // Chris: wherever there are floating shelves, the tile or slab behind them goes up to the ceiling
  if (!shelves) for (const [a, b] of RB.shelfSpans(items, L)) for (const [a0, b0] of spans) { const l = Math.max(a, a0), r = Math.min(b, b0), y = c => hd && c >= hd.x && c < hd.x + hd.w && hi < 66 ? 66 : hi; if (r - l < 1) continue; const cuts = [l, ...(hd ? [hd.x, hd.x + hd.w] : []), ...(win ? [win.center - win.w / 2 - win.m, win.center + win.w / 2 + win.m] : []), r].filter(q => q >= l && q <= r).sort((q, k) => q - k);
    for (let i = 0; i + 1 < cuts.length; i++) { const m = (cuts[i] + cuts[i + 1]) / 2, w = win && Math.abs(m - win.center) < win.w / 2 + win.m; if (!w) seg(cuts[i], cuts[i + 1], y(m), C); else { seg(cuts[i], cuts[i + 1], y(m), win.y - win.m); seg(cuts[i], cuts[i + 1], Math.max(y(m), win.y + win.h + win.mt), C); } } }
  // a window lower than a counter: no tile across its glass
  if (win && win.y < 39.9) { const x0 = win.center - win.w / 2 - win.m, x1 = win.center + win.w / 2 + win.m, y0 = win.y - win.mb, y1 = win.y + win.h + win.mt; for (const s of out.splice(0)) { const [a, b, c, d] = s; if (a > x1 - .1 || b < x0 + .1 || c > y1 - .1 || d < y0 + .1) { out.push(s); continue; } seg(a, Math.min(b, x0), c, d); seg(Math.max(a, x1), b, c, d); seg(Math.max(a, x0), Math.min(b, x1), c, Math.min(d, y0)); seg(Math.max(a, x0), Math.min(b, x1), Math.max(c, y1), d); } }
  return out;
};
/* Other stones by name, with the size a stone yard or the maker lists (December 2026), so a name a visitor types can fill in its size. */
RB.YARD = { 'Mont Blanc quartzite': [124, 75], 'Calacatta marble': [121, 79], 'Calacatta Gold marble': [117, 65], 'Bianco Carrara marble': [121, 65], 'Carrara marble': [121, 65], 'Statuario marble': [118, 76], 'Statuarietto marble': [128, 72], 'Arabescato marble': [120, 71], 'Crema Marfil marble': [124, 70], 'Nero Marquina marble': [117, 69], 'Paonazzo marble': [115, 71], 'Mystery White marble': [122, 77], 'Opal White marble': [120, 77], 'Calacatta Cremo marble': [120, 74], 'Calacatta Borghini marble': [129, 67], 'Azul Macaubas quartzite': [129, 80], 'Blue Bahia granite': [116, 83], 'Blue Mare quartzite': [122, 68], 'Sea Pearl quartzite': [123, 78], 'Vagli quartz': [131, 65], 'Vermont Black granite': [130, 79], 'Virginia Mist granite': [120, 78], 'White Galaxy granite': [129, 72], 'White River granite': [115, 79], 'River White granite': [136, 78], 'White Wave granite': [128, 76], 'Viscon White granite': [135, 79], 'Via Lactea granite': [125, 76], 'Titanium granite': [134, 79], 'Black Mist granite': [114, 76], 'Black Marinace granite': [122, 77], 'Marine Black soapstone': [121, 72], 'Barroca soapstone': [128, 74], 'Hematite soapstone': [118, 76], 'Vito Reale quartzite': [117, 76], 'Tiffany quartzite': [123, 76], 'Tordilho quartzite': [132, 75], 'Paramount quartzite': [127, 79], 'Phoenix Grey quartzite': [131, 78], 'Portomare quartzite': [124, 67], 'London Grey quartzite': [128, 78], 'Krypton quartzite': [122, 72], 'Gucci quartzite': [126, 77], 'Fusion quartzite': [129, 76], 'Fantasy Lux quartzite': [130, 78], 'Dolce Vita quartzite': [132, 69], 'Tahiti quartzite': [123, 78], 'Calacatta Destin quartzite': [134, 80], 'Calacatta Borghese dolomite': [126, 77], 'Shadow Storm marble': [115, 76], 'Blue Dunes granite': [122, 78], 'Dallas White granite': [130, 79], 'Green Ubatuba granite': [124, 77], 'Uba Tuba granite': [124, 77], 'Santa Cecilia granite': [117, 83], 'Bengal White granite': [123, 77], 'Alpha White granite': [116, 78], 'Jet Mist granite': [125, 70], 'Silver Pearl granite': [136, 79], 'Blue Pearl granite': [114, 80], 'Elegant Gray granite': [127, 82], 'White Ornamental granite': [128, 76], 'Crystal quartzite': [103, 73], 'White Onyx': [105, 66], 'Travertine': [124, 61], 'Cambria Torquay quartz': [132, 65.5], 'Cambria Portrush quartz': [132, 65.5], 'Calacatta Lara quartz': [128, 63], 'Statuario Venato quartz': [128, 63], 'Hanstone Montauk quartz': [130, 65], 'Silestone Calacatta Gold quartz': [128, 63] };
// makers whose slabs mostly come in one size, then what is usual for a kind of stone
const MAKERS = { cambria: [132, 65.5], caesarstone: [120, 56.5], silestone: [128, 63], hanstone: [130, 65], wilsonart: [126, 61], vadara: [128, 63], msi: [126, 63], porcelain: [126, 63], dekton: [126, 63] }, KINDS = { quartzite: [114, 69], granite: [114, 69], marble: [114, 69], dolomite: [114, 69], soapstone: [118, 72], onyx: [105, 66], limestone: [114, 65], quartz: PLAIN };
const words = s => String(s || '').toLowerCase().replace(/grey/g, 'gray').replace(/montblanc/g, 'mont blanc').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean), KIND = [...Object.keys(KINDS), 'natural', 'stone', 'leathered', 'honed', 'polished', 'slab'];
/* The slab size for a stone name: { size, name, how }. how: 'name' when that stone is listed, 'maker' or 'kind' when only that much is known. */
RB.findSlab = text => {
  const w = words(text), own = w.filter(q => !KIND.includes(q)), kind = w.find(q => KINDS[q]); if (!w.length) return null; let best = null;
  if (own.length) for (const [n, size] of [...Object.entries(RB.SLABS), ...Object.entries(RB.YARD)]) {
    const q = words(n), o = q.filter(x => !KIND.includes(x)), k = q.find(x => KINDS[x]); if (kind && k && k !== kind || !o.every(x => own.includes(x))) continue; const extra = own.length - o.length; if (!best || extra < best.extra) best = { size, name: n, how: 'name', extra };
  }
  if (best && best.extra < 2 && !own.some(q => MAKERS[q] && !words(best.name).includes(q))) return best; const m = own.find(q => MAKERS[q]); if (m) return { size: MAKERS[m], name: m[0].toUpperCase() + m.slice(1), how: 'maker' };
  return kind ? { size: KINDS[kind], name: kind, how: 'kind' } : null;
};

// ---------- edge profiles, from the countertops page of the website
/* name, layers. One layer is a single thickness of stone; two layers are a second strip under the first, so the front looks thicker.
   Each layer is [shape, how far it stands past the one above]. */
RB.EDGES = {
  mitered: ['Mitered', [['eased', 0], ['eased', 0]], 1], eased: ['Eased', [['eased', 0]]], halfbevel: ['Half bevel', [['bevel', 0]]], quarter: ['Quarter round', [['quarter', 0]]], half: ['Half round', [['half', 0]]], ogee: ['Ogee', [['ogee', 0]]], coveogee: ['Cove ogee', [['coveogee', 0]]], pencil: ['Triple pencil', [['pencil', 0]]], chiseled: ['Chiseled', [['chiseled', 0]]],
  easedeased: ['Eased on eased', [['eased', 0], ['eased', 0]]], bevelEased: ['Half bevel on eased', [['bevel', 0], ['eased', 0]]], halfEased: ['Half round on eased', [['quarter', 0], ['eased', 0]]], ogeeEased: ['Ogee on eased', [['ogee', 0], ['eased', 0]]], ogeeHalf: ['Ogee on half round', [['ogee', 0], ['half', 1]]], ogeeInverted: ['Ogee on inverted ogee', [['ogee', 0], ['inverted', 0]]],
  ogeeShifted: ['Ogee on ogee, shifted', [['ogee', 0], ['ogee', 1]]], ogeeQuarter: ['Ogee on quarter round', [['ogee', 0], ['quarter', 1]]], quarterHalf: ['Quarter round on half round', [['quarter', 0], ['half', 1]]], pencilHalf: ['Triple pencil on half round', [['pencil', 0], ['half', 1]]], ogeeOgee: ['Ogee on ogee', [['ogee', 0], ['ogee', 0]]]
};
const STRIP = 2;                                             // width of the drop edge: 1 1/2" finished, plus the cut and the miter
const arc = (cx, cy, r, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
// one layer h tall: points from its top inner edge at [0, 0] down to its lowest outer point, as [out, up]
const LAYER = {
  eased: h => [[0, 0], ...arc(0, -.09, .09, 90, 0, 3), [.09, -h]], bevel: h => [[0, 0], [h * .5, -h * .5], [h * .5, -h]], quarter: h => [[0, 0], ...arc(0, -h * .5, h * .5, 90, 0, 8), [h * .5, -h]],
  half: h => [[0, 0], ...arc(0, -h * .5, h * .5, 90, -90, 12)], ogee: h => { const r = h * .36; return [[0, 0], [0, -h * .12], ...arc(r, -h * .12, r, 180, 270, 6), ...arc(r, -h * .12 - 2 * r, r, 90, 0, 6), [2 * r, -h]]; },
  inverted: h => { const r = h * .4; return [[0, 0], [0, -h * .1], ...arc(-r, -h * .1, r, 0, -90, 6), ...arc(-r, -h * .1 - 2 * r, r, 90, 180, 6), [-2 * r, -h]]; }, coveogee: h => { const r = h * .24, s = h * .14; return [[0, 0], [0, -s], ...arc(r, -s, r, 180, 270, 5), [r + s, -s - r], [r + s, -2 * s - r], ...arc(2 * r + s, -2 * s - r, r, 180, 270, 5), [2 * r + s + r * .4, -h]]; },
  pencil: h => { const r = h / 6, o = [[0, 0]]; for (let i = 0; i < 3; i++) o.push(...arc(i * r * 1.3, -r - 2 * r * i, r, 90, -60, 6)); o.push([r * 3.4, -h]); return o; }, chiseled: h => [[0, 0], [.1, -h * .1], [.05, -h * .2], [.2, -h * .3], [.12, -h * .45], [.22, -h * .58], [.1, -h * .72], [.2, -h * .85], [.12, -h]]
};
/* The outline of an edge on a top h thick, from the flat top at [0, 0] down to the underside, as [out, up], and how deep it cuts in. */
RB.edgeShape = (key, h) => {
  const L = (RB.EDGES[key] || RB.EDGES.mitered)[1], k = h / L.length, P = []; let x = 0;
  L.forEach(([shape, past], i) => { const q = LAYER[shape](k), y = -k * i; if (i) { const e = P[P.length - 1]; x = past ? e[0] : e[0] - (['eased'].includes(shape) ? .09 : 0); if (!past && shape === 'eased') { P.push([e[0], y - .02], [e[0], y - k]); return; } } for (const [a, b] of q) { const e = P[P.length - 1]; if (!e || Math.hypot(e[0] - x - a, e[1] - y - b) > .004) P.push([x + a, y + b]); } });
  const low = Math.min(...P.map(q => q[0]), 0), w = Math.max(...P.map(q => q[0])); return { pts: P.map(([a, b]) => [a - low, b]), w: w - low };
};

// ---------- pieces and joints
/* Places for the joints of a run from s to e that is longer than a slab: n - 1 cuts, each piece at most U long, none in a stretch that is
   off limits. Gives several good choices, best first. */
function cuts(s, e, U, off) {
  const L = e - s; if (L <= U + .01) return [[]]; const free = x => x - s >= 14 && e - x >= 14 && !off.some(([a, b]) => x > a && x < b), out = [];
  for (let n = Math.ceil(L / U); n <= 6 && !out.length; n++) {
    const walk = (at, left, got) => {                        // left: pieces still to cut from here
      if (left === 1) { if (e - at <= U + .01) out.push(got); return; } if (out.length > 400) return; const lo = Math.max(at + 14, e - U * (left - 1)), hi = Math.min(at + U, e - 14), can = []; for (let x = Math.ceil(lo); x <= hi; x += left > 2 ? 6 : 2) if (free(x)) can.push(x); if (free(hi) && !can.includes(hi) && hi >= lo) can.push(hi); for (const x of can) walk(x, left - 1, [...got, x]);
    }; walk(s, n, []);
  }
  if (!out.length) return null; const score = c => { let m = 1e9, p = s; for (const x of [...c, e]) { m = Math.min(m, x - p); p = x; } return m; };   // the shortest piece
  out.sort((a, b) => score(b) - score(a)); const pick = [out[0]], far = c => pick.every(q => q.some((x, i) => Math.abs(x - c[i]) > 8)); for (const c of [...out.sort((a, b) => a[0] - b[0]).slice(0, 1), out[out.length - 1], ...out]) { if (pick.length > 4) break; if (far(c)) pick.push(c); } return pick;
}
/* Lay the pieces out on slabs, straight cuts only. turn: pieces may be turned, which breaks the direction of the veins. */
function layOut(pieces, U, V, turn, mates) {
  const orders = [(a, b) => b.w * b.h - a.w * a.h, (a, b) => b.w - a.w, (a, b) => b.h - a.h, (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h)]; let best = null;
  const run = list => { for (const mode of [0, 1]) {
    const S = []; for (const p of list) {
      let hit = null; const look = (sl, si) => sl.free.forEach((f, fi) => { for (const t of [0, 1]) { if (t && !turn && !(p.w > U || p.h > V)) continue; const w = t ? p.h : p.w, h = t ? p.w : p.h; if (w > f[2] - SAW + .01 || h > f[3] - SAW + .01) continue; const c = si * 1e4 + Math.min(f[2] - w, f[3] - h) - (mates.some(m => m.includes(p) && m.some(q => q !== p && sl.items.some(i => i.p === q))) ? 1e4 : 0); if (!hit || c < hit.c) hit = { c, sl, fi, w, h, t }; } });
      S.forEach(look); if (!hit) { const sl = { items: [], free: [[0, 0, U + SAW, V + SAW]] }; look(sl, S.length); if (!hit) return; S.push(sl); }
      const { sl, fi, t } = hit, f = sl.free.splice(fi, 1)[0], w = hit.w + SAW, h = hit.h + SAW, r = f[2] - w, d = f[3] - h; sl.items.push({ p, x: f[0], y: f[1], w: hit.w, h: hit.h, t });
      const cut = mode ? r > d : r * f[3] > d * f[2]; const A = cut ? [f[0] + w, f[1], r, f[3]] : [f[0] + w, f[1], r, h], B = cut ? [f[0], f[1] + h, w, d] : [f[0], f[1] + h, f[2], d]; for (const q of [A, B]) if (q[2] > 1.5 && q[3] > 1.5) sl.free.push(q);
    }
    const split = mates.filter(m => !S.some(s => m.every(p => s.items.some(i => i.p === p)))).length, last = S.length ? S[S.length - 1].items.reduce((q, i) => q + i.w * i.h, 0) : 0, c = S.length * 1e6 + split * 1e5 + last; if (!best || c < best.c) best = { c, slabs: S, split };
  } };
  for (const o of orders) run([...pieces].sort(o)); let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 24; i++) run([...pieces].sort((a, b) => b.w * b.h * (.6 + rnd() * .8) - a.w * a.h * (.6 + rnd() * .8))); return best;
}
/* The outline of a top's piece, from the back left corner of its top, and the drop edges along it, each cut right beside the side it hangs from.
   cl, cr: how it meets a corner: m miter, am miter over an angled cabinet, ab butt joint over an angled cabinet,
   sb a corner sink base, which the piece covers whole; sbo the same with its end showing. */
RB.pieceShape = p => {
  const d = p.th, W = p.tw, X = p.ex || 0, [G, M] = RB.DIAG, side = (k, f) => { const l = k === 't' ? [[0, 0], [d * RB.TAN, d]] : k === 'm' ? [[0, 0], ...(X ? [[0, X]] : []), [D, d]] : k === 'am' ? [[0, 0], ...(X ? [[0, X]] : []), [M, X + M], [G, d]] : k === 'ab' ? [[0, 0], [0, X + G], [G - D, d]] : k && k[0] === 's' ? [[0, 0], [0, G], [D, G], [G, d]] : [[0, 0], [0, d]]; return f ? l.map(([x, y]) => [W - x, y]) : l; };
  const L = side(p.cl, 0), R = side(p.cr, 1), top = [...L, ...[...R].reverse()], e = p.ed || {}, drops = [], add = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .1) return; const n = [-(b[1] - a[1]) / l * STRIP, (b[0] - a[0]) / l * STRIP]; drops.push([a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]); };
  if (e.f) { let x = L[L.length - 1][0]; const end = R[R.length - 1][0]; for (const [a, b] of p.gaps || []) if (b > x && a < end) { add([x, d], [Math.max(x, a), d]); x = Math.min(b, end); } add([x, d], [end, d]); if (p.cl && p.cl[0] === 'a') add(L[1], L[2]); if (p.cr && p.cr[0] === 'a') add(R[2], R[1]); if (p.cl && p.cl[0] === 's') { add(L[2], L[3]); if (p.cl === 'sbo') add(L[1], L[2]); } if (p.cr && p.cr[0] === 's') { add(R[3], R[2]); if (p.cr === 'sbo') add(R[2], R[1]); } }
  if (e.b) add([W, 0], [0, 0]); if (e.l) add([0, 0], [0, d]); if (e.r) add([W, d], [W, 0]); const x0 = e.l ? -STRIP : 0, x1 = W + (e.r ? STRIP : 0); return { top, drops: drops.map(q => q.map(([x, y]) => [Math.min(x1, Math.max(x0, x)), y])) };
};
RB.dropLen = p => RB.pieceShape(p).drops.reduce((s, q) => s + Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), 0);
const WALL = { A: 'main wall', B: 'left wall', C: 'right wall', D: 'left angled wall', E: 'right angled wall' };
/* The whole takeoff, or null when the room has no stone. */
RB.stone = plan => {
  if (plan.stone !== undefined) return plan.stone; const S = plan.spec, R = plan.room, g = R.group; if (plan.errors.length) return plan.stone = null; const wood = RB.woodTop(S), iwood = plan.island && RB.woodTop(S, 1);
  const strip = STRIP, own = S.own, listed = own && RB.findSlab(own.name), size = look => own && look === S.counter.look ? own.l && own.w ? [own.l, own.w] : listed ? listed.size : PLAIN : RB.SLABS[look] || PLAIN;
  const near = c => { const q = RB.STONES.find(e => e[1].toLowerCase() === String(c).toLowerCase()); return q ? q[0] : ''; }, sideLook = S.splash.color.toLowerCase() === S.counter.color.toLowerCase() ? S.counter.look : near(S.splash.color) || 'Backsplash stone', itop = S.islandTop ? S.islandTop.look : S.counter.look;
  const parts = [], joints = [], notes = [], usable = look => { const [l, w] = size(look); return [l - 2 * EDGE, w - 2 * EDGE]; };
  // a straight run, which may need joints: name, look, start, end, depth, off-limit stretches, what lies under it, wall, minimum distance from a mitered corner
  const runs = []; const over = (its, x) => { const c = its.find(q => q.kind === 'cab' && !q.y && q.h < 36 && x > q.x && x < q.x + q.w); return c ? c.name.toLowerCase() : 'cabinets'; };
  const offs = its => its.flatMap(c => c.kind === 'sink' ? (([x, , w]) => [[x - 3, x + w + 3]])(RB.sinkHole(c)) : c.kind === 'basin' ? (([x, , w]) => [[x - 3, x + w + 3]])(RB.sinkHole(c)) : ['cooktop', 'range', 'rangetop'].includes(c.kind) ? [[c.x - 3, c.x + c.w + 3]] : c.kind === 'dw' ? [[c.x - 1, c.x + 25]] : c.fam === 'BEV' ? [[c.x - 1, c.x + c.w + 1]] : []);
  if (RB.kit(g)) {
    const legs = RB.topLegs(plan), mt = S.corner === 'miter' && !wood, ang = k => plan.walls.A.some(c => c.corner === k && ['DLS', 'DSB'].includes(c.ct)), sb = k => RB.sinkCorner(plan, k), sbk = k => legs[k][0] ? 'sb' : 'sbo', [G, M] = RB.DIAG, wide = k => ang(k) ? mt ? M : G : 0, kind = k => ang(k) ? mt ? 'am' : 'ab' : mt ? 'm' : '';
    for (const name of ['A', 'B', 'C', 'D', 'E']) { const its = plan.walls[name] || [], L = R[name];
      for (const [a, b] of RB.topRuns(plan, name).runs) {
        let s = a, e = b; const off = offs(its), leg = name === 'B' ? legs.l && legs.l[0] && legs.l[0][0] === a : name === 'C' && legs.r && legs.r[0] && legs.r[0][0] === a; let l = 0, r = 0;
        if (name === 'A') { l = legs.l && a < .3; r = legs.r && b > L - .3; if (l) off.push([-1, (ang('l') ? G : D) + 6]); if (r) off.push([L - (ang('r') ? G : D) - 6, L + 1]); }
        if (leg && name === 'B') { e = sb('l') ? L - G : mt ? L : L - D; off.push([L - (ang('l') ? G : D) - 6, L + 1]); } if (leg && name === 'C') { s = sb('r') ? G : mt ? 0 : D; off.push([-1, (ang('r') ? G : D) + 6]); }
        const tl = RB.topBend(plan, name, a, -1), tr = RB.topBend(plan, name, b, 1); if (tl) off.push([-1, D * RB.TAN + 6]); if (tr) off.push([L - D * RB.TAN - 6, L + 1]);
        const P = plan.pen, ex = P && P.wall === name ? P.over : 0, bl = P && P.wall === 'B' && l && !(mt && !sb('l')), br = P && P.wall === 'C' && r && !(mt && !sb('r')); if (bl) s -= P.over; if (br) e += P.over;     // at a butt joint the main wall's top runs on over the back of the peninsula
        runs.push({ id: name, wall: name, ex, look: S.counter.look, s, e, d: D + ex, off, its, name: `${ex ? 'peninsula' : WALL[name]} top`, l, r, leg, tl, tr, w0: name === 'A' ? l && (sb('l') ? G : mt && wide('l')) : leg && name === 'C' && !sb('r') && wide('r'), w1: name === 'A' ? r && (sb('r') ? G : mt && wide('r')) : leg && name === 'B' && !sb('l') && wide('l'),
          el: bl || !l && !(leg && name === 'C') && RB.topOpen(plan, name, a, -1), er: br || !r && !(leg && name === 'B') && RB.topOpen(plan, name, b, 1), cl: tl ? 't' : name === 'A' ? l && (sb('l') ? sbk('l') : mt && kind('l')) : leg && name === 'C' && !sb('r') && kind('r'), cr: tr ? 't' : name === 'A' ? r && (sb('r') ? sbk('r') : mt && kind('r')) : leg && name === 'B' && !sb('l') && kind('l') });   // w0, w1: how deep the first and last pieces are where they reach out to an angled corner
        // only the corner cabinet stands on that side: a short return
        for (const [on, k, side] of [[l, 'l', 'B'], [r, 'r', 'C']]) if (on && !legs[k][0] && !sb(k)) runs.push({ id: side, wall: side, look: S.counter.look, s: 0, e: mt ? 36 : 36 - D, d: D, off: [], its: [], name: `${WALL[side]} return`, leg: 1, stub: 1, [side === 'B' ? 'w1' : 'w0']: wide(k), [side === 'B' ? 'el' : 'er']: 1, [side === 'B' ? 'cr' : 'cl']: kind(k) });
      } }
    const Lr = legs.l, Rr = legs.r, aRuns = RB.topRuns(plan, 'A').runs, end = aRuns[aRuns.length - 1];
    if (!wood && Lr && legs.l[0] && sb('l')) joints.push({ kind: 'butt', wall: 'A', from: [0, G], to: [D, G], text: 'Butt joint beside the corner sink base on the left' }); if (!wood && Rr && legs.r[0] && sb('r')) joints.push({ kind: 'butt', wall: 'A', from: [R.A, G], to: [R.A - D, G], text: 'Butt joint beside the corner sink base on the right' });
    if (!wood && Lr && !sb('l') && aRuns[0] && aRuns[0][0] < .3) joints.push({ kind: S.corner, wall: 'A', from: mt ? [0, 0] : [0, D], to: ang('l') ? mt ? [M, M] : [G, D] : [D, D], text: `${mt ? 'Miter' : 'Butt'} joint at the left corner, over the corner cabinet` });
    if (!wood && Rr && !sb('r') && end && end[1] > R.A - .3) joints.push({ kind: S.corner, wall: 'A', from: mt ? [R.A, 0] : [R.A, D], to: ang('r') ? mt ? [R.A - M, M] : [R.A - G, D] : [R.A - D, D], text: `${mt ? 'Miter' : 'Butt'} joint at the right corner, over the corner cabinet` });
    if (!wood) for (const [k, s, o, w] of [['A', -1, 'D', 'between the main wall and the left angled wall'], ['A', 1, 'E', 'between the main wall and the right angled wall'], ['B', 1, 'D', 'between the left wall and the left angled wall'], ['C', -1, 'E', 'between the right wall and the right angled wall']]) if (runs.some(r => r.id === k && (s < 0 ? r.tl : r.tr))) { const x = s < 0 ? 0 : R[k]; joints.push({ kind: 'miter', wall: k, from: [x, 0], to: [x - s * D * RB.TAN, D], text: `Miter joint ${R.ang.length > 1 ? w : w.replace(/(left|right) angled/, 'angled')}` }); }
    const I = plan.island; if (I) {
      const wf = I.ends === 'waterfall', out = wf || I.ends === 'shelves' ? 1.5 : 2.5, W = I.used + 2 * out, H = I.d + 1.5 + I.overhang, X0 = I.x - out, off = offs(I.items).map(([a, b]) => [I.x + I.used - b, I.x + I.used - a]), its = I.items.map(c => ({ ...c, x: I.x + I.used - c.x - (c.w || 0) }));
      runs.push({ id: 'I', wall: 'I', look: itop, s: X0, e: X0 + W, d: H, off, its, name: 'island top', isl: 1, wf, el: !wf, er: !wf }); if (wf && !iwood) for (const k of ['left', 'right']) parts.push({ look: itop, w: 36, h: H + 2 * strip, tw: 36, th: H, ed: { b: 1, f: 1 }, name: `Island waterfall, ${k} end`, fall: 1 });
      if (wf && !iwood) joints.push({ kind: 'miter', wall: 'I', fall: 1, text: 'Miter joints where the island top turns down at both ends, so the veins run down to the floor' });
      if (I.legs === 'none' && I.overhang > 12) { const n = W < 36 ? 1 : Math.max(2, Math.ceil((W - 12) / 24) + 1); plan.brackets = { n, over: I.overhang }; }
    }
    if (plan.pen && plan.pen.over > 12) { const w = R[plan.pen.wall]; plan.penBrackets = { n: Math.max(2, Math.ceil((w - 12) / 24) + 1), over: plan.pen.over }; }
  } else if (plan.top) { const t = plan.top; runs.push({ id: 'A', wall: 'A', look: S.counter.look, s: t.x - .4, e: t.x + t.w + .4, d: t.d, off: offs(plan.walls.A), its: plan.walls.A, name: 'vanity top', el: t.x > 1 || R.ang.includes('l'), er: t.x + t.w < R.A - 1 || R.ang.includes('r') }); }
  for (const k of Object.keys(plan.walls)) for (const c of plan.walls[k].filter(c => c.fam === 'DTP' && c.top)) runs.push({ id: k, wall: k, look: S.counter.look, s: c.x, e: c.x + c.w, d: c.d, off: [], its: plan.walls[k], name: g === 'office' ? 'desk or counter top' : 'cabinet top', el: RB.deskOpen(plan, c, -1), er: RB.deskOpen(plan, c, 1), y: c.y + c.h });
  // wood tops come from the shop, not from a slab
  // a top comes out past a tall panel or cabinet it ends at, so that end is finished too (Chris, 2027-01-01)
  const past = r => { if (r.isl || !plan.walls[r.id]) return ''; const at = (x, s) => plan.walls[r.id].some(q => ['cab', 'fridge'].includes(q.kind) && !q.filler && q.fam !== 'DTP' && !(q.y > 1) && q.h > 40 && q.d < r.d - .1 && Math.abs((s < 0 ? q.x + q.w : q.x) - x) < 1); return (r.el || at(r.s, -1) ? 'l' : '') + (r.er || at(r.e, 1) ? 'r' : ''); };
  for (const r of runs) { r.fe = past(r); if (!iwood && r.isl || wood || r.y !== undefined) continue; const n = (r.fe.includes('l') && !r.el) + (r.fe.includes('r') && !r.er); if (n) notes.push(`The ${r.name} comes out past the tall panel at ${n > 1 ? 'both ends' : r.fe.includes('l') && !r.el ? 'its left end' : 'its right end'}, so the edge is finished there too.`); }
  plan.woodTops = []; for (const r of [...runs]) { const f = r.id === 'I' ? iwood : wood; if (!f) continue; runs.splice(runs.indexOf(r), 1); if (r.y !== undefined) continue; plan.woodTops.push({ name: r.name.replace(/^\w/, q => q.toLowerCase()), w: r.e - r.s, d: r.d, fin: f, fe: r.fe }); if (r.wf) for (const k of ['left', 'right']) plan.woodTops.push({ name: `island waterfall, ${k} end`, w: 36, d: r.d, fin: f }); }
  // slab backsplash
  if (S.splash.kind === 'slab' && (g === 'bath' || RB.kit(g))) {
    const [U, V] = usable(sideLook), put = (w, h, name) => { const n = Math.ceil((w - .01) / U), m = Math.ceil((h - .01) / V); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) parts.push({ look: sideLook, w: w / n, h: h / m, name, side: 1 }); if (n > 1) notes.push(`The backsplash on the ${name.replace('Backsplash, ', '')} is longer than a slab, so it has ${n > 2 ? n - 1 + ' joints' : 'a joint'}.`); };
    if (g === 'bath') { const t = plan.top; if (t) parts.push({ look: S.counter.look, w: t.w, h: 4, name: 'Backsplash, vanity', side: 1 }); } else for (const k of Object.keys(plan.walls)) for (const [a, b, y0, y1] of RB.splashOn(plan, k)) put(b - a, y1 - y0, `Backsplash, ${WALL[k]}`);
  }
  // each run's choices of joints
  const opts = runs.map(r => { const [U, V] = usable(r.look), L = r.e - r.s; r.V = V; r.U = U; r.xl = r.el ? strip : 0; r.xr = r.er ? strip : 0;
    // a top that only just fits a slab stays in one piece: the drop edge of an end is then cut beside it instead
    if (L <= U) { if (L + r.xl + r.xr > U && r.xr) r.xr = 0; if (L + r.xl + r.xr > U) r.xl = 0; } const c = cuts(r.s - r.xl, r.e + r.xr, U, r.off); if (c) return c; notes.push(`The ${r.name} is longer than a slab, and there is no good place for a joint. The stone shop should look at it.`); const n = Math.ceil((r.e - r.s) / U); return [Array.from({ length: n - 1 }, (_, i) => r.s + (r.e - r.s) * (i + 1) / n)]; });
  const build = pick => {
    const all = [...parts], mates = []; const ends = {};
    runs.forEach((r, i) => {
      const at = [r.s - r.xl, ...pick[i], r.e + r.xr], mine = [], n = at.length - 1, rows = r.d > r.V ? 2 : 1, th = r.d / rows, room = r.V - th; // room: what is left of the slab's width beside the top
      const f = room >= strip ? 1 : 0, bk = (r.isl || r.ex) && (rows > 1 ? f : room >= 2 * strip ? 1 : 0), cut = (w, side) => all.push({ look: r.look, w, h: strip, name: `Drop edge, ${side}`, strip: 1 });
      const farm = r.its.filter(c => c.kind === 'sink' && c.farm).map(RB.sinkHole);
      for (let k = 0; k < n; k++) {
        const first = !k, last = k + 1 === n, l = first && r.xl ? 1 : 0, rt = last && r.xr ? 1 : 0, x0 = at[k] + (l ? strip : 0), tw = at[k + 1] - (rt ? strip : 0) - x0, nm = r.name[0].toUpperCase() + r.name.slice(1) + (n > 1 ? `, piece ${k + 1}` : '');
        for (let q = 0; q < rows; q++) {
          const ed = { l, r: rt, f: rows > 1 ? f && q : f, b: rows > 1 ? f && !q : bk }, deep = Math.max(th, first && r.w0 ? r.w0 + (r.ex || 0) : 0, last && r.w1 ? r.w1 + (r.ex || 0) : 0), p = { look: r.look, w: at[k + 1] - at[k], h: deep + strip * ((ed.f ? 1 : 0) + (ed.b ? 1 : 0)), tw, th, ed, ex: r.ex || 0, cl: first && r.cl || '', cr: last && r.cr || '', gaps: farm.map(([x, , w]) => [x - x0, x - x0 + w]), name: rows > 1 ? `${nm}, ${q ? 'seating' : 'working'} side` : nm, run: r.id };
          all.push(p); mine.push(p);
        }
        if (!f) cut(tw, r.isl ? 'long side' : 'front'); if ((r.isl || r.ex) && !bk) cut(tw, 'long side');
      }
      if (r.el && !r.xl) cut(r.d, 'end'); if (r.er && !r.xr) cut(r.d, 'end');
      if (r.id === 'A') { if (r.l) ends.B = mine[0]; if (r.r) ends.C = mine[mine.length - 1]; } if (r.leg) r.near = r.id === 'B' && !r.stub ? mine[mine.length - 1] : mine[0]; if (r.wf) for (const p of parts.filter(q => q.fall)) mates.push([p, p.name.includes('left') ? mine[0] : mine[mine.length - 1]]); if (r.tl) ends[r.id + 'l'] = mine[0]; if (r.tr) ends[r.id + 'r'] = mine[mine.length - 1];
    });
    for (const [p, q] of [['Al', 'Dr'], ['Ar', 'El'], ['Br', 'Dl'], ['Cl', 'Er']]) if (ends[p] && ends[q]) mates.push([ends[p], ends[q]]);
    for (const r of runs) if (r.leg && ends[r.id]) mates.push([ends[r.id], r.near]); return { all, mates };
  };
  const looks = [...new Set([...runs.map(r => r.look), ...parts.map(p => p.look)])]; let best = null, tries = 0; const go = (i, pick) => {
    if (i < runs.length) { for (const c of opts[i]) go(i + 1, [...pick, c]); return; } if (tries++ > 40) return; const { all, mates } = build(pick), groups = []; let c = 0;
    for (const look of looks) { const [U, V] = usable(look), l = all.filter(p => p.look === look), st = RB.STONES.find(q => q[0] === look), vein = own && look === S.counter.look ? true : !!(st && st[2]), r = l.length ? layOut(l, U, V, !vein, vein ? mates.filter(m => l.includes(m[0])) : []) : null; if (l.length && !r) return; if (r) { groups.push({ look, l, r, vein }); c += r.c; } }
    c += pick.flat().length * 10; if (!best || c < best.c - 1) best = { c, groups, pick };
  }; go(0, []); if (!best) { notes.push('One piece is larger than a slab, so the stone shop has to plan this one.'); return plan.stone = { groups: [], joints, notes, area: 0, slabs: 0 }; }
  runs.forEach((r, i) => best.pick[i].forEach(x => { const on = r.isl ? r.its : r.its; joints.push({ kind: 'straight', wall: r.wall, from: [x, r.isl ? plan.island.z - 1.5 : -(r.ex || 0)], to: [x, r.isl ? plan.island.z - 1.5 + r.d : r.d - (r.ex || 0)], text: `Straight joint in the ${r.name}, ${Math.floor(Math.round(x - (r.isl ? r.s : 0)) / 12)}' ${Math.round(x - (r.isl ? r.s : 0)) % 12}" from its left end, over the ${over(on, x)}` }); }));
  for (const r of runs) if (r.isl && r.d > r.V) { const z = plan.island.z - 1.5 + r.d / 2; joints.push({ kind: 'straight', wall: 'I', from: [r.s, z], to: [r.e, z], text: 'Straight joint along the length of the island, because it is deeper than a slab' }); }
  if (best.groups.some(q => q.l.some(p => p.strip))) notes.push('One top nearly fills its slab, so part of its drop edge is cut from another place on the slab. The stone shop should match the veins there.');
  let dropFt = 0, dropSq = 0; for (const p of best.groups.flatMap(q => q.l)) { const w = p.strip ? p.w : p.ed ? RB.dropLen(p) : 0; dropFt += w / 12; dropSq += w * strip / 144; }
  const groups = best.groups.map(({ look, l, r, vein }) => { const mine = own && look === S.counter.look, [a, b] = size(look), area = l.reduce((s, p) => s + p.w * p.h, 0) / 144; l.filter(p => !p.strip).forEach((p, i) => { p.tag = String.fromCharCode(65 + i % 26); });
    return { look: mine ? own.name || 'Your stone' : look, own: mine ? 1 : 0, l: a, w: b, how: mine ? own.l && own.w ? 'given' : listed ? listed.how : 'guess' : RB.SLABS[look] ? 'name' : 'kind', natural: mine ? !/quartz\b|porcelain|cambria|caesarstone|silestone/i.test(own.name || '') : natural(look), vein, area, n: r.slabs.length, split: r.split, slabs: r.slabs, pieces: l, used: area / (a * b / 144 * r.slabs.length) }; });
  return plan.stone = { groups, joints, notes, drop: { ft: dropFt, sq: dropSq, w: strip }, brackets: plan.brackets || null, penBrackets: plan.penBrackets || null, area: groups.reduce((s, q) => s + q.area, 0), slabs: groups.reduce((s, q) => s + q.n, 0) };
};
RB.natural = natural;

// ---------- the takeoff in words
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, sq = v => `${Math.round(v * 10) / 10} sq ft`;
// where a slab size comes from
RB.slabNote = q => q.how === 'given' ? 'the size you entered' : q.how === 'name' ? (q.natural ? 'a typical size for this stone' : 'the size this stone is listed in') : q.how === 'maker' ? 'the usual size from this maker' : q.how === 'guess' ? 'a typical slab size, because we have none for this stone' : 'a typical size for this kind of stone';
RB.stoneLines = plan => {
  const t = RB.stone(plan), S = plan.spec; if (!t || !t.groups.length) return t && t.notes.length ? t.notes : [];
  return [...t.groups.map(q => `${q.look}: ${plural(q.n, 'slab')}, ${q.l}" x ${q.w}" (${RB.slabNote(q)}). ${sq(q.area)} of pieces, ${Math.round(q.used * 100)}% of the stone used.`), `Edge profile: ${RB.EDGES[S.edge][0]}`, ...(t.drop.ft ? [`Drop edges: ${Math.round(t.drop.ft)} ft in all, ${sq(t.drop.sq)}, counted in the pieces above. Each is cut from the slab right beside its top, so the veins run on down the edge.`] : []),
    ...t.joints.map(j => j.text), ...(t.brackets ? [`Countertop brackets: ${t.brackets.n}, for the ${t.brackets.over}" overhang, no more than 24" apart`] : []), ...(t.penBrackets ? [`Countertop brackets for the peninsula: ${t.penBrackets.n}, for the ${t.penBrackets.over}" overhang, no more than 24" apart`] : []), ...(t.groups.some(q => q.vein && q.split) ? ['The two sides of a miter land on different slabs, so ask for slabs cut next to each other from the same block to carry the veins.'] : []), ...t.notes];
};
}
