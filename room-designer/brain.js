/* Room types and the starter design for each. */
{
const RB = globalThis.RB;
RB.GROUPS = { kitchen: 'Kitchen', pantry: 'Pantry', laundry: 'Laundry room', bar: 'Bar', bath: 'Bath', office: 'Home office', media: 'Media wall' };
const P = (name, wood = 'Maple') => ({ kind: 'paint', name, wood }), S = (name, wood) => ({ kind: 'stain', name, wood }), N = wood => ({ kind: 'natural', name: 'Natural', wood });
const stone = n => ({ look: RB.STONES[n][0], color: RB.STONES[n][1], veins: !!RB.STONES[n][2] }), wq = stone(2), soap = stone(13), sand = stone(0);
RB.PRESETS = {
  kitchen: [
    { name: 'Bright shaker', idea: 'White shaker cabinets with an oak island and glass doors beside the hood.', door: 3, finish: P('White Dove'), accent: S('Light Walnut', 'Oak'), accentOn: 'island', handles: 'Champagne Bronze', counter: wq, splash: { kind: 'tile', color: '#EDE9DF' }, uppers: 'glass', base: 'mixed', hood: 'tapered', sink: 'farmhouse', pantry: true, island: true, micro: 'drawer', lightUnder: true },
    { name: 'Natural oak', idea: 'Flat oak doors, drawers all along the base and open shelves by the hood.', door: 1, finish: N('Oak'), accent: N('Oak'), accentOn: 'none', handles: 'Matte Black', counter: sand, splash: { kind: 'slab', color: sand.color }, uppers: 'open', base: 'drawers', hood: 'box', sink: 'undermount', pantry: false, island: false, cook: 'cooktop', ovens: 'combo', range: 36, panels: ['fridge', 'dw'], fridge: 'bi36' },
    { name: 'Deep green classic', idea: 'Dark green lower cabinets under pale uppers, with a curved hood.', door: 5, finish: P('Alabaster'), accent: P('Pewter Green'), accentOn: 'lower', handles: 'Oil-Rubbed Bronze', counter: soap, splash: { kind: 'tile', color: '#E4DED0' }, uppers: 'doors', base: 'mixed', hood: 'curved', sink: 'farmhouse', pantry: true, island: true }],
  pantry: [
    { name: 'White with oak shelves', idea: 'Counters on three sides with drawers and doors below, and open oak shelves above.', door: 3, finish: P('White Dove'), accent: S('Light Walnut', 'Oak'), handles: 'Champagne Bronze', counter: wq, splash: { kind: 'none', color: '#F1EFEA' }, plan: 'counter', uppers: 'shelves', shelfRows: 3, base: 'mixed' },
    { name: 'Tall green storage', idea: 'Tall pantry cabinets along the main wall, for the most storage.', door: 3, finish: P('Pewter Green'), accent: N('Oak'), handles: 'Matte Black', counter: wq, splash: { kind: 'none', color: '#F1EFEA' }, plan: 'tall', uppers: 'shelves', base: 'drawers' },
    { name: 'Natural oak', idea: 'Oak cabinets with glass doors above a counter.', door: 1, finish: N('Oak'), accent: P('White Dove'), handles: 'Matte Black', counter: wq, splash: { kind: 'tile', color: '#EFECE4' }, plan: 'mixed', uppers: 'glass', base: 'drawers' }],
  laundry: [
    { name: 'Sage laundry', idea: 'Wall cabinets over the washer and dryer, a counter for folding, and a tall broom cabinet.', door: 3, finish: P('Evergreen Fog'), accent: N('Oak'), handles: 'Champagne Bronze', counter: wq, splash: { kind: 'tile', color: '#EFECE4' }, wd: 'side', basin1: false, broom: true, uppers: 'doors', base: 'mixed' },
    { name: 'Stacked and simple', idea: 'Stacked machines leave more room for counter and cabinets.', door: 1, finish: P('White Dove'), accent: S('Light Walnut', 'Oak'), handles: 'Matte Black', counter: wq, splash: { kind: 'tile', color: '#D8DAD2' }, wd: 'stack', wdColor: 'graphite', basin1: false, broom: true, uppers: 'shelves', base: 'mixed' },
    { name: 'Navy on pedestals', idea: 'Machines raised on pedestals, so there is less bending, with cabinets above.', door: 3, finish: P('Hale Navy'), accent: N('Oak'), handles: 'Satin Nickel', counter: wq, splash: { kind: 'tile', color: '#EFECE4' }, wd: 'ped', basin1: false, broom: false, uppers: 'doors', base: 'doors' }],
  bar: [
    { name: 'White with oak shelves', idea: 'A dry bar with floating oak shelves over the counter and a beverage fridge below.', door: 3, finish: P('White Dove'), accent: S('Light Walnut', 'Oak'), handles: 'Champagne Bronze', counter: wq, splash: { kind: 'tile', color: '#EDE9DF' }, basin1: false, bev: 24, plan: 'counter', uppers: 'shelves', shelfRows: 2, base: 'mixed' },
    { name: 'Oak wet bar', idea: 'A small sink beside the beverage fridge, with lit glass doors above.', door: 1, finish: N('Oak'), accent: P('White Dove'), handles: 'Matte Black', counter: wq, splash: { kind: 'tile', color: '#EDE9DF' }, basin1: true, bev: 24, plan: 'counter', uppers: 'glass', lightGlass: 'puck', base: 'doors' },
    { name: 'Deep green bar', idea: 'A wet bar between tall cabinets, with lit glass doors above.', door: 3, finish: P('Pewter Green'), accent: S('Light Walnut', 'Oak'), handles: 'Champagne Bronze', counter: wq, splash: { kind: 'tile', color: '#E4DED0' }, basin1: true, bev: 24, plan: 'mixed', uppers: 'glass', lightGlass: 'puck', base: 'drawers' }],
  bath: [
    { name: 'Soft sage', idea: 'A built-in shaker vanity with a drawer stack and brass handles.', door: 3, finish: P('Evergreen Fog'), handles: 'Champagne Bronze', counter: wq, splash: { kind: 'slab', color: '#F1EFEA' }, vanity: 'standard', sinks: 2, tower: true, linen: false },
    { name: 'Floating oak', idea: 'A wall-hung oak vanity that leaves the floor clear, with a linen tower.', door: 1, finish: S('Honey', 'Oak'), handles: 'Matte Black', counter: wq, splash: { kind: 'tile', color: '#D8DAD2' }, vanity: 'floating', sinks: 1, linen: true },
    { name: 'Navy furniture', idea: 'A freestanding-look vanity on legs in deep navy.', door: 4, finish: P('Hale Navy'), handles: 'Satin Nickel', counter: wq, splash: { kind: 'tile', color: '#EFECE4' }, vanity: 'furniture', sinks: 2, linen: false }],
  office: [
    { name: 'Library blue', idea: 'Open bookcases each side of a desk, with cabinets above.', door: 3, finish: P('Waterloo'), accent: S('Walnut', 'Alder'), handles: 'Champagne Bronze', desk: 'single', storage: 'bookcases', above: 'cabinets', files: true },
    { name: 'Quiet oak', idea: 'Closed oak storage to hide the clutter, with two long shelves over the desk.', door: 1, finish: N('Oak'), accent: N('Oak'), handles: 'Matte Black', desk: 'single', storage: 'closed', above: 'shelves', files: true },
    { name: 'White with walnut', idea: 'Glass-front towers, a walnut desktop and room for two when the wall allows.', door: 2, finish: P('Alabaster'), accent: S('American Walnut', 'Alder'), handles: 'Satin Nickel', desk: 'double', storage: 'mixed', above: 'shelves', files: true }],
  media: [
    { name: 'Walnut built-in', idea: 'Tall glass-door cabinets frame the TV, with open cabinets above it and low drawers below.', door: 2, finish: S('American Walnut', 'Maple'), accent: S('American Walnut', 'Maple'), handles: 'Matte Black', layout: 'towers', storage: 'mixed', tv: 75, bridge: true, over: 'open', crown: 'FST4-B', sideL: 48, sideR: 48 },
    { name: 'Fireplace wall', idea: 'A linear fireplace under the TV, with painted cabinets and oak shelves.', door: 3, finish: P('Alabaster'), accent: S('Light Walnut', 'Oak'), handles: 'Champagne Bronze', splash: { kind: 'slab', color: '#CFC8BC' }, layout: 'fireplace', storage: 'shelves', tv: 65 },
    { name: 'Floating console', idea: 'A long wall-hung console with one tall bookcase.', door: 1, finish: P('Iron Ore'), accent: N('Oak'), handles: 'Matte Black', layout: 'floating', storage: 'open', tv: 65 }]
};
}
