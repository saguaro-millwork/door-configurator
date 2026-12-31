/* Can a choice work in this room? For every choice: does the plan really show it, and if not, what is in the way.
   No page code here, so tests can run it on every choice in random rooms. */
{
const RB = globalThis.RB;
const feet = n => { n = Math.round(n); return `${Math.floor(n / 12)}' ${n % 12}"`; };
const items = p => Object.values(p.walls).flat(), cabs = p => items(p).filter(c => c.kind === 'cab' && !c.filler && !c.panel);
const fam = (p, ...f) => cabs(p).some(c => f.includes(c.fam)), kind = (p, ...k) => items(p).filter(c => k.includes(c.kind)), front = (l, t) => l.reduce((n, c) => n + (c.fronts || []).filter(f => f.t === t).length, 0);
const upper = c => c.y >= 50 && !['FS', 'WF', 'H', 'WR', 'DTP', 'MAN'].includes(c.fam) && !c.hood && !c.hi, isl = p => p.island ? [...p.island.items, ...p.island.back] : [], tv = p => kind(p, 'tv')[0];
const talls = p => cabs(p).filter(c => c.h > 70 && !c.y), glass = l => l.some(c => (c.fronts || []).some(f => f.t === 'glass')), near = (a, b, t = .6) => Math.abs(a - b) <= t;
const onWall = p => kind(p, 'sink').length + kind(p, 'basin').length + (p.csink ? 1 : 0) > 0;
/* yes[key](plan, value): the plan shows this choice. A key that is not here is judged by whether it changes anything. */
const yes = {
  fridge: (p, v) => v === 'none' ? !p.fridge : p.fridge === v, cook: (p, v) => v === 'none' ? !kind(p, 'range', 'cooktop', 'rangetop').length : kind(p, v).length > 0, range: (p, v) => p.cook === v,
  ovens: (p, v) => v === 'none' || front(items(p), 'oven') >= (v === 'double' ? 2 : 1) + (kind(p, 'range').length && 0),
  micro: (p, v) => v === 'none' || !p.noMicro && ({ otr: () => p.otr, island: () => front(isl(p), 'mdraw') > 0, base: () => cabs(p).some(c => !c.y && c.h < 40 && front([c], 'micro')), drawer: () => front(cabs(p), 'mdraw') > 0, wall: () => cabs(p).some(c => c.y >= 50 && front([c], 'micro')), tall: () => fam(p, 'TM', 'TM3D') })[v](),
  dws: (p, v) => items(p).concat(isl(p)).filter(c => c.kind === 'dw').length >= v, island: (p, v) => !v || !!p.island, islandSink: (p, v) => !v || !!(p.island && p.island.sink),
  islandW: (p, v) => !v || !!p.island && near(p.island.used, v), islandD: (p, v) => !!p.island && (p.island.table || p.island.d >= v), overhang: (p, v) => !!p.island && p.island.overhang >= v, seats: (p, v) => !v || !!p.island && p.island.stools > 0,
  islandLegs: (p, v) => !!p.island && (v === 'none' || p.island.legs === v), islandEnds: p => !!p.island, islandBack: p => !!p.island, pantry: (p, v) => !v || fam(p, 'T', 'T3D'),
  hood: (p, v) => v === 'none' ? !kind(p, 'hoodx').length && !cabs(p).some(c => c.fam === 'H' || c.hood === 'hidden') : !p.otr && kind(p, 'range', 'cooktop', 'rangetop').length > 0, hoodWide: (p, v) => !v || !p.otr && kind(p, 'hoodx').length + cabs(p).filter(c => c.hood || c.fam === 'H').length > 0,
  uppers: (p, v) => ({ none: () => !fam(p, 'FS'), doors: () => cabs(p).some(c => upper(c) && !(c.fronts || []).every(f => f.t === 'open')), glass: () => glass(cabs(p).filter(upper)), open: () => fam(p, 'FS', 'WF'), shelves: () => fam(p, 'FS', 'WF') })[v](),
  shelfRows: p => fam(p, 'FS', 'WF'), plan: (p, v) => v === 'counter' || fam(p, 'T', 'T3D'), wd: (p, v) => v === 'none' ? !p.wd : p.wd === v, broom: (p, v) => !v || fam(p, 'TB'), basin1: (p, v) => (kind(p, 'sink').length + isl(p).filter(c => c.kind === 'sink').length > 0) === !!v || !v, bev: (p, v) => !v || !!p.spots.bev, lit: p => cabs(p).some(c => c.lit),
  sinks: (p, v) => p.sinks === v, linen: (p, v) => !v || fam(p, 'VT'), tower: (p, v) => !v || fam(p, 'VCT'), mirror: (p, v) => kind(p, 'mirror').length > 0 === (v !== 'none'), vanity: (p, v) => v === 'furniture' ? fam(p, 'VFS') : v === 'floating' ? fam(p, 'FVSB') : !fam(p, 'VFS', 'FVSB'),
  desk: (p, v) => kind(p, 'seat').length === ({ double: 2, none: 0 }[v] ?? 1), above: (p, v) => v === 'none' ? true : v === 'cabinets' ? cabs(p).some(upper) : fam(p, 'FS'), glass: (p, v) => !v || glass(cabs(p).filter(upper)), files: (p, v) => !v || cabs(p).some(c => c.fam === (v === 'mix' ? 'D2DF' : 'DFD')) && (v === true || !fam(p, 'D3DB')),
  storage: (p, v) => p.room.group === 'office' ? v === 'none' || talls(p).length > 0 : v === 'none' ? true : v === 'shelves' ? cabs(p).some(c => c.fam === 'FS' && Math.abs(c.x + c.w / 2 - (tv(p) || { x: 0 }).x) > 24) : p.layout === 'fireplace' ? RB.TALLBY[v] || RB.TALLBY[p.spec.storage] ? talls(p).length > 0 : v !== 'closed' || p.spec.storage === 'none' || cabs(p).some(upper) : talls(p).length > 0,
  layout: (p, v) => p.layout === v, tv: (p, v) => v ? !!tv(p) && tv(p).size === v : !tv(p), bridge: (p, v) => !v || p.layout === 'towers' && cabs(p).some(c => c.y > 40 && !['FS', 'DTP', 'MAN'].includes(c.fam)), over: p => p.layout === 'towers' && cabs(p).some(c => c.y > 40 && !['FS', 'DTP', 'MAN'].includes(c.fam)),
  shelfTop: (p, v) => !v || !RB.notes(p).some(n => /^There is no room for (a shelf above|floating shelves in)/.test(n)), shelves: (p, v) => fam(p, 'FS') && (p.room.group !== 'media' || p.spec.tv > 0 || !p.spec.shelfTop || RB.midShelves(p) >= v), fire: (p, v) => !v ? !p.fire : p.layout === 'fireplace' && p.fire === v, fireH: (p, v) => (p.walls.A || []).some(c => c.kind === 'fire' && c.h === v), build: (p, v) => p.layout === 'fireplace' && (!v || near(p.build, v, 3)), 'surround.kind': p => p.layout !== 'floating',
  sideL: (p, v) => !v || !!p.sides && near(p.sides[0], v, 3), sideR: (p, v) => !v || !!p.sides && near(p.sides[1], v, 3), mantel: (p, v) => !v || fam(p, 'MAN'), mantelW: (p, v) => !v || cabs(p).some(c => c.fam === 'MAN' && near(c.w, v)), mantelH: (p, v) => cabs(p).some(c => c.fam === 'MAN' && near(c.h, v)), mantelD: (p, v) => cabs(p).some(c => c.fam === 'MAN' && near(c.d, v)),
  upH: (p, v) => !v || p.H && near(p.H.wall, v), upTop: (p, v) => !v || !!p.H && near(p.H.hi || 0, v), crown: (p, v) => v === 'none' || !!p.crown, crownUp: (p, v) => !v || !!(p.crown && p.crown.up),
  lightAbove: (p, v) => !v || RB.runs(p, 'above').length > 0, lightUnder: (p, v) => !v || RB.runs(p, 'under').length > 0 || fam(p, 'FS', 'WF'), lightToe: (p, v) => !v || RB.runs(p, 'toe').length > 0, rail: (p, v) => v === 'none' || RB.runs(p, 'under').length > 0,
  topKind: (p, v) => v !== 'wood' || !onWall(p), islandTopOn: (p, v) => v !== 'wood' || !!p.island && !p.island.sink, topFin: () => true
};
/* These are judged by whether the plan changes. All the others only change colors and styles, which always show. */
const MOVES = ['base', 'accentOn', 'penSeats', 'penOver', 'shelfBase', 'upGlass', 'upOne'], sig = p => JSON.stringify([p.walls, p.island, p.pen, p.H], (k, v) => ['id', 'was', 'note', 'pid'].includes(k) ? undefined : v);
const get = (s, k) => k.split('.').reduce((o, q) => o && o[q], s), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
RB.canCheck = key => key in yes || MOVES.includes(key) || key.startsWith('ends.');
/* Does the plan show it? was: the plan before, for choices judged by what changes. */
RB.shows = (plan, key, v, was) => {
  if (key !== 'islandTopOn' && key !== 'topFin' && !eq(get(plan.spec, key), v)) return false;                 // the catalog rules already turned it into something else
  if (yes[key]) return !!yes[key](plan, v); if (!was || !RB.canCheck(key)) return true; return eq(get(was.spec, key), v) || sig(plan) !== sig(was);
};
const win = k => `the window on the ${RB.WALLNAMES[k]}`, join = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
/* What each choice is called in a sentence. */
const NAME = { uppers: { doors: 'Wall cabinets', glass: 'Glass-door wall cabinets', open: 'Floating shelves', shelves: 'Floating shelves' }, above: { cabinets: 'Cabinets above the desk', shelves: 'Shelves above the desk' }, bridge: 'Cabinets above the TV', over: 'Cabinets above the TV', shelfTop: 'A shelf above the TV', mirror: 'A mirror', pantry: 'A tall pantry', linen: 'A linen cabinet', tower: 'A cabinet between the sinks', broom: 'A broom cabinet', island: 'An island', islandSink: 'A sink in the island', basin1: 'A sink', bev: 'A beverage fridge', lit: 'Lights inside glass cabinets', dws: { 1: 'A dishwasher', 2: 'Two dishwashers' }, crown: 'That crown', crownUp: 'Crown up to the ceiling', upTop: 'That second row', hood: 'A range hood', hoodWide: 'A wider hood', lightAbove: 'Lights above the wall cabinets', lightUnder: 'Lights under the wall cabinets', rail: 'Light trim', glass: 'Glass doors above the desk', files: 'File drawers',
  micro: { otr: 'A microwave over the range', base: 'A microwave in a base cabinet', drawer: 'A microwave drawer', island: 'A microwave in the island', wall: 'A microwave in a wall cabinet', tall: 'A microwave in a tall cabinet' }, ovens: { single: 'A wall oven', combo: 'A wall oven with microwave', double: 'Two wall ovens' }, vanity: { furniture: 'A vanity on legs' }, sinks: { 2: 'Two sinks' }, desk: { double: 'A desk for two' }, plan: { mixed: 'Tall cabinets', tall: 'Tall cabinets' }, storage: { shelves: 'Floating shelves beside the TV', open: 'Tall bookcases', mixed: 'Tall cabinets with glass doors', closed: 'Tall cabinets', tallopen: 'Tall bookcases', tallglass: 'Tall cabinets with glass doors', tallclosed: 'Tall cabinets', bookcases: 'Tall bookcases' }, layout: { fireplace: 'A fireplace wall', towers: 'Tall cabinets on each side' }, mantel: 'A mantel', seats: 'Seating', shelfRows: 'Floating shelves', shelves: 'Floating shelves', accentOn: 'A second color there', shelfBase: 'Low cabinets beside the TV' };
RB.choiceName = (g, key, v, label) => { let n = NAME[key]; if (n && typeof n === 'object') n = n[v]; if (g === 'media' && key === 'storage' && v === 'closed') n = 'Closed cabinets beside the TV'; if (key === 'fridge' && RB.FRIDGES[v]) n = `That refrigerator (${RB.FRIDGES[v][0]})`; if (key === 'upH') n = `${v}" wall cabinets`; if (key === 'overhang') n = `A ${v}" overhang`; if (key === 'islandD') n = `An island ${v / 12}' deep`; if (key === 'islandW') n = `An island ${feet(v)} long`; if (key === 'build') n = `A fireplace wall ${feet(v)} wide`; if (/^side[LR]$/.test(key)) n = `A ${key === 'sideL' ? 'left' : 'right'} side ${feet(v)} wide`; if (key.startsWith('surround')) n = 'Wall material behind the TV'; if (key === 'mantelW') n = `A mantel ${feet(v)} long`; if (/^mantel[HD]$/.test(key)) n = 'That mantel size'; if (key === 'penOver') n = `A ${v}" overhang`; if (key === 'tv') n = v ? `A ${v}" TV` : 'No TV'; if (key === 'range') n = `A ${v}" range`; if (key === 'fire') n = `A ${v}" fireplace`; if (key === 'fireH') n = `A fireplace ${v}" tall`; if (key === 'wd' && RB.WD[v]) n = { side: 'Separate machines side by side', ped: 'Separate machines on pedestals', stack: 'Stacked machines', combo: 'An all in one' }[v]; if (key === 'cook') n = { cooktop: 'A cooktop', rangetop: 'A rangetop', range: 'A range' }[v]; return n || (label ? `"${label}"` : 'That choice'); };
const plural = n => /^(Wall cab|Glass|Floating|Cabinets|Shelves|Tall (cab|book)|Low|Lights|File|Two|Closed|Separate|Stacked|Counter|\d+" (wall|tall))/.test(n);
/* Said in its own words, because the general search below would miss the point. */
const OWN = {
  topKind: () => 'Wood can\'t be used for a countertop that holds a sink, so these counters are stone.', islandTopOn: () => 'Wood can\'t be used for the island top while the sink is in the island.',
  base: () => 'No base cabinet in this design would change with that choice.', files: () => '',
  hood: (p, v) => v !== 'none' && !kind(p, 'range', 'cooktop', 'rangetop').length ? 'There is no range or cooktop in this design for a hood to go over. Pick one under Appliances first.' : p.otr && 'The microwave over the range takes the place of the hood.', hoodWide: p => p.otr && 'The microwave over the range takes the place of the hood.'
};
/* Why the plan for this room and spec does not show it. ok(plan) says if it does. more: other choices that could be in the way, [text, spec, fix]. */
RB.reason = (room, spec, name, ok, more = []) => {
  const many = plural(name), cant = "can't", it = many ? 'them' : 'it', p = r => RB.planRoom(RB.cleanRoom(r), spec), base = { ...room, left: room.B, right: room.C }, W = Object.entries(RB.WINKEYS).filter(([k]) => room.wins[k]), off = l => ({ ...base, wins: undefined, ...Object.fromEntries(Object.entries(RB.WINKEYS).map(([k, key]) => [key, l.includes(k) || !room.wins[k] ? { on: false } : { ...room.wins[k], on: 1 }])) });
  if (W.length) {
    const one = W.find(([k]) => ok(p(off([k])))); if (one) return { why: `${name} ${cant} go there with ${win(one[0])}. If the window size or place is off, correct it under Windows in Your room.`, win: one[0] };
    if (W.length > 1 && ok(p(off(W.map(q => q[0]))))) return { why: `${name} ${cant} go there with ${join(W.map(q => win(q[0])))}. If the window sizes are off, correct them under Windows in Your room.`, win: W[0][0] };
  }
  for (const [text, s, fix] of more) if (ok(RB.planRoom(room, s))) return { why: `${name} ${cant} go with ${text}.`, fix };
  const A = Object.fromEntries(Object.entries(RB.WINKEYS).map(([k, key]) => [key, room.wins[k] ? { ...room.wins[k], on: 1 } : { on: false }])), R = x => ({ ...base, wins: undefined, ...A, left: room.B, right: room.C, ...x }), tall = room.ceiling;
  if (room.ang && ok(p(R({ ang: '' })))) return { why: `There is no room for ${it} with the angled wall.` };
  if (room.group !== 'bath') for (let c = tall + 3; c <= 144; c += 3) if (ok(p(R({ ceiling: c })))) return { why: `${name} need${many ? '' : 's'} a ceiling of about ${feet(c)}. This one is ${feet(tall)}.` };
  if (room.group === 'kitchen' && spec.island) for (let d = room.depth + 6; d <= 300; d += 6) if (ok(p(R({ depth: d })))) return { why: `${name} need${many ? '' : 's'} a room about ${feet(d)} deep, measured out from the main wall. This room is ${feet(room.depth)}.` };
  for (let a = Math.ceil(room.A / 6) * 6 + 6; a <= 300; a += 6) if (ok(p(R({ A: a })))) return { why: `${name} need${many ? '' : 's'} a main wall of about ${feet(a)}. This one is ${feet(room.A)}.` };
  for (const [k, key, n] of [['B', 'left', 'left'], ['C', 'right', 'right']]) if (room[k] && room.pen !== k) for (let a = room[k] + 6; a <= 300; a += 6) if (ok(p(R({ [key]: a })))) return { why: `${name} need${many ? '' : 's'} a ${n} wall of about ${feet(a)}. This one is ${feet(room[k])}.` };
  if (RB.kit(room.group) && room.shape !== 'U' && ok(p(R({ shape: 'U', left: Math.max(room.B || 0, 120), right: Math.max(room.C || 0, 120) })))) return { why: `There is no wall space for ${it} in this layout. More walls of cabinets would make room. Pick an L or U under Your room.` };
  if (ok(RB.planRoom(RB.cleanRoom({ group: room.group, shape: 'U', A: 288, left: 200, right: 200, depth: 280, ceiling: 120 }), spec))) return { why: `There is not enough room for ${it} here. Try longer walls or fewer things on them.` };
  return { why: '' };
};
const SKIP = /^(e-)?(name|idea|why)$/;
/* Try one choice from the "Change this design" list. all: the sections, to look for another choice that is in the way. */
RB.tryChoice = (plan, change, key, v, label, sections) => {
  const g = plan.room.group, clean = c => RB.cleanSpec({ ...plan.spec, ...c }, g), spec = clean(change), next = RB.planRoom(plan.room, spec); if (RB.shows(next, key, v, plan)) return { ok: 1, plan: next };
  if (!sections) return { ok: 0 }; const own = OWN[key] && OWN[key](next, v), name = RB.tvWords(spec, RB.choiceName(g, key, v, label)); if (own) return { ok: 0, why: own };
  if (/^(island(?!$)|overhang|seats)/.test(key) && !next.island) return { ok: 0, why: spec.island ? RB.noIsland(plan.room) : 'There is no island in this design. Turn it on under Island first.' };
  if (key === 'micro' && v === 'island' && !next.island) return { ok: 0, why: 'There is no island in this design to hold a microwave. Turn it on under Island first.' };
  if (key === 'island') return { ok: 0, why: RB.noIsland(plan.room) };
  if (key === 'crownUp' && next.crown) { const q = RB.reach(plan.room, spec)[0], t = RB.hasTalls(plan) ? 54 : 0; return { ok: 0, why: `With these cabinet heights the crown can't reach the ceiling. The widest filler board is ${RB.RISER}" tall.` + (q ? '' : ' None of our catalog heights close this gap. The shop can quote a custom size.'), fix: q && [`Use ${q[0] + t}" ${t ? 'tall' : 'wall'} cabinets${q[1] ? ` with a ${q[1]}" row on top` : ''}`, { upH: q[0], upTop: q[1], crownUp: true }] }; }
  if (key === 'tower') { const c = { ...change, sinks: 2, vanity: 'standard' }; if (yes.tower(RB.planRoom(plan.room, clean(c)), true)) return { ok: 0, why: 'A cabinet between the sinks needs two sinks and a built-in vanity.', fix: ['Use two sinks and a built-in vanity', c] }; }
  if (key.startsWith('ends.') || key === 'accentOn') return { ok: 0, why: key === 'accentOn' ? ({ island: 'There is no island in this design to take the second color.', tall: 'There is no tall cabinet in this design to take the second color.' })[v] || 'Nothing in this design would take that color.' : `No ${({ b: 'base', u: 'wall', t: 'tall' })[key[5]]} cabinet here has a side that shows, so there is nothing to cover.` };
  const more = [], add = (text, c, fix) => more.push([text, clean({ ...change, ...c }), [fix, { ...change, ...c }]]), s = plan.spec;
  if (Object.keys(s.spots || {}).length || (s.adds || []).length) more.push(['the things you moved or added', clean({ ...change, spots: {}, adds: [], edits: {} }), null]);
  const L = sections.flatMap(q => q.items.map(i => [q, i])).filter(([, i]) => ['o', 's', 't'].includes(i.t) && i.key !== key && (RB.canCheck(i.key) || i.key === 'range') && !/^(ends|topKind|topFin|island|islandTopOn|accentOn|light|rail|crown$)/.test(i.key.split('.')[0]) || i.key === 'island'), home = (sections.find(q => q.items.some(i => i.key === key)) || {}).id; L.sort((a, b) => (b[0].id === home) - (a[0].id === home));
  for (const [, i] of L) { const cur = 'value' in i ? i.value : get(s, i.key); if (i.t === 't') { if (i.key !== 'island' || !cur) add(`"${i.label}" turned ${cur ? 'on' : 'off'}`, { [i.key]: !cur }, `Turn ${cur ? 'off' : 'on'} "${i.label}" and use it`); } else for (const [x, t, no] of i.list) if (x !== cur && !no && !i.key.includes('.')) { const was = (i.list.find(q => q[0] === cur) || [])[1]; add(`"${i.label}" set to ${was || cur}`, { [i.key]: x }, `Set "${i.label}" to ${t}`); } }
  const r = RB.reason(plan.room, spec, name, p => RB.shows(p, key, v, plan) && (yes[key] || 1), more); return { ok: 0, ...r, why: r.why || `${name} can't work with the other choices in this design.` };
};
/* Something the visitor should hear even though the choice works: what stops at a window. */
RB.windowNote = (plan, key) => {
  if (!['uppers', 'above', 'storage', 'bridge', 'shelfTop', 'light'].includes(key)) return ''; const W = Object.keys(plan.room.wins).filter(k => plan.room.wins[k] && plan.walls[k] && k !== plan.room.pen); if (!W.length) return '';
  const what = (plan.spec.uppers === 'shelves' || key === 'above' && plan.spec.above === 'shelves') ? 'shelves' : 'cabinets'; if (RB.kit(plan.room.group)) return key === 'uppers' ? `Nothing can hang in front of ${join(W.map(win))}, so the ${what} stop beside ${W.length > 1 ? 'them' : 'it'}.` : '';
  return plan.winOut ? `Some of the ${what} can't go there with ${win('A')}, so they were left out.` : '';
};

/* Rules for tops, from Chris: no wood where there is a sink, and panel materials are for cabinets, not tops.
   topBad lists what breaks them. A saved design keeps what it has, with a note and a button; a new change is put right at once, and says so. */
RB.topBad = p => {
  const s = p.spec, I = p.island, two = ['office', 'media'].includes(p.room.group), any = !two || items(p).some(c => c.fam === 'DTP' && c.top), main = any && RB.woodTop(s), it = I && RB.woodTop(s, 1), plain = f => f && f.kind !== 'panel' ? f : { kind: 'natural', name: 'Natural', wood: 'Walnut' }, L = [];
  if (main && onWall(p)) L.push(['wall', 'Wood can\'t be used for a countertop that holds a sink.', { topKind: 'stone', ...(I && !s.islandTop && !I.sink ? { islandTop: { look: s.counter.look, fin: plain(main) } } : {}) }, 'The countertop changed to stone, because wood can\'t be used around a sink.', 'Use stone']);
  else if (main && main.kind === 'panel') L.push(['wallPanel', 'Panel materials are for cabinets, not for tops.', old => ({ topFin: plain(old) }), 'The top kept its own wood, because panel materials are for cabinets, not tops.', 'Use natural walnut for the top']);
  if (it && I.sink) L.push(['island', 'Wood can\'t be used for an island top that holds a sink.', { islandTop: s.topKind === 'wood' ? { look: s.counter.look } : null }, 'The island top changed to stone, because wood can\'t be used around a sink.', 'Use stone for the island']);
  else if (it && it.kind === 'panel' && s.islandTop) L.push(['islandPanel', 'Panel materials are for cabinets, not for tops.', { islandTop: { look: s.counter.look, fin: plain() } }, 'The island top changed to natural walnut, because panel materials are for cabinets, not tops.', 'Use natural walnut for the island top']);
  if (main && any && !two && s.splash.kind === 'slab') L.push(['slab', 'A slab backsplash is cut from the same stone as the counter, so it can\'t go with a wood counter.', { splash: { kind: 'tile' } }, 'The backsplash changed to tile, because a slab backsplash is cut from the counter stone.', 'Use tile']);
  return L;
};
RB.topGuard = (was, now) => { const had = RB.topBad(was).map(q => q[0]), L = RB.topBad(now).filter(q => !had.includes(q[0])); return L.length ? { set: Object.assign({}, ...L.map(q => typeof q[2] === 'function' ? q[2](RB.woodTop(was.spec)) : q[2])), say: L.map(q => q[3]).join(' ') } : null; };
/* What changed besides the choice itself: new notes about things left out or made smaller. */
RB.newNotes = (was, now) => { const old = RB.notes(was); return RB.notes(now).filter(n => !old.includes(n) && !/still has it from before|^This island needs about|^Washers and dryers differ|^An overhang of/.test(n)); };

/* ---------- the starting questions. An answer stands for one or more choices; it works if at least one of the three designs shows it. */
const ANS = {
  apps: v => ({ simple: [['micro', 'otr']], cab: [['micro', 'drawer']], wall: [['cook', 'cooktop'], ['ovens', 'combo']], large: [['fridge', 'bi48']], hide: [['fridge', 'bi36']] })[v], range: v => +v ? [['range', +v]] : [['cook', 'none']], sink: v => v === 'none' ? [['basin1', false]] : [], tv: v => [['tv', +v]], sinks: v => [['sinks', +v]],
  light: v => [[v, true]], kind: v => v === 'wet' ? [['basin1', true]] : [], bev: v => +v ? [['bev', +v]] : [], surround: () => [['surround.kind']], must: v => ({ ovenTower: [['ovens', 'single']], cold: [['fridge']], microw: [['micro', 'drawer']], files: [['files', true]] })[v] || [[v, true]]
};
const PLAIN = ['uppers', 'plan', 'wd', 'vanity', 'desk', 'storage', 'above', 'layout'];
const reads = (id, v) => (ANS[id] ? ANS[id](v) : PLAIN.includes(id) ? [[id, v]] : []) || [];
const shown = (p, l) => l.every(([k, v]) => k === 'surround.kind' ? p.layout !== 'floating' : k === 'fridge' && v === undefined ? !!p.fridge : k === 'files' ? yes.files(p, true) : k === 'ovens' ? yes.ovens(p, 'single') : !!yes[k](p, v));
RB.tryAnswer = (room, g, answers, id, v, deep) => {
  const L = reads(id, v); if (!v || !L.length) return { ok: 1 }; const q = RB.questions(g).find(x => x.id === id), a = { ...answers, [id]: q.multi ? [...new Set([...(answers[id] || []), v])] : v }, specs = x => RB.quizDesigns(g, x).map(s => RB.cleanSpec(s, g)), S = specs(a), P = S.map(s => RB.planRoom(room, s)), fit = P.map(p => shown(p, L));
  if (fit[0] || !deep && fit.some(Boolean)) return { ok: 1, note: deep && RB.windowNote(P[0], id) || '' }; const some = fit.some(Boolean); if (!deep) return { ok: 0 };
  const label = (q.o.find(o => o[0] === v) || [])[1], [k0, v0] = L[0], name = id === 'surround' ? 'That wall material' : id === 'must' && ['cold', 'files', 'ovenTower'].includes(v) ? { cold: 'A refrigerator', files: 'File drawers', ovenTower: 'Wall ovens' }[v] : RB.tvWords({ tv: g === 'media' && a.tv === '0' ? 0 : 1 }, RB.choiceName(g, k0, v0, label));
  // another answer that is in the way
  const other = []; for (const o of RB.questions(g)) if (o.id !== id && !['color', 'style', 'metal'].includes(o.id)) { const cur = a[o.id]; if (o.multi ? (cur || []).length : cur) other.push([`your answer to "${o.q}"`, specs({ ...a, [o.id]: o.multi ? [] : '' })[0]]); }
  for (const m of q.multi ? a[id].filter(m => m !== v) : []) other.push([`"${(q.o.find(o => o[0] === m) || [])[1]}"`, specs({ ...a, [id]: a[id].filter(x => x !== m) })[0]]);
  const r = RB.reason(room, S[0], name, p => shown(p, L), other); if (some) return { ok: 1, note: `${r.why || `${name} does not fit in the first design.`} You will see it in design ${join(fit.map((f, i) => f ? i + 1 : 0).filter(Boolean).map(String))}.` };
  return { ok: 0, win: r.win, why: r.why || `${name} ${plural(name) ? 'do' : 'does'} not fit in this room.` };
};
}
