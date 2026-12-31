/* Animated guides for the room designer: Hatch, Luna and Sonny the saguaro. One is picked at random and leads the visitor
   through the questions. Stands alone: load it after app.js. It only reads the page and presses its buttons. */
{
const INK = '#17141c', flip = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`, both = s => s + flip(s);
// anime eyes: white rim, big iris, two highlights. The happy version is a closed arc
const eyes = (y, dx, iris, glow, rim) => `<g class="g-open"><g class="g-lids">${[100 - dx, 100 + dx].map(x => `<ellipse cx="${x}" cy="${y}" rx="15.5" ry="18.5" fill="${rim}"/><g class="g-look"><ellipse cx="${x}" cy="${y + 1}" rx="12.6" ry="16" fill="${iris}"/><ellipse cx="${x}" cy="${y + 8}" rx="9.4" ry="8" fill="${glow}"/><ellipse cx="${x}" cy="${y}" rx="6.6" ry="9" fill="${INK}"/><circle cx="${x - 4.5}" cy="${y - 7}" r="4.9" fill="#fff"/><circle cx="${x + 5}" cy="${y + 7}" r="2.4" fill="#fff"/></g>`).join('')}<path d="M${100 - dx - 16} ${y - 5}Q${100 - dx - 12} ${y - 21} ${100 - dx + 2} ${y - 19.5}Q${100 - dx + 13} ${y - 17} ${100 - dx + 15} ${y - 6}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${100 + dx + 16} ${y - 5}Q${100 + dx + 12} ${y - 21} ${100 + dx - 2} ${y - 19.5}Q${100 + dx - 13} ${y - 17} ${100 + dx - 15} ${y - 6}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g>`;
const arc = (cls, y, dx, c, h) => { const p = [100 - dx, 100 + dx].map(x => `<path d="M${x - 12} ${y + 5}Q${x} ${y + h} ${x + 12} ${y + 5}"/>`).join(''); return `<g class="${cls}" fill="none" stroke-linecap="round">${c === '#fdfbf7' ? `<g stroke="${INK}" stroke-width="10">${p}</g>` : ''}<g stroke="${c}" stroke-width="5">${p}</g></g>`; };
const glad = (y, dx, c) => arc('g-glad', y, dx, c, -14) + arc('g-doze', y, dx, c, 17);
const mouth = (y, line) => `<g class="g-shut"><path d="M86 ${y}Q93 ${y + 8} 100 ${y}Q107 ${y + 8} 114 ${y}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/></g><g class="g-say"><path d="M87 ${y}Q93 ${y + 5} 100 ${y}Q107 ${y + 5} 113 ${y}Q113 ${y + 17} 100 ${y + 18}Q87 ${y + 17} 87 ${y}Z" fill="#6d1f2b" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/><path d="M92 ${y + 12}Q100 ${y + 5} 108 ${y + 12}Q106 ${y + 17} 100 ${y + 17}Q94 ${y + 17} 92 ${y + 12}Z" fill="#f08a94"/></g>`;
const dog = d => {
  const c = d.coat, st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const leg = `<path d="M66 176Q63 196 68 212L90 212Q93 196 90 178Q79 168 66 176Z" fill="${d.leg}" ${st}/>${d.legTop || ''}<path d="M63 211Q63 200 78 200Q93 200 93 211Q93 220 78 220Q63 220 63 211Z" fill="#fbf8f2" ${st}/><path d="M73 213V219M82 213V219" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
  return `<ellipse cx="100" cy="221" rx="62" ry="7" fill="#000" opacity=".18"/><g class="g-all">
<g class="g-tail"><path d="M142 196Q176 196 180 164Q181 150 172 146Q165 146 166 158Q164 178 138 180Z" fill="${c}" ${st}/>${d.tail || ''}</g>
<g class="g-body"><path d="M68 122Q46 158 47 206Q48 220 64 220H136Q152 220 153 206Q154 158 132 122Z" fill="${c}" ${st}/>
<path d="M58 158Q52 180 53 200" fill="none" stroke="${d.shine}" stroke-width="5" stroke-linecap="round"/>
<path d="${d.chest}" fill="#fbf8f2"/>
${both(`<path d="M36 214Q36 184 53 182Q68 184 67 214Z" fill="${c}" ${st}/>${d.hip || ''}<path d="M27 213Q28 204 42 204Q56 204 56 213Q55 220 42 220Q28 220 27 213Z" fill="${d.back}" ${st}/>`)}</g>
${flip(leg)}<g class="g-paw">${leg}</g>
<g class="g-head"><path d="M66 124Q100 146 134 124L136 134Q100 156 64 134Z" fill="${d.collar}" ${st}/><circle cx="100" cy="150" r="9" fill="#e9b949" ${st}/><path d="M100 145V155M96 148V150H104V147" fill="none" stroke="#7a5510" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g class="g-ear1">${d.ear(c, st)}</g><g class="g-ear2">${flip(d.ear(c, st, 1))}</g>
<clipPath id="g-${d.id}"><path d="${HEAD}"/></clipPath><path d="${HEAD}" fill="${c}"/><g clip-path="url(#g-${d.id})">${d.face}</g><path d="${HEAD}" fill="none" ${st}/>
${eyes(92, 30, d.iris, d.glow, '#fdfbf7')}${glad(92, 30, d.glad)}${d.over || ''}
<path d="M88 103Q88 97 100 97Q112 97 112 103Q110 112 100 113Q90 112 88 103Z" fill="${INK}"/><ellipse cx="96" cy="101" rx="4" ry="2" fill="#fff" opacity=".6"/><path d="M100 112V118" stroke="${INK}" stroke-width="3"/>${mouth(118, INK)}${d.toy}</g></g>${tape}${zzz}${stars}`;
};
const rope = `<g class="g-prop g-rope"><path d="M52 124Q76 132 100 126Q124 120 148 128" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M52 124Q76 132 100 126Q124 120 148 128" fill="none" stroke="#efe6d6" stroke-width="10" stroke-linecap="round"/><path d="M52 124Q76 132 100 126Q124 120 148 128" fill="none" stroke="#5fae9b" stroke-width="10" stroke-dasharray="5 9"/><g stroke="#efe6d6" stroke-width="3.5" stroke-linecap="round"><path d="M46 122L28 112M46 124L25 123M46 127L29 135M154 128L172 118M154 129L175 131M154 131L170 142"/></g><g fill="#efe6d6" stroke="${INK}" stroke-width="2.6"><circle cx="49" cy="124" r="9"/><circle cx="151" cy="129" r="9"/></g></g>`;
const pencil = `<g class="g-prop g-pencil" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"><path d="M54 121H146V133H54Z" fill="#f2b632"/><path d="M54 125H146M54 129H146" stroke="#c98a1c" stroke-width="1.4"/><path d="M146 121L164 127L146 133Z" fill="#f0d9b5"/><path d="M158 125L164 127L158 129Z" fill="${INK}"/><path d="M54 121H42Q36 121 36 127Q36 133 42 133H54Z" fill="#e58a94"/></g>`;
const tape = `<g class="g-prop g-tape"><g class="g-blade"><path d="M34 204H190V214H34Z" fill="#ffd84d" stroke="${INK}" stroke-width="2.4"/><path d="M50 204V210M62 204V208M74 204V210M86 204V208M98 204V210M110 204V208M122 204V210M134 204V208M146 204V210M158 204V208M170 204V210M182 204V208" stroke="${INK}" stroke-width="2"/><path d="M190 200V218" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g><rect x="6" y="184" width="36" height="35" rx="9" fill="#3e7a55" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="201" r="9" fill="#ffd84d" stroke="${INK}" stroke-width="2.4"/></g>`;
const zzz = `<g class="g-prop g-zzz" fill="none" stroke="#7c6bb0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M160 34H172L160 48H172"/><path d="M174 10H184L174 22H184"/><path d="M184 -10H192L184 0H192"/></g>`;
const stars = `<g class="g-prop g-stars">${[[14, 20, '#e9b949'], [186, 14, '#c9567a'], [30, -10, '#5fae9b'], [168, -14, '#e9b949'], [4, 60, '#c9567a'], [196, 54, '#5fae9b']].map(([x, y, c]) => `<path d="M${x} ${y - 8}L${x + 2.4} ${y - 2.4}L${x + 8} ${y}L${x + 2.4} ${y + 2.4}L${x} ${y + 8}L${x - 2.4} ${y + 2.4}L${x - 8} ${y}L${x - 2.4} ${y - 2.4}Z" fill="${c}"/>`).join('')}</g>`;
const hat = `<g class="g-prop g-hat" stroke="#3d2010" stroke-width="3" stroke-linejoin="round"><path d="M66 24Q66 -14 84 -16Q100 -10 116 -16Q134 -14 134 24Z" fill="#b9793f"/><path d="M66 14Q100 24 134 14V24Q100 34 66 24Z" fill="#7a3f1d"/><path d="M30 22Q44 28 66 24Q100 34 134 24Q156 28 170 22Q160 44 100 44Q40 44 30 22Z" fill="#c98a4c"/></g>`;
const HEAD = 'M100 32C138 32 158 56 160 86C162 112 144 128 128 134Q100 144 72 134C56 128 38 112 40 86C42 56 62 32 100 32Z';
const luna = dog({ id: 'luna', toy: rope, coat: '#2a2630', shine: '#4d4758', leg: '#2a2630', back: '#fbf8f2', iris: '#6b4226', glow: '#b97a45', glad: '#fdfbf7', collar: '#c9567a',
  chest: 'M74 134Q100 146 126 134Q134 160 122 182Q112 204 100 205Q88 204 78 182Q66 160 74 134Z',
  ear: (c, st, b) => `<path d="M68 42Q44 26 22 42Q6 56 6 84Q7 93 14 88Q28 76 46 76Q58 66 68 42Z" fill="${c}" ${st}/><path d="M56 46Q38 40 24 54Q32 58 40 68" fill="none" stroke="#4d4758" stroke-width="4" stroke-linecap="round"/>`,
  face: `<path d="M94 28Q90 52 91 70Q88 88 74 98Q58 110 66 126Q80 146 100 146Q120 146 134 126Q142 110 126 98Q112 88 111 70Q114 50 113 28Z" fill="#fbf8f2"/><path d="M66 126Q80 142 100 142Q120 142 134 126L134 150H66Z" fill="#e2dbe0" opacity=".7"/><path d="M58 56Q66 44 80 41" fill="none" stroke="#5a5366" stroke-width="5" stroke-linecap="round"/><circle cx="57" cy="117" r="7" fill="#e88a94" opacity=".45"/><circle cx="143" cy="117" r="7" fill="#e88a94" opacity=".45"/>` });
const hatch = dog({ id: 'hatch', toy: pencil, coat: '#2b2628', shine: '#564a48', leg: '#c07a3a', back: '#c98a4c', iris: '#5a3216', glow: '#a9672f', glad: '#fdfbf7', collar: '#3e7a55',
  legTop: '', hip: `<path d="M57 190Q65 198 65 212L55 206Z" fill="#c98a4c"/>`,
  chest: 'M68 132Q100 146 132 132Q142 158 124 182Q112 206 100 208Q88 206 76 182Q58 158 68 132Z',
  ear: (c, st, b) => b ? `<path d="M46 64Q32 40 34 14Q36 -6 44 -14Q62 4 84 40Z" fill="${c}" ${st}/><path d="M52 52Q42 32 44 8Q58 22 70 42Z" fill="#c98a5e"/><path d="M55 50Q48 34 49 20Q58 30 65 43Z" fill="#e3aa92"/>` : `<path d="M44 70Q18 48 14 20Q14 2 25 1Q42 3 54 22Q66 30 82 38Z" fill="${c}" ${st}/><path d="M48 60Q26 42 23 20Q24 9 32 13Q44 20 48 30Q56 38 68 44Z" fill="#c98a5e"/><path d="M50 55Q34 40 31 24Q40 26 44 36Q52 44 60 47Z" fill="#e3aa92"/>`,
  face: `<path d="M34 100Q52 108 66 112Q76 102 84 92Q92 84 100 84Q108 84 116 92Q124 102 134 112Q148 108 166 100L160 150H40Z" fill="#c67c38"/><path d="M34 120Q56 128 70 138L64 150H30ZM166 120Q144 128 130 138L136 150H170Z" fill="#fbf8f2"/><path d="M100 90Q112 92 120 104Q132 116 126 130Q114 142 100 142Q86 142 74 130Q68 116 80 104Q88 92 100 90Z" fill="#efe0cd"/><path d="M96 66Q100 60 104 66L103 88H97Z" fill="#3b3335"/><path d="M58 52Q68 42 82 40" fill="none" stroke="#5f5250" stroke-width="5" stroke-linecap="round"/><g fill="#8f7763"><circle cx="82" cy="118" r="1.5"/><circle cx="78" cy="124" r="1.5"/><circle cx="118" cy="118" r="1.5"/><circle cx="122" cy="124" r="1.5"/></g>`,
  over: `<g class="g-brow" fill="#dc9450"><ellipse cx="74" cy="65" rx="9" ry="5.4" transform="rotate(-14 74 65)"/><ellipse cx="126" cy="65" rx="9" ry="5.4" transform="rotate(14 126 65)"/></g>` });
// the saguaro, with two arms, boots and a crown of white saguaro blossoms
const G = '#4f8f56', GD = '#37703f', GL = '#7dbb77', gs = `stroke="#1d3a26" stroke-width="3" stroke-linejoin="round"`;
const thorns = [[62, 60], [138, 60], [58, 148], [142, 148], [84, 164], [116, 164], [100, 176], [70, 176], [130, 176]].map(([x, y]) => `<path d="M${x - 4} ${y - 3}L${x} ${y}L${x + 4} ${y - 3}M${x} ${y}V${y - 6}"/>`).join('');
const bloom = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-8" rx="5" ry="8" fill="#fffdf4" stroke="#b9a978" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#f3c544" stroke="#b98a1c" stroke-width="1.4"/></g>`;
const boot = `<path d="M72 196H94V210Q94 220 84 220H60Q54 220 56 213Q60 208 72 207Z" fill="#a5622f" stroke="#3d2010" stroke-width="3" stroke-linejoin="round"/><path d="M72 202H94" stroke="#e9b949" stroke-width="3"/>`;
const cactus = `<ellipse cx="100" cy="221" rx="56" ry="7" fill="#000" opacity=".18"/><g class="g-all">${both(boot)}
<g class="g-arm2"><path d="M140 146Q162 148 162 128V104Q162 92 173 92Q185 92 185 104V132Q184 170 140 170Z" fill="${G}" ${gs}/><path d="M173 101V132Q170 156 144 158" fill="none" stroke="${GD}" stroke-width="3" stroke-linecap="round"/></g>
<g class="g-arm1"><path d="M60 156Q38 156 38 138V122Q38 110 27 110Q15 110 15 122V142Q17 180 60 180Z" fill="${G}" ${gs}/><path d="M27 119V142Q30 166 56 168" fill="none" stroke="${GD}" stroke-width="3" stroke-linecap="round"/></g>
<g class="g-head"><path d="M100 18C132 18 150 42 151 76V178Q150 202 128 202H72Q50 202 49 178V76C50 42 68 18 100 18Z" fill="${G}" ${gs}/>
<path d="M68 38Q58 54 58 80V172Q58 186 68 193" fill="none" stroke="${GL}" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="${GD}" stroke-width="3" stroke-linecap="round"><path d="M84 30Q80 40 79 56M116 30Q120 40 121 56M132 38Q141 54 141 74M79 146V192M100 150V194M121 146V192M141 140V182"/></g>
<g fill="none" stroke="#f3f0cf" stroke-width="2" stroke-linecap="round">${thorns}</g>
${eyes(96, 27, '#5b3a86', '#a77bd6', '#fdfbf7')}${glad(96, 27, '#1d3a26')}<path class="g-brow" d="M62 70Q70 64 80 67M138 70Q130 64 120 67" fill="none" stroke="#1d3a26" stroke-width="4" stroke-linecap="round"/>
<circle cx="61" cy="122" r="8" fill="#ff8f94" opacity=".65"/><circle cx="139" cy="122" r="8" fill="#ff8f94" opacity=".65"/>${mouth(121, '#1d3a26')}
${bloom(78, 22, .95)}${bloom(122, 22, .95)}${bloom(100, 13, 1.25)}${hat}</g></g>${tape}${zzz}${stars}`;
// asleep, the dogs lie down with the head on the front paws. The head is the same drawing as when they sit, without its collar
const lying = (s, d) => {
  const i = s.indexOf('<g class="g-head">'), j = s.indexOf('<g class="g-prop g-tape">'), c = d.coat, st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const head = s.slice(i, j).replace(/<\/g>\s*$/, '').replace(/<path d="M66 124[\s\S]*?(?=<g class="g-ear1">)/, '').replaceAll('g-' + d.id, 'g-lie-' + d.id).replace('class="g-head"', 'class="g-rest"');
  const paw = (x, k) => `<g class="${k}"><path d="M${x + 16} 196Q${x - 8} 192 ${x - 17} 204Q${x - 22} 220 ${x - 6} 222H${x + 26}Z" fill="${d.leg}" ${st}/><path d="M${x - 3} 201Q${x - 21} 199 ${x - 22} 212Q${x - 21} 222 ${x - 6} 222H${x + 3}Q${x + 7} 211 ${x - 3} 201Z" fill="#fbf8f2" ${st}/><path d="M${x - 15} 214V220M${x - 7} 215V221" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>`;
  return s.replace('<g class="g-all">', `<g class="g-lie"><ellipse cx="112" cy="222" rx="98" ry="7" fill="#000" opacity=".18"/>
<g class="g-snooze"><path d="M58 220Q44 168 82 146Q112 130 148 137Q194 148 203 192Q206 220 186 221Z" fill="${c}" ${st}/><path d="M128 143Q166 146 184 172" fill="none" stroke="${d.shine}" stroke-width="5" stroke-linecap="round"/>
<path d="M126 221Q118 186 146 174Q176 168 188 192Q194 212 184 221Z" fill="${c}" ${st}/><path d="M141 184Q152 177 164 180" fill="none" stroke="${d.shine}" stroke-width="4" stroke-linecap="round"/>${d.thigh || ''}</g>
<path d="M124 212Q126 203 142 203Q160 203 161 213Q160 222 142 222Q124 222 124 212Z" fill="${d.back}" ${st}/><path d="M132 214V220M140 215V221" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
<path d="M60 198H118V222H60Z" fill="#fbf8f2"/><path d="M60 221H118" stroke="${INK}" stroke-width="3"/><path d="M52 196Q88 220 124 196V204Q88 229 52 204Z" fill="${d.collar}" ${st}/>${paw(46, 'g-twitch')}${paw(118, '')}
<g class="g-flick"><path d="M196 176Q216 200 204 217Q192 229 164 226Q150 224 150 216Q153 209 166 212Q184 214 189 202Q191 192 186 180Z" fill="${c}" ${st}/></g>
<g transform="translate(-4 83) scale(.9)">${head}</g><g class="g-snore" fill="none" stroke="#7c6bb0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M160 98H172L160 112H172"/><path d="M178 74H189L178 87H189"/><path d="M193 52H202L193 63H202"/></g></g><g class="g-all">`);
};
const wrap = s => `<svg viewBox="0 -24 200 254" aria-hidden="true" focusable="false">${s}</svg>`;
const WHO = { hatch: { name: 'Hatch', kind: 'dog', svg: wrap(lying(hatch, { id: 'hatch', coat: '#2b2628', shine: '#564a48', leg: '#c07a3a', back: '#fbf8f2', collar: '#3e7a55', thigh: '<path d="M130 220Q126 204 136 198Q150 200 158 220Z" fill="#c98a4c"/>' })) }, luna: { name: 'Luna', kind: 'dog', svg: wrap(lying(luna, { id: 'luna', coat: '#2a2630', shine: '#4d4758', leg: '#2a2630', back: '#fbf8f2', collar: '#c9567a' })) }, cactus: { name: 'Sonny', kind: 'cactus', svg: wrap(cactus) } };
const CSS = `
#guide{position:sticky;top:0;z-index:4;padding:10px 0 8px;background:var(--bg);margin:-10px 0 -8px}
#guide .gcard{display:grid;grid-template-columns:104px minmax(0,1fr);gap:4px 14px;align-items:end;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px 12px 8px}
#guide .gchar{border:0;background:none;padding:0;display:block;width:104px;position:relative;align-self:end;border-radius:12px;-webkit-tap-highlight-color:transparent}
#guide .gchar::before{content:'';position:absolute;left:6%;right:6%;bottom:4%;aspect-ratio:1;border-radius:50%;background:linear-gradient(#f7c98b 0 46%,#ef9f76 46% 66%,#d9835f 66%);opacity:.8}
#guide .gsay{align-self:stretch;display:flex;flex-direction:column;gap:7px;justify-content:space-between}
#guide .gtop{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--mute)}#guide .gtop b{color:var(--ink);font-family:'Zilla Slab',Georgia,serif;font-size:18px;line-height:1.1}
#guide .gtext{font-size:15px;line-height:1.38;min-height:2.76em}
#guide .gbtn{display:flex;flex-wrap:wrap;gap:6px}#guide .gbtn button{min-height:38px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-size:14px;font-weight:600;padding:0 12px}#guide .gbtn .main{background:var(--acc);border-color:var(--acc);color:var(--on)}
#guide .gsw{margin-left:auto;display:flex;align-items:center;gap:7px;min-height:32px;border:0;background:none;padding:0;font-size:14px;font-weight:600;color:var(--ink);white-space:nowrap}
#guide .gsw i{width:36px;height:21px;border-radius:11px;background:var(--acc);position:relative;flex:none;transition:background .2s}#guide .gsw i::after{content:'';position:absolute;top:3px;left:18px;width:15px;height:15px;border-radius:50%;background:var(--on);transition:left .2s}
#guide .gsw[aria-checked=false] i{background:var(--mute)}#guide .gsw[aria-checked=false] i::after{left:3px;background:var(--card)}
#guide.off{position:static;padding:0;margin:0}#guide.off .gcard{display:flex;padding:4px 12px;min-height:44px}#guide.off :is(.gchar,.gtext,.gbtn,.gtop b,.gtop>span){display:none}#guide.off .gsay,#guide.off .gtop{flex:1}#guide.off .gsw{margin:0;width:100%;min-height:44px;justify-content:space-between}
.editing #guide:not(.off){position:static}.editing #guide:not(.off) .gcard{grid-template-columns:66px minmax(0,1fr);padding:8px 12px 8px 8px}.editing #guide .gchar{width:66px}.editing #guide .gtext{min-height:0}
#guide.dock.dock.dock{position:absolute;top:auto;left:auto;right:8px;bottom:8px;width:min(410px,calc(100% - 16px));height:auto;z-index:4;margin:0;padding:0;background:none;pointer-events:none}
#guide.dock.dock.dock .gcard{grid-template-columns:minmax(0,1fr) 62px;gap:8px;align-items:end;padding:0;border:0;background:none;box-shadow:none}
#guide.dock.dock.dock .gsay{grid-column:1;grid-row:1;align-self:end;background:var(--card);border:1px solid var(--line);border-radius:12px 12px 4px 12px;padding:8px 10px;box-shadow:0 4px 18px #0004;pointer-events:auto;max-height:calc(var(--gs,300px) - 18px);overflow:auto;overscroll-behavior:contain}#guide.dock.dock.dock .gtext{min-height:0}
#guide.dock.dock.dock .gchar{grid-column:2;grid-row:1;width:62px;height:62px;justify-self:end;border-radius:50%;background:var(--card);border:1px solid var(--line);box-shadow:0 2px 10px #0004;pointer-events:auto;overflow:hidden;padding:3px 5px 0}#guide.dock.shut .gsay{display:none}
#guide .gx{display:none}#guide.dock .gx{display:block;flex:none;width:32px;height:32px;margin:-4px -6px -4px 0;border:0;background:none;font-size:20px;line-height:1;color:var(--ink)}
@media(max-width:860px){#guide.dock.dock.dock{right:6px;bottom:6px;width:calc(100% - 12px);max-width:410px}#guide.dock.dock.dock .gsay{padding:6px 9px}#guide.dock.dock.dock .gtext{font-size:13.5px}#guide.dock.dock.dock .gbtn button{min-height:36px;font-size:13.5px;padding:0 10px}}
.nopic #stage#stage#stage{overflow:visible}.nopic #stage#stage>#guide{visibility:visible}.nopic #guide.dock.dock.dock{bottom:auto;top:3px;right:4px}.nopic #guide.dock.dock.dock .gcard{align-items:start;grid-template-columns:minmax(0,1fr) 40px}.nopic #guide.dock.dock.dock .gchar{width:40px;height:40px;padding:2px 3px 0}.nopic #guide.dock.dock.dock .gsay{margin-top:48px}.nopic.g-docked #mini#mini{right:52px}
.g-docked:has(#guide:not(.shut)) #hint{visibility:hidden}.g-docked #hint{left:10px;right:80px;width:fit-content;transform:none;max-width:none;text-align:left}
@media(max-width:860px){.nopic #guide#guide:not(.dock){top:62px}#guide{top:calc(var(--ph) + 12px);margin:0;padding:0;background:none}#guide .gcard{grid-template-columns:70px minmax(0,1fr);gap:4px 10px;padding:8px 10px 8px 6px;box-shadow:0 0 0 5px var(--bg)}#guide .gchar{width:70px}#guide .gtext{font-size:14px;line-height:1.32;min-height:2.64em}#guide .gsay{gap:4px}#guide .gtop>span{font-size:13px}#guide .gbtn button{min-height:40px;padding:0 11px}}
.g-here{outline:3px solid var(--acc);outline-offset:7px;border-radius:6px}.box .g-here{outline-offset:6px}
.gd svg{display:block;position:relative;width:100%;height:auto;overflow:visible}.gd svg *{transform-box:view-box}
.gd :is(.g-glad,.g-say,.g-doze,.g-prop){display:none}
.g-tail{transform-origin:142px 212px}.g-head{transform-origin:100px 150px}.g-body,.g-all{transform-origin:100px 244px}.g-paw{transform-origin:78px 178px}
.g-ear1{transform-origin:60px 84px}.g-ear2{transform-origin:140px 84px}.g-lids{transform-origin:100px 118px}.g-arm1{transform-origin:54px 192px}.g-arm2{transform-origin:146px 182px}.g-blade{transform-origin:30px 230px}.g-hat{transform-origin:100px 40px}
.gd.happy :is(.g-glad,.g-say),.gd.happy .g-stars,.gd.nap :is(.g-doze,.g-zzz),.gd.rope .g-rope,.gd.pencil .g-pencil,.gd.tape .g-tape,.gd.hat .g-hat{display:inline}
.gd:is(.happy,.nap) .g-open,.gd.happy .g-shut{display:none}
.g-look{transform:translate(var(--lx,0px),var(--ly,0px));transition:transform .18s}
@media(prefers-reduced-motion:no-preference){
.gd .g-body{animation:g-breath 3.4s ease-in-out infinite}.gd .g-head{animation:g-bob 3.4s ease-in-out infinite}.gd .g-lids{animation:g-blink 4.6s infinite}
.gd .g-tail{animation:g-wag 1.1s ease-in-out infinite}.gd .g-ear1{animation:g-ear 5.2s infinite}.gd .g-ear2{animation:g-ear 6.7s 1.3s infinite reverse}
.gd .g-arm1{animation:g-arm 3.4s ease-in-out infinite}.gd .g-arm2{animation:g-arm 3.4s ease-in-out infinite reverse}
.gd.talk .g-shut{animation:g-off .26s steps(1) infinite}.gd.talk .g-say{display:inline;animation:g-on .26s steps(1) infinite}.gd.talk .g-head{animation:g-nod .52s ease-in-out infinite}
.gd.happy .g-all{animation:g-hop .5s ease-out infinite}.gd.happy .g-tail{animation-duration:.24s}.gd.happy .g-arm1{animation:g-up1 .3s ease-in-out infinite alternate}.gd.happy .g-arm2{animation:g-up2 .3s ease-in-out infinite alternate}.gd.happy .g-stars{animation:g-star .9s ease-out infinite}
.gd.wave .g-paw{animation:g-paw .5s ease-in-out infinite alternate}.gd.wave .g-arm1{animation:g-up1 .35s ease-in-out infinite alternate}.gd.wave .g-tail{animation-duration:.4s}
.gd.think .g-head{animation:g-tilt 2.4s ease-in-out infinite}.gd.think .g-ear2{animation:g-ear 1.2s infinite}
.gd:is(.rope,.pencil) .g-head{animation:g-shake .32s ease-in-out infinite}.gd:is(.rope,.pencil) .g-tail{animation-duration:.3s}
.gd.hat .g-hat{animation:g-tip 1.3s ease-in-out infinite}.gd.dance .g-all{animation:g-dance .7s ease-in-out infinite}.gd.dance .g-arm1{animation:g-up1 .35s ease-in-out infinite alternate}.gd.dance .g-arm2{animation:g-up2 .35s ease-in-out infinite alternate-reverse}
.gd.spin .g-all{animation:g-spin 1s linear infinite}.gd.spin .g-tail{animation-duration:.24s}
.gd.nap .g-head{animation:g-sleep 3.6s ease-in-out infinite}.gd.nap .g-tail{animation:none}.gd.nap .g-zzz{animation:g-zzz 2.4s ease-in-out infinite}
.gd.tape .g-blade{animation:g-tape 2.2s ease-in-out infinite}.gd.come svg{animation:g-come .8s ease-out}
}
.g-lie{display:none}.gd.nap .g-lie{display:inline}.gd.nap .g-lie~*{display:none}.gd.nap svg:has(.g-lie)>ellipse{display:none}
.g-snooze{transform-origin:125px 221px}.g-rest{transform-origin:100px 140px}.g-flick{transform-origin:194px 184px}.g-twitch{transform-origin:62px 220px}.g-lie{transform-origin:112px 222px}
@media(prefers-reduced-motion:no-preference){
.gd.nap .g-lie{animation:g-settle .9s cubic-bezier(.3,.9,.4,1)}.gd.nap .g-snooze{animation:g-sleepy 3.6s ease-in-out infinite}.gd.nap .g-rest{animation:g-nod2 3.6s .25s ease-in-out infinite}
.gd.nap .g-flick{animation:g-flick 7.2s ease-in-out infinite}.gd.nap .g-twitch{animation:g-twitch 9s 2s ease-in-out infinite}.gd.nap .g-snore{animation:g-zzz 3.6s ease-in-out infinite}
}
@keyframes g-settle{0%{transform:translateY(-34px) scale(.86,1.16)}45%{transform:translateY(2px) scale(1.05,.92)}70%{transform:scale(.99,1.02)}100%{transform:none}}
@keyframes g-sleepy{50%{transform:scale(1.015,1.055)}}@keyframes g-nod2{50%{transform:translateY(-2.5px) rotate(-.8deg)}}
@keyframes g-flick{0%,58%,82%,100%{transform:none}64%{transform:rotate(-7deg)}70%{transform:rotate(3deg)}76%{transform:rotate(-4deg)}}
@keyframes g-twitch{0%,80%,100%{transform:none}83%,89%{transform:translateX(-3px) rotate(4deg)}86%,92%{transform:none}}
#guide.dock .gchar.nap svg:has(.g-lie){transform:translateY(-5px)}#guide.dock .nap .g-snore{transform-box:fill-box;transform-origin:0 100%;scale:.7}
@keyframes g-breath{50%{transform:scale(1.015,1.02)}}@keyframes g-bob{50%{transform:translateY(-2px)}}@keyframes g-blink{0%,94%,100%{transform:none}97%{transform:scaleY(.06)}}
@keyframes g-wag{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(14deg)}}@keyframes g-ear{0%,86%,100%{transform:none}90%{transform:rotate(-9deg)}94%{transform:rotate(4deg)}}
@keyframes g-arm{50%{transform:rotate(4deg)}}@keyframes g-off{0%{opacity:1}50%{opacity:0}}@keyframes g-on{0%{opacity:0}50%{opacity:1}}
@keyframes g-nod{50%{transform:rotate(2.5deg) translateY(-2px)}}@keyframes g-hop{0%,100%{transform:scale(1.05,.94)}45%{transform:translateY(-16px) scale(.98,1.04)}}
@keyframes g-up1{from{transform:rotate(-6deg)}to{transform:rotate(16deg)}}@keyframes g-up2{from{transform:rotate(6deg)}to{transform:rotate(-16deg)}}
@keyframes g-star{from{opacity:0;transform:scale(.8)}40%{opacity:1}to{opacity:0;transform:translateY(-10px)}}
@keyframes g-paw{from{transform:rotate(112deg) scaleY(1.55)}to{transform:rotate(142deg) scaleY(1.6)}}
@keyframes g-tilt{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(8deg)}}@keyframes g-shake{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes g-tip{0%,20%,100%{transform:none}50%,70%{transform:translate(6px,-14px) rotate(14deg)}}@keyframes g-dance{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) translateY(-6px)}}
@keyframes g-spin{0%{transform:scaleX(1)}25%{transform:scaleX(.1) translateY(-8px)}50%{transform:scaleX(-1)}75%{transform:scaleX(-.1) translateY(-8px)}100%{transform:scaleX(1)}}
@keyframes g-sleep{0%,100%{transform:translateY(5px) rotate(-3deg)}50%{transform:translateY(9px) rotate(-4deg)}}@keyframes g-zzz{0%{opacity:0;transform:translate(-6px,10px)}50%{opacity:1}100%{opacity:0;transform:translate(6px,-8px)}}
@keyframes g-tape{0%,100%{transform:scaleX(.12)}40%,70%{transform:scaleX(1)}}@keyframes g-come{0%{transform:translate(-130%,0)}30%{transform:translate(-80%,-14%)}50%{transform:translate(-45%,0)}75%{transform:translate(-15%,-10%)}}
`;
// ---------- what they say
const SAY = {
  room: 'Which room are we working on? Pick one below.',
  shape: 'How is the room laid out? Change what fits yours, then press Next.',
  sizes: 'Measure wall to wall and type the sizes here. A close guess works for now, and you can change it later.',
  wins: 'Any windows? Check each wall that has one, so nothing gets put in front of it. No windows? Press Next.',
  bS: 'Add a few photos of your space. Pictures of each wall help the most.',
  bI: 'Seen a room you love? Add photos of it here. You can also skip this.',
  talk: 'Tell us what you want in your own words. Then create your designs.',
  base: 'Drawers make pots and pans easy to reach. Doors are good for tall things.',
  uppers: 'Closed doors hide things. Glass and open shelves show them off.',
  sink: 'An undermount sink sits below the counter. A farmhouse sink shows its front.',
  apps: 'Which appliances will you have? Pick the closest match.',
  range: 'Check the width of your range, or the one you plan to buy.',
  light: 'Pick as many lights as you like, then press Next.',
  must: 'Check everything you want, then press Next.',
  plan: 'Counters give you a place to set things down. Tall cabinets hold the most.',
  wd: 'Pick the washer and dryer you have, or the ones you want.',
  sinks: 'One sink leaves more counter. Two are handy if you share.',
  basin: 'Which sink shape do you like better?',
  vanity: 'A floating vanity leaves the floor open. A built-in one holds more.',
  desk: 'Will one person work here, or two?',
  storage: 'Do you want to show things off or hide them away?',
  above: 'Shelves keep things in view. Cabinets keep them out of sight.',
  layout: 'Pick a layout. You will see it change in the picture.',
  surround: 'This goes on the wall in the middle, around the fireplace if you have one, so it stands out the most.',
  tv: 'Pick your TV size so the cabinets fit around it. No TV? That works too.',
  color: 'What colors feel like home? Pick "No preference" to see a mix.',
  style: 'The door style sets the look of the whole room.',
  metal: 'Last touch: the handles. Which metal do you like?'
};
const PRAISE = { dog: ['Good choice!', 'I like that one!', 'That gets a tail wag!', 'Ooh, nice!'], cactus: ['Sharp choice!', 'I like that one!', 'That one has a point!', 'Ooh, nice!'] };
const HELLO = { hatch: "Hi, I'm Hatch! I'm all ears. Let's design your room together.", luna: "Hi, I'm Luna! Let's design your room together. It only takes a few questions.", cactus: "Howdy, I'm Sonny the Saguaro! Stick with me and we'll design your room." };
const TOUCH = matchMedia('(pointer:coarse)').matches;
const TIPS = [`${TOUCH ? 'Tap' : 'Click'} anything in the picture, like a cabinet or the sink. A box shows what you picked, and its choices open ${TOUCH ? 'on the page' : 'beside the picture'}.`,
  `${TOUCH ? 'Double tap' : 'Double-click'} an item to see it from the front while you change it. ${TOUCH ? 'Double tap' : 'Double-click'} it again, or press "See whole room", to go back.`, 'Changed your mind? Undo puts things back.', 'Press "Walk inside" to look around the room.', 'You can drag appliances along the wall to move them.'];
const TRICKS = { hatch: ['pencil', 'spin', 'happy', 'think'], luna: ['rope', 'spin', 'happy', 'think'], cactus: ['hat', 'dance', 'happy', 'think'] };

// ---------- the card
const $ = id => document.getElementById(id), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.filter(Boolean)); return e; };
const KEY = 'saguaro-guide', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private mode */ } };
const still = matchMedia('(prefers-reduced-motion:reduce)'), pickOne = a => a[Math.floor(Math.random() * a.length)];
document.head.append(el('style', { textContent: CSS }));
// a random guide each visit, but never the same one twice in a row
let me = pickOne(Object.keys(WHO).filter(k => k !== kept.last)), on = !kept.off, at = 'hello', phase = 'ask', tip = 0, timer = 0, mood = 0, pressed = 0, made = false, pend = 0;
const face = el('button', { type: 'button', className: 'gchar gd' }), name = el('b'), count = el('span'), text = el('div', { className: 'gtext' }), btns = el('div', { className: 'gbtn' }), swT = el('span'), sw = el('button', { type: 'button', className: 'gsw' }, swT, el('i'));
sw.setAttribute('role', 'switch'); text.setAttribute('role', 'status');
const gx = el('button', { type: 'button', className: 'gx', textContent: '\u00d7', onclick: () => { bubble(0); face.focus({ preventScroll: true }); } }); gx.setAttribute('aria-label', 'Fold this message away'); gx.title = 'Fold this message away';
const root = el('section', { id: 'guide' }, el('div', { className: 'gcard' }, face, el('div', { className: 'gsay' }, el('div', { className: 'gtop' }, name, count, sw, gx), text, btns)));
root.setAttribute('aria-label', 'Your guide'); $('tabs').after(root);
const MOODS = ['happy', 'wave', 'talk', 'think', 'rope', 'pencil', 'hat', 'dance', 'spin', 'nap', 'tape', 'come'];
function act(m, ms, then) { clearTimeout(mood); face.classList.remove(...MOODS); if (m) face.classList.add(...m.split(' ')); if (ms) mood = setTimeout(() => then ? then() : act(rest()), ms); }
const rest = () => phase === 'work' ? 'think' : phase === 'ask' && at === 'sizes' ? 'tape' : '';
function say(t, m) { text.textContent = t; if (root.classList.contains('dock')) bubble(1); act(m || (rest() + ' talk').trim(), Math.min(4200, 700 + t.length * 38)); }
// once the designs show, the guide sits in the lower right corner of the picture, with its message beside it, inside the picture (Chris, 2026-12-30). The bottom of the screen
// can't be used: inside the website's frame that spot can be under a phone browser's own bar. The message folds away after a while; a press on the guide brings it back
let fold = 0; const small = () => innerWidth < 861;
function bubble(v, ms = 9000) { clearTimeout(fold); root.classList.toggle('shut', !v); face.setAttribute('aria-expanded', !!v); if (v) fold = setTimeout(() => bubble(0), Math.max(ms, text.textContent.length * 90)); }
function dock() { const d = on && ['work', 'done', 'edit'].includes(phase); if (d === root.classList.contains('dock')) return; root.classList.toggle('dock', d); document.body.classList.toggle('g-docked', d); if (d) $('stage').append(root); else $('tabs').after(root); if (d) bubble(1); else { clearTimeout(fold); root.classList.remove('shut'); face.removeAttribute('aria-expanded'); } }
new ResizeObserver(() => root.style.setProperty('--gs', $('stage').clientHeight + 'px')).observe($('stage')); for (const t of ['pointerdown', 'dblclick', 'wheel', 'keydown']) root.addEventListener(t, e => { if (root.classList.contains('dock')) e.stopPropagation(); });
addEventListener('pointerdown', e => { if (root.classList.contains('dock') && !root.contains(e.target)) bubble(0); }, true);
addEventListener('resize', dock);
// Start over: back to the first step
document.addEventListener('start-over', () => setTimeout(() => { if (!on) return; made = false; pend = 0; phase = 'ask'; dock(); go('room'); }, 60));
const button = (t, f, main) => el('button', { type: 'button', textContent: t, className: main ? 'main' : '', onclick: f });
function dress() { face.innerHTML = WHO[me].svg; name.textContent = WHO[me].name; face.setAttribute('aria-label', `${WHO[me].name}, your guide. Press for a trick.`); kept.last = me; keep(); }

