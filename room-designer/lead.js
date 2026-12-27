/* "Get a quote" under a design. It hands the design to the contact form on the website page around this one.
   The other half is the script in squarespace-code.html. Settings are in site.js. */
{
const RB = globalThis.RB, SITE = globalThis.SITE, $ = id => document.getElementById(id), inside = window.top !== window;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k.filter(q => q != null)); return e; };
const say = el('p', {}), btn = el('button', { type: 'button', className: 'go', id: 'l-send', textContent: 'Add this design to the form' });
const out = el('div', { className: 'sent', hidden: true, tabIndex: -1 }), text = el('textarea', { id: 'l-text', readOnly: true, rows: 12 }), box = el('section', { className: 'box', id: 'lead', hidden: true }, el('h2', { textContent: 'Get a quote for this design' }), say, btn, out);
out.setAttribute('role', 'status'); box.setAttribute('aria-label', 'Get a quote'); text.setAttribute('aria-label', 'Your design in words');
const low = el('div', { id: 'low' }), D = $('detail'); D.replaceWith(low); low.append(D, box);
const jump = el('button', { type: 'button', className: 'go', id: 'quote', textContent: 'Get a quote for this design', hidden: true, onclick: () => { box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); btn.focus({ preventScroll: true }); } }); $('cards').after(jump);
let busy = false, sent = '';
RB.onDesign = plan => { box.hidden = jump.hidden = !plan; if (!plan) return; say.textContent = `We put "${plan.spec.name}" into the contact form on this page, with its cabinet list. You add your name, email and any photos, then send the form.`;
  if (sent && sent !== JSON.stringify(plan.spec) && !busy) { sent = ''; out.hidden = true; btn.textContent = 'Update the design in the form'; } };
// resolves true once the page around this one says the design is in its form
const hand = t => new Promise(ok => { if (!inside) return ok(false); const id = String(Math.random()), end = v => { clearTimeout(w); removeEventListener('message', got); ok(v); }, got = e => { if (e.source === window.parent && e.data && e.data.type === 'saguaro-form' && e.data.id === id) end(e.data.ok === true); }, w = setTimeout(() => end(false), 2500); addEventListener('message', got); window.parent.postMessage({ type: 'saguaro-design', id, text: t }, '*'); });
btn.onclick = async () => {
  if (busy) return; busy = true; btn.disabled = true;
  try {
    const q = await RB.lead(), t = [`${q.room}: ${q.name}`, '', 'Answers:', q.answers, '', q.list, ...(q.others ? ['', `Other designs shown: ${q.others}`] : []), '', `See it in 3D: ${SITE.preview ? '(a link that opens this design)' : q.link}`].join('\n'), ok = !SITE.preview && await hand(t); text.value = t;
    if (ok) out.replaceChildren(el('h3', { textContent: 'Your design is in the form' }), el('p', { textContent: 'It is on this page, just outside the designer. Fill in your details and send the form. If you change the design, press the button again.' }));
    else { const note = el('span', { className: 'note' }), copy = el('button', { type: 'button', className: 'send', textContent: 'Copy', onclick: async () => { try { await navigator.clipboard.writeText(t); note.textContent = 'Copied.'; } catch { text.focus(); text.select(); note.textContent = 'Selected. Press Ctrl+C, or Command+C on a Mac.'; } } });
      out.replaceChildren(el('h3', { textContent: SITE.preview ? 'Preview only' : 'Please copy your design' }), el('p', { textContent: SITE.preview ? 'On your website, this text goes into the "Your design" box of your form:' : `We could not fill in the form for you. Copy this text and paste it into our contact form, or email it to ${SITE.email}. You can also call ${SITE.phone}.` }), text, ...(SITE.preview ? [] : [el('div', { className: 'acts' }, copy, note)])); }
    sent = q.spec; out.hidden = false; if (!ok) out.focus();
  } catch (x) { console.error('lead', x); out.replaceChildren(el('p', { className: 'err', textContent: `Something went wrong. Please call ${SITE.phone} or email ${SITE.email}.` })); out.hidden = false; }
  busy = false; btn.disabled = false;
};
if (inside) document.documentElement.classList.add('inside');
}
