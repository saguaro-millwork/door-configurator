/* The page: steps, photos, conversation, designs. */
{
const RB = globalThis.RB, SITE = globalThis.SITE, $ = id => document.getElementById(id), MAX = 10;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.filter(q => q != null)); return e; };
const START = { kitchen: { shape: 'L-left', A: 168, side: 132, ceiling: 102 }, bath: { A: 84, ceiling: 96, floorKind: 'tile', floorColor: '#C9C2B6' }, office: { A: 150, ceiling: 96 }, media: { A: 186, ceiling: 96 }, pantry: { shape: 'U', A: 108, side: 96, ceiling: 96 }, laundry: { A: 162, ceiling: 96, floorKind: 'tile', floorColor: '#C9C2B6' }, bar: { A: 126, ceiling: 96 } };
const fresh = g => ({ group: g, room: { depth: 180, ...START[g] }, touched: {}, chat: [], space: '', insp: '', seen: '', designs: [], sel: 0, mode: 'chat', quiz: {} });
let st = fresh('kitchen'), pics = { S: [], I: [] }, sample = null, lim = null, down = null, view = null, ctl = null, basic = !!globalThis.SITE, tab = 'setup', pickd = null, why = '', cur = null, ed = null;

// ---------- sizes
const inches = v => { v = String(v).trim().toLowerCase().replace(/[’′]/g, "'").replace(/[”″]|''/g, '"'); let m;
  if ((m = v.match(/^(\d+(?:\.\d+)?)\s*(?:'|ft|feet|foot)\s*(\d+(?:\.\d+)?)?\s*(?:"|in|inches)?$/))) return +m[1] * 12 + +(m[2] || 0);
  if ((m = v.match(/^(\d+(?:\.\d+)?)\s*(?:"|in|inches)?$/))) return +m[1] < 25 && !/"|in/.test(v) ? +m[1] * 12 : +m[1]; return NaN; };
const feet = n => { n = Math.round(n); return `${Math.floor(n / 12)}' ${n % 12}"`; };
const F = { fA: 'A', fLeft: 'left', fRight: 'right', fC: 'ceiling', fPenL: 'penLen', fAngW: 'angW' };
function showSizes() {
  for (const [id, on] of [['sizeLimit', !limWin], ['winLimit', limWin]]) { $(id).textContent = on ? limit : ''; $(id).hidden = !limit || !on; }
  const r = RB.cleanRoom({ ...st.room, group: st.group }), k = RB.kit(st.group), sh = ['one', 'L-left', 'L-right', 'U'].includes(st.room.shape) ? st.room.shape : 'one';
  $('fA').value = feet(r.A); $('fLeft').value = feet(r.B); $('fRight').value = feet(r.C); $('fC').value = feet(r.ceiling); $('fShape').value = sh; $('fPen').value = r.pen; $('fAng').value = r.ang; $('fAngW').value = feet(r.angW); $('fAngC').value = r.angCab; $('lAngC').hidden = !k || !r.ang; $('angCabs').hidden = r.angCab === 'bare'; $('angBare').hidden = r.angCab !== 'bare'; $('lAngW').hidden = $('angNote').hidden = !r.ang; $('fPenL').value = feet(r.penLen || 96);
  { const o = $('fOpen'), both = r.ends === 'lr', N = { '': both ? 'A wall at each end' : `${r.ends === 'l' ? 'Left' : 'Right'} end stops at a wall`, l: 'Left end is open', r: 'Right end is open', lr: 'Both ends are open' }; $('lOpen').hidden = !r.ends; for (const q of o.options) { q.textContent = N[q.value]; q.hidden = q.disabled = [...q.value].some(e => !r.ends.includes(e)); } o.value = r.open; }
  $('lShape').hidden = !k; $('lPen').hidden = st.group !== 'kitchen'; $('lPenL').hidden = !r.pen; $('lLeft').hidden = !k || r.pen === 'B' || !['L-left', 'U'].includes(r.shape); $('lRight').hidden = !k || r.pen === 'C' || !['L-right', 'U'].includes(r.shape); $('penNote').hidden = !r.pen;
  showWins(r);
  $('rooms').replaceChildren(...Object.entries(RB.GROUPS).map(([g, n]) => { const b = el('button', { className: 'pick', textContent: n, onclick: () => setGroup(g) }); b.setAttribute('aria-pressed', g === st.group); return b; }));
}
let limit = '', limWin = false;
function sizeChanged(key, v, why) { limWin = key.startsWith('window'); limit = why || (['left', 'right'].includes(key) && (v < RB.sideMin(st.group) || v > 300) ? `The ${key} wall can be ${feet(RB.sideMin(st.group))} to ${feet(300)} long here, so ${feet(v < 300 ? RB.sideMin(st.group) : 300)} is used.` : key === 'angW' && (v < roomNow().angMin || v > 96) ? `An angled wall can be ${feet(roomNow().angMin)} to ${feet(96)} wide here${roomNow().angCab === 'run' ? ', so a cabinet fits on it' : roomNow().angMin > 18 ? ', so the doors and drawers beside it can open' : ''}, so ${feet(v < 96 ? roomNow().angMin : 96)} is used.` : key === 'penLen' && (v < RB.sideMin(st.group) || v > 192) ? `A peninsula can be ${feet(RB.sideMin(st.group))} to ${feet(192)} long here, measured from the main wall, so ${feet(v < 192 ? RB.sideMin(st.group) : 192)} is used.` : ''); st.room[key] = v; st.touched[key] = 1; if (key === 'shape' && v !== 'one' && !st.touched.side) st.room.side = st.room.side || 132; showSizes(); redraw(); save(); }
for (const id in F) $(id).onchange = e => { const n = inches(e.target.value); if (n > 0) sizeChanged(F[id], n); else showSizes(); };
$('fShape').onchange = e => sizeChanged('shape', e.target.value);
$('fOpen').onchange = e => sizeChanged('open', e.target.value);
$('fAng').onchange = e => sizeChanged('ang', e.target.value);
$('fAngC').onchange = e => sizeChanged('angCab', e.target.value);
$('fPen').onchange = e => sizeChanged('pen', e.target.value);
// a size box empties when you go into it, with the old size shown faintly; leave it empty and the old size comes back
const sizeBox = t => t.matches('.sizes input[type=text]');
$('setup').addEventListener('focusin', e => { const t = e.target; if (sizeBox(t) && t.value) { t.placeholder = t.value; t.value = ''; } });
$('setup').addEventListener('focusout', e => { const t = e.target; if (sizeBox(t) && !t.value.trim()) t.value = t.placeholder; });
$('setup').addEventListener('keydown', e => { if (e.key === 'Enter' && sizeBox(e.target)) { e.preventDefault(); e.target.blur(); } });
// one window on each wall: on or off, where it is, and its size
const WIN = { w: 'Width', h: 'Height', y: 'Floor to bottom of window' };
function showWins(r) {
  const sig = st.group + r.pen + r.open + (r.casing || '') + Object.keys(RB.WINKEYS).map(k => +!!r.wins[k]).join('');
  // same windows as before: only refresh the numbers, so the box someone just tapped keeps its place
  if ($('wins').dataset.s === sig) { for (const k in r.wins) if (r.wins[k]) { $('fW' + k + 'mid').checked = !!r.wins[k].mid; for (const q of ['from', ...Object.keys(WIN)]) { const i = $('fW' + k + q); if (i && i !== document.activeElement) i.value = q === 'from' ? feet(r.wins[k][q]) : `${Math.round(r.wins[k][q])}"`; } } return; }
  $('wins').dataset.s = sig; const at = document.activeElement && document.activeElement.id;
  $('wins').replaceChildren(...Object.entries(RB.WINKEYS).filter(([k]) => k !== r.pen && !r.open.includes({ B: 'l', C: 'r' }[k] || '-')).map(([k, key]) => el('label', { className: 'in' }, el('input', { type: 'checkbox', id: 'fW' + k, checked: !!r.wins[k], onchange: e => sizeChanged(key, { ...(roomNow().wins[k] || st.room[key] || {}), on: e.target.checked }) }), `Window on the ${RB.WALLNAMES[k]}`)), ...(Object.values(r.wins).some(Boolean) ? [el('label', { className: 'in' }, el('input', { type: 'checkbox', id: 'fWcas', checked: r.casing !== 'none', onchange: e => sizeChanged('casing', e.target.checked ? '' : 'none') }), 'Windows have casing (trim) around them')] : []), ...Object.entries(RB.WINKEYS).filter(([k]) => r.wins[k]).map(([k, key]) => { const w = r.wins[k], id = 'fW' + k, field = (q, t) => el('label', {}, t, el('input', { type: 'text', id: id + q, value: q === 'from' ? feet(w[q]) : `${Math.round(w[q])}"`, autocomplete: 'off', onchange: e => { const n = inches(e.target.value.trim().replace(q === 'from' ? /$^/ : /^(\d+(?:\.\d+)?)$/, '$1"')); if (n > 0) winChanged(k, q, n); else showSizes(); } }));
    return el('div', { className: 'win' }, el('b', { textContent: `Window on the ${RB.WALLNAMES[k]}` }), el('label', { className: 'in' }, el('input', { type: 'checkbox', id: id + 'mid', checked: !!w.mid, onchange: e => sizeChanged(key, { ...roomNow().wins[k], mid: e.target.checked ? 1 : 0 }) }), 'Center window on wall'), el('div', { className: 'sizes' }, field('from', k === 'A' ? 'Left corner to window center' : 'Main wall to window center'), ...Object.entries(WIN).map(([q, t]) => field(q, t)))); }));
  if (at && $(at) && $('wins').contains($(at))) $(at).focus();
}
function winChanged(k, q, n) {
  const key = RB.WINKEYS[k], r = roomNow(), next = { ...r.wins[k], [q]: n, ...(q === 'from' && { mid: 0 }) }, [a, b] = RB.winLimits(r, k, next)[q], u = Math.min(b, Math.max(a, n)), t = v => q === 'from' ? feet(v) : `${Math.round(v)}"`, W = `the window on the ${RB.WALLNAMES[k]}`;
  const why = Math.abs(u - n) < .5 ? '' : q === 'from' ? `The center of ${W} can be ${t(a)} to ${t(b)} from the corner at this width, so ${t(u)} is used.` : q === 'y' ? `The bottom of ${W} can be ${t(a)} to ${t(b)} above the floor at this height, so ${t(u)} is used.` : `${W[0].toUpperCase() + W.slice(1)} can be ${t(a)} to ${t(b)} ${q === 'w' ? 'wide' : 'tall'} here, so ${t(u)} is used.`;
  // a counter under the window in the design on screen keeps it up: say so beside the box
  const P = ['y', 'h', 'w', 'from'].includes(q) && st.designs && st.designs[st.sel] ? RB.planRoom(RB.cleanRoom({ ...st.room, [key]: { ...next, [q]: u } }), st.designs[st.sel].spec) : null, L = P && (P.winLow || []).find(z => z[0] === k);
  sizeChanged(key, { ...next, [q]: u }, [why, L && L[1]].filter(Boolean).join(' '));
}
function setGroup(g) { if (g === st.group) return; if (ctl) ctl.abort(); const c = st.room.ceiling, t = st.touched.ceiling; const { mode, quiz } = st; st = fresh(g); pickd = null; why = ''; cur = null; if (ed) ed.reset(); st.mode = mode; for (const q of ['color', 'style', 'metal']) if (quiz[q]) st.quiz[q] = quiz[q]; if (t) { st.room.ceiling = c; st.touched.ceiling = 1; } showAll(); redraw(); save(); }

// ---------- photos
async function shrink(file) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = el('canvas', { width: Math.max(1, Math.round(b.width * k)), height: Math.max(1, Math.round(b.height * k)) });
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); return new Promise((ok, no) => c.toBlob(q => q ? ok(q) : no(new Error('image')), 'image/jpeg', .85));
}
async function addPics(k, files) {
  err(''); let bad = 0, over = 0;
  for (const f of files) { if (pics[k].length >= MAX) { over++; continue; } try { const blob = await shrink(f); if (pics[k].length < MAX) pics[k].push({ blob, url: URL.createObjectURL(blob) }); else over++; } catch { bad++; } }
  showPics(); save();
  if (over) err(`You can add up to ${MAX} photos here, so ${over} ${over > 1 ? 'were' : 'was'} left out.`); else if (bad) err(`${bad} file${bad > 1 ? 's' : ''} could not be opened. JPG and PNG photos work best.`);
}
function showPics() {
  for (const k of ['S', 'I']) {
    $('n' + k).textContent = `${pics[k].length} of ${MAX}`; $('a' + k).hidden = pics[k].length >= MAX;
    $('p' + k).replaceChildren(...pics[k].map((p, i) => el('div', {}, el('img', { src: p.url, alt: `${k === 'S' ? 'Your space' : 'Inspiration'} ${i + 1}` }), (() => { const b = el('button', { onclick: () => { URL.revokeObjectURL(p.url); pics[k].splice(i, 1); showPics(); save(); } }); b.setAttribute('aria-label', `Remove photo ${i + 1}`); return b; })())));
  }
}
for (const k of ['S', 'I']) { const a = $('a' + k), i = $('i' + k); a.onclick = () => i.click(); i.onchange = () => { addPics(k, [...i.files]); i.value = ''; }; const box = a.closest('.box');
  box.addEventListener('dragover', e => { e.preventDefault(); a.classList.add('over'); }); box.addEventListener('dragleave', () => a.classList.remove('over')); box.addEventListener('drop', e => { e.preventDefault(); a.classList.remove('over'); addPics(k, [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); }); }
// when more photos are chosen than one request may carry, put several on each sheet
async function pack(list, slots) {
  if (list.length <= slots) return list.map(p => p.blob); const per = Math.ceil(list.length / slots), cols = Math.ceil(Math.sqrt(per)), rows = Math.ceil(per / cols), out = [];
  for (let i = 0; i < list.length; i += per) { const c = el('canvas', { width: 1400, height: Math.round(1400 / cols * .75) * rows }), g = c.getContext('2d'), w = 1400 / cols, h = c.height / rows; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    for (let j = 0; j < per && list[i + j]; j++) { const b = await createImageBitmap(list[i + j].blob), k = Math.min((w - 8) / b.width, (h - 8) / b.height); g.drawImage(b, (j % cols) * w + (w - b.width * k) / 2, Math.floor(j / cols) * h + (h - b.height * k) / 2, b.width * k, b.height * k); b.close(); }
    out.push(await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88))); }
  return out;
}
const picKey = () => [...pics.S, '|', ...pics.I].map(p => p.blob ? p.blob.size : p).join();

// ---------- conversation
const CHIPS = ['Warm wood', 'Bright and white', 'Dark and bold', 'Clean and modern', 'Traditional', 'Hide the clutter', 'Open shelves', 'More drawers'];
function showChat() {
  const quiz = asking(); showQuiz(quiz); $('log').hidden = quiz; $('intro').textContent = quiz ? 'Enter your sizes, answer a few questions, and see three designs built from our cabinets.' : 'Add photos, tell us what you like, and see three designs built from our cabinets.';
  if (quiz || !st.est) $('sizeNote').textContent = quiz ? `Type sizes like 12' 6" or 150. Measure wall to wall.` : `Type sizes like 12' 6" or 150. Not sure? Leave them and we estimate from your photos.`;
  else $('sizeNote').textContent = 'Sizes are estimated from your photos and messages. Correct any that are off.'; $('bS').hidden = $('bI').hidden = quiz;
  const hello = 'Hi! Add a few photos of your space and rooms you love, then tell me what you would like to change.';
  $('log').replaceChildren(...[{ who: 'us', text: hello }, ...st.chat].map(c => el('p', { className: c.who === 'you' ? 'you' : '', textContent: c.text }))); $('log').scrollTop = 1e6;
  $('chips').replaceChildren(...CHIPS.map(c => el('button', { type: 'button', textContent: c, onclick: () => { const v = $('msg').value.trim(); $('msg').value = v ? `${v}, ${c.toLowerCase()}` : c; $('msg').focus(); } }))); $('chips').hidden = quiz || st.designs.length > 0;
  $('msg').hidden = $('send').hidden = quiz; $('msg').placeholder = st.designs.length ? 'Ask for a change to this design, like darker cabinets or no island' : 'More drawers, warm wood, a place for the coffee maker';
  $('talkH').textContent = quiz ? 'What would you like?' : st.designs.length ? `Change design ${st.sel + 1}` : 'Tell us what you want'; $('go').textContent = st.designs.length ? (quiz ? 'Update my 3 designs' : 'Create 3 new designs') : 'Create my 3 designs';
  $('privacy').textContent = quiz ? (SITE ? 'Answers stay in this browser unless you send them to us.' : basic ? 'Answers stay in this browser.' : 'No AI is used here. Your photos are only read in the conversation.') : 'Your photos and messages go to Claude, an AI, to create the designs. They are kept in this browser and are not sent to Saguaro.';
}
const asking = () => basic || st.mode === 'quiz';
function showQuiz(on) {
  $('modes').hidden = basic; $('modes').replaceChildren(...[['chat', 'Conversation'], ['quiz', 'Set questions']].map(([m, t]) => { const b = el('button', { className: 'pick', textContent: t, onclick: () => { if (ctl || st.mode === m) return; st.mode = m; err(''); showChat(); save(); $('modes').querySelector('[aria-pressed=true]').focus(); } }); b.setAttribute('aria-pressed', st.mode === m); return b; }));
  $('quiz').hidden = !on; if (!on || $('quiz').dataset.g === st.group + JSON.stringify(st.quiz)) return; $('quiz').dataset.g = st.group + JSON.stringify(st.quiz);
  $('quiz').replaceChildren(...RB.questions(st.group).map(q => el('fieldset', {}, el('legend', { textContent: q.q }), el('div', { className: 'opts' }, ...q.o.map(([v, t]) => {
    const many = st.quiz[q.id] || [], i = el('input', { type: q.multi ? 'checkbox' : 'radio', name: 'q-' + q.id, id: `q-${q.id}-${v || 'any'}`, value: v, checked: q.multi ? many.includes(v) : (st.quiz[q.id] || '') === v });
    i.onchange = e => { if (v && i.checked) { const t = RB.tryAnswer(roomNow(), st.group, st.quiz, q.id, v, 1); if (!t.ok) { e.stopPropagation(); i.checked = false; if (!q.multi) { const o = $(`q-${q.id}-${st.quiz[q.id] || 'any'}`); if (o) o.checked = true; } sayNo(q.id, t.why); return; } noted = t.note ? { id: q.id, text: t.note } : null; } else noted = null;
      if (q.multi) st.quiz[q.id] = i.checked ? [...(st.quiz[q.id] || []), v] : (st.quiz[q.id] || []).filter(x => x !== v); else st.quiz[q.id] = v; $('quiz').dataset.g = st.group + JSON.stringify(st.quiz); save(); answered(); };
    return el('label', {}, i, el('span', { textContent: t })); })), el('div', { className: 'why', id: 'why-' + q.id, hidden: true }))));
}
/* An answer that can't work in this room looks different, and says why when it is picked. */
let noted = null, marking = 0;
const tell = (id, text) => document.dispatchEvent(new CustomEvent('rb-why', { detail: { id, text } }));
function whyBox(id, text, good) { const w = $('why-' + id); if (!w) return; w.replaceChildren(...(text ? [el('p', { className: good ? 'good' : 'err', textContent: text })] : [])); w.hidden = !text; }
function sayNo(id, text) { whyBox(id, text); $('why-' + id).firstChild.setAttribute('role', 'alert'); if (view) hint(text); tell(id, text); }
function markQuiz() {
  clearTimeout(marking); if ($('quiz').hidden) return; const r = roomNow(), g = st.group, a = JSON.parse(JSON.stringify(st.quiz)), L = [...$('quiz').querySelectorAll('input')].filter(i => i.value), k = noted; for (const q of RB.questions(g)) whyBox(q.id, k && k.id === q.id ? k.text : '', 1); noted = null; if (k) { if (view) hint(k.text); setTimeout(() => tell(k.id, k.text)); }
  const step = () => { const t = performance.now(); while (L.length && performance.now() - t < 12) { const i = L.shift(), id = i.name.slice(2); if (!i.isConnected) return; const t = RB.tryAnswer(r, g, a, id, i.value); i.parentElement.classList.toggle('no', !t.ok); if (!t.ok && i.checked) whyBox(id, RB.tryAnswer(r, g, a, id, i.value, 1).why); } if (L.length) marking = setTimeout(step); }; marking = setTimeout(step, 30);
}
const err = t => { $('err').textContent = t; $('err').hidden = !t; };
const WHY = { rate_limited: 'Claude is busy or your usage limit was reached. Please try again in a little while.', session_expired: 'Please sign in again, then try once more.', image_rejected: 'One of the photos could not be read. Try removing the newest one.', images_unavailable: 'Photos cannot be sent from here, so please describe your room in words.', refused: 'Claude could not help with that request. Try wording it another way.', invalid_json: 'The answer came back incomplete. Please try again.' };
const GONE = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
async function ask(label, fn) {
  if (ctl) return false; ctl = new AbortController(); err(''); $('busyText').textContent = label; $('busy').hidden = false; $('send').disabled = $('go').disabled = true;
  try { await fn(ctl.signal); return true; }
  catch (e) { if (e && e.code === 'cancelled') return false; if (e && GONE.includes(e.code)) { basic = true; showChat(); err('Claude was not allowed or is not available here. You can answer the set questions instead.'); } else { console.error(e && (e.code || e.message), e && e.message); err(WHY[e && e.code] || 'Something went wrong. Please try again.'); } return false; }
  finally { ctl = null; $('busy').hidden = true; $('send').disabled = $('go').disabled = false; save(); }
}
let ready; // settles once we know whether Claude can be used here
const json = async (p, o) => { await ready; if (!sample) throw { code: 'not_granted', message: 'no sample' }; return sample.json(p, { cache: false, ...o }); };
function takeRoom(r) { if (!r || typeof r !== 'object') return; let est = 0; for (const k of ['A', 'ceiling', 'left', 'right', 'shape', ...Object.values(RB.WINKEYS), 'wallColor', 'floorKind', 'floorColor']) if (r[k] != null && r[k] !== '' && !st.touched[k] && !(st.touched.side && ['left', 'right'].includes(k))) { st.room[k] = r[k]; if (k === 'A') est = 1; } if (est) st.est = 1; showSizes(); showChat(); }
async function look(signal) {                               // read new photos once
  await ready;
  if (picKey() === st.seen || !(pics.S.length + pics.I.length)) return null;
  if (!lim || !lim.images) { st.seen = picKey(); return null; }
  const m = lim.images.maxCount, n = pics.S.length + pics.I.length, sI = pics.I.length ? (n <= m ? pics.I.length : Math.max(1, Math.min(Math.round(m * pics.I.length / n), m - (pics.S.length ? 1 : 0)))) : 0, sS = n <= m ? pics.S.length : m - sI;
  const a = pics.S.length ? await pack(pics.S, sS) : [], b = pics.I.length ? await pack(pics.I, sI) : [];
  const note = [a.length && `images 1 to ${a.length} show the visitor's space`, b.length && `images ${a.length + 1} to ${a.length + b.length} are inspiration`, n > m && 'some images are sheets with several photos'].filter(Boolean).join('; ');
  const key = picKey(), r = await json(RB.prompts.look(st, pics.S.length, pics.I.length, note), { images: [...a, ...b], signal });
  st.space = String(r.space || '').slice(0, 2000); st.insp = String(r.inspiration || '').slice(0, 1500); st.seen = key; takeRoom(r.room); return String(r.reply || '');
}
const say = (who, text) => { st.chat.push({ who, text: String(text).slice(0, 1500) }); showChat(); };
$('send').onclick = async () => {
  const t = $('msg').value.trim(); if (ctl) return; if (!t && picKey() === st.seen) { $('msg').focus(); return; }
  const before = st.chat.length; if (t) say('you', t); $('msg').value = ''; const mine = st;
  const ok = await ask(picKey() !== st.seen && pics.S.length + pics.I.length ? 'Looking at your photos' : 'Thinking', async signal => {
    const first = await look(signal); if (mine !== st) return; if (first && !st.designs.length) { say('us', first); redraw(); return; } if (first && !t) { say('us', first); return; }
    const r = await json(RB.prompts.chat(st), { signal }); if (mine !== st) return; takeRoom(r.room); const ch = r.change;
    if (ch && ch.spec && st.designs.length) { const i = Math.max(0, Math.min(st.designs.length - 1, (Number.isInteger(+ch.design) ? +ch.design : st.sel + 1) - 1)); delete ch.spec.edits; st.sel = i; change(RB.cleanSpec({ ...st.designs[i].spec, ...ch.spec }, st.group)); }
    say('us', r.reply || 'Done.'); await redraw(true);
  });
  if (!ok && mine === st && t) { st.chat.length = before; $('msg').value = t; showChat(); }
};
$('msg').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('send').click(); } };
$('stop').onclick = () => ctl && ctl.abort();
$('go').onclick = async () => {
  if (ctl) return; if (st.designs.some(d => d.hist && d.hist.length) && !$('go').dataset.sure) { $('go').dataset.sure = 1; $('go').textContent = 'Replace the design you changed?'; setTimeout(() => { delete $('go').dataset.sure; showChat(); }, 5000); return; } delete $('go').dataset.sure; const t = $('msg').value.trim(); if (t && !asking()) { say('you', t); $('msg').value = ''; } const mine = st;
  if (asking()) { err(''); fold(false); pickd = null; clearTimeout(later); st.designs = fromQuiz(); st.sel = 0; showChat(); save(); scroll(); await redraw(); return; }
  await ask(picKey() !== st.seen && pics.S.length + pics.I.length ? 'Looking at your photos' : 'Creating three designs, usually under a minute', async signal => {
    const first = await look(signal); if (mine !== st) return; if (first) $('busyText').textContent = 'Creating three designs, usually under a minute';
    const r = await json(RB.prompts.design(st), { signal }); if (mine !== st) return; const d = (Array.isArray(r.designs) ? r.designs : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (d.length < 3) throw { code: 'invalid_json', message: 'fewer than three designs' };
    pickd = null; st.designs = d.map(s => ({ spec: RB.cleanSpec(s, st.group) })); st.sel = 0; if (r.reply) say('us', r.reply); showChat(); save(); scroll(); await redraw();
  });
};
const scroll = () => { const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'; if (innerWidth < 861) $('stage').scrollIntoView({ behavior }); else scrollTo({ top: 0, behavior }); };      // on a computer the designs and Change the design are at the top

// ---------- designs
const roomNow = () => RB.cleanRoom({ ...st.room, group: st.group });
const planOf = spec => RB.planRoom(roomNow(), spec);
// a design from before the newest filler and panel rules was laid out again: from here on, work with the numbers of the new layout
const adopt = () => { if (cur && cur.spec.wf === 2 && !isEx() && specNow() && specNow().wf !== 2) { const d = st.designs[st.sel]; cur.spec = { ...cur.spec }; d.spec = cur.spec; } };
const isEx = () => !st.designs.length;
// before there are designs, the picture follows the answers: it is the first of the three designs they lead to
const hasAns = () => asking() && Object.values(st.quiz).some(v => v && v.length);
const fromQuiz = () => RB.quizDesigns(st.group, st.quiz).map(s => ({ spec: RB.cleanSpec(s, st.group), preset: 1 }));
const exSpec = () => asking() ? fromQuiz()[0].spec : RB.cleanSpec(RB.PRESETS[st.group][0], st.group);
const exName = () => hasAns() ? 'Your answers so far' : `Example ${RB.GROUPS[st.group].toLowerCase()}`;
let later = 0;
function answered() {
  const old = cur ? RB.notes(cur) : [];
  // designs nobody has changed by hand follow the answers too; one that was changed waits for the button
  if (!isEx()) { if (!st.designs.every(d => d.preset && !(d.hist && d.hist.length))) return; const n = fromQuiz(); if (n.length !== st.designs.length) return; st.designs = n.map((d, i) => ({ ...d, pic: st.designs[i].pic })); clearTimeout(later); const g = st; later = setTimeout(() => { if (g === st && !isEx()) redraw(); }, 2500); save(); }
  const said = noted; redraw(true); if (said) return; const add = RB.notes(cur).filter(n => !old.includes(n) && !/^This island needs about|^Washers and dryers differ/.test(n)); if (add.length && view) hint(add[0]); else $('hint').hidden = true;
}
const specNow = () => isEx() ? exSpec() : st.designs[st.sel].spec;
let turn = 0;
async function redraw(keep) {
  const me = ++turn; cur = planOf(specNow()); adopt(); markQuiz(); if (pickd && pickd.startsWith('cab:') && !RB.canDo(cur, pickd.slice(4))) { pickd = null; if (view) view.mark(null); } showEdit(); const ex = isEx(); if (keep) { showCards(); showDetail(ex ? null : cur); } if (!view) { showDetail(ex ? null : cur); return; }
  $('tag').textContent = ex ? exName() : cur.spec.name;
  if (!ex) for (let i = 0; i < st.designs.length; i++) { const d = st.designs[i], k = JSON.stringify([roomNow(), d.spec]); if (d.pic && (keep || d.key === k) || keep && i === st.sel) continue; view.keep = !!keep; view.marked = null; await view.show(planOf(d.spec)); if (me !== turn) return; const pic = await view.picture(640, 400, true, 24, 2500); if (me !== turn) return; d.pic = pic; d.key = k; showCards(); }
  const plan = cur; for (const k of ['vIF', 'vIB']) $(k).hidden = !plan.island; view.keep = !!keep; view.marked = pickd; await view.show(plan); if (me !== turn) return;
  if (!ex && keep) { const d = st.designs[st.sel], k = JSON.stringify([roomNow(), d.spec]); if (d.key !== k) { d.pic = view.thumb(); d.key = k; } }
  $('tag').textContent = ex ? exName() : plan.spec.name; showCards(); showDetail(ex ? null : plan);
}

// ---------- changing a design by hand
const editing = () => tab === 'edit';
function showTab() {
  $('tabs').replaceChildren(...[['setup', 'Your room'], ['edit', 'Change the design']].map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => setTab(k) }); b.setAttribute('aria-pressed', tab === k); return b; }));
  $('setup').hidden = editing(); $('edit').hidden = !editing(); document.body.classList.toggle('editing', editing());
}
// on a phone the picture stays at the top while you make choices, and lets go once you reach the details below them
// fold the room picture away to see more options, like the Hide button on the door page
$('mini').onclick = () => fold(!document.body.classList.contains('nopic'));
function fold(v) { document.body.classList.toggle('nopic', v); const b = $('mini'); b.textContent = v ? '▾ Show the room' : '▴ Hide'; b.setAttribute('aria-expanded', !v); b.setAttribute('aria-label', v ? 'Show the room picture' : 'Hide the room picture to see more options'); past(); }
for (const b of ['mini', 'totop']) for (const t of ['pointerdown', 'dblclick', 'wheel', 'keydown']) $(b).addEventListener(t, e => e.stopPropagation());
// on the website the page sits in a frame, and the iPhone's own tap at the top only scrolls what is around the frame. So phones get a button, on the picture, which stays in view
$('totop').onclick = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
addEventListener('scroll', () => document.body.classList.toggle('down', scrollY > 500), { passive: true });
const past = () => document.body.classList.toggle('past', $('detail').getBoundingClientRect().top < innerHeight * .55);
addEventListener('scroll', past, { passive: true });
// after a tap on the picture the page waits a moment before it scrolls, so a second tap lands on the same thing
RB.afterTap = f => { const w = RB.tapAt ? RB.tapAt + 420 - performance.now() : 0; w > 0 ? setTimeout(f, w) : f(); };
function setTab(k, part) { const was = tab; tab = k; if (was !== k) { showTab(); if (k !== 'edit' && pickd) { pickd = null; if (view) view.mark(null); } if (innerWidth > 860) RB.afterTap(() => scrollTo({ top: 0 })); } showEdit(part); past(); }
function showEdit(part) { showDel(); if (!editing()) return; if (!cur) { cur = planOf(specNow()); adopt(); } if (!ed) ed = RB.editor($('edit'), { plan: () => cur, group: () => st.group, make: spec => planOf(RB.cleanSpec(spec, st.group)), set: (q, say) => { why = say || ''; const id = pickd && pickd.startsWith('cab:') && pickd.slice(4), was = id && RB.canDo(cur, id); change(RB.cleanSpec({ ...cur.spec, ...q }, st.group), 1); if (why) tell('edit', why);
  // the cabinets are numbered in order, so after a new layout the same number can be another cabinet: then nothing stays selected
  if (was) { const now = RB.canDo(planOf(specNow()), id); if (!now || now.c.fam !== was.c.fam || Math.abs(now.c.x - was.c.x) > 6 || Math.abs((now.c.y || 0) - (was.c.y || 0)) > 6) { pickd = null; if (view) view.mark(null); } } redraw(true); }, no: t => tell('edit', t), edit: changeCab, move: moved, off: takeOff, undo: () => step('hist', 'redo'), redo: () => step('redo', 'hist'), can: () => { const d = st.designs[st.sel]; return [!!(d && d.hist && d.hist.length), !!(d && d.redo && d.redo.length)]; }, sel: () => pickd, pick, msg: () => why }); ed.render(part); }
// the first change to the example makes it the visitor's own design
function change(spec, hand) {
  let guard = '';
  if (isEx()) { st.designs = [{ spec: exSpec() }]; st.sel = 0; showChat(); }
  if (hand && cur) { const g = RB.topGuard(cur, planOf(spec)); if (g) { spec = RB.cleanSpec({ ...spec, ...g.set }, st.group); guard = g.say; why = [why, guard].filter(Boolean).join(' '); } }
  const d = st.designs[st.sel], lost = cur ? cur.lost : 0; d.hist = [...(d.hist || []), d.spec].slice(-40); d.redo = []; d.spec = spec; if (hand) { d.preset = 0; spec.idea = ''; spec.why = []; if (!/, your version$/.test(spec.name)) spec.name = spec.name.slice(0, 34) + ', your version'; } const n = planOf(spec); if (n.lost > lost) why = (why ? why + ' ' : '') + `${n.lost - lost === 1 ? 'One cabinet you changed is' : 'Some cabinets you changed are'} no longer in this layout. Undo brings ${n.lost - lost === 1 ? 'it' : 'them'} back.`; save(); return guard;
}
function changeCab(id, q) {
  const r = RB.editCab(cur, id, q, spec => planOf(RB.cleanSpec(spec, st.group))); why = r.why; if (!r.plan) { showEdit(); return; }
  const w = why; change(r.plan.spec, 1); if (r.id && pickd === 'cab:' + id) pickd = 'cab:' + r.id; why = w || why; redraw(true);
}
// a Delete button on the picture, which stays in view on a phone, whenever something that can go is picked (Chris, 2027-01-01)
function showDel() { const o = pickd && cur && editing() && RB.offOf(cur, pickd), b = $('del'), on = !!o && (!o.why || /^(cab:|counter|surround|corner)/.test(pickd)); b.hidden = !on; if (on) b.setAttribute('aria-label', `Delete: ${RB.partName(cur, pickd) || 'the selected item'}`); }
$('del').onclick = () => takeOff();
// the Delete key, or a Remove button: take the selected thing out of the room. Undo brings it back
function takeOff() {
  const o = pickd && cur && RB.offOf(cur, pickd); if (!o) return; if (o.why) { why = o.why; showEdit(); return; }
  if (o.edit) { const id = o.edit; changeCab(id, { gone: 1 }); if (!RB.canDo(cur, id) || (cur.gone || []).some(g => g.id === id)) pick(null); return; }
  if (o.add) { moved(o.add, RB.changeAdded(cur, o.add, null)); return; }
  const say = o.say || '', spec = RB.cleanSpec({ ...cur.spec, ...o.set }, st.group); if (!o.set.edits) spec.edits = RB.keepEdits(cur, { ...spec, edits: {} }); pickd = null; if (view) view.mark(null); why = ''; const g = change(spec, 1); why = [why, say].filter(Boolean).join(' '); void g; redraw(true);
}
// an appliance was moved, or could not be
function moved(key, r) {
  why = r.why || ''; if (!r.ok) { showEdit(); return; } const w = why, spec = RB.cleanSpec({ ...cur.spec, ...r.set, spots: r.spots }, st.group), had = Object.keys(cur.spec.edits || {}).filter(k => !cur.spec.edits[k].gone && !(r.set && r.set.isl !== undefined && /^I/.test(k)));
  // the cabinets get new numbers: carry each one's changes along
  spec.edits = RB.keepEdits(cur, { ...spec, edits: {} }); if (r.set && !RB.isAdded(key)) for (const k in spec.edits) if (/^I\d/.test(k) || /^Ib/.test(k)) delete spec.edits[k];
  const less = had.length - cur.lost - Object.keys(spec.edits).filter(k => !spec.edits[k].gone).length; const g = change(spec, 1); why = [w, g, less > 0 && `${less === 1 ? 'One cabinet you changed is' : 'Some cabinets you changed are'} no longer in this layout. Undo brings ${less === 1 ? 'it' : 'them'} back.`].filter(Boolean).join(' ');
  const n = planOf(st.designs[st.sel].spec); pickd = n.spots[key] ? RB.partOf(n, key) : null; redraw(true);
}
function step(from, to) { const d = st.designs[st.sel]; if (!d || !d[from] || !d[from].length) return; why = ''; d[to] = [...(d[to] || []), d.spec]; d.spec = d[from].pop(); redraw(true); save(); }
function pick(part) { if (part && part.startsWith('window')) { if (view) view.mark(null); pickd = null; setTab('setup'); const w = $('fW' + Object.keys(RB.WINKEYS).find(k => RB.WINKEYS[k] === part) + 'from'); if (w) { w.closest('.win').scrollIntoView({ block: 'center' }); w.focus({ preventScroll: true }); } return; } if (part && part === pickd) part = null; pickd = part; if (view) view.mark(part); if (part) { if (part.startsWith('cab:') || RB.spotOf(cur, part)) why = ''; setTab('edit', part); if (view && RB.spotOf(cur, part)) hint(RB.spotOf(cur, part) === 'sink' ? 'Drag it along the wall, to another wall, or onto the island.' : 'Drag it along the wall, or to another wall, to move it.'); } else showEdit(); }

function showCards() {
  $('cards').hidden = !st.designs.length; $('cards').replaceChildren(...st.designs.map((d, i) => { const b = el('button', { onclick: () => { if (st.sel === i) return; st.sel = i; pickd = null; why = ''; showChat(); redraw(); save(); } }, d.pic ? el('img', { src: d.pic, alt: '' }) : el('i'), el('span', { textContent: `${i + 1}. ${d.spec.name}` })); b.setAttribute('aria-pressed', i === st.sel); return b; }));
}
const MOD = c => { const b = RB.codeBase(c), m = c.slice(b.length).split('-').filter(q => RB.MODS[q]).map(q => RB.MODS[q]); return m.length ? ', ' + m.join(', ') : ''; };
function finishes(s) { const D = RB.DOORS[s.door - 1], two = s.accentOn !== 'none' && RB.finishName(s.accent) !== RB.finishName(s.finish) || ['office', 'media'].includes(st.group) && RB.finishName(s.accent) !== RB.finishName(s.finish);
  const on = { island: 'Island', lower: 'Base cabinets', tall: 'Tall cabinets', hood: 'Range hood' }[s.accentOn]; return [['Door', `${D[0]}, ${D[1].toLowerCase()} (style ${D[4]}). ${RB.levelText(s.door, s.finish)}`], ['Cabinets', RB.finishName(s.finish), RB.finishHex(s.finish)], two && [['office', 'media'].includes(st.group) ? (on ? on + ', ' : '') + (s.topKind === 'stone' || s.topFin ? on ? 'shelves' : 'Shelves' : on ? 'tops, shelves' : 'Tops, shelves') : on, RB.finishName(s.accent), RB.finishHex(s.accent)], s.topKind === 'wood' && (s.topFin || !['office', 'media'].includes(st.group)) && ['Countertop', 'Wood, ' + RB.finishName(RB.woodTop(s)), RB.finishHex(RB.woodTop(s))], cur && cur.island && s.islandTop && s.islandTop.fin && ['Island top', 'Wood, ' + RB.finishName(s.islandTop.fin), RB.finishHex(s.islandTop.fin)], s.pull < 0 ? ['Handles', 'None, push to open', '-'] : ['Handles', `${RB.PULLS[s.pull][0]}${s.pull2 >= 0 && s.pull2 !== s.pull ? `, with ${RB.PULLS[s.pull2][0]} on drawers` : ''}, ${s.handles}`, RB.HANDLES[s.handles]], ['Crown', s.crown === 'none' ? 'None' : `${RB.CROWNS[s.crown][0]} (${s.crown})${cur && cur.crown && cur.crown.up ? ', to the ceiling' : ''}`, '-'], cur && (RB.kit(cur.room.group) && !['shelves', 'none'].includes(s.uppers) || !RB.kit(cur.room.group) && cur.room.group !== 'bath' && (RB.hasTalls(cur) || cur.canCrown)) && [RB.hasTalls(cur) ? 'Tall cabinets' : 'Wall cabinets', `${cur.H.wall + (RB.hasTalls(cur) ? 54 : 0)}" tall${cur.H.hi ? `, with a ${cur.H.hi}" row on top${s.upGlass ? ', glass doors' : ''}` : ''}`, '-']].filter(Boolean); }
// the appliances as shown, which can differ from what was asked for on a short wall
function appliances(p) { const s = p.spec, all = [...Object.values(p.walls).flat(), ...(p.island ? p.island.items : [])], dw = all.filter(c => c.kind === 'dw').length, f = RB.FRIDGES[p.fridge], has = k => all.some(c => c.kind === k), c = has('cooktop') ? 'cooktop' : has('rangetop') ? 'rangetop' : has('range') ? 'range' : '', L = [f && RB.fridgeName(f), c && `${p.cook}" ${c}`, all.some(q => (q.fronts || []).some(x => x.t === 'oven')) && (s.ovens === 'double' ? 'two wall ovens' : 'wall oven'), (p.otr || all.some(q => (q.fronts || []).some(x => ['micro', 'mdraw'].includes(x.t)))) && 'microwave', dw && `${dw > 1 ? 'two dishwashers' : 'dishwasher'}${s.dwKind === 'drawers' ? ' with two drawers' : ''}`, ...RB.bevs(p).map(q => `beverage fridge, ${q.w}" wide`)].filter(Boolean); return L.join(', ') + ((s.panels || []).length ? '. Cabinet panels on: ' + s.panels.map(k => ({ fridge: 'refrigerator', dw: 'dishwasher', oven: 'ovens' })[k]).join(', ') : ''); }
const lit = s => [s.lightUnder && 'under the wall cabinets', s.lightAbove && 'above the wall cabinets', s.lightToe && 'at the toe kick'].filter(Boolean).join(', ');
const litIn = p => { const all = Object.values(p.walls).flat().concat(p.island ? [...p.island.items, ...p.island.back] : []), W = { sides: 'strips up the sides', puck: 'puck lights in the top', back: 'shining down the back' }, u = [...new Set(all.filter(c => c.lit).map(c => W[c.lit]))]; return [u.length && 'inside cabinets (' + u.join(', ') + ')', all.some(c => ['FS', 'WF'].includes(c.fam)) && RB.shelfLit(p.spec) && 'on floating shelves (' + Object.keys(RB.SHELFLIGHT).filter(k => p.spec[k]).map(k => RB.SHELFLIGHT[k].toLowerCase()).join(', ') + ')'].filter(Boolean).join(', '); };
// what completes the picture but does not come from the shop
function floorHow(r) { const z = RB.FLOORSIZE[r.floorKind], q = z && z.find(x => x[0] === r.floorSize); return z ? (q ? `, ${q[1].replace('Plank ', 'planks ')}${r.floorKind === 'wood' ? ' planks' : ' in'}` : '') + (r.floorDir ? `, ${{ h: 'along the main wall', v: 'toward the main wall', d: 'at 45 degrees' }[r.floorDir]}` : '') : ''; }
function others(p) { const s = p.spec, g = p.room.group, near = (l, h) => { const q = l.find(x => String(x[1]).toLowerCase() === String(h).toLowerCase()); return q ? q[0] : h; }, F = RB.FLOORS[p.room.floorKind];
  const tops = !['office', 'media'].includes(g) || p.walls.A.some(c => c.fam === 'DTP' && c.top), wt = RB.woodTop(s); return [tops && !wt && ['Countertop', s.own && s.own.name ? `${s.own.name} (your own stone, shown in the picture as ${s.counter.look})` : s.counter.look], tops && (!wt || p.island && s.islandTop && !s.islandTop.fin) && ['Countertop edge', RB.EDGES[s.edge][0]], (g === 'bath' || RB.kit(g)) && ['Backsplash', s.splash.kind === 'none' ? 'Painted wall' : `${s.splash.kind === 'tile' ? 'Tile' : 'Slab'}, ${near(s.splash.kind === 'tile' ? RB.TILES : RB.STONES, s.splash.color)}`], p.island && s.islandTop && !s.islandTop.fin && ['Island countertop', s.islandTop.look], g === 'kitchen' && !p.otr && ['Hood', s.cook === 'none' || s.hood === 'none' ? 'None' : RB.HOODS[s.hood][0]], g === 'kitchen' && ['Appliances', appliances(p) || 'None'], (RB.kit(g) && lit(s) || litIn(p)) && ['LED lights', [RB.kit(g) && lit(s), litIn(p)].filter(Boolean).join(', ')], g === 'kitchen' && ['Sink', !s.basin1 ? 'None' : `${s.sink === 'farmhouse' ? 'Farmhouse' : 'Undermount'}${p.island && p.island.sink ? ', in the island' : ''}`], g === 'laundry' && p.wd && ['Washer and dryer', `${RB.WD[p.wd][0]}, not from Saguaro`], g !== 'kitchen' && appliances(p) && ['Appliances', appliances(p)], g === 'bar' && ['Kind of bar', s.basin1 ? 'Wet bar, with a sink' : 'Dry bar, no sink'], ['pantry', 'laundry'].includes(g) && s.basin1 && ['Sink', s.sink === 'farmhouse' ? 'Farmhouse' : 'Undermount'], g === 'bath' && ['Sinks', !s.sinks ? 'None' : `${p.sinks || s.sinks}, ${s.basin === 'rect' ? 'rectangle' : 'oval'} undermount`], g === 'media' && s.layout !== 'floating' && ['Feature wall', RB.SURROUND[s.surround.kind][0] + (s.surround.kind === 'paint' ? '' : (s.surround.style ? ` (${RB.PLASTER[s.surround.style][0]})` : '') + ', ' + near(RB.SURROUND[s.surround.kind][1], s.surround.color) + (s.surround.board ? `, ${s.surround.board}" boards, ${s.surround.dir === 'v' ? 'vertical' : 'horizontal'}` : ''))], p.fire > 0 && ['Fireplace', `${p.fire}" linear`], F && ['Floor', `${F[0]}, ${near(F[1], p.room.floorColor)}${floorHow(p.room)}`], s.wallColor && ['Walls', near(RB.WALLS, s.wallColor)]].filter(Boolean); }
// the highest level of any door and wood in the design. A glaze or a panel material is for the shop to confirm
const levelOf = p => { const s = p.spec, cabs = [...Object.values(p.walls).flat(), ...(p.island ? [...p.island.items, ...p.island.back] : [])].filter(c => c.kind === 'cab' && !['DTP', 'MAN', 'BEV'].includes(c.fam)), l = [[s.door, s.finish], ...cabs.map(c => [(c.fronts || []).length || c.corner ? c.door || s.door : 1, c.own || (c.fin === 'accent' ? s.accent : s.finish)])]; return l.some(([, f]) => f.glaze || f.kind === 'panel') ? 'Level: to be confirmed by the shop' : 'Level: ' + RB.LEVEL_ORDER[Math.max(...l.map(q => RB.LEVEL_ORDER.indexOf(RB.levelFor(...q))))]; };
function sheet(plan, lead) {
  const s = plan.spec, r = plan.room, L = [...(lead ? [] : [`Saguaro room designer: ${RB.GROUPS[r.group]}, "${s.name}"`, '', 'Name and company:', 'Phone and email:', 'Job address:', 'Date needed:', '']), `Main wall: ${feet(r.A)}. ${r.ang ? `Angled wall${r.ang.length > 1 ? 's' : ''}: ${feet(r.angW)} wide, across the ${r.ang.length > 1 ? 'left and right corners' : (r.ang === 'l' ? 'left' : 'right') + ' corner'}, ${plan.walls.D || plan.walls.E ? 'with' : 'no'} cabinets on ${r.ang.length > 1 ? 'them' : 'it'}. ` : ''}${plan.walls.B && r.pen !== 'B' ? `Left wall: ${feet(r.B)}. ` : ''}${plan.walls.C && r.pen !== 'C' ? `Right wall: ${feet(r.C)}. ` : ''}${plan.pen ? `Peninsula: ${feet(r[r.pen])}, at the ${r.pen === 'B' ? 'left' : 'right'} end of the main wall, no wall behind it, ${s.penSeats ? `${s.penOver}" counter overhang for ${plan.pen.stools} stool${plan.pen.stools === 1 ? '' : 's'}` : 'no seating'}. ` : ''}${r.open ? `${r.open === 'lr' ? 'Both ends of the main wall are' : `The ${r.open === 'l' ? 'left' : 'right'} end of the main wall is`} open, with no side wall. ` : ''}Ceiling: ${feet(r.ceiling)}. (Please confirm on site.)`, ...Object.entries(r.wins).filter(q => q[1]).map(([k, w]) => `Window on the ${RB.WALLNAMES[k]}: ${Math.round(w.w)}" wide, ${Math.round(w.h)}" tall, ${Math.round(w.y)}" above the floor, center ${feet(w.from)} from the ${k === 'A' ? 'left end' : 'main wall'}${w.bare ? ', no casing' : ''}.`), levelOf(plan)];
  finishes(s).forEach(([a, b]) => L.push(`${a}: ${b}`)); L.push('', 'Qty  Code  Item  (catalog page)'); plan.parts.forEach(p => L.push(`${p.qty}  ${p.code}  ${p.name}${MOD(p.code)}  (${p.page ? 'p. ' + p.page : 'by quote'})${p.note ? `\n      Note: ${p.note}` : ''}`)); L.push('', 'Also chosen, not from Saguaro:'); others(plan).forEach(([a, b]) => L.push(`${a}: ${b}`)); const sl = RB.stoneLines(plan); if (sl.length) L.push('', 'Stone slabs, estimated:', ...sl); if (s.idea && !lead) L.push('', RB.tvWords(s, s.idea)); return L.join('\n');
}
function showDetail(plan) {
  if (RB.onDesign) RB.onDesign(plan);
  const D = $('detail'); if (!plan) { D.replaceChildren(); return; } const s = plan.spec, d = st.designs[st.sel], said = el('span', { className: 'note' }); said.setAttribute('role', 'status');
  const copy = el('button', { className: 'send', textContent: 'Copy cabinet list', onclick: async () => { try { await navigator.clipboard.writeText(sheet(plan)); said.textContent = SITE ? 'Copied.' : 'Copied. Paste it into an email to info@saguaroz.com.'; } catch { said.textContent = 'Copying was blocked. Select the list below instead.'; } } });
  const pic = down && el('button', { className: 'send', textContent: 'Save picture', onclick: async () => { try { said.textContent = 'Making your picture'; const u = await view.picture(1920, 1200, false, 96, 12000); const b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); await down.save({ filename: `${s.name.replace(/[^\w -]/g, '') || 'design'}.jpg`, data: new Blob([a], { type: 'image/jpeg' }) }); said.textContent = ''; } catch { said.textContent = 'The picture was not saved.'; } } });
  const tweak = el('button', { className: 'send', textContent: 'Change this design', onclick: () => { setTab('edit'); scrollTo({ top: 0 }); } });
  D.replaceChildren(el('div', { className: 'two' },
    el('div', { className: 'box' }, el('h2', { textContent: s.name }), s.idea && el('p', { textContent: RB.tvWords(s, s.idea) }), d.preset ? el('p', { textContent: 'Built from your answers and room sizes. No photos were used.' }) : null, s.why.length ? el('ul', {}, ...s.why.map(w => el('li', { textContent: w }))) : null, RB.notes(plan).length ? el('ul', {}, ...RB.notes(plan).map(w => el('li', { textContent: w }))) : null, plan.errors.length ? el('p', { className: 'err', textContent: plan.errors.join('. ') + '. Try another layout.' }) : null),
    el('div', { className: 'box' }, el('h3', { textContent: 'Finishes' }), el('dl', {}, ...finishes(s).map(([a, b, c]) => el('div', {}, el('dt', { textContent: a }), el('dd', {}, c === '-' ? null : c ? (() => { const i = el('i'); i.style.background = c; return i; })() : el('img', { src: `doors/${s.door}.webp`, alt: '' }), b)))), el('p', { textContent: others(plan).map(q => q.join(': ')).join('. ') + '. These are not Saguaro products.' }), el('p', { textContent: 'Screens do not show true color. Approve a finished sample before ordering.' }))),
    ...(RB.stoneCard(plan) ? [el('div', { className: 'box' }, el('h3', { textContent: 'Stone slabs' }), RB.stoneCard(plan))] : []),
    el('div', { className: 'box' }, el('div', { className: 'head' }, el('h3', { textContent: `${plan.count} ${plan.count === 1 ? 'cabinet' : 'cabinets'} from the Saguaro catalog` })), el('div', { className: 'acts' }, copy, pic, tweak), said,
      el('table', {}, el('thead', {}, el('tr', {}, ...['Qty', 'Code', 'What it is', 'Page'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...plan.parts.map(p => el('tr', {}, el('td', { textContent: p.qty }), el('td', { textContent: p.code }), el('td', {}, p.name + MOD(p.code), p.note ? el('small', { textContent: p.note }) : null), el('td', { textContent: p.page || 'Quote' })))))
      , el('p', { textContent: 'For planning. The shop confirms sizes, fillers and appliance openings, then sends a written quote.' })));
}

// ---------- the website version: what a lead holds, and a link that opens the same design again
const pipe = async (S, a) => new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
async function linkTo() {
  let a = new TextEncoder().encode(JSON.stringify({ g: st.group, r: st.room, s: specNow() })), k = 'j'; try { a = await pipe(CompressionStream, a); k = 'z'; } catch {}
  let b = ''; for (const c of a) b += String.fromCharCode(c); return `${location.href.split(/[?#]/)[0]}#${k}=${btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
async function shared() {
  const m = location.hash.match(/^#([jz])=([\w-]+)$/); if (!m) return null;
  try { let a = Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (m[1] === 'z') a = await pipe(DecompressionStream, a); const o = JSON.parse(new TextDecoder().decode(a)); return RB.GROUPS[o.g] && o.s && typeof o.s === 'object' && o.r && typeof o.r === 'object' ? o : null; } catch { return null; }
}
RB.lead = async () => { const plan = cur, s = plan.spec, q = RB.questions(st.group).map(q => { const v = st.quiz[q.id], t = (q.multi ? q.o.filter(o => (v || []).includes(o[0])) : q.o.filter(o => v && o[0] === v)).map(o => o[1]); return t.length ? `${q.q} ${t.join(', ')}` : ''; }).filter(Boolean);
  return { spec: JSON.stringify(s), room: RB.GROUPS[st.group], name: s.name, answers: q.join('\n') || 'None given', list: sheet(plan, true), others: st.designs.filter((d, i) => i !== st.sel).map(d => d.spec.name).join(', '), link: await linkTo() }; };

// ---------- keep work in this browser
const idb = fn => new Promise((ok, no) => { const o = indexedDB.open('saguaro-room', 1); o.onupgradeneeded = () => o.result.createObjectStore('s'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('s', 'readwrite'), q = fn(t.objectStore('s')); t.oncomplete = () => { ok(q.result); o.result.close(); }; t.onerror = () => no(t.error); }; });
// a design opened from a link has a place of its own, so it never replaces other work in this browser.
// The shop's link has ?sent in it: that one always opens the design as it was sent, and keeps nothing
let timer, slot = 'now', first = null, mine = [], open = 0; const write = () => { clearTimeout(timer); timer = 0; if (!slot) return; idb(s => s.put({ v: 1, st: { ...st, designs: st.designs.map(({ spec, preset, hist, redo }) => ({ spec, preset, hist, redo })) }, S: pics.S.map(p => p.blob), I: pics.I.map(p => p.blob), msg: $('msg').value }, slot)).catch(() => {}); }, save = now => { clearTimeout(timer); showOver(); if (SITE) showMine(); if (now === 1) write(); else timer = setTimeout(write, 300); }; addEventListener('pagehide', () => { if (timer) write(); });
const load = g => { const d = [{ spec: RB.cleanSpec(g.s, g.g) }]; st = { ...fresh(g.g), room: { ...START[g.g], depth: 180, ...g.r }, quiz: {}, designs: d }; for (const k in g.r) st.touched[k] = 1; pickd = null; why = ''; };
const same = m => m && m.g === st.group && JSON.stringify([m.r, m.s]) === JSON.stringify([st.room, specNow()]);
// designs the visitor keeps by name, in this browser only
const keep = () => idb(s => s.put(mine, 'mine')).then(() => true, () => false), snap = name => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, at: Date.now(), g: st.group, r: JSON.parse(JSON.stringify(st.room)), s: JSON.parse(JSON.stringify(specNow())) });
let mineOpen = false, mineSay = '', mineName = null;
function showMine() {
  const h = $('mine'); if (!SITE || !h) return; const act = document.activeElement, fid = act && h.contains(act) ? act.id : '', at = mine.find(m => m.id === open), B = (id, t, f, c = 'send') => el('button', { type: 'button', className: c, id, textContent: t, onclick: f });
  const put = async t => { mineSay = await keep() ? t : 'This browser did not let us save. It may be in private mode.'; showMine(); }, go = m => { load(m); open = m.id; mineName = null; mineSay = `"${m.name}" is open.`; showAll(); setTab('edit'); save(1); redraw(); };
  // asks once more before something is lost
  const sure = (b, q, f) => { if (b.dataset.sure) return f(); const t = b.textContent; b.dataset.sure = 1; b.textContent = q; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 5000); }, loose = () => st.designs.some(d => d.hist && d.hist.length) && !mine.some(same) && !same(first);
  const box = el('details', { open: mineOpen, ontoggle: e => { mineOpen = e.target.open; } }, el('summary', { id: 'm-sum', textContent: mine.length ? `My saved designs (${mine.length})` : 'Save this design' })), body = el('div', { className: 'in' }); box.append(body);
  if (!isEx()) { const inp = el('input', { type: 'text', id: 'm-name', maxLength: 60, autocomplete: 'off', value: mineName ?? specNow().name, oninput: e => { mineName = e.target.value; } });
    body.append(el('label', {}, 'Name for this design', inp), el('div', { className: 'acts' }, at && !same(at) ? B('m-up', `Save changes to "${at.name}"`, () => { Object.assign(at, snap(at.name), { id: at.id }); put(`Saved "${at.name}".`); }) : null, B('m-new', at ? 'Save as a new design' : 'Save this design', () => { const m = snap(inp.value.trim() || specNow().name); mine.unshift(m); mine = mine.slice(0, 60); open = m.id; mineName = null; put(`Saved "${m.name}".`); }))); }
  else body.append(el('p', { className: 'note', textContent: 'Create a design first, then you can save it here.' }));
  const say = el('p', { className: 'note', textContent: mineSay }); say.setAttribute('role', 'status'); body.append(say);
  for (const m of mine) body.append(el('div', { className: 'one' }, el('span', {}, m.name, el('small', { textContent: `${RB.GROUPS[m.g]}, ${new Date(m.at).toLocaleDateString()}${m.id === open ? same(m) ? ', open now' : ', open, with changes' : ''}` })), B('m-o-' + m.id, 'Open', e => loose() ? sure(e.currentTarget, 'Leave this one without saving?', () => go(m)) : go(m)), B('m-d-' + m.id, 'Delete', e => sure(e.currentTarget, 'Delete it for good?', () => { mine = mine.filter(q => q !== m); if (open === m.id) open = 0; put(`Deleted "${m.name}".`); }))));
  body.append(el('p', { className: 'note', textContent: 'Saved designs stay in this browser on this device. Clearing browser data or using private mode removes them. To have us keep one, send it with the quote form.' }));
  const link = first && el('div', { className: 'from' }, el('p', { textContent: !slot ? (same(first) ? 'This is the design from the customer\u2019s link. You can try changes here, but they are not kept.' : 'You changed this design. The changes are not kept when you close the page.') : same(first) ? 'This design was made for you. Change anything you like. Your changes stay on this device, and this same link brings them back.' : 'This is your changed version. It stays on this device, and this same link brings it back.' }), same(first) ? null : B('m-back', 'Go back to the original', () => { if (!mine.some(same)) { const m = snap(specNow().name.replace(/, your version$/, '') + ', my changes'); mine.unshift(m); mineSay = `Your changes are saved as "${m.name}".`; keep(); mineOpen = true; } open = 0; mineName = null; load(first); showAll(); setTab('edit'); save(1); redraw(); }));
  h.replaceChildren(...[link, box].filter(Boolean)); if (fid) { const n = $(fid); if (n) n.focus({ preventScroll: true }); }
}
$('msg').addEventListener('input', save);
function showAll() { showOver(); showSizes(); showPics(); showChat(); showCards(); }
// Start over (Chris, 2026-12-30): asks first, clears the room, answers and designs, and goes back to the first step. Saved designs stay
let overAsk = false;
function showOver() {
  const h = $('over'), some = st.designs.length || Object.keys(st.quiz || {}).length || Object.keys(st.touched || {}).length; h.hidden = !some; if (!some) overAsk = false;
  const B = (id, t, f, c = 'x') => el('button', { type: 'button', id, className: c, textContent: t, onclick: f });
  h.replaceChildren(...(overAsk ? [el('p', { textContent: `Start over? This clears your room, answers and designs.${mine.length ? ' Your saved designs stay.' : ''}` }), el('div', { className: 'acts' }, B('o-yes', 'Yes, start over', startOver), B('o-no', 'Keep my design', () => { overAsk = false; showOver(); $('o-go').focus(); }))] : [B('o-go', 'Start over', () => { overAsk = true; showOver(); $('o-no').focus({ preventScroll: true }); })]));
}
function startOver() {
  if (ctl) ctl.abort(); [...pics.S, ...pics.I].forEach(p => URL.revokeObjectURL(p.url)); pics = { S: [], I: [] }; st = { ...fresh('kitchen'), mode: st.mode }; pickd = null; why = ''; cur = null; open = 0; mineName = null; overAsk = false; if (ed) ed.reset(); if (view) view.mark(null); $('msg').value = ''; err('');
  fold(false); setTab('setup'); showAll(); redraw(); save(); showOver(); scrollTo({ top: 0 }); document.dispatchEvent(new Event('start-over'));
}

showAll();
showTab();
// looking around
function setMode(m) { const w = m === 'walk'; $('vIns').textContent = w ? 'See whole room' : 'Walk inside'; $('pad').hidden = !w; hint(w ? 'Drag to look around. Click the floor to walk there. Scroll or pinch to move closer.' : 'Drag to turn. Scroll or pinch to go in. Click anything to change it. Double-click to see it from the front.'); }
function hint(t) { $('hint').textContent = matchMedia('(pointer:coarse)').matches ? t.replace('Click', 'Tap').replace('ouble-click', 'ouble tap').replace('Scroll or pinch', 'Pinch') : t; $('hint').hidden = false; clearTimeout(hint.t); hint.t = setTimeout(() => { $('hint').hidden = true; }, 7000); }
const holdBtn = (b, on, off, tap) => { let t = 0; const end = () => { if (t) { clearInterval(t); t = 0; if (off) off(); } }; b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch {} on(); clearInterval(t); t = setInterval(off ? () => {} : on, 40); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(k, end); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('click', e => { if (!e.detail) tap(); }); };
try {
  view = new RB.View($('stage')); view.onmode = setMode; view.onpick = part => { if (part === 'floor') return false; RB.tapAt = performance.now(); if (RB.sectionOf(part, st.group) || part.startsWith('cab:')) pick(part); return true; };
  // double tap or double click: the front of that item, picked so its choices are open. The first tap may have let go of it, if it was picked already
  view.onfocus = (part, on) => { const can = RB.sectionOf(part, st.group) || part.startsWith('cab:'); if (on && can && pickd !== part && !part.startsWith('window')) { RB.tapAt = performance.now(); pick(part); } document.dispatchEvent(new CustomEvent('rb-focus', { detail: on })); if (on) hint('Click "See whole room", or double-click it again, to go back.'); };
  view.movable = part => { const k = cur ? RB.spotOf(cur, part) : ''; if (!k) return null; const s = cur.spots[k]; return { ...s, key: k, h: s.h || (['fridge', 'oven', 'micro', 'pantry'].includes(k) || s.lv === 't' ? 84 : 36) }; };
  view.ondrop = (part, wall, x) => { const k = RB.spotOf(cur, part); if (k) moved(k, RB.moveTo(cur, k, wall, x)); };
  view.onhover = part => { const t = part && cur ? RB.partName(cur, part) : ''; $('what').textContent = t; $('what').hidden = !t; }; $('stage').addEventListener('pointerleave', () => { $('what').hidden = true; });
  holdBtn($('vIn'), () => view.zoom(.95), null, () => view.zoom(.8)); holdBtn($('vOut'), () => view.zoom(1.05), null, () => view.zoom(1.25)); holdBtn($('vL'), () => view.turn(-.03), null, () => view.turn(-.18)); holdBtn($('vR'), () => view.turn(.03), null, () => view.turn(.18));
  for (const [id, k] of [['wF', 'f'], ['wB', 'b'], ['wL', 'l'], ['wR', 'r']]) holdBtn($(id), () => view.hold(k, true), () => view.hold(k, false), () => { view.hold(k, true); setTimeout(() => view.hold(k, false), 350); });
  $('vIF').onclick = () => view.seeIsland(false); $('vIB').onclick = () => view.seeIsland(true);
  $('vIns').onclick = () => view.mode === 'walk' ? view.reset() : view.walkIn(); setMode('room');
} catch (e) { console.error(e); $('tag').textContent = 'This browser cannot show the 3D view. Turn on graphics acceleration or try another browser.'; for (const k of ['views', 'look', 'pad', 'hint']) $(k).hidden = true; }
addEventListener('keydown', e => { if (e.key === 'Escape' && pickd) pick(null); if ((e.key === 'Delete' || e.key === 'Backspace') && pickd && editing() && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); takeOff(); } if ((e.ctrlKey || e.metaKey) && editing() && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? step('redo', 'hist') : step('hist', 'redo'); } });
ready = (async () => { const c = globalThis.claude; sample = c && c.use ? await c.use('sample').catch(() => null) : null; if (!sample) { basic = true; showChat(); return; } lim = await sample.limits().catch(() => null); })();
(async () => {
  const g = SITE && await shared(); if (SITE) { addEventListener('hashchange', () => location.reload()); try { const l = await idb(s => s.get('mine')); if (Array.isArray(l)) mine = l.filter(m => m && RB.GROUPS[m.g] && m.r && m.s); } catch {} }
  if (g) { slot = /[?&]sent\b/.test(location.search) ? '' : 'link' + location.hash; load(g); first = { g: g.g, r: JSON.parse(JSON.stringify(st.room)), s: JSON.parse(JSON.stringify(specNow())) }; showAll(); }
  try { const o = slot && await idb(s => s.get(slot)); if (o && o.v === 1 && RB.GROUPS[o.st.group] && (!g || o.st.group === g.g && o.st.designs.length)) { st = { ...fresh(o.st.group), ...o.st }; st.designs = st.designs.map(d => ({ ...d, spec: RB.cleanSpec(d.spec, st.group) })); st.sel = Math.min(st.sel, Math.max(0, st.designs.length - 1)); for (const k of ['S', 'I']) pics[k] = o[k].map(blob => ({ blob, url: URL.createObjectURL(blob) })); $('msg').value = o.msg || ''; showAll(); } } catch {}
  showMine(); redraw().catch(e => { console.error(e); $('tag').textContent = 'The 3D view did not load. Please reload the page.'; });
  if (SITE) { if (!globalThis.claude) down = { save: async ({ filename, data }) => { const a = el('a', { href: URL.createObjectURL(data), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } }; return; }
  const c = globalThis.claude; if (c && c.use) c.use('downloads').then(d => { down = d; if (d && st.designs.length && cur) showDetail(cur); }).catch(() => {});
})();
}