// ---------- the steps, read from the page each time because the questions change with the room
const box = id => $(id).closest('.box');
function steps() {
  const L = [['room', $('rooms')], ['shape', $('shapeBox')], ['sizes', $('sizeBox')], ['wins', $('winBox')]];
  if (!$('quiz').hidden) for (const f of $('quiz').querySelectorAll('fieldset')) { const i = f.querySelector('input'); if (i) L.push([i.name.slice(2), f, i.type === 'checkbox']); }
  else { L.push(['bS', $('aS')], ['bI', $('aI')], ['talk', $('msg')]); }
  return L.filter(s => s[1]).concat([['go', $('go')]]);
}
const mark = n => { document.querySelectorAll('.g-here').forEach(e => e.classList.remove('g-here')); if (n && on) n.classList.add('g-here'); };
function bring(n, again) { // put the question just below the guide, unless it is already in view
  if (!n) return; const g = root.getBoundingClientRect(), top = parseFloat(getComputedStyle(root).top) || 0, edge = top + g.height + 16, r = n.getBoundingClientRect(), h = n.previousElementSibling, lab = h && /^H[23]$/.test(h.tagName) ? r.top - h.getBoundingClientRect().top + 4 : 8;
  if (r.top - lab >= Math.max(edge, small() ? edge : g.bottom) - 4 && r.bottom < innerHeight - 10) return;
  scrollTo({ top: scrollY + r.top - lab - edge, behavior: again || still.matches ? 'auto' : 'smooth' });
}
// the page can grow or shrink while it scrolls (new questions, a longer message), so look again once it has settled
let settle = 0; function lead(n) { bring(n); clearTimeout(settle); let tries = 0, y = -1; const check = () => { if (!n.isConnected || !on || phase !== 'ask' || Date.now() - touched < 700) return; if (Math.abs(scrollY - y) > 1) { y = scrollY; settle = setTimeout(check, 120); return; } const was = scrollY; bring(n, 1); if (Math.abs(scrollY - was) > 1 && tries++ < 3) settle = setTimeout(check, 150); }; settle = setTimeout(check, 200); }
let touched = 0; for (const t of ['wheel', 'touchmove']) addEventListener(t, () => { touched = Date.now(); clearTimeout(settle); }, { passive: true });
function go(k, quiet) {
  clearTimeout(timer); at = k; const L = steps(), i = L.findIndex(s => s[0] === k), s = L[i];
  if (k !== 'hello' && !s) return go('room', quiet);
  count.textContent = s ? `${i + 1} of ${L.length}` : ''; mark(s && s[1]);
  if (k === 'hello') { btns.replaceChildren(button("Let's go", () => go('room'), 1), button('Another guide', swap)); if (!quiet) say(HELLO[me], 'wave'); return; }
  const next = () => go(L[i + 1][0]), back = i > 0 && button('Back', () => go(L[i - 1][0]));
  if (k === 'go') { btns.replaceChildren(button('Show my 3 designs', () => $('go').click(), 1), back); if (!quiet) say(WHO[me].kind === 'dog' ? "That's everything I need. Ready for me to fetch your three designs?" : "That's everything I need. Ready to see your three designs?"); }
  else { btns.replaceChildren(...[button('Next', next, 1), back].filter(Boolean)); if (!quiet) say(SAY[k] || 'Pick what you like best. "No preference" is fine too.'); }
  if (!quiet) lead(s[1]);
}
// an answer: a cheer, then on to the next question. Someone using the keyboard moves on with Next instead
function cheer(k) { const L = steps(), i = L.findIndex(s => s[0] === k); if (i < 0) return; if (at !== k) go(k, 1); say(pickOne(PRAISE[WHO[me].kind]), 'happy'); clearTimeout(timer); if (pressed && !L[i][2]) timer = setTimeout(() => { if (at === k && on && phase === 'ask') go(L[i + 1][0]); }, 1300); else act('happy', 1300, () => { text.textContent = 'Press Next when you are ready.'; act(rest()); }); }
const told = new Set(); let hush = 0;
function show(p) {
  phase = p; clearTimeout(timer); mark(); count.textContent = ''; dock();
  if (p === 'ask') return go('room', 1), say('Let\'s look at your room again. Change any answer you like.');
  if (p === 'work') { btns.replaceChildren(); say(WHO[me].kind === 'dog' ? 'Fetching your three designs. Good things take a moment.' : 'Growing your three designs. Good things take a moment.'); return; }
  const quote = $('quote'), small = innerWidth < 861, under = n => { const r = n.getBoundingClientRect(), y = small ? r.top - $('stage').offsetHeight - 14 : r.top - 14; if (small || y < 0) scrollTo({ top: scrollY + y, behavior: still.matches ? 'auto' : 'smooth' }); }, q = quote && button('Get a quote', () => quote.click());
  if (p === 'done') { btns.replaceChildren(...[button('Change a design', () => { [...$('tabs').children].pop().click(); if (small) setTimeout(() => under($('tabs')), 80); }, 1), q].filter(Boolean)); say(made ? (small ? 'Here they are! You can change anything in them: cabinets, colors, handles and more.' : 'Here they are! Pick a small picture to see each one. Then make it yours: you can change the cabinets, colors, handles and more.') : `Welcome back! I'm ${WHO[me].name}. Your design is right where you left it, and you can still change anything in it.`, made ? 'happy' : 'wave'); if (made) under(small ? $('ctl') : $('left')); }
  // the two tips about the picture come by themselves, once each, while the visitor is still looking at the designs
  if (p === 'done') { const next = () => { const k = [0, 1].find(q => !told.has(q)); if (k === undefined || !on || phase !== 'done') return; if (document.hidden || root.classList.contains('nap')) return void (timer = setTimeout(next, 4000)); tip = k; told.add(k); say(TIPS[k]); timer = setTimeout(next, 11000); }; timer = setTimeout(next, 10000); }
  if (p === 'edit') { const k = document.querySelector('#edit .cab') ? 1 : [0, 1].find(q => !told.has(q)); if (k !== undefined && !told.has(k)) { tip = k; told.add(k); if (k === 1) told.add(0); }
    btns.replaceChildren(...[button('Next tip', () => { tip = (tip + 1) % TIPS.length; say(TIPS[tip]); }), q].filter(Boolean)); say(TIPS[tip]); if (Date.now() - hush < 4000) bubble(0); }
}
function swap() { const k = Object.keys(WHO); me = k[(k.indexOf(me) + 1) % k.length]; dress(); go('hello', 1); text.textContent = HELLO[me]; act('come', 800, () => act('wave', 2600)); }
function turn(v) { on = v; kept.off = !v; keep(); root.classList.toggle('off', !v); sw.setAttribute('aria-checked', v); swT.textContent = v ? 'Guide' : 'Turn the guide back on'; sw.setAttribute('aria-label', 'Animated guide'); clearTimeout(timer); clearTimeout(mood); dock(); if (!v) { mark(); act(''); } else { phase = ''; look(); if (phase === 'ask' && at === 'hello') act('come', 800, () => go('hello')); } }
sw.onclick = () => turn(!on);
let trick = 0; face.onclick = () => { if (root.classList.contains('dock')) { const v = root.classList.contains('shut'); bubble(v); act(v ? 'happy' : '', 900); return; } const T = TRICKS[me]; act(T[trick++ % T.length], 2200); };

