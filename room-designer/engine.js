/* Turns a room size and a design brief into real catalog cabinets, placed to the inch.
   No drawing here: planRoom() returns numbers and codes only, so the same file can run
   in this page, on the website, or on a server. Units are inches.
   Each wall is planned left to right as you face it: x across, y up, z out from the wall. */
{
const RB = globalThis.RB;
/* Standard cabinets come first; what is left over goes to the walls as fillers, cut from the catalog's 3" and 6" ones.
   WALL is what every end against a wall keeps, so the leftover lands close to 1 1/2" there, like the finished ends. */
RB.TOPOUT = 1.5;     // every top comes out 1-1/2" past the cabinet box, about 3/4" past the doors (Chris, 2027-01-01)
RB.SHELF = 3;       // floating shelves are 3" thick (Chris, 2027-01-01). The printed catalog says 2" on page 46
const WALL2 = .75, WALL1 = .5, FREE = { B: 'l', C: 'r' }, angAt = (room, k) => { const g = [...room.ang || ''].filter(e => !(room.bent || '').includes(e)).join(''), two = s => room[s] && room.shape !== 'one' && [s === 'B' ? 'L-left' : 'L-right', 'U'].includes(room.shape); return k === 'A' ? g : k === 'D' ? two('B') ? '' : 'l' : k === 'E' ? two('C') ? '' : 'r' : k === 'B' ? g.includes('l') ? 'r' : '' : g.includes('r') ? 'l' : ''; },
  freeOf = (plan, k) => (FREE[k] || '') + (k === 'A' ? { B: 'l', C: 'r' }[plan.room.pen] || '' : '') + angAt(plan.room, k) + (k === 'A' && plan.opened || '');     // opened: ends of the main wall the visitor says have no wall there; openEnds sets it. ends with no wall square against them. angAt: the ends that stop at an angled wall       // room kept at each of two walls, and at a single one. FREE: side walls, the end away from the corner stands free
const f3 = n => Math.floor(n / 3 + 1e-6) * 3;
const range = (a, b, s = 3) => { const r = []; for (let i = a; i <= b; i += s) r.push(i); return r; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pick = (v, list, d) => list.includes(v) ? v : d;

/* Split a length (multiple of 3) into listed widths, as close as possible to a preferred width. */
function fill(len, widths, pref = 30, solo = 0) {          // solo: widths up to this have one door, so they come in pairs where the wall allows
  len = f3(len); if (solo) { const l = fillPairs(len, widths, pref, solo); if (l) return l; } const best = [{ c: 0, l: [] }];
  for (let n = 3; n <= len; n += 3) {
    let b = null;
    for (const w of widths) { const p = best[n - w]; if (!p) continue;
      const c = p.c + ((w - pref) / 6) ** 2 + 1.5 + (p.l.length && p.l[p.l.length - 1] !== w ? 1 : 0); if (!b || c < b.c) b = { c, l: [...p.l, w] }; }
    best[n] = b;
  }
  for (let n = len; n > 0; n -= 3) if (best[n]) return best[n].l;
  return [];
}

/* The same widths left and right of the middle, all of them listed. */
function mirror(len, widths, pref = 30) {
  let best = null; const cost = l => l.reduce((s, w, i) => s + ((w - pref) / 6) ** 2 + 1.5 + (i && l[i - 1] !== w ? .5 : 0), 0);
  for (const m of [0, ...widths]) { const h = (len - m) / 2, l = h > 0 ? fill(h, widths, pref) : []; if (h < 0 || Math.abs(l.reduce((a, b) => a + b, 0) - h) > .01) continue; const a = [...l, ...(m ? [m] : []), ...[...l].reverse()], c = cost(a); if (a.length && (!best || c < best.c)) best = { c, a }; }
  return best ? best.a : null;
}
/* A filler between a cabinet and the wall, as tall as the cabinet. */
const filler = (w, h, d, o = {}) => { const t = h > 60 ? 't' : o.y >= 36 ? 'u' : 'b', big = w > 3.01, k = big ? 'F696' : { t: 'F396', u: 'F342', b: 'F3B' }[t]; return { ...cab({ t: 'F396', u: 'F342', b: 'F3B' }[t], k, w, h, d, o), filler: 1 }; };
// both walls of a room without a corner: fillers from the walls to where the cabinets start and end
const toWalls = (out, L, x0, x1, h, d, o = {}) => { if (x0 >= .2 && x0 <= 6.01) out.push(filler(x0, h, d, { ...o, x: 0 })); if (L - x1 >= .2 && L - x1 <= 6.01) out.push(filler(L - x1, h, d, { ...o, x: x1 })); };

function fillPairs(len, widths, pref, solo) {
  const best = [[{ c: 0, l: [] }, null]]; if (len < 30) return null;
  for (let n = 3; n <= len; n += 3) { best[n] = [null, null]; for (const w of widths) for (const p of [0, 1]) { const q = best[n - w] && best[n - w][p]; if (!q) continue; const o = w <= solo ? 1 - p : p, c = q.c + ((w - pref) / 6) ** 2 + 1.5 + (q.l.length && q.l[q.l.length - 1] !== w ? 1 : 0); if (!best[n][o] || c < best[n][o].c) best[n][o] = { c, l: [...q.l, w] }; } }
  for (let n = len; n > len - 3 && n > 0; n -= 3) if (best[n][0]) return best[n][0].l;
  return null;
}

// ---------- fronts: rectangles on the face of a cabinet, from its bottom-left corner
const R = 1 / 16;
const row = (x, y, w, h, n, t, o = {}) => range(0, n - 1, 1).map(i => {
  const fw = w / n; return { x: x + i * fw + R, y: y + R, w: fw - 2 * R, h: h - 2 * R, t, hinge: n === 1 ? 'l' : i % 2 ? 'r' : 'l', ...o }; });
const stack = (w, top, hs) => { const f = []; let y = top; for (const [h, t, n = 1, o] of hs) { y -= h; f.push(...row(0, y, w, h, n, t, o)); } return f; };
const nd = w => w >= 27 ? 2 : 1;

const NAMES = {
  B: 'Base, drawer over doors', BFH: 'Base, full-height doors', BO: 'Open base with shelf', SBI: 'Sink base, drawer at the bottom', '3DB': 'Three-drawer base', '2DB': 'Two-drawer base for pots and pans',
  '4DB': 'Four-drawer base', SB: 'Sink base', FSB: 'Farmhouse sink base', BWPD: 'Waste pullout with drawer', BSP: 'Spice pullout', RTB: 'Rangetop base',
  LS: 'Lazy susan corner base', W: 'Wall cabinet', WS: 'Stacked wall cabinet', WOS: 'Open shelf wall cabinet', WDC: 'Diagonal corner wall cabinet',
  WR: 'Over-refrigerator cabinet, 24" deep', WL: 'Lift-up door wall cabinet', T: 'Tall pantry', TFH: 'Tall cabinet, full height', TBL: 'Tall cabinet, split at counter height',
  T3D: 'Tall pantry with three drawers', OC: 'Single oven cabinet', DOC: 'Oven and microwave cabinet', DOC2: 'Double oven cabinet', TM: 'Tall microwave cabinet', TM3D: 'Tall microwave cabinet, three drawers', BM: 'Base microwave cabinet', BMD: 'Base cabinet for a microwave drawer', WM: 'Wall microwave cabinet', CB: 'Cooktop base', BTD: 'Tray pullout', BUP: 'Utensil pullout', BKB: 'Knife block pullout', BWP: 'Waste pullout', '5DB': 'Five-drawer base', BSD: 'Narrow drawer stack', WF: 'Floating shelves', F696: 'Tall filler', BOE12: 'Open end shelves', DWP: 'Dishwasher end panel', VSB: 'Vanity sink base', VDB: 'Vanity drawer base',
  BNH: 'Bench seat with a lift-up top', BEV: 'Beverage fridge', TBV: 'Tall cabinet over a beverage fridge',
  VC: 'Vanity combination', FVSB: 'Floating vanity, sink', FV3D: 'Floating vanity, three drawers', VFS: 'Furniture-style vanity', VT: 'Linen tower', VCT: 'Countertop tower',
  D3DB: 'Desk drawer base', DFD: 'Desk file drawers', D2DF: 'Desk base, two drawers over a file drawer', DB: 'Desk base, drawer and door', DBFH: 'Desk base, full-height door', B2D: 'Base, drawer over two doors', BFH2D: 'Base, two full-height doors', SB2F: 'Sink base, two false fronts', BB: 'Blind corner base', BBFH: 'Blind corner base, full-height door', T1D: 'Tall pantry with one drawer', T2D: 'Tall pantry with two drawers', T3T: 'Tall pantry, three doors high', TB: 'Broom and utility cabinet', THD: 'Hidden pantry door', OC3D: 'Single oven cabinet, three drawers', WSP: 'Wall spice pullout', WBL: 'Bi-fold lift-up wall cabinet', AG: 'Appliance garage', AGL: 'Appliance garage, lift-up door', WWX: 'Wine X cabinet', WWL: 'Wine lattice cabinet', WWC: 'Wine cubbies', WC1: 'Counter cabinet, one drawer', WC2: 'Counter cabinet, two drawers', WC3: 'Counter cabinet, three drawers', V2DB: 'Vanity base, two drawers', VBFH: 'Vanity base, full-height doors', VH: 'Vanity hamper pullout', VHD: 'Vanity hamper pullout with drawer', VB: 'Vanity base, drawer over door', VSBD: 'Vanity sink base with drawer', VSBI: 'Vanity sink base, drawer at the bottom', VSB1: 'Vanity sink base, one door', VSB2F: 'Vanity sink base, two false fronts', FV2D: 'Floating vanity, two drawers', FVD: 'Floating vanity, drawer over doors', FVO: 'Floating vanity, drawer over open shelf', FVB: 'Floating vanity, doors', KD: 'Knee drawer', '1DB': 'Low single drawer', H: 'Wood range hood',
  PNL15: 'Finished end, 1 1/2" thick', IBP96: 'Island back panel, 96"', IBP48: 'Island back panel, 48"', BEP: 'Base end panel', F3B: 'Base filler', F396: 'Tall filler', F342: 'Wall filler',
  FS: 'Floating shelf', MAN: 'Mantel', DTP: 'Desk or bench top', CROWN: 'Crown moulding, Camelback shaker', LTR: 'Light rail', HX: 'Range hood', SBD: 'Sink base with drawer'
};

/* One cabinet. fam = family, code = catalog code, mods = change codes from catalog page 47. */
function cab(fam, code, w, h, d, o = {}) {
  const c = { kind: 'cab', fam, code, mods: o.mods || [], w, h, d, y: o.y || 0, toe: o.toe ?? (o.y ? 0 : 4), fronts: [], fin: o.fin || 'main', name: NAMES[fam] || fam, ...(o.x !== undefined ? { x: o.x } : {}) };
  if (fam === 'BEV' || fam === 'TBV') c.toe = 0;            // the fridge stands on the floor and breathes through its own grille
  const T = h - .19, n = nd(w), open = c.mods.includes('ND');
  const F = {
    B: () => stack(w, T, [[6, 'drawer', w >= 39 ? 2 : 1], [24.3, 'door', n]]),
    BFH: () => stack(w, T, [[30.3, 'door', n]]),
    '3DB': () => stack(w, T, [[6.1, 'drawer'], [12.1, 'drawer'], [12.1, 'drawer']]),
    '4DB': () => stack(w, T, [[6.1, 'drawer'], [6.1, 'drawer'], [9.05, 'drawer'], [9.05, 'drawer']]),
    '2DB': () => stack(w, T, [[15.15, 'drawer'], [15.15, 'drawer']]),
    RTB: () => stack(w, 26.4, [[11.2, 'drawer'], [11.2, 'drawer']]),
    SB: () => stack(w, T, [[6, 'false'], [24.3, 'door', n]]),
    FSB: () => stack(w, T - 10, [[20.3, 'door', n]]),
    BWPD: () => stack(w, T, [[6, 'drawer'], [24.3, 'pull']]),
    BSP: () => stack(w, T, [[30.3, 'pull']]), BTD: () => stack(w, T, [[30.3, 'pull']]), BUP: () => stack(w, T, [[30.3, 'pull']]), BKB: () => stack(w, T, [[30.3, 'pull']]), BWP: () => stack(w, T, [[30.3, 'pull']]),
    '5DB': () => stack(w, T, [[6, 'drawer'], [6, 'drawer'], [6.1, 'drawer'], [6.1, 'drawer'], [6.1, 'drawer']]), BSD: () => stack(w, T, [[6, 'drawer'], [6, 'drawer'], [6.1, 'drawer'], [6.1, 'drawer'], [6.1, 'drawer']]),
    BM: () => [...stack(w, 16.2, [[12.1, 'drawer']]), { t: 'micro', x: 1, y: 17, w: w - 2, h: 16.6 }], BMD: () => [...stack(w, 16.2, [[12.1, 'drawer']]), { t: 'mdraw', x: .5, y: 16.8, w: w - 1, h: 17.2 }],
    CB: () => stack(w, T, [[6, 'false'], [24.3, 'door', n]]),
    WM: () => [{ t: 'micro', x: 1, y: .8, w: w - 2, h: 16.6 }, ...row(0, 18, w, h - 18, 2, 'door', { up: 1 })], WF: () => [],
    B2D: () => stack(w, T, [[6, 'drawer'], [24.3, 'door', 2]]), BFH2D: () => stack(w, T, [[30.3, 'door', 2]]), SB2F: () => stack(w, T, [[6, 'false', 2], [24.3, 'door', 2]]), DBFH: () => stack(w, T, [[24.3, 'door']]),
    T1D: () => [...stack(w, 16.1, [[12, 'drawer']]), ...row(0, 16.1, w, h - 16.2, n, 'door', { up: 1 })], T2D: () => [...stack(w, 34.4, [[15.15, 'drawer'], [15.15, 'drawer']]), ...row(0, 34.4, w, h - 34.5, n, 'door', { up: 1 })],
    TB: () => [...row(0, 4, w, 49.95, n, 'door', { mid: 1 }), ...row(0, 54, w, h - 54, n, 'door', { up: 1 })], THD: () => [...row(0, 4, w, 49.95, 2, 'door', { mid: 1 }), ...row(0, 54, w, h - 54, 2, 'door', { up: 1 })],
    T3T: () => [...row(0, 4, w, 30.3, n, 'door'), ...row(0, 34.35, w, 19.65, n, 'door', { up: 1 }), ...row(0, 54, w, h - 54, n, 'door', { up: 1 })],
    OC3D: () => [...stack(w, 28, [[6, 'drawer'], [9, 'drawer'], [9, 'drawer']]), { t: 'oven', x: 1.5, y: 29, w: w - 3, h: 28 }, ...row(0, 58, w, h - 58, 2, 'door', { up: 1 })],
    WSP: () => row(0, 0, w, h, 1, 'pull', { up: 1 }), WBL: () => [...row(0, 0, w, h / 2, 1, 'lift', { up: 1 }), ...row(0, h / 2, w, h / 2, 1, 'lift', { up: 1, noh: 1 })],
    AG: () => row(0, 0, w, h, n, 'door', { up: 1 }), AGL: () => row(0, 0, w, h, 1, 'lift', { up: 1 }), WWX: () => [{ t: 'wine', k: 'x', x: 0, y: 0, w, h }], WWL: () => [{ t: 'wine', k: 'l', x: 0, y: 0, w, h }], WWC: () => [{ t: 'wine', k: 'c', x: 0, y: 0, w, h }],
    WC1: () => [...row(0, 0, w, 6.1, 1, 'drawer'), ...row(0, 6.2, w, h - 6.2, n, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 })], WC2: () => [...row(0, 0, w, 6.1, 1, 'drawer'), ...row(0, 6.2, w, 6.1, 1, 'drawer'), ...row(0, 12.4, w, h - 12.4, n, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 })],
    WC3: () => [...row(0, 0, w, 6.1, 1, 'drawer'), ...row(0, 6.2, w, 6.1, 1, 'drawer'), ...row(0, 12.4, w, 6.1, 1, 'drawer'), ...row(0, 18.6, w, h - 18.6, n, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 })],
    VB: () => stack(w, T, [[6, 'drawer'], [24.3, 'door', n]]), V2DB: () => stack(w, T, [[15.15, 'drawer'], [15.15, 'drawer']]), VBFH: () => stack(w, T, [[30.3, 'door', n]]), VH: () => stack(w, T, [[30.3, 'pull']]), VHD: () => stack(w, T, [[6, 'drawer'], [24.3, 'pull']]),
    VSBD: () => stack(w, T, [[6, 'drawer'], [24.3, 'door', 2]]), VSBI: () => stack(w, T, [[24.2, 'door', 2], [6.1, 'drawer']]), VSB1: () => stack(w, T, [[6, 'false'], [24.3, 'door']]), VSB2F: () => stack(w, T, [[6, 'false', 2], [24.3, 'door', 2]]),
    FV2D: () => stack(w, h, [[h / 2, 'drawer'], [h / 2, 'drawer']]), FVD: () => stack(w, h, [[6, 'drawer'], [h - 6, 'door', 2]]), FVB: () => stack(w, h, [[h, 'door', w >= 24 ? 2 : 1]]), FVO: () => [...stack(w, h, [[6, 'drawer']]), { t: 'open', x: 0, y: 0, w, h: h - 6.2, n: 0 }],
    TM: () => [...row(0, 4, w, 30.3, 2, 'door'), { t: 'micro', x: 1.5, y: 36, w: w - 3, h: 17 }, ...row(0, 54, w, h - 54, 2, 'door', { up: 1 })],
    TM3D: () => [...stack(w, 34.4, [[6.1, 'drawer'], [12.1, 'drawer'], [12.1, 'drawer']]), { t: 'micro', x: 1.5, y: 36, w: w - 3, h: 17 }, ...row(0, 54, w, h - 54, 2, 'door', { up: 1 })],
    DOC2: () => [...stack(w, 14, [[10, 'drawer']]), { t: 'oven', x: 1.5, y: 15, w: w - 3, h: 27.5 }, { t: 'oven', x: 1.5, y: 43, w: w - 3, h: 27.5 }, ...row(0, 71, w, h - 71, 2, 'door', { up: 1 })],
    BO: () => [{ t: 'open', x: 0, y: 4, w, h: h - 4, n: 1 }],
    SBD: () => stack(w, T, [[6, 'drawer'], [24.3, 'door', n]]),
    SBI: () => stack(w, T, [[6, 'false'], [18.2, 'door', n], [6.1, 'drawer']]),
    W: () => open ? [{ t: 'open', x: 0, y: 0, w, h, n: h >= 42 ? 3 : h >= 30 ? 2 : 1 }] : row(0, 0, w, h, w > 24 ? 2 : 1, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 }),
    WS: () => [...row(0, 0, w, h - 17.9, w > 24 ? 2 : 1, 'door', { up: 1 }), ...row(0, h - 17.9, w, 17.9, w > 24 ? 2 : 1, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 })],
    WOS: () => [{ t: 'open', x: 0, y: 0, w, h, n: h >= 42 ? 3 : 2 }],
    WR: () => row(0, 0, w, h, 2, 'door', { up: 1 }),
    WL: () => /^WL/.test(code) ? row(0, 0, w, h, 1, 'lift', { up: 1 }) : row(0, 0, w, h, w > 24 ? 2 : 1, c.mods.includes('GP') ? 'glass' : 'door', { up: c.y > 36 ? 1 : 0 }),   // lift-up, or regular doors in the same place
    T: () => [...row(0, 4, w, 49.95, n, 'door', { mid: 1 }), ...row(0, 54, w, h - 54, n, 'door', { up: 1 })],
    TFH: () => open ? [{ t: 'open', x: 0, y: 4, w, h: h - 4, n: 5 }] : row(0, 4, w, h - 4, n, 'door', { mid: 1 }),
    BEV: () => [{ t: 'bev', x: 0, y: 0, w, h }], TBV: () => { const k = RB.bevW(w); return [{ t: 'bev', x: (w - k) / 2, y: 0, w: k, h: 34.5 }, ...row(0, 35, w, h - 35.1, n, 'door', { up: 1 })]; },
    TBL: () => [...row(0, 4, w, 30.3, n, 'door'), ...row(0, 34.4, w, h - 34.5, n, c.mods.includes('GP') ? 'glass' : 'door', { up: 1 })],
    T3D: () => [...stack(w, 34.4, [[6.1, 'drawer'], [12.1, 'drawer'], [12.1, 'drawer']]), ...row(0, 34.4, w, h - 34.5, n, 'door', { up: 1 })],
    OC: () => [...stack(w, 28, [[12, 'drawer'], [12, 'drawer']]), { t: 'oven', x: 1.5, y: 29, w: w - 3, h: 28 }, ...row(0, 58, w, h - 58, 2, 'door', { up: 1 })],
    DOC: () => [...stack(w, 16, [[12, 'drawer']]), { t: 'oven', x: 1.5, y: 17, w: w - 3, h: 28 }, { t: 'micro', x: 1.5, y: 46, w: w - 3, h: 17 }, ...row(0, 64, w, h - 64, 2, 'door', { up: 1 })],
    VSB: () => stack(w, T, [[6, 'false'], [24.3, 'door', 2]]),
    VDB: () => stack(w, T, [[6.1, 'drawer'], [12.1, 'drawer'], [12.1, 'drawer']]),
    FVSB: () => stack(w, h, [[6, 'false'], [h - 6, 'door', 2]]),
    FV3D: () => stack(w, h, [[6, 'drawer'], [(h - 6) / 2, 'drawer'], [(h - 6) / 2, 'drawer']]),
    VT: () => [...row(0, 4, w, 46, n, 'door', { mid: 1 }), ...row(0, 50.1, w, h - 50.2, n, 'door', { up: 1 })],
    VCT: () => [...row(0, 0, w, 6, 1, 'drawer'), ...row(0, 6.1, w, h - 6.2, 1, 'door', { up: 1 })],
    D3DB: () => stack(w, T, [[6, 'drawer'], [9.15, 'drawer'], [9.15, 'drawer']]),
    DFD: () => stack(w, T, [[12.15, 'drawer'], [12.15, 'drawer']]),
    D2DF: () => stack(w, T, [[6.1, 'drawer'], [6.1, 'drawer'], [12.1, 'drawer']]),
    DB: () => stack(w, T, [[6, 'drawer'], [18.3, 'door']]),
    KD: () => row(0, 0, w, h, 1, 'drawer'),
    BNH: () => row(0, c.toe, w, h - c.toe - .19, 2, 'deco'),
    '1DB': () => row(0, c.toe, w, h - c.toe, 1, 'drawer')
  }[fam];
  if (F) c.fronts = F();
  if (fam === 'VC' || fam === 'VFS') {              // built as one cabinet from sink and drawer sections
    const lo = fam === 'VFS' ? 8 : 4, H = T - lo; let x = 0;
    for (const [t, pw] of o.parts) {
      const f = t === 's' ? stack(pw, T, [[6, 'false'], [H - 6, 'door', 2]]) : stack(pw, T, [[6, 'drawer'], [(H - 6) / 2, 'drawer'], [(H - 6) / 2, 'drawer']]);
      f.forEach(q => q.x += x); c.fronts.push(...f); x += pw;
    }
    if (fam === 'VFS') c.legs = 8;
  }
  c.full = [code, ...c.mods].join('-'); return c;
}

// ---------- heights: talls and uppers finish level, with room for crown
/* wall: height of the wall cabinets. hi: height of a second row on top of them, over the tall cabinets and refrigerator too.
   top: where the first row ends. roof: where the last row ends. Without a pick, the wall cabinets are as tall as the ceiling allows. */
RB.WALLH = [30, 36, 42]; RB.TOPH = [12, 15, 18, 24, 30, 36, 42];
function heights(ceiling, S = {}) {
  const crown = RB.CROWNS[S.crown] ? RB.CROWNS[S.crown][1] : 0, ask = ['shelves', 'none'].includes(S.uppers) ? 0 : S.upTop || 0, fits = (w, t, c = 0) => 54 + w + t + c <= ceiling + .01, big = [42, 36, 30];
  const wall = S.upH && fits(S.upH, 0) ? S.upH : (ask && (big.find(w => fits(w, ask, crown)) || big.find(w => fits(w, ask)))) || (ceiling >= 99.5 ? 42 : ceiling >= 93.5 ? 36 : 30), hi = ask && fits(wall, ask) ? ask : 0;
  return { wall, top: 54 + wall, tall: 54 + wall, hi, roof: 54 + wall + hi };
}

/* Place items left to right. {flex} items share what is left, in 3" steps; whatever is under 3" becomes filler. */
/* Cabinets that run on around an angled wall. room.bent: at which corners. D is the left angled wall, E the right one. Two runs meet
   at 135 degrees, so each stops short of the corner by TAN times its depth, and a beveled filler closes the bend. */
const TAN = Math.SQRT2 - 1, BENDB = (24 + .8) * TAN, BENDU = (12 + .8) * TAN, isBend = i => !!i && i.role === 'bend';
RB.TAN = TAN; RB.angAt = angAt; const bentAt = RB.bentAt = (room, k) => { const b = room.bent || '', l = b.includes('l'), r = b.includes('r'); return k === 'A' ? b : k === 'B' ? l ? 'r' : '' : k === 'C' ? r ? 'l' : '' : k === 'D' ? (angAt(room, 'D') ? '' : 'l') + 'r' : k === 'E' ? 'l' + (angAt(room, 'E') ? '' : 'r') : ''; };
/* Mark the fillers that sit in a bend. One with nothing across the bend from it goes, so the cabinet gets a finished end there. */
function bends(plan) {
  const R = plan.room; for (const a of Object.values(plan.walls)) for (const c of a) delete c.wedge; for (const e of R.bent || '') for (const [k, s, k2, s2] of e === 'l' ? [['A', 'l', 'D', 'r'], ['D', 'l', 'B', 'r']] : [['A', 'r', 'E', 'l'], ['E', 'r', 'C', 'l']]) {
    if (!plan.walls[k] || !plan.walls[k2] || !bentAt(R, k).includes(s) || !bentAt(R, k2).includes(s2)) continue;
    const at = (w, s, up) => { const a = plan.walls[w], L = R[w], c = a.find(c => c.filler && !c.hi && (up ? c.y >= 50 : c.y < 1) && Math.abs(s === 'l' ? c.x - (c.d + FACE) * TAN : c.x + c.w - L + (c.d + FACE) * TAN) < .06); if (!c) return null; const x = s === 'l' ? c.x + c.w : c.x; if (a.some(n => n !== c && ['cab', 'dw', 'fridge', 'range', 'wd'].includes(n.kind) && n.fam !== 'FS' && Math.abs((n.y || 0) - c.y) < .1 && Math.abs((s === 'l' ? n.x : n.x + (n.w || 0)) - x) < .1)) return c; a.splice(a.indexOf(c), 1); return null; };
    const b1 = at(k, s), b2 = at(k2, s2), u1 = at(k, s, 1), u2 = at(k2, s2, 1), tall = c => c && c.h > 60; if (b1) b1.wedge = s; if (b2) b2.wedge = s2;
    for (const [u, o, w, d, t] of [[u1, u2 || tall(b2), k, s, b2], [u2, u1 || tall(b1), k2, s2, b1]]) if (u) { if (o) u.wedge = d; else plan.walls[w].splice(plan.walls[w].indexOf(u), 1); }
  }
}
/* A design with cabinets changed by hand before this rule (no wf) keeps its widths, so those changes still find their cabinets. It gets a filler in every gap it has. */
let OLD = 0;
const byWall = i => !!i && !['corner', 'skip', 'bend', 'end', 'wd', ...(OLD ? ['fridge'] : [])].includes(i.role);        // ends that need a filler at the wall, the refrigerator's own panel included
function place(L, items, free) {
  items = items.filter(Boolean);
  const need = () => (items.forEach((i, n) => { if (i.role === 'leg') i.w = [items[n - 1], items[n + 1]].some(q => q && q.role === 'tall') ? LP() : 0; if (i.last) i.w = items.some(upTall) ? 0 : BEND; }), items.reduce((s, i) => s + (i.flex ? i.min || 0 : i.w), 0));
  const wl = free !== 'l' && byWall(items[0]), wr = free !== 'r' && byWall(items[items.length - 1]); let keep = wl && wr ? 2 * WALL2 : wl || wr ? WALL1 : 0;
  // the wall gets its filler (Chris, 2027-01-01: "always"): sizes give way for it, but nothing is left out for it
  const want = keep, room4 = () => { keep = want; while (!OLD && keep && need() + keep > L && need() <= L) { const f = items.find(i => i.flex && i.min), n = items.find(i => i.shrink); if (f && f.min > 9) { f.min -= 3; continue; } if (n) { n.shrink(n); n.shrink = null; continue; } if (f) { f.min = Math.max(0, f.min - 3); continue; } if (items.some(i => i.big && i.role !== 'wd' && i.big(i))) continue; break; }
  keep = Math.min(keep, Math.max(0, L - need())); }; room4();
  // a few inches short, as with the panels beside the appliances: the sink base and the counters give way before an appliance does
  if (PAD && need() > L) {
    const R = k => [items[k - 1], items[k + 1]].some(q => q && q.role === 'range'), low = (f, k) => R(k) ? Math.min(f.min, f.min > 20 ? 12 : 9) : 0, F_ = items.map((f, k) => [f, k]).filter(([f]) => f.flex && f.min), n = items.find(i => i.shrink), can = (n ? n.w - 30 : 0) + F_.reduce((s, [f, k]) => s + f.min - low(f, k), 0);
    if (need() - L <= can + .01) while (need() > L) { if (n && n.shrink && n.w > 30) { n.shrink(n); n.shrink = null; continue; } const q = F_.filter(([f, k]) => f.min > low(f, k)).sort((a, b) => R(a[1]) - R(b[1]) || b[0].min % 24 - a[0].min % 24)[0]; if (!q) break; q[0].min = Math.max(low(...q), q[0].min - 3); }
  }
  while (need() > L) {                                       // too tight: drop the least important item
    const o = items.filter(i => i.opt > 1).sort((a, b) => b.opt - a.opt)[0], big = items.filter(i => i.big), f = items.find(i => i.flex && i.min), n = items.find(i => i.shrink), z = items.find(i => i.opt === 1);
    // the counter beside the sink gives way before the dishwasher does
    if (o && o.role === 'dw' && !items.some(i => i.role === 'range') && items.some(i => i.flex && i.min) && items.reduce((s, i) => s + (i.flex ? 0 : i.w), 0) <= L) { items.forEach(i => { if (i.flex) i.min = 0; }); continue; }
    if (o && o.opt > 4) items.splice(items.indexOf(o), 1);
    else if (big.some(i => i.big(i))) continue;
    else if (o) items.splice(items.indexOf(o), 1);
    else if (f) f.min = 0;
    else if (n) { n.shrink(n); n.shrink = null; }
    else if (z) items.splice(items.indexOf(z), 1);
    else return null;
  }
  if (!OLD) room4();
  if (!items.some(i => i.flex) && items.length && L - keep - items.reduce((s, i) => s + i.w, 0) >= 9) { const r = items[0].corner && !items[items.length - 1].corner; items.splice(r ? items.length - (items[items.length - 1].role === 'end') : +(items[0].role === 'end' || isBend(items[0])), 0, { flex: 1, near: '' }); }     // nothing left to stretch: base cabinets take the open end
  const fx = items.filter(i => i.flex), fixed = items.reduce((s, i) => s + (i.flex ? 0 : i.w), 0);
  let left = f3(L - keep - fixed); fx.forEach(f => { f.w = f.min || 0; left -= f.w; });
  if (fx.length) while (left >= 3) {
    const f = fx.filter(q => !(q.w + 3 > (q.max || 1e9))).sort((a, b) => a.w / a.flex - b.w / b.flex)[0]; if (!f) break; f.w += 3; left -= 3;
  }
  if (!OLD && fx.length > 1 && !fx.some(f => f.w >= 9)) { const s = fx.reduce((p, f) => p + f.w, 0), g = fx.reduce((p, f) => f.w > p.w ? f : p); if (s >= 9 && !(g.max < s)) { fx.forEach(f => f.w = 0); g.w = s; } }     // one useful cabinet, not two fillers
  fx.forEach(f => { if (f.w > 0 && f.w < 9) { const g = fx.filter(q => q !== f && q.w >= 9)[0]; if (g) { g.w += f.w; f.w = 0; } } });
  const used = items.reduce((s, i) => s + i.w, 0), slack = L - used;
  const hold = i => !i || !i.corner ? 0 : isBend(i) ? 1 : 2, h0 = hold(items[0]), h1 = hold(items[items.length - 1]), anchorR = h1 > h0, anchorL = h0 > h1;     // what is left over goes to a wall or a bend, not beside a corner cabinet
  let x = anchorL ? 0 : anchorR ? slack : wl === wr ? slack / 2 : wl ? slack : 0;
  for (const i of items) { i.x = x; x += i.w; }
  return items;
}

// ---------- shared pieces
RB.ENDS = { thick: ['1-1/2" thick, flush with the doors', 1.5], thin: ['3/4" end panel', .75], door: ['Panel that matches the doors', 1.5], none: ['None', 0] };
/* Chris, 2027-01-01: a 3/4" finished panel on both sides of a dishwasher, an oven, and a microwave over an oven, and one between a cabinet and a tall finished
   end, "to avoid the cabinet door hitting the panel". PAD is its thickness; 0 in an older design changed by hand that could not be carried over. */
let PAD = .75, ASRANGE = 0;
const LP = () => TEND ? TEND + PAD : 0;                     // a tall finished end and the panel that keeps the next cabinet off it
// pads: thin finished panels at both sides of [x, x + w]
const pad = (code, x, w, y, h, d, fin, by, side) => ({ ...cab(code.replace(/\d+$/, ''), code === 'WEP' ? 'WEP' + ([30, 36, 42].find(q => q >= h - .1) || 42) : code, w, h, d + FACE, { x, y, toe: 0, fin }), panel: 1, end: 'thin', pad: by, side, name: { DWP: 'Dishwasher end panel', TEP96: 'Tall end panel', WEP: 'Wall end panel' }[code] || 'Base end panel' });
const side2 = (out, code, x, w, y, h, d, fin, by) => out.push(pad(code, x - PAD, PAD, y, h, d, fin, by, -1), pad(code, x + w, PAD, y, h, d, fin, by, 1));
let BEND = 1.5, UEND = 1.5, TEND = 1.5;                     // width to leave for a finished end on base, wall and tall cabinets, set for each plan
const LEG = 1.5, FACE = .8;                                 // finished ends are 1 1/2" thick and come out flush with the door faces
function uppers(out, x0, x1, H, S, near, el = 0, er = 0, prev = '', wl = 0, wr = 0) {                  // fill a stretch of wall with wall cabinets. wl, wr: that end meets a side wall
  const len = x1 - x0; if (len < 9) return;
  const y = 54;
  if (S.uppers === 'open' && near && len >= 24) {
    const w = [72, 60, 48, 36, 24].find(q => q <= len); if (!w) return;
    for (const yy of shelfYs(S.shelfRows, H.top + 6)) out.push({ ...cab('FS', 'FS' + w, w, RB.SHELF, 10, { y: yy, x: x0 + (len - w) / 2, fin: 'accent' }) });
    return;
  }
  const widths = range(9, 42), all = len - UEND * (el + er), keep = wl && wr ? 2 * WALL2 : wl || wr ? WALL1 : 0, room = all;   // el, er: that end shows, so it gets a finished end
  const ws = fill(all - keep >= 9 ? all - keep : all, widths, 30, 24), sum = ws.reduce((a, b) => a + b, 0), s = room - sum; if (!ws.length) return;
  const slackR = !er && (el || near === 'l' || prev === 'corner' || prev === 'add'); let x = x0 + UEND * el + (el && er || wl && wr ? s / 2 : wl ? s : wr ? 0 : slackR ? 0 : s);
  if (near === 'l') ws.sort((a, b) => b - a); else if (near === 'r') ws.sort((a, b) => a - b);
  ws.forEach((w, i) => {
    const glass = S.uppers === 'glass' && S.allGlass || S.uppers === 'glass' && near && (near === 'l' ? i === 0 : near === 'r' ? i === ws.length - 1 : true);
    out.push(cab('W', 'W' + w + H.wall, w, H.wall, 12, { y, x, mods: glass ? ['GP', 'FI'] : [] })); x += w;
  });
  if (s >= .3 && !(el && er)) for (const [w, at] of wl && wr ? [[s / 2, x0], [s / 2, x]] : [[s, wl ? x0 : wr || slackR ? x : x0]]) out.push(filler(w, H.wall, 12, { y, x: at }));
}
function bases(out, i, S, o = {}) { const o_ = o;                         // fill a stretch of floor with base cabinets
  let x = i.x, w = i.w; if (w < 9) { if (w > 0 && i.spare !== 'open') out.push({ ...cab('F3B', 'F3B', w, 34.5, 24, { x, fin: o.fin }), filler: 1 }); return; }
  const odd3 = w - f3(w); if (odd3 > .05) { const right = i.spare === 'r' || i.openR, at = right ? x + w - odd3 : x; if (i.spare !== 'open') out.push({ ...cab('F3B', 'F3B', odd3, 34.5, 24, { x: at, fin: o.fin }), filler: 1 }); if (!right) x += odd3; w = f3(w); }
  let trash = i.trash && (w === 18 || w >= 30); if (trash) w -= 18;
  const put = (fam, code, cw) => { out.push(cab(fam, code, cw, 34.5, 24, { x, fin: o.fin })); x += cw; };
  if (trash && i.trash === 'l') put('BWPD', 'BWPD18', 18);
  const ws = w >= 9 ? fill(w, range(9, 36), o.pref || 30, S.base === 'drawers' ? 0 : 24) : [];
  if (i.near === 'r') ws.sort((a, b) => a - b); else ws.sort((a, b) => b - a);
  // a drawer stack takes the odd single-door cabinet, so the rest pair up
  const one = q => q <= 24 && q > 9, odd = ws.filter(one).length % 2; let dk = i.near === 'r' ? ws.length - 1 : 0; if (S.base === 'mixed' && ws.length) { const fits = k => (ws.filter(one).length - (one(ws[k]) ? 1 : 0)) % 2 === 0; if (!fits(dk)) { const k = ws.findIndex((q, j) => fits(j)); if (k >= 0) dk = k; } } else if (S.base === 'doors' && odd && ws.length > 1) dk = ws.findIndex(one); else dk = -1;
  ws.forEach((q, k) => {
    const style = S.base === 'drawers' || k === dk ? 'drawers' : 'doors';
    if (S.base === 'open' && q >= 12) { const o = code('B', q, 'FH'); out.push(cab('BO', o.code, q, 34.5, 24, { x, fin: o_.fin, mods: ['ND', 'FI', ...o.mods] })); x += q; return; }
    if (q === 9) put('BSP', 'BSP9', 9);
    else if (style === 'drawers') q >= 30 && (i.near && ((i.near === 'r' && k === ws.length - 1) || (i.near === 'l' && k === 0))) ? put('2DB', '2DB' + q, q) : put('3DB', '3DB' + q, q);
    else put('B', 'B' + q, q);
  });
  if (trash && i.trash === 'r') put('BWPD', 'BWPD18', 18);
}
const sinkItem = S => { const farm = S.sink === 'farmhouse', w = 33; return { w, role: 'sink', shrink: i => i.w = 30, make: i => cab(farm ? 'FSB' : 'SB', (farm ? 'FSB' : 'SB') + i.w, i.w, 34.5, 24, { x: i.x }) }; };
const app = (type, w, o = {}) => ({ w, role: type, app: 1, ...o });

// ---------- appliances
// refrigerators: name, width, height, built in to the cabinet line, how it is drawn, next size down when the wall is too short
RB.kit = g => ['kitchen', 'pantry', 'laundry', 'bar'].includes(g);  // rooms whose cabinets run around corners, and are planned like a kitchen
/* Washers and dryers: name, width of the space, inches of machines across, height. 27" wide is what most front loaders are. */
/* name, wall space, machines across, height, machine width, how far out the front stands (with 4" behind for hoses, as LG asks).
   Sizes from the makers' sheets: LG WM4000H 27 x 39 x 30-1/4, 78" stacked, 13-5/8" pedestal; all in one GE Profile PFQ97HS 28 x 46.7 x 32, the largest of three (Samsung WD53DBA900H 27 x 43-3/4 x 34-1/2, LG WM6998H 27 x 39 x 33-1/8). */
RB.WD = { side: ['Separate, side by side', 60, 2, 39, 27, 34], ped: ['Separate, on pedestals', 60, 2, 52.6, 27, 34], stack: ['Stacked', 36, 1, 78, 27, 34], combo: ['All in one washer and dryer', 33, 1, 46.7, 28, 36] };
RB.FRIDGES = {
  bf30: ['30" bottom freezer', 30, 68, 0, 'bottom', null], fd36: ['36" French door', 36, 70, 0, 'french', 'bf30'], sbs36: ['36" side by side', 36, 70, 0, 'side', 'bf30'],
  bi36: ['36" built-in', 36, 84, 1, 'bottom', 'fd36'], bi42: ['42" built-in French door', 42, 84, 1, 'french', 'bi36'], bi48: ['48" built-in side by side', 48, 84, 1, 'side', 'bi42'],
  col48: ['Two 24" columns', 48, 84, 1, [24, 24], 'bi42'], col60: ['Two 30" columns', 60, 84, 1, [30, 30], 'col48'], col66: ['36" refrigerator and 30" freezer columns', 66, 84, 1, [36, 30], 'col60']
};
RB.OVENS = { none: 'None', single: 'One wall oven', combo: 'Oven and microwave', double: 'Two wall ovens' };
RB.MICROS = { none: 'None', otr: 'Over the range (30" range only)', base: 'In a base cabinet', drawer: 'Drawer in a base cabinet', island: 'Drawer in the island', wall: 'In a wall cabinet', tall: 'In a tall cabinet' };
RB.fridgeName = f => /^Two/.test(f[0]) ? f[0].replace('columns', 'refrigerator and freezer columns') : /columns/.test(f[0]) ? f[0] : f[0] + ' refrigerator';

// ---------- island
// what can go on the working side: SK is the sink base and DW a dishwasher; the rest are cabinet types
RB.ISL = { '3DB': 'Three drawers', '2DB': 'Two deep drawers', '4DB': 'Four drawers', '5DB': 'Five drawers', B: 'Drawer over doors', BFH: 'Full-height doors', BR: 'Doors with two roll-outs', BWPD: 'Waste pullout with drawer', BWP: 'Waste pullout, full height', BSP: 'Spice pullout', BTD: 'Tray pullout', BUP: 'Utensil pullout', BKB: 'Knife block pullout', BO: 'Open shelves', BMD: 'Microwave drawer', BM: 'Microwave space over a drawer', DW: 'Dishwasher', BEV: 'Beverage fridge', SK: 'Sink' };
RB.islRange = t => t === 'DW' ? [24, 24] : t === 'SK' ? [30, 39] : TYPES[t][2];
const total = l => l.reduce((s, q) => s + q.w, 0);
RB.LEGS = ['none', 'turned', 'tapered', 'square']; RB.OVER = [12, 15, 18, 24]; RB.TABLE = [24, 30, 36, 42];       // how far the top reaches past the cabinets: plain, and as a table on legs
function fitIsland(list, W) {                                // make a list of cabinets add up to a length, in 3" steps
  const l = list.map(q => ({ ...q })), can = d => l.filter(q => !['DW', 'SK', 'BEV'].includes(q.t) && q.w + d >= RB.islRange(q.t)[0] && q.w + d <= RB.islRange(q.t)[1]);
  for (let i = 0; i < 90; i++) { const s = total(l); if (s === W) break;
    if (s > W) { const a = can(-3).sort((p, q) => q.w - p.w)[0]; if (a) a.w -= 3; else { const k = l.map(q => q.t !== 'SK').lastIndexOf(true); if (k < 0) break; l.splice(k, 1); } }
    else { const a = can(3).sort((p, q) => p.w - q.w)[0]; if (a && (a.w < 30 || W - s < 12)) a.w += 3; else if (W - s >= 12 && l.length < 9) l.push({ t: '3DB', w: 12 }); else if (a) a.w += 3; else break; } }
  return l;
}
function autoIsland(S, w, sink) {
  const l = []; if (sink) {
    const n = Math.min(S.dws, w >= 60 ? w >= 105 ? 2 : 1 : 0), rest = w - 33 - 24 * n, h = f3(rest / 2), a = h >= 12 ? h : 0, r = rest - a;
    if (a) fill(a, range(12, 36)).forEach(q => l.push({ t: '3DB', w: q })); if (n > 1) l.push({ t: 'DW', w: 24 }); l.push({ t: 'SK', w: 33 }); if (n) l.push({ t: 'DW', w: 24 });
    if (r >= 12) fill(r, range(12, 36)).forEach(q => l.push({ t: q === 18 ? 'BWPD' : '3DB', w: q }));
  } else fill(w, range(18, 36), 30).forEach((q, k) => l.push({ t: k % 2 && S.base !== 'drawers' ? 'B' : '3DB', w: q }));
  return l;
}

/* ---------- moving appliances
   spec.spots says where the visitor put things: { fridge: { wall: 'B', x: 60 } }, x being its middle from the left end of the wall.
   Everything else stays as close as it can to where it was, and base cabinets fill what is left. */
RB.MOVES = { range: 'range', fridge: 'refrigerator', oven: 'wall oven cabinet', micro: 'microwave cabinet', dw: 'dishwasher', dw2: 'second dishwasher', sink: 'sink', pantry: 'pantry cabinet', wd: 'washer and dryer', broom: 'broom cabinet', bev: 'beverage fridge', ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['t' + n, 'tall cabinet ' + n])) };
RB.moveName = k => RB.MOVES[k] || 'cabinet you added';
RB.WALLNAMES = { A: 'main wall', B: 'left wall', C: 'right wall', I: 'island' };
let TW = {};                                                // widths the visitor picked for the tall cabinets of the layout, by their key; 0 means its place went to the one beside it
const keyed = runs => { let n = 0; for (const a of Object.values(runs)) for (const i of a) if (i) i.key = i.role === 'dw' ? n++ ? 'dw2' : 'dw' : i.role === 'tall' ? i.k || 'pantry' : ['range', 'fridge', 'sink', 'wd', 'bev'].includes(i.role) ? i.role : '';
  for (const k in runs) if (runs[k].some(i => i && i.role === 'tall' && TW[i.key] !== undefined)) runs[k] = runs[k].filter(i => !(i && i.role === 'tall' && TW[i.key] === 0)).map(i => { const w = i && i.role === 'tall' && TW[i.key]; if (!w || w === i.w) return i; const make = i.make; return { ...i, w, make: o => { const c = make(o), t = typeOf(c), n = swapIn(c, t, w) || c; delete n.grp; return n; } }; }); return runs; };
const upTall = i => i.role === 'fridge' || i.role === 'tall' || i.role === 'wd' && i.id === 'stack', legTall = i => i.role === 'fridge' || i.role === 'tall', needsLeg = i => i.role === 'tall', isEnd = i => ['corner', 'skip', 'bend', 'end'].includes(i.role), mid = i => i.x + i.w / 2, HARD = 1e5;
// wins: the window on each wall, { A, B, C }
const meetsWin = (wins, wall, x, w) => { const q = wins && wins[wall]; return !!q && x < q.center + q.w / 2 + q.m && x + w > q.center - q.w / 2 - q.m; };
const clashes = (wins, wall, it) => it ? it.filter(i => (i.role === 'range' || upTall(i)) && meetsWin(wins, wall, i.x, i.w)).length : 0;
function arrange(room, mk, spots, wins, only, extra = {}) {
  const s = spots.sink, win = s && s.win && wins[s.wall]; if (!win) return arrangeAt(room, mk, spots, wins, only, extra);
  const x = clamp(win.center + SINKBY, 1, room[s.wall] - 1), out = arrangeAt(room, mk, { ...spots, sink: { ...s, x } }, wins, only, extra); if (!out.lost.some(q => q.key === 'sink')) nudge(out.put[s.wall], x); return out;
}
/* Cabinets go in 3" steps. To put the sink exactly on the middle of a window, the stretches beside it give or take the last inches, which become fillers. */
let SINKBY = 0;
function nudge(it, x) {
  const k = it ? it.findIndex(i => i.role === 'sink') : -1; if (k < 0) return; const d = x - mid(it[k]), by = Math.abs(d); if (by < .05 || by > 3) return;
  const side = s => { for (let j = k + s; it[j]; j += s) { if (it[j].flex) return j; if (!['dw', 'add', 'bev'].includes(it[j].role)) return -1; } return -1; };
  let give = side(Math.sign(d)), take = side(-Math.sign(d)); if (give < 0) return; const g = it[give], left = g.w - by, isR = i => i && i.role === 'range', tight = isR(it[give - 1]) || isR(it[give + 1]);
  if (left < -.05 || tight && left < 11.99) return;
  const t = take >= 0 ? it[take] : { flex: 1, w: 0, near: '', x: 0 }; g.w = left < .05 ? 0 : left; t.w += by;
  for (const [q, j] of [[g, give], [t, take]]) { const o = j >= 0 && it[j < k ? j - 1 : j + 1]; q.spare = j >= 0 && (j < k ? isR(o) : !isR(o)) ? 'r' : 'l'; if (o && o.role === 'end') { q.spare = 'open'; q.openR = j > k; } } // at the far end, but not against the range; a run that ends in the open just gets shorter or longer
  let at = it[0].x; if (take < 0) it.splice(d > 0 ? k : k + 1, 0, t); for (const i of it) { i.x = at; at += i.w; } for (let j = it.length - 1; j >= 0; j--) if (it[j].flex && it[j].w < .05) it.splice(j, 1);
}
function arrangeAt(room, mk, spots, wins, only, extra = {}) {      // extra: cabinets the visitor added, by key
  const base = keyed(mk()), walls = Object.keys(base); for (const w of walls) base[w] = place(room[w], base[w], FREE[w]);
  // slide the sink under the window where the run allows it
  for (const wall of walls) { const win = wins[wall], it = base[wall]; if (!win || !it) continue; const k = it.findIndex(i => i.role === 'sink'), a = k >= 0 && it.slice(0, k).reverse().find(i => i.flex), b = k >= 0 && it.slice(k).find(i => i.flex);
    if (a && b) { const want = clamp(f3(win.center - mid(it[k]) + 1.5), -Math.max(0, a.w - (a.min || 0)), Math.max(0, b.w - (b.min || 0))); a.w += want; b.w -= want; let x = it[0].x; for (const i of it) { i.x = x; x += i.w; } }
    if (clashes(wins, wall, it)) base[wall] = clearWin(room[wall], wall, it, wins);
  }
  const out = { put: base, lost: [] }, was = {}; if (walls.some(w => !base[w])) return out;
  for (const w of walls) for (const i of base[w]) if (i.key) was[i.key] = { wall: w, x: mid(i), i };
  const solve = (keys, more, stay) => {     // stay: the dishwasher does not follow the sink, for a short angled wall
    const runs = keyed(mk()), hit = new Set(), at = k => { for (const w of walls) { const n = runs[w].findIndex(i => i && i.key === k); if (n >= 0) return [w, n]; } return null; };
    const take = (k, wall, o) => { const p = at(k); if (!p) return false; const [i] = runs[p[0]].splice(p[1], 1); hit.add(p[0]).add(wall); runs[wall].push(Object.assign(i, o)); return true; };
    for (const k of keys) { const s = spots[k]; if (extra[k]) { if (!runs[s.wall]) return { why: { t: 'wall', wall: s.wall } }; hit.add(s.wall); runs[s.wall].push({ ...extra[k], key: k, want: s.x, pull: k === keys[keys.length - 1] ? 200 : 50 }); continue; } if (!was[k]) return { why: { t: 'none' } }; if (!runs[s.wall]) return { why: { t: 'wall', wall: s.wall } }; take(k, s.wall, { want: s.x, pull: k === keys[keys.length - 1] ? 200 : 50 }); }
    if (keys.includes('sink') && !stay) for (const k of ['dw', 'dw2']) if (!keys.includes(k) && was[k] && was[k].wall === was.sink.wall) take(k, spots.sink.wall, { want: spots.sink.x + (was[k].x - was.sink.x), pull: 3 });
    const put = { ...base };
    for (const w of hit) {
      const all = runs[w].filter(i => i && !i.flex && i.role !== 'leg'), B = [], add = [];
      for (const i of all) { if (isEnd(i)) continue; const q = was[i.key]; if (q) { i.w = q.i.w; if (q.i.id) i.id = q.i.id; } else if (!more && !i.added) continue; if (i.want === undefined && q) { const mw = i.role === 'sink' && wins[w]; i.want = mw ? wins[w].center : q.x; i.pull = mw ? 8 : 1; B.push(i); } else { if (i.want === undefined) { i.want = room[w] / 2; i.pull = .1; } add.push(i); } }
      B.sort((p, q) => was[p.key].x - was[q.key].x); add.sort((p, q) => q.pull - p.pull);
      const r = line(room[w], w, all.filter(isEnd), B, add, wins, base[w]); if (!r.it) return { why: { ...r.why, wall: w } }; put[w] = r.it;
    }
    return { put };
  };
  // all together first; if that fails, one after the other, leaving out what no longer fits
  const keep = [], ks = Object.keys(spots).filter(k => extra[k] || RB.MOVES[k]), both = l => { const r = solve(l, true); if (r.put) return r; const q = solve(l, false); if (q.put || !l.includes('sink') || !['D', 'E'].includes(spots.sink.wall)) return q; return solve(l, true, 1); }; if (!ks.length) return out;
  const whole = both(ks); if (whole.put) { out.put = whole.put; return out; } if (only) { out.lost.push({ key: only, ...whole.why }); return out; }
  for (const k of ks) { const r = both([...keep, k]); if (r.put) { keep.push(k); out.put = r.put; } else out.lost.push({ key: k, ...r.why }); }
  return out;
}
// The usual layout put the range or a tall cabinet in front of a window: move it along the wall, or past its neighbors, when that clears the glass.
function clearWin(L, wall, it, wins) {
  const all = it.filter(i => i && !i.flex && i.role !== 'leg').map(i => ({ ...i, want: i.role === 'sink' && wins[wall] ? wins[wall].center : i.x + i.w / 2, pull: 1 })), ends = all.filter(isEnd), body = all.filter(i => !isEnd(i)); let best = it, n = clashes(wins, wall, it);
  const go = add => { if (!n) return; const own = l => l.map(i => ({ ...i })), r = line(L, wall, ends, own(body.filter(i => !add.includes(i))), own(add), wins, it); if (!r.it) return; const m = clashes(wins, wall, r.it); if (m < n) { best = r.it; n = m; } };
  go([]); for (const i of body.filter(i => i.role === 'range' || upTall(i))) go([i]); go(body.filter(upTall)); go(body.filter(i => i.role === 'range' || upTall(i))); return best;
}
/* Put blocks along one wall. B keep their order; each of add goes wherever it costs least. Gaps go in 3" steps. */
function line(...q) { const r = lineUp(1, ...q); return r.it ? r : lineUp(0, ...q); }     // with room for the fillers at the walls, or without when that is too tight
function lineUp(keep, L, wall, ends, B, add, wins, before) {
  const cor = i => i && ['corner', 'skip', 'bend'].includes(i.role), first = before[0], last = before[before.length - 1], rev = cor(last) && (!cor(first) || isBend(first) && !isBend(last)), near = rev ? last : first, far = rev ? first : last, E = i => i && isEnd(i) ? { ...ends.find(e => e.role === i.role && (e.corner || '') === (i.corner || '')) || i, w: i.w } : null;
  const s0 = E(near), s1 = E(far), sum = [...B, ...add].reduce((s, i) => s + i.w, 0), open = L - (s0 ? s0.w : 0) - (s1 ? s1.w : 0) - sum, w0 = keep && !s0 && FREE[wall] !== (rev ? 'r' : 'l'), w1 = keep && !s1 && FREE[wall] !== (rev ? 'l' : 'r'), k0 = !w0 ? 0 : w1 ? (open - f3(open - 2 * WALL2)) / 2 : open - f3(open - WALL1), a0 = s0 ? s0.w : k0, a1 = L - (s1 ? s1.w : w1 ? w0 ? WALL2 : WALL1 : 0), short = sum - (a1 - a0); if (short > 0) return { why: { t: 'full', need: Math.ceil(short) } };
  const X = (p, w) => rev ? L - p - w : p, isR = i => i && i.role === 'range', sinkHere = [...B, ...add].some(i => i.role === 'sink');
  const gapCost = (g, p, q) => (g === 3 || g === 6 ? 60 : g === 9 ? 3 : 0) + (isR(p) || isR(q) ? g < 12 ? HARD : 0 : 0);
  const run = O => {                                         // the cheapest way to space this order
    const memo = new Map(), go = (i, pos) => {
      const k = i * 1e5 + Math.round(pos * 8), m = memo.get(k); if (m) return m; const p = O[i - 1], b = O[i]; let best = { c: Infinity };
      if (!b) { const leg = p && needsLeg(p) && (cor(s1) || a1 - pos >= 3) ? LP() : 0, rest = (p && (p.role === 'wd' || OLD && p.role === 'fridge') && !s1 ? L : a1) - pos - leg; if (rest >= -.01) { const g = f3(rest); best = { c: gapCost(g, p, null), g, leg, slack: rest - g }; } }
      else for (let g = 0; ; g += 3) {
        const l1 = p && needsLeg(p) && (g || !legTall(b)) ? LP() : 0, l2 = needsLeg(b) && (g || (p ? !legTall(p) : cor(s0))) && !(l1 && !g) ? LP() : 0, x = pos + l1 + g + l2; if (x + b.w > ((b.role === 'wd' || OLD && b.role === 'fridge') && !s1 ? L : a1) + .01) break;
        let c = gapCost(g, p, b) + b.pull * Math.abs(X(x, b.w) + b.w / 2 - b.want); if ((isR(b) || upTall(b)) && meetsWin(wins, wall, X(x, b.w), b.w)) c += b.pull >= 50 ? HARD * 900 : HARD * 100; if (b.role === 'dw') { if (!g && !p && cor(s0)) c += 8; if (sinkHere && b.pull < 50 && !((!g && p && p.role === 'sink') || (O[i + 1] && O[i + 1].role === 'sink'))) c += 25; }
        const n = go(i + 1, x + b.w); c += n.c; if (c < best.c - 1e-9) best = { c, g, l1, l2, x, n };
      }
      memo.set(k, best); return best;
    };
    return go(0, a0);
  };
  let O = rev ? [...B].reverse() : [...B], R = null; if (!add.length) R = run(O);
  for (const q of add) { let win_ = null; for (let k = 0; k <= O.length; k++) { const o = [...O.slice(0, k), q, ...O.slice(k)], r = run(o); if (!win_ || r.c < win_.r.c - 1e-9) win_ = { o, r }; } O = win_.o; R = win_.r; }
  // no worse than the usual layout, which can already be tight
  let tight = 0, clash = 0; before.forEach((i, k) => { if (i.role === 'range') for (const s of [-1, 1]) { const q = before[k + s]; if (!(q && q.flex && q.w >= 12)) tight++; } if ((i.role === 'range' || upTall(i)) && meetsWin(wins, wall, i.x, i.w)) clash++; });
  if (!(R.c < HARD * 100 * (clash + 1)) || R.c % (HARD * 100) >= HARD * (tight + 1)) return { why: { t: R.c < Infinity && R.c >= HARD * 100 * (clash + 1) ? 'window' : 'tight' } };
  let out = s0 ? [s0] : [], n = R; const leg = () => ({ role: 'leg', w: LP() }), gap = w => ({ flex: 1, w, near: '' });
  for (const b of O) { if (n.l1) out.push(leg()); if (n.g) out.push(gap(n.g)); if (n.l2) out.push(leg()); out.push(b); n = n.n; }
  if (n.leg) out.push(leg()); if (n.g) out.push(gap(n.g)); if (cor(s1) && n.slack > .3) out.push(gap(n.slack)); if (s1) out.push(s1);
  if (rev) out.reverse(); const from = s0 ? 0 : a0; let x = rev ? L - from - out.reduce((s, i) => s + i.w, 0) : from; for (const i of out) { i.x = x; x += i.w; }
  out.forEach((i, k) => { if (i.flex) i.near = isR(out[k + 1]) ? 'r' : isR(out[k - 1]) ? 'l' : ''; });
  const k = out.findIndex(i => i.role === 'sink'), big = i => i && i.flex && (i.w === 18 || i.w >= 30); if (k >= 0) for (const s of [-1, 1]) { let j = k + s; if (out[j] && out[j].role === 'dw') j += s; if (big(out[j])) { out[j].trash = s < 0 ? 'r' : 'l'; break; } }
  return { it: out };
}
/* Try to put something at a place. Gives { ok, spots, why }: why says what was in the way. */
const inWords = n => { n = Math.max(1, Math.round(n)); return n < 12 ? `${n}"` : `${Math.floor(n / 12)}' ${n % 12}"`; };
const blocked = (plan, key, wall, x) => { const r = plan.room, w = (plan.spots[key] || { w: 30 }).w, a = x - w / 2, b = x + w / 2, L = r[wall], tall = ['fridge', 'oven', 'micro', 'pantry', 'broom'].includes(key) || /^t\d$/.test(key) || (plan.spots[key] || {}).lv === 't', cl = wall === 'C' || wall === 'A' && ['L-left', 'U'].includes(r.shape), cr = wall === 'B' || wall === 'A' && ['L-right', 'U'].includes(r.shape), bt = bentAt(r, wall);
  if (bt.includes('l') && a < 14 || bt.includes('r') && b > L - 14) return 'The cabinets bend around the angled wall there.';
  return a < -.5 && !cl || b > L + .5 && !cr ? 'The wall ends there.' : cl && a < 35.5 || cr && b > L - 35.5 ? 'The corner cabinet is there.' : (tall || key === 'range') && meetsWin(r.wins, wall, a, w) ? 'The window is there.' : key === 'range' ? 'A range needs at least 12 inches of counter on each side.' : 'What is beside it has no more room to give.'; };
const noUpper = (plan, l, wall) => {
  const a = plan.walls[wall] || [], has = f => a.some(f), t = [(plan.room.wins || {})[wall] && 'the window', has(c => c.hood || c.kind === 'hoodx' || c.kind === 'chimney') && 'the hood', has(c => c.kind === 'cab' && c.id && !c.y && c.h > 60) && 'the tall cabinets', has(c => c.kind === 'fridge') && 'the refrigerator', has(c => c.fam === 'FS') && 'the shelves'].filter(Boolean);
  return `The ${RB.WALLNAMES[wall]} has no open stretch wide enough for this wall cabinet at the usual height, 54" above the floor. ${l.most >= 9 ? `The widest that fits there is ${Math.floor(l.most / 3) * 3}".` : t.length ? `${t.length > 1 ? t.slice(0, -1).join(', ') + ' and ' + t[t.length - 1] : t[0]} ${t.length > 1 || /s$/.test(t[0]) ? 'take' : 'takes'} the space.`.replace(/^t/, 'T') : 'What is there now fills it.'}`; };
const moveOne = (plan, key, wall, x) => {
  const cur = plan.spots && plan.spots[key], nm = RB.moveName(key); if (!cur) return { why: `There is no ${nm} on these walls.` }; if (plan.room.pen === wall && RB.needsWall(key, plan.spec.adds)) return { why: PENWHY }; const spots = { ...plan.spec.spots }; delete spots[key]; spots[key] = { wall, x };
  const trying = plan.unspot.length ? '' : key, p = RB.planRoom(plan.room, { ...plan.spec, spots, trying }), l = p.unspot.find(q => q.key === key) || p.unspot.find(q => !plan.unspot.some(o => o.key === q.key)), W = RB.WALLNAMES[wall];
  if (l) return { why: l.t === 'up' ? noUpper(plan, l, wall) : l.t === 'full' ? `The ${W} is ${inWords(plan.room[wall])} long. The ${nm} needs ${inWords(l.need)} more than it has, next to what is already there.` : l.t === 'wall' ? `There are no cabinets on the ${W}. Pick a layout that uses it first.` : l.t === 'window' ? `The ${nm} does not fit on the ${W} without covering the window.` : `The ${nm} does not fit on the ${W} beside what is already there${key === 'range' || wall === (plan.spots.range || {}).wall ? '. A range needs 12 inches of counter on each side' : ''}.` };
  const got = p.spots[key], off = Math.abs(got.x - x) > 2.9, why = off ? blocked(plan, key, wall, x) : ''; if (got.wall === cur.wall && Math.abs(got.x - cur.x) < .5) return { why: why || 'It is already there.', same: 1 };
  // keep where it landed, so the next change does not shift it
  let q = got, end = p; for (let i = 0; i < 4; i++) { const y = Math.round(q.x * 8) / 8; if (Math.abs(spots[key].x - y) < .2 && i) break; spots[key] = { wall, x: y }; end = RB.planRoom(plan.room, { ...plan.spec, spots, trying }); if (end.unspot.length > plan.unspot.length) return { why: why || `The ${nm} does not fit there.` }; q = end.spots[key]; }
  const gone = Object.keys(plan.spots).find(k => !end.spots[k]); if (gone) return { why: `That leaves no room for the ${RB.moveName(gone)}.` };
  const under = z => { const s = z.spots.range; return !!(s && meetsWin(plan.room.wins, s.wall, s.x - s.w / 2, s.w)); };
  if (key !== 'range' && under(end) && !under(plan)) return { why: 'That pushes the range in front of the window.' };
  if (q.wall === cur.wall && Math.abs(q.x - cur.x) < .5) return { why: why || 'It is already there.', same: 1 };
  return { ok: 1, spots, why: [off && `This is as close as it fits. ${why}`, end.noMicro && !plan.noMicro && 'The microwave lost its place, because no cabinet beside it is wide enough now. Pick another spot for it under Appliances.'].filter(Boolean).join(' '), x: q.x };
};
// The sink in the island: x is where it lands along the island, left to right in the picture. The island list runs the other way.
const kept = (spots, p) => { const s = { ...spots }; for (const q of p.unspot) if (q.t === 'none') delete s[q.key]; return s; };
const dws = p => [...Object.values(p.walls).flat(), ...(p.island ? p.island.items : [])].filter(c => c.kind === 'dw').length;
const sinkToIsland = (plan, x) => {
  const S = plan.spec, r = plan.room, spots = { ...S.spots }; delete spots.sink; const go = q => RB.planRoom(r, { ...S, spots, island: true, islandSink: true, ...q });
  let set = { island: true, islandSink: true }, p = go({}); if (!p.island) return { why: RB.noIsland(r) };
  // an island picked too short for a sink grows to the least that works
  if (!p.island.sink) { const least = 48 + 2 * p.island.end; if (p.island.max < least) return { why: `A sink needs an island at least ${inWords(least)} long. The longest that fits this room is ${inWords(p.island.max)}.` }; if (p.island.len < least) { set.islandW = least; p = go(set); } }
  if (!p.island || !p.island.sink) return { why: 'With the sink in the island, the range and tall cabinets do not fit beside the window.' };
  if (x !== undefined) { const I = p.island, sk = I.list.find(q => q.t === 'SK'), rest = I.list.filter(q => q !== sk); let best = null, u = I.end; for (let i = 0; i <= rest.length; i++) { const d = Math.abs(I.x + I.used - u - sk.w / 2 - x); if (!best || d < best[0] - .01) best = [d, i]; if (rest[i]) u += rest[i].w; }
    const list = [...rest.slice(0, best[1]), sk, ...rest.slice(best[1])]; if (list.some((q, i) => q !== I.list[i])) { set = { ...set, isl: list.map(q => ({ ...q })), islandW: I.len }; p = go(set); } }
  const now = p.spots.sink, was = plan.spots.sink; if (!now || now.wall !== 'I') return { why: 'The sink does not fit in this island.' }; if (was.wall === 'I' && Math.abs(was.x - now.x) < .5) return { why: 'It is already there.', same: 1 };
  const s = kept(spots, p), lost = p.unspot.filter(q => q.t !== 'none').length > plan.unspot.length; if (lost) return { why: 'With the sink in the island, something you moved no longer fits. Put that back first.' };
  return { ok: 1, spots: s, set, x: now.x, why: [!plan.island && 'An island was added for it.', set.islandW && plan.island && p.island.len > plan.island.len && `The island grew to ${inWords(p.island.len)} to hold it.`, dws(p) < dws(plan) ? `There is no room for ${dws(p) ? 'the second' : 'a'} dishwasher now, so it was left out.` : plan.spots.dw && !p.spots.dw && 'The dishwasher moved with it.', p.noMicro && !plan.noMicro && 'The microwave lost its place. Pick another spot for it under Appliances.'].filter(Boolean).join(' ') };
};
const sinkToWall = (plan, wall, x) => {
  const S = plan.spec, list = S.isl && S.isl.filter(q => q.t !== 'SK' && q.t !== 'DW'), set = { islandSink: false, isl: list && list.length ? list : null }; if (S.isl && plan.island) set.islandW = plan.island.len;
  const p = RB.planRoom(plan.room, { ...S, ...set }); if (!p.spots.sink || p.spots.sink.wall === 'I') return { why: 'There is no room for the sink on these walls.' };
  const out = q => dws(q) < dws(plan) && `The walls have no room for ${dws(q) ? 'the second' : 'a'} dishwasher, so it was left out.`;
  // something moved earlier may stand where the sink used to be: place both at once, or let that one go back
  if (p.errors.length || p.unspot.length > plan.unspot.length) {
    for (const k of ['', ...Object.keys(S.spots || {}).filter(q => RB.MOVES[q])]) { const s = { ...S.spots }; delete s[k]; const e = RB.planRoom(plan.room, { ...S, ...set, spots: { ...s, sink: { wall, x } } }); if (e.errors.length || e.unspot.length > plan.unspot.length || e.spots.sink.wall !== wall || Object.keys(plan.spots).some(q => !e.spots[q])) continue;
      const spots = { ...s, sink: { wall, x: e.spots.sink.x } }, f = RB.planRoom(plan.room, { ...S, ...set, spots }); if (f.errors.length || f.unspot.length > plan.unspot.length || f.spots.sink.wall !== wall) continue;
      return { ok: 1, spots, set, x: f.spots.sink.x, why: [k && `To make room, the ${RB.moveName(k)} went back to the ${RB.WALLNAMES[f.spots[k].wall]}.`, out(f)].filter(Boolean).join(' ') }; }
    return { why: 'With the sink on the wall, something you moved no longer fits. Put that back first.' };
  }
  const gone = Object.keys(plan.spots).find(k => !k.startsWith('dw') && !p.spots[k]); if (gone) return { why: `With the sink on the wall there is no room for the ${RB.moveName(gone)}.` };
  const m = RB.moveTo(p, 'sink', wall, x), at = p.spots.sink.wall === wall; if (!m.ok && !at) return m;
  return { ok: 1, spots: m.ok ? m.spots : { ...S.spots }, set, x: m.ok ? m.x : p.spots.sink.x, why: [m.ok ? m.why : m.same ? '' : 'This is as close as it fits.', out(p)].filter(Boolean).join(' ') };
};
const stepIsland = (plan, dir) => { const L = plan.island.list, i = L.findIndex(q => q.t === 'SK'), j = i - dir; if (!L[j]) return { why: 'It is at the end of the island.' }; const l = L.map(q => ({ ...q })); [l[i], l[j]] = [l[j], l[i]]; const set = { island: true, islandSink: true, isl: l, islandW: plan.island.len }, p = RB.planRoom(plan.room, { ...plan.spec, ...set }); return p.spots.sink && p.spots.sink.wall === 'I' && (p.spots.sink.x - plan.spots.sink.x) * dir > .5 ? { ok: 1, spots: { ...plan.spec.spots }, set, x: p.spots.sink.x, why: '' } : { why: 'The island is too short to move it further. Make the island longer first.' }; };
// another wall that is full: something on it may trade places, and the person is told what did
const TRADES = [['bev'], ['pantry'], ['broom'], ['wd'], ['micro'], ['oven'], ['fridge'], ['range'], ['sink', 'dw', 'dw2']];
RB.moveTo = (plan, key, wall, x) => {
  if (key === 'sink' && plan.spots && plan.spots.sink && (wall === 'I' || plan.spots.sink.wall === 'I')) return wall === 'I' ? sinkToIsland(plan, x) : sinkToWall(plan, wall, x);
  const m = moveOne(plan, key, wall, x), c = plan.spots && plan.spots[key]; if (RB.isAdded(key)) return m.ok ? { ...m, set: { edits: keepEdits(plan, { ...plan.spec, spots: m.spots }) } } : m; if (m.ok || !c || c.wall === wall || !plan.walls[wall] || !plan.walls[wall].length) return m;
  const t0 = Date.now();
  for (const g of TRADES) { const ks = g.filter(k => k !== key && plan.spots[k] && plan.spots[k].wall === wall); if (!ks.length || g.includes(key) || Date.now() - t0 > 600) continue;
    const spots = { ...plan.spec.spots }; ks.forEach((k, i) => { delete spots[k]; spots[k] = { wall: c.wall, x: c.x + i * 28 }; }); delete spots[key];
    const mid = RB.planRoom(plan.room, { ...plan.spec, spots: { ...spots, [key]: { wall, x } } }); if (mid.unspot.length > plan.unspot.length || mid.errors.length || Object.keys(plan.spots).some(k => !mid.spots[k])) continue;
    if (mid.spots[key].wall !== wall || ks.some(k => mid.spots[k].wall !== c.wall)) continue;
    // keep every place it landed on
    const keep = { ...spots, [key]: { wall, x: mid.spots[key].x } }; ks.forEach(k => { keep[k] = { wall: c.wall, x: mid.spots[k].x }; });
    const end = RB.planRoom(plan.room, { ...plan.spec, spots: keep }); if (end.unspot.length > plan.unspot.length || end.errors.length || Object.keys(plan.spots).some(k => !end.spots[k]) || [key, ...ks].some(k => end.spots[k].wall !== keep[k].wall || Math.abs(end.spots[k].x - keep[k].x) > 3)) continue;
    const n = ks.map(k => RB.moveName(k)), names = n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0];
    return { ok: 1, spots: keep, x: end.spots[key].x, why: [`To make room, the ${names} moved to the ${RB.WALLNAMES[c.wall]}.`, end.noMicro && !plan.noMicro && 'The microwave lost its place, because no cabinet beside it is wide enough now. Pick another spot for it under Appliances.'].filter(Boolean).join(' ') }; }
  return m;
};
// one step left or right, going past whatever is in the way
RB.stepBy = (plan, key, dir) => { const c = plan.spots && plan.spots[key]; if (!c) return { why: '' }; if (c.wall === 'I') return stepIsland(plan, dir); const L = plan.room[c.wall]; let first = null; const t0 = Date.now(); for (let d = 3; d <= L && Date.now() - t0 < 700; d += d < 12 ? 3 : 6) { const x = c.x + dir * d; if (x < 0 || x > L) break; const r = RB.isAdded(key) ? RB.moveTo(plan, key, c.wall, x) : moveOne(plan, key, c.wall, x); first = first || r; if (r.ok && (r.x - c.x) * dir > .5) return { ...r, why: r.why.replace(/^This is as close.*?(?=The microwave lost|$)/, '') }; } return { why: first && !first.ok && first.why || blocked(plan, key, c.wall, c.x + dir * 3) }; };

/* ---------- cabinets the visitor adds
   spec.adds is a list of { k: 'x1', t: type, w: width }; spec.spots.x1 says on which wall and where, as for a moved appliance.
   In a kitchen the base cabinets around it resize to make room. In the other rooms it goes in open wall space. */
RB.levelOfCab = c => c.low ? 'b' : level(c);
RB.isAdded = k => /^x\d{1,2}$/.test(k);
RB.LEVELS = { b: 'Base cabinet', u: 'Wall cabinet', t: 'Tall cabinet', s: 'Floating shelf' };
const ADDB = { kitchen: ['3DB', 'B', 'BFH', '2DB', '4DB', '5DB', 'BR', 'BO', 'BWPD', 'BWP', 'BSP', 'BTD', 'BUP', 'BKB', 'BEV', 'BNH'], bath: ['VDB', 'VB', 'VBFH', 'V2DB', 'VH', 'VHD', 'BNH'], office: ['D3DB', 'D2DF', 'DFD', 'DB', 'DBFH', 'BNH'], media: ['B', 'BFH', '3DB', '2DB', '4DB', 'BO', 'BNH'] };
ADDB.pantry = ADDB.bar = ADDB.kitchen; ADDB.laundry = [...ADDB.kitchen, 'VH', 'VHD'];
RB.addTypes = (g, lv) => lv === 's' ? RB.kit(g) ? [] : ['FS'] : lv === 'u' ? ['W', 'WG', 'WO', 'WOS', 'WF', 'WBL'] : lv === 't' ? ['T', 'TFH', 'T3D', 'T2D', 'T1D', 'T3T', 'TB', 'TBL', 'TG', 'TO', ...(g === 'bath' ? [] : ['TBV'])] : ADDB[g];
// what an added cabinet can become without changing its width, at the height the wall cabinets have here
RB.addSwaps = (plan, g, a) => { const lv = RB.addLevel(g, a.t), wh = (plan.H || {}).wall || 30; return RB.addTypes(g, lv).filter(t => t === a.t || RB.addWidths(t).includes(a.w) && (lv !== 'u' || TYPES[t][3](a.w, { code: 'W30' + Math.min(42, wh), h: wh }))); };
RB.addLevel = (g, t) => ['b', 'u', 't', 's'].find(l => RB.addTypes(g, l).includes(t));
RB.addWidths = t => { if (t === 'BEV') return RB.BEVS; const [a, z] = TYPES[t][2]; return range(a, z); };
const buildAdd = (q, lv, H, g, x, y) => {
  if (lv === 's') return { ...shelf(q.w), x, y, spot: q.k, added: 1 };
  const t = q.t, d = lv === 'u' ? 12 : t === 'TBV' ? 24 : { bath: 21, media: 18 }[g] || 24, tall = H.tall || 84, wh = lv === 'u' ? H.wall || 30 : 0, like = lv === 'u' ? { code: 'W30' + Math.min(42, wh), h: wh } : { code: 'T24' + tall, h: H.top }, c = TYPES[t][3](q.w, like); if (!c) return null;
  const mods = [...c.mods, ...(d === 24 || d === 12 || g === 'bath' ? [] : ['MD'])];
  return { ...cab(famOf(t), c.code, q.w, lv === 'u' ? wh : lv === 't' ? H.top : g === 'office' ? 28.5 : 34.5, d, { x, y, mods }), spot: q.k, added: 1 };
};
// wall cabinets go in a stretch between windows, hood, corners and tall cabinets; block: [from, to, what] for those
function addUppers(plan, wall, S, H, x0, x1, block, out, endL, endR) {
  if (plan.room.pen === wall) return;
  const shows = t => t === 'range' || t === 'win' ? 1 : 0;
  for (const q of S.adds || []) { const s = (S.spots || {})[q.k]; if (!s || s.wall !== wall || RB.addLevel('kitchen', q.t) !== 'u') continue;
    block.sort((a, b) => a[0] - b[0]); let x = x0, prev = '', best = null, most = 0;
    for (const [a, b, t] of [...block, [x1, x1, 'end']]) {
      const lo = x + UEND * (prev ? shows(prev) : endL), hi = a - UEND * (t === 'end' ? endR : shows(t)), free = hi - lo; most = Math.max(most, free);
      if (free >= q.w - .01) { const want = s.x - q.w / 2, l = [hi - q.w]; for (let p = lo; p + q.w <= hi + .01; p += 3) { const left = p - lo, right = hi - p - q.w; if ((left < .1 || left >= 9) && (right < .1 || right >= 9)) l.push(p); } l.push(lo); for (const p of l) { const c = Math.abs(p - want); if (!best || c < best[0] - .01) best = [c, p]; } }
      x = Math.max(x, b); prev = t; }
    const c = best && buildAdd(q, 'u', H, 'kitchen', best[1], 54); if (!c) { plan.unspot.push({ key: q.k, t: 'up', most }); continue; }
    out.push(c); block.push([c.x, c.x + c.w, 'add']); plan.spots[q.k] = { wall, x: c.x + c.w / 2, w: c.w, h: c.h, y: 54, lv: 'u' }; }
}
// other rooms: the open place on the wall nearest to where it was asked for
// a shelf the visitor adds: the open wall nearest the spot they picked, at a usual height, or above the shelves already there
function freeShelf(plan, q, s, H, g) {
  const a = plan.walls.A, L = plan.room.A, mid = c => ['chimney', 'tv', 'fire', 'mirror', 'basin'].includes(c.kind), w0 = plan.room.wins.A; let best = null, most = 0;
  const all = a.filter(c => !['seat', 'basin'].includes(c.kind)).map(c => [mid(c) ? c.x - c.w / 2 : c.x, mid(c) ? c.x + c.w / 2 : c.x + (c.w || 0), c.y || 0, (c.y || 0) + (c.h || 36)]).concat(w0 ? [[w0.center - w0.w / 2 - w0.m, w0.center + w0.w / 2 + w0.m, w0.y - w0.mb, w0.y + w0.h + w0.m]] : []);
  [50, 64, 78, 57, 71, 85, 92, 36, 43].forEach((y, i) => { if (y > plan.room.ceiling - 10) return; let x = 0; for (const [b, e] of [...all.filter(c => c[2] < y + 11 && c[3] > y - 9).sort((p, r) => p[0] - r[0]), [L, L]]) { const free = b - x; most = Math.max(most, free); if (free >= q.w - .01) { const p = clamp(s.x - q.w / 2, x, b - q.w), c = Math.abs(p + q.w / 2 - s.x) + i * 3; if (!best || c < best[0] - .01) best = [c, p, y]; } x = Math.max(x, e); } });
  if (!best) { plan.unspot.push({ key: q.k, t: 'free', most }); return; } const c = buildAdd(q, 's', H, g, best[1], best[2]); a.push(c); plan.spots[q.k] = { wall: 'A', x: c.x + c.w / 2, w: c.w, h: 6, y: c.y, lv: 's' };
}
function addFree(plan, S, g) {
  plan.spots = {}; plan.unspot = []; const a = plan.walls.A, L = plan.room.A, H = { wall: 30, ...plan.H }; if (!a || !(S.adds || []).length) return; const mid = c => ['chimney', 'tv', 'fire', 'mirror', 'basin', 'seat'].includes(c.kind);
  for (const q of S.adds) { const s = (S.spots || {})[q.k], lv = RB.addLevel(g, q.t); if (!s || !lv) continue; if (lv === 's') { freeShelf(plan, q, s, H, g); continue; } const y0 = lv === 'u' ? H.top - H.wall : 0, y1 = lv === 'u' ? H.top : lv === 't' ? H.top : 36;
    const T = plan.top, busy = a.filter(c => !['seat', 'basin'].includes(c.kind)).map(c => [mid(c) ? c.x - c.w / 2 : c.x, mid(c) ? c.x + c.w / 2 : c.x + (c.w || 0), c.y || 0, (c.y || 0) + (c.h || 36)]).concat(plan.back ? [[plan.back.x, plan.back.x + plan.back.w, 0, plan.back.y1]] : [], plan.room.wins.A ? [plan.room.wins.A].map(q => [q.center - q.w / 2 - q.m, q.center + q.w / 2 + q.m, q.y - q.mb, q.y + q.h + q.m]) : []).filter(c => c[2] < y1 - .1 && c[3] > y0 + .1).sort((p, r) => p[0] - r[0]);
    let x = 0, best = null, most = 0; for (const [b, e] of [...busy, [L, L]]) { const free = b - x; most = Math.max(most, free); if (free >= q.w - .01) { const l = g === 'bath' && lv === 'b' ? [T.x - q.w, T.x + T.w].filter(p => p >= x - .1 && p + q.w <= b + .1) : [x, b - q.w, clamp(s.x - q.w / 2, x, b - q.w)]; for (let p of l) { if (p - x < 3) p = x; if (b - p - q.w < 3) p = b - q.w; const c = Math.abs(p + q.w / 2 - s.x); if (!best || c < best[0] - .01) best = [c, p]; } } x = Math.max(x, e); }
    const c = best && buildAdd(q, lv, H, g, best[1], y0); if (!c) { plan.unspot.push({ key: q.k, t: 'free', most }); continue; }
    if (S.accentOn === (lv === 't' ? 'tall' : lv === 'b' ? 'lower' : '')) c.fin = 'accent'; a.push(c); plan.spots[q.k] = { wall: 'A', x: c.x + c.w / 2, w: c.w, h: c.h, y: y0, lv };
    if (lv === 'b') { if (g === 'bath') { T.x = Math.min(T.x, c.x); T.w += c.w; } else a.push({ ...cab('DTP', 'DTP', c.w, 1.5, c.d + RB.TOPOUT, { x: c.x, y: c.h, fin: 'accent' }), top: 1 }); }
    if (lv !== 'b' && g !== 'bath' && !plan.crown && !plan.canCrown) crownFor(plan, H, plan.room, S); }
}
// Adding a cabinet renumbers its neighbors: carry the changes made to each one over to its new number.
const keepEdits = RB.keepEdits = (plan, spec) => {
  const E = plan.spec.edits || {}, out = {}, ks = Object.keys(E); if (!ks.length) return out; const base = s => RB.planRoom(plan.room, { ...s, edits: {} }), list = p => Object.entries(p.walls).flatMap(([k, a]) => a.filter(c => c.id).map(c => ({ c, k, l: level(c), m: c.x + c.w / 2 }))), P = list(base(plan.spec)), N = list(base(spec)), used = new Set();
  for (const id of ks) { if (/^[IJ]/.test(id) || isRow(id) && (spec.rowUp || {})[id[0]]) { out[id] = E[id]; continue; } const o = P.find(q => q.c.id === id); if (!o || o.c.was !== E[id].was) continue; const n = N.filter(q => !used.has(q) && (o.c.added || o.l === 't' && o.c.spot && spec.tw !== plan.spec.tw ? q.c.spot === o.c.spot : !q.c.added && q.k === o.k && q.l === o.l && q.c.was === o.c.was)).sort((p, q) => Math.abs(p.m - o.m) - Math.abs(q.m - o.m))[0]; if (n) { used.add(n); out[n.c.id] = { ...E[id], was: n.c.was }; const up = E[upId(id)]; if (up && E[id].up) out[upId(n.c.id)] = up; } }
  return out;
};
// Why it did not fit, in words
const PENWHY = 'A peninsula has no wall behind it, so only base cabinets, the sink and the dishwasher can stand there.';
RB.needsWall = (k, adds) => { const a = RB.isAdded(k) && (adds || []).find(q => q.k === k); return a ? RB.addLevel('kitchen', a.t) !== 'b' : !['sink', 'dw', 'dw2'].includes(k); };
// what else stands on a wall, by name. Chris, 2026-12-31, about a bar: "It's talking about an oven in a Bar room"
const beside = (plan, wall, k) => { const a = (plan.walls[wall] || []).filter(c => !k || c.spot !== k), N = { range: 'the range', cooktop: 'the cooktop', rangetop: 'the rangetop', fridge: 'the refrigerator', dw: 'the dishwasher', wd: 'the washer and dryer', sink: 'the sink' }, l = [...new Set(a.map(c => N[c.kind] || c.kind === 'cab' && !c.y && (c.fam === 'BEV' ? 'the beverage fridge' : c.corner ? 'the corner cabinet' : c.id && c.h > 60 ? 'the tall cabinets' : c.added ? 'the cabinets you added' : '')).filter(Boolean))].map(n => n === 'the tall cabinets' && a.filter(c => c.kind === 'cab' && c.id && !c.y && c.h > 60).length === 1 ? 'the tall cabinet' : n); return l.length ? ' beside ' + (l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]) : ''; };
const addWhy = (plan, l, q, wall) => { const W = RB.WALLNAMES[wall], g = plan.room.group; return l && l.t === 'pen' ? PENWHY : !l ? 'There is no room for it there without losing something else.' : l.t === 'up' ? noUpper(plan, l, wall) : l.t === 'free' ? `There is no open wall space for it. ${g === 'bath' && RB.addLevel(g, q.t) === 'b' ? 'It has to stand beside the vanity, and the vanity takes that space.' : l.most >= 9 ? `The widest open space at that height is ${inWords(l.most)}.` : 'What is there now fills the wall.'}` : l.t === 'wall' ? `There are no cabinets on the ${W}. Pick a layout that uses it first.` : l.t === 'full' ? `The ${W} is ${inWords(plan.room[wall])} long. This cabinet needs ${inWords(l.need)} more than is left${beside(plan, wall, q && q.k)}.` : l.t === 'window' ? `It does not fit on the ${W} without covering the window.` : `It does not fit on the ${W} beside what is already there.${(plan.walls[wall] || []).some(c => ['range', 'cooktop', 'rangetop'].includes(c.kind)) ? ' A range needs 12 inches of counter on each side.' : ''}`; };
// a tall cabinet that was taken away gives up its place for good once something is added on that wall. Before, the layout kept 24" free for it
const letGo = (plan, wall) => { const g = (plan.gone || []).filter(q => q.wall === wall && q.spot && TWKEY.test(q.spot)); return g.length ? { ...plan.spec.tw, ...Object.fromEntries(g.map(q => [q.spot, 0])) } : null; };
const tryAdds = (plan, key, adds, spots) => {
  const tw = letGo(plan, spots[key] && spots[key].wall); if (tw) { const S = { ...plan.spec, tw }, n = RB.planRoom(plan.room, { ...S, edits: {} }), r = tryAdds({ ...n, gone: [], spec: S }, key, adds, spots); if (r.ok) return { ...r, set: { ...r.set, tw, edits: keepEdits(plan, { ...S, adds, spots: r.spots }) } }; }
  const S = plan.spec, q = adds.find(a => a.k === key), go = sp => RB.planRoom(plan.room, { ...S, adds, spots: sp, edits: {}, trying: plan.unspot.length ? '' : key }), was = plan.spots, p = go(spots), l = p.unspot.find(u => u.key === key) || p.unspot.find(u => !plan.unspot.some(o => o.key === u.key)); if (l || !p.spots[key]) return { why: addWhy(plan, l, q, spots[key].wall) };
  const gone = Object.keys(was).find(k => k !== key && !p.spots[k]); if (gone || p.errors.length > plan.errors.length) return { why: gone ? `That leaves no room for the ${RB.moveName(gone)}.` : addWhy(plan) };
  const fix = { ...spots, [key]: { wall: p.spots[key].wall, x: Math.round(p.spots[key].x * 8) / 8 } }, e = go(fix), end = e.spots[key] && !e.unspot.length ? fix : spots;
  // tight: it only fits because the filler between a tall cabinet and the side wall went
  const wl = spots[key].wall, edge = z => (z.walls[wl] || []).some(c => c.kind === 'cab' && !c.filler && !c.panel && !c.corner && !c.y && c.h > 60 && (c.x < .6 || c.x + c.w > plan.room[wl] - .6));
  return { ok: 1, tight: edge(p) && !edge(plan) ? 1 : 0, spots: end, set: { adds, edits: keepEdits(plan, { ...S, adds, spots: end }) }, x: p.spots[key].x, why: p.noMicro && !plan.noMicro ? 'The microwave lost its place, because no cabinet beside it is wide enough now. Pick another spot for it under Appliances.' : '' };
};
RB.addCabinet = (plan, q, wall, at, quick) => {
  if (!q.w) q = { ...q, w: RB.addLongest(plan, q, wall, at) || RB.addWidths(q.t, plan)[0] };
  const S = plan.spec, adds = S.adds || []; if (adds.length >= 12) return { why: 'Twelve added cabinets is the most the picture can hold. Remove one first.' }; let n = 1; while (adds.some(a => a.k === 'x' + n)) n++; const k = 'x' + n, x = at === 'l' ? q.w / 2 : at === 'r' ? plan.room[wall] - q.w / 2 : plan.room[wall] / 2;
  const go = w => tryAdds(plan, k, [...adds, { k, t: q.t, w }], { ...S.spots, [k]: { wall, x } }), r = go(q.w); if (r.ok || quick) return { ...r, key: k };
  const less = RB.addWidths(q.t, plan).filter(w => w < q.w).reverse().find(w => go(w).ok); return { ...r, key: k, why: less ? `${r.why.replace(/ The widest that fits there is.*$/, '')} One ${less}" wide does fit.` : r.why };
};
// the widest an added cabinet can be where it stands, and the longest one that could be added. Chris: a bench should be one long cabinet
const widest = (l, ok) => { let a = 0, b = l.length, m = 0; while (a < b) { const i = (a + b) >> 1; if (ok(l[i])) { m = l[i]; a = i + 1; } else b = i; } return m; };
const MOST = new WeakMap(); RB.addMost = (plan, k) => { const m = MOST.get(plan) || {}; MOST.set(plan, m); if (!m[k]) { const a = (plan.spec.adds || []).find(q => q.k === k), l = a ? RB.addWidths(a.t, plan).filter(w => w > a.w) : []; m[k] = a ? widest(l, w => roomy(RB.changeAdded(plan, k, { w }))) || a.w : 0; } return m[k]; };
const roomy = r => r.ok && !r.tight; RB.addLongest = (plan, q, wall, at) => { const l = RB.addWidths(q.t, plan), go = f => widest(l, w => f(RB.addCabinet(plan, { ...q, w }, wall, at, 1))); return go(roomy) || go(r => r.ok); };
// change the type or width of an added cabinet, or take it out with null
RB.changeAdded = (plan, k, patch) => {
  const S = plan.spec, adds = S.adds || []; if (patch) return tryAdds(plan, k, adds.map(a => a.k === k ? { ...a, ...patch } : a), { ...S.spots }); const spots = { ...S.spots }; delete spots[k]; const rest = adds.filter(a => a.k !== k); return { ok: 1, spots, set: { adds: rest, edits: keepEdits(plan, { ...S, adds: rest, spots }) }, why: '' };
};
const cleanAdds = (l, g) => { const seen = new Set(); return (Array.isArray(l) ? l : []).map(q => q && q.t === 'WSP' ? { ...q, t: 'W' } : q).filter(q => q && typeof q === 'object' && RB.isAdded(q.k) && !seen.has(q.k) && seen.add(q.k) && RB.addLevel(g, q.t)).slice(0, 12).map(q => ({ k: q.k, t: q.t, w: q.t === 'BEV' ? +q.w < 20 ? 15 : 24 : clamp(f3(+q.w) || TYPES[q.t][2][0], ...TYPES[q.t][2]) })); };
const cleanSpots = (s, adds = []) => { const o = {}; if (s && typeof s === 'object') for (const k of Object.keys(s)) { const q = s[k]; if ((RB.MOVES[k] || adds.some(a => a.k === k)) && q && ['A', 'B', 'C', 'D', 'E'].includes(q.wall) && q.x >= 0 && q.x <= 600) o[k] = { wall: q.wall, x: +q.x, ...(k === 'sink' && q.win ? { win: 1 } : {}) }; } return o; };

// ---------- kitchen
function kitchen(room, S, plan) {
  { const bent = room.angCab === 'bare' ? '' : room.ang || ''; room = plan.room = { ...room, bent }; for (const [e, k] of [['l', 'D'], ['r', 'E']]) if (bent.includes(e)) room[k] = room.angW; else delete room[k]; }
  TW = S.tw || {}; const H = heights(room.ceiling, S), two = room.shape !== 'one', pen = room.pen, late = [], wins = room.wins, win = wins.A, wide = room.A + (two ? { 'L-left': room.B, 'L-right': room.C, U: (room.B + room.C) / 2 }[room.shape] * .6 : 0);
  let RW = S.range === 48 ? wide >= 200 ? 48 : wide >= 150 ? 36 : 30 : S.range === 36 && room.A >= 150 ? 36 : 30;
  crownFor(plan, H, room, S); const pan = k => S.panels.includes(k), F = (near, o = {}) => ({ flex: 1, near, ...o });
  const RP = S.cook === 'range' || S.ovens === 'none' || ASRANGE ? PAD : 0, range_ = () => S.cook !== 'none' && app('range', RW + 2 * RP, { pad: RP, shrink: null, big: i => i.w > 30 + 2 * RP ? (i.w = (i.w > 36 + 2 * RP ? 36 : 30) + 2 * RP, true) : false }), dw = (o = 3) => app('dw', 24 + 2 * PAD, { opt: o });
  const FW = S.fridge === 'none' ? 0 : RB.FRIDGES[S.fridge][1] + 2 * (LEG + PAD), noSink = room.group === 'kitchen' && !S.basin1, fridge = () => FW > 0 && ({ w: FW, id: S.fridge, role: 'fridge', app: 1, opt: 1, big: i => { const n = RB.FRIDGES[i.id][5]; if (!n) return false; i.id = n; i.w = RB.FRIDGES[n][1] + 2 * (LEG + PAD); return true; } });
  const tallCab = (fam, code, w, opt, k, o = {}) => ({ w, role: 'tall', opt, k, make: i => cab(fam, code, w, H.top, 24, { x: i.x, fin: 'main', ...o }) });
  // tall cabinets by the refrigerator, in the order they are given up when a wall is short
  const talls = () => [S.pantry && tallCab(S.base === 'drawers' ? 'T3D' : 'T', 'T24' + H.tall + (S.base === 'drawers' ? '-3D' : ''), 24, 5), S.micro === 'tall' && tallCab(S.base === 'doors' ? 'TM' : 'TM3D', 'TM30' + H.tall + (S.base === 'doors' ? '' : '-3D'), 30, 4, 'micro'),
    S.ovens !== 'none' && tallCab({ single: 'OC', combo: 'DOC', double: 'DOC2' }[S.ovens], (S.ovens === 'single' ? 'OC30' : 'DOC30') + H.tall, 30, 2, 'oven')];
  const corner = side => ({ w: 36, corner: side, role: 'corner' }), skip = () => ({ w: 36, corner: 's', role: 'skip' }), leg = () => ({ w: LP(), role: 'leg' }), end = () => ({ w: BEND, role: 'end' });

  // the island comes first, because a sink or dishwasher there changes the walls
  const island = S.island && room.depth >= 130 && room.A >= 120, islMax = !island ? 0 : Math.min(144, f3(room.A - (two ? room.shape === 'U' ? 132 : 102 : 60))), ends = S.islandEnds === 'shelves' && Math.min(islMax, S.islandW || 96) >= 72 ? 12 : 0;
  const ask = S.islandW || (S.isl ? total(S.isl) + 2 * ends : Math.min(96, islMax)), IW = Math.min(ask, islMax) - 2 * ends, tr = talls().filter(Boolean).reduce((s, q) => s + q.w, 0), hasSink = S.islandSink && !noSink;
  const small = IW < 60 && !(S.isl && S.isl.some(q => q.t === 'DW')), past = win ? f3(win.center + win.w / 2 + 3 + win.m) + 3 : 12;
  const sinkIsl = hasSink && IW >= 48 && (two || !win || past + (S.cook === 'none' ? 0 : RW) + 12 + FW + tr + (small ? 24 : 0) <= room.A);
  const isl = sinkIsl || island && !noSink && S.islandSink === null && !win && IW >= 72 && !two, okIsl = IW >= 36;
  let list = null;
  if (island && okIsl) {
    if (S.isl) { list = S.isl.filter((q, k) => q.t !== 'SK' || isl && S.isl.findIndex(e => e.t === 'SK') === k); if (isl && !list.some(q => q.t === 'SK')) list.splice(Math.floor(list.length / 2), 0, { t: 'SK', w: 33 }); list = fitIsland(list, IW); } else list = autoIsland(S, IW, isl);
    if (S.micro === 'island' && !list.some(q => q.t === 'BMD' || q.t === 'BM')) { const k = list.map(q => !['SK', 'DW', 'BWPD'].includes(q.t)).lastIndexOf(true); if (k >= 0) { list[k] = { t: 'BMD', w: list[k].w >= 27 ? 30 : 24 }; list = fitIsland(list, IW); } }
  }
  if (isl) plan.islandSink = true;
  const wallDw = Math.max(0, S.dws - (list ? list.filter(q => q.t === 'DW').length : 0)), keepDw = isl && wallDw > 0;
  const sinkRun = o => [F('', { min: 9, trash: 'r' }), wallDw > 1 && dw(4), !noSink && sinkItem(S), wallDw > 0 && dw(), ...o];
  const lone = room.group === 'kitchen' ? null : () => {     // pantry, laundry room and bar
    const last = () => ({ ...end(), last: 1 }), runs = {}, sink = () => S.basin1 && { ...sinkItem(S), shrink: null, opt: 4, ...(S.sink !== 'farmhouse' && { w: 30 }) }, mid = (win_ = 1) => S.basin1 ? [F('', { min: 0 }), sink(), F('', { min: 0 })] : [F('')], cold = () => S.fridge !== 'none' && fridge();
    if (room.group === 'laundry') {
      const wd = () => S.wd !== 'none' && ({ w: RB.WD[S.wd][1], id: S.wd, role: 'wd', app: 1, opt: 1, big: i => i.w > 36 ? (i.w = 36, i.id = 'stack', true) : false }), aw = room.A - (room.shape === 'U' ? 72 : 36), bw = (room.shape === 'L-right' ? room.C : room.shape === 'U' ? Math.max(room.B, room.C) : room.B) - 37.5, need = S.wd === 'none' ? 0 : RB.WD[S.wd][1], side = !pen && (win && bw >= 36 || aw < need && bw > aw + 2), broom = () => S.broom && tallCab('TB', 'TB24' + H.tall, 24, 5, 'broom');
      if (!two) runs.A = [wd(), F(''), ...(S.basin1 ? [sink(), F('', { min: 0 })] : []), leg(), broom()];
      else if (side) { runs.A = [corner('l'), ...mid(), ...(room.shape === 'U' ? [corner('r')] : [leg(), broom()])]; runs.B = [end(), F('', { min: 0 }), wd(), F('', { min: 0 }), skip()]; if (room.shape === 'U') runs.C = [skip(), F(''), leg(), broom(), last()]; }
      else if (room.shape === 'U' && pen && aw < need && room[pen === 'B' ? 'C' : 'B'] - 36 > aw) { runs.A = [corner('l'), F(''), corner('r')]; runs.B = [end(), ...mid(), skip()]; runs.C = [skip(), F('', { min: 0 }), wd(), leg(), broom(), last()]; }
      else if (room.shape === 'U') { runs.A = [corner('l'), F('', { min: 0 }), wd(), F('', { min: 0 }), corner('r')]; runs.B = [end(), ...mid(), skip()]; runs.C = [skip(), F(''), leg(), broom(), last()]; }
      else { runs.A = [corner('l'), F('', { min: 0 }), wd(), leg(), broom()]; runs.B = [end(), ...mid(), skip()]; }
      return runs;
    }
    if (room.group === 'bar') {                                // the sink of a wet bar and the beverage fridge stand together, with cabinets on both sides
      const bev = () => S.bev && { w: S.bev, role: 'bev', opt: 3, make: i => buildAdd({ t: 'BEV', w: i.w }, 'b', H, 'kitchen', i.x, 0) }, wet = () => S.basin1 && { ...sinkItem(S), shrink: null, opt: 4, w: 24 }, T = k => S.plan === 'mixed' && tallCab('T', 'T24' + H.tall, 24, 5, 't' + k), U = room.shape === 'U';
      const run = () => S.basin1 || S.bev ? [F('', { min: 0 }), wet(), bev(), F('', { min: 0 })] : [F('')];
      if (!two) runs.A = [T(1), T(1) && leg(), ...run(), T(2) && leg(), T(2)];
      else { runs.A = [corner('l'), ...run(), ...(U ? [corner('r')] : [T(1) && leg(), T(1)])]; runs.B = [end(), F(''), skip()]; if (U) runs.C = [skip(), F(''), T(1) && leg(), T(1), last()]; }
      return runs;
    }
    const d3 = S.base === 'drawers', T1 = (k, w = 24, o = 5) => tallCab(d3 ? 'T3D' : 'T', 'T' + w + H.tall + (d3 ? '-3D' : ''), w, o, 't' + k);
    const wall = (len, k0) => { const n = f3(len), l = n >= 18 ? fill(n, d3 ? [18, 24, 30] : [18, 24, 30, 36], 30) : []; return l.slice(0, 9 - k0 + 1).map((w, i) => T1(k0 + i, w, 3)); }, fw = S.fridge !== 'none' ? RB.FRIDGES[S.fridge][1] + 2 * LEG : 0;
    if (!two) runs.A = S.plan === 'tall' ? [...wall(room.A - fw - (fw ? WALL1 : 2 * WALL2), 1), cold()] : S.plan === 'mixed' ? [T1(1), leg(), ...mid(), leg(), T1(2), cold()] : [...mid(), cold()];
    else {
      const U = room.shape === 'U', c = U ? 72 : 36; runs.A = S.plan === 'tall' ? [corner('l'), leg(), ...wall(room.A - c - (U ? 2 * LP() : LP() + WALL1) - (U ? 0 : fw), 1), ...(U ? [leg(), corner('r')] : [cold()])] : [corner('l'), ...mid(), ...(U ? [corner('r')] : S.plan === 'mixed' ? [leg(), T1(1), cold()] : [cold()])];
      runs.B = [end(), ...(S.plan === 'tall' ? mid() : [F('')]), skip()]; if (U) runs.C = [skip(), F(''), ...(S.plan === 'mixed' ? [leg(), T1(1)] : []), cold(), last()];
    }
    return runs; };
  // at an angled wall there is no corner cabinet: the run on each side of it stops there
  // or, when the cabinets go on around it, bends in, and the angled wall gets a run of its own
  const bend = () => ({ w: BENDB + WALL2, corner: 's', role: 'bend' }), angled = runs => {
    for (const e of room.bent) { const l = e === 'l', s = l ? 'B' : 'C'; runs.A = runs.A.filter(i => !(i && i.role === 'corner' && i.corner === e)); runs.A = l ? [bend(), ...runs.A] : [...runs.A, bend()]; const two = runs[s]; if (two) { const q = two.filter(i => !(i && i.role === 'skip')); runs[s] = l ? [...q, bend()] : [bend(), ...q]; } const o = two ? bend() : end(), f = F('', { min: 9 }); runs[l ? 'D' : 'E'] = l ? [o, f, bend()] : [bend(), f, o]; }
    for (const k in runs) for (const e of angAt(room, k)) runs[k] = runs[k].filter(i => !(i && (k === 'A' ? i.role === 'corner' && i.corner === e : i.role === 'skip'))); return runs; };
  let swap = false, how = 'main'; const lm = ['base', 'drawer'].includes(S.micro) ? 24 : 12, mk = () => { let runs = {};
  if (lone) runs = lone(); else if (!two) runs.A = isl ? [keepDw && dw(), F('r', { min: sinkIsl ? past : 12 }), range_(), F('l', { min: lm }), leg(), ...talls(), fridge()]
    : [...sinkRun([F('r', { min: 12, flex: 1.2 })]), range_(), F('l', { min: lm }), leg(), ...talls(), fridge()];
  else {
    const plain = () => [keepDw && dw(), F('', { min: 9 }), F('', { min: 0 })], cook = () => [F('r', { min: 12 }), range_(), F('l', { min: lm })], main = sinkIsl && win ? plain() : win ? sinkRun([F('', { min: 0 })]) : cook(), side = win ? cook() : sinkIsl ? plain() : sinkRun([F('', { min: 9 })]);
    if (pen) {                                              // the peninsula takes base cabinets, and the sink when the walls are short; everything tall and the range stay on a wall
      const U = room.shape === 'U', far = U && how === 'far', all = how === 'main' && !sinkIsl ? [...sinkRun([F('r', { min: 12 })]), range_(), F('l', { min: lm })] : null, base = () => sinkIsl ? plain() : [F('', { min: 9 })];
      runs.A = [corner('l'), ...(all || (far ? sinkIsl ? plain() : sinkRun([F('', { min: 0 })]) : cook())), ...(U ? [corner('r')] : [leg(), ...talls(), fridge()])]; runs.B = [end(), ...(all || far || sinkIsl ? base() : sinkRun([F('', { min: 9 })])), skip()];
      if (U) runs.C = [skip(), ...(far ? cook() : [F('', { min: 9 })]), leg(), ...talls(), fridge()];
    } else if (room.shape === 'U') { runs.A = [corner('l'), ...main, corner('r')]; runs.B = [end(), ...side, skip()]; runs.C = [skip(), F('', { min: 9 }), leg(), ...talls(), fridge()]; }
    else { runs.A = [corner('l'), ...main, leg(), ...talls(), fridge()]; runs.B = [end(), ...side, skip()]; }
  }
  const mir = room.shape === 'L-right', flip = { l: 'r', r: 'l' }, rev = a => a.filter(Boolean).reverse().map(i => ({ ...i, near: flip[i.near] || i.near, trash: flip[i.trash], corner: flip[i.corner] || i.corner }));
  if (mir) runs = { A: rev(runs.A), C: rev(runs.B) }; else if (!two && !!S.flip !== (room.bent === 'r')) runs.A = rev(runs.A); else if (swap) runs = { A: rev(runs.A), B: rev(runs.C), C: rev(runs.B) }; return angled(runs); };
  // side walls of different lengths: the refrigerator and tall cabinets go on the right, or on the left when less is lost that way
  if (pen) { swap = room.shape === 'U' && pen === 'C';
    if (!lone) { const cost = { sink: 50, range: 50, fridge: 40 }, miss = h => { how = h; let n = 0; for (const [w, a] of Object.entries(mk())) { const all = a.filter(Boolean), it = place(room[w], a), v = l => l.filter(i => !i.flex && i.role !== 'leg').reduce((s, i) => s + (cost[i.role] || 10), 0); n += it ? v(all) - v(it) : 1000; if (it && wins[w]) n += 25 * clashes(wins, w, clashes(wins, w, it) ? clearWin(room[w], w, it, wins) : it); } return n; };
      how = ['main', 'pen', ...(room.shape === 'U' ? ['far'] : [])].map(h => [miss(h), h]).reduce((p, q) => q[0] < p[0] ? q : p)[1]; } }
  else if (room.shape === 'U' && (room.B !== room.C || wins.B || wins.C)) { const lost = s => { swap = s; let n = 0; for (const [w, a] of Object.entries(mk())) { const all = a.filter(Boolean), it = place(room[w], a), hard = l => l.filter(i => !i.flex && i.role !== 'leg').length; n += it ? (hard(all) - hard(it)) * 10 : 1000; if (it && wins[w]) { n += 3 * clashes(wins, w, clashes(wins, w, it) ? clearWin(room[w], w, it, wins) : it); if (!win && it.some(i => i.role === 'sink')) n -= 1; } } return n; }; swap = lost(true) < lost(false); }

  const noPen = Object.fromEntries(Object.entries(S.spots || {}).filter(([k, s]) => !(pen && s.wall === pen && RB.needsWall(k, S.adds)))); const extra = {}; for (const q of S.adds || []) { const lv = RB.addLevel('kitchen', q.t), s = (S.spots || {})[q.k]; if (s && !noPen[q.k]) { late.push({ key: q.k, t: 'pen', wall: pen }); continue; } if (lv !== 'u' && (S.spots || {})[q.k]) extra[q.k] = { w: q.w, role: lv === 't' ? 'tall' : 'add', added: 1, make: i => buildAdd(q, lv, H, 'kitchen', i.x, 0) }; }
  const { put, lost } = arrange(room, mk, noPen, wins, S.trying, extra); plan.unspot = [...late, ...lost]; plan.spots = {}; for (const [w, a] of Object.entries(put)) for (const i of a || []) if (i.key) plan.spots[i.key] = { wall: w, x: i.x + i.w / 2, w: i.w, ...(i.added && { lv: i.role === 'tall' ? 't' : 'b' }) };
  for (const q of S.adds || []) { const s = (S.spots || {})[q.k]; if (s && noPen[q.k] && !extra[q.k] && !put[s.wall]) plan.unspot.push({ key: q.k, t: 'wall', wall: s.wall }); }
  const kept = f => Object.values(put).some(a => a && a.some(i => i.role === 'tall' && f(i))), micro = S.micro === 'tall' && !kept(i => i.k === 'micro') || S.micro === 'island' && !(list && list.some(q => q.t === 'BMD' || q.t === 'BM')) || S.micro === 'otr' && !Object.values(put).some(a => a && a.some(i => i.role === 'range' && i.w === 30)) ? 'drawer' : S.micro, cookAs = S.cook !== 'range' && S.ovens !== 'none' && !kept(i => i.k === 'oven') ? 'range' : S.cook;     // no room for wall ovens means a range after all
  for (const wall of Object.keys(put)) {
    const L = room[wall], it = put[wall]; if (!it) { plan.errors.push('Wall ' + wall + ' is too short for this layout'); continue; }
    // the panel beside a refrigerator is only needed where a cabinet stands, not at the wall
    if (PAD) it.forEach((i, n) => { if (i.role !== 'fridge') return; const on = d => { let j = n + d; while (it[j] && it[j].w < .05) j += d; return it[j] && !['end', 'skip', 'wd'].includes(it[j].role); }; if (on(-1)) i.pl = PAD; else { i.x += PAD; i.w -= PAD; } if (!on(1)) i.w -= PAD;
      // between a tall cabinet and the refrigerator stands the 1-1/2" leg and nothing else (Chris, 2027-01-02): first the refrigerator gives up that 3/4", then what is on one side closes the gap
      for (const d of [-1, 1]) { if (!on(d)) continue; let j = n + d; while (it[j].w < .05) j += d; if (it[j].role !== 'tall') continue; const held = q => ['corner', 'skip', 'bend'].includes(q.role) || q.role === 'sink' && ((S.spots || {}).sink || {}).win, far = d < 0 ? it.slice(0, n) : it.slice(n + 1), here = d < 0 ? it.slice(n) : it.slice(0, n + 1), move = !far.some(held) ? [far, -d] : !here.some(held) ? [here, d] : null; if (!move) continue;
        if (d < 0) { i.x += PAD; i.pl = 0; } i.w -= PAD; for (const q of move[0]) q.x += move[1] * PAD; } });
    const out = plan.walls[wall] = [], fin = S.accentOn === 'lower' ? 'accent' : 'main';
    const block = [];                                        // stretches where no wall cabinet goes
    const glass = wins[wall]; if (glass) block.push([glass.center - glass.w / 2 - glass.m, glass.center + glass.w / 2 + glass.m, 'win']);
    // beside a bend: the filler there takes up the odd inches
    const tallAt = q => q.role === 'fridge' || q.role === 'tall', bent = [[it[0], 1], [it[it.length - 1], -1]].filter(([q]) => isBend(q)).map(([q, d]) => { let j = it.indexOf(q) + d; if (it[j] && it[j].flex && it[j].w < 2.99 && it[j + d] && !isBend(it[j + d])) { it[j].w = 0; j += d; } while (it[j] && it[j + d] && (it[j].role === 'leg' || it[j].flex && it[j].w < .05)) j += d; const o = it[j], g = it[j - d], x = q => d > 0 ? q.x : q.x + q.w; return { d, o, x: g && g.role === 'leg' && g.w && Math.abs(x(o) - (d > 0 ? BENDB : L - BENDB)) > 6 ? x(g) : x(o), tall: tallAt(o) }; });
    it.forEach((i, n) => {
      if (i.flex && i.w < 9 && [it[n - 1], it[n + 1]].some(q => q && q.role === 'end')) i.spare = 'open'; // no filler where the run ends in the open: the finished end goes there
      if (i.flex) bases(out, i, S, { fin });
      else if (i.role === 'sink') { const c = i.make(i); c.fin = fin; out.push(c, { kind: 'sink', spot: 'sink', x: i.x, w: i.w, farm: S.sink === 'farmhouse', y: 36, d: 24 }); }
      else if (i.role === 'add' || i.role === 'bev') { const c = i.make(i); c.fin = fin; if (i.role === 'bev') c.spot = 'bev'; out.push(c); }
      else if (i.role === 'dw') side2(out, 'DWP', i.x + PAD, 24, 0, 34.5, 24, fin, 'dw'), out.push({ kind: 'dw', spot: i.key, x: i.x + PAD, w: 24, h: 34.5, d: 24, pan: pan('dw'), two: S.dwKind === 'drawers', fin });
      else if (i.role === 'wd') {                             // washer and dryer stand open on the floor (Chris): no top, no fillers. The base cabinets beside them end in a finished panel, see finishedEnds
        const [, , n, mh, mw, md] = RB.WD[i.id], tall = i.id === 'stack', gap = (i.w - 2 * LEG - n * mw) / (n + 1); plan.wd = i.id;
        for (let k = 0; k < n; k++) out.push({ kind: 'wd', x: i.x + LEG + gap * (k + 1) + mw * k, w: mw, h: mh, d: md, what: n > 1 ? k ? 'dryer' : 'washer' : tall ? 'stack' : 'combo', ped: i.id === 'ped' ? 13.6 : 0 });
        const y = tall ? 78 : 60, ow = H.top - y, y2 = i.x + i.w; if (tall) { if (ow >= 11.9 && S.uppers !== 'none') { const q = [24, 18, 15, 12].find(h => h <= ow) || 12; out.push(cab('W', 'W36' + q, i.w, ow, 12, { x: i.x, y, mods: q === ow ? [] : ['MH'] })); } block.push([i.x, y2, 'tall']); }
        else if (i.id === 'ped') { if (S.uppers === 'none') { /* nothing hangs there */ } else if (S.uppers === 'shelves') out.push({ ...shelf(60), x: i.x, y: 68 }); else for (let k = 0; k < 2; k++) out.push(cab('W', 'W30' + ow, 30, ow, 12, { x: i.x + 30 * k, y })); block.push([i.x, y2, 'ped']); }
      } else if (i.role === 'range') {
        const p0 = i.pad || 0, rx = i.x + p0, rr = i.w - 2 * p0;
        if (p0 && cookAs === 'range') side2(out, 'BEP', rx, rr, 0, 34.5, 24, fin, 'range');
        const rw = cookAs === 'cooktop' ? Math.min(36, rr) : rr;
        if (cookAs === 'cooktop') out.push(cab('CB', 'CB' + rw, rw, 34.5, 24, { x: rx, fin }), { kind: 'cooktop', x: rx, w: rw, y: 36, d: 24 });
        else if (cookAs === 'rangetop') out.push(cab('RTB', 'RTB' + rw, rw, 34.5, 24, { x: rx, fin }), { kind: 'rangetop', x: rx, w: rw, y: 27, h: 9, d: 25 });
        else out.push({ kind: 'range', x: rx, w: rr, h: 36, d: 25, pan: pan('oven'), fin });
        plan.cook = rw;
        if (S.micro === 'otr' && rr === 30) {
          const ow = H.top - 72, oc = [30, 24, 18, 15, 12].find(q => q <= ow + .01 && RB.PAGE['W30' + q]) || 12;
          out.push({ kind: 'otr', x: rx, w: 30, y: PAD ? 54.75 : 55.5, h: 16.5, d: 16 }, { ...cab('W', 'W30' + oc, 30, ow, 12, { x: rx, y: 72, mods: oc === ow ? [] : ['MH'] }), hood: 'otr', name: 'Wall cabinet over the microwave' });
          if (PAD) { side2(out, 'WEP', rx, 30, 54, H.wall, 12, 'main', 'otr'); out.find(c => c.hood === 'otr').abt = 1; }
          plan.otr = 1; return block.push([rx - PAD, rx + 30 + PAD, 'otr']);
        }
        const hh = Math.min(room.ceiling, plan.crown && plan.crown.up ? 999 : H.hi ? Math.max(102, H.roof + (plan.crown ? plan.crown.h : 0)) : 102) - 66, HD = RB.HOODS[S.hood] || [], t = HD[1];
        const grow = S.hoodWide && rr + 6 <= 48 && rx >= 3 && rx + rr + 3 <= L && !it.some(q => (q.role === 'corner' || q.role === 'skip' || q.role === 'fridge' || q.role === 'tall') && q.x < rx + rr + 3 && q.x + q.w > rx - 3) ? 3 : 0, hw = rr + 2 * grow, hx = rx - grow;
        const hfin = S.accentOn === 'hood' ? 'accent' : 'main';
        if (S.hood === 'none') { /* no hood: the wall above stays open */ }
        else if (S.hood === 'hidden') { const wh = [36, 30, 24, 18, 15, 12].find(q => 54 + H.wall - q >= 65.9), m = wh === 54 + H.wall - 66 ? [] : ['MH'], cw = RB.PAGE['W' + rr + wh] ? rr : 36; out.push({ ...cab('W', 'W' + cw + wh, rr, 54 + H.wall - 66, 12, { x: rx, y: 66, fin: hfin, mods: cw === rr ? m : ['MW', ...m] }), hood: 'hidden', name: 'Wall cabinet over a built-in vent' }); }
        else if (t) out.push({ ...cab('H', t + hw, hw, hh, 20, { x: hx, y: 66, mods: Math.abs(hh - 36) > .1 ? ['MH'] : [], fin: hfin }), hood: S.hood, name: HD[0], quote: HD[2] || hh > 36.1 });
        else out.push({ kind: 'hoodx', x: hx, w: hw, y: 66, h: room.ceiling - 66, d: 20, hood: S.hood });
        block.push([hx, hx + hw, 'range']);
      } else if (i.role === 'fridge') {
        const f = RB.FRIDGES[i.id], w = f[1], flush = f[3] || pan('fridge'), y = f[3] ? 84 + PAD : 72, ow = H.top - y, side = (x, s) => ({ ...cab('PNL15', 'PNL15', LEG, H.top, 24 + FACE, { x, toe: 0 }), panel: 1, frs: s }); plan.fridge = i.id;      // with panels it sits flush: no gap above, doors in line with the cabinets
        const fx = i.x + (i.pl || 0) + LEG; out.push(side(fx - LEG, -1), { kind: 'fridge', x: fx, w, h: f[3] ? 84 : flush ? 72 - PAD : f[2], d: flush ? 24.6 : 28, built: flush ? 1 : 0, face: f[4], pan: pan('fridge'), top: ow < 1 });
        if (ow >= 9) { const h = [24, 18, 15, 12].find(q => q <= ow) || 12, n = w > 39 ? 2 : 1, cw = w / n, c = [33, 36, 39].find(q => q >= cw) || 39; for (let k = 0; k < n; k++) out.push(cab('WR', 'W' + c + h + '-24', cw, ow, 24, { x: fx + k * cw, y, mods: [...(c === cw ? [] : ['MW']), ...(h === ow ? [] : ['MH'])] })); }
        else if (ow > 0) out.push({ ...cab('F696', 'F696', w, ow, 24, { x: fx, y }), filler: 1, name: 'Filler over the refrigerator' });
        out.push(side(fx + w, 1));
        block.push([i.x, i.x + i.w, 'tall']);
      } else if (i.role === 'tall') { const c = i.make(i); c.spot = i.key; if (S.accentOn === 'tall') c.fin = 'accent'; out.push(c); block.push([i.x, i.x + i.w, 'tall']); }
      else if (i.role === 'corner') {
        out.push({ ...cab('LS', 'LS36', 36, 34.5, 24, { x: i.x, fin }), corner: i.corner });
        if (pen && wall === 'A' && pen === (i.corner === 'l' ? 'B' : 'C')) return; const cx = i.corner === 'l' ? i.x : i.x + 12;
        if (!['shelves', 'none'].includes(S.uppers)) out.push({ ...cab('WDC', 'WDC24' + H.wall, 24, H.wall, 12, { x: cx, y: 54 }), corner: i.corner });
        block.push([cx, cx + 24, 'corner']);
      } else if (i.role === 'leg') { if (i.w) block.push([i.x, i.x + i.w, 'tall']); } else if (i.role === 'skip') block.push([it.indexOf(i) ? L - 24 : 0, it.indexOf(i) ? L : 24, 'corner']);
    });
    // fillers at wall ends
    const first = it[0], last = it[it.length - 1], tallEnd = q => q.role === 'fridge' || q.role === 'tall', end = (q, x, w) => { const t = tallEnd(q); out.push(filler(w, t ? H.top : 34.5, 24, { x, fin: t ? 'main' : fin })); };
    const freeL = FREE[wall] === 'l' || wall === 'D' && !isBend(first), freeR = FREE[wall] === 'r' || wall === 'E' && !isBend(last), x0 = isBend(first) ? BENDU : freeL ? first.x : 0, x1 = last.x + last.w; if (first.x > .4 && !freeL && !isBend(first)) end(first, 0, first.x); if (L - x1 > .4 && !freeR && !isBend(last)) end(last, x1, L - x1);
    for (const { d, x, tall } of bent) { const to = d > 0 ? BENDB : L - BENDB, all = Math.abs(x - to), two = all > 6.01 ? 3 : 0, w = all - two; if (two) out.push(filler(3, tall ? H.top : 34.5, 24, { x: d > 0 ? x - 3 : x, fin: tall ? 'main' : fin })); out.push({ ...filler(w, tall ? H.top : 34.5, 24, { x: d > 0 ? to : to - w, fin: tall ? 'main' : fin }), wedge: d > 0 ? 'l' : 'r' }); if (tall) block.push(d > 0 ? [0, x, 'tall'] : [x, L, 'tall']); }
    for (const q of it.filter(q => q.role === 'wd')) for (const s of [-1, 1]) for (let e = s < 0 ? q.x : q.x + q.w, c; c = out.find(c => c.filler && !c.wedge && !(c.y > 1) && Math.abs((s < 0 ? c.x + c.w : c.x) - e) < .1);) { out.splice(out.indexOf(c), 1); e += s * c.w; }
    // wall cabinets in the open stretches; none over a peninsula, and beside it the last one on the main wall has a finished end
    if (wall === pen) continue; const upL = freeL || wall === 'A' && pen === 'B', upR = freeR || wall === 'A' && pen === 'C', X1 = isBend(last) ? L - BENDU : freeR ? x1 : L, shows = t => t === 'range' || t === 'win' ? 1 : 0;
    addUppers(plan, wall, S, H, x0 + (isBend(first) ? WALL2 : 0), X1 - (isBend(last) ? WALL2 : 0), block, out, upL ? 1 : 0, upR ? 1 : 0);
    block.sort((a, b) => a[0] - b[0]); let x = x0, prev = '';
    for (const [a, b, t] of [...block, [X1, X1, 'end']]) {
      if (a - x >= 9 + (!prev && isBend(first) ? WALL2 + UEND * (t === 'end' ? 0 : shows(t)) : 0) + (t === 'end' && isBend(last) ? WALL2 + UEND * (prev ? shows(prev) : 0) : 0)) { const near = t === 'range' || t === 'otr' ? 'r' : prev === 'range' || prev === 'otr' ? 'l' : ''; if (S.uppers === 'none') { /* open wall */ } else if (S.uppers === 'shelves') openWall(out, x, a, S, room); else uppers(out, x, a, H, S, near, prev ? shows(prev) : upL ? 1 : 0, t === 'end' ? (upR ? 1 : 0) : shows(t), prev, !prev && !upL, t === 'end' && !upR); }
      x = Math.max(x, b); prev = t;
    }
    for (const { d, tall } of bent) if (!tall) {             // the wall cabinet beside a bend, one the visitor added too, reaches it with a filler
      const to = d > 0 ? BENDU : L - BENDU, u = out.filter(c => c.kind === 'cab' && c.y === 54 && c.d === 12 && c.fam !== 'FS').map(c => [c, d > 0 ? c.x - to : to - c.x - c.w]).sort((a, b) => a[1] - b[1])[0]; if (!u) continue;
      const [c, g] = u; if (c.filler && g < .1) c.wedge = d > 0 ? 'l' : 'r'; else if (g > .2 && g <= 6) out.push({ ...filler(g, H.wall, 12, { y: 54, x: d > 0 ? to : to - g }), wedge: d > 0 ? 'l' : 'r' });
    }
  }
  if (pen && plan.walls[pen] && plan.walls[pen].length) {   // the back of the peninsula: a finished panel, and a top that reaches past it for stools
    const L = room[pen], over = S.penSeats ? S.penOver : LEG, p = L > 48 ? 'IBP96' : 'IBP48'; plan.pen = { wall: pen, over, stools: S.penSeats ? Math.floor((L - 12) / 26) : 0, fin: S.accentOn === 'lower' ? 'accent' : 'main', extras: [[p, Math.ceil(L / 96), NAMES[p], `for the back of a peninsula ${Math.round(L * 8) / 8}" long`]] };
  }
  if (list && list.length) {
    const legs = S.islandLegs !== 'none', pads = 2 * PAD * list.filter(q => q.t === 'DW').length, len = total(list) + 2 * ends, used = len + pads, D = Math.max(room.depth, 156), fin = ['island', 'lower'].includes(S.accentOn) ? 'accent' : 'main';
    // legs make a table that is part of the island: one row of cabinets, a closed back, and a long top on an apron
    const deep = legs ? 24 : [48, 36, 24].find(d => d <= S.islandD && (d === 24 || 66 + d + (S.seats ? 12 : 1.5) <= D - 30)), OV = legs ? RB.TABLE : RB.OVER, can = OV.filter(q => q === OV[0] || 66 + deep + q <= D - (legs ? 36 : 30)), over = legs || S.seats ? can.filter(q => q <= S.overhang).pop() || can[0] : LEG;
    const I = plan.island = { w: used, used, len, max: islMax, d: deep, z: 66, x: two ? (room.shape === 'L-right' ? 0 : 24) + (room.A - (room.shape === 'U' ? 0 : 24)) / 2 - used / 2 - (room.shape === 'U' ? 24 : 0) : (room.A - used) / 2, end: ends, overhang: over, items: [], back: [], fin, overMax: can[can.length - 1], table: legs, stools: S.seats ? Math.floor((used - (legs ? 10 : 0)) / (legs ? 24 : 27)) : 0, sides: legs && S.seats && over >= 30 ? 1 : 0, sink: list.some(q => q.t === 'SK'), ends: S.islandEnds === 'shelves' && !ends ? 'panel' : S.islandEnds, legs: S.islandLegs, list };
    let x = ends; for (const q of list) {
      if (q.t === 'DW') { if (PAD) { side2(I.items, 'DWP', x + PAD, 24, 0, 34.5, 24, fin, 'dw'); x += PAD; } I.items.push({ kind: 'dw', x, w: 24, h: 34.5, d: 24, pan: pan('dw'), two: S.dwKind === 'drawers', fin }); x += PAD; }
      else if (q.t === 'SK') { const c = sinkItem(S).make({ x, w: q.w }); c.fin = fin; c.spot = 'sink'; plan.spots.sink = { wall: 'I', x: I.x + used - x - q.w / 2, w: q.w }; I.items.push(c, { kind: 'sink', spot: 'sink', x, w: q.w, y: 36, d: 24, farm: S.sink === 'farmhouse' }); }
      else { const k = TYPES[q.t][3](q.w); I.items.push(cab(famOf(q.t), k.code, q.w, 34.5, 24, { x, fin, mods: k.mods })); }
      x += q.w;
    }
    if (deep > 24) { let u = ends; const t = { doors: 'BFH', drawers: '3DB', shelves: 'BO' }[S.islandBack]; fill(used - 2 * ends, range(12, 36), 30, S.islandBack === 'doors' ? 24 : 0).forEach(q => { const k = TYPES[t][3](q); I.back.push(cab(famOf(t), k.code, q, 34.5, deep - 24, { x: u, fin, mods: [...k.mods, ...(deep === 48 ? [] : ['MD'])] })); u += q; }); if (pads) I.back.push(filler(used - ends - u, 34.5, deep - 24, { x: u, fin })); }
    const E = I.extras = [], n = Math.ceil(deep / 24); if (deep === 24) { const p = used > 48 ? 'IBP96' : 'IBP48'; E.push([p, Math.ceil(used / 96), NAMES[p], `for an island back ${Math.round(used * 8) / 8}" long`]); }
    if (I.ends === 'panel' || I.ends === 'door') E.push(['PNL15', 2, NAMES.PNL15, `34 1/2" tall, ${deep + 1.5}" deep`]); if (I.ends === 'door') E.push(['PE', 2 * n, 'Applied door-style panel on the island ends', sqft(2 * 34.5 * (deep + 1.5))]); if (I.ends === 'shelves') E.push(['BOE12', 2 * n, 'Open end shelves']);
    if (legs) E.push(S.islandLegs === 'square' ? ['COL-O', 2, 'Square island post', 'by quote'] : ['Custom', 2, `${S.islandLegs === 'turned' ? 'Turned' : 'Tapered'} island leg, not a listed catalog item`, 'by quote'], ['Custom', 1, 'Wood apron under the island table', `by quote, about ${Math.round((used + 2 * over) / 1.2) / 10} ft in all`]);
  }
  microwave(plan, micro);
  plan.H = H; plan.topRun = 25.5;
}
/* Floating shelves in place of wall cabinets. */
// how high floating shelves hang: one, two or three rows
const shelfYs = (n, C) => n === 1 ? [58] : n === 3 && C >= 90 ? [54, 67, 80] : [56, 70];
function openWall(out, x0, x1, S, room) {
  const len = x1 - x0; if (len < 24) return; const n = Math.ceil((len - 4) / 74), w = [72, 60, 48, 36, 24].find(q => q * n <= len) || 24, gap = (len - w * n) / 2;
  for (const y of shelfYs(S.shelfRows, room.ceiling - 2)) for (let k = 0; k < n; k++) out.push(cab('FS', 'FS' + w, w, RB.SHELF, 10, { y, x: x0 + gap + k * w, fin: 'accent' }));
}
/* Give the microwave a cabinet: swap one that is the right size, or resize one so it is. */
function microwave(plan, where) {
  const t = { base: 'BM', drawer: 'BMD', wall: 'WM' }[where]; if (!t) return; const up = t === 'WM', lv = up ? 'u' : 'b', R = plan.walls;
  const order = Object.entries(R).sort((a, b) => 'DE'.includes(a[0]) - 'DE'.includes(b[0])).map(q => q[1]).sort((a, b) => b.some(c => c.kind === 'range' || c.kind === 'cooktop' || c.kind === 'rangetop') - a.some(c => c.kind === 'range' || c.kind === 'cooktop' || c.kind === 'rangetop'));
  for (const w of [30, 27, 24]) for (const a of order) {
    if (up && w === 24) continue; const sk = a.find(c => c.kind === 'sink'), cook = a.find(c => ['range', 'cooktop', 'rangetop'].includes(c.kind)), mid = c => c.x + c.w / 2;
    const l = a.filter(c => isCab(c) && level(c) === lv && !c.hood && TYPES[typeOf(c)] && TYPES[typeOf(c)][1] === lv && !(sk && Math.abs(c.x - sk.x) < .1) && c.fam !== 'BWPD' && !c.added && !(up && a.some(q => q.wedge && q.y > 40 && Math.min(Math.abs(q.x + q.w - c.x), Math.abs(c.x + c.w - q.x)) < .1))).sort((p, q) => (cook ? Math.abs(mid(p) - mid(cook)) - Math.abs(mid(q) - mid(cook)) : 0));
    for (const c of l) { let b = a, k = c; if (c.w !== w) { const g = Math.abs(c.w - w) <= 9 && resize(a, c, w); if (!g) continue; b = g; k = g.find(q => q.w === w && q.fam === c.fam && Math.abs(q.x - c.x) <= 9 && !a.includes(q)); if (!k) continue; }
      const m = swapIn(k, t, w); if (!m) continue; a.splice(0, a.length, ...b.map(q => q === k ? m : q)); return; }
    // or turn two small neighbors into one that fits
    for (const c of l) { const n = l.find(q => Math.abs(q.x - c.x - c.w) < .1 && q.d === c.d), s = n ? c.w + n.w : 0, rest = s - w; if (!n || rest < 0 || rest && !fits(n, rest)) continue; const m = swapIn({ ...c }, t, w), o = rest ? swapIn({ ...n, x: c.x + w }, typeOf(n), rest) : null; if (!m) continue; a.splice(0, a.length, ...a.flatMap(q => q === c ? [m] : q === n ? (o ? [o] : []) : [q])); return; }
  }
  if (t === 'WM') return microwave(plan, 'base'); plan.noMicro = 1;
}

// ---------- bath
function bath(room, S, plan) {
  const L = room.A, out = plan.walls.A = [], H = { top: 84 }; let space = L, lin = 0; const BL = PAD ? LP() : 0;
  if (S.linen && L >= 60) { lin = L >= 84 ? 18 : 15; space -= lin + BL; }
  let v = f3(Math.min(space - 2 * WALL2, 96)), dry = S.sinks === 0, sinks = S.sinks === 2 && v >= 66 ? 2 : 1, items = [], y = 0;
  if (S.vanity === 'floating') {
    y = 10.5; const add = (f, w) => items.push(cab(f, (f === 'FV3D' ? 'FV3D' : 'FVSB') + w, w, 24, 21, { y, mods: ['FB'] }));
    if (sinks === 2) { const m = v >= 84 ? 24 : v >= 78 ? 18 : 12, s = [36, 33, 30, 27].find(q => 2 * q + m <= v); add('FVSB', s); add('FV3D', m); add('FVSB', s); }
    else if (v < 48) add('FVSB', [36, 33, 30, 27, 24].find(q => q <= v) || 24);
    else { const d = [24, 18, 15, 12, 0].find(q => v - 2 * q >= 24 && 2 * q + 24 <= v && v - 2 * q <= 42) ?? 24, s = Math.min(36, v - 2 * d); add('FV3D', d); add('FVSB', s); add('FV3D', d); }
  } else if (S.vanity === 'furniture' && v >= 30) {
    const w = [72, 60, 48, 36, 30].find(q => q <= v); if (w < 60) sinks = 1;
    const parts = { 72: sinks === 2 ? [['s', 27], ['d', 18], ['s', 27]] : [['d', 18], ['s', 36], ['d', 18]], 60: sinks === 2 ? [['s', 24], ['d', 12], ['s', 24]] : [['d', 15], ['s', 30], ['d', 15]], 48: [['s', 30], ['d', 18]], 36: [['s', 36]], 30: [['s', 30]] }[w];
    items.push(cab('VFS', 'VFS' + w, w, 34.5, 21, { parts, toe: 0 }));
  } else {
    const V = sinks === 2 ? { 84: [33, 18, 33], 78: [30, 18, 30], 72: [27, 18, 27] } : { 72: [18, 36, 18], 60: [15, 30, 15], 54: [12, 30, 12] };
    const k = Object.keys(V).map(Number).sort((a, b) => b - a).find(q => q <= v);
    if (sinks === 2 && !k) sinks = 1;
    // no listed vanity comes close to this wall: separate sink and drawer cabinets fill it
    const near3 = !k || v - k > 0, sep = near3 && v < 84 && v >= 51 && (sinks === 2 ? [24, 21, 18, 15, 12].map(d => [(v - d) / 2, d]).filter(([s]) => s % 3 === 0 && s >= 24 && s <= 36).sort((a, b) => Math.abs(a[1] - 18) - Math.abs(b[1] - 18)).map(([s, d]) => [['s', s], ['d', d], ['s', s]])[0] : [24, 21, 18, 15, 12].map(d => [v - 2 * d, d]).filter(([s]) => s >= 24 && s <= 36).sort((a, b) => Math.abs(a[0] - 33) - Math.abs(b[0] - 33)).map(([s, d]) => [['d', d], ['s', s], ['d', d]])[0] || v === 51 && [['s', 33], ['d', 18]]);
    if (sep) items.push(...sep.map(([t, w]) => t === 's' ? cab('VSB', 'VSB' + w, w, 34.5, 21) : cab('VDB', 'VDB' + w, w, 34.5, 21)));
    else if (k && (sinks === 2 || V[k])) { const t = sinks === 2 ? ['s', 'd', 's'] : ['d', 's', 'd']; const P = V[k].map((w, i) => [t[i], w]); items.push({ ...cab('VC', 'VC' + k + (sinks === 2 ? '-D' : '-2'), k, 34.5, 21, { parts: P }), sep: P }); }
    else if (v >= 48) items.push({ ...cab('VC', 'VC48-1', 48, 34.5, 21, { parts: [['s', 30], ['d', 18]] }), sep: [['s', 30], ['d', 18]] });
    else items.push(cab('VSB', 'VSB' + ([36, 33, 30, 27, 24].find(q => q <= v) || 24), [36, 33, 30, 27, 24].find(q => q <= v) || 24, 34.5, 21));
  }
  if (S.vanity === 'separate' || dry && S.vanity === 'standard') items = items.flatMap(i => i.fam === 'VC' ? i.sep.map(([t, w]) => t === 's' ? cab('VSB', 'VSB' + w, w, 34.5, 21) : cab('VDB', 'VDB' + w, w, 34.5, 21)) : [i]);
  // with no sink the sink bases become ordinary vanity cabinets
  if (dry) items = items.map(i => i.fam === 'VSB' ? cab('VB', code('VB', i.w).code, i.w, 34.5, 21, { mods: code('VB', i.w).mods }) : i.fam === 'FVSB' ? cab('FVD', code('FVD', i.w).code, i.w, 24, 21, { y, mods: ['FB', ...code('FVD', i.w).mods] }) : i);
  const W = items.reduce((s, i) => s + i.w, 0), gap = space - W; const tight = gap <= 12; let x = gap / 2;                 // tight: the run meets both walls with a filler
  const side = S.flip && lin ? lin + BL : 0; x += side; const x0 = x;
  for (const i of items) { i.x = x; if (S.accentOn === 'lower') i.fin = 'accent'; x += i.w; out.push(i); }
  const tf = S.accentOn === 'tall' ? 'accent' : 'main', lf = S.accentOn === 'lower' ? 'accent' : 'main', lx = S.flip ? tight ? x0 - lin - BL : 1.5 : tight ? x + BL : L - lin - 1.5; if (lin) out.push(cab('VT', 'VT' + lin + '84', lin, 84, 21, { x: lx, fin: tf }));
  { const low = (w, at) => { if (tight && w >= .2 && S.vanity !== 'furniture') out.push(S.vanity === 'floating' ? filler(w, 24, 21, { x: at, y, fin: lf }) : filler(w, 34.5, 21, { x: at, fin: lf })); }, tall = (w, at) => { if (w >= .2) out.push(filler(w, 84, 21, { x: at, fin: tf })); };
    if (lin && S.flip) tall(lx, 0); else low(x0, 0); if (lin && !S.flip) tall(L - lx - lin, lx + lin); else low(L - x, x); }
  // sinks sit over the sink sections
  const cs = [];
  for (const i of items) { if (i.fam === 'FVSB' || i.fam === 'VSB') cs.push(i.x + i.w / 2); if (i.fam === 'VC' || i.fam === 'VFS') { const seen = i.fronts.filter(f => f.t === 'false'); seen.forEach(f => cs.push(i.x + f.x + f.w / 2)); } }
  if (!dry) cs.forEach(c => out.push({ kind: 'basin', x: c, y: 36, shape: S.basin }));
  if (dry) { const m = items.length ? x0 + W / 2 : 0; cs.splice(0, cs.length, ...(items.length ? [m] : [])); }
  const tower = S.tower && !dry && cs.length === 2 && ['standard', 'separate'].includes(S.vanity);
  if (tower) out.push(cab('VCT', 'VCT1548', 15, 48, 12, { x: (cs[0] + cs[1]) / 2 - 7.5, y: 36 }));
  const mw = Math.min(30, cs.length === 2 ? (cs[1] - cs[0]) - (tower ? 21 : 9) : Math.max(24, W - 14));
  if (S.mirror !== 'none') cs.forEach(c => out.push({ kind: 'mirror', x: c, w: Math.min(cs.length === 1 ? Math.min(40, Math.max(24, W - 12)) : mw, 2 * Math.min(c, L - c) - 1), y: 43, h: 34, round: S.mirror === 'round' }));
  plan.top = { x: x0, w: W, y: 34.5, d: 21 + RB.TOPOUT }; plan.H = H; plan.sinks = dry ? 0 : cs.length;
}

// a floating shelf: listed widths, or the next size up cut down (MW)
function shelf(w) { const list = [24, 36, 48, 60, 72], c = list.includes(w) ? w : list.find(q => q > w) || 72; return cab('FS', 'FS' + c, w, RB.SHELF, 10, { mods: c === w ? [] : ['MW'], fin: 'accent' }); }
/* Where the crown sits: on top of the cabinets, or, when it goes to the ceiling, against the ceiling with a filler board
   under it. The widest filler in the catalog is 6", so that is the most it can reach. */
const RISER = RB.RISER = 6;
function crownFor(plan, H, room, S) {
  const c = RB.CROWNS[S.crown], base = H.roof || H.top; plan.canCrown = 1; plan.crown = null; plan.crownH = 0; plan.crownGap = room.ceiling - base; if (!c || base + c[1] > room.ceiling + .01) return; plan.crownH = c[1];
  const rise = plan.crownGap - c[1], up = !!S.crownUp && rise <= RISER + .01; plan.crown = { y: up ? room.ceiling - c[1] : base, base, rise: up && rise > .1 ? rise : 0, up, code: S.crown, h: c[1], out: c[2] };
}
/* The catalog sizes that bring the crown to this ceiling: [wall cabinet, second row, filler], best first. */
RB.reach = (room, S) => {
  const c = RB.CROWNS[S.crown], out = []; if (!c || room.group === 'bath' || ['shelves', 'none'].includes(S.uppers)) return out;
  for (const w of RB.WALLH) for (const t of [0, ...RB.TOPH]) { const r = room.ceiling - 54 - w - t - c[1]; if (r >= -.01 && r <= RISER + .01) out.push([w, t, Math.max(0, r)]); }
  return out.sort((a, b) => !!a[1] - !!b[1] || b[0] - a[0] || a[2] - b[2]);
};

// ---------- shared by offices and media walls
function towers(space, H, kind, S, d) {                     // tall cabinets that fill a side
  const ws = fill(Math.min(space, 72), [18, 24, 30], 27, 24);
  return ws.map(w => {
    const mods = d !== 24 ? ['MD'] : [], b = 'T' + w + H.tall;
    if (kind === 'open') return cab('TFH', b + 'FH', w, H.top, d, { mods: ['ND', 'FI', ...mods] });
    if (kind === 'glass') return cab('TBL', b + 'BL', w, H.top, d, { mods: ['GP', 'FI', ...mods] });
    if (kind === 'mixed') return cab('TBL', b + 'BL', w, H.top, d, { mods });
    return cab('TFH', b + 'FH', w, H.top, d, { mods });
  });
}
function office(room, S, plan) {
  const L = room.A, H = heights(room.ceiling, S), out = plan.walls.A = [];
  if (S.desk === 'none') {                                   // tall cabinets from wall to wall
    const c = f3(L - 2 * WALL2), fin = S.accentOn === 'tall' ? 'accent' : 'main', kind = { bookcases: 'open', closed: 'closed', mixed: 'glass' }[S.storage] || 'open', ws = c >= 18 ? mirror(Math.min(c, 288), [24, 30], 30) || fill(Math.min(c, 288), [18, 24, 30], 30, 24) : [], w0 = ws.reduce((a, b) => a + b, 0); let x = (L - w0) / 2;
    const b0 = towers(24, H, kind, S, 24)[0]; for (const w of ws) { const t = b0.code.replace(/^T\d{2}/, 'T' + w); out.push(cab(b0.fam, t, w, H.top, 24, { x, fin, mods: b0.mods })); x += w; }
    toWalls(out, L, (L - w0) / 2, (L + w0) / 2, H.top, 24, { fin }); crownFor(plan, H, room, S); plan.H = H; return;
  }
  const dbl = S.desk === 'double' && L >= 114, st = S.files === 'mix' ? ['D2DF', 'D2DF'] : S.files === 'all' ? ['DFD', 'DFD'] : S.files ? ['DFD', 'D3DB'] : ['D3DB', 'D3DB'];
  let sw = 18, k = L >= 96 ? 30 : 24, desk = dbl ? [st[0], 'KD', st[1], 'KD', st[0]] : [st[0], 'KD', st[1]];
  if (!dbl && L < 60) desk = [st[0], 'KD'];
  // the sides of the cabinets that show in the knee space get a 3/4" panel
  const kn = (d = desk) => PAD * d.reduce((n, t, i) => n + (t === 'KD' ? (i > 0) + (i < d.length - 1) : 0), 0), wd = () => desk.reduce((s, t) => s + (t === 'KD' ? k : sw), 0) + kn();
  let sideW = f3((L - wd() + kn()) / 2);
  if (S.storage === 'none' || sideW < 18) { sideW = 0; if (!dbl) k = Math.min(36, 24 + f3(Math.max(0, L - wd() + k - 24))); if (S.storage === 'none') { sw = 24; if (S.files) sw = 21; } }
  if (wd() > L) sw = 18;
  if (sideW > 66) sideW = 66;
  // tall cabinets on both sides: pick the desk widths that leave the least for the fillers
  if (sideW) { const C = f3(L - 2 * LP() - 2 * WALL2); let b = null; for (const w of [18, 21, 15]) for (const q of dbl ? [24, 27, 30, 33, 36] : [24, 27, 30, 33, 36]) for (let t = 18; t <= 66; t += 6) { if (S.files && w === 15) continue; const D = desk.reduce((s, e) => s + (e === 'KD' ? q : w), 0) + kn(), r = C - D - 2 * t; if (r < 0) continue; const c = r * 3 + Math.abs(q - k) * .4 + (w !== 18 ? 3 : 0) + Math.abs(t - Math.min(66, sideW)) * .3; if (!b || c < b.c - .01) b = { c, w, q, t }; } if (b) { sw = b.w; k = b.q; sideW = b.t; } else sideW = 0; }
  const kind = { bookcases: 'open', closed: 'closed', mixed: 'glass' }[S.storage] || 'open';
  const tw = sideW ? towers(sideW, H, kind, S, 24) : [], TW = tw.reduce((s, t) => s + t.w, 0);
  const G = TW ? LP() : 0; let x = (L - wd() - 2 * TW) / 2 - G; const lead = x, fin = S.accentOn === 'tall' ? 'accent' : 'main';
  const putT = a => a.forEach(t => { out.push({ ...t, x, fin }); x += t.w; });
  putT(tw); const dx = x += G, KQ = code('KD', k);
  desk.forEach((t, j) => { if (PAD && t === 'KD' && j) { out.push(pad('BEP', x, PAD, 0, 28.5, 24, S.accentOn === 'lower' ? 'accent' : 'main', 'knee', 1)); x += PAD; } const w = t === 'KD' ? k : sw, c = t === 'KD' ? cab('KD', KQ.code, k, 5, 22, { x, y: 23.5, mods: KQ.mods }) : cab(t, t + w, w, 28.5, 24, { x }); if (S.accentOn === 'lower') c.fin = 'accent'; out.push(c); if (t === 'KD') out.push({ kind: 'seat', x: x + w / 2 }); x += w; if (PAD && t === 'KD' && j < desk.length - 1) { out.push(pad('BEP', x, PAD, 0, 28.5, 24, S.accentOn === 'lower' ? 'accent' : 'main', 'knee', -1)); x += PAD; } });
  const dw = x - dx; x += G; putT([...tw].reverse().map(t => ({ ...t })));
  out.push({ ...cab('DTP', 'DTP', dw, 1.5, 24 + RB.TOPOUT, { x: dx, y: 28.5, fin: 'accent' }), top: 1 });
  if (TW) toWalls(out, L, lead, L - lead, H.top, 24, { fin }); else toWalls(out, L, dx, dx + dw, 28.5, 24, { fin: S.accentOn === 'lower' ? 'accent' : 'main' });
  // above the desk
  const y = H.top - H.wall;
  if (S.above === 'cabinets') { const ws = fill(dw, range(18, 42), 33), s = ws.reduce((a, b) => a + b, 0); let u = dx + (dw - s) / 2; ws.forEach((w, i) => { const mid = ws.length > 2 && i > 0 && i < ws.length - 1 && w <= 24; out.push(cab('W', 'W' + w + H.wall, w, H.wall, 12, { x: u, y, mods: S.glass && !mid ? ['GP', 'FI'] : [] })); u += w; }); }
  else if (S.above !== 'none') { const w = [72, 60, 48, 36, 24].find(q => q <= dw - 4) || 24, n = dw >= 2 * 60 + 6 ? 2 : 1; for (const yy of [54, 68]) for (let i = 0; i < n; i++) out.push(cab('FS', 'FS' + (n === 2 ? 48 : w), n === 2 ? 48 : w, RB.SHELF, 10, { y: yy, x: dx + dw / 2 + (n === 2 ? (i ? 4 : -52) : -w / 2), fin: 'accent' })); }
  if (TW || S.above === 'cabinets') crownFor(plan, H, room, S); plan.H = H;
}

// floating shelves on one side of the TV, one above the other, over a cabinet top at height y
function sideShelves(out, S, room, bx, s, y) {
  const o = [72, 60, 48, 36, 24].find(q => q <= s) || 18, n = S.shelves || 3, lo = y + 14 + (n < 3 ? 6 : 0), top = Math.min(room.ceiling - 14, y > 30 ? 82 : 78), gap = n > 1 ? Math.min(y > 30 ? 14 : 17, (top - lo) / (n - 1)) : 0;
  for (let q = 0; q < n; q++) out.push({ ...shelf(o), x: bx + (s - o) / 2, y: lo + q * gap, slot: [bx, bx + s] });
}
// one floating shelf over the TV, on the wall or on the front of a fireplace wall
function topShelf(out, room, x, most, z) {
  const t = out.find(c => c.kind === 'tv'), w = [72, 60, 48, 36, 24].find(q => q <= most), y = t.y + t.h + (z ? 5 : 9); if (w && y < room.ceiling - (z ? 9 : 13)) out.push({ ...shelf(w), x: x - w / 2, y, ...(z && { z }) });
}
/* No TV (Chris, 2026-12-31): spec.tv is 0. The middle keeps the width a 55" TV would take, and stays open for art, or holds floating shelves (shelfTop). lo and hi: the open height. */
function midShelves(out, S, room, x, most, lo, hi, z) {
  const w = [72, 60, 48, 36, 24].find(q => q <= most), a = lo + 13, b = Math.min(hi, room.ceiling) - 12, room4 = b < a ? 0 : Math.floor((b - a) / 9) + 1, n = Math.min(S.shelves || clamp(Math.floor((b - a) / 15) + 1, 1, 3), room4); if (!w || !n) return;
  const gap = n > 1 ? Math.min(16, (b - a) / (n - 1)) : 0, y = (a + b - gap * (n - 1)) / 2; for (let q = 0; q < n; q++) out.push({ ...shelf(w), x: x - w / 2, y: y + q * gap, mid: 1, ...(z && { z }) });
}
RB.midShelves = p => (p.walls.A || []).filter(c => c.mid && c.fam === 'FS' && !c.added).length;
/* The same words when there is no TV to be above, beside or behind. */
RB.tvWords = (s, t) => !s || s.tv !== 0 || typeof t !== 'string' ? t : t.replace(/A shelf above the TV/g, 'Floating shelves in the middle').replace(/a shelf above the TV/g, 'floating shelves in the middle').replace(/Shelf above the TV/g, 'Floating shelves in the middle').replace(/each side of the TV/g, 'each side').replace(/beside (the|this) TV/g, 'at the sides').replace(/Beside the TV/g, 'At the sides').replace(/frame the TV/g, 'frame the middle').replace(/(above|behind|under) the TV/g, 'in the middle');
RB.TVS = [55, 65, 75, 77, 83, 85, 98, 100, 115];           // screen sizes sold, corner to corner
/* Fireplace widths, and heights from real linear models. 12": Dimplex IgniteXL shows 11 3/4" of glass, 50 to 100" wide, and Heat & Glo Mezzo 12 1/2", 36 to 72" wide.
   16": Dimplex Ignite Bold, 16 1/8", 50 to 100" wide. (Maker's pages, December 2026.) */
RB.FIRES = [36, 42, 50, 60, 72, 84, 100]; RB.FIREH = { 12: 'Slim, 12"', 16: 'Medium, 16"', 20: 'Tall, 20"' };
/* What stands on each side of a fireplace wall: floating shelves, tall cabinets (these three), wall cabinets ('closed') or low cabinets only ('none').
   Designs saved before 2026-12-30 have 'open' or 'mixed' there, which always drew floating shelves, and still do. */
RB.TALLBY = { tallopen: 'open', tallglass: 'mixed', tallclosed: 'closed' };
function media(room, S, plan) {
  const L = room.A, H = heights(room.ceiling, S), out = plan.walls.A = [];
  const less = q => RB.TVS.filter(t => t < q).pop() || 43; let tv = S.tv || 55; while (tv > 43 && (tv * .872 + 10 > L || tv * .49 + 36 > room.ceiling)) tv = less(tv);
  const tvw = tv * .872, tvh = tv * .49, fin = S.accentOn === 'tall' ? 'accent' : 'main', low = S.accentOn === 'lower' ? 'accent' : 'main';
  const seat = 18, kick = 4, sit = 12 + kick + 1.5;           // the low cabinets are 12" boxes on a 4" toe kick, like every cabinet that stands on the floor
  const T = ['shelves', 'none'].includes(S.storage) && S.shelfBase === 'bench' ? 0 : LP(), C = f3(L - 2 * T - 2 * WALL2);      // C: what the cabinets can take up from wall to wall
  const layout = S.layout === 'towers' && C < Math.ceil((tvw + 3) / 6) * 6 + 36 ? 'floating' : S.layout === 'fireplace' && L < 108 ? 'floating' : S.layout;
  if (!S.tv && layout === 'floating' && S.storage === 'shelves') S = { ...S, storage: 'none', shelfTop: true };
  const by = RB.TALLBY[S.storage]; if (by && layout !== 'fireplace') S = { ...S, storage: by };
  if (layout === 'towers') {
    let side = clamp(f3((C - Math.max(Math.ceil((tvw + 5) / 6) * 6, 60)) / 2), 18, 66), sl = S.sideL || side, sr = S.sideR || side; const minC = Math.ceil((tvw + 3) / 6) * 6; if (C - sl - sr < minC) { sl = Math.min(sl, Math.max(18, f3(C - minC - Math.min(sr, side)))); sr = Math.min(sr, Math.max(18, f3(C - minC - sl))); }
    const kind = { open: 'open', mixed: 'glass', closed: 'closed' }[S.storage] || 'open';
    const shelfy = ['shelves', 'none'].includes(S.storage), bench = shelfy && S.shelfBase === 'bench', bases = q => fill(Math.min(q, 72), range(15, 36), 30, 24).map(w => cab('B', 'B' + w, w, 34.5, seat, { mods: ['MD'] }));
    const tw = shelfy ? bases(sl) : towers(sl, H, kind, S, seat), tr = (shelfy ? bases(sr) : towers(sr, H, kind, S, seat)).reverse(), sum = a => a.reduce((s, t) => s + t.w, 0), TW = sum(tw), TR = sum(tr); low1 = [24, 30, 36]; let cw = Math.min(126, C - TW - TR), mid = null; for (; !mid; cw -= 3) mid = mirror(cw, low1, 30) || mirror(cw, [18, ...low1], 30); cw = mid.reduce((a, b) => a + b, 0); const c = cw + 2 * T; plan.sides = [TW, TR];
    let x = (L - c - TW - TR) / 2; const lead = x;
    const over = (bx, s, y) => { if (y > 30) out.push({ ...cab('DTP', 'DTP', s, 1.5, seat + RB.TOPOUT, { x: bx, y: 34.5, fin: 'accent' }), top: 1 }); if (S.storage === 'shelves') sideShelves(out, S, room, bx, s, y); };
    if (!bench) tw.forEach(t => { out.push({ ...t, x, fin: shelfy ? low : fin }); x += t.w; }); else x += TW; const cx = x; if (shelfy) over(lead, TW, bench ? sit : 36);
    if (bench) { let all = TW + c + TR, l = null, at = lead; for (; !l; all -= 3) l = mirror(all, [30, 36, 24], 33) || mirror(all, [18, 24, 30, 36], 33); all = l.reduce((a, b) => a + b, 0); at = (L - all) / 2; l.forEach((w, i) => out.push(cab('1DB', '1DB' + w, w, 12 + kick, seat, { x: at + l.slice(0, i).reduce((a, b) => a + b, 0), mods: ['MD'], fin: low }))); toWalls(out, L, at, at + all, 12 + kick, seat, { fin: low }); out.push({ ...cab('DTP', 'DTP', all, 1.5, seat + RB.TOPOUT, { x: at, y: 12 + kick, fin: 'accent' }), top: 1 }); }
    x += T;
    if (!bench) for (const lw of mid) { out.push(cab('1DB', '1DB' + lw, lw, 12 + kick, seat, { x, mods: ['MD'], fin: low })); x += lw; }
    if (!bench) out.push({ ...cab('DTP', 'DTP', cw, 1.5, seat + RB.TOPOUT, { x: cx + T, y: 12 + kick, fin: 'accent' }), top: 1 });
    plan.back = { x: cx + T, w: cw, y: sit, y1: S.bridge && [24, 18, 15].find(q => H.top - sit - q >= tvh + 14) ? H.top - [24, 18, 15].find(q => H.top - sit - q >= tvh + 14) : room.ceiling }; x = cx + c; if (shelfy) over(x, TR, bench ? sit : 36); if (!bench) tr.forEach(t => { out.push({ ...t, x, fin: shelfy ? low : fin }); x += t.w; });
    if (!bench) toWalls(out, L, lead, L - lead, shelfy ? 34.5 : H.top, seat, { fin: shelfy ? low : fin });
    const free = H.top - sit, bh = [24, 18, 15].find(q => free - q >= tvh + 14);
    if (S.bridge && bh) { let u = cx + T; for (const lw of mid) { const q = code2('WL', lw, bh, ''); const b = cab('WL', q.code, lw, bh, seat, { x: u, y: H.top - bh, mods: [...q.mods, 'MD'], fin }), t = { doors: 'WLD', glass: 'WLG', open: 'WLO' }[S.over]; out.push(t && swapIn(b, t, lw) || b); u += lw; } plan.tvTop = H.top - bh; }
    const hi = plan.tvTop || Math.min(H.top, 78); if (!S.tv) { if (S.shelfTop) midShelves(out, S, room, cx + c / 2, cw - 4, sit, plan.tvTop || Math.min(H.top, 86), 0); } else out.push({ kind: 'tv', x: cx + c / 2, y: sit + Math.max(8, (hi - sit - tvh) / 2), w: tvw, h: tvh, size: tv }); if (S.tv && S.shelfTop && !plan.tvTop) topShelf(out, room, cx + c / 2, cw - 4, 0);
    if (!shelfy || plan.tvTop) crownFor(plan, H, room, S);
  } else if (layout === 'fireplace') {
    const fw = S.fire && S.fire + 12 > L - 39 ? [100, 84, 72, 60, 50, 42, 36].find(q => q + 12 <= L - 39) : S.fire, most = L - 39;
    let c = Math.max(66, fw + 12, Math.min(f3(L - 48), Math.ceil((tvw + 10) / 6) * 6)); if (S.build) c = Math.max(S.build, fw + 8, 48); c = Math.min(c, f3(most));
    const each = Math.min(f3((L - c - 2 * WALL2) / 2), 72), mid = 0, ends = [S.sideL, S.sideR].map(q => q ? Math.min(q, f3(L - c - 18)) : each); while (ends[0] + ends[1] > L - c - 2 * WALL2) ends[ends[1] >= ends[0] ? 1 : 0] -= 3;
    if (!S.build) { const g = (L - c - ends[0] - ends[1]) / 2; if (g < 4.6) c += 2 * g - 3; }                    // the wall around the fire takes the odd inches, so both fillers are 1 1/2"
    const x0 = mid ? mid - c / 2 - each : (L - c - ends[0] - ends[1]) / 2, m = x0 + ends[0] + c / 2; plan.sides = ends; plan.build = c;
    [[x0, ends[0]], [x0 + ends[0] + c, ends[1]]].forEach(([sx, sw], k) => { const tall = by ? towers(sw, H, { open: 'open', mixed: 'glass', closed: 'closed' }[by], S, seat) : null; if (tall && tall.length) { if (k) tall.reverse(); const s = tall.reduce((a, t) => a + t.w, 0), bx = k ? sx : sx + sw - s, g = k ? L - bx - s : bx; let x = bx; tall.forEach(t => { out.push({ ...t, x, fin }); x += t.w; }); if (g >= .2 && g <= 6.01) out.push(filler(g, H.top, seat, { x: k ? bx + s : 0, fin })); crownFor(plan, H, room, S); return; }
      const ws = fill(sw, range(15, 36), 30, 24), s = ws.reduce((a, b) => a + b, 0); if (k) ws.reverse(); const bx = k ? sx : sx + sw - s; let x = bx; ws.forEach(w => { out.push(cab('B', 'B' + w, w, 34.5, seat, { x, mods: ['MD'], fin: low })); x += w; });
      out.push({ ...cab('DTP', 'DTP', s, 1.5, seat + RB.TOPOUT, { x: bx, y: 34.5, fin: 'accent' }), top: 1 }); { const g = k ? L - bx - s : bx, at = k ? bx + s : 0; if (g >= .2 && g <= 6.01) { out.push(filler(g, 34.5, seat, { x: at, fin: low })); if (S.storage === 'closed') out.push(filler(g, H.wall, 12, { x: at, y: H.top - H.wall, fin })); } }
      if (S.storage !== 'closed') { if (S.storage !== 'none') sideShelves(out, S, room, bx, s, 36); }
      else { const uw = fill(s, range(15, 36), 30, 24); let u = bx; uw.forEach(w => { out.push(cab('W', 'W' + w + H.wall, w, H.wall, 12, { x: u, y: H.top - H.wall, fin })); u += w; }); crownFor(plan, H, room, S); } });
    const Z = 24;                                              // From Chris, 2026-12-30: the wall around the fireplace comes out past the door faces of the cabinets beside it (18.8"). 24" is my pick, about 5" past them
    out.push({ kind: 'chimney', x: m, w: c, d: Z, h: room.ceiling });
    // the top of the fireplace is always 12" below the bottom of the mantel, for heat (Chris, 2026-12-30). A slim one sits higher, so the mantel stays at counter height
    const fh = S.fireH, my = fw ? Math.max(36, 20 + fh) : 36;
    if (fw) out.push({ kind: 'fire', x: m, w: Math.min(fw, c - 6), y: my - 12 - fh, h: fh, z: Z });
    const mw = Math.min(S.mantelW || c, c + 12, 2 * Math.min(m, L - m)); plan.mantelMost = Math.min(c + 12, Math.floor(2 * Math.min(m, L - m))); if (S.mantel) out.push({ ...cab('MAN', 'MAN', mw, S.mantelH, S.mantelD, { x: m - mw / 2, y: my, fin: 'accent' }), z: Z, ...(S.mantelFin && { own: S.mantelFin }) });
    { const lo = Math.max(S.mantel ? my + 2 + S.mantelH : 0, fw ? my : 0), room4 = room.ceiling - lo - 3; while (tv > 43 && (tv * .872 > c - 6 || tv * .49 > room4)) tv = less(tv); } const tw = tv * .872; if (S.tv) out.push({ kind: 'tv', x: m, y: Math.min(S.mantel ? my + 5 + S.mantelH : fw ? my + 4 : 40, room.ceiling - tw * .562 - 3), w: tw, h: tw * .562, z: Z, size: tv }); plan.fire = fw; if (S.shelfTop && !S.tv) midShelves(out, S, room, m, c - 6, S.mantel ? my + S.mantelH : fw ? my - 12 : 30, room.ceiling, Z); else if (S.shelfTop) topShelf(out, room, m, c - 6, Z);
  } else {
    const tallW = !['none', 'shelves'].includes(S.storage) && L >= tvw + 40 && fill(Math.min(f3(L - 30), 144), [30, 36], 36).reduce((a, b) => a + b, 0) >= tvw ? 24 : 0, T = tallW ? towers(24, H, { open: 'open', mixed: 'glass', closed: 'closed' }[S.storage] || 'open', S, 16)[0] : null;
    const TG = tallW && PAD ? LP() : 0; let run = L - tallW - TG - (OLD ? 6 : 2 * WALL2), c = Math.min(f3(run), 144); const ws = fill(c, OLD ? [30, 36] : [24, 30, 36], 36), s = ws.reduce((a, b) => a + b, 0);
    const tot = s + tallW + TG; let x = (L - tot) / 2; if (tallW && S.flip) { out.push({ ...T, x, fin }); x += 24 + TG; } const cx = x;
    ws.forEach(w => { out.push({ ...cab('WL', 'WL' + w + '15', w, 15, 16, { x, y: 9, mods: ['MD'], fin: low }), low: 1, name: 'Lift-up cabinet, hung low as a floating console' }); x += w; });
    if (tallW && !S.flip) out.push({ ...T, x: x + TG, fin });
    out.push({ ...cab('DTP', 'DTP', s, 1.5, 16 + RB.TOPOUT, { x: cx, y: 24, fin: 'accent' }), top: 1 });
    const each = (s - tvw) / 2 - 5, one = s - tvw - 9, sideS = S.storage === 'shelves' ? each >= 24 ? 2 : one >= 24 ? 1 : 0 : 0; plan.sideS = sideS;
    if (sideS === 2) { sideShelves(out, S, room, cx, each, 25.5); sideShelves(out, S, room, cx + s - each, each, 25.5); } else if (sideS) sideShelves(out, S, room, S.flip ? cx : cx + s - one, one, 25.5);
    const tx = sideS === 1 ? S.flip ? cx + s - tvw / 2 - 2 : cx + tvw / 2 + 2 : clamp(cx + Math.min(s / 2, s - tvw / 2 - 4), Math.min(L / 2, tvw / 2 + 1), Math.max(L / 2, L - tvw / 2 - 1)); if (!S.tv) { if (S.shelfTop) midShelves(out, S, room, cx + s / 2, s - 6, 25.5, 84, 0); } else out.push({ kind: 'tv', x: tx, y: 33, w: tvw, h: tvh, size: tv });
    if (S.shelfTop && S.tv) topShelf(out, room, tx, sideS ? tvw - 2 : s - 6, 0);
  }
  plan.H = H; plan.layout = layout;
}

// ---------- cleaning up a brief, so a bad value can never reach the planner
const num = (v, d, a, b) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, a, b) : d;
const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
RB.hex = hex;
RB.sideMin = g => g === 'kitchen' ? 72 : 60;                                             // shortest side wall with cabinets on it
/* One window on each wall. from: inches along the wall to the middle of the window, starting at the left end of the main wall,
   or on a side wall at its corner with the main wall. center: the same place, counted the way that wall's cabinets are.
   mid: keep it centered on the wall, whatever the sizes.
   RB.winLimits gives [least, most] for each size, so the form can say why a number was changed. */
RB.WINKEYS = { A: 'window', B: 'windowLeft', C: 'windowRight' };
const winSpan = (o, k) => { const cabs = k === 'A' || RB.kit(o.group) && [k === 'B' ? 'L-left' : 'L-right', 'U'].includes(o.shape); return { cabs, len: k === 'A' ? o.A : cabs ? o[k] : clamp(o.depth, 168, 280) }; };
RB.winLimits = (o, k, q = {}) => {
  const e = o.casing === 'none' ? 2 : 5, { cabs, len } = winSpan(o, k), low = o.casing === 'none' ? 5 : 8, w = [18, Math.min(120, Math.floor(len - 14))], h = [12, Math.floor(o.ceiling - e - low)], hh = num(q.h, 38, ...h), ww = num(q.w, 42, ...w);
  return { w, h, y: [low, Math.floor(o.ceiling - e - hh)], from: [ww / 2 + e, len - ww / 2 - e], len, cabs };
};
/* Chris, 2027-01-02: "I also need a window to be able to adjust up and down from the floor ... it won't let the window go below 40" from the floor because of countertops but
   that is only a kitchen condition." So the height is free down to the baseboard. A design with a counter under the window keeps the window above that counter (winOver). */
const winRest = (o, k) => k === 'A' ? { office: 34, media: 20 }[o.group] || 40 : winSpan(o, k).cabs ? 40 : 8;      // where the layout can count on a window staying clear of what stands under it
const winCap = (o, k) => Math.max(40, winRest(o, k));
const cleanWin = (o, k, q) => {
  if (q && q.ask) q = { ...q, y: q.ask[0], h: q.ask[1] };
  if (!q || !q.on || o.pen === k || k === 'B' && o.open.includes('l') || k === 'C' && o.open.includes('r')) return null;
  const l = RB.winLimits(o, k, q), w = num(q.w, 42, ...l.w), h = num(q.h, 38, ...l.h), from = q.mid ? l.len / 2 : num(q.from ?? q.center, k === 'A' && o.group === 'media' ? l.len - w / 2 - 8 : l.cabs && k !== 'A' ? Math.min(l.len * .62, l.len - 30) : l.len / 2, ...l.from);
  return { on: 1, mid: q.mid ? 1 : 0, wall: k, from, center: k === 'B' ? l.len - from : from, w, h, y: num(q.y, 44, ...l.y), ...(o.casing === 'none' ? { bare: 1, m: 0, mt: 0, mb: 0 } : { m: 3, mt: 3.2, mb: 4 }) };      // m, mt, mb: what the casing takes up beside, above and below the glass
};
RB.LEASTA = { kitchen: 96, pantry: 36, laundry: 48, bar: 48, bath: 30, office: 48, media: 60 };      // shortest main wall
RB.cleanRoom = r => {
  r = r || {}; const group = pick(r.group, Object.keys(RB.LEASTA), 'kitchen');
  const pen = group === 'kitchen' && ['B', 'C'].includes(r.pen) ? r.pen : '', sh0 = RB.kit(group) ? pick(r.shape, ['one', 'L-left', 'L-right', 'U'], 'one') : 'one';     // pen: which side is a peninsula, a run with no wall behind it
  const o = { group, pen, shape: !pen ? sh0 : sh0 === 'one' ? pen === 'B' ? 'L-left' : 'L-right' : sh0 === (pen === 'B' ? 'L-right' : 'L-left') ? 'U' : sh0, A: num(r.A, { kitchen: 156, pantry: 96, laundry: 132, bar: 108, bath: 84, office: 132, media: 156 }[group], RB.LEASTA[group], 360), ceiling: num(r.ceiling, 96, 84, 168) };
  if (group === 'office') o.A = Math.max(48, o.A); if (group === 'media') o.A = Math.max(60, o.A);
  o.B = num(r.left ?? r.side, 120, RB.sideMin(group), 300); o.C = num(r.right ?? r.side, 120, RB.sideMin(group), 300); o.depth = num(r.depth, 156, 60, 480); if (pen) { o[pen] = o.penLen = num(r.penLen, 96, RB.sideMin(group), 192); o[pen === 'B' ? 'xl' : 'xr'] = 84; }     // xl, xr: how far the room goes on past a peninsula
  { const k = group === 'kitchen'; if (o.shape !== 'one') o.A = Math.max(o.A, k ? 120 : 60); if (o.shape === 'U') o.A = Math.max(o.A, k ? 132 : 84); }
  // an angled wall cuts a corner of the room at 45 degrees. Wall lengths are the straight parts beside it. cl, cr: how far it reaches along each wall's line
  o.ang = ['l', 'r'].filter(e => String(r.ang || '').includes(e) && pen !== (e === 'l' ? 'B' : 'C')).join(''); o.angCab = !RB.kit(group) || r.angCab === 'bare' ? 'bare' : 'run'; const on = o.angCab === 'run'; o.angMin = o.ang && (o.ang.includes('l') && ['L-left', 'U'].includes(o.shape) || o.ang.includes('r') && ['L-right', 'U'].includes(o.shape)) ? on ? 36 : 60 : on ? 24 : 18; o.angW = num(r.angW, Math.max(o.angMin, on ? 48 : 36), o.angMin, 96); for (const e of o.ang) o['c' + e] = o['x' + e] = o.angW / Math.SQRT2;     // angMin: cabinets on both sides of the angle need room to open
  o.wallColor = hex(r.wallColor, '#EDE8DD'); o.floorColor = hex(r.floorColor, '#B08D66'); o.floorKind = pick(noCon(r.floorKind), ['wood', 'tile', 'carpet'], 'wood');
  if (['pantry', 'laundry', 'bar'].includes(group) && (r.penGone || ['B', 'C'].includes(r.pen))) o.penGone = 1;       // Chris: only kitchens have peninsulas
  // open: ends of the main wall with no wall there. Not where a run turns the corner, at a peninsula or at an angled wall
  o.ends = ['l', 'r'].filter(e => !o.ang.includes(e) && pen !== (e === 'l' ? 'B' : 'C') && !['U', e === 'l' ? 'L-left' : 'L-right'].includes(o.shape)).join(''); o.open = [...o.ends].filter(e => String(r.open || '').includes(e)).join(''); if (o.open.includes('l')) o.xl = 84; if (o.open.includes('r')) o.xr = 84;
  if (r.casing === 'none') o.casing = 'none';       // Chris, 2026-12-31: "Lots of rooms don't have casing"
  o.wins = {}; for (const k in RB.WINKEYS) o.wins[k] = cleanWin(o, k, r.wins ? r.wins[k] : r[RB.WINKEYS[k]]);
  return o;
};
RB.cleanFinish = (f, d) => {
  f = f || {}; const wood = pick(f.wood, RB.WOODS, 'Maple'), low = s => String(s || '').toLowerCase().trim(), glaze = f.glaze && RB.GLAZES[f.glaze] ? { glaze: f.glaze } : {};
  if (f.kind === 'panel') { const h = hex(f.hex, null); if (!h) return d || { kind: 'paint', name: 'Alabaster', code: 'SW 7008', wood }; const t = (v, n) => String(v || '').slice(0, n); return { kind: 'panel', maker: t(f.maker, 40), name: t(f.name, 60), code: t(f.code, 40), type: t(f.type, 50), hex: h, tex: pick(f.tex, ['alder', 'knotty', 'maple', 'redoak', 'oak', 'rift', 'paint', 'hickory'], 'paint') }; }
  if (f.kind === 'natural') return { kind: 'natural', name: 'Natural', wood, ...(RB.PAINTWOODS.includes(wood) ? {} : glaze) };
  const l = f.kind === 'stain' ? RB.STAINS : f.kind === 'paint' ? RB.PAINTS : null, h = l && l.find(q => low(q[0]) === low(f.name));
  if (h && f.kind === 'stain' && !RB.WOOD[wood][1]) return { kind: 'natural', name: 'Natural', wood, ...glaze };       // cherry and walnut come natural only
  return h ? { kind: f.kind, name: h[0], code: h[1], wood: f.kind === 'paint' ? pick(f.wood, RB.PAINTWOODS, 'Paint Grade Wood') : wood, ...glaze } : d || { kind: 'paint', name: 'Alabaster', code: 'SW 7008', wood };
};
RB.finishHex = f => f.kind === 'panel' ? f.hex : f.kind === 'paint' ? RB.PAINTS.find(p => p[0] === f.name)[2] : f.kind === 'stain' ? RB.STAINS.find(p => p[0] === f.name)[RB.WOOD[f.wood][1]] : RB.WOOD[f.wood][2];
const woodName = w => RB.WOODNAME[w] || w;
RB.finishName = f => (f.kind === 'panel' ? `${f.maker} ${f.name}${f.code ? ` (${f.code})` : ''}, ${f.type}` : f.kind === 'paint' ? `${f.name} paint (${f.code})${f.wood === 'Paint Grade HDF' ? ' on HDF' : ''}` : f.kind === 'stain' ? `${f.name} stain (${f.code}) on ${woodName(f.wood)}` : RB.PAINTWOODS.includes(f.wood) ? `Primed, ${woodName(f.wood).toLowerCase().replace('hdf', 'HDF')}` : `Natural ${woodName(f.wood)}`) + (f.glaze ? `, ${f.glaze} glaze` : '');
/* What someone types as a length, in inches: 80, 80.5, 80 1/2, 6' 8", 6 ft 8. */
RB.inches = t => { t = String(t).trim().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'); const n = q => { const m = String(q || '').match(/^\s*(\d*\.?\d+)?(?:[\s-]*(\d+)\s*\/\s*(\d+))?/), f = String(q || '').match(/^\s*(\d+)\s*\/\s*(\d+)/); return f ? f[1] / f[2] : (+m[1] || 0) + (+m[3] ? m[2] / m[3] : 0); }, m = t.match(/^(\d*\.?\d+)\s*(?:'|ft\.?|feet|foot)(?!')(.*)$/i); return m ? +m[1] * 12 + n(m[2]) : n(t); };
/* Ten kinds of Venetian plaster: name, and how it looks. */
RB.PLASTER = {
  marmorino: ['Marmorino', 'Soft satin, like honed stone, with gentle trowel marks'], grassello: ['Grassello, polished', 'Very smooth and glossy, almost a mirror'], tadelakt: ['Tadelakt', 'Moroccan, smooth satin with soft waves'], travertino: ['Travertino', 'Pitted and dragged, like travertine stone'], intonachino: ['Intonachino', 'Fine grain and fully matte'],
  metallic: ['Metallic', 'Mica in the plaster shimmers with the light'], concrete: ['Concrete look', 'Mottled, matte, with faint form lines'], scagliola: ['Scagliola', 'Polished, with veins like marble'], velvet: ['Velvet', 'Matte and even, soft to the touch'], pearl: ['Pearl', 'Silky, with a pearly sheen']
};
// lights inside glass and open cabinets, and on floating shelves
RB.INLIGHT = { none: 'None', sides: 'Strips up both sides, 3" back from the front', puck: 'Puck lights in the top', back: 'Shining down the back' };
RB.SHELFLIGHT = { shelfUp: 'Shining up', shelfDown: 'Shining down', shelfBack: 'Glowing from behind', shelfPuck: 'Puck lights shining down' };
// which kind of inside light a cabinet can take: 'glass', 'open' or nothing
RB.lightKind = c => c.kind !== 'cab' || c.hood || ['FS', 'WF', 'H'].includes(c.fam) ? '' : c.corner ? c.ct === 'WDO' ? 'open' : c.mods.includes('GP') ? 'glass' : '' : (c.fronts || []).some(f => f.t === 'glass') ? 'glass' : (c.fronts || []).some(f => f.t === 'open') ? 'open' : '';
// From Chris: one puck light in each cabinet; under floating shelves one for every four feet, so one on a shelf up to 48"
RB.pucks = (w, shelf) => shelf ? Math.max(1, Math.ceil(w / 48 - .01)) : 1;
RB.LAPS = [3, 4, 5, 6];
// the wood a top is made of, or null when it is stone
RB.woodTop = (s, isl) => isl && s.islandTop ? s.islandTop.fin || null : s.topKind === 'wood' ? s.topFin || s.accent : null;
// concrete floors were taken out (Chris, 2026-12-30); a design saved with one shows tile in the same color
const noCon = k => k === 'concrete' ? 'tile' : k;
RB.FLOORSIZE = { wood: [['2.25', '2-1/4"'], ['3.25', '3-1/4"'], ['5', '5"'], ['7', '7"'], ['9', '9"']], tile: [['12x12', '12 x 12'], ['12x24', '12 x 24'], ['24x24', '24 x 24'], ['24x48', '24 x 48'], ['6x24', 'Plank 6 x 24'], ['6x36', 'Plank 6 x 36'], ['8x36', 'Plank 8 x 36'], ['8x48', 'Plank 8 x 48']] };
RB.FLOORDIR = { h: 'Horizontal, along the main wall', v: 'Vertical, toward the main wall', d: '45 degrees' };
// name, catalog code letters, needs a quote
RB.HOODS = { box: ['Box hood, framed panel', 'HB'], boxflat: ['Box hood, flat front', 'HB'], tapered: ['Tapered hood', 'HT'], band: ['Tapered hood with contrast band', 'HT'], curved: ['Curved hood', 'HC'], shiplap: ['Box hood, shiplap front', 'HB', 1], mantel: ['Mantel hood with brackets', 'HB', 1], hidden: ['Hidden in the cabinets', ''], plaster: ['Smooth plaster hood', ''], steel: ['Stainless chimney hood', ''] };
// feature wall finishes: name, colors
RB.SURROUND = {
  paint: ['Painted to match the wall', []], stack: ['Stacked stone', [['Desert ledger', '#B79F83'], ['Silver gray', '#9A9992'], ['Ivory', '#D8CDB9'], ['Charcoal', '#5C5A58']]], stone: ['Natural stone', [['Sandstone', '#C2A988'], ['Limestone', '#D3CBBB'], ['Fieldstone gray', '#8F8C85'], ['Canyon brown', '#97775B']]],
  shiplap: ['Wood shiplap', [['White', '#F0EEE6'], ['Natural oak', '#C99A63', 'oak'], ['Weathered gray', '#A39C92', 'oak'], ['Walnut', '#6E4A33', 'oak'], ['Black', '#2F2F30']]], plaster: ['Venetian plaster', [['Warm white', '#E9E2D5'], ['Marble white', '#F0EDE7'], ['Carrara white', '#E2E3E2'], ['Limestone', '#DDD3C0'], ['Travertine cream', '#E0D0B4'], ['Pale sand', '#DCCBAA'], ['Sand', '#D3C3AA'], ['Wheat', '#D9BF8A'], ['Straw gold', '#C4A25F'], ['Soft beige', '#CDB99F'], ['Greige', '#BDB2A3'], ['Taupe', '#9C8B7B'], ['Mushroom', '#A79C8E'], ['Stone gray', '#ABA8A2'], ['Concrete gray', '#8E8D8A'], ['Clay peach', '#D9A98A'], ['Clay', '#B98F74'], ['Terracotta', '#B4694A'], ['Blush rose', '#D2AFA4'], ['Sage gray', '#A9B09E'], ['Olive stone', '#87886B'], ['Eucalyptus', '#7F9486'], ['Misty blue', '#B4C4CC'], ['Coastal blue', '#5F7F92'], ['Ink blue', '#2F3F52'], ['Mineral plum', '#665061'], ['Espresso', '#4A3A30'], ['Charcoal', '#57534F'], ['Black', '#2A2928']]],
  tile: ['Large format tile', [['Calacatta', '#ECE9E3', 1], ['Travertine', '#D2C2A8'], ['Concrete gray', '#A9A7A2'], ['Nero', '#2E2D2D', 1]]]
};
const isDoor = n => Number.isInteger(n) && n >= 1 && n <= RB.DOORS.length;
const cleanEdits = e => { const o = {}; if (!e || typeof e !== 'object') return o; for (const k of Object.keys(e).slice(0, 80)) { const q = e[k]; if (!/^[A-EIJ](h[sw]|[bchust])\d{1,2}$/.test(k) || !q || typeof q !== 'object') continue; const c = { was: String(q.was || '').slice(0, 40) };
  if (TYPES[q.type]) c.type = q.type; if (q.w >= 6 && q.w <= 96) c.w = +q.w; if (isDoor(q.door)) c.door = q.door; if (q.fin === 'main' || q.fin === 'accent') c.fin = q.fin; else if (q.fin && typeof q.fin === 'object') c.fin = RB.cleanFinish(q.fin); if (q.hinge === 'l' || q.hinge === 'r') c.hinge = q.hinge; if (q.n >= 0 && q.n <= 9 && Number.isInteger(q.n)) c.n = q.n; if (q.dy >= -30 && q.dy <= 30) c.dy = +q.dy; if (q.note) c.note = String(q.note).slice(0, 200); if (q.gone) c.gone = 1; if (q.seat && typeof q.seat === 'object') c.seat = RB.cleanFinish(q.seat); for (const [k, a, z] of [['h', 2, 120], ['d', 4, 36], ['up', 12, 48]]) if (+q[k] >= a && +q[k] <= z) c[k] = Math.round(+q[k] * 8) / 8; if (RB.INLIGHT[q.light]) c.light = q.light; if (RB.UNDER[q.under]) c.under = q.under; if (Array.isArray(q.xs)) { const l = q.xs.filter(k => RB.EXTRAS[k]); if (l.length) c.xs = [...new Set(l)]; } for (const k of ['el', 'er']) if (RB.ENDS[q[k]]) c[k] = q[k]; if (Number.isInteger(q.move) && Math.abs(q.move) < 9) c.move = q.move; o[k] = c; } return o; };
RB.cleanSpec = (s, group) => {
  s = s || {}; const str = (v, n) => String(v ?? '').slice(0, n), b = (v, d) => typeof v === 'boolean' ? v : d;
  const o = { name: str(s.name, 48) || 'Design', idea: str(s.idea, 400), why: (Array.isArray(s.why) ? s.why : []).slice(0, 9).map(q => str(q, 220)), door: isDoor(+s.door) ? +s.door : 3, finish: RB.cleanFinish(s.finish) };
  o.accentOn = pick(s.accentOn, ['none', 'island', 'lower', 'tall', 'hood'], 'none'); o.accent = s.accent ? RB.cleanFinish(s.accent, o.finish) : o.finish;
  const top = c => { const n = RB.STONES.find(q => q[0] === (c && c.look)); return n ? { look: n[0], color: n[1], veins: !!n[2] } : { look: str(c && c.look, 60) || 'White quartz', color: hex(c && c.color, '#F1EFEA'), veins: !!(c && c.veins) }; }; o.counter = top(s.counter); { const two = ['office', 'media'].includes(group); o.topKind = pick(s.topKind, ['stone', 'wood'], two ? 'wood' : 'stone'); o.topFin = s.topFin ? RB.cleanFinish(s.topFin) : o.topKind === 'wood' && !two ? RB.cleanFinish({ kind: 'natural', wood: 'Walnut' }) : null; }
  o.splash = { kind: pick(s.splash && s.splash.kind, ['tile', 'slab', 'none'], 'tile'), look: str(s.splash && s.splash.look, 60), color: hex(s.splash && s.splash.color, '#EFEBE2') };
  o.wf = s.wf === 2 || !Object.keys(s.edits || {}).length ? 2 : s.wf === true;
  o.more = (Array.isArray(s.more) ? s.more : []).filter(q => q && RB.PAGE[q.c]).slice(0, 40).map(q => ({ c: q.c, n: clamp(Math.round(+q.n) || 1, 1, 99) }));
  o.lightTone = pick(s.lightTone, ['warm', 'soft', 'cool'], 'warm'); for (const k of ['lightGlass', 'lightOpen']) o[k] = pick(s[k], Object.keys(RB.INLIGHT), 'none'); for (const k of Object.keys(RB.SHELFLIGHT)) o[k] = b(s[k], false);
  o.handles = pick(s.handles, Object.keys(RB.HANDLES), 'Satin Nickel'); o.wallColor = hex(s.wallColor, null); o.flip = b(s.flip, false); o.preset = undefined; delete o.preset;
  o.pull = Number.isInteger(s.pull) && s.pull >= -1 && s.pull < RB.PULLS.length ? s.pull : 1; o.pull2 = Number.isInteger(s.pull2) && s.pull2 >= 0 && s.pull2 < RB.PULLS.length ? s.pull2 : -2; o.crown = s.crown === 'none' || RB.CROWNS[s.crown] ? s.crown : 'CRS35'; o.crownUp = b(s.crownUp, false); o.edge = RB.EDGES[s.edge] ? s.edge : 'mitered'; o.corner = pick(s.corner, ['miter', 'butt'], 'miter'); o.joints = b(s.joints, true); { const q = s.own, n3 = (v, a, z) => +v >= a && +v <= z ? Math.round(+v * 10) / 10 : 0; o.own = q && typeof q === 'object' ? { name: str(q.name, 60).trim(), l: n3(q.l, 40, 160), w: n3(q.w, 20, 100) } : null; } o.edits = cleanEdits(s.edits); { const q = {}, O = s.rowUp; if (O && typeof O === 'object') for (const k of 'ABC') { const z = O[k], n = (v, a, b) => +v >= a && +v <= b ? Math.round(+v * 8) / 8 : 0; if (z && typeof z === 'object') q[k] = { ...(z.x !== undefined && +z.x >= 0 && +z.x <= 600 && { x: Math.round(+z.x * 8) / 8 }), h: n(z.h, 12, 48), d: n(z.d, 9, 30), n: Math.round(n(z.n, 1, 12)), on: z.on === 0 ? 0 : 1 }; } o.rowUp = q; } { const q = {}; if (s.tw && typeof s.tw === 'object') for (const k of Object.keys(s.tw)) if (/^(pantry|broom|t\d)$/.test(k) && (s.tw[k] === 0 || +s.tw[k] >= 15 && +s.tw[k] <= 48)) q[k] = Math.round(+s.tw[k] * 8) / 8; if (Object.keys(q).length) o.tw = q; } o.adds = cleanAdds(s.adds, group); o.spots = cleanSpots(s.spots, o.adds); o.adds = o.adds.filter(q => o.spots[q.k]); if (!RB.kit(group)) for (const k in o.spots) if (!RB.isAdded(k)) delete o.spots[k];
  o.ends = {}; for (const k of ['b', 'u', 't']) o.ends[k] = pick(s.ends && s.ends[k], Object.keys(RB.ENDS), 'thick');
  if (s.floor && typeof s.floor === 'object') { const k = pick(noCon(s.floor.kind), ['wood', 'tile', 'carpet'], null), c = hex(s.floor.color, null); if (k && c) { o.floor = { kind: k, color: c }; const z = RB.FLOORSIZE[k]; if (z) { if (z.some(q => q[0] === s.floor.size)) o.floor.size = s.floor.size; if (RB.FLOORDIR[s.floor.dir]) o.floor.dir = s.floor.dir; } } }
  if (o.finish.kind === 'panel') o.door = 1;
  if (RB.kit(group)) {
    const on = (v, l, d) => pick(v, l, d), n3 = (v, a, b) => v ? clamp(f3(+v) || 0, a, b) : 0;
    const stk = s.uppers === 'stacked';                       // how a second row was asked for before it had its own sizes
    Object.assign(o, { penSeats: b(s.penSeats, true), penOver: on(+s.penOver, RB.OVER, 12) }, { uppers: on(s.uppers, ['doors', 'glass', 'open', 'shelves', 'none'], 'doors'), basin1: b(s.basin1, true), upH: stk ? 30 : on(+s.upH, [0, ...RB.WALLH], 0), upTop: stk ? 18 : on(+s.upTop, [0, ...RB.TOPH], 0), upOne: stk || b(s.upOne, false), upGlass: b(s.upGlass, !stk), shelfRows: on(+s.shelfRows, [1, 2, 3], 2), base: on(s.base, ['drawers', 'doors', 'mixed'], 'mixed'), hood: on(s.hood, [...Object.keys(RB.HOODS), 'none'], 'box'), hoodWide: b(s.hoodWide, false), sink: on(s.sink, ['undermount', 'farmhouse'], 'undermount'), pantry: b(s.pantry, true) });
    Object.assign(o, { fridge: s.fridge === 'none' || RB.FRIDGES[s.fridge] ? s.fridge : 'fd36', cook: on(s.cook, ['range', 'cooktop', 'rangetop', 'none'], 'range'), range: on(+s.range, [30, 36, 48], 30), ovens: RB.OVENS[s.ovens] ? s.ovens : s.ovenTower === true ? 'combo' : 'none', micro: RB.MICROS[s.micro] ? s.micro : 'none', dws: on(s.dws === undefined ? 1 : +s.dws, [0, 1, 2], 1), dwKind: on(s.dwKind, ['door', 'drawers'], 'door'), panels: ['fridge', 'dw', 'oven'].filter(k => Array.isArray(s.panels) && s.panels.includes(k)) });
    if (o.cook === 'cooktop' && o.range === 48) o.range = 36; if (['cooktop', 'rangetop'].includes(o.cook) && o.ovens === 'none' && s.ovens !== 'none') o.ovens = 'single'; o.ovenTower = o.ovens !== 'none';
    const L = Array.isArray(s.isl) ? s.isl.filter(q => q && RB.ISL[q.t]).slice(0, 12).map(q => { const [a, z] = RB.islRange(q.t); const w = clamp(f3(+q.w) || a, a, z); return { t: q.t, w: q.t === 'BEV' ? w < 20 ? 15 : 24 : w }; }) : [];
    Object.assign(o, { island: b(s.island, false), islandSink: typeof s.islandSink === 'boolean' ? s.islandSink : null, islandW: n3(s.islandW, 36, 144), islandD: on(+s.islandD, [24, 36, 48], 24), isl: L.length ? L : null, seats: b(s.seats, true), overhang: s.islandLegs && s.islandLegs !== 'none' && RB.LEGS.includes(s.islandLegs) ? on(+s.overhang, RB.TABLE, 30) : on(+s.overhang, RB.OVER, 12), islandBack: on(s.islandBack, ['doors', 'drawers', 'shelves'], 'doors'), islandEnds: on(s.islandEnds, ['panel', 'door', 'waterfall', 'shelves'], 'panel'), islandLegs: on(s.islandLegs, RB.LEGS, 'none'), islandTop: s.islandTop && typeof s.islandTop === 'object' ? { ...top(s.islandTop), ...(s.islandTop.fin && { fin: RB.cleanFinish(s.islandTop.fin) }) } : null });
    Object.assign(o, { lightUnder: b(s.lightUnder, false), lightAbove: b(s.lightAbove, false), lightToe: b(s.lightToe, false), rail: on(s.rail, ['none', 'LTR15', 'LTR20', 'LTR25'], 'none') });
  }
  // rooms planned with the kitchen's walls and corners, without its cooking
  if (['pantry', 'laundry', 'bar'].includes(group)) {
    Object.assign(o, { fridge: group === 'pantry' && RB.FRIDGES[s.fridge] ? s.fridge : 'none', cook: 'range', range: 30, ovens: 'none', ovenTower: false, micro: group === 'pantry' ? pick(s.micro, ['none', 'base', 'drawer', 'wall'], 'none') : 'none', dws: 0, panels: o.panels.filter(k => k === 'fridge'), island: false, islandSink: null, isl: null, islandTop: null, pantry: false, hood: 'box', uppers: pick(s.uppers, ['doors', 'glass', 'shelves', 'none'], group === 'pantry' ? 'shelves' : 'doors'), base: pick(s.base, ['drawers', 'doors', 'mixed', 'open'], 'mixed'), allGlass: true });
    if (['island', 'hood'].includes(o.accentOn)) o.accentOn = 'none';
    if (group === 'pantry') Object.assign(o, { plan: pick(s.plan, ['counter', 'mixed', 'tall'], 'counter'), basin1: b(s.basin1, false) });
    else if (group === 'bar') Object.assign(o, { plan: pick(s.plan, ['counter', 'mixed'], 'counter'), basin1: b(s.basin1, false), sink: 'undermount', bev: pick(+(s.bev ?? 24), [0, ...RB.BEVS], 24) });
    else Object.assign(o, { wd: pick(s.wd, [...Object.keys(RB.WD), 'none'], 'side'), wdColor: pick(s.wdColor, ['white', 'graphite', 'steel'], 'white'), basin1: b(s.basin1, false), broom: b(s.broom, true) });
  }
  if (['office', 'media'].includes(group)) Object.assign(o, { upH: pick(+s.upH, [0, ...RB.WALLH], 0), upTop: pick(+s.upTop, [0, ...RB.TOPH], 0), upOne: b(s.upOne, false), upGlass: b(s.upGlass, true) });
  if (group === 'bath') Object.assign(o, { vanity: pick(s.vanity, ['standard', 'separate', 'floating', 'furniture'], 'standard'), sinks: s.sinks === 0 || s.sinks === '0' ? 0 : pick(+s.sinks, [1, 2], 1), linen: b(s.linen, false), tower: b(s.tower, false), basin: pick(s.basin, ['oval', 'rect'], 'oval'), mirror: pick(s.mirror, ['rect', 'round', 'none'], s.vanity === 'floating' ? 'round' : 'rect') });
  if (group === 'office') Object.assign(o, { desk: pick(s.desk, ['single', 'double', 'none'], 'single'), storage: s.desk === 'none' && s.storage === 'none' ? 'bookcases' : pick(s.storage, ['bookcases', 'closed', 'mixed', 'none'], 'bookcases'), above: pick(s.above, ['shelves', 'cabinets', 'none'], 'shelves'), files: ['all', 'mix'].includes(s.files) ? s.files : b(s.files, true), glass: b(s.glass, false) });
  if (group === 'media') Object.assign(o, { layout: pick(s.layout, ['towers', 'floating', 'fireplace'], 'towers'), storage: pick(s.storage, ['open', 'mixed', 'closed', 'shelves', 'none', 'tallopen', 'tallglass', 'tallclosed'], 'open'), shelfBase: pick(s.shelfBase, ['counter', 'bench'], 'counter'), shelfTop: b(s.shelfTop, s.layout === 'floating'), tv: s.tv === 0 || s.tv === '0' ? 0 : pick(+s.tv, RB.TVS, 65), bridge: b(s.bridge, false), over: pick(s.over, ['lift', 'doors', 'glass', 'open'], 'lift'), mantel: b(s.mantel, true), mantelW: +s.mantelW ? clamp(Math.round(+s.mantelW * 4) / 4 || 0, 24, 180) : 0, mantelH: clamp(Math.round((+s.mantelH || 6) * 4) / 4, 2, 14), mantelD: clamp(Math.round((+s.mantelD || 8) * 4) / 4, 4, 16), mantelFin: s.mantelFin ? RB.cleanFinish(s.mantelFin) : null, fire: s.fire === 0 ? 0 : pick(+s.fire, RB.FIRES, 60), fireH: pick(+s.fireH, Object.keys(RB.FIREH).map(Number), 20), build: s.build ? clamp(f3(+s.build) || 0, 48, 144) : 0, shelves: pick(+s.shelves, [1, 2, 3, 4, 5], 0), sideL: s.sideL ? clamp(f3(+s.sideL) || 0, 18, 72) : 0, sideR: s.sideR ? clamp(f3(+s.sideR) || 0, 18, 72) : 0 });
  if (group === 'media' && !o.tv && o.layout === 'floating' && o.storage === 'shelves') { o.storage = 'none'; o.shelfTop = true; }      // with no TV there is no beside: the shelves hang over the console
  if (group === 'media') { const k = s.surround && RB.SURROUND[s.surround.kind] ? s.surround.kind : o.layout === 'fireplace' ? 'plaster' : 'paint', c = RB.SURROUND[k][1]; o.surround = { kind: k, color: k === 'paint' ? '' : hex(s.surround && s.surround.color, c[0][1]) }; if (k === 'plaster') o.surround.style = RB.PLASTER[s.surround && s.surround.style] ? s.surround.style : 'marmorino'; if (k === 'shiplap') Object.assign(o.surround, { board: pick(+(s.surround && s.surround.board), RB.LAPS, 6), dir: pick(s.surround && s.surround.dir, ['h', 'v'], 'h') }); }
  return o;
};

/* ---------- changing one cabinet
   Every cabinet gets an id from its wall, level and order. spec.edits holds the changes by id, with
   the code it had when it was changed, so a change is skipped when the layout no longer has it. */
const level = c => c.hi ? 'h' : c.fam === 'FS' ? 's' : c.y >= 36 || c.fam === 'WL' ? 'u' : c.h > 60 ? 't' : 'b';
const LISTED = {};                                          // widths in the catalog for a code pattern
const listed = (a, z) => LISTED[a + '|' + z] || (LISTED[a + '|' + z] = range(9, 48).filter(w => RB.PAGE[a + w + z]));
const code = (a, w, z = '') => { const l = listed(a, z); const q = l.includes(w) ? w : l.find(n => n > w) || l[l.length - 1]; return { code: a + q + z, mods: q === w ? [] : ['MW'] }; };
// what a cabinet can become: label, level, widths, builder
const tallCode = (w, c, z) => { const H = +((c.code.match(/^\D*\d{2}(\d{2})/) || [])[1] || c.h); return code2('T', w, H, z); };
const code2 = (a, w, H, z) => { const l = range(12, 48).filter(q => RB.PAGE[a + q + H + z]), q = l.includes(w) ? w : l.find(n => n > w) || l[l.length - 1]; return { code: a + q + H + z, mods: q === w ? [] : ['MW'] }; };
const wallCode = (w, c) => { const H = +((c.code.match(/^\D*\d{1,2}(\d{2})/) || [])[1] || c.h), l = range(9, 48).filter(q => RB.PAGE['W' + q + H]), q = l.includes(w) ? w : l.find(n => n > w) || l[l.length - 1]; return q ? { code: 'W' + q + H, mods: q === w ? [] : ['MW'] } : null; };
const tallMod = (a, w, c, z) => code2(a, w, +((c.code.match(/^\D*\d{2}(\d{2})/) || [])[1] || c.h), z);
const PAGE9 = (a, w, h) => { const q = [9, 12].find(n => n >= w); return RB.PAGE[a + q + h] ? { code: a + q + h, mods: q === w ? [] : ['MW'] } : null; };
const TYPES = {
  B: ['Drawer over doors', 'b', [9, 48], w => code('B', w)], BFH: ['Full-height doors', 'b', [9, 42], w => code('B', w, 'FH')], '3DB': ['Three drawers', 'b', [12, 36], w => code('3DB', w)], '4DB': ['Four drawers', 'b', [12, 36], w => code('4DB', w)], '2DB': ['Two deep drawers', 'b', [18, 36], w => code('2DB', w)],
  BWPD: ['Waste pullout', 'b', [15, 24], w => code('BWPD', w)], BSP: ['Spice pullout', 'b', [9, 12], w => code('BSP', w)], BO: ['Open shelves', 'b', [12, 42], w => { const c = code('B', w, 'FH'); c.mods = ['ND', 'FI', ...c.mods]; return c; }],
  BR: ['Doors with two roll-outs', 'b', [12, 42], w => { const c = code('B', w, 'FH'); c.mods = ['ROT2', ...c.mods]; return c; }], BWP: ['Waste pullout, full height', 'b', [15, 21], w => code('BWP', w)], BTD: ['Tray pullout', 'b', [9, 12], w => code('BTD', w)], BUP: ['Utensil pullout', 'b', [9, 12], w => code('BUP', w)], BKB: ['Knife block pullout', 'b', [12, 12], w => code('BKB', w)], '5DB': ['Five drawers', 'b', [12, 24], w => code('5DB', w)], BSD: ['Narrow drawer stack', 'b', [6, 9], w => ({ code: 'BSD' + (w > 6 ? 9 : 6), mods: w === 6 || w === 9 ? [] : ['MW'] })],
  B2D: ['Drawer over two doors', 'b', [24, 24], () => ({ code: 'B24-2D', mods: [] })], BFH2D: ['Two full-height doors', 'b', [24, 24], () => ({ code: 'B24FH-2D', mods: [] })],
  BM: ['Microwave space over a drawer', 'b', [24, 30], w => code('BM', w)], BMD: ['Microwave drawer', 'b', [24, 30], w => code('BM', w)], BEV: ['Beverage fridge', 'b', [15, 24], (w, c) => RB.BEVS.includes(w) && !(c && c.d < 23) ? { code: 'BEV' + w, mods: [] } : null], WM: ['Microwave space, doors above', 'u', [27, 30], (w, c) => { const H = +((c.code.match(/(\d{2})$/) || [])[1] || c.h), h = [42, 36, 30].find(q => q <= Math.max(30, H, c.h)); return { code: 'WM' + w + h, mods: Math.abs(h - c.h) < .1 ? [] : ['MH'] }; }], WF: ['Floating shelves', 'u', [9, 42], w => shelf(w)],
  SB: ['Sink base', 'k', [18, 42], w => code('SB', w)], SBD: ['Sink base with drawer', 'k', [30, 39], w => code('SBD', w)], SBI: ['Sink base, drawer below', 'k', [27, 36], w => code('SBI', w)], SB2F: ['Sink base, two false fronts', 'k', [36, 48], w => code('SB', w, '-2F')],
  W: ['Doors', 'u', [9, 42], wallCode], WG: ['Glass doors', 'u', [9, 42], (w, c) => { const q = wallCode(w, c); if (q) q.mods = ['GP', 'FI', ...q.mods]; return q; }], WO: ['Open shelves', 'u', [9, 42], (w, c) => { const q = wallCode(w, c); if (q) q.mods = ['ND', 'FI', ...q.mods]; return q; }],
  WOS: ['Open shelf cabinet', 'u', [12, 24], (w, c) => /3[06]$|42$/.test(c.h) ? code2('WOS', w, c.h, '') : null], WSP: ['Spice pullout', 'u', [9, 12], (w, c) => PAGE9('WSP', w, c.h)], WBL: ['Bi-fold lift-up door', 'u', [24, 36], (w, c) => /24$|3[06]$/.test(c.h) ? code2('WBL', w, c.h, '') : null],
  WS: ['Stacked doors', 'x', [12, 36], (w, c) => code2('WS', w, c.h, '')], WSG: ['Stacked, glass on top', 'x', [12, 36], (w, c) => { const q = code2('WS', w, c.h, ''); q.mods = ['GP', 'FI', ...q.mods]; return q; }], WL: ['Lift-up door', 'l', [24, 36], (w, c) => code2('WL', w, +c.code.match(/(\d{2})$/)[1], '')], WLO: ['Open', 'l', [24, 36], (w, c) => { const q = code2('WL', w, +c.code.match(/(\d{2})$/)[1], ''); q.mods = ['ND', 'FI', ...q.mods]; return q; }],
  WLD: ['Doors', 'l', [12, 36], (w, c) => code2('W', w, +c.code.match(/(\d{2})$/)[1], '')], WLG: ['Glass doors', 'l', [12, 36], (w, c) => { const q = code2('W', w, +c.code.match(/(\d{2})$/)[1], ''); q.mods = ['GP', 'FI', ...q.mods]; return q; }],
  T: ['Doors, split low and high', 't', [15, 48], (w, c) => tallCode(w, c, '')], TFH: ['Full-height doors', 't', [18, 48], (w, c) => tallCode(w, c, 'FH')], TBL: ['Doors, split at counter', 't', [18, 48], (w, c) => tallCode(w, c, 'BL')], TG: ['Glass doors over solid', 't', [18, 48], (w, c) => { const q = tallCode(w, c, 'BL'); q.mods = ['GP', 'FI', ...q.mods]; return q; }],
  TBV: ['Beverage fridge below, doors above', 't', [18, 36], (w, c) => tallCode(w, c, 'BL')],
  TO: ['Open bookcase', 't', [18, 48], (w, c) => { const q = tallCode(w, c, 'FH'); q.mods = ['ND', 'FI', ...q.mods]; return q; }], T3D: ['Doors over three drawers', 't', [18, 30], (w, c) => tallCode(w, c, '-3D')], T2D: ['Doors over two drawers', 't', [18, 30], (w, c) => tallCode(w, c, '-2D')], T1D: ['Doors over one drawer', 't', [18, 30], (w, c) => tallCode(w, c, '-1D')], T3T: ['Three doors high', 't', [15, 48], (w, c) => tallCode(w, c, '-3T')], TB: ['Broom and utility', 't', [15, 24], (w, c) => tallMod('TB', w, c, '')], THD: ['Hidden pantry door', 't', [30, 42], (w, c) => tallMod('THD', w, c, '')],
  TM: ['Microwave over doors', 't', [27, 30], (w, c) => tallMod('TM', w, c, '')], TM3D: ['Microwave over three drawers', 't', [27, 30], (w, c) => tallMod('TM', w, c, '-3D')], OC: ['One wall oven', 't', [30, 33], (w, c) => tallMod('OC', w, c, '')], OC3D: ['One wall oven, three drawers', 't', [30, 33], (w, c) => tallMod('OC', w, c, '-3D')], DOC: ['Oven and microwave', 't', [30, 33], (w, c) => tallMod('DOC', w, c, '')], DOC2: ['Two wall ovens', 't', [30, 33], (w, c) => tallMod('DOC', w, c, '')],
  VDB: ['Three drawers', 'v', [12, 24], w => code('VDB', w)], VB: ['Drawer over door', 'v', [12, 36], w => code('VB', w)], VBFH: ['Full-height doors', 'v', [12, 36], w => code('VB', w, 'FH')], V2DB: ['Two drawers', 'v', [18, 36], w => code('V2DB', w)], VH: ['Hamper pullout', 'v', [18, 18], () => ({ code: 'VH18', mods: [] })], VHD: ['Hamper with a drawer', 'v', [18, 18], () => ({ code: 'VHD18', mods: [] })],
  VSB: ['False front and two doors', 'vk', [24, 36], w => code('VSB', w)], VSBD: ['Working drawer over doors', 'vk', [27, 36], w => code('VSBD', w)], VSBI: ['Doors over a drawer', 'vk', [24, 36], w => code('VSBI', w)], VSB1: ['One door', 'vk', [18, 24], w => code('VSB', w, '-1D')], VSB2F: ['Two false fronts', 'vk', [36, 48], w => code('VSB', w, '-2F')],
  FV3D: ['Three drawers', 'f', [12, 24], w => code('FV3D', w)], FV2D: ['Two drawers', 'f', [18, 36], w => code('FV2D', w)], FVB: ['Doors', 'f', [12, 36], w => code('FVB', w)], FVD: ['Drawer over doors', 'f', [24, 36], w => code('FVD', w)], FVO: ['Drawer over an open shelf', 'f', [24, 36], w => code('FVO', w)],
  FVSB: ['False front and two doors', 'fk', [24, 36], w => code('FVSB', w)], FVBS: ['Two tall doors', 'fk', [24, 36], w => code('FVB', w)],
  D3DB: ['Three drawers', 'd', [12, 24], w => code('D3DB', w)], DBFH: ['Full-height door', 'd', [12, 24], w => code('DB', w, 'FH')], D2DF: ['Two drawers over a file drawer', 'd', [18, 36], w => code('D2DF', w)], DFD: ['Two file drawers', 'd', [18, 36], w => code('DFD', w)], DB: ['Drawer over door', 'd', [12, 24], w => code('DB', w)],
  '1DB': ['Low drawer', 'q', [18, 36], w => code('1DB', w)], '1DBO': ['Open cubby', 'q', [18, 36], w => { const q = code('1DB', w); q.mods = ['ND', 'FI', ...q.mods]; return q; }],
  // one long bench, two decorative doors that do not open, lift-up wood top (Chris, 2026-12-31). The nearest catalog cabinet is the 12" high single drawer for benches, p. 13
  BNH: ['Bench seat, lift-up top', 'b', [24, 96], w => { const q = code('1DB', w); return { code: q.code, mods: q.mods }; }],
  // corner cabinets, all on the same floor space: 36" along each wall for a base, 24" for a wall cabinet
  LS: ['Lazy susan, folding doors', 'cb', [36, 36], () => ({ code: 'LS36', mods: [], name: 'Lazy susan corner base' })], DLS: ['Lazy susan, one angled door', 'cb', [36, 36], () => ({ code: 'DLS36', mods: [], name: 'Diagonal lazy susan corner base' })],
  BB: ['Blind corner, drawer over door', 'cb', [36, 36], () => ({ code: 'BB36', mods: [], name: 'Blind corner base, with a 9" base beside it' })], BBFH: ['Blind corner, full-height door', 'cb', [36, 36], () => ({ code: 'BB36FH', mods: [], name: 'Blind corner base, with a 9" base beside it' })], '3DC': ['Three corner drawers', 'cb', [36, 36], () => ({ code: '3DC36', mods: [], name: 'Three-drawer corner base' })], DSB: ['Corner sink base', 'cb', [36, 36], () => ({ code: 'DSB36', mods: [], name: 'Diagonal corner sink base' })],
  WBC: ['Blind corner', 'cu', [24, 24], (w, c) => RB.PAGE['WBC27' + c.h] ? { code: 'WBC27' + c.h, mods: [], name: 'Blind corner wall cabinet, with a 9" cabinet beside it' } : null],
  WDC: ['Angled door', 'cu', [24, 24], (w, c) => ({ code: 'WDC24' + c.h, mods: [], name: 'Diagonal corner wall cabinet' })], WDG: ['Angled glass door', 'cu', [24, 24], (w, c) => ({ code: 'WDC24' + c.h, mods: ['GP', 'FI'], name: 'Diagonal corner wall cabinet' })],
  WER: ['Two folding doors', 'cu', [24, 24], (w, c) => ({ code: 'WER24' + c.h, mods: [], name: 'Easy-reach corner wall cabinet' })], WDO: ['Open, no door', 'cu', [24, 24], (w, c) => ({ code: 'WDC24' + c.h, mods: ['ND', 'FI'], name: 'Open diagonal corner wall cabinet' })],
  FS: ['Floating shelf', 's', [12, 72], w => { const q = shelf(w); return { code: q.code, mods: q.mods }; }]
};
RB.TYPES = TYPES;
/* The heights and depths each style can be built in: [from, to, from depth, to depth]. A drawer front is at least 6" and a door at least 12" high, the
   smallest in the catalog (p. 6, p. 16), over a 4" toe kick. Drawers start at 15" deep (a 12" slide), pullouts and bins at 22". The limits that are not
   catalog sizes are Claude's picks, listed for Chris to check. */
const FIXED = [34.5, 34.5, 24, 30], LIM = {
  B: [22.5, 42, 15, 30], B2D: [22.5, 42, 15, 30], BFH: [16.5, 42, 12, 30], BFH2D: [16.5, 42, 12, 30], BO: [16.5, 42, 9, 30], BR: [22.5, 42, 18, 30], '2DB': [16.5, 42, 15, 30], '3DB': [22.5, 42, 15, 30], '4DB': [28.5, 42, 15, 30], '5DB': [34.5, 42, 15, 30], BSD: [34.5, 42, 15, 30],
  BWPD: [34.5, 42, 22, 30], BWP: [28.5, 42, 22, 30], BSP: [28.5, 42, 22, 30], BTD: [28.5, 42, 22, 30], BUP: [28.5, 42, 22, 30], BKB: [28.5, 42, 22, 30], BM: [34.5, 34.5, 18, 30], BMD: FIXED, BEV: FIXED,
  W: [12, 48, 9, 27], WG: [12, 48, 9, 27], WO: [12, 48, 6, 27], WOS: [12, 48, 6, 27], WBL: [24, 36, 12, 24], WM: [30, 48, 15, 24], WS: [30, 60, 9, 27], WSG: [30, 60, 9, 27], WL: [12, 24, 12, 27], WLO: [12, 48, 6, 27], WLD: [12, 48, 9, 27], WLG: [12, 48, 9, 27],
  T: [66, 108, 12, 30], TFH: [66, 96, 12, 30], TBL: [66, 108, 12, 30], TG: [66, 108, 12, 30], TO: [66, 108, 9, 30], T3D: [66, 108, 15, 30], T2D: [66, 108, 15, 30], T1D: [66, 108, 15, 30], T3T: [66, 108, 12, 30], TB: [66, 108, 12, 30], THD: [78, 108, 12, 30], VT: [66, 108, 12, 30],
  TBV: [66, 108, 24, 30], TM: [66, 108, 18, 30], TM3D: [66, 108, 18, 30], OC: [72, 108, 24, 30], OC3D: [72, 108, 24, 30], DOC: [78, 108, 24, 30], DOC2: [84, 108, 24, 30],
  VDB: [22.5, 42, 15, 27], VB: [22.5, 42, 15, 27], VBFH: [16.5, 42, 12, 27], V2DB: [16.5, 42, 15, 27], VH: [28.5, 42, 18, 27], VHD: [34.5, 42, 18, 27],
  SB: [22, 42, 15, 30], SBD: [22, 42, 15, 30], FV3D: [18, 36, 15, 27], FV2D: [12, 36, 15, 27], FVB: [12, 36, 12, 27], FVBS: [12, 36, 12, 27], FVSB: [18, 36, 15, 27], FVD: [18, 36, 15, 27], FVO: [15, 36, 15, 27],
  D3DB: [22.5, 42, 15, 30], DFD: [28.5, 42, 15, 30], D2DF: [28.5, 42, 15, 30], DB: [22.5, 42, 15, 30], DBFH: [16.5, 42, 12, 30], '1DB': [10, 19.5, 15, 30], '1DBO': [10, 24, 9, 30], BNH: [12, 24, 12, 30]
};
RB.LIM = LIM;
const LOWS = ['1DB', '1DBO'], ups = { '2DB': 1, BFH: 1, BO: 1 };
// a style that no longer fits is followed by the closest one that does
const NEXT = { B: ['BFH', '2DB'], B2D: ['BFH2D', 'BFH'], '3DB': ['2DB', '1DB'], '4DB': ['3DB', '2DB', '1DB'], '5DB': ['4DB', '3DB', '2DB', '1DB'], BSD: ['BFH', 'BO'], '2DB': ['1DB', 'BFH'], BR: ['BFH'], BO: ['1DBO'], BFH: ['BO', '1DB'], BWPD: ['BFH'], BWP: ['BFH'], BSP: ['BFH'], BTD: ['BFH'], BUP: ['BFH'], BKB: ['BFH'], VDB: ['V2DB', 'VBFH'], VB: ['VBFH'], V2DB: ['VBFH'], VHD: ['VH', 'VBFH'], VH: ['VBFH'], FV3D: ['FV2D', 'FVB'], FVD: ['FVB'], FVO: ['FVB'], FV2D: ['FVB'], D3DB: ['2DB', 'DBFH', '1DB'], DFD: ['D3DB', '2DB', 'DBFH', '1DB'], D2DF: ['D3DB', '2DB', 'DBFH', '1DB'], DB: ['DBFH', '1DB'], DBFH: ['1DB'], '1DB': ['2DB', 'BFH', '1DBO'], '1DBO': ['BO'], WBL: ['W'], WM: ['W'], WL: ['WLD', 'WLO'], WLD: ['WLO'], WLG: ['WLO'], WG: ['WO'], W: ['WO'], WS: [], DOC2: ['DOC', 'OC', 'T3D', 'T'], DOC: ['OC', 'T3D', 'T'], OC: ['T3D', 'T'], OC3D: ['T3D', 'T'], TM: ['T'], TM3D: ['T3D', 'T'], T3D: ['T'], T2D: ['T'], T1D: ['T'], T3T: ['T'], TFH: ['T', 'TO'], THD: ['T'], TBL: ['TO'], TG: ['TO'], T: ['TO'], TBV: ['TBL'], BNH: ['BFH'] };
const ft = n => String(Math.round(n * 100) / 100) + '"';
/* Why a style cannot be built at this height and depth, or '' when it can. */
RB.sizeBad = (t, h, d) => { const l = LIM[t]; if (!l) return ''; const o = []; if (h < l[0] - .06) o.push(l[0] === l[1] ? `exactly ${ft(l[0])} tall` : `at least ${ft(l[0])} tall`); else if (h > l[1] + .06) o.push(l[0] === l[1] ? `exactly ${ft(l[0])} tall` : `at most ${ft(l[1])} tall`); if (d < l[2] - .06) o.push(`at least ${ft(l[2])} deep`); else if (d > l[3] + .06) o.push(`at most ${ft(l[3])} deep`); return o.join(' and '); };
const ownDeep = (t, c) => t === 'WM' ? Math.max(15, c.d) : t === 'TBV' ? Math.max(24, c.d) : t !== 'WM' && c.fam === 'WM' && c.d === 15 ? 12 : c.d;
/* Every style this cabinet can become at its width: { t, bad }. */
RB.typesAll = c => {
  const o = { ...c, h: c.h0 ?? c.h, d: c.d0 ?? c.d }; if (c.hi) return ['W', 'WG', 'WO'].map(t => ({ t, bad: '' })); if (c.base) return RB.typesAll(c.base); const now = typeOf(c); if (!now) return []; const g = c.stk ? 'x' : c.grp || TYPES[now][1], w = (c.w0 ?? c.w) - (c.ext || 0);      // w0: its width before it was fitted to the wall
  const more = c.y > 0 || c.sinkCab ? {} : g === 'b' || g === 'd' ? { '1DB': 1, '1DBO': 1, ...(g === 'd' ? { '2DB': 1, BO: 1 } : {}) } : g === 'q' ? ups : {};
  return Object.keys(TYPES).filter(q => (TYPES[q][1] === g || more[q] || g === 'x' && q === 'WF') && q !== 'BNH' && !NOSWAP.includes(q) && w >= TYPES[q][2][0] && w <= TYPES[q][2][1] && (q === now || TYPES[q][3](w, o))).map(t => ({ t, bad: t === now ? '' : RB.sizeBad(t, c.h, ownDeep(t, c)), far: !!more[t] }));
};
/* The base cabinets a bench can take the place of: everything side by side with this one, up to a sink, an appliance, a corner or a wall. */
const plainBase = c => isCab(c) && !c.y && c.h < 50 && !c.sinkCab && !c.basin && !c.legs && !c.island && !c.under && !['BM', 'BMD', 'BEV', 'CB', 'RTB', 'VC', 'VFS', 'VSB'].includes(c.fam);
const benchLine = (a, c) => { const l = a.filter(q => plainBase(q) && (q === c || !q.added)).sort((p, q) => p.x - q.x); let i = l.indexOf(c), j = i; if (i < 0) return []; while (i > 0 && Math.abs(l[i - 1].x + l[i - 1].w - l[i].x) < .1) i--; while (j < l.length - 1 && Math.abs(l[j].x + l[j].w - l[j + 1].x) < .1) j++; return l.slice(i, j + 1); };
RB.benchLengths = (plan, c) => {
  const h = c.id && find(plan, c.id); if (!h || /[IJ]/.test(h[2]) || plan.room.pen === h[2] || plan.room.group === 'bath' && plan.top && Math.abs(plan.top.y - c.y - (c.h0 ?? c.h)) < .1 || !plainBase(c)) return []; if (c.added) return range(24, 96, 6).concat(c.w).filter((w, i, a) => w >= 24 && a.indexOf(w) === i).sort((p, q) => p - q);
  const l = c.fam === 'BNH' && c.took ? c.took : benchLine([...h[0], ...(plan.gone || []).filter(g => g.plain && g.wall === h[2]).map(g => ({ ...g, kind: 'cab', y: 0, h: 34 }))], c).map(q => ({ id: q.id, w: q.w0 ?? q.w })), i = l.findIndex(q => q.id === c.id), o = new Set(); for (let a = i; a >= 0; a--) for (let b = i; b < l.length; b++) { const s = Math.round(l.slice(a, b + 1).reduce((n, q) => n + q.w, 0) * 1000) / 1000; if (s >= 24 && s <= 96.01) o.add(s); } return [...o].sort((p, q) => p - q);
};
// make cabinet c one bench, w long. The cabinets it covers go, and the last one gives back what is left over
function bench(plan, k, a, c, e) {
  const n0 = swapIn(c, 'BNH', c.w); if (e.fin === undefined && c.fin) n0.fin = c.fin; if (e.seat) n0.seatFin = e.seat; if (c.added) { a[a.indexOf(c)] = n0; return true; }
  const l = benchLine(a, c), i = l.indexOf(c), w = e.w || c.w; n0.took = l.map(q => ({ id: q.id, w: q.w })); let best = null;
  for (let p = i; p >= 0; p--) for (let q = i; q < l.length; q++) { const s = l.slice(p, q + 1).reduce((n, z) => n + z.w, 0), r = s - w; if (r < -.06) continue; let m = null, fl = 0; if (r > .06) { const z = q > i ? l[q] : p < i ? l[p] : c, t = fits(z, r) ? typeOf(z) : TYPES[typeOf(z)][1] === 'd' ? 'DBFH' : 'BFH'; if (r <= 6) fl = 1; else if (r >= TYPES[t][2][0]) m = { z, t }; else continue; } if (!best || r < best.r - .06) best = { p, q, r: Math.max(0, r), m, fl }; }
  if (!best || w < 24 || w > 96.01) return false; const { p, q, r, m, fl } = best, x0 = l[p].x, x1 = l[q].x + l[q].w, left = r > .06 && q === i && p < i; Object.assign(n0, { x: left ? x0 + r : x0, w: x1 - x0 - (r > .06 ? r : 0) });
  const t = TYPES.BNH[3](n0.w, n0), b = cab('BNH', t.code, n0.w, c.h, c.d, { x: n0.x, y: 0, toe: c.toe, mods: [...t.mods, ...c.mods.filter(z => z === 'MD')] }); Object.assign(n0, { code: b.code, mods: b.mods, full: b.full, fronts: b.fronts });
  const add = [n0]; if (r > .06) { const at = left ? x0 : x1 - r; if (fl) add.push({ ...cab('F3B', r > 3.01 ? 'F696' : 'F3B', r, c.h, c.d, { x: at, fin: c.fin }), filler: 1 }); else { const z = swapIn({ ...m.z, x: at }, m.t, r); if (m.z === c) { delete z.id; z.name = NAMES[z.fam]; } add.push(z); } }
  const gone = l.slice(p, q + 1); a.splice(a.indexOf(gone[0]), 0, ...add); for (const z of gone) a.splice(a.indexOf(z), 1); return true;
}
/* Beverage fridges are not from the shop. Real built-in models are sold 15" and 24" wide, about 34" tall and 24" deep (KitchenAid, Summit, True and others),
   so one stands under a kitchen-height counter, or at the bottom of a tall cabinet where the desk or bench is lower than that. */
RB.BEVS = [15, 24]; RB.bevW = w => w >= 25.5 ? 24 : 15;
const FAM = { WG: 'W', WO: 'W', WSG: 'WS', WLO: 'WL', WLD: 'WL', WLG: 'WL', TG: 'TBL', TO: 'TFH', '1DBO': '1DB', BR: 'BFH', FVBS: 'FVB' };
const NOSWAP = ['WSP'];                                   // in the catalog (p. 21), but Chris does not want it offered in place of a wall cabinet
const typeOf = c => { if (c.corner) return c.ct || c.fam; const g = c.mods.includes('GP'), o = c.mods.includes('ND'); const t = { W: g ? 'WG' : o ? 'WO' : 'W', WS: g ? 'WSG' : 'WS', WL: o ? 'WLO' : g ? 'WLG' : /^WL/.test(c.code) ? 'WL' : 'WLD', TBL: g ? 'TG' : 'TBL', TFH: o ? 'TO' : 'TFH', '1DB': o ? '1DBO' : '1DB', BFH: c.mods.includes('ROT2') ? 'BR' : 'BFH' }[c.fam] || (c.fam === 'FVB' && c.basin ? 'FVBS' : c.fam); return TYPES[t] ? t : null; };
const famOf = t => FAM[t] || t;
RB.typeOf = typeOf;
const isCab = c => c.kind === 'cab' && !c.filler && !c.panel && !c.corner && c.fam !== 'DTP' && c.fam !== 'MAN' && c.fam !== 'H' && c.fam !== 'KD';
const swapIn = (c, t, w, extra = {}) => {                   // rebuild a cabinet as another type or width, keeping its place, height and depth
  const q = TYPES[t][3](w, c); if (!q) return null; const keep = c.mods.filter(m => ['MD', 'MH', 'FB'].includes(m) && !(t === 'TBV' && m === 'MD')); const n = cab(famOf(t), q.code, w, c.h, t === 'WM' ? 15 : c.fam === 'WM' ? 12 : t === 'TBV' ? 24 : c.d, { x: c.x, y: c.y, toe: c.toe, fin: c.fin, mods: [...q.mods, ...keep.filter(m => !q.mods.includes(m))] });
  if (t === '1DBO' || t === 'WLO') n.fronts = [{ t: 'open', x: 0, y: n.toe, w, h: c.h - n.toe, n: 0 }];
  refit(n); n.grp = c.grp || (c.stk ? 'x' : (TYPES[typeOf(c)] || [])[1]);
  for (const k of ['id', 'was', 'door', 'note', 'low', 'z', 'slot', 'hinge', 'dy', 'hood', 'spot', 'added', 'light', 'xs', 'under', 'basin']) if (c[k] !== undefined) n[k] = c[k]; if (c.low) n.name = `${/^WL/.test(n.code) ? 'Lift-up cabinet' : 'Cabinet with doors'}, hung low as a floating console`; if (c.shelfN !== undefined) n.shelfN = c.shelfN; if (t === 'WF' && (c.stk || c.fam === 'WS')) n.stk = 1; Object.assign(n, extra); return n;
};
const lists = plan => [...Object.entries(plan.walls), ...(plan.island ? [['I', plan.island.items], ['J', plan.island.back]] : [])];
const find = (plan, id) => { for (const [k, a] of lists(plan)) { const i = a.findIndex(c => c.id === id); if (i >= 0) return [a, i, k]; } return null; };
const Y0 = c => c.y0 ?? c.y, D0 = c => c.d0 ?? c.d;         // where it was before the visitor changed its size
const near = (a, c, side) => a.find(n => n !== c && n.kind === 'cab' && !n.panel && !n.corner && !n.top && n.fam !== 'FS' && n.fam !== 'H' && n.fam !== 'KD' && !n.hood && Math.abs(Y0(n) - Y0(c)) < .1 && Math.abs(D0(n) - D0(c)) < (c.y ? 3.1 : .1) && level(n) === level(c) && Math.abs(side > 0 ? n.x - c.x - c.w : n.x + n.w - c.x) < .1);
const fits = (c, w) => { const t = typeOf(c); return !!t && (t !== 'BEV' || RB.BEVS.includes(w)) && (!/^[vf]k$/.test(TYPES[t][1]) || w === c.w) && w >= TYPES[t][2][0] && w <= TYPES[t][2][1]; };
/* Give a cabinet a new width; the one beside it takes up the difference. Returns the changed list, or null. */
const WL = new WeakMap();
function resize(a, c, w) {
  const t = typeOf(c); if (!t || !fits(c, w)) return null;
  if (c.fam === 'FS') { const [x0, x1] = c.slot || [c.x, c.x + c.w]; if (w > x1 - x0 + .1) return null; const m = clamp(c.x + c.w / 2 - w / 2, x0, x1 - w); return a.map(q => q === c ? swapIn({ ...c, x: m }, t, w) : q); }
  const d = w - c.w; if (!d) return a;
  for (const side of [1, -1]) { const n = near(a, c, side); if (!n || n.added) continue; const nw = n.w - d; let m;
    if (n.filler) { if (nw < (n.wedge ? .45 : -.01) || nw > 6) continue; m = nw < .4 ? null : { ...n, w: nw }; } else { if (!isCab(n) || n.sinkCab && !fits(n, nw) || !fits(n, nw)) continue; m = swapIn(n, typeOf(n), nw); }
    const nc = swapIn(c, t, w); if (!nc || m === undefined || m && !m.w) return null; if (side < 0) { nc.x = c.x - d; if (m) m.x = n.x; } else if (m) m.x = n.x + d;
    return a.flatMap(q => q === c ? [nc] : q === n ? (m ? [m] : []) : [q]); }
  if (d < 0 && level(c) === 'u') { const left = near(a, c, -1); return a.map(q => q === c ? swapIn({ ...c, x: left || c.x < 1 ? c.x : c.x - d }, t, w) : q); }
  if (d < 0 && level(c) === 'b' && c.y === 0 && -d <= 6 && c.d > 20) return a.flatMap(q => q === c ? [swapIn(c, t, w), { ...cab('F3B', 'F3B', -d, c.h, c.d, { x: c.x + w, fin: c.fin }), filler: 1 }] : [q]);
  return null;
}
// a blind corner wall cabinet is 3" wider than the corner, so the cabinet beside it gives that up
function blindWall(plan, a, c) {
  const l = c.corner === 'l', beside = x => a.find(q => q !== c && q.kind === 'cab' && !q.panel && !q.corner && Math.abs(q.y - c.y) < .1 && Math.abs((l ? q.x : q.x + q.w) - x) < .1), f = beside(l ? c.x + c.w : c.x), n = f && f.filler ? f.w > 2.9 ? f : beside(l ? f.x + f.w : f.x) : f; if (!n) return false; let m = null;
  if (n.filler) m = n.w >= 3.4 ? { ...n, w: n.w - 3 } : null; else { if (!isCab(n) || !fits(n, n.w - 3)) return false; m = swapIn(n, typeOf(n), n.w - 3); if (!m) return false; }
  if (l && m) m.x = n.x + 3; if (f !== n) f.x += l ? 3 : -3; a.splice(a.indexOf(n), 1, ...(m ? [m] : [])); c.ext = 3; c.w += 3; if (c.corner === 'r') c.x -= 3; return true; }
/* What can hang between a wall cabinet and the counter: the wall cabinet reaches down to the counter with drawers, or a garage or wine rack goes under it. */
RB.UNDER = { AG: 'Appliance garage', AGL: 'Appliance garage, lift-up door', WWX: 'Wine X', WWL: 'Wine lattice', WWC: 'Wine cubbies', WC1: 'Down to the counter, one drawer', WC2: 'Down to the counter, two drawers', WC3: 'Down to the counter, three drawers' };
RB.underOf = (plan, c) => {                                // which of those fit under this wall cabinet
  if (c.under) c = c.was0 || c; if (!RB.kit(plan.room.group) || c.kind !== 'cab' || c.corner || c.hi || c.hood || c.y !== 54 || c.d !== 12 && !c.flush || !['W', 'WS'].includes(c.fam)) return []; const [a] = lists(plan).filter(([, l]) => l.some(q => q === c || q.id === c.id)).map(q => q[1]), over = k => (a || []).some(q => k.includes(q.kind) && q.x < c.x + c.w - .5 && q.x + q.w > c.x + .5), low = (a || []).some(q => (q.kind === 'cab' && !q.y && q.h < 36 || q.kind === 'dw') && q.x < c.x + c.w / 2 && q.x + q.w > c.x + c.w / 2), W = (c.base || c).h, cnt = low && !over(['sink', 'range', 'cooktop', 'rangetop']), o = [];
  if (cnt && c.w >= 15 && c.w <= 36) o.push('AG'); if (cnt && c.w >= 24 && c.w <= 36) o.push('AGL'); if (!c.base && c.fam === 'W' && !c.mods.includes('ND')) { if (c.w >= 24 && c.w <= 36 && W >= 30) o.push('WWX', 'WWL'); if (c.w >= 24 && c.w <= 42 && W >= 36) o.push('WWC'); if (cnt && c.w >= 18 && c.w <= 30) o.push('WC1', 'WC2', 'WC3'); } return o;
};
function hang(plan) {
  for (const [k, a] of lists(plan)) { if (k === 'I' || k === 'J') continue; for (const c of [...a]) { const u = c.under; if (!u) continue; if (!RB.underOf(plan, { ...c, under: 0 }).includes(u)) { delete c.under; plan.lost++; continue; }
    const P = [18, 24, 30].find(q => q >= c.w), at = { x: c.x, fin: c.fin }, own = { ...(c.own && { own: c.own }), ...(c.door && { door: c.door }), pid: c.id, hung: 1 }, w = c.w;
    if (u === 'AG' || u === 'AGL') { const q = code(u, w); a.push({ ...cab(u, q.code, w, 18, 12, { ...at, y: 36, mods: q.mods }), ...own }); }
    else if (/^WW/.test(u)) { const h = u === 'WWC' ? 6 : 18, q = [30, 36, ...(u === 'WWC' ? [42] : [])].find(n => n >= w), H = c.h - h, r = code2('W', w, H, ''), keep = c.mods.filter(m => m !== 'MW'); a.push({ ...cab(u, u + q + (h === 6 ? '6' : '18'), w, h, 12, { ...at, y: c.y, mods: q === w ? [] : ['MW'] }), ...own }); if (RB.PAGE[r.code]) { c.was0 = { ...c }; c.y += h; c.h = H; c.code = r.code; c.mods = [...new Set([...keep, ...r.mods])]; const n = cab('W', c.code, w, H, 12, { mods: c.mods }); c.fronts = n.fronts; c.full = n.full; } }
    else { const n = +u[2], H = c.h + 18, r = `WC${P}${H}-${n}D`; if (!RB.PAGE[r]) { delete c.under; plan.lost++; continue; } c.was0 = { ...c }; const q = cab(u, r, w, H, 12, { y: 36, mods: [...c.mods.filter(m => m !== 'MW'), ...(P === w ? [] : ['MW'])] }); c.y = 36; c.h = H; c.code = r; c.mods = q.mods; c.fronts = q.fronts; c.full = q.full; c.fam = 'WC'; c.name = q.name; } } }
}
// extras that go inside or on one cabinet, by catalog code (pages 46 and 47)
RB.EXTRAS = { ROT1: 'One roll-out tray', ROT2: 'Two roll-out trays', XS: 'Extra shelf', CD: 'Cutlery divider', PD: 'Peg or plate divider', TD: 'Vertical tray dividers', ID: 'Hidden inner drawer', PP: 'Pantry pullout', BLP: 'Blind corner pullout', FI: 'Finished interior', MU: 'Divided-light door frame', TU: 'Touch-latch, no handles', H170: '170 degree hinges', NC: 'Notch for plumbing, duct or outlet', VG: 'Vertical grain on slab doors', HG: 'Horizontal grain on slab doors' };
RB.extrasOf = (plan, c) => {
  if (c.kind !== 'cab' || c.filler || c.panel || ['FS', 'WF', 'H', 'MAN', 'DTP', 'KD', 'BEV'].includes(c.fam)) return []; const F = c.fronts || [], has = (...t) => c.corner ? t.includes('door') && c.ct !== 'WDO' && c.ct !== '3DC' : F.some(f => t.includes(f.t)), lo = !c.y && c.w >= 12, slab = (c.door || plan.spec.door) === 1, m = c.mods, o = [], add = (k, on) => on && !m.includes(k) && o.push(k);
  const dh = Math.max(0, ...F.filter(f => f.t === 'door').map(f => f.h)), deep = c.d >= 17.9; add('ROT1', !c.corner && lo && dh >= 11 && deep && !m.includes('ROT2')); add('ROT2', !c.corner && lo && dh >= 17.5 && deep); add('XS', has('door', 'glass') && (c.corner || Math.max(...F.filter(f => ['door', 'glass'].includes(f.t)).map(f => f.h)) >= 17)); add('CD', has('drawer') && c.w >= 12); add('PD', c.w >= 24 && F.some(f => f.t === 'drawer' && f.h > 8)); add('TD', c.fam === 'BFH' && c.w <= 18 || /^(OC|DOC)/.test(c.fam)); add('ID', c.fam === '2DB' && F.every(f => f.h > 11)); add('PP', c.fam === 'T' && c.w <= 18 && c.d >= 22); add('BLP', /^BB/.test(c.ct || '')); add('FI', !has('open')); add('MU', has('glass') || (c.y > 30 || c.h > 60) && has('door')); add('TU', has('door', 'drawer')); add('H170', has('door', 'glass')); add('NC', true); add('VG', slab); add('HG', slab); return o;
};
/* ---------- a cabinet of another height or depth (Chris, 2026-12-31: click a cabinet and change its height, width and depth in place).
   A cabinet on the floor grows up from the floor, one on the wall keeps its top edge, so it lines up with its neighbors and the crown.
   A base cabinet that is not 34-1/2" high and 24" deep like the rest gets a top of its own, at its own height. */
const SIZEOF = [24, 12, 21];
RB.sizes = (plan, c) => {
  if (c.row) { const r = RB.overRoom(plan, c.row, (plan.spec.rowUp || {})[c.row]); return { h: r.why ? null : [12, r.max], hl: UPH, d: [9, 30], dl: [12, 15, 18, 24] }; }
  const no = why => ({ why }), g = plan.room.group, lv = c.low ? 'b' : level(c), C = plan.room.ceiling, T = (plan.H || {}).top || C;
  if (c.corner) return no('Corner cabinets are made in one size.'); if (c.on) { const t = find(plan, c.on), r = t && RB.stackRoom(plan, t[0][t[1]]); return { h: r && r.max ? [12, r.max] : null, hl: UPH, d: null, hwhy: '', dwhy: 'It is as wide and as deep as the tall cabinet under it.' }; } if (c.hi) return no('The second row follows the cabinets under it. Its height is under Cabinet heights.'); if (c.hood) return no('This one goes with the range hood, so its size follows the hood.');
  if (c.island || plan.island && (plan.island.items.includes(c) || plan.island.back.includes(c))) return no('Island cabinets share one top. The depth is under Island.');
  if (c.sinkCab || c.basin || ['VC', 'VFS', 'VSB', 'FVSB', 'SB', 'FSB'].includes(c.fam) && plan.walls.A.some(q => q.kind === 'basin')) return no('This cabinet holds the sink, so it stays at counter height and depth.'); if (['CB', 'RTB'].includes(c.fam)) return no('This cabinet holds the cooktop, so it stays at counter height and depth.');
  if (c.fam === 'BEV') return no('A beverage fridge comes in one height and depth.'); if (['BM', 'BMD'].includes(c.fam)) return { h: null, d: [LIM[c.fam][2], 30], dl: [18, 21, 24, 27], hwhy: 'The appliance in it sets its height.' }; if (c.under) return no('Take away what hangs under this cabinet first, then change its size.');
  if (c.fam === 'WR') return { h: null, d: [12, 27], dl: [12, 24], hwhy: 'It fills the space over the refrigerator.' };
  if (c.fam === 'FS') return { h: null, d: [6, 16], dl: [8, 10, 12, 14] }; if (c.fam === 'WF') return { h: null, d: null, why: 'Change the width and how many shelves below.' };
  if (g === 'bath' && plan.top && (lv === 'b' || c.y < 20)) { const l = c.x < plan.top.x + 1, r = c.x + c.w > plan.top.x + plan.top.w - 1; if (l === r) return no('This cabinet is in the middle of the vanity, under one top with the rest.'); }
  // the range covers every style it can become, because a size that rules out this style brings in the closest one that fits
  const all = [typeOf(c), ...RB.typesAll(c).map(q => q.t)].filter(t => LIM[t] && !['BEV', 'BM', 'BMD', 'BNH', 'WF'].includes(t) || t === c.fam && LIM[t]), one = c.fam === 'BNH' ? ['BNH'] : all, lo_ = i => Math.min(...one.map(t => LIM[t][i])), hi_ = i => Math.max(...one.map(t => LIM[t][i]));
  const both = (r, i) => { if (!r || !one.length) return r; const q = [Math.max(r[0], lo_(i)), Math.min(r[1], hi_(i + 1))]; return q[0] <= q[1] ? q : null; }, hwhy = '';
  if (lv === 'u') { const top = c.y + c.h, over = plan.walls && Object.values(plan.walls).some(a => a.includes(c) && a.some(q => q !== c && q.x < c.x + c.w - .5 && q.x + (q.w || 0) > c.x + .5 && ['range', 'cooktop', 'rangetop'].includes(q.kind))), under = Math.max(0, ...Object.values(plan.walls).filter(a => a.includes(c)).flat().filter(q => q.kind === 'wd' && q.x < c.x + c.w - .5 && q.x + q.w > c.x + .5).map(q => q.h)), lo = Math.max(over ? 66 : 48, under + 1); const mn = c.fam === 'VCT' ? 24 : 12; return { h: top - mn < lo && !(c.h0 > mn) ? null : both([mn, Math.max(Math.floor(top - lo), c.h0 || c.h)], 0), hl: [12, 15, 18, 24, 30, 36, 42], d: both([6, 27], 2), dl: [12, 15, 18, 24], hwhy: hwhy || (top - 12 < lo ? 'There is no room under this one to change its height.' : '') }; }
  if (lv === 't') return { h: both([66, Math.min(108, ((plan.H || {}).hi ? T : C) - (c.up || 0))], 0), hl: [84, 90, 96, 102], d: both([9, 30], 2), dl: [12, 15, 18, 21, 24, 27], hwhy };
  if (c.y > 0) return { h: both([c.fam === 'VCT' ? 24 : 9, Math.floor(c.y + c.h - 3)], 0), hl: [12, 15, 18, 24], d: both([6, 27], 2), dl: [15, 18, 21, 24], hwhy };
  if (c.fam === 'BNH') return { h: [12, 24], hl: [16, 18, 20], d: [12, 30], dl: [12, 15, 18, 21, 24] };
  return { h: both([10, 42], 0), hl: [18, 28.5, 31.5, 34.5, 37.5, 40.5], d: both([9, 30], 2), dl: [12, 15, 18, 21, 24, 27], hwhy };
};
const lone = (plan, k, a, c) => a.filter(f => f.filler && !f.hi && Math.abs(Y0(f) - Y0(c)) < .1 && (Math.abs(f.x + f.w - c.x) < .1 || Math.abs(f.x - c.x - c.w) < .1) && !a.some(q => q !== c && q !== f && q.kind !== 'sink' && !q.top && (q.y || 0) < c.y + c.h && (q.y || 0) + (q.h || 36) > c.y && (Math.abs(q.x + (q.w || 0) - f.x) < .1 || Math.abs(q.x - f.x - f.w) < .1)));      // a filler that only this cabinet reaches
// the top over [x0, x1] at height y is cut there. put: the height and depth of the piece that goes in its place
function cutTop(plan, a, x0, x1, y, put) {
  for (const t of a.filter(t => t.fam === 'DTP' && t.top && Math.abs(t.y - y) < .1 && t.x < x1 - .3 && t.x + t.w > x0 + .3)) { const e = t.x + t.w, l = []; if (x0 - t.x > 3) l.push({ ...t, w: x0 - t.x }); if (e - x1 > 3) l.push({ ...t, x: x1, w: e - x1 }); a.splice(a.indexOf(t), 1, ...l.filter(q => q.w > 12 || a.some(c => c.kind === 'cab' && !c.top && !c.panel && Math.abs(c.y + c.h - y) < 6 && c.x < q.x + q.w - 1 && c.x + c.w > q.x + 1))); }
  const p = plan.top; if (p && Math.abs(p.y - y) < .1 && a === plan.walls.A) { if (x0 <= p.x + 1) { const d = Math.min(x1, p.x + p.w) - p.x; p.x += d; p.w -= d; } else if (x1 >= p.x + p.w - 1) p.w = x0 - p.x; if (p.w < 3) plan.top = null; }
  if (put) a.push({ ...cab('DTP', 'DTP', x1 - x0, 1.5, put.d + RB.TOPOUT, { x: x0, y: put.h, fin: 'accent' }), top: 1 });
}
// a lift-up top is always wood (Chris, 2026-12-31): the wood of the cabinets when they are wood, or natural white oak beside paint
RB.seatWood = (plan, c) => { const f = c.own || plan.spec[c.fin === 'accent' ? 'accent' : 'finish']; return f && ['natural', 'stain'].includes(f.kind) ? f : { ...RB.cleanFinish({ kind: 'natural', name: 'Natural', wood: 'White Oak' }) }; };
// a floor cabinet whose fronts were laid out for another height: the doors take the difference and the drawers keep their height.
// With drawers only, the deep ones give or take, and none gets lower than 6"
function stretch(c, by) {
  const door = c.fronts.filter(f => ['door', 'pull', 'glass', 'open'].includes(f.t)), lo = Math.min(...door.map(f => f.y)); if (door.length) { for (const f of c.fronts) { if (door.includes(f)) f.h += by; else if (f.y > lo) f.y += by; } return; }
  const ys = [...new Set(c.fronts.map(f => f.y))].sort((p, q) => p - q), hs = ys.map(y => c.fronts.find(f => f.y === y).h + .125), sum = hs.reduce((p, q) => p + q, 0), over = sum - 6 * hs.length, s = over > .05 ? (sum + by - 6 * hs.length) / over : 1; let y = Math.min(...ys); ys.forEach((y1, i) => { const nh = over > .05 ? 6 + (hs[i] - 6) * s : hs[i] + by / hs.length; for (const f of c.fronts.filter(f => f.y === y1)) { f.h = nh - .125; f.ny = y; } y += nh; }); for (const f of c.fronts) { f.y = f.ny; delete f.ny; }
}
function refit(c) { if (c.y || c.h > 50 || !c.toe || !c.fronts.length || ['BNH', 'BM', 'BMD', 'BEV', 'VC', 'VFS'].includes(c.fam)) return; const lo = Math.min(...c.fronts.map(f => f.y)), hi = Math.max(...c.fronts.map(f => f.y + f.h)); if (lo < c.toe - .5 && hi > c.h - 1) { c.fronts = c.fronts.map(f => ({ ...f, y: f.y + c.toe + .0625 - lo })); stretch(c, lo - c.toe - .0625); } }
function sizeCab(plan, k, a, c, e) {
  const R = RB.sizes(plan, c), h0 = c.h, d0 = c.d, y0 = c.y, H = e.h && R.h ? clamp(e.h, ...R.h) : h0, D = e.d && R.d ? clamp(e.d, ...R.d) : d0; if (e.h && Math.abs(H - e.h) > .06 || e.d && Math.abs(D - e.d) > .06 || (e.h || e.d) && RB.sizeBad(typeOf(c), H, D)) return false; if (c.fam !== 'BNH' && Math.abs(H - h0) < .06 && Math.abs(D - d0) < .06) return true;
  const lv = c.low ? 'b' : level(c), F = lone(plan, k, a, c), stood = !c.y && lv === 'b', std = lv === 'u' || c.fam === 'WL' ? 12 : c.fam[0] === 'V' || c.fam[0] === 'F' && c.fam !== 'FS' ? 21 : c.fam === 'FS' ? 10 : 24; Object.assign(c, { h0, d0, y0 });
  if (H !== h0) {
    const m = c.code.match(/^([A-Z]+\d{1,2})(\d{2})(\D.*)?$/), l = m ? range(12, 96).map(q => m[1] + q + (m[3] || '')).filter(q => RB.PAGE[q]).map(q => +q.slice(m[1].length, m[1].length + 2)) : [], q = l.includes(H) ? H : l.find(n => n > H) || l[l.length - 1]; c.mods = c.mods.filter(x => x !== 'MH');
    if (q && !stood) { c.code = m[1] + q + (m[3] || ''); if (q !== H) c.mods.push('MH'); } else c.mods.push('MH');
    c.h = H; if (y0) c.y = y0 + h0 - H; const by = H - h0;
    if (stood && !['1DB', 'BNH'].includes(c.fam)) stretch(c, by);
    else if (c.fronts.length && c.fronts.every(f => f.t === 'open')) c.fronts.forEach(f => { f.h += by; }); else if (c.fronts.length) { const n = cab(c.fam, c.code, c.w, H, c.d, { x: c.x, y: c.y, toe: c.toe, mods: c.mods }).fronts; if (n.length) c.fronts = c.fam === '1DB' && c.mods.includes('ND') ? [{ t: 'open', x: 0, y: c.toe, w: c.w, h: H - c.toe, n: 0 }] : n; }
  }
  if (D !== d0) { c.d = D; c.mods = c.mods.filter(x => x !== 'MD'); const own = +(c.code.match(/-(18|24)$/) || [])[1], plain = c.code.replace(/-(18|24)$/, ''); if (own && D !== own && RB.PAGE[plain]) { c.code = plain; if (D !== std) c.mods.push('MD'); } else if (D !== (own || std)) c.mods.push('MD'); }
  c.full = [c.code, ...c.mods].join('-'); for (const f of F) Object.assign(f, { h: c.h, d: c.d, y: c.y, h0, d0, y0 });
  if (lv === 'b' || lv !== 't' && c.y < 30) { const kit = RB.kit(plan.room.group), high = stood && H !== h0, l = [c, ...F]; if (high || D !== d0 || c.fam === 'BNH') { const x0 = Math.min(...l.map(q => q.x)), x1 = Math.max(...l.map(q => q.x + q.w)), y = y0 + h0; if (kit) for (const q of l) q.odd = 1; if (c.fam === 'BNH') cutTop(plan, a, x0, x1, y); if (c.fam === 'BNH') a.push({ ...cab('DTP', 'DTP', x1 - x0, 1.5, c.d + RB.TOPOUT, { x: x0, y: c.h, fin: c.fin }), seat: 1, pid: c.id, own: c.seatFin || RB.seatWood(plan, c), name: 'Lift-up bench top' }); else if (kit || plan.top && Math.abs(plan.top.y - y) < .1 || a.some(t => t.fam === 'DTP' && t.top && Math.abs(t.y - y) < .1 && t.x < x1 - .3 && t.x + t.w > x0 + .3)) cutTop(plan, a, x0, x1, y, { h: c.y + c.h, d: c.d }); } }
  return true;
}
// neighbors that end at the same height share one top, however they got there (Chris, 2027-01-01: "Should be one solid top")
function oneTop(plan) {
  for (const a of Object.values(plan.walls)) for (const t of a.filter(c => c.fam === 'DTP' && c.top).sort((p, q) => p.x - q.x)) { if (!a.includes(t)) continue;
    for (let n; n = a.find(c => c !== t && c.fam === 'DTP' && c.top && Math.abs(c.y - t.y) < .1 && Math.abs(c.d - t.d) < .1 && Math.abs(c.x - t.x - t.w) < .1 && c.fin === t.fin && JSON.stringify(c.own) === JSON.stringify(t.own));) { t.w = n.x + n.w - t.x; a.splice(a.indexOf(n), 1); } }
}
function takeAway(plan, a, c, id) {
  const F = lone(plan, '', a, c); plan.gone.push({ id, name: c.name, w: c.w, x: c.x, wall: Object.keys(plan.walls).find(k => plan.walls[k] === a), plain: plainBase(c) && !c.added, spot: c.added ? '' : c.spot || '' }); const x0 = Math.min(c.x, ...F.map(f => f.x)), x1 = Math.max(c.x + c.w, ...F.map(f => f.x + f.w)); for (const q of [c, ...F]) a.splice(a.indexOf(q), 1);
  // a top that rests on cabinets on both sides stays, and the space under it is open. Where it would hang free it is cut back
  if (level(c) !== 't' && (level(c) === 'b' || c.y < 30)) { const y = c.y + c.h, up = a.filter(q => q.kind === 'cab' && !q.top && !q.panel && !q.filler && Math.abs(q.y + q.h - y) < .1), tall = x => a.some(q => q.kind === 'cab' && !q.top && q.y < 1 && q.y + q.h > y + 3 && (Math.abs(q.x - x) < 1.6 || Math.abs(q.x + q.w - x) < 1.6)), l0 = up.some(q => q.x < x0), r0 = up.some(q => q.x + q.w > x1), l = l0 || r0 && tall(x0), r = r0 || l0 && tall(x1), wide = x1 - x0 > 48; if (!l || !r || wide) cutTop(plan, a, x0, x1, y); }
}
// A few inches left beside a tall cabinet, up to a wall or the next tall one: one tall filler, not a low one with a sliver of countertop on it
function tallFill(plan) {
  for (const [k, a] of Object.entries(plan.walls)) { const T = q => q && q.kind === 'cab' && !q.filler && !q.panel && !q.y && q.h > 60, l = a.filter(q => !q.y && q.fam !== 'DTP' && ['cab', 'range', 'fridge', 'dw', 'wd'].includes(q.kind)).sort((p, q) => p.x - q.x), low = q => q && q.filler && !q.wedge && q.h < 60;
    for (let i = 0; i < l.length; i++) { if (!low(l[i])) continue; let j = i; while (low(l[j + 1])) j++; const L = l[i - 1], R = l[j + 1], x0 = L ? L.x + L.w : 0, x1 = R ? R.x : plan.room[k], t = T(L) ? L : T(R) ? R : null; if (t && (T(L) || !L && l[i].x < .1) && (T(R) || !R && Math.abs(l[j].x + l[j].w - x1) < .1) && x1 - x0 <= 6.05) { for (const q of l.slice(i, j + 1)) a.splice(a.indexOf(q), 1); a.push(filler(x1 - x0, t.h, t.d, { x: x0, fin: t.fin })); } i = j; } }
}
function edit(plan) {
  for (const [, a] of lists(plan)) for (const c of a) if (c.fronts) c.fronts = c.fronts.map(f => ({ ...f }));      // left and right copies of a cabinet each get their own hinges
  for (const [k, a] of lists(plan)) { const n = {}; a.filter(isCab).sort((p, q) => p.x - q.x || p.y - q.y).forEach(c => { const l = level(c); n[l] = (n[l] ?? -1) + 1; c.id = k + l + n[l]; c.was = c.full; });
    for (const c of a) if (c.corner) { c.id = `${k}c${(c.fam === 'LS' ? 0 : 2) + (c.corner === 'r' ? 1 : 0)}`; c.was = c.fam; c.ct = c.fam; }   // corners have numbers of their own, whatever their height
    const s = a.find(c => c.kind === 'sink'); if (s) { const c = a.find(q => q.kind === 'cab' && !q.y && q.h < 36 && Math.abs(q.x - s.x) < .1); if (c) c.sinkCab = 1; } }
  if (plan.room.group === 'bath') for (const c of plan.walls.A || []) if (['VSB', 'FVSB'].includes(c.fam)) c.basin = 1;
  cornerSink(plan); plan.lost = 0; plan.gone = []; const later = [];
  for (const [id, e] of Object.entries(plan.spec.edits || {})) {
    if (id[1] === 'h') continue;                            // the second row comes later
    let h = find(plan, id); if (!h || h[0][h[1]].was !== e.was) { plan.lost++; continue; }
    let [a, , k] = h, c = a[h[1]]; const put = b => { a.splice(0, a.length, ...b); const q = find(plan, id); c = q && q[0][q[1]]; };
    if (c.corner && e.gone) { later.push([id, e]); continue; }
    if (c.corner) { const q = e.type && RB.typesFor(c).includes(e.type) && TYPES[e.type][3](c.w, c); if (q && (e.type !== 'WBC' || blindWall(plan, a, c))) { Object.assign(c, q); c.ct = e.type; c.full = [c.code, ...c.mods].join('-'); } else if (e.type) plan.lost++; if (e.door) c.door = e.door; if (e.fin) typeof e.fin === 'object' ? c.own = e.fin : c.fin = e.fin; if (e.hinge) c.hinge = e.hinge; if (e.note) c.note = e.note; if (e.light) c.light = e.light; if (e.xs) c.xs = e.xs; continue; }
    if (e.gone && !c.low && ['u', 's'].includes(level(c))) { plan.gone.push({ id, name: c.name, w: c.w }); a.splice(h[1], 1); continue; }
    if (e.gone && c.sinkCab) { plan.lost++; continue; }       // the sink goes first, or it would hang in the air
    if (e.gone || e.h || e.d) later.push([id, e]);
    const sc = c.sinkCab;
    const size = () => { if (e.w && e.w !== c.w) { const m = WL.get(plan) || {}, a0 = a.slice(), c0 = c; WL.set(plan, m); m[id] = w => w === c0.w || !!resize(a0, c0, w); const b = resize(a, c, e.w); if (b) { put(b); if (sc) c.sinkCab = 1; } else plan.lost++; } };
    const can = t => RB.typesAll(c).some(q => q.t === t && (!q.far || !RB.sizeBad(t, e.h || c.h, e.d || c.d)));
    if (e.type === 'BNH') { if (['BM', 'BMD', 'BEV'].includes(c.fam)) { const n = swapIn(c, 'BFH', c.w); if (n) put(a.map(q => q === c ? n : q)); } if (!later.some(q => q[0] === id)) later.push([id, e]); }
    else if (e.type && !can(e.type)) size();
    if (e.type && e.type !== 'BNH' && can(e.type)) { const n = swapIn(c, e.type, c.w); if (n) { if (sc) n.sinkCab = 1; put(a.map(q => q === c ? n : q)); } }
    if (e.type !== 'BNH') size();
    if (e.move) { for (let i = 0; i < Math.abs(e.move); i++) { const n = near(a, c, Math.sign(e.move)); if (!n || n.filler || n.sinkCab || c.sinkCab || !isCab(n)) break; if (e.move > 0) { n.x = c.x; c.x += n.w; } else { c.x = n.x; n.x = c.x + c.w; } } }
    if (e.dy && c.fam === 'FS') c.y = clamp(c.y + e.dy, Math.min(c.y, 30), plan.room.ceiling - 10);
    if (e.door) c.door = e.door; if (e.fin) { if (typeof e.fin === 'object') { c.own = e.fin; } else c.fin = e.fin; } if (e.hinge) c.hinge = e.hinge; if (e.el) c.el = e.el; if (e.er) c.er = e.er; if (e.note) c.note = e.note; if (e.light) c.light = e.light; if (e.under) c.under = e.under; if (e.xs) c.xs = e.xs; if (e.seat) c.seatFin = e.seat; if (e.n !== undefined) c.shelfN = c.fam === 'WF' ? clamp(e.n, 1, 4) : e.n;
  }
  // sizes and what was taken out come last, so the cabinets beside them have settled
  later.sort((p, q) => (q[1].type === 'BNH') - (p[1].type === 'BNH'));
  for (const [id, e] of later) if (e.type === 'BNH') { const h = find(plan, id); if (h && !(plainBase(h[0][h[1]]) && bench(plan, h[2], h[0], h[0][h[1]], e))) plan.lost++; }
  for (const [, a] of Object.entries(plan.walls)) for (const c of a) if (c.fam === 'BNH' && !later.some(q => q[0] === c.id)) later.push([c.id, {}]);
  for (const [id, e0] of later) { const h = find(plan, id); if (!h) continue; const [a, i, k] = h, e = a[i].fam === 'BNH' ? { ...e0, h: e0.h || 18 } : e0; if (e.gone) takeAway(plan, a, a[i], id); else if (!sizeCab(plan, k, a, a[i], e)) plan.lost++; }
  oneTop(plan);
  // a wall filler closes the gap beside a cabinet: next to floating shelves there is nothing to close
  for (const a of Object.values(plan.walls)) for (const s of a.filter(c => c.fam === 'WF')) for (const [x, d] of [[s.x, -1], [s.x + s.w, 1]]) { const f = a.find(c => c.filler && !c.hi && c.y >= 50 && Math.abs((d < 0 ? c.x + c.w : c.x) - x) < .1); if (f) a.splice(a.indexOf(f), 1); }
  for (const [, a] of lists(plan)) { for (const s of a) if (s.kind === 'sink') { const c = a.find(q => q.sinkCab); if (c) { s.x = c.x; s.w = c.w; } } a.forEach(c => { if (c.shelfN !== undefined) c.fronts.forEach(f => { if (f.t === 'open') f.n = c.shelfN; }); c.name = c.kind === 'cab' && !c.low && !c.hood && !c.corner && !c.filler && !c.top && !c.seat ? c.fam === 'WL' && !/^WL/.test(c.code) ? NAMES.W : NAMES[c.fam] || c.name : c.name; }); pair(a, plan); }
}
RB.typesFor = c => RB.typesAll(c).filter(q => !q.bad).map(q => q.t);
/* Single doors side by side open away from each other, so the handles meet in the middle. */
function pair(a, plan) {
  for (const y of ['b', 'u', 't', 's', 'h']) {
    const one = c => c.kind === 'cab' && !c.filler && !c.panel && !c.corner && c.fronts.some(f => ['door', 'glass'].includes(f.t)) && c.fronts.filter(f => ['door', 'glass'].includes(f.t)).every(f => Math.abs(f.w - c.w) < .5);
    const l = a.filter(c => one(c) && y === level(c)).sort((p, q) => p.x - q.x), set = (c, h) => c.fronts.forEach(f => { if (f.t === 'door' || f.t === 'glass') f.hinge = c.hinge || h; });
    for (let i = 0; i < l.length; i++) { const c = l[i], n = l[i + 1]; if (n && Math.abs(c.x + c.w - n.x) < .1 && Math.abs(c.y - n.y) < .1) { set(c, 'l'); set(n, 'r'); c.pair = n.pair = 1; i++; } else { const L = plan.room.A, b = l[i - 1]; set(c, b && Math.abs(b.x + b.w - c.x) < .1 && Math.abs(b.y - c.y) < .1 ? 'r' : a.some(q => (q.kind === 'fridge' || q.kind === 'range') && Math.abs(q.x + (q.w || 0) - c.x) < 1.6) || c.x + c.w / 2 > L * .55 ? 'r' : 'l'); } }
  }
}
/* The second row. It follows the cabinets under it: same places, widths and depths, so the doors line up. Fillers and
   refrigerator panels go up with it. An 18" row can be made in one piece with the wall cabinet below it (WS and WSD in the catalog). */
function secondRow(plan) {
  const H = plan.H || {}, S = plan.spec, E = S.edits || {}, top = Object.keys(E).filter(id => id[1] === 'h' && !'sw'.includes(id[2])), one = H.hi === 18 && S.upOne; let used = 0; if (!H.hi) { plan.lost += top.length; return; }
  const mods = t => ({ WG: ['GP', 'FI'], WO: ['ND', 'FI'] })[t] || [], first = S.upGlass ? 'WG' : 'W', next = (l, w) => l.find(q => q >= w - .01) || l[l.length - 1];
  const build = (t, w, d, x, fin) => { const deep = d > 18, low = H.hi < 30, c = low ? next(deep ? [33, 36, 39] : range(12, 36), w) : next(range(9, 42), w), q = cab('W', 'W' + c + H.hi + (low && deep ? '-24' : ''), w, H.hi, d, { x, y: H.top, fin, mods: [...mods(t), ...(Math.abs(c - w) < .1 ? [] : ['MW']), ...(d === 12 || low && deep ? [] : ['MD'])] }); if (d !== 12 && !(low && (deep || d === 18))) q.quote = 1; q.hi = 1; q.name = 'Wall cabinet, second row'; return q; };
  for (const [k, a] of Object.entries(plan.walls)) {
    const add = []; let n = 0;
    for (const c of [...a].sort((p, q) => p.x - q.x)) {
      if (c.kind === 'fridge' ? Math.abs(c.h - H.top) > .1 : c.kind !== 'cab' || ['H', 'FS', 'WF', 'MAN', 'DTP'].includes(c.fam) || Math.abs(c.y + c.h - H.top) > .1) continue; const at = { x: c.x, y: H.top, fin: c.fin }, own = c.own ? { own: c.own } : {};
      if (c.filler) { const f = c.w > 3.01 ? 'F696' : H.hi > 30 ? 'F342' : 'F330'; add.push({ ...cab(f, f, c.w, H.hi, c.d, at), filler: 1, hi: 1, ...(c.wedge && { wedge: c.wedge }), name: 'Filler, second row' }); continue; }
      if (c.panel) { add.push({ ...(c.pad ? pad(c.h > 60 ? 'TEP96' : 'WEP', c.x, c.w, H.top, H.hi, c.d - FACE, c.fin, c.pad, c.side) : cab('PNL15', 'PNL15', c.w, H.hi, c.d, { ...at, toe: 0 })), panel: 1, hi: 1, ...(c.frs ? { frs: c.frs } : {}), ...own }); continue; }
      if (c.corner) { const easy = c.ct === 'WER', bl = c.ct === 'WBC'; if (bl) { add.push({ ...cab('WDC', 'WBC27' + Math.max(30, H.hi), 27, H.hi, 12, { ...at, mods: H.hi < 30 ? ['MH'] : [] }), corner: c.corner, ct: 'WBC', ext: 3, pid: c.id, hi: 1, ...own, ...(c.door ? { door: c.door } : {}), name: 'Blind corner wall cabinet, second row' }); continue; } if (one && (easy || c.ct === 'WDC')) { Object.assign(c, { code: (easy ? 'WSE24' : 'WSD24') + (H.wall + 18), h: c.h + 18, mods: mods(first), name: `Stacked ${easy ? 'easy-reach' : 'diagonal'} corner wall cabinet` }); c.full = [c.code, ...c.mods].join('-'); }
        else { const m = [...mods(first), ...(H.hi < 30 ? ['MH'] : [])]; add.push({ ...cab('WDC', (easy ? 'WER24' : 'WDC24') + Math.max(30, H.hi), 24, H.hi, 12, { ...at, mods: m }), corner: c.corner, ct: easy ? 'WER' : first === 'WG' ? 'WDG' : 'WDC', pid: c.id, hi: 1, ...own, ...(c.door ? { door: c.door } : {}), ...(c.hinge ? { hinge: c.hinge } : {}), name: `${easy ? 'Easy-reach' : 'Diagonal'} corner wall cabinet, second row` }); } continue; }
      if (one && c.fam === 'W' && c.d === 12 && !c.hood && !c.mods.length && c.w >= 12 && c.w <= 36) { const q = cab('WS', 'WS' + c.w + (H.wall + 18), c.w, H.wall + 18, 12, { x: c.x, y: c.y, fin: c.fin, mods: mods(first) }); for (const f of ['id', 'was', 'door', 'note', 'hinge', 'spot', 'added', 'el', 'er', 'own', 'light', 'under', 'xs']) if (c[f] !== undefined) q[f] = c[f]; q.base = c; a[a.indexOf(c)] = q; continue; }
      const d = c.kind === 'fridge' ? 24 : c.d, m = c.w > (H.hi < 30 ? d > 15 ? 39 : 36 : 42) ? 2 : 1, over = d > 15 ? 't' : 'u';
      for (let i = 0; i < m; i++) {
        const w = c.w / m, x = c.x + i * w; let q = build(first, w, d, x, c.fin); const id = `${k}h${n++}`, was = q.full, e = E[id] && E[id].was === was ? E[id] : null; if (e) used++;
        if (e && e.gone) { plan.gone.push({ id, name: q.name, w }); continue; } if (e && ['W', 'WG', 'WO'].includes(e.type)) q = build(e.type, w, d, x, c.fin); Object.assign(q, { id, was, over }, own); if (c.door) q.door = c.door; if (i === 0 && c.el) q.el = c.el; if (i === m - 1 && c.er) q.er = c.er;
        if (e) { if (e.door) q.door = e.door; if (e.fin) { delete q.own; if (typeof e.fin === 'object') q.own = e.fin; else q.fin = e.fin; } for (const f of ['hinge', 'note', 'el', 'er', 'light', 'xs']) if (e[f]) q[f] = e[f]; } add.push(q);
      }
    }
    a.push(...add); pair(a, plan);
  }
  plan.lost += top.length - used;
}
/* A second cabinet on top of one tall cabinet (Chris, 2026-12-31: "I need a 96\" cabinet and a 20\" cabinet on top of it"). edits[tall].up is its height.
   It is a cabinet of its own, id Ahs0 on tall cabinet At0, as wide and deep as the one it stands on, so its own changes sit under its own id. */
const UPH = [12, 15, 18, 24, 30, 36, 42], upId = id => id[0] + 'hs' + id.slice(2);
RB.stackRoom = (plan, c) => {                             // the tallest cabinet that can go on this one, or the reason none can
  if (level(c) !== 't' || c.corner || !isCab(c) || c.island) return { max: 0, why: '' }; const C = plan.room.ceiling, top = c.h, over = (plan.H || {}).hi && !c.up && Math.abs(top - plan.H.top) < .1; if (over) return { max: 0, why: 'The second row already goes over this cabinet. Its height is under Cabinet heights.' };
  const max = Math.floor((C - top) * 8 + .01) / 8; return max < 12 ? { max: 0, why: `A cabinet on top needs at least 12" above this one, and there ${max > 0 ? `is ${ft(max)}` : 'is no space'} up to the ceiling.` } : { max: Math.min(48, max), why: '' };
};
// the tall cabinets on a wall that have room for one on top: [id, the tallest it can be]
RB.stackable = (plan, wall) => (plan.walls[wall] || []).filter(c => c.id && !c.hi && level(c) === 't' && isCab(c) && !c.up).sort((p, q) => p.x - q.x).map(c => [c.id, RB.stackRoom(plan, c).max]).filter(q => q[1]);
// Split one tall cabinet into two with the same height in all: [lower, upper] pairs that suit its style
RB.splits = (plan, c) => { const t = typeOf(c), all = c.h + (c.up || 0), l = LIM[t]; if (!l || level(c) !== 't' || (plan.H || {}).hi) return []; return UPH.map(u => [Math.round((all - u) * 8) / 8, u]).filter(([h]) => h >= Math.max(66, l[0]) - .01 && h <= Math.min(108, l[1])); };
RB.UPH = UPH; RB.upId = upId;
const topCab = (t, w, h, d, x, y, fin) => {               // the nearest catalog wall cabinet that is at least this wide and tall
  let q = null; for (const H of UPH.filter(n => n >= h - .01)) { for (const W of range(9, 48).filter(n => n >= w - .01)) { for (const z of d > 18 ? ['-24', ''] : ['']) if (!q && RB.PAGE['W' + W + H + z]) q = [W, H, z]; if (q) break; } if (q) break; } if (!q) for (const H of [...UPH].reverse()) for (const W of range(9, 48).reverse()) if (!q && RB.PAGE['W' + W + H]) q = [W, H, ''];
  const c = cab('W', 'W' + q[0] + q[1] + q[2], w, h, d, { x, y, fin, mods: [...(({ WG: ['GP', 'FI'], WO: ['ND', 'FI'] })[t] || []), ...(Math.abs(q[0] - w) < .1 ? [] : ['MW']), ...(Math.abs(q[1] - h) < .1 ? [] : ['MH']), ...(d === (q[2] ? 24 : 12) ? [] : ['MD'])] }); if (Math.abs(q[1] - h) > .1) c.made = 1; if (d !== 12 && !q[2]) c.quote = 1; return c;
};
function onTop(plan) {
  const E = plan.spec.edits || {}; for (const [k, a] of Object.entries(plan.walls)) { const T = a.filter(c => c.id && (E[c.id] || {}).up && E[c.id].was === c.was); if (!T.length) continue; const F = a.filter(f => f.filler && !f.hi && !f.y && f.h > 60), add = [];
    for (const c of T) { const h = E[c.id].up, r = RB.stackRoom(plan, c); if (!r.max || h > r.max + .06) { plan.lost++; continue; } c.up = h; const id = upId(c.id), e = E[id] || {}, q = topCab(e.type, c.w, h, c.d, c.x, c.h, c.fin), one = c.fronts.filter(f => ['door', 'glass'].includes(f.t)).slice(-1)[0];
      Object.assign(q, { id, was: 'UP', hi: 1, over: 't', on: c.id, name: 'Cabinet on top of a tall cabinet' }, c.own && { own: c.own }, c.door && { door: c.door }, c.el && { el: c.el }, c.er && { er: c.er }); if (e.fin) { delete q.own; if (typeof e.fin === 'object') q.own = e.fin; else q.fin = e.fin; } for (const f of ['hinge', 'door', 'note', 'el', 'er', 'light', 'xs']) if (e[f]) q[f] = e[f]; if (one && Math.abs(one.w - c.w) < .5) q.hinge = q.hinge || one.hinge; add.push(q); }
    for (const f of F) { const by = q => q.x - f.x - f.w < .1 && f.x - q.x - q.w < .1, u = add.find(q => q.over && by(q)), t = u && a.find(c => c !== f && isCab(c) && level(c) === 't' && !c.up && by(c)); if (u && !t && Math.abs(f.h - u.y) < .1) { const n = f.w > 3.01 ? 'F696' : u.h > 30 ? 'F342' : 'F330'; add.push({ ...cab(n, n, f.w, u.h, f.d, { x: f.x, y: u.y, fin: f.fin }), filler: 1, hi: 1, ...(f.wedge && { wedge: f.wedge }), name: 'Filler, beside the cabinet on top' }); } }
    a.push(...add); if (add.length) { pair(a, plan); plan.stacked = 1; } }
}
/* Cabinets across the top of a window, or beside the cabinet on a tall one (Chris, 2027-01-01: "add a cabinet from the add on cabinet on the tall
   cabinet to go across the top of the window"). spec.rowUp[wall] = { x: about where, h, d, n, on }, 0 meaning "work it out". The row fills the open stretch
   around x. Beside a stacked cabinet (on) it keeps that one's top edge, so the crown runs on. Ids are Ahw0, Ahw1 and so on, with edits of their own. */
const isRow = id => /^.hw\d/.test(id);
RB.isRow = isRow;
const moreCrowns = plan => { const K = plan.crown, C = plan.room.ceiling; if (K && plan.stacked) K.more = [...new Set(Object.values(plan.walls).flat().filter(c => c.on || c.row).map(c => Math.round((c.y + c.h) * 1000) / 1000))].filter(b => Math.abs(b - K.base) > .1 && b + K.h <= C + .01).map(base => { const gap = C - base - K.h, up = !!plan.spec.crownUp && gap <= RISER + .01; return { base, y: up ? C - K.h : base, rise: up && gap > .1 ? gap : 0 }; }); };
RB.overRoom = (plan, wall, o = {}) => {                   // { y, h, d, x0, x1, max, n, most } for the row, or { why }
  const r = plan.room, a = plan.walls[wall], W = RB.WALLNAMES[wall] || 'angled wall', q = (r.wins || {})[wall], L = r[wall], C = r.ceiling; if (!a || !'ABC'.includes(wall) || r.pen === wall) return { why: 'There is no wall there to hang cabinets on.' };
  const ups = a.filter(c => c.on), near = ups.sort((p, s) => Math.abs(p.x + p.w / 2 - (o.x ?? 0)) - Math.abs(s.x + s.w / 2 - (o.x ?? 0)))[0], S = o.on === 0 ? null : near, wt = q ? q.y + q.h + q.mt : 0; if (!q && !S) return { why: `There is no window on the ${W}.` };
  const x = o.x ?? (q ? q.center : S.x + S.w / 2 < L / 2 ? S.x + S.w + 20 : S.x - 20), K = plan.crown ? plan.crown.h : plan.crownH || 0, lo = c => ['chimney', 'tv', 'fire', 'mirror', 'basin', 'seat'].includes(c.kind) ? c.x - (c.w || 0) / 2 : c.x, H = plan.H || {}, Cu = C - K;
  const fit = (top, y) => {                               // the open stretch nearest x between these two heights
    const B = a.filter(c => !c.row && !c.end && (c.w || 0) > .1).map(c => { const y1 = (c.y || 0) + (c.h || 36); return [lo(c), lo(c) + c.w, c.y || 0, y1 + (plan.crown && c.kind === 'cab' && Math.abs(y1 - plan.crown.base) < .1 && !c.up ? K : 0), c.kind === 'cab' || c.kind === 'fridge' ? 'cab' : 'x']; }).concat(plan.back ? [[plan.back.x, plan.back.x + plan.back.w, 0, plan.back.y1, 'x']] : []).filter(c => c[2] < top - .1 && c[3] > y + .1);
    const free = freeOf(plan, wall), bent = bentAt(r, wall), A = plan.walls.A, turn = { A: { l: 'B', r: 'C' }, B: { r: 'A' }, C: { l: 'A' } }[wall], far = (c, w, s) => { const LL = r[w], e = w === 'A' ? wall === 'B' ? c.x : LL - c.x - c.w : w === 'B' ? LL - c.x - c.w : c.x; void s; return e < 27; };
    const end = s => { if (bent.includes(s)) return [6, 'open']; const w = turn[s], z = w && w !== r.pen && plan.walls[w] && !(r.ang || '').includes(wall === 'B' ? 'l' : wall === 'C' ? 'r' : s) ? plan.walls[w].filter(c => !c.end && (c.kind === 'cab' || c.kind === 'fridge') && (c.y || 0) < top - .1 && (c.y || 0) + (c.h || 36) > y + .1 && far(c, w, s)) : []; const d = Math.max(0, ...z.map(c => c.corner && w === 'A' ? c.w : c.d + FACE)); return [d, free.includes(s) ? 'open' : 'wall']; };
    const [l0, lk] = end('l'), [r0, rk] = end('r'), out = []; let p = l0, pk = lk; for (const [b, e, , , t] of [...B.sort((m, n) => m[0] - n[0]), [L - r0, L, 0, 0, rk]]) { if (b - p > 1) out.push([p, b, pk, t]); if (e > p) { p = e; pk = t; } }
    const ok = out.filter(z => room(z) >= 12); return ok.sort((m, n) => gapTo(m, x) - gapTo(n, x))[0] || null;
  }, side = k => k === 'wall' ? 1.5 : k === 'cab' ? 0 : 1.5, room = z => z[1] - z[0] - side(z[2]) - side(z[3]), gapTo = (z, x) => x < z[0] ? z[0] - x : x > z[1] ? x - z[1] : 0, hits = z => q && z[0] < q.center + q.w / 2 + q.m && z[1] > q.center - q.w / 2 - q.m;
  const go = (top, y, max) => { const z = fit(top, y); return z && { y, h: top - y, x0: z[0], x1: z[1], lk: z[2], rk: z[3], room: room(z), max, top, win: !!hits(z), d: o.d || (S ? S.d : 12) }; }, E = (top, over) => Math.round((top - over) * 8) / 8, low = `The window on the ${W} ends ${inWords(wt)} above the floor${q && !q.bare ? ', with its casing' : ''}`;
  const none = { why: `The ${W} has no open stretch of 12" or more up there.` };
  if (S) { const top = S.y + S.h, want = o.h || S.h, z0 = go(top, top - Math.min(want, top - 54), 0); if (!z0) return none; if (!z0.win) { const m = Math.min(48, top - 54); return { ...z0, max: m }; }
    const m = Math.min(48, Math.floor((top - wt) * 8 + .01) / 8); if (m < 12) return { why: `${low}, and the cabinet on the tall one ends at ${inWords(top)}. That leaves ${m > 0 ? inWords(m) : 'nothing'}, and cabinets need at least 12". Make the window shorter or lower under Your room, or make the cabinet on top taller.`, most: m };
    return go(top, top - Math.min(want, m), m) || none; }
  const m = Math.min(48, Math.floor((Cu - wt) * 8 + .01) / 8); if (m < 12) return { why: `${low}, and the ceiling is at ${inWords(C)}. That leaves ${m > 0 ? inWords(m) : 'nothing'}${K ? ' under the crown' : ''}, and cabinets need at least 12". Make the window shorter or lower under Your room${K ? ', or pick no crown' : ''}.`, most: m };
  const roof = H.roof || H.top || 0, flush = roof - wt >= 12 && roof - wt <= 48 && roof <= C ? E(roof, wt) : 0, h = Math.min(m, o.h || flush || Math.max(12, ...UPH.filter(n => n <= Math.min(18, m)))), z = go(wt + h, wt, m); return z && z.win ? z : none;
};
RB.overSplit = (w, n) => {                                // standard widths, every 3 inches, as even as they come
  const T = Math.floor(w / 3 + .01), least = Math.ceil(T / 12), most = Math.max(least, Math.floor(T / 4)), k = Math.max(least, Math.min(most, n || (T * 3 <= 36 ? 1 : Math.max(2, Math.round(T * 3 / 32))))); return { l: Array.from({ length: k }, (_, i) => (Math.floor(T / k) + (i < T % k ? 1 : 0)) * 3), least, most };
};
function overRows(plan) {
  const O = plan.spec.rowUp || {}, E = plan.spec.edits || {}; plan.noOver = {}; for (const k of Object.keys(O)) {
    const a = plan.walls[k]; if (!a) continue; const z = RB.overRoom(plan, k, O[k]); if (z.why) { plan.noOver[k] = z.why; continue; }
    const { l } = RB.overSplit(z.room, O[k].n), sum = l.reduce((p, q) => p + q, 0), rest = z.x1 - z.x0 - sum, wl = z.lk === 'wall', wr = z.rk === 'wall', cl = z.lk === 'cab', cr = z.rk === 'cab', add = [];
    // what is left over goes to the wall as a filler, or stays open where no wall or cabinet is
    let fl = wl && wr ? rest / 2 : wl ? z.rk === 'x' || z.rk === 'open' ? 1.5 : rest : cl && (wr || !cr) ? 0 : cl && cr ? 0 : cr ? rest : 1.5, fr = rest - fl; const fill = (w, x) => { if (w < .3) return; const f = w > 3.01 ? 'F696' : z.h > 30 ? 'F342' : 'F330'; add.push({ ...cab(f, f, w, z.h, z.d, { x, y: z.y, fin: 'main' }), filler: 1, hi: 1, row: k, name: 'Filler, beside the cabinets above the window' }); };
    if (wl || cl) fill(fl, z.x0); if (wr || cr) fill(fr, z.x1 - fr); let x = z.x0 + fl;
    l.forEach((w, i) => { const id = `${k}hw${i}`, e = E[id] && E[id].was === 'OV' ? E[id] : {}, at = x; x += w; if (e.gone) { plan.gone.push({ id, name: 'Wall cabinet', w }); return; } const c = topCab(e.type, w, z.h, z.d, at, z.y, 'main'); Object.assign(c, { id, was: 'OV', hi: 1, row: k, over: z.d > 15 ? 't' : 'u', name: z.win ? 'Wall cabinet above the window' : 'Wall cabinet, high on the wall' }); const S = a.find(q => q.on); if (S && S.own) c.own = S.own; if (S) { c.fin = S.fin; if (S.door) c.door = S.door; } if (e.fin) { delete c.own; if (typeof e.fin === 'object') c.own = e.fin; else c.fin = e.fin; } for (const f of ['hinge', 'door', 'note', 'el', 'er', 'light', 'xs']) if (e[f]) c[f] = e[f]; add.push(c); });
    const own = add.find(c => c.id); if (!own) continue; for (const f of add) if (f.filler) { f.fin = own.fin; if (own.own) f.own = own.own; } a.push(...add); pair(a, plan); plan.stacked = 1;
  }
  moreCrowns(plan);
}
/* Chris, 2027-01-01: "Whenever a cabinet goes to a wall, there is always an L shaped filler": a face with 1/2" scribe and a 4" cleat on the cabinet's side.
   squeeze: before the visitor's own changes, a cabinet that fills a run right up to the wall is made 3" narrower. Then every gap of up to 6" at a wall gets its filler.
   lf says which side the wall is on; fillers without it stay flat. The Mozaik converter reads lf. */
const NOFILL = ['FS', 'WF', 'H', 'DTP', 'MAN', 'KD', 'VFS', 'VCT'];
function wallFillers(plan, squeeze) {
  const r = plan.room; plan.noFill = [];
  if (!squeeze) for (const a of Object.values(plan.walls)) for (const f of a.filter(q => q.lf)) if (!a.some(c => c !== f && !c.filler && !c.end && c.fam !== 'DTP' && c.kind !== 'sink' && Math.min((c.y || 0) + (c.h || 36), f.y + f.h) - Math.max(c.y || 0, f.y) > .1 && Math.abs(f.lf === 'l' ? c.x - f.x - f.w : c.x + (c.w || 0) - f.x) < .2)) a.splice(a.indexOf(f), 1);      // its cabinet was taken out or made narrower
  for (const [k, a] of Object.entries(plan.walls)) for (const s of ['l', 'r']) {
    const L = r[k], turn = { A: { l: 'B', r: 'C' }, B: { r: 'A' }, C: { l: 'A' } }[k]; if (!turn || turn[s] && plan.walls[turn[s]] && !(turn[s] === r.pen) || freeOf(plan, k).includes(s) || bentAt(r, k).includes(s)) continue;
    const l = s === 'l', gapOf = c => l ? c.x : L - c.x - c.w, body = c => c.kind === 'cab' && !c.filler && (!c.end || c.pad) && !(c.panel && !c.frs && !c.pad) && !NOFILL.includes(c.fam), y0 = c => c.y || 0, y1 = c => y0(c) + c.h;
    const low = a.filter(c => body(c) && gapOf(c) > -.1 && gapOf(c) < 6.1).sort((p, q) => gapOf(p) - gapOf(q));
    for (const c of low) {
      const over = f => Math.min(y1(f), y1(c)) - Math.max(y0(f), y0(c)) > .1; if (a.some(f => f !== c && ['cab', 'dw', 'wd', 'fridge', 'range'].includes(f.kind) && !f.filler && !f.end && gapOf(f) < gapOf(c) - .1 && (f.fam === 'DTP' || f.fam === 'MAN' ? false : over(f.h ? f : { ...f, h: 36 })))) continue;
      let g = gapOf(c); const has = a.filter(f => f.filler && gapOf(f) < .2 && over(f)); if (has.length) { for (const f of has) { f.lf = s; if (!c.panel) f.toe = c.toe; } continue; }
      if (g < .3 && squeeze && !c.panel && !c.corner && !c.hood) {      // no room: this cabinet, or the nearest plain one behind it, gives 3"
        const run = a.filter(q => q.kind !== 'sink' && q !== c && q.kind === 'cab' && !q.panel && !q.filler && (q.fam === 'KD' && y0(c) < 1 && c.h < 30 || Math.abs(y0(q) - y0(c)) < .1 && Math.abs(q.h - c.h) < 2)).sort((p, q) => gapOf(p) - gapOf(q)), line = [c, ...run]; let edge = 0; const go = [];
        for (const q of line) { if (Math.abs(gapOf(q) - edge) > .1) break; const kd = q.fam === 'KD', t = !kd && isCab(q) && !q.sinkCab && !q.basin && !q.hood && typeOf(q), n = kd ? q.w - 3 >= 24 && { ...cab('KD', code('KD', q.w - 3).code, q.w - 3, q.h, q.d, { x: q.x, y: q.y, fin: q.fin, mods: code('KD', q.w - 3).mods }) } : t && t !== 'BEV' && (q.w - 3 >= TYPES[t][2][0] ? swapIn(q, t, q.w - 3) : q.w === 12 && !q.y && ['2DB', '3DB', '4DB', 'B'].includes(t) ? swapIn(q, 'BFH', 9) : null); if (n) { if (q.kind !== 'cab') break; n.x = l ? q.x + 3 : q.x; if (q.slot) n.slot = q.slot; a.splice(a.indexOf(q), 1, n); for (const m of go) m.x += l ? 3 : -3; g = 3; break; } if (!kd && !isCab(q) || q.sinkCab || q.basin || q.hood || q.spot) break; go.push(q); edge += q.w; }
      }
      if (g < .2) { if (!plan.noFill.some(q => q[0] === k && q[1] === s)) plan.noFill.push([k, s, c]); continue; }
      const f = { ...filler(g, c.h, c.panel ? 24 : c.d, { x: l ? 0 : L - g, y: y0(c), fin: c.fin || 'main' }), lf: s, ...(c.own && { own: c.own }), ...(c.hi && { hi: 1 }) }; f.toe = c.panel ? 4 : c.toe; 
      for (const e of a.filter(f2 => (f2.end || f2.filler && !f2.wedge) && gapOf(f2) < g - .05 && over(f2))) a.splice(a.indexOf(e), 1); a.push(f);
    }
  }
}
// a thick end panel is made in one length up to 96"
/* Wood tops and vanity tops run over the fillers beside them, to the wall. A filler wider than 3" is cut from the 6" one. */
/* A run that stops at an angled wall has nothing square to put a filler against, and its side shows. So the filler there
   becomes a finished end, and the tops run out over it. */
function angledEnds(plan) {
  for (const [k, a] of Object.entries(plan.walls)) for (const e of angAt(plan.room, k)) {
    const L = plan.room[k], at = c => e === 'l' ? c.x : L - c.x - c.w, done = [], S = plan.spec;
    for (const c of a.filter(c => at(c) < .2 && at(c) > -.2 && (c.filler || c.kind === 'dw' || c.kind === 'cab' && !c.panel && !c.corner && !['FS', 'WF', 'H', 'DTP', 'MAN', 'KD'].includes(c.fam)))) {
      const y = c.y || 0, lv = c.h > 60 ? 't' : y > 40 ? 'u' : 'b', kind = (S.ends || {})[lv] || 'thick', W = RB.ENDS[kind][1], in_ = c.filler ? c.w : 0; if (c.filler) a.splice(a.indexOf(c), 1); if (!W) continue;
      const x = e === 'l' ? in_ - W : L - in_, p = { ...endPanel(kind, lv, c, c.d, y, c.h), x, side: e === 'l' ? -1 : 1 }; a.push(p); done.push(p);
      if (y + c.h < 40) for (const t of [...a.filter(t => t.fam === 'DTP' && Math.abs(t.y - y - c.h) < .1), ...(plan.top ? [plan.top] : [])]) if (e === 'l' && t.x < in_ + .1 && t.x > -.1) { t.w += t.x - x; t.x = x; } else if (e === 'r' && t.x + t.w > L - in_ - .1 && t.x + t.w < L + .1) t.w = x + W - t.x;
    }
  }
}
function overFillers(plan) {
  for (const [k, a] of Object.entries(plan.walls)) for (const c of a) { if (c.panel && c.x < -.05) { c.w += c.x; c.x = 0; } else if (c.panel && c.x + c.w > plan.room[k] + .05) c.w = plan.room[k] - c.x; if (!c.filler) continue; if (c.w > 3.01 && /^F(3B|396|342|330)$/.test(c.code)) { c.code = 'F696'; c.full = c.mods.length ? [c.code, ...c.mods].join('-') : c.code; }
    if (k !== 'A' || RB.kit(plan.room.group) || c.hi) continue; const y1 = (c.y || 0) + c.h, l = c.x < .1, L = plan.room.A; if (!l && c.x + c.w < L - .1) continue;
    for (const t of [...a.filter(t => t.fam === 'DTP' && Math.abs(t.y - y1) < .1), ...(plan.top && Math.abs(y1 - 34.5) < .1 ? [plan.top] : [])]) if (l && t.x > .1 && t.x < c.w + .1) { t.w += t.x; t.x = 0; } else if (!l && t.x + t.w < L - .1 && t.x + t.w > c.x - .1) t.w = L - t.x; }
}
/* Chris, 2027-01-01: "The wall filler should always have a 2" wide hardwood edge to cut 1/2" to scribe to the wall, leaving a 1-1/2" piece to match the
   finished legs." So every filler at a wall is 1-1/2" wide in the room. From the wall inward, the first cabinet that can be made to measure takes up the
   difference; what stands between moves along, at both heights where something tall moves. A width the visitor picked stays. */
const WALLF = 1.5, MADE = ['OC', 'OC3D', 'DOC', 'DOC2', 'TM', 'TM3D', 'BM', 'BMD', 'WM', 'BEV', 'TBV', 'BSP', 'WSP', 'BTD', 'BUP', 'BKB', 'BWP', 'BWPD', 'VH', 'VHD', 'BSD', 'WF'];
// the catalog lists some tall styles in few widths: for one made to measure, a plain tall cabinet closer to its size is the one to cut down
const codeW = s => +(s.match(/^\D*(\d{2})\d{2}/) || s.match(/^\d?\D+(\d{1,2})/) || [])[1] || 0;
const closest = (t, w, c) => { const q = TYPES[t][3](w, c); if (!q || !q.mods.includes('MW') || !['TFH', 'TO', 'TBL', 'TG'].includes(t)) return q; const H = (q.code.match(/^T\d{2}(\d{2})/) || [])[1], n = range(15, 48).find(n => n >= w - .01 && RB.PAGE['T' + n + H]); return n && n < codeW(q.code) ? { code: 'T' + n + H, mods: Math.abs(n - w) < .06 ? q.mods.filter(m => m !== 'MW') : q.mods } : q; };
// a cabinet made to measure is priced from the next size up, so none goes past the widest size listed in its family and height
const split = s => /^(T|TB|W|WL|WG|WO|WBL)\d{4}/.test(s) ? s.match(/^(\D+)(\d{2})(\d{2}.*)$/) : s.match(/^(.*\D)(\d{1,2})(|\D.*)$/);
// its code is the next listed size up from the width it is made to, which is how the shop prices it
function sizeUp(plan) { for (const a of Object.values(plan.walls)) for (const c of a) { if (c.kind !== 'cab' || c.panel || c.filler || c.corner || !c.mods.includes('MW') || ['DTP', 'MAN', 'FS', 'WF', 'H', 'BNH', 'KD'].includes(c.fam)) continue; const t = split(c.code); if (!t || c.w < +t[2] + .06) continue; for (let q = Math.ceil(c.w - .06); q <= 72; q++) if (RB.PAGE[t[1] + q + t[3]]) { c.code = t[1] + q + t[3]; if (Math.abs(q - c.w) < .06) c.mods = c.mods.filter(m => m !== 'MW'); c.full = [c.code, ...c.mods].join('-'); break; } } }
const LISTW = {}; const priced = (c, w) => { const t = split(c.code); if (!t) return true; const k = t[1] + '_' + t[3]; if (LISTW[k] === undefined) { LISTW[k] = 0; for (let q = 6; q <= 72; q++) if (RB.PAGE[t[1] + q + t[3]]) LISTW[k] = q; } return !LISTW[k] || w <= LISTW[k] + .01; };
function remake(c, w) {                                  // the same cabinet made to another width, with everything else kept
  if (c.w0 === undefined) c.w0 = c.w;
  const t = c.on || c.row || c.hi ? null : typeOf(c), q = t && swapIn(c, t, w), k = w / c.w; if (q && q.fronts.length === c.fronts.length) { c.code = closest(t, w, c).code; c.mods = [...q.mods, ...c.mods.filter(m => !q.mods.includes(m) && m !== 'MW')]; }
  else { const n = (c.code.match(/^\D+(\d{1,2})(?=\d{2}|$|\D)/) || [])[1]; if (!c.mods.includes('MW') && Math.abs(w - n) > .05) c.mods = [...c.mods, 'MW']; }
  c.fronts = c.fronts.map(f => ({ ...f, x: f.x * k, w: f.w * k })); c.w = w; c.full = c.mods.length ? [c.code, ...c.mods].join('-') : c.code;
}
function evenFillers(plan) {
  plan.oddFill = []; const E = plan.spec.edits || {}, R = plan.room, W = R.wins || {};
  for (const [k, a] of Object.entries(plan.walls)) for (const s of ['l', 'r']) {
    const L = R[k], l = s === 'l', near = c => l ? c.x : L - c.x - (c.w || 0), far = c => near(c) + (c.w || 0), y0 = c => c.y || 0, y1 = c => y0(c) + (c.h || (c.kind === 'hoodx' ? 30 : 36)), tall = c => y0(c) < 30 && y1(c) > 60;
    const solid = c => ['cab', 'dw', 'wd', 'fridge', 'range', 'otr', 'hoodx'].includes(c.kind) && c.w && !['DTP', 'MAN', 'KD'].includes(c.fam), all = a.filter(c => solid(c)), put = [];
    for (const q of plan.noFill.filter(q => q[0] === k && q[1] === s)) if (q[2] && a.includes(q[2]) && Math.abs(near(q[2])) < .2) { const c = q[2], f = { ...filler(WALLF, c.h, c.panel ? 24 : c.d, { x: l ? 0 : L, y: y0(c), fin: c.fin || 'main' }), lf: s, ...(c.own && { own: c.own }), ...(c.hi && { hi: 1 }), toe: c.panel ? 4 : c.toe }; f.w = 0; put.push([f, q]); }
    for (const [f, zero] of [...a.filter(c => c.lf === s && !c.wedge && near(c) < .2 && !(c.hi && !c.row)).map(f => [f, null]), ...put].sort((p, q) => tall(q[0]) - tall(p[0]) || p[0].y - q[0].y)) {
      const d = f.w - WALLF; if (Math.abs(d) < .02) continue;
      const row = f.row, pre = all.filter(c => c !== f && !(c.filler && near(c) < .2) && !!c.row === !!row && (row || !c.hi)), lvl = { b: pre.filter(c => y0(c) < 30), u: pre.filter(c => tall(c) || c.kind === 'fridge' || y0(c) >= 46) };
      const chain = g => { const o = []; let e = f.w; for (const c of [...lvl[g]].sort((p, q) => near(p) - near(q))) { if (near(c) > e + 1.7) return { o, end: near(c) - e, e }; o.push(c); e = Math.max(e, far(c)); } return { o, end: L - e, e, last: 1 }; };
      const picked = c => c.id && E[c.id] && E[c.id].w, free = c => pre.every(q => q === c || c.fam === 'FS' && q.fam === 'FS' && Math.abs(c.x - q.x) + Math.abs(c.w - q.w) < .1 || Math.min(far(q), far(c)) - Math.max(near(q), near(c)) < .3 || (y0(q) < 30) !== (y0(c) < 30));
      const winSink = plan.spec.spots && plan.spec.spots.sink && plan.spec.spots.sink.win, stuck = c => c.corner || c.lf || c.fam === 'WF' || c.sinkCab && winSink;
      // how well a cabinet can give or take d: the lower the better; Infinity not at all. Fillers and shelves inside a run come first, sinks and pullouts last
      const cost = (c, i) => { const w = c.w + d; if (!free(c) || c.corner || c.panel || c.kind !== 'cab') return Infinity; if (c.filler) return !c.wedge && !c.lf && w > .7 && w < 6.01 ? i - 3 : Infinity; if (c.fam === 'FS') return w >= 12 && w <= 72 ? i - 2 : Infinity; if (c.hood || picked(c) || c.added) return Infinity; if (d > 0 && !priced(c, w)) return Infinity; if (c.hi || c.row) return w >= 9 && w <= 48 ? i : Infinity;
        if (['VC', 'FSB', 'BSP', 'BTD', 'BUP', 'BKB', 'BWP', 'BWPD'].includes(c.fam)) return d > 0 && d < 3.1 || c.fam === 'VC' && d > -3.1 ? 30 + i : Infinity; const t = typeOf(c); if (!t || MADE.includes(t) || !TYPES[t]) return Infinity; const m = TYPES[t][2]; if (w < Math.min(m[0], Math.max(9, c.w - 1.6)) - .01 || w > m[1] + .01) return Infinity; return (c.mods.includes('MW') ? -5 : 0) + i + (c.sinkCab || c.basin ? 20 : 0) + (w > m[1] ? 10 : 0) + (codeW((closest(t, w, c) || { code: '' }).code) - w > 3.01 ? 8 : 0); };
      // the places where one height can take up the difference: { c, q cost, x how far the pieces before it reach }
      const places = g => { const ch = chain(g), o = []; for (let i = 0; i < ch.o.length && i < 14; i++) { const c = ch.o[i], q = cost(c, i); if (q < Infinity) o.push({ c, q, x: near(c), x1: far(c) }); if (stuck(c)) return o; }
        const w = W[k], wn = w ? (l ? w.center : L - w.center) - w.w / 2 - (w.m || 0) : 1e3; if ((d > 0 || ch.end > -d + .4) && ch.o.length < 15 && !(d < 0 && wn > ch.e - 1 && wn < ch.e - d)) o.push({ c: { open: 1, x: ch.e + .1 }, q: ch.o.length + 1, x: ch.e, x1: ch.e }); return o; };
      // something tall, and a range with what is over it, moves at both heights or not at all
      const lock = pre.filter(c => tall(c) || c.kind === 'fridge' || c.kind === 'range' || ['CB', 'RTB'].includes(c.fam) || c.kind === 'otr' || c.fam === 'H' || c.hood), none = { c: null, q: 0, x: 0, x1: 0 }, lo = !tall(f) && f.y >= 30, other = a.some(c => c !== f && c.lf === s && !c.hi && !!c.row === !!row && (y0(c) < 30) === lo);
      const PB = row || lo && other ? [none] : [...places('b'), ...(tall(f) || !lo ? [] : [none])], PU = row ? places('u') : !tall(f) && !lo && other ? [none] : [...places('u'), ...(tall(f) || lo ? [] : [none])]; let cuts = null, bq = Infinity;
      const rowAt = row ? 1e3 : Math.min(1e3, ...a.filter(c => c.row).map(near)) - .2;      // what touches the cabinets over a window stays there
      for (const p of PB) for (const q of PU) { if (q.x > rowAt || !(p.q + q.q < bq) || !p.c && !q.c) continue; if (lock.some(c => { const e = far(c) - .1, same = p.c === c && q.c === c; return !same && (p.c === c || q.c === c || p.x >= e !== q.x >= e); })) continue; cuts = { b: p.c, u: q.c }; bq = p.q + q.q; }
      if (!cuts) { if (!zero) plan.oddFill.push([k, s, f.w]); continue; }
      // shift and stretch. g(v) moves an edge, measured from this wall
      const fw = f.w, mk = c => c.open ? [c.x, c.x] : [near(c), far(c)], go = { b: cuts.b && mk(cuts.b), u: cuts.u && mk(cuts.u) }, g = (z, v) => v < fw - .05 || v < .05 && fw > .1 ? v : v <= z[0] + .05 ? v - d : v >= z[1] - .05 ? v : z[1] - (z[1] - v) * (z[1] - z[0] + d) / (z[1] - z[0]);
      const zoneOf = c => row ? c.row ? go.u : null : c.row ? null : y0(c) < 50 && !(c.h > 200) && go.b && (y0(c) < 46 || tall(c)) ? go.b : y0(c) >= 46 || tall(c) ? go.u : null, moved = new Set(), cut = new Set([cuts.b, cuts.u]);
      for (const c of [...a, ...(k === 'A' && plan.top && !a.includes(plan.top) ? [plan.top] : [])]) { if (c === f || c.w === undefined || c.filler && near(c) < .2 && !c.hi) continue; const z = zoneOf(c); if (!z) continue; const n0 = near(c), n1 = far(c), m0 = c.filler && c.hi && n0 < .2 ? n0 : g(z, n0), m1 = g(z, n1); if (Math.abs(m0 - n0) + Math.abs(m1 - n1) < .01) continue; const w = m1 - m0;
        if (Math.abs(w - c.w) > .01) { if (isCab(c) && c.fam !== 'FS' && c.fronts) remake(c, w); else { if (c.fronts) c.fronts = c.fronts.map(q => ({ ...q, x: q.x * w / c.w, w: q.w * w / c.w })); c.w = w; }; } c.x = l ? m0 : L - m1; moved.add(c); }
      for (const q of Object.values(plan.spots || {})) if (q && q.wall === k) { const v = l ? q.x : L - q.x, z = go.b || go.u; if (v > fw && v < z[0]) q.x -= l ? d : -d; }
      f.w = WALLF; f.x = l ? 0 : L - WALLF; f.code = f.h > 60 ? 'F396' : f.y >= 36 ? f.h > 30 ? 'F342' : 'F330' : 'F3B'; f.full = f.mods && f.mods.length ? [f.code, ...f.mods].join('-') : f.code; if (zero) { a.push(f); plan.noFill.splice(plan.noFill.indexOf(zero), 1); }
    }
    pair(a, plan);
  }
}
/* Chris, 2027-01-02: "the applied bottoms should go past the finish panels so you don't see the bottom of the panels"; over a microwave the bottom "goes all the
   way between the two cabinets adjacent, then the vertical panels butt into the piece". plan.bottoms lists each board: x, w, its underside y, h 3/4", box depth d.
   A panel cut in two by the board over the microwave has split: where the board starts and ends. The Mozaik converter reads both. */
/* Chris, 2027-01-02: "The right end should be a finished leg, not a filler, since it's open and there's no wall condition." room.open names the ends of the
   main wall with no wall at them. They are laid out like the others, then each filler there becomes the finished end. Beside a refrigerator its own leg does. */
function openEnds(plan) {
  const R = plan.room, a = plan.walls.A, E = plan.spec.ends || {}; if (!R.open || !a) return; plan.opened = R.open; for (const s of R.open) { const l = s === 'l', L = R.A;
    for (const f of a.filter(f => f.filler && !f.wedge && (l ? f.x : L - f.x - f.w) < .2)) { const e = l ? f.x + f.w : f.x, c = a.find(c => c !== f && c.kind === 'cab' && !c.filler && !['DTP', 'MAN', 'FS'].includes(c.fam) && Math.abs((l ? c.x : c.x + c.w) - e) < .1 && Math.min(c.y + c.h, f.y + f.h) - Math.max(c.y, f.y) > .5); a.splice(a.indexOf(f), 1); if (!c || c.end || c.frs) continue;
      const lv = f.h > 60 ? 't' : f.y >= 36 ? 'u' : 'b', own = l ? c.el : c.er, kind = own || E[lv] || 'thick'; if (kind === 'none') continue; const q = endPanel(kind, lv, c, c.d, f.y, f.h); Object.assign(q, { x: l ? e - q.w : e, side: l ? -1 : 1, ...(f.hi && { hi: 1 }) }); a.push(q); }
    plan.oddFill = plan.oddFill.filter(q => q[0] !== 'A' || q[1] !== s); plan.noFill = plan.noFill.filter(q => q[0] !== 'A' || q[1] !== s); }
}
function bottoms(plan) {
  plan.bottoms = []; const B = .75; if (!RB.kit(plan.room.group)) return;
  for (const [k, a] of Object.entries(plan.walls)) for (const c of a) {
    const ice = PAD && c.fam === 'WR' && a.some(f => f.kind === 'fridge' && c.x > f.x - 1 && c.x + c.w < f.x + f.w + 1); if (ice) c.ice = 1;      // over a refrigerator, always: "so you don't see the prefinished birch"
    if (c.kind !== 'cab' || c.panel || c.filler || !(c.abt || ice || plan.spec.lightUnder && c.y >= 50 && c.y < 60 && !c.hood && !['H', 'FS', 'WR', 'WF'].includes(c.fam))) continue;
    let x0 = c.x, x1 = c.x + c.w, n = 0; if (!c.abt && !ice) for (const f of a.filter(f => f.filler && !f.lf && !f.wedge && Math.abs(f.y - c.y) < .1)) { const on = x => a.some(p => p.pad && Math.abs(p.y - c.y) < .1 && Math.abs((x > f.x ? p.x : p.x + p.w) - x) < .1); if (Math.abs(f.x + f.w - x0) < .1 && on(f.x)) x0 = f.x; else if (Math.abs(f.x - x1) < .1 && on(f.x + f.w)) x1 = f.x + f.w; }      // a filler between the cabinet and a panel is covered too
    for (const p of a.filter(p => p.pad && !ice && (c.abt ? p.pad === 'otr' : true) && p.y < c.y + .1 && p.y + p.h > c.y + 1 && (c.abt || Math.abs(p.y - c.y) < .1))) { if (Math.abs(p.x + p.w - x0) < .1) { x0 = p.x; n++; } else if (Math.abs(p.x - x1) < .1) { x1 = p.x + p.w; n++; } else continue; if (c.abt) p.split = [c.y - B, c.y]; }
    c.bot = [x0 - c.x, x1 - x0]; c.botN = n; plan.bottoms.push({ wall: k, id: c.id, x: x0, w: x1 - x0, y: c.y - B, h: B, d: c.d, led: plan.spec.lightUnder && !c.abt && !ice ? 1 : 0, otr: c.abt ? 1 : 0, ...(ice && { fridge: 1 }), ...(c.corner && { corner: c.corner }) });
  }
}
function joinPanels(plan) {
  for (const a of Object.values(plan.walls)) for (const p of a.filter(c => c.pad)) for (const f of a.filter(c => c !== p && (c.filler || c.pad) && Math.min(c.y + c.h, p.y + p.h) - Math.max(c.y, p.y) > .5)) { if (!a.includes(p) || Math.min(f.x + f.w, p.x + p.w) - Math.max(f.x, p.x) < .05) continue;
    if (f.pad) { if (Math.abs(f.y - p.y) + Math.abs(f.h - p.h) < 1) a.splice(a.indexOf(f), 1); continue; } if (f.x + f.w / 2 < p.x + p.w / 2) f.w = p.x - f.x; else { f.w -= p.x + p.w - f.x; f.x = p.x + p.w; } if (f.w < .2) a.splice(a.indexOf(f), 1); }   // a filler ends where the panel starts
  for (const a of Object.values(plan.walls)) for (const p of a.filter(c => c.fam === 'PNL15' && !c.frs && !c.pad && c.y > 50)) { const q = a.find(c => c !== p && c.fam === 'PNL15' && !c.frs && Math.abs(c.x - p.x) < .1 && Math.abs(c.d - p.d) < .1 && Math.abs(c.y + c.h - p.y) < .1 && c.fin === p.fin && c.own === p.own); if (q && q.h + p.h <= 96.01) { q.h += p.h; a.splice(a.indexOf(p), 1); } }
}
/* A panel that stands between two cabinets on a toe kick is notched, so the toe kick runs on through it. */
function notches(plan) {
  for (const a of Object.values(plan.walls)) for (const p of a) {
    if (!p.panel || p.y) continue; const on = x => a.find(c => c !== p && (c.kind === 'cab' ? !c.panel && !c.y && c.toe && !c.legs && c.d > 10 : c.kind === 'dw' || c.kind === 'range') && (Math.abs(c.x - x) < .3 || Math.abs(c.x + c.w - x) < .3)), l = on(p.x), r = on(p.x + p.w);
    if (l && r && l !== r) p.notch = Math.min(l.d || 24, r.d || 24) - 3;
  }
}
/* Finished ends: wherever the side of a cabinet shows, it gets an end panel from the wall to the face of the doors.
   spec.ends picks the kind for base (b), wall (u) and tall (t) cabinets; el and er on one cabinet override it.
   A corner cabinet has a side on each of its two walls. */
const endPanel = (kind, lv, c, d, y0, h) => {
  const base = { panel: 1, end: kind, fin: c.fin || 'main', ...(c.own ? { own: c.own } : {}) }; if (kind === 'thick') return { ...cab('PNL15', 'PNL15', 1.5, h, d + FACE, { y: y0, toe: 0 }), ...base };
  const code = lv === 't' ? 'TEP96' : lv === 'u' ? 'WEP' + ([30, 36, 42].find(q => q >= h - .1) || 42) : 'BEP'; return { ...cab(code.replace(/\d+$/, ''), code, RB.ENDS[kind][1], h, d + FACE, { y: y0, toe: 0 }), name: { t: 'Tall end panel', u: 'Wall end panel', b: 'Base end panel' }[lv], ...base };
};
// a corner sink base takes the sink, so the sink on the wall goes and its cabinet becomes an ordinary one
function cornerSink(plan) {
  const E = plan.spec.edits || {}, k = (plan.walls.A || []).find(c => c.corner && c.fam === 'LS' && E[c.id] && E[c.id].was === c.was && E[c.id].type === 'DSB'); if (!k) return; plan.csink = k.corner;
  for (const a of Object.values(plan.walls)) for (const s of a.filter(c => c.kind === 'sink')) { const c = a.find(q => q.kind === 'cab' && !q.y && q.h < 36 && Math.abs(q.x - s.x) < .1); a.splice(a.indexOf(s), 1); if (c) { const w = c.w, n = swapIn({ ...c, mods: c.mods.filter(m => m !== 'MW') }, 'B', w); if (n) { delete n.sinkCab; n.well = 0; n.name = NAMES.B; a.splice(a.indexOf(c), 1, n); } } }
}
/* The thin panels. Beside a dishwasher, oven or microwave they are there from the start; where nothing stands on their outer side they become the finished end of the run.
   Then the 3/4" left beside a tall finished end gets a panel as tall and as deep as the cabinet there, and the tops reach over it. */
const PADS = { dw: '3/4" thick, beside the dishwasher', range: '3/4" thick, beside the range', otr: '3/4" thick, beside the microwave over the range', tall: '3/4" thick, between the cabinet and the tall end panel, so the door clears', deep: '3/4" thick, on the side that comes out past the next cabinet', knee: '3/4" thick, in the knee space' };
function padEnds(plan) {
  for (const [k, a] of Object.entries(plan.walls)) for (const p of a.filter(c => ['dw', 'range'].includes(c.pad))) {
    const x = p.side < 0 ? p.x : p.x + p.w, free = freeOf(plan, k), L = plan.room[k]; if (p.side < 0 ? x < 1.2 && !free.includes('l') : x > L - 1.2 && !free.includes('r')) continue;
    let gap = p.side < 0 ? x : L - x; for (const c of a) if (c !== p && !['sink', 'basin', 'seat'].includes(c.kind) && (c.y || 0) < 30 && c.fam !== 'DTP') { const g = p.side < 0 ? x - c.x - (c.w || 0) : c.x - x; if (g > -.3) gap = Math.min(gap, Math.max(0, g)); } if (gap < .74) continue;
    const kind = (plan.spec.ends || {}).b || 'thick'; if (['none', 'thin'].includes(kind)) continue; const q = endPanel(kind, 'b', p, p.d - FACE, 0, p.h); Object.assign(q, { x: p.side < 0 ? p.x + p.w - q.w : p.x, side: p.side }); a.splice(a.indexOf(p), 1, q);
  }
}
function spacers(plan) {
  if (PAD) for (const a of Object.values(plan.walls)) for (const t of a.filter(c => c.panel && !c.pad && !c.hi && !(c.y > 1))) for (const s of [-1, 1]) {
    const x = s < 0 ? t.x : t.x + t.w; for (const c of a.slice()) { if (c === t || t.h < 60 && t.h < c.h + 3 || (c.y || 0) > t.h - .5 || !(c.kind === 'cab' && (!c.panel || c.pad) && !['DTP', 'MAN', 'FS', 'WF', 'H', 'KD'].includes(c.fam))) continue; const g = s < 0 ? x - c.x - c.w : c.x - x; if (g < .3 || g > 1.1) continue; if (c.filler && c.w + g < 6.01) { c.w += g; if (s > 0) c.x -= g; continue; }
      if (a.some(q => q !== c && q.kind === 'cab' && q.fam !== 'DTP' && q.x < Math.max(x, x + s * g) - .1 && q.x + q.w > Math.min(x, x + s * g) + .1 && Math.min(q.y + q.h, c.y + c.h) - Math.max(q.y, c.y) > .1)) continue;
      if (t.frs && isCab(c) && c.h > 60 && !c.corner) { remake(c, c.w + g); if (s > 0) c.x -= g; continue; }      // no panel between a tall cabinet and the refrigerator's leg
      const lv = c.h > 60 ? 'TEP96' : c.y > 40 ? 'WEP' : 'BEP'; a.push({ ...pad(lv, s < 0 ? x - g : x, g, c.y, c.h, c.pad ? c.d - FACE : c.d, c.fin || 'main', 'tall', s), ...(c.own && { own: c.own }), ...(c.hi && { hi: 1 }) });
      const e = s < 0 ? c.x + c.w : c.x; for (const q of [...a.filter(q => q.fam === 'DTP'), ...(plan.top && !c.y && a === plan.walls.A ? [plan.top] : [])]) if (Math.abs(q.y - c.y - c.h) < .1 && Math.abs((s < 0 ? q.x + q.w : q.x) - e) < .1) { q.w += g; if (s > 0) q.x -= g; } }
  }
}
/* A cabinet deeper than the one it touches shows its bare side there: it gets a 3/4" finished panel. The room for it comes out of the filler at the wall, or else
   the cabinet beside it, or this one, is made that much narrower. */
function stickOut(plan) {
  if (PAD) for (const [k, a] of Object.entries(plan.walls)) for (const c0 of a.filter(c => c.kind === 'cab' && !c.panel && !c.filler && !c.corner && !c.wedge && !['DTP', 'MAN', 'FS', 'WF', 'H', 'KD', 'VFS', 'VCT'].includes(c.fam))) for (const s of [-1, 1]) { let c = a.includes(c0) ? c0 : a.find(q => q.id && q.id === c0.id); if (!c) continue;
    const x = s < 0 ? c.x : c.x + c.w, lap = q => Math.min((q.y || 0) + (q.h || 36), c.y + c.h) - Math.max(q.y || 0, c.y) > .5, face = q => q.d + (q.flush ? -.75 : q.panel ? -FACE : 0), by = a.filter(q => q !== c && q.kind === 'cab' && !['DTP', 'MAN', 'FS', 'WF', 'H', 'KD'].includes(q.fam) && lap(q) && Math.abs((s < 0 ? q.x + q.w : q.x) - x) < .1);
    if (!by.length || !by.some(q => face(q) < face(c) - .3) || by.some(q => q.corner)) continue; const P = .75, line = [c]; let f = null, e = x;
    for (let n; n = a.find(q => q !== c && !line.includes(q) && ['cab', 'dw', 'range', 'fridge'].includes(q.kind) && q.fam !== 'DTP' && Math.abs((q.y || 0) - c.y) < .1 && Math.abs((s < 0 ? q.x + q.w : q.x) - e) < .1);) { if (n.filler) { f = n; break; } if (n.corner) break; line.push(n); e = s < 0 ? n.x : n.x + n.w; }
    const lo = Math.min(x, f ? s < 0 ? f.x + f.w : f.x : x), hi = Math.max(x, f ? s < 0 ? f.x + f.w : f.x : x), ok = f && f.w >= P + .45 && !f.wedge && !a.some(q => q.added) && by.every(q => q === f || line.includes(q));
    if (ok) { const own = line.slice(1); for (const q of a) if (own.includes(q) || ['sink', 'cooktop', 'rangetop'].includes(q.kind) && q.x > lo - .1 && q.x + q.w < hi + .1) q.x += s * P; const ups = a.filter(t => t.filler && t.hi && !t.row && Math.abs(t.x - f.x) < .1 && Math.abs(t.w - f.w) < .1 && a.some(q => q.on && own.some(o => o.id === q.on) && Math.abs(q.y - t.y) < .1)); for (const t of [f, ...ups]) { t.w -= P; if (s > 0) t.x += P; }
      for (const t of a.filter(t => t.fam === 'DTP' && Math.abs(t.y - c.y - c.h) < 30)) { const l = t.x, r = t.x + t.w, mv = v => v > lo + .1 * (s > 0 ? 1 : -9) && v < hi + .1 * (s > 0 ? 9 : -1) ? v + s * P : v, l1 = s > 0 && Math.abs(l - x) < .1 ? l + P : mv(l), r1 = s < 0 && Math.abs(r - x) < .1 ? r - P : mv(r); t.x = l1; t.w = r1 - l1; } }
    else { const n = by.length === 1 && isCab(by[0]) && !by[0].sinkCab && !by[0].basin && by[0].w > 12 ? by[0] : c; if (n === c && (c.sinkCab || c.basin || c.w <= 9.75)) continue; const near = s < 0 ? n === c ? 'l' : 'r' : n === c ? 'r' : 'l';
      n.w -= P; if (near === 'l') n.x += P; for (const f1 of n.fronts) { const k0 = n.w / (n.w + P); f1.x *= k0; f1.w *= k0; } if (!n.mods.includes('MW')) n.mods.push('MW'); n.full = [n.code, ...n.mods].join('-');
      for (const t of a.filter(t => t.fam === 'DTP' && n !== c && Math.abs(t.y - n.y - n.h) < .1)) if (near === 'r' && Math.abs(t.x + t.w - n.x - n.w - P) < .1) t.w -= P; else if (near === 'l' && Math.abs(t.x - n.x + P) < .1) { t.x += P; t.w -= P; } }
    for (const t of a.filter(t => t.on)) { const b = a.find(q => q.id === t.on); if (!b) continue; t.x = b.x; if (Math.abs(t.w - b.w) > .05) { for (const f1 of t.fronts) { f1.x *= b.w / t.w; f1.w *= b.w / t.w; } t.w = b.w; if (!t.mods.includes('MW')) t.mods.push('MW'); t.full = [t.code, ...t.mods].join('-'); } }
    const X = ok || by[0].w !== undefined && a.includes(c) ? s < 0 ? c.x - P : c.x + c.w : x, lv = c.h > 60 ? 'TEP96' : c.y > 40 ? 'WEP' : 'BEP'; a.push({ ...pad(lv, X, P, c.y, c.h, c.d, c.fin, 'deep', s), ...(c.own && { own: c.own }), ...(c.hi && { hi: 1 }) });
    for (const t of a.filter(t => t.fam === 'DTP' && Math.abs(t.y - c.y - c.h) < .1)) if (s < 0 && Math.abs(t.x - X - P) < .1) { t.x -= P; t.w += P; } else if (s > 0 && Math.abs(t.x + t.w - X) < .1) t.w += P;
  }
}
// a top that comes out past what stands at its end is finished there. fe: 'l', 'r' or both
function topEnds(plan) {
  for (const [k, a] of Object.entries(plan.walls)) for (const t of [...a.filter(c => c.fam === 'DTP'), ...(k === 'A' && plan.top ? [plan.top] : [])]) { let fe = ''; for (const s of [-1, 1]) { const x = s < 0 ? t.x : t.x + t.w, L = plan.room[k], free = freeOf(plan, k); if (s < 0 ? x < .6 && !free.includes('l') : x > L - .6 && !free.includes('r')) continue;
      if (!a.some(q => q !== t && ['cab', 'fridge', 'chimney'].includes(q.kind) && (q.y || 0) < t.y + .5 && (q.y || 0) + q.h > t.y + 1 && q.d >= t.d - .1 && Math.abs((q.kind === 'chimney' ? q.x - s * q.w / 2 : s < 0 ? q.x + q.w : q.x) - x) < 1)) fe += s < 0 ? 'l' : 'r'; } if (fe) t.fe = fe; else delete t.fe; }
}
function finishedEnds(plan) {
  const S = plan.spec, lvOf = c => c.low ? 'b' : c.hi ? c.over || 'u' : level(c), SOLID = c => ['cab', 'range', 'dw', 'wd', 'fridge', 'otr', 'chimney', 'hoodx'].includes(c.kind) && !['DTP', 'MAN'].includes(c.fam), A = plan.walls.A || [];
  for (const [k, a] of Object.entries(plan.walls)) {
    const L = plan.room[k], free = freeOf(plan, k), lo = c => ['chimney', 'tv', 'fire', 'mirror', 'basin', 'seat'].includes(c.kind) ? c.x - (c.w || 0) / 2 : c.x, y0 = c => c.y || 0, y1 = c => y0(c) + (c.h || 36), solid = a.filter(SOLID);
    const body = solid.filter(c => (c.kind === 'cab' && c.fam !== 'FS' && c.fam !== 'WF' && !c.panel && !c.filler && !c.corner && !['H', 'KD', 'VCT', 'VFS'].includes(c.fam)) || c.kind === 'dw').sort((p, q) => y1(q) - y0(q) - y1(p) + y0(p)), sides = body.flatMap(c => [[c, -1, c.x], [c, 1, c.x + c.w]]);
    for (const c of A.filter(q => q.corner)) if (k === 'A') sides.push(c.corner === 'l' ? [c, 1, c.x + c.w] : [c, -1, c.x]); else if (k === (c.corner === 'l' ? 'B' : 'C')) sides.push(k === 'B' ? [c, -1, L - c.w + (c.ext || 0)] : [c, 1, c.w - (c.ext || 0)]);
    for (const [c, s, x] of sides) {
      if (!c.corner && (s < 0 ? x < 1.2 && !free.includes('l') : x > L - 1.2 && !free.includes('r'))) continue; let gap = s < 0 ? x : L - x, shut = false; if (!c.corner && ['B', 'C'].includes(k) && !(plan.room.ang || '').includes(k === 'B' ? 'l' : 'r') && (k === 'B') === s > 0) { gap -= c.y ? 24 : 36; if (gap < .3) continue; }     // the corner cabinet is there
      for (const n of solid) { if (n === c) continue; const e = s < 0 ? lo(n) + n.w : lo(n), g = (e - x) * s; if (g < -.3 || y0(n) >= y1(c) - .1 || y1(n) <= y0(c) + .1) continue; if (g < .3 && y0(n) <= y0(c) + .1 && y1(n) >= y1(c) - .1 && (n.d || 24) >= c.d - 1) shut = true; gap = Math.min(gap, Math.max(0, g)); }
      if (shut) continue; const lv = lvOf(c), kind = c[s < 0 ? 'el' : 'er'] || (S.ends || {})[lv] || 'thick', W = RB.ENDS[kind][1]; if (!c.corner && gap > .8) (c.showsAt = c.showsAt || {})[s < 0 ? 'l' : 'r'] = { gap, kind };
      if (!W || gap < W - .01) continue; const w = { ...endPanel(kind, lv, c, c.d, y0(c), y1(c) - y0(c)), x: s < 0 ? x - W : x, side: s }; a.push(w); solid.push(w);
      for (const t of a) if (t.fam === 'DTP' && Math.abs(t.y - y1(c)) < .1 && Math.abs((s < 0 ? t.x : t.x + t.w) - x) < .1) { t.w += W; if (s < 0) t.x -= W; }
      const T = plan.top; if (T && (c.y || 0) + c.h < 36) { if (s < 0 && Math.abs(T.x - x) < .1) { T.x -= W; T.w += W; } else if (s > 0 && Math.abs(T.x + T.w - x) < .1) T.w += W; }
    }
    // the panels beside the refrigerator always stay; the one that shows can match the doors
    if ((S.ends || {}).t === 'door') for (const c of a.filter(q => q.frs)) { const x = c.frs < 0 ? c.x : c.x + c.w, wallEnd = c.frs < 0 ? x < 1.2 && !free.includes('l') : x > L - 1.2 && !free.includes('r'), next = solid.some(n => n !== c && y0(n) < 1 && y1(n) > 60 && Math.abs((c.frs < 0 ? n.x + n.w : n.x) - x) < .3); if (!wallEnd && !next) { c.end = 'door'; c.side = c.frs; } }
    // where a finished end lengthened one top into the next, the shallower one stops at the other
    const tops = a.filter(t => t.fam === 'DTP' && t.top); for (const p of tops) for (const q of tops) { const o = p.x + p.w - q.x; if (p === q || p.x > q.x || Math.abs(p.y - q.y) > 1.4 || o < .05 || o > 3) continue; if (p.d > q.d) { q.x += o; q.w -= o; } else p.w -= o; }
  }
}
/* The line that crown (what = 'crown') or light rail ('rail') follows on a wall: around every step in depth,
   across the corner cabinet, and back to the wall at every end that shows. Returns runs of points
   [x, z, corner offset x, corner offset z, the cabinet it is on from here to the next point]. */
RB.trim = (plan, name, what, base) => {
  const K = base ? { base } : plan.crown, a = plan.walls[name], capped = c => plan.stacked && a.some(q => q.kind === 'cab' && Math.abs(q.y - c.y - c.h) < .1 && q.x < c.x + c.w - .5 && q.x + q.w > c.x + .5), L = plan.room[name], up = what === 'crown', free = freeOf(plan, name), cw = plan.walls.A.find(c => c.corner === (name === 'B' ? 'l' : 'r') && c.fam === 'WDC'), corner = plan.walls.A.some(c => c.corner && c.fam === 'WDC'), bend = cw && ['WER', 'WBC'].includes(cw.ct) ? 0 : .414; if (up && !K) return []; const bent = bentAt(plan.room, name), atBend = (x, d, s) => bent.includes(s) && Math.abs((s === 'l' ? x : L - x) - d * TAN) < .3, across = s => { const o = name === 'A' ? s === 'l' ? 'D' : 'E' : name === 'D' ? s === 'l' ? 'B' : 'A' : name === 'E' ? s === 'l' ? 'A' : 'C' : name === 'B' ? 'D' : 'E', e = s === 'l' ? 'r' : 'l', q = (plan.walls[o] || []).filter(c => c.wedge === e && on(c)); return q.length ? Math.min(...q.map(c => c.d + FACE)) : 0; };
  const on = c => c.kind === 'cab' && !['H', 'FS', 'WF', 'MAN', 'DTP'].includes(c.fam) && (up ? Math.abs(c.y + c.h - K.base) < .1 : c.y >= 50 && c.y < 60 && c.fam !== 'WR' && !c.hood) && !(up && capped(c)) || up && c.kind === 'fridge' && Math.abs(c.h - K.base) < .1;
  // does the other wall carry this line on from the corner cabinet?
  const joins = side => { const k = side === 'l' ? 'B' : 'C', x = side === 'l' ? plan.room.B - 24 : 24; return (plan.walls[k] || []).some(c => on(c) && Math.abs((side === 'l' ? c.x + c.w : c.x) - x) < .3); };
  const S = a.filter(on).sort((p, q) => p.x - q.x).map(c => ({ a: c.x, b: c.x + c.w, d: c.corner ? 12 + FACE : c.panel ? c.d : (c.kind === 'fridge' ? 24 : c.d) + FACE, c, k: c.corner })), chains = [];
  for (const s of S) { const q = chains[chains.length - 1]; if (q && s.a - q[q.length - 1].b < .3) q.push(s); else chains.push([s]); }
  const meets = x => ['B', 'C'].includes(name) && !(plan.room.ang || '').includes(name === 'B' ? 'l' : 'r') && corner && Math.abs(x - (name === 'B' ? L - 24 : 24)) < .3;
  const flue = x => a.some(c => c.kind === 'chimney' && Math.min(Math.abs(c.x - c.w / 2 - x), Math.abs(c.x + c.w / 2 - x)) < 1.2 && c.d > 13);      // the line stops against the side of a fireplace wall
  return chains.map(q => {
    const P = [], put = (x, z, c, m) => P.push({ x, z, c, m }), first = q[0], last = q[q.length - 1];
    if (first.k !== 'l') { if (atBend(first.a, first.d, 'l')) { const o = across('l'); if (o && o < first.d - .1) put(o * TAN, o, first.c); put(first.a, first.d, first.c, o && o < first.d - .1 ? null : [TAN, 1]); } else if (meets(first.a)) put(first.a, first.d, first.c, [bend, 1]); else if (first.a < 1.2 && !free.includes('l') || flue(first.a)) put(first.a, first.d, first.c, [0, 1]); else { put(first.a, 0, first.c, [-1, 0]); put(first.a, first.d, first.c); } }
    q.forEach((s, i) => { const p = q[i - 1]; if (p && (Math.abs(p.d - s.d) > .05 || p.c.fin !== s.c.fin || p.c.own !== s.c.own)) { put(s.a, p.d, p.d > s.d ? p.c : s.c); if (Math.abs(p.d - s.d) > .05) put(s.a, s.d, s.c); }
      if (s.k && ['WER', 'WBC'].includes(s.c.ct)) { const F = 12 + FACE, x = s.k === 'l' ? s.a + F : s.b - F, j = joins(s.k); if (s.k === 'l') { if (!j) put(s.a, 24, s.c, [0, 1]); put(x, 24, s.c, j ? [1, 0] : null); put(x, F, s.c); } else { put(x, F, s.c); put(x, 24, s.c, j ? [-1, 0] : null); if (!j) put(s.b, 24, s.c, [0, 1]); } }
      else if (s.k === 'l') { if (!joins('l')) put(s.a, 24, s.c, [0, 1]); put(s.a + 12 + FACE, 24, s.c, joins('l') ? [1, .414] : null); put(s.b, 12 + FACE, s.c); } else if (s.k === 'r') { put(s.a, 12 + FACE, s.c); put(s.b - 12 - FACE, 24, s.c, joins('r') ? [-1, .414] : null); if (!joins('r')) put(s.b, 24, s.c, [0, 1]); } });
    if (last.k !== 'r') { if (atBend(last.b, last.d, 'r')) { const o = across('r'), s = o && o < last.d - .1; put(last.b, last.d, last.c, s ? null : [-TAN, 1]); if (s) put(L - o * TAN, o, last.c); } else if (meets(last.b)) put(last.b, last.d, last.c, [-bend, 1]); else if (last.b > L - 1.2 && !free.includes('r') || flue(last.b)) put(last.b, last.d, last.c, [0, 1]); else { put(last.b, last.d, last.c); put(last.b, 0, last.c, [1, 0]); } }
    const O = P.filter((p, i) => { const n = P[i + 1]; return !n || Math.hypot(n.x - p.x, n.z - p.z) > .02 || (n.m = n.m || p.m, false); });
    return O.map((p, i) => { let m = p.m; if (!m) { const u = (e, f) => { const l = Math.hypot(f.x - e.x, f.z - e.z) || 1; return [-(f.z - e.z) / l, (f.x - e.x) / l]; }, n1 = i ? u(O[i - 1], p) : u(p, O[i + 1]), n2 = O[i + 1] ? u(p, O[i + 1]) : n1, k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; m = k < .01 ? n2 : [(n1[0] + n2[0]) / k, (n1[1] + n2[1]) / k]; } return [p.x, p.z, m[0], m[1], p.c]; });
  });
};
const trimLen = (plan, what) => Object.keys(plan.walls).reduce((s, k) => s + [0, ...(what === 'crown' ? plan.crown.more || [] : []).map(q => q.base)].flatMap(b => RB.trim(plan, k, what, b)).reduce((q, P) => q + P.reduce((l, p, i) => i ? l + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0), 0), 0);
/* The widths a cabinet had to choose from before the visitor changed its width. Picking one of them lays the wall out from there again, so a cabinet that was made
   smaller can always go back (Chris, 2026-12-31: "if I make it smaller then it doesn't let me click wider options again"). A width another change has taken since then is left out. */
RB.backWidths = (plan, id, widths, make) => { const f = (WL.get(plan) || {})[id], c = f && RB.canDo(plan, id), T = c && c.type && TYPES[c.type]; if (!T) return []; return range(T[2][0], T[2][1], c.c.fam === 'FS' ? 6 : 3).concat(c.c.w0 || []).filter(w => !widths.includes(w) && f(w) && !!RB.editCab(plan, id, { w }, make).plan); };
/* What can be done to a cabinet right now: the widths that work and where it can go. */
RB.canDo = (plan, id) => {
  const h = find(plan, id); if (!h) return null; if (h[0][h[1]].corner) { const c = h[0][h[1]], T = RB.typesFor(c), no = c.ct !== 'WBC' && T.includes('WBC') && (() => { const l = h[0].map(q => ({ ...q })), z = l[h[1]]; return !blindWall(plan, l, z); })(); return { c, type: typeOf(c), types: no ? T.filter(t => t !== 'WBC') : T, off: no ? [{ t: 'WBC', bad: 'needs 3" that the cabinet beside it cannot give' }] : [], widths: [c.w], left: false, right: false, remove: true, open: false, hinge: !['LS', 'WER', 'WDO', '3DC'].includes(typeOf(c)) }; } const [a, i] = h, c = a[i], t = typeOf(c.base || c), step = c.fam === 'FS' ? 6 : 3; if (c.hi) return { c, type: t, types: RB.typesFor(c), widths: [c.w], remove: true, open: false, hinge: c.fronts.length === 1 && c.fronts[0].t !== 'open' };
  const widths = t ? range(TYPES[t][2][0], c.slot ? Math.floor(c.slot[1] - c.slot[0] + .1) : TYPES[t][2][1], step).filter(w => w === c.w || resize(a, c, w)) : []; if (c.slot && !widths.includes(c.w)) widths.push(c.w);
  const mv = s => { const n = near(a, c, s); return !!n && !n.filler && isCab(n) && !n.sinkCab && !c.sinkCab && c.fam !== 'FS'; };
  const all = RB.typesAll(c.fam === 'BNH' && h ? { ...c, w: (c.took || []).reduce((s, q) => q.id === c.id ? q.w : s, c.w), h: c.h0 ?? c.h, d: c.d, h0: undefined, fam: 'BFH', mods: [] } : c), bl = RB.benchLengths(plan, c); if (c.fam === 'BNH') return { c, type: t, types: [...all.filter(q => !q.bad && !q.far).map(q => q.t), 'BNH'], off: [], widths: [c.w], bench: bl, left: false, right: false, remove: true, open: false, hinge: false };
  return { c, type: t, types: [...all.filter(q => !q.bad).map(q => q.t), ...(bl.length ? ['BNH'] : [])], off: all.filter(q => q.bad), bench: bl, widths: widths.sort((p, q) => p - q), left: mv(-1), right: mv(1), remove: !/^[IJ]/.test(id) && !c.sinkCab && !c.basin && !c.hood, open: c.fronts.some(f => f.t === 'open') && c.fam !== 'FS', hinge: c.fronts.filter(f => ['door', 'glass'].includes(f.t)).length > 0 && c.fronts.filter(f => ['door', 'glass'].includes(f.t)).every(f => Math.abs(f.w - c.w) < .5) };
};

/* A tall cabinet of the layout made wider or narrower (Chris, 2026-12-31: "I need one cabinet, not two tall cabinets"). The planner lays the wall out again:
   the base cabinets beside it give the room, or a plain tall cabinet next to it makes way, so two become one. { plan, id, why } */
const TWKEY = /^(pantry|broom|t\d)$/;
RB.wideTall = c => !!c && !c.added && !c.hi && !c.corner && level(c) === 't' && TWKEY.test(c.spot || '');
RB.tallOwn = (plan, k, make) => { if (!(plan.spec.tw || {})[k]) return 0; const tw = { ...plan.spec.tw }; delete tw[k]; const z = make({ ...plan.spec, tw, edits: {} }).spots[k]; return z ? z.w : 0; };        // the width the layout itself gives it
RB.tallWidth = (plan, id, w, make) => {
  const c = RB.canDo(plan, id).c, S = plan.spec, k = c.spot, T = typeOf(c), wall = plan.spots[k].wall, wins = plan.room.wins || {}, tw0 = { ...S.tw }, E = S.edits || {}, over = q => meetsWin(wins, wall, q.x, q.w), ts = Object.keys(plan.spots).filter(q => q !== k && TWKEY.test(q) && plan.spots[q].wall === wall).sort((p, q) => Math.abs(plan.spots[p].x - plan.spots[k].x) - Math.abs(plan.spots[q].x - plan.spots[k].x)).slice(0, 3), W = q => plan.spots[q].w, most = q => { const z = (plan.walls[wall] || []).find(x => x.spot === q); return z ? TYPES[typeOf(z)][2][1] : 0; }, least = q => { const z = (plan.walls[wall] || []).find(x => x.spot === q); return z ? Math.max(18, TYPES[typeOf(z)][2][0]) : 99; };
  const own0 = RB.tallOwn(plan, k, make), tries = [[{ [k]: w }]]; if (own0 && Math.abs(own0 - w) < .1) tries.unshift([{ [k]: undefined }]); if (w > c.w) { for (const o of ts) { const r = W(k) + W(o) - w; if (r >= least(o)) tries.push([{ [k]: w, [o]: r }]); if (r < 0 || r >= least(o)) continue; if (r > 6) for (const q of ts) if (q !== o && W(q) + r <= most(q)) tries.push([{ [k]: w, [o]: 0, [q]: W(q) + r }, o]); if (r <= 6) tries.push([{ [k]: w, [o]: 0 }, o]); }
    let need = w - W(k); const t = { [k]: w }; for (const o of ts) { const g = Math.min(need, Math.max(0, W(o) - least(o))); if (g > 0) { t[o] = W(o) - g; need -= g; } } if (need < .1) tries.push([t]); for (const o of ts) if (W(k) + W(o) - w > 6) tries.push([{ [k]: w, [o]: 0 }, o]); } if (w < c.w) for (const o of ts) if (W(o) + c.w - w <= most(o)) tries.push([{ [k]: w, [o]: W(o) + c.w - w }]);
  const slit = p => { const a = (p.walls[wall] || []).filter(q => q.kind === 'cab' && !q.y && !q.panel && !q.filler).sort((x, y) => x.x - y.x); return a.filter((q, i) => a[i - 1] && a[i + 1] && q.w < 15 && q.h < 40 && a[i - 1].h > 60 && a[i + 1].h > 60).length; }, slit0 = slit(plan);        // a narrow counter squeezed between two tall cabinets: only when nothing else works
  let win = 0, spare = null; const had = (plan.walls[wall] || []).some(q => q.kind === 'cab' && !q.y && q.h > 60 && over(q)); const gap = (p, low) => Math.max(0, ...(p.walls[wall] || []).filter(f => f.filler && !f.y && f.h > 60 === !low).map(f => f.w));
  for (const [t, less] of tries) {
    const tw = { ...tw0, ...t }; if (!tw[k]) delete tw[k]; const sp = { ...S.spots }; if (less) delete sp[less]; const s = { ...S, tw, spots: sp }, n = make({ ...s, edits: {} }), z = n.spots[k], a = n.walls[wall] || [], m = a.find(q => q.spot === k && q.id);
    if (!z || !m || z.wall !== wall || Math.abs(m.w - w) > .1 || n.errors.length > plan.errors.length || n.unspot.length > plan.unspot.length || Object.keys(plan.spots).some(q => q !== less && !n.spots[q]) || gap(n) > Math.max(6.1, gap(plan)) || gap(n, 1) > Math.max(3.1, gap(plan, 1))) continue; if (over(m) && !had && tw[k]) { win = 1; continue; }
    const { [id]: _, ...rest } = E, e = RB.keepEdits({ ...plan, spec: { ...S, edits: rest } }, { ...s, edits: {} }), own = E[id] && { ...E[id], was: m.was } || { was: m.was }; delete own.w; if (typeOf(m) !== T) own.type = T; else delete own.type; if (own.up && E[upId(id)]) e[upId(m.id)] = E[upId(id)]; delete e[m.id]; if (Object.keys(own).length > 1) e[m.id] = own;
    const f = make({ ...s, edits: e }), y = RB.canDo(f, m.id); if (!y || y.c.spot !== k || y.type !== T || Math.abs(y.c.w - w) > .1 || f.errors.length > plan.errors.length || (y.c.up || 0) !== (c.up || 0)) continue;
    const got = { plan: f, id: m.id, why: less ? 'The tall cabinet beside it made way, so this is one wide cabinet now. Undo brings the other one back.' : '' }; if (slit(n) <= slit0 && Math.abs(m.x + m.w / 2 - c.x - c.w / 2) < 30) return got; spare = spare || got;
  }
  return spare || { plan: null, win, why: win ? `At ${ft(w)} wide it would cover the window.` : 'There is not enough room on this wall for that width.' };
};
// the widest one that fits, looked for downwards from w; 0 when a second was not enough to find it
const widestTall = (plan, id, w, make) => { const t0 = Date.now(), c = RB.canDo(plan, id).c; for (let n = Math.ceil(w / 3 - .01) * 3 - 3; n > c.w; n -= 3) { if (Date.now() - t0 > 450) return 0; if (RB.tallWidth(plan, id, n, make).plan) return n; } return c.w; };
/* One change to one cabinet: { plan, why }, or no plan and the reason. A change saved for an earlier layout can sit under the
   same id (its `was` differs), or an earlier choice can block the new one, so a pick that does not take effect is tried again without them. */
RB.editCab = (plan, id, q, make) => {
  // the cabinet on top of a tall one: its height, and whether it is there, belong to the one under it
  if (id.slice(1, 3) === 'hs' && q && (q.h || q.gone)) { const c = RB.canDo(plan, id); return c ? RB.editCab(plan, c.c.on, { up: q.gone ? 0 : q.h }, make) : { plan: null, why: '' }; }
  // the row above a window: its height and depth are one choice for the whole row
  if (isRow(id) && q && (q.h !== undefined || q.d !== undefined)) { const k = id[0], o = { ...(plan.spec.rowUp || {})[k], ...(q.h !== undefined && { h: q.h }), ...(q.d !== undefined && { d: q.d }) }, r = RB.overRoom(plan, k, o); if (q.h && !r.why && q.h > r.max + .06 || q.h && q.h < 12) return { plan: null, why: `These cabinets can be 12" to ${ft(r.max || 48)} tall here.` }; if (q.d && (q.d < 9 || q.d > 30)) return { plan: null, why: 'These cabinets can be 9" to 30" deep.' }; if (r.why) return { plan: null, why: r.why }; return { plan: make({ ...plan.spec, rowUp: { ...plan.spec.rowUp, [k]: o } }), why: '' }; }
  if (q && q.up) { const c = RB.canDo(plan, id), h = q.h ? q.h : q.h === 0 ? c.c.h0 : 0, r = c && RB.stackRoom(plan, h ? { ...c.c, h } : c.c); if (!r || !r.max) return { plan: null, why: r ? r.why : '' }; if (q.up < 12 || q.up > r.max + .06) return { plan: null, why: `The cabinet on top can be 12" to ${ft(r.max)} tall here.` }; }
  // a bench: as long as the row of cabinets it stands in. Going back to another style gives the cabinets back
  { const c0 = RB.canDo(plan, id); if (c0 && q && q.type === 'BNH' && !(c0.bench || []).length) return { plan: null, why: 'A bench needs at least 24" of base cabinets side by side, with no sink, appliance or corner in between.' }; if (c0 && q && q.type === 'BNH' && c0.type !== 'BNH') q = { h: 0, d: 0, ...(!c0.c.added && { move: 0, w: c0.bench[c0.bench.length - 1] }), ...q }; else if (c0 && q && q.type && q.type !== 'BNH' && c0.type === 'BNH') q = { h: 0, w: 0, seat: 0, ...q }; }
  if (q && q.type) { if (['WF', 'BEV', 'BM', 'BMD'].includes(q.type)) q = { h: 0, ...(q.type[1] === 'M' ? {} : { d: 0 }), ...q }; else if (['WM', 'TBV'].includes(q.type)) q = { d: 0, ...q }; }
  const all = plan.spec.edits || {}, c = RB.canDo(plan, id), was = c && c.c.was, live = Object.fromEntries(Object.entries(all).filter(([k, e]) => { const o = RB.canDo(plan, k); return o ? o.c.was === e.was : e.gone && (plan.gone || []).some(g => g.id === k); }));
  let upt = ''; if (q && q.upt) { ({ upt, ...q } = q); }
  const put = (from, own) => { const e = { ...from }; delete e[id]; if (upt) e[upId(id)] = { was: 'UP', type: upt }; if (q) { const o = { was: (own || {}).was || was, ...own, ...q }; if (q.gone === 0) delete o.gone; for (const k of ['note', 'dy', 'move', 'h', 'd', 'w', 'seat', 'up']) if (!o[k]) delete o[k]; if (Object.keys(o).length > 1 && o.was) e[id] = o; } return e; };
  const mine = live[id] && { ...live[id] }, fresh = mine && { ...mine }; if (fresh) for (const k of ['type', 'w', 'move']) delete fresh[k];
  const good = n => { if (n.errors.length > plan.errors.length || n.lost > plan.lost) return false; if (q && q.up && !((RB.canDo(n, id) || { c: {} }).c.up === q.up)) return false; if (!q || !(q.type || q.w || q.h !== undefined || q.d !== undefined)) return true; const z = RB.canDo(n, id); return !!z && (q.type || !c || z.type === c.type) && (!q.type || z.type === q.type) && (!q.w || Math.abs(z.c.w - q.w) < .1) && (!q.h || Math.abs(z.c.h - q.h) < .1) && (!q.d || Math.abs(z.c.d - q.d) < .1); };
  const go = e => { const n = make({ ...plan.spec, edits: e }); return good(n) ? n : null; };
  const T = c && !c.c.corner && !c.c.hi && c.type, H = q && (q.h || (q.h === 0 ? c && c.c.h0 : 0)) || c && c.c.h, D = q && (q.d || (q.d === 0 ? c && c.c.d0 : 0)) || c && c.c.d;
  if (T && T !== 'BNH' && q && q.w && !q.type && (q.w < TYPES[T][2][0] || q.w > TYPES[T][2][1])) return { plan: null, why: `${TYPES[T][0]} can be ${ft(TYPES[T][2][0])} to ${ft(TYPES[T][2][1])} wide.${TYPES[T][1] === 't' && q.w > TYPES[T][2][1] && q.w <= 48 ? ' For a wider one, swap it for full-height doors first.' : ''}` };
  if (T && q && !q.type && (q.h !== undefined || q.d !== undefined) && RB.sizeBad(T, H, D)) {
    const z = RB.sizes(plan, c.c), into = (v, r) => !v || !r || v >= r[0] - .06 && v <= r[1] + .06, in_ = into(q.h, z.h) && into(q.d, z.d), can = RB.typesAll(c.c).filter(o => LIM[o.t] && !RB.sizeBad(o.t, H, D)).map(o => o.t), order = [...(NEXT[T] || []), 'BFH', 'BO', 'DBFH', 'VBFH', '1DB', '1DBO', 'W', 'WO', 'T', 'TO'].filter((t, i, l) => t !== T && can.includes(t) && l.indexOf(t) === i);
    if (in_) for (const t of order) { const o = { ...q, type: t }, m = make({ ...plan.spec, edits: (() => { const e = { ...live }, w = { was, ...mine, ...o }; for (const k of ['h', 'd']) if (!w[k]) delete w[k]; e[id] = w; return e; })() }), y = RB.canDo(m, id); if (m.errors.length <= plan.errors.length && m.lost <= plan.lost && y && y.type === t && Math.abs(y.c.h - H) < .1 && Math.abs(y.c.d - (q.d ? D : ownDeep(t, { ...c.c, d: D }))) < .1) return { plan: m, why: `${TYPES[T][0]} needs to be ${RB.sizeBad(T, H, D)}, so this cabinet is now "${TYPES[t][0].toLowerCase()}", the closest style that fits. Undo brings the old one back.` }; }
    if (in_) return { plan: null, why: `${TYPES[T][0]} needs to be ${RB.sizeBad(T, H, D)}.` };
  }
  if (T && q && q.type) { const b = (c.off || []).find(o => o.t === q.type); if (b) return { plan: null, why: `${TYPES[q.type][0]} ${/^needs/.test(b.bad) ? b.bad : 'needs to be ' + b.bad}.` }; }
  if (T && q && q.w && !q.type && RB.wideTall(c.c)) { const r = RB.tallWidth(plan, id, q.w, make); if (r.plan) return r; const m = q.w > c.c.w ? widestTall(plan, id, q.w, make) : 0; return { plan: null, why: `${r.why}${m ? m > c.c.w ? ` The widest that fits here is ${ft(m)}.` : ' It is as wide as it can be here.' : ''}` }; }
  if (!q && c && RB.wideTall(c.c) && (plan.spec.tw || {})[c.c.spot]) { const tw = { ...plan.spec.tw }; delete tw[c.c.spot]; const back = { ...tw }; for (const k in back) if (!back[k]) delete back[k];
    for (const t of [back, tw]) { const s = { ...plan.spec, tw: t, edits: {} }, z = make(s), m = Object.values(z.walls).flat().find(q => q.spot === c.c.spot && q.id); if (!m || z.errors.length > plan.errors.length) continue; const e = RB.keepEdits(plan, s); delete e[m.id]; const n = make({ ...s, edits: e }); if (n.errors.length <= plan.errors.length && n.lost <= plan.lost) return { plan: n, id: m.id, why: '' }; } }
  let n = go(put(all, mine)) || go(put(live, mine)) || go(put(live, fresh)); if (n) return { plan: n, why: '' };
  if (q && (q.type || q.w)) for (const k of Object.keys(live).filter(k => k !== id && k.slice(0, 2) === id.slice(0, 2)).reverse()) { const e = { ...live }; delete e[k]; n = go(put(e, mine)) || go(put(e, fresh)); if (n) return { plan: n, why: 'To make room, a cabinet on the same wall went back to how it was. Undo brings your change back.' }; }
  if (q && (q.h || q.d) && c) { const z = RB.sizes(plan, c.c), k = q.h ? 'h' : 'd', l = z[k], n = v => String(Math.round(v * 100) / 100); return { plan: null, why: l ? `This cabinet can be ${n(l[0])} to ${n(l[1])} inches ${q.h ? 'tall' : 'deep'} here.` : z.why || z.hwhy || 'This cabinet comes in one size.' }; }
  return { plan: null, why: 'That does not fit here, because the cabinets beside it have no room to give.' };
};

// a few things that follow from the finished layout: glass doors, appliance fronts and lights
function finish(plan) {
  const S = plan.spec, P = S.panels || [];
  for (const [, a] of lists(plan)) for (const c of a) if (c.kind === 'cab') {
    if ((c.door || S.door) === 7 && (c.own || S[c.fin === 'accent' ? 'accent' : 'finish']).kind !== 'panel' && !c.corner && !c.hood) { let g = 0; c.fronts.forEach(f => { if (f.t === 'door' && f.up) { f.t = 'glass'; g = 1; } }); if (g && !c.mods.includes('GP')) { c.mods = ['GP', 'FI', ...c.mods.filter(m => m !== 'FI')]; c.full = [c.code, ...c.mods].join('-'); } }
    c.fronts.forEach(f => { if (f.t === 'oven') f.pan = P.includes('oven'); });
  }
}
// contiguous wall cabinets, base fronts and shelves, for lights and light rail: [wall, from, to, depth, height]
RB.runs = (plan, what) => {
  const out = []; for (const [k, a] of lists(plan)) { if (k === 'I' || k === 'J') { if (what !== 'toe') continue; } const ok = what === 'toe' ? c => (c.kind === 'cab' && !c.y && (c.notch || c.toe && !c.panel && !c.legs && c.d > 10)) || c.kind === 'dw' : what === 'above' ? c => c.kind === 'cab' && c.y + c.h > (plan.H.hi ? plan.H.roof - .1 : 80) && c.y >= 50 && c.fam !== 'FS' && c.fam !== 'WF' && c.fam !== 'H' : c => c.kind === 'cab' && c.y >= 50 && c.y < 60 && !['H', 'FS', 'WR'].includes(c.fam) && !c.hood && !c.filler;
    for (const c of a.filter(ok).sort((p, q) => p.x - q.x)) { const q = out[out.length - 1]; if (q && q[0] === k && Math.abs(q[2] - c.x) < .3 && Math.abs(q[4] - (what === 'above' ? c.y + c.h : c.y)) < .3) { q[2] = c.x + c.w; q[3] = Math.max(q[3], c.d); } else out.push([k, c.x, c.x + c.w, c.d, what === 'above' ? c.y + c.h : c.y]); } } return out;
};
/* The toe kick skin of one wall, 'I' (island) or 'J' (its back): runs of { pts: [x, z, the cabinet it passes], h, like: the cabinet whose color it has }.
   It turns with a corner cabinet, and at an angled wall it stops on the bisector, where the next wall's piece meets it. */
RB.skin = (plan, name) => {
  const SK = 2.8, L = plan.room[name], bent = RB.bentAt(plan.room, name) || '', on = c => c.kind === 'dw' || c.kind === 'cab' && !c.y && (c.notch || c.toe && !c.panel && !c.legs && c.d > 10 && c.fam !== 'KD'), color = a => { const w = {}; for (const c of a) if (c.kind === 'cab' && !c.filler && !c.panel) { const k = JSON.stringify(c.own || c.fin); (w[k] = w[k] || { c, n: 0 }).n += c.w; } return (Object.values(w).sort((p, q) => q.n - p.n)[0] || {}).c; };
  const isl = name === 'I' || name === 'J', a = ((isl ? plan.island && (name === 'I' ? plan.island.items : plan.island.back) : plan.walls[name]) || []).filter(on).sort((p, q) => p.x - q.x), out = [], low = c => c.h < 40, room = isl ? a : Object.values(plan.walls).flat().filter(on);
  const runs = []; for (const c of a) { const r = runs[runs.length - 1], e = r && r[r.length - 1]; if (e && c.x - e.x - e.w < .4) r.push(c); else runs.push([c]); }
  for (const r of runs) {
    const f = r[0], l = r[r.length - 1], z = c => c.notch ? c.notch + 3 - SK : (c.kind === 'dw' ? 24 : c.d) - SK, pts = []; let turn = 0;
    if (f.corner === 'l') { turn = 1; pts.push([z(f), f.w - (f.ext || 0), f]); if (RB.square(f)) pts.push([z(f), z(f), f]); else pts.push([f.w - (f.ext || 0), z(f), f]); }
    else if (f.wedge === 'l' && bent.includes('l')) { turn = 1; pts.push([z(f) * TAN, z(f), f]); }
    else { turn = !isl && Math.abs(f.x - 36) < .3 && name === 'C' && plan.walls.A.some(c => c.corner === 'r' && on(c)); pts.push([f.x, z(f) - .2, f], [f.x, z(f), f]); }
    r.forEach((c, i) => {
      if (Math.abs(pts[pts.length - 1][1] - z(c)) > .01) pts.push([pts[pts.length - 1][0], z(c), c]);
      if (c.corner === 'r') { turn = 1; const w = c.w - (c.ext || 0); pts.push(RB.square(c) ? [L - z(c), z(c), c] : [L - w, z(c), c], [L - z(c), w, c]); return; }
      if (c === l && c.wedge === 'r' && bent.includes('r')) { turn = 1; pts.push([L - z(c) * TAN, z(c), c]); return; }
      pts.push([r[i + 1] ? r[i + 1].x : c.x + c.w, z(c), c]); if (c === l) { if (name === 'B' && Math.abs(L - c.x - c.w - 36) < .3 && plan.walls.A.some(q => q.corner === 'l' && on(q))) turn = 1; pts.push([c.x + c.w, z(c) - .2, c]); }
    });
    // one color: that of the base cabinets in the room, also on tall cabinets that stand in a run with them or join them around a corner
    out.push({ pts, at: Math.max(0, f.x), h: 4, like: color(turn || r.some(low) ? room.filter(low).length ? room.filter(low) : room : r) });
  }
  return out;
};
// a corner base with a square inside corner; the others have a front on the angle
RB.square = c => /^BB/.test(c.ct || '') || ['LS', '3DC'].includes(c.ct);
const sqft = n => `${Math.round(n / 14.4) / 10} square feet in all`;
function inLights(S, all, add) {                             // lights inside cabinets and on floating shelves
  const ft = n => `${Math.round(n / 1.2) / 10} ft in all, estimated`, L = all.filter(c => c.lit), strip = L.filter(c => c.lit !== 'puck'), puck = L.filter(c => c.lit === 'puck'), sh = all.filter(c => c.fam === 'FS' || c.fam === 'WF'), len = sh.reduce((s, c) => s + c.w * (c.fam === 'WF' ? c.shelfN || 2 : 1), 0);
  if (strip.length) add('LED24', 1, 'LED strip and driver, inside cabinets', { note: `${ft(strip.reduce((s, c) => { const f = (c.fronts || []).find(q => q.t === 'open'), h = c.corner ? c.h : c.h - (c.toe || 0), n = f && f.n !== undefined ? f.n : Math.max(1, Math.round(h / 13) - 1); return s + (c.lit === 'sides' ? 2 * h : c.w * (n + 1)); }, 0))}, in ${strip.length} cabinet${strip.length > 1 ? 's' : ''}` });
  if (puck.length) add('PUCK', puck.reduce((s, c) => s + RB.pucks(c.w), 0), 'Puck light, in the tops of cabinets', { note: 'by quote' });
  const k = ['shelfUp', 'shelfDown', 'shelfBack'].filter(q => S[q]); if (len && k.length) add('LED24', 1, 'LED strip and driver, on floating shelves', { note: `${ft(len * k.length)}; ${k.map(q => ({ shelfUp: 'up', shelfDown: 'down', shelfBack: 'from behind' })[q]).join(', ')}` });
  if (len && S.shelfPuck) add('PUCK', sh.reduce((s, c) => s + RB.pucks(c.w, 1) * (c.fam === 'WF' ? c.shelfN || 2 : 1), 0), 'Puck light, under floating shelves', { note: 'by quote' });
}
RB.itemName = c => RB.ITEMS[c] || RB.CROWNS[c] && 'Crown moulding, ' + RB.CROWNS[c][0] || { WSB: 'Stacked blind corner wall cabinet', '6DB': 'Six-drawer base', WC: 'Counter cabinet with drawers', AGC: 'Corner appliance garage', WSD: 'Stacked diagonal corner wall cabinet', WSE: 'Stacked easy-reach corner wall cabinet', V2DB: 'Vanity base, two drawers', FV2D: 'Floating vanity, two drawers', FV3D: 'Floating vanity, three drawers', D3DB: 'Desk drawer base', D2DF: 'Desk base, two drawers over a file drawer', HT: 'Wood range hood', HB: 'Wood range hood', HC: 'Wood range hood', DSB: 'Diagonal corner sink base', DLS: 'Diagonal lazy susan', '3DC': 'Three-drawer corner base', BAE: 'Angled base end', WAE: 'Angled wall end', WOE: 'Open wall end shelves', BOE: 'Open base end shelves', WBC: 'Blind corner wall cabinet', WER: 'Easy-reach corner wall cabinet', WDC: 'Diagonal corner wall cabinet' }[(/^(V2DB|D3DB|FV[23]D|\d?[A-Z]+)/.exec(c) || [])[1]] || NAMES[c.replace(/([A-Z])\d+/, '$1')] || NAMES[(/^(V2DB|D3DB|FV[23]D|\d?[A-Z]+)/.exec(c) || [])[1]] || RB.PAGES[RB.PAGE[c]];
RB.shelfLit = S => Object.keys(RB.SHELFLIGHT).some(k => S[k]);
function extras(plan, all, add) {                           // anything priced by the foot or square foot says how much in its note, "12.5 ft in all": the estimating app reads that
  const S = plan.spec; if (!RB.kit(plan.room.group)) return; const K = Object.values(plan.walls).flat().concat(plan.island ? plan.island.items : []), n = k => K.filter(k).length, ft = r => r.reduce((s, q) => s + q[2] - q[1], 0);
  const fr = f => all.reduce((s, c) => s + c.fronts.filter(q => q.pan && f.includes(q.t)).length, 0), P = [['refrigerator', K.filter(c => c.kind === 'fridge' && c.pan).reduce((s, c) => s + (Array.isArray(c.face) ? 2 : c.face === 'french' ? 3 : 2), 0)], ['dishwasher', K.filter(c => c.kind === 'dw' && c.pan).reduce((s, c) => s + (c.two ? 2 : 1), 0)], ['oven', n(c => c.kind === 'range' && c.pan) + fr(['oven'])]];
  const area = { refrigerator: K.filter(c => c.kind === 'fridge' && c.pan).reduce((s, c) => s + c.w * (c.h - 4), 0), dishwasher: K.filter(c => c.kind === 'dw' && c.pan).reduce((s, c) => s + c.w * 30, 0), oven: K.filter(c => c.kind === 'range' && c.pan).reduce((s, c) => s + c.w * 22, 0) + all.reduce((s, c) => s + c.fronts.filter(f => f.pan && f.t === 'oven').reduce((t, f) => t + f.w * (f.h - 5.3), 0), 0) }, feet = n => `${Math.round(n / 1.2) / 10} ft in all`;
  for (const [k, q] of P) if (q) add('Custom', q, `Matching front panel for the ${k}`, { note: `by quote, about ${Math.round(area[k] / 14.4) / 10} square feet in all, sized to the appliance maker's panel sheet` });
  for (const a of [...Object.values(plan.walls), ...(plan.island ? [plan.island.items] : [])]) for (const d of a.filter(c => c.kind === 'dw')) { const e = a.some(c => c.pad === 'dw') ? 0 : [d.x, d.x + 24].filter(x => !a.some(c => c !== d && (c.kind === 'cab' && c.h > 30 && !c.y || c.kind === 'dw' || c.kind === 'range') && (Math.abs(c.x - x) < .3 || Math.abs(c.x + c.w - x) < .3))).length; if (e && a !== (plan.island || {}).items) add('DWP', e, NAMES.DWP); }
  const U = RB.runs(plan, 'under'), T = RB.runs(plan, 'toe'), A = RB.runs(plan, 'above'), cabs = all.filter(c => c.y >= 50 && c.y < 60 && !['H', 'FS', 'WR', 'WF'].includes(c.fam) && !c.hood && !c.filler).length, sh = all.filter(c => c.fam === 'FS' || c.fam === 'WF').length;
  if (S.lightUnder) { if (cabs) { const past = all.filter(c => c.bot && !c.abt && c.botN).length; if (cabs > past) add('ABT-C', cabs - past, 'Applied bottom with light channel'); if (past) add('ABT-C', past, 'Applied bottom with light channel', { note: 'runs on under the 3/4" finished panel beside the cabinet' }); add('LED24', U.length, 'LED strip and driver, under wall cabinets', { note: `one for each run, ${feet(ft(U))}, estimated` }); } if (sh && !RB.shelfLit(S)) add('LED24', 1, 'LED strip and driver, under floating shelves', { note: `${feet(all.reduce((s, c) => s + (c.fam === 'FS' ? c.w : c.fam === 'WF' ? c.w * (c.shelfN || 2) : 0), 0))}, estimated` }); }
  if (S.lightAbove && A.length) add('LED24', A.length, 'LED strip and driver, above cabinets', { note: `one for each run, ${feet(ft(A))}, estimated` });
  if (S.lightToe && T.length) add('LED24', T.length, 'LED strip and driver, under the toe kick', { note: `one for each run, ${feet(ft(T))}, estimated` });
  if (S.rail !== 'none' && U.length) add(S.rail + '-MT', Math.ceil(trimLen(plan, 'rail') * 1.1 / 96), 'Light rail (96" lengths, estimated)');
}

/* The whole plan for one design, with its parts list. */
/* A design changed by hand before the filler and panel rules of 2027-01-01 (wf is not 2): lay it out by the new rules and put the same changes on the same cabinets.
   Only when every cabinet is found again and nothing gets lost; or else it stays as it was. The plan's own spec then has the new numbers, and the page keeps that one. */
let carrying = 0;
function carry(room, spec) {
  const at = s => RB.planRoom(room, { ...s, edits: {} }), map = p => new Map(lists(p).flatMap(([k, a]) => a.filter(c => c.id).map(c => [c.id, c]))), old = RB.planRoom(room, spec), P = map(at(spec)), S = { ...spec, wf: 2 }, N = map(at(S)), E = {}, n = (m, k) => [...m.keys()].filter(i => i.slice(0, 2) === k).length;
  for (const [id, e] of Object.entries(spec.edits)) { const o = P.get(id), q = N.get(id); if (!o) { E[id] = e; continue; } if (!q || o.was !== e.was && !e.up) return null; if (o.fam !== q.fam || n(P, id.slice(0, 2)) !== n(N, id.slice(0, 2)) || Math.abs(o.w - q.w) > 6.1) return null; E[id] = { ...e, was: q.was }; }
  const p = RB.planRoom(room, { ...S, edits: E }); return p.lost <= old.lost && p.unspot.length <= old.unspot.length && p.errors.length <= old.errors.length && p.gone.length === old.gone.length ? p : null;
}
const UNDER = (c, g) => c.fam === 'BNH' ? 'bench' : c.kind === 'wd' ? 'laundry machines' : c.h < 30 && !RB.kit(g) && g !== 'bath' || c.fam === 'DTP' && c.y < 33 ? g === 'office' ? 'desk' : 'low cabinets' : 'counter';
// the height a window has to keep above what stands under it in this plan: [inches, what it is]
function winOver(plan, k, w) {
  let top = 0, what = ''; const a = w.center - w.w / 2 - w.m + 1, b = w.center + w.w / 2 + w.m - 1;
  for (const c of plan.walls[k] || []) { if (!['cab', 'dw', 'wd', 'range', 'cooktop', 'rangetop'].includes(c.kind) || c.fam === 'MAN' || c.fam === 'FS' || c.fam === 'WF' || !c.w || c.x > b || c.x + c.w < a) continue; const t = (c.y || 0) + (c.h || 36) + (['DTP', 'KD'].includes(c.fam) || c.kind === 'wd' || c.kind === 'range' ? 0 : 1.5); if (t > 46 || (c.y || 0) > 34.6) continue; if (t > top + .6 || c.fam === 'DTP' && t > top - .1 && what !== 'bench') { top = Math.max(t, top); if (!c.panel && !c.filler || !what) what = UNDER(c, plan.room.group); } }
  return [top ? Math.min(top + (w.m ? 4 : 1), winCap(plan.room, k)) : 0, what];
}
RB.planRoom = (room, spec) => {
  const W = room.wins || {}, low = Object.keys(W).filter(k => W[k] && (W[k].ask ? W[k].ask[0] : W[k].y) < winCap(room, k) - .01); if (!low.length) return planFit(room, spec);
  // laid out first with the windows clear of any counter, then each goes down as far as what is under it allows
  const ask = k => W[k].ask || [W[k].y, W[k].h], at = ys => ({ ...room, wins: { ...W, ...Object.fromEntries(low.map(k => { const [y, h] = ask(k), v = Math.max(y, ys[k]), m = Math.floor(room.ceiling - (W[k].m ? 5 : 2) - v); return [k, { ...W[k], ask: [y, h], y: v, h: Math.max(12, Math.min(h, m)) }]; })) } });
  const r0 = at(Object.fromEntries(low.map(k => [k, winRest(room, k)]))), p = planFit(r0, spec), need = q => Object.fromEntries(low.map(k => [k, winOver(q, k, r0.wins[k])[0]])), n = need(p), r1 = at(n);
  const count = q => Object.values(q.walls).reduce((s, a) => s + a.filter(c => c.kind === 'cab' && !c.filler && !c.panel && c.fam !== 'FS' || c.kind === 'tv').length, 0); let q = planFit(r1, spec); const n1 = need(q); if (q.errors.length > p.errors.length || q.lost > p.lost || count(q) !== count(p) || low.some(k => Math.abs(n1[k] - n[k]) > .1)) { q = p; q.room = r1; }
  q.winLow = low.filter(k => r1.wins[k].y > ask(k)[0] + .4 || r1.wins[k].h < ask(k)[1] - .4).map(k => { const w = r1.wins[k], u = winOver(q, k, w)[1] || 'counter', [y, h] = ask(k), i = v => `${Math.round(v * 10) / 10}"`, many = /s$/.test(u); return [k, `In this design the ${u} under the window on the ${RB.WALLNAMES[k]} ${many ? 'keep' : 'keeps'} its bottom ${i(w.y)} above the floor${w.h < h - .4 ? ` and its height at ${i(w.h)}` : ''}. Without the ${u}, the window goes down to the ${i(y)} you chose.`]; });
  return q;
};
const planFit = (room, spec) => {
  RB.WALLNAMES.B = room.pen === 'B' ? 'peninsula' : 'left wall'; RB.WALLNAMES.C = room.pen === 'C' ? 'peninsula' : 'right wall'; { const two = (room.ang || '').length > 1; RB.WALLNAMES.D = two ? 'left angled wall' : 'angled wall'; RB.WALLNAMES.E = two ? 'right angled wall' : 'angled wall'; }
  if (spec.wf !== 2 && spec.wf !== undefined && !carrying && Object.keys(spec.edits || {}).length) { carrying = 1; try { const q = carry(room, spec); if (q) return q; } finally { carrying = 0; } }
  SINKBY = 0; const p = planOnce(room, spec), o = sinkOff(p); if (o === null || Math.abs(o) < .1) return p;
  SINKBY = clamp(-o, -6, 6); const q = planOnce(room, spec), n = sinkOff(q); SINKBY = 0; return n !== null && Math.abs(n) < Math.abs(o) - .05 && q.lost <= p.lost && q.errors.length <= p.errors.length && q.unspot.length <= p.unspot.length ? q : p; // a sink base made wider or narrower stays centered too
};
/* How far the sink is from the middle of the window it is kept on, or null when it is not kept on one. */
const sinkOff = RB.sinkOff = plan => { const s = plan.spec.spots && plan.spec.spots.sink, win = s && s.win && plan.room.wins && plan.room.wins[s.wall], c = win && plan.walls[s.wall] && plan.walls[s.wall].find(q => q.kind === 'sink'); return c ? c.x + c.w / 2 - win.center : null; };
/* Walls whose window the sink can be centered on. */
RB.sinkWins = plan => RB.kit(plan.room.group) && plan.spots && plan.spots.sink ? Object.keys(plan.walls).filter(w => plan.room.wins && plan.room.wins[w]) : [];
const offWhy = (plan, wall, o) => { const c = plan.room.wins[wall].center; return blocked(plan, 'sink', wall, c).replace('What is beside it has', 'What is beside the sink has'); };
RB.centerSink = (plan, wall) => {
  const win = plan.room.wins[wall], S = plan.spec, m = win.center, now = plan.spots.sink, r = now.wall === wall ? { ok: 1, spots: { ...S.spots } } : RB.moveTo(plan, 'sink', wall, m); if (!r.ok) return r;
  const spots = { ...r.spots }; delete spots.sink; spots.sink = { wall, x: m, win: 1 }; const p = RB.planRoom(plan.room, { ...S, ...r.set, spots, trying: '' }), o = sinkOff(p), W = RB.WALLNAMES[wall];
  if (p.unspot.length > plan.unspot.length || p.errors.length > plan.errors.length || o === null) return { why: `The sink cannot be centered on the window on the ${W}. ${offWhy(plan, wall)}` };
  const gone = Object.keys(plan.spots).find(k => !p.spots[k]); if (gone) return { why: `Centering the sink there leaves no room for the ${RB.moveName(gone)}.` };
  return { ok: 1, spots, set: r.set, x: p.spots.sink.x, why: [Math.abs(o) > .3 ? RB.sinkNote(p) : '', now.wall === wall ? '' : r.why.replace(/This is as close as it fits\.[^.]*\.?/, '').trim()].filter(Boolean).join(' ') };
};
RB.sinkNote = plan => { const o = sinkOff(plan); if (o === null || Math.abs(o) <= .3) return ''; const w = plan.spec.spots.sink.wall; return `The sink is ${inWords(Math.abs(o))} ${o < 0 ? 'left' : 'right'} of the middle of the window, as close as it fits. ${offWhy(plan, w)}`; };
// short wall cabinets and lift-ups come 18" deep as a standard size with a code of their own (RB.NEW, RB.NEWL), open ones do not (they are 3/4" deeper), so the list shows that instead of a custom depth
const std18 = c => c.d === 18 && !c.flush && RB.PAGE[c.code + '-18'] ? [c.code + '-18', ...c.mods.filter(m => m !== 'MD')].join('-') : c.full;
/* A bath, office or media wall with a window on its main wall. Wall cabinets, shelves and mirrors in front of the glass are left out.
   When the layout puts something bigger there (a tall cabinet, the TV, a fireplace), it is built again in the longer stretch beside the window. */
function besideWin(fn, room, S, plan) {
  const win = room.wins.A, L = room.A, go = r => { const p = { walls: {}, errors: plan.errors, room: r, spec: S }; fn(r, S, p); return p; };
  const mid = c => ['chimney', 'tv', 'fire', 'mirror', 'basin', 'seat'].includes(c.kind), hit = c => { if (['basin', 'seat'].includes(c.kind)) return false; const a = mid(c) ? c.x - c.w / 2 : c.x, y = c.kind === 'chimney' ? 0 : c.y || 0; return a < win.center + win.w / 2 + win.m && a + c.w > win.center - win.w / 2 - win.m && y < win.y + win.h + win.m && y + (c.h || 36) > win.y - win.mb; };
  let p = go(room); if (win) {
    const soft = c => c.kind === 'mirror' || c.kind === 'cab' && (c.y || 0) > 30, l = win.center - win.w / 2 - win.m - 2, r = L - win.center - win.w / 2 - win.m - 2, len = f3(Math.max(l, r));
    if (p.walls.A.some(c => hit(c) && !soft(c)) && len >= { media: 60, office: 48, bath: 24 }[room.group]) {
      const left = l >= r, by = left ? 0 : L - len; p = go({ ...room, A: len }); p.walls.A = p.walls.A.filter(c => !c.filler || (left ? c.x < len / 2 : c.x > len / 2)); for (const c of p.walls.A) { if ('x' in c) c.x += by; if (c.slot) c.slot = c.slot.map(q => q + by); } for (const k of ['back', 'top']) if (p[k]) p[k].x += by; p.beside = left ? 'left' : 'right';
    }
    const n = p.walls.A.length; p.walls.A = p.walls.A.filter(c => !(soft(c) && hit(c))); p.winOut = n - p.walls.A.length; p.winHit = p.walls.A.some(hit);
  }
  Object.assign(plan, p, { room });
}
function planOnce(room, spec) {
  OLD = spec.wf === false; PAD = spec.wf === undefined || spec.wf === 2 ? .75 : 0;
  if (spec.floor) room = { ...room, floorKind: spec.floor.kind, floorColor: spec.floor.color, floorSize: spec.floor.size, floorDir: spec.floor.dir };
  const plan = { walls: {}, errors: [], room, spec }, E = spec.ends || {}, wide = k => RB.ENDS[E[k] || 'thick'][1]; BEND = wide('b'); UEND = wide('u'); TEND = wide('t');
  RB.kit(room.group) ? kitchen(room, spec, plan) : besideWin({ bath, office, media }[room.group], room, spec, plan); if (!RB.kit(room.group)) addFree(plan, spec, room.group); else tallFill(plan);
  // a cooktop that had to become a range, because its wall oven did not fit, needs its panels too
  if (PAD && !ASRANGE && Object.values(plan.walls).flat().some(c => c.kind === 'range') && !Object.values(plan.walls).flat().some(c => c.pad === 'range')) { ASRANGE = 1; try { return planOnce(room, spec); } finally { ASRANGE = 0; } }
  if (!OLD) wallFillers(plan, 1); edit(plan); wallFillers(plan); bends(plan); angledEnds(plan); secondRow(plan); onTop(plan); overRows(plan); wallFillers(plan); hang(plan); stickOut(plan); padEnds(plan); finishedEnds(plan); spacers(plan); joinPanels(plan); evenFillers(plan); openEnds(plan); overFillers(plan); topEnds(plan); notches(plan); sizeUp(plan); bottoms(plan); finish(plan);
  // an open cabinet has no doors, so it is made 3/4" deeper: its front edges line up with the doors beside it
  for (const c of [...Object.values(plan.walls).flat(), ...(plan.island ? [...plan.island.items, ...plan.island.back] : [])]) if (c.kind === 'cab' && c.mods.includes('ND') && (c.corner || c.fronts.length) && c.fronts.every(f => f.t === 'open')) { c.flush = 1; const n = c.low ? 'Open cubby, hung low as a floating console' : { '1DB': 'Low open cubby', WL: 'Open wall cubby', W: 'Open wall cabinet', TFH: 'Open tall bookcase' }[c.fam]; if (n) c.name = n + (c.hi ? ', second row' : ''); }
  if (spec.topFin && spec.topKind === 'wood') for (const c of Object.values(plan.walls).flat()) if (c.fam === 'DTP' && c.top) c.own = spec.topFin;
  // what the list calls a cabinet that differs from its catalog size
  for (const c of [...Object.values(plan.walls).flat(), ...(plan.island ? [...plan.island.items, ...plan.island.back] : [])]) if (c.kind === 'cab') { const lk = RB.lightKind(c), lt = lk && (c.light || spec[lk === 'glass' ? 'lightGlass' : 'lightOpen']); c.lit = lt && lt !== 'none' ? lt : ''; c.kick = c.fam === '1DB' && c.toe > 0; c.list = std18(c) + (c.kick && !c.mods.includes('MH') ? '-MH' : '') + (c.flush && !c.mods.includes('MD') ? '-MD' : '') + (['sides', 'back'].includes(c.lit) ? '-LED' : '') + (c.xs || []).filter(k => RB.extrasOf(plan, c).includes(k)).map(k => '-' + k).join(''); }
  const L = new Map(), add = (code, n, why, x = {}) => { const k = code + '|' + why + '|' + (x.note || ''); const e = L.get(k); if (e) e.qty += n; else L.set(k, { code, qty: n, name: why, page: RB.PAGE[code] || RB.PAGE[codeBase(code)], ...x }); };
  const all = [...Object.values(plan.walls).flat(), ...(plan.island ? [...plan.island.items, ...plan.island.back] : [])].filter(i => i.kind === 'cab' && i.fam !== 'BEV' && !(i.fam === 'DTP' && i.top && !RB.woodTop(spec)));
  for (const c of all) { const note = [c.own && RB.finishName(c.own), c.door && c.door !== spec.door && RB.DOORS[c.door - 1][0] + ' door', c.quote && 'by quote', c.fam === 'TBV' && `the lower part is left open for a ${RB.bevW(c.w)}" beverage fridge, by quote`, (c.mods.includes('MW') || c.filler && !c.name.startsWith('Filler over') && Math.abs(c.w - (c.code === 'F696' ? 6 : 3)) > .06) && `cut to ${Math.round(c.w * 8) / 8}" wide`, !c.filler && (c.made || c.mods.includes('MH') || c.fam === 'BNH' || c.h0 !== undefined && (c.h !== c.h0 || c.d !== c.d0)) && `made ${Math.round(c.h * 100) / 100}" tall, ${Math.round(c.d * 100) / 100}" deep`, c.fam === 'FS' && c.h0 === undefined && `${RB.SHELF}" thick`, c.fam === 'WF' && `shelves ${RB.SHELF}" thick`, c.filler && c.name.startsWith('Filler over') && `${Math.round(c.w * 8) / 8}" wide, ${Math.round(c.h * 8) / 8}" tall`, c.wedge && 'beveled where the cabinets bend at the angled wall', c.panel && `${Math.round(c.h * 100) / 100}" tall, ${Math.round(c.d * 100) / 100}" deep`, c.on && 'stands on the tall cabinet under it', c.seat && 'hinged at the back, by quote', c.fam === 'BNH' && `one bench cabinet, ${Math.round(c.w * 8) / 8}" long, two decorative doors that do not open, no handles, under a lift-up top, by quote`, !c.hi && !c.panel && !c.filler && !c.corner && level(c) === 't' && c.w > +(c.code.match(/^\D+(\d{2})/) || [0, 99])[1] + .06 && `one cabinet ${Math.round(c.w * 8) / 8}" wide, wider than any in the catalog, by quote`, ['DTP', 'MAN'].includes(c.fam) && `${Math.round(c.w * 8) / 8}" long, ${Math.round(c.d * 8) / 8}" deep${c.fam === 'MAN' ? `, ${Math.round(c.h * 8) / 8}" tall` : ''}`, c.fe && `finished ${c.fe === 'lr' ? 'left and right ends' : c.fe === 'l' ? 'left end' : 'right end'}`, c.pad && PADS[c.pad], c.split && 'cut in two, above and below the applied bottom over the microwave', c.notch && 'notched at the bottom for the 4" toe kick', c.shelfN !== undefined && c.mods.includes('ND') && (c.shelfN ? `${c.shelfN} ${c.shelfN === 1 ? 'shelf' : 'shelves'} inside` : 'no shelves inside'), c.kick && c.h0 === undefined && `on a ${c.toe}" toe kick, ${c.h}" tall in all, by quote`, c.flush && '3/4" deeper, to sit flush with the doors and end panels beside it', c.note].filter(Boolean).join('; '); add(c.list, c.fam === 'WF' ? c.shelfN || 2 : 1, c.name, note ? { note } : {}); }
  const PE = all.filter(c => c.end === 'door'); if (PE.length) add('PE', PE.reduce((s, c) => s + (c.h > 60 ? 2 : 1), 0), 'Applied door-style panel on a finished end', { note: sqft(PE.reduce((s, c) => s + c.h * c.d, 0)) });
  if (plan.pen) for (const e of plan.pen.extras) add(e[0], e[1], e[2], { note: e[3] });
  if (plan.island) for (const e of plan.island.extras) typeof e === 'string' ? add(e, 1, NAMES[e]) : add(e[0], e[1], e[2], e[3] ? { note: e[3] } : {});
  for (const c of all) if (c.abt) add('ABT', 1, NAMES.ABT || RB.ITEMS.ABT, { note: `on the wall cabinet over the microwave${c.botN ? `, ${Math.round(c.bot[1] * 8) / 8}" wide, from one cabinet beside it to the other` : ''}` });
  for (const c of all) if (c.ice) add('ABT', 1, NAMES.ABT || RB.ITEMS.ABT, { note: 'on the cabinet over the refrigerator' });
  for (const c of all) if (c.corner && /^BB|^WBC/.test(c.ct || '')) { const lo = c.ct[0] === 'B', q = lo ? c.ct === 'BB' ? 'B9' : 'B9FH' : c.h < 30 ? 'W930-MH' : 'W9' + c.h; add(q, 1, NAMES[lo ? c.ct === 'BB' ? 'B' : 'BFH' : 'W'], c.own ? { note: RB.finishName(c.own) } : {}); add(lo ? 'F3B' : c.h > 30 ? 'F342' : 'F330', 1, NAMES[lo ? 'F3B' : 'F342'], { note: 'beside the blind corner, so doors clear each other' }); }
  for (const q of spec.more || []) add(q.c, q.n, RB.itemName(q.c), { note: 'added from the catalog list, not shown in the picture' });
  extras(plan, all, add); inLights(spec, all, add);
  if (RB.woodTop(spec) || plan.island && RB.woodTop(spec, 1)) { RB.stone(plan); for (const t of plan.woodTops || []) add('DTP', 1, 'Wood countertop, ' + t.name, { note: `${RB.finishName(t.fin)}; ${Math.round(t.w * 8) / 8}" long, ${Math.round(t.d * 8) / 8}" deep${t.fe ? `; finished ${t.fe === 'lr' ? 'left and right ends' : t.fe === 'l' ? 'left end' : 'right end'}` : ''}` }); }
  if (plan.crown) { const ft = trimLen(plan, 'crown'); if (ft) add(plan.crown.code.replace(/^(CR.*)-[PS]$/, '$1'), Math.ceil(ft * 1.1 / 96), `Crown moulding, ${RB.CROWNS[plan.crown.code][0]} (96" lengths, estimated)`); else plan.crown = null; if (ft && plan.crown.rise) { const h = plan.crown.rise; add(h <= 3 ? 'F396' : 'F696', Math.ceil(ft * 1.1 / 96), `Filler board between the cabinets and the crown, cut to ${Math.round(h * 8) / 8}" tall (96" lengths, estimated)`); } }
  plan.parts = [...L.values()]; plan.count = all.filter(c => c.fronts.length).length; return plan;
}
function codeBase(c) { const p = c.split('-'); while (p.length > 1) { p.pop(); if (RB.PAGE[p.join('-')]) return p.join('-'); } return c; }
RB.codeBase = c => RB.PAGE[c] ? c : codeBase(c); RB.fill = fill;
RB.MODS = { GP: 'glass doors', FI: 'finished interior', ND: 'no doors', MD: 'custom depth', MH: 'custom height', FB: 'finished bottom', MW: 'custom width', ROT1: 'one roll-out', ROT2: 'two roll-outs', LED: 'light channel inside', XS: 'extra shelf', CD: 'cutlery divider', PD: 'peg or plate divider', TD: 'tray dividers', ID: 'hidden inner drawer', PP: 'pantry pullout', BLP: 'blind corner pullout', MU: 'divided-light door frame', TU: 'touch-latch', H170: '170 degree hinges', NC: 'notched for plumbing or duct', VG: 'vertical grain', HG: 'horizontal grain' };
}
