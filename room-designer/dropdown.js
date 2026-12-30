/* The page's own list for its dropdowns, on a computer. The browser's own list could stay open after a pick, because the panel is drawn again
   while that list is still closing (Chris, on Windows, 2026-12-30). With a mouse or the keyboard the list below opens instead, and it is gone before
   the choice is made. On a phone or tablet the device's own picker stays, and the choice waits until that has closed. */
(() => {
  const css = document.createElement('style'); css.textContent = `#dd{position:fixed;z-index:60;overflow:auto;background:var(--card,#fff);border:1px solid var(--line,#ccc);border-radius:8px;box-shadow:0 8px 28px #0004;padding:4px;overscroll-behavior:contain}
#dd div{padding:8px 10px;border-radius:6px;cursor:pointer;font-size:16px;line-height:1.3}#dd div.on{background:var(--acc,#3d5a3d);color:#fff}#dd div[aria-selected=true]{font-weight:700}#dd div[aria-disabled=true]{opacity:.5;cursor:default}`; document.head.append(css);
  let box = null, sel = null, at = -1, type = '', typed = '', typedAt = 0, y0 = 0;
  const close = back => { if (!box) return; const s = sel; box.remove(); box = sel = null; s.removeAttribute('aria-expanded'); s.removeAttribute('aria-activedescendant'); if (back && s.isConnected) s.focus({ preventScroll: true }); };
  const light = (i, show) => { const o = box.children; if (o[at]) o[at].classList.remove('on'); at = Math.max(0, Math.min(o.length - 1, i)); o[at].classList.add('on'); sel.setAttribute('aria-activedescendant', o[at].id); if (show) o[at].scrollIntoView({ block: 'nearest' }); };
  const take = i => { const s = sel, o = s.options[i]; if (!o || o.disabled) return; const was = s.selectedIndex; close(true); if (i === was) return; s.selectedIndex = i; for (const t of ['input', 'change']) s.dispatchEvent(new Event(t, { bubbles: true })); };
  const open = s => {
    close(); if (s.disabled) return; sel = s; box = document.createElement('div'); box.id = 'dd'; box.setAttribute('role', 'listbox');
    [...s.options].forEach((o, i) => { const d = document.createElement('div'); d.id = 'dd' + i; d.setAttribute('role', 'option'); d.setAttribute('aria-selected', i === s.selectedIndex); if (o.disabled) d.setAttribute('aria-disabled', true); d.textContent = o.textContent; d.addEventListener('mousemove', () => { if (at !== i) light(i); }); d.addEventListener('click', () => take(i)); box.append(d); });
    document.body.append(box); const r = s.getBoundingClientRect(); y0 = r.top; const under = innerHeight - r.bottom - 10, over = r.top - 10, want = Math.min(box.scrollHeight + 2, 340), up = under < want && over > under; box.style.maxHeight = Math.min(340, Math.max(90, up ? over : under)) + 'px'; box.style.minWidth = r.width + 'px'; box.style.maxWidth = innerWidth - 16 + 'px';
    box.style.left = Math.max(8, Math.min(r.left, innerWidth - box.offsetWidth - 8)) + 'px'; if (up) box.style.bottom = innerHeight - r.top + 4 + 'px'; else box.style.top = r.bottom + 4 + 'px';
    s.setAttribute('aria-expanded', true); s.focus({ preventScroll: true }); at = -1; light(Math.max(0, s.selectedIndex), 1);
  };
  addEventListener('pointerdown', e => { type = e.pointerType; if (box && !box.contains(e.target) && e.target !== sel) close(); }, true);
  addEventListener('mousedown', e => { if (box && box.contains(e.target)) { e.preventDefault(); return; } const s = e.target.closest && e.target.closest('select'); if (!s || type !== 'mouse' || e.button || s.multiple) return; e.preventDefault(); if (sel === s) close(true); else open(s); }, true);
  addEventListener('keydown', e => {
    if (!box) { const s = e.target; if (s.tagName === 'SELECT' && !s.multiple && ([' ', 'Enter', 'F4'].includes(e.key) || e.altKey && ['ArrowDown', 'ArrowUp'].includes(e.key))) { e.preventDefault(); e.stopPropagation(); open(s); } return; }
    const k = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: 1e4, PageDown: at + 8, PageUp: at - 8 }[e.key];
    if (k !== undefined) light(k, 1); else if (e.key === 'Enter' || e.key === ' ' && !typed) take(at); else if (e.key === 'Escape') close(true); else if (e.key === 'Tab') { close(); return; } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { const n = Date.now(); typed = n - typedAt > 800 ? e.key : typed + e.key; typedAt = n; setTimeout(() => { if (Date.now() - typedAt >= 800) typed = ''; }, 850); const i = [...sel.options].findIndex(o => o.textContent.trim().toLowerCase().startsWith(typed.toLowerCase())); if (i >= 0) light(i, 1); } else return;
    e.preventDefault(); e.stopPropagation();
  }, true);
  addEventListener('scroll', e => { if (box && e.target !== box && Math.abs(sel.getBoundingClientRect().top - y0) > 6) close(); }, true); addEventListener('resize', () => close()); addEventListener('blur', () => close());
  // the device's own picker: let it close first, then make the choice
  addEventListener('change', e => { const s = e.target; if (!e.isTrusted || s.tagName !== 'SELECT') return; e.stopImmediatePropagation(); setTimeout(() => s.dispatchEvent(new Event('change', { bubbles: true })), 60); }, true);
})();
