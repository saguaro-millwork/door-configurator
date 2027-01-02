/* Set questions that build three designs with no AI.
   A chosen answer is kept in all three designs. "No preference" lets the three differ. */
{
const RB = globalThis.RB;
const ANY = ['', 'No preference'];
const COMMON = [
  { id: 'color', q: 'Which colors do you like?', o: [ANY, ['light', 'White or cream'], ['tint', 'Soft color'], ['dark', 'Dark color'], ['blond', 'Light wood'], ['brown', 'Dark wood']] },
  { id: 'style', q: 'Which door style?', o: [ANY, ['modern', 'Flat and modern'], ['shaker', 'Simple shaker'], ['trad', 'Traditional'], ['farm', 'Farmhouse']] },
  { id: 'metal', q: 'Which handles?', o: [ANY, ['Matte Black', 'Black'], ['Champagne Bronze', 'Brass tone'], ['Satin Nickel', 'Silver tone'], ['Oil-Rubbed Bronze', 'Dark bronze']] }];
const OWN = {
  kitchen: [
    { id: 'base', q: 'What should the lower cabinets have?', o: [ANY, ['drawers', 'Mostly drawers'], ['mixed', 'A mix'], ['doors', 'Mostly doors']] },
    { id: 'uppers', q: 'What do you want on the walls?', o: [ANY, ['doors', 'Closed cabinets'], ['glass', 'Some glass doors'], ['open', 'Floating shelves by the range'], ['shelves', 'Only floating shelves'], ['none', 'Nothing on the walls']] },
    { id: 'sink', q: 'Which sink?', o: [ANY, ['undermount', 'Undermount'], ['farmhouse', 'Farmhouse'], ['none', 'No sink']] },
    { id: 'apps', q: 'Which appliances?', o: [ANY, ['simple', 'Range and microwave above it'], ['cab', 'Microwave in a cabinet'], ['wall', 'Cooktop and wall ovens'], ['large', 'Large built-in refrigerator'], ['hide', 'Hidden behind cabinet panels']] },
    { id: 'range', q: 'How wide is your range or cooktop?', o: [ANY, ['30', '30 inches'], ['36', '36 inches'], ['48', '48 inches'], ['0', 'No range or cooktop']] },
    { id: 'light', q: 'Where do you want LED lights?', multi: 1, o: [['lightUnder', 'Under wall cabinets'], ['lightAbove', 'Above wall cabinets'], ['lightToe', 'At the floor']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['island', 'Island'], ['islandSink', 'Sink in the island'], ['pantry', 'Tall pantry'], ['ovenTower', 'Wall ovens']] }],
  pantry: [
    { id: 'plan', q: 'How should the pantry be laid out?', o: [ANY, ['counter', 'Counters with storage above'], ['mixed', 'Counters and tall cabinets'], ['tall', 'Tall cabinets on the main wall']] },
    { id: 'uppers', q: 'What goes above the counters?', o: [ANY, ['shelves', 'Open shelves'], ['doors', 'Closed cabinets'], ['glass', 'Glass doors'], ['none', 'Nothing above']] },
    { id: 'base', q: 'What should the lower cabinets have?', o: [ANY, ['drawers', 'Mostly drawers'], ['mixed', 'A mix'], ['doors', 'Mostly doors'], ['open', 'Open shelves']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['cold', 'Refrigerator'], ['microw', 'Microwave'], ['basin1', 'Sink']] }],
  laundry: [
    { id: 'wd', q: 'Which washer and dryer?', o: [ANY, ...Object.entries(RB.WD).map(([k, v]) => [k, v[0]]), ['none', 'No washer or dryer']] },
    { id: 'uppers', q: 'What do you want on the walls?', o: [ANY, ['doors', 'Closed cabinets'], ['glass', 'Glass doors'], ['shelves', 'Floating shelves'], ['none', 'Nothing on the walls']] },
    { id: 'base', q: 'What should the lower cabinets have?', o: [ANY, ['drawers', 'Mostly drawers'], ['mixed', 'A mix'], ['doors', 'Mostly doors']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['basin1', 'Sink'], ['broom', 'Tall broom cabinet']] }],
  bar: [
    { id: 'kind', q: 'Dry bar or wet bar?', o: [ANY, ['dry', 'Dry bar, no sink'], ['wet', 'Wet bar, with a sink']] },
    { id: 'bev', q: 'Which beverage fridge?', o: [ANY, ['24', '24 inches wide'], ['15', '15 inches wide'], ['0', 'No fridge']] },
    { id: 'plan', q: 'How should the bar be laid out?', o: [ANY, ['counter', 'One long counter'], ['mixed', 'Counter with tall cabinets']] },
    { id: 'uppers', q: 'What goes above the counter?', o: [ANY, ['shelves', 'Floating shelves'], ['glass', 'Glass doors'], ['doors', 'Closed cabinets'], ['none', 'Nothing above']] },
    { id: 'base', q: 'What should the lower cabinets have?', o: [ANY, ['drawers', 'Mostly drawers'], ['mixed', 'A mix'], ['doors', 'Mostly doors'], ['open', 'Open shelves']] },
    { id: 'light', q: 'Where do you want lights?', multi: 1, o: [['lightUnder', 'Over the counter'], ['lit', 'Inside glass cabinets']] }],
  bath: [
    { id: 'sinks', q: 'How many sinks?', o: [ANY, ['1', 'One'], ['2', 'Two'], ['0', 'No sink']] },
    { id: 'basin', q: 'Which sink shape?', o: [ANY, ['oval', 'Oval'], ['rect', 'Rectangle']] },
    { id: 'vanity', q: 'Which kind of vanity?', o: [ANY, ['standard', 'Built in'], ['floating', 'Floating'], ['furniture', 'On legs']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['linen', 'Tall linen cabinet'], ['tower', 'Cabinet between two sinks']] }],
  office: [
    { id: 'desk', q: 'How many people work here?', o: [ANY, ['single', 'One'], ['double', 'Two'], ['none', 'No desk']] },
    { id: 'storage', q: 'What goes beside the desk?', o: [ANY, ['bookcases', 'Open bookcases'], ['closed', 'Closed cabinets'], ['mixed', 'Glass doors'], ['none', 'Nothing tall']] },
    { id: 'above', q: 'What goes above the desk?', o: [ANY, ['shelves', 'Shelves'], ['cabinets', 'Cabinets'], ['none', 'Nothing']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['files', 'File drawers']] }],
  media: [
    { id: 'tv', q: 'How big is the TV?', o: [ANY, ['0', 'No TV'], ...RB.TVS.map(n => [String(n), n + ' inch'])] },
    { id: 'layout', q: 'Which layout?', o: [ANY, ['towers', 'Tall cabinets each side'], ['fireplace', 'Fireplace in the middle'], ['floating', 'Floating console']] },
    { id: 'surround', q: 'What should go on the wall in the middle?', o: [ANY, ['stack', 'Stacked stone'], ['stone', 'Natural stone'], ['shiplap', 'Wood shiplap'], ['plaster', 'Plaster'], ['tile', 'Large tile']] },
    { id: 'storage', q: 'How should storage look?', o: [ANY, ['shelves', 'Floating shelves'], ['open', 'Open bookcases'], ['mixed', 'Glass doors'], ['closed', 'Hide everything']] },
    { id: 'must', q: 'What must it have?', multi: 1, o: [['bridge', 'Upper cabinets in the middle']] }]
};
RB.questions = g => [...OWN[g], ...COMMON];

const P = (name, wood = 'Maple') => ({ kind: 'paint', name, wood }), S = (name, wood) => ({ kind: 'stain', name, wood }), N = wood => ({ kind: 'natural', name: 'Natural', wood });
const stone = n => ({ look: RB.STONES[n][0], color: RB.STONES[n][1], veins: !!RB.STONES[n][2] }), white = stone(2), sand = stone(0), coal = stone(13);
// what each appliance answer means. 'range' stays as answered
const APPS = { simple: { micro: 'otr' }, cab: { micro: 'drawer' }, wall: { cook: 'cooktop', ovens: 'combo' }, large: { fridge: 'bi48', micro: 'drawer' }, hide: { fridge: 'bi36', micro: 'drawer', panels: ['fridge', 'dw'] } };
// cabinets, second finish, counter, backsplash
const LOOKS = {
  light: [[P('White Dove'), S('Light Walnut', 'Oak'), white, '#EDE9DF'], [P('Alabaster'), P('Accessible Beige'), sand, '#E6DECF'], [P('Natural Cream'), S('American Walnut', 'Alder'), coal, '#E4DED0']],
  tint: [[P('Evergreen Fog'), N('Oak'), white, '#E9E6DC'], [P('Sea Salt'), P('White Dove'), white, '#EDEBE3'], [P('Waterloo'), S('Light Walnut', 'Oak'), white, '#DFE0DC']],
  dark: [[P('Hale Navy'), N('Oak'), white, '#EDE9DF'], [P('Pewter Green'), S('Light Walnut', 'Oak'), white, '#E4DED0'], [P('Iron Ore'), S('American Walnut', 'Alder'), coal, '#CFC8BC']],
  blond: [[N('Oak'), P('White Dove'), white, '#EDE9DF'], [N('Maple'), P('Alabaster'), sand, '#E6DECF'], [S('Light Walnut', 'Oak'), P('Iron Ore'), coal, '#D9D2C4']],
  brown: [[S('Walnut', 'Alder'), P('Alabaster'), white, '#E9E3D6'], [S('Spiced Walnut', 'Maple'), P('Natural Cream'), sand, '#E6DECF'], [S('Espresso', 'Oak'), S('Light Walnut', 'Oak'), white, '#DCD5C8']]
};
LOOKS[''] = [LOOKS.light[0], LOOKS.blond[0], LOOKS.dark[1]];
const DOOR = { '': [3, 1, 5], modern: [1, 2, 1], shaker: [3, 2, 3], trad: [4, 5, 4], farm: [6, 3, 6] };
const METAL = { '': ['Champagne Bronze', 'Matte Black', 'Satin Nickel'], modern: ['Matte Black', 'Satin Nickel', 'Champagne Bronze'], trad: ['Oil-Rubbed Bronze', 'Satin Nickel', 'Champagne Bronze'], farm: ['Matte Black', 'Oil-Rubbed Bronze', 'Satin Nickel'] };
// what each design does where the visitor has no preference
const VARY = {
  kitchen: { base: ['mixed', 'drawers', 'mixed'], uppers: ['glass', 'open', 'doors'], sink: ['undermount', 'undermount', 'farmhouse'], range: [30, 30, 36], apps: ['cab', 'wall', 'large'] },
  pantry: { plan: ['counter', 'tall', 'mixed'], uppers: ['shelves', 'shelves', 'glass'], base: ['mixed', 'drawers', 'drawers'] },
  laundry: { wd: ['side', 'stack', 'ped'], uppers: ['doors', 'shelves', 'doors'], base: ['mixed', 'mixed', 'doors'] },
  bar: { kind: ['dry', 'wet', 'wet'], bev: ['24', '24', '24'], plan: ['counter', 'counter', 'mixed'], uppers: ['shelves', 'glass', 'glass'], base: ['mixed', 'doors', 'drawers'] },
  bath: { sinks: [1, 1, 2], vanity: ['standard', 'floating', 'furniture'], basin: ['oval', 'rect', 'oval'] },
  office: { desk: ['single', 'single', 'single'], storage: ['bookcases', 'closed', 'mixed'], above: ['cabinets', 'shelves', 'shelves'] },
  media: { layout: ['towers', 'floating', 'fireplace'], surround: ['plaster', 'tile', 'stack'], tv: [65, 65, 65], storage: ['mixed', 'closed', 'open'] }
};
const lab = (g, id, v) => { const q = RB.questions(g).find(x => x.id === id), o = q && q.o.find(x => x[0] === v); return o ? o[1] : ''; };
const LEAD = [['The closest match to your answers.'], ['A lighter-handed take on the same answers.'], ['The boldest of the three, with two finishes.']];

RB.quizDesigns = (g, a) => {
  a = a || {}; const must = Array.isArray(a.must) ? a.must : [], ok = (id, v) => !!lab(g, id, v), one = id => a[id] && ok(id, a[id]) ? a[id] : '';
  return [0, 1, 2].map(i => {
    const [finish, accent, counter, tile] = LOOKS[one('color')][i], style = one('style'), door = DOOR[style][i];
    const s = { door, finish, accent, counter, handles: one('metal') || (METAL[style] || METAL[''])[i], splash: { kind: 'tile', color: tile } };
    for (const [k, v] of Object.entries(VARY[g])) s[k] = one(k) || v[i];
    for (const [k] of (RB.questions(g).find(q => q.id === 'must') || { o: [] }).o) s[k] = must.includes(k);
    if (g === 'kitchen') { const lights = Array.isArray(a.light) ? a.light : []; for (const [k] of RB.questions(g).find(q => q.id === 'light').o) s[k] = lights.includes(k); s.range = +s.range; Object.assign(s, APPS[s.apps]); delete s.apps; if (s.micro === 'otr') { if (one('range') && s.range > 30) s.micro = 'drawer'; else s.range = 30; } if (s.cook === 'cooktop' && s.range === 48) s.cook = 'rangetop'; if (s.ovenTower && !s.ovens) s.ovens = s.micro ? 'single' : 'combo'; if (s.islandSink) s.island = true; else delete s.islandSink; s.hood = { modern: 'box', trad: 'curved', farm: 'tapered', shaker: 'tapered' }[style] || ['tapered', 'box', 'curved'][i]; s.accentOn = i === 1 ? 'none' : s.island ? 'island' : i === 2 ? 'lower' : 'none'; if (i === 1 && s.base === 'drawers') s.splash = { kind: 'slab', color: counter.color }; }
    if (g === 'kitchen') { if (one('sink') === 'none') { s.basin1 = false; s.sink = 'undermount'; } if (one('range') === '0') { s.cook = 'none'; s.range = 30; if (s.micro === 'otr') s.micro = 'drawer'; } }
    if (g === 'bath') { if (s.tower) { if (!one('sinks')) s.sinks = 2; if (!one('vanity')) s.vanity = 'standard'; } s.accentOn = i === 2 && s.linen ? 'tall' : 'none'; s.splash.kind = i === 0 ? 'slab' : 'tile'; }
    // with nothing picked, the first media wall is the one the page opens with
    if (g === 'media' && i === 0 && ['', 'towers'].includes(one('layout')) && !one('surround')) { const d = RB.PRESETS.media[0]; s.bridge = one('storage') !== 'shelves'; s.over = d.over; s.crown = d.crown; if (!(+one('tv') > 85)) { s.sideL = d.sideL; s.sideR = d.sideR; } if (!one('tv')) s.tv = d.tv; if (!one('color')) Object.assign(s, { finish: d.finish, accent: d.accent }); if (!one('style')) s.door = d.door; if (!one('metal')) s.handles = d.handles; }
    if (g === 'media') { s.surround = { kind: s.surround }; if (one('surround') && !one('layout')) s.layout = 'fireplace'; if (s.bridge && !one('layout')) s.layout = 'towers'; s.splash = { kind: 'slab', color: tile }; }
    // beside a fireplace: hiding everything means low cabinets with doors and nothing open above them. It must not add cabinets (Chris, 2026-12-30)
    if (g === 'media' && s.layout === 'fireplace') s.storage = { shelves: 'shelves', open: 'tallopen', mixed: 'tallglass', closed: 'none' }[one('storage')] || (one('layout') || one('surround') ? ['shelves', 'tallglass', 'closed'][i] : 'shelves');
    if (g === 'media' && one('tv') === '0' && s.layout === 'towers') s.shelfTop = true;
    if (g === 'media' && one('storage') === 'closed') { s.shelfTop = false; s.over = 'doors'; }
    if (g === 'pantry') { s.fridge = s.cold ? i === 2 ? 'bi36' : 'fd36' : 'none'; s.micro = s.microw ? 'drawer' : 'none'; delete s.cold; delete s.microw; s.shelfRows = 3; s.splash.kind = 'none'; s.accentOn = i === 2 ? 'lower' : 'none'; }
    if (g === 'bar') { const lights = Array.isArray(a.light) ? a.light : []; s.basin1 = s.kind === 'wet'; delete s.kind; s.bev = +s.bev; s.shelfRows = 2; s.lightUnder = lights.includes('lightUnder'); if (lights.includes('lit') || !lights.length && i) s.lightGlass = 'puck'; if (lights.includes('lit') && !one('uppers')) s.uppers = 'glass'; s.accentOn = i === 2 ? 'lower' : 'none'; }
    if (g === 'laundry') { if (!must.length) s.broom = i !== 2; s.wdColor = ['white', 'graphite', 'white'][i]; s.accentOn = i === 2 ? 'lower' : 'none'; }
    if (g === 'office' || g === 'media') s.accentOn = 'none';
    s.name = `${s.finish.kind === 'natural' ? 'Natural ' + s.finish.wood.toLowerCase() : s.finish.name} ${RB.DOORS[s.door - 1][1].toLowerCase()}`;
    s.idea = LEAD[i][0].replace(', with two finishes', RB.finishName(s.finish) !== RB.finishName(s.accent) && s.accentOn !== 'none' ? ', with two finishes' : '');
    s.why = RB.questions(g).flatMap(q => q.multi ? (l => l.length ? [`${q.q} ${l.join(', ')}`] : [])((Array.isArray(a[q.id]) ? a[q.id] : []).map(m => lab(g, q.id, m)).filter(Boolean)) : one(q.id) ? [`${q.q} ${lab(g, q.id, a[q.id])}`] : []).slice(0, 11);
    return s;
  });
};

/* Plain notes where the room could not hold what a design asked for. */
const feet = w => `${Math.floor(w / 12)}' ${Math.round(w % 12)}"`;
RB.noIsland = r => r.depth < 130 ? `An island needs a room at least ${feet(130)} deep, measured out from the main wall. This room is ${feet(r.depth)}, so no island is shown.` : `An island needs a main wall longer than ${feet(r.shape === 'one' ? 120 : r.shape === 'U' ? 168 : 138)}, so there is room to walk around it. This wall is ${feet(r.A)}, so no island is shown.`;
RB.lengthNote = plan => {
  const I = plan.island, W = plan.spec.islandW, r = plan.room; if (!I || !W || Math.abs(I.len - W) < .1) return '';
  const keep = { one: `2' 6" to walk past each end`, U: `the side cabinets and 3' 6" to walk on each side` }[r.shape] || `the side cabinets, 3' 6" to walk beside them and 3' at the other end`;
  return W > I.max ? `${feet(W)} is too long for this room. The main wall is ${feet(r.A)}, and it needs ${keep}. The longest island that fits is ${feet(I.max)}, so ${feet(I.used)} is shown.` : I.len < W ? `The cabinets picked for the island cannot stretch to ${feet(W)}, so ${feet(I.used)} is shown. Add a cabinet to make it longer.` : `The cabinets picked for the island need at least ${feet(I.used)}. Remove one to make it shorter.`;
};
RB.overNote = plan => { const I = plan.island, q = plan.spec.overhang; return I && I.overhang > 2 && I.overhang < q ? `${q} inches does not fit. The room is ${feet(plan.room.depth)} deep, and there must be room to walk behind the island. ${I.overhang} inches is the most that fits.` : ''; };
RB.notes = plan => {
  const s = plan.spec, r = plan.room, n = [], cabs = Object.values(plan.walls).flat().filter(c => c.kind === 'cab'), has = f => cabs.some(c => f.includes(c.fam));
  for (const q of plan.unspot || []) n.push(RB.isAdded(q.key) ? 'A cabinet you added no longer fits, so it was left out. It comes back if there is room again.' : `The ${RB.MOVES[q.key]} went back to its usual place, because it no longer fits where you moved it.`);
  for (const k in plan.noOver || {}) n.push('The cabinets above the window were left out. ' + plan.noOver[k]);
  if (r.group === 'kitchen') {
    if (s.island && !plan.island) n.push(RB.noIsland(r));
    if (plan.island) n.push(`This island needs about ${feet(66 + plan.island.d + plan.island.overhang + 36)} from the main wall, including a 3 ft walkway behind it. Please check your room depth.`);
    if (s.islandSink && plan.island && !plan.island.sink) n.push('A sink needs a longer island, so it stays on the wall.');
    const all = Object.values(plan.walls).flat(), I = plan.island, its = [...all, ...(I ? I.items : [])], cook = all.find(c => ['range', 'cooktop', 'rangetop'].includes(c.kind)), front = t => its.some(c => (c.fronts || []).some(f => t.includes(f.t)));
    
    { const P = plan.spots || {}, k = P.sink; if (k && k.wall !== 'I') for (const d of ['dw', 'dw2']) if (P[d] && (P[d].wall !== k.wall || Math.abs(P[d].x - k.x) - (P[d].w + k.w) / 2 > 36)) { n.push(`The ${RB.MOVES[d]} is more than 3 feet from the sink. Closer is better for its drain hose and for loading.`); break; } }
    if (s.pantry && !has(['T', 'T3D'])) n.push('The pantry cabinet does not fit on these walls, so it was left out.');
    if (s.ovens !== 'none' && !front(['oven'])) n.push('Wall ovens do not fit on these walls, so they were left out.');
    if (cook && cook.kind !== s.cook) n.push(`With no room for a wall oven, a range is shown instead of a ${s.cook}.`);
    if (plan.cook && plan.cook < s.range) n.push(`A ${s.range} inch ${s.cook} needs a longer wall, so ${plan.cook} inches is shown.`);
    if (plan.fridge && plan.fridge !== s.fridge) n.push(`The refrigerator you picked (${RB.FRIDGES[s.fridge][0]}) does not fit on this wall, so a smaller one is shown (${RB.FRIDGES[plan.fridge][0]}).`);
    if (s.micro === 'otr' && !plan.otr) n.push(`A microwave over the range only works with a 30 inch range. ${plan.cook > 30 ? `This one is ${plan.cook} inches, so the` : 'The'} microwave is shown in a drawer instead.`);
    if (s.micro === 'island' && !(I && I.items.some(c => (c.fronts || []).some(f => f.t === 'mdraw')))) n.push('The microwave does not fit in an island here, so another spot is used.');
    if (plan.noMicro) n.push('There is no cabinet wide enough for the microwave.');
    const dws = its.filter(c => c.kind === 'dw').length; if (dws < s.dws) n.push(dws ? 'Two dishwashers do not fit, so one is shown.' : 'The dishwasher does not fit on these walls.');
    if (I && RB.lengthNote(plan)) n.push(RB.lengthNote(plan)); if (I && RB.overNote(plan)) n.push(RB.overNote(plan));
    if (I && !I.table && I.d < s.islandD) n.push('A deeper island needs more room depth, so a narrower one is shown.');
    if (I && I.overhang > 12 && I.legs === 'none') n.push(`An overhang of ${I.overhang} inches needs countertop brackets. They are in the picture and the list.`);
    if (s.lightAbove && !RB.runs(plan, 'above').length) n.push('There is no room above the wall cabinets for lights.');
    for (const [k, w] of Object.entries(r.wins)) if (w && plan.walls[k]) { const over = plan.walls[k].filter(c => ['cab', 'fridge', 'range', 'hoodx', 'otr'].includes(c.kind) && (c.y || 0) + c.h > w.y + 1 && (c.y || 0) < w.y + w.h && c.x < w.center + w.w / 2 - 1 && c.x + c.w > w.center - w.w / 2 + 1), on = `the window on the ${RB.WALLNAMES[k]}`;
      if (over.length) n.push(over.some(c => c.kind === 'fridge') ? `The refrigerator covers part of ${on}. Move the window or the refrigerator.` : `A cabinet covers part of ${on}. Move the window, or try another layout.`); else if (plan.spots.range && plan.spots.range.wall === k && Math.abs(plan.spots.range.x - w.center) < (plan.spots.range.w + w.w) / 2) n.push(`The range is in front of ${on}. Move the window or the range.`); }
    if (all.length && s.fridge !== 'none' && !all.some(c => c.kind === 'fridge')) n.push('The refrigerator does not fit on these walls. Try another layout.');
  }
  if ((plan.noFill || []).length) { const w = [...new Set(plan.noFill.map(q => RB.WALLNAMES[q[0]]))]; n.push(`The ${w.join(' and the ')} ${w.length > 1 ? 'are' : 'is'} full from end to end, so there is no room for the filler that goes between a cabinet and the wall. Make one cabinet there 3 inches narrower.`); }
  for (const [k, s, w] of (plan.oddFill || []).filter((q, i, a) => a.findIndex(z => z[0] === q[0] && z[1] === q[1]) === i)) { const e = Math.round(w * 8), t = [Math.floor(e / 8) || '', e % 8 ? ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][e % 8] : ''].filter(Boolean).join('-'); n.push(`The wall filler on the ${s === 'l' ? 'left' : 'right'} end of the ${RB.WALLNAMES[k]} is ${t}" wide here instead of 1-1/2", because no cabinet beside it can take up the difference. Another width for one of the cabinets there can fix it.`); }
  for (const q of plan.winLow || []) n.push(q[1]);
  if (r.penGone) n.push('Peninsulas are only offered in kitchens, so the one in this design was left out. For a second wall of cabinets, pick an L or U under Cabinet layout.');
  if (['pantry', 'laundry', 'bar'].includes(r.group)) {
    const all = Object.values(plan.walls).flat(), W = RB.WD[s.wd];
    if (r.group === 'laundry') {
      if (s.wd === 'none') { /* none asked for */ } else if (!plan.wd) n.push('The washer and dryer do not fit on this wall. Try a longer wall or another layout.'); else if (plan.wd !== s.wd) n.push(`${W[0]} needs ${feet(W[1])} of wall, so stacked machines are shown.`);
      if (plan.wd) n.push('Washers and dryers differ in size. Send us the model numbers, and the shop sizes the space to match, with room for hoses and vents.');
      if (s.broom && !has(['TB'])) n.push('The broom cabinet does not fit on these walls, so it was left out.');
    } else if (r.group === 'bar') {
      if (s.plan === 'mixed' && !has(['T'])) n.push('Tall cabinets do not fit on these walls, so they were left out.');
      if (s.bev && !(plan.spots || {}).bev) n.push('The beverage fridge does not fit on these walls, so it was left out.');
    } else {
      if (s.fridge !== 'none' && !plan.fridge) n.push('The refrigerator does not fit on these walls, so it was left out.'); else if (plan.fridge && plan.fridge !== s.fridge) n.push(`The refrigerator you picked does not fit on this wall, so a smaller one is shown (${RB.FRIDGES[plan.fridge][0]}).`);
      if (s.plan !== 'counter' && !has(['T', 'T3D'])) n.push('Tall cabinets do not fit on these walls.'); if (plan.noMicro) n.push('There is no cabinet wide enough for the microwave.');
    }
    if (s.basin1 && !all.some(c => c.kind === 'sink')) n.push('The sink does not fit on these walls, so it was left out.');
  }
  if (!RB.kit(r.group) && r.wins.A) {
    if (plan.beside) n.push(`The cabinets stand to the ${plan.beside} of the window on the main wall.`);
    if (plan.winHit) n.push('This design covers part of the window on the main wall. Move the window, make it smaller, or try another layout.');
    if (plan.winOut) n.push(r.group === 'bath' ? 'The window takes the place of a mirror or wall cabinet above the vanity.' : 'What would hang in front of the window on the main wall was left out.');
  }
  if (r.group === 'bath') {
    if (s.sinks === 2 && plan.sinks < 2) n.push('Two sinks do not fit on this wall, so one is shown.');
    if (s.linen && !has(['VT'])) n.push('The linen cabinet does not fit beside the vanity, so it was left out.');
    if (s.tower && !has(['VCT'])) n.push('The cabinet between the sinks needs two sinks and a built-in vanity, so it was left out.');
    if (s.vanity === 'furniture' && !has(['VFS'])) n.push('The vanity on legs starts at 30 inches wide, so a built-in vanity is shown.');
  }
  if (r.group === 'office') {
    if (s.desk === 'double' && r.A < 114) n.push(`A desk for two needs about 9' 6" of wall, so a desk for one is shown.`);
    if (s.storage !== 'none' && !has(['TFH', 'TBL'])) n.push('Tall cabinets do not fit beside the desk on this wall.');
  }
  if (r.group === 'media') {
    if (plan.layout !== s.layout) n.push('This wall is too short for that layout, so a floating console is shown.');
    if (plan.layout === 'fireplace' && s.fire && plan.fire < s.fire) n.push(plan.fire ? `A ${s.fire} inch fireplace needs a wider buildout, so ${plan.fire} inches is shown.` : 'This buildout is too narrow for a fireplace.');
    if (plan.layout === 'fireplace' && s.build && Math.abs(plan.build - s.build) > 3) n.push(`The buildout is shown ${Math.round(plan.build)} inches wide so the sides still fit.`);
    if (s.tv && plan.layout === 'floating' && s.storage === 'shelves' && !plan.sideS) n.push('There is no room for shelves beside this TV. A smaller TV or a wider wall makes room.');
    if (!s.tv) { const n1 = RB.midShelves(plan); if (s.shelfTop && n1 < (s.shelves || 1)) n.push(n1 ? `There is room for ${n1} ${n1 > 1 ? 'shelves' : 'shelf'} in the middle.` : 'There is no room for a shelf above the TV here.'); }
    else if (s.shelfTop && !(plan.walls.A || []).some(c => c.fam === 'FS' && !c.added && c.y > (((plan.walls.A || []).find(q => q.kind === 'tv') || {}).y || 0) + 24 && Math.abs(c.x + c.w / 2 - (((plan.walls.A || []).find(q => q.kind === 'tv') || {}).x || 0)) < 2)) n.push('There is no room for a shelf above the TV here.');
    if (plan.sides) ['sideL', 'sideR'].forEach((k, i) => { if (s[k] && Math.abs(plan.sides[i] - s[k]) > 3) n.push(`The ${i ? 'right' : 'left'} side is shown ${Math.round(plan.sides[i])} inches wide, because ${s[k]} does not fit this wall.`); });
    const tv = Object.values(plan.walls).flat().find(c => c.kind === 'tv'); if (tv && tv.size !== s.tv) n.push(`A ${s.tv} inch TV does not fit this wall, so a ${tv.size} inch TV is shown.`);
    if (s.bridge && plan.layout !== 'towers') n.push('Cabinets above the TV need tall cabinets each side, so they were left out.');
    if (s.bridge && plan.layout === 'towers' && !has(['WL'])) n.push('There is not enough height for cabinets above the TV.');
  }
  for (const q of RB.topBad ? RB.topBad(plan) : []) n.push(q[1] + ' This design still has it from before. You can change it under Countertop.');
  if (s.crown !== 'none' && plan.canCrown && !plan.crown && !(['pantry', 'laundry', 'bar'].includes(r.group) && ['shelves', 'none'].includes(s.uppers))) n.push('That crown moulding does not fit under the ceiling, so it was left out.');
  if (s.crownUp && plan.crown && !plan.crown.up) n.push('The crown does not reach the ceiling with these cabinet heights. See Crown moulding under Change this design.');
  if (s.upTop && !['shelves', 'none'].includes(s.uppers) && plan.H && !plan.H.hi) n.push(`A ${s.upTop} inch second row of wall cabinets does not fit under this ceiling, so it was left out.`);
  if (plan.lost) n.push(`${plan.lost === 1 ? 'One cabinet change does' : plan.lost + ' cabinet changes do'} not fit this layout, so ${plan.lost === 1 ? 'it was' : 'they were'} left out.`);
  return n.map(t => RB.tvWords(s, t));
};
}