// ---------- watching the page
function look() {
  if (!on) return; let p = 'ask'; const c = $('cards');
  if (document.body.classList.contains('editing')) p = 'edit';
  else if (pend && c.hidden) p = 'work';
  else if (!c.hidden) p = pend && c.querySelectorAll('img').length < c.children.length ? 'work' : 'done';
  if (p === 'done') pend = 0;
  if (p === phase) { if (p === 'ask') { const s = steps().find(q => q[0] === at); if (at !== 'hello') s ? mark(s[1]) : go('room', 1); } return; }
  if (p === 'ask' && at === 'hello') { phase = p; go('hello'); } else if (p === 'ask' && !phase) { phase = p; go(at); } else show(p);
}
// a choice that can't work here: the page shows the reason, and the guide says it too, then waits
document.addEventListener('rb-why', e => { if (!on) return; const { id, text: t } = e.detail; clearTimeout(timer); if (phase === 'ask') { if (id && id !== at && steps().some(s => s[0] === id)) go(id, 1); say(t + ' Pick another one, or press Next.', 'think talk'); } else if (phase === 'edit') say(t, 'think talk'); });
document.addEventListener('rb-focus', () => { hush = Date.now(); told.add(0).add(1); if (root.classList.contains('dock')) bubble(0); });      // keep the message off the thing they just turned to
let soon = 0; const later = () => { clearTimeout(soon); soon = setTimeout(look, 60); };
const mo = new MutationObserver(later); mo.observe($('cards'), { attributes: true, childList: true }); mo.observe($('quiz'), { childList: true, attributes: true, attributeFilter: ['hidden'] }); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
// pictures can fail to draw on an old device, so never wait for them forever
$('go').addEventListener('click', () => { if ($('go').dataset.sure) return; made = true; pend = 1; if (on) { phase = ''; later(); } setTimeout(() => { if (pend) { pend = 0; later(); } }, 45000); });
$('rooms').addEventListener('click', e => { if (on && phase === 'ask' && e.target.closest('button')) setTimeout(() => cheer('room'), 80); });
$('quiz').addEventListener('change', e => { if (on && phase === 'ask' && e.target.name) cheer(e.target.name.slice(2)); });
addEventListener('pointerdown', () => { pressed = 1; }, true); addEventListener('keydown', () => { pressed = 0; }, true);
// eyes follow the pointer, and a guide left alone finds something to do
let last = Date.now(), did = Date.now(); const awake = () => { if (face.classList.contains('nap')) act('happy', 900); last = Date.now(); };
addEventListener('pointermove', e => { awake(); if (!on) return; const r = face.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160); face.style.setProperty('--lx', (x / d * 3.4 * k).toFixed(1) + 'px'); face.style.setProperty('--ly', (y / d * 3 * k).toFixed(1) + 'px'); }, { passive: true });
for (const t of ['keydown', 'scroll', 'pointerdown']) addEventListener(t, awake, { passive: true });
setInterval(() => { if (!on || document.hidden || still.matches || phase === 'work' || MOODS.some(m => m !== 'tape' && face.classList.contains(m))) return; const n = Date.now(); if (n - last > 60000) act('nap'); else if (n - last > 9000 && n - did > 16000) { did = n; act(pickOne(TRICKS[me]), 2600); } }, 1000);
dress(); phase = ''; turn(on); if (on && at === 'hello' && phase === 'ask') act('come', 800, () => { if (phase === 'ask' && at === 'hello') go('hello'); });
}
