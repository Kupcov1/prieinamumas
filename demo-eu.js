// English before/after model with panels, search fields and unfolding sections. Uses demo.css. Page data is in `const D` of each page.
// tell = [before, after] text after Enter, noesc = Esc does not close the panel in "Before" (2 = in both), more = text that unfolds under a button.
// trap = [text, text after Esc]: Tab cannot leave this field in "Before". D.auto = the panel is open from the start, its value is the text after it closes. shut = closes the panel.
// a = what a screen reader says before ('' = Tab skips it), b = the same after, w = comment shown in "Before" (wo = only while the panel is open).
const P = {
  cart: '<path d="M3 4h2l2.500 11h10l2-8H6"/><circle cx="9" cy="19" r="1.500"/><circle cx="16" cy="19" r="1.500"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  heart: '<path d="M12 20l-7-7a4.500 4.500 0 0 1 7-6 4.500 4.500 0 0 1 7 6z"/>',
  down: '<path d="M6 9l6 6 6-6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', minus: '<path d="M6 12h12"/>', plus: '<path d="M6 12h12M12 6v12"/>'
};
const $ = (s, r = document) => r.querySelector(s);
document.head.insertAdjacentHTML('beforeend', `<style>
.lab{font-size:14px;font-weight:500;margin:0 0 6px}.line{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.opt{min-width:46px;min-height:44px;padding:0 10px;border:1px solid #8a8781;border-radius:8px;display:grid;place-items:center;cursor:pointer;font-size:15px}
.opt.sel{background:#15171a;color:#fff}.buy{min-height:44px;padding:0 16px;border-radius:8px;background:#15171a;color:#fff;display:grid;place-items:center;cursor:pointer;font-weight:500}
.buy.off{background:#e2e0db;color:#5c5a55;cursor:not-allowed}.small{font-size:14px;min-height:44px;padding:0 10px}.fld.q{flex:0 0 56px;text-align:center;padding:0}
.logo{min-height:44px;display:flex;align-items:center}.item{border:1px solid #e2e0db;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.3}
.item .logo{background:none;padding:0;font-weight:500}.shop{min-height:300px}.shop:focus{outline:0}.nofocus .shop :focus-visible{outline:0}.pop .line{margin:12px 0}.msg{font-size:15px;margin:0 0 12px}
.more{flex-basis:100%;margin:0 0 4px 10px;font-size:15px}.sw{width:44px;height:44px;border-radius:8px;border:1px solid #8a8781;cursor:pointer}.sw.sel{outline:3px solid #15171a;outline-offset:2px}.who{margin-top:18px}@media(max-width:680px){.row{grid-template-columns:1fr}.pop{inset:0 0 0 12%}}
</style>`);
document.body.innerHTML = `<main><section class="band slab"><div class="in"><h1>${D.h}</h1><p>${D.l}</p><p>You need a computer keyboard. Press “Start”, then use only Tab, Enter and Esc.</p><div class="two" id="two"></div>
<p class="note">This is a simplified model of ${D.d} with placeholder items. It is not the website itself and not an official page.</p></div></section>
<section class="band"><div class="in"><h2>What can be fixed</h2><table><thead><tr><th scope="col">Problem on the site</th><th scope="col">What would change</th><th scope="col">WCAG 2.1</th></tr></thead><tbody>${D.fix.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></section>
<section class="band slab"><div class="in"><h2>What was and was not checked</h2><ul>${D.chk.map(c => `<li>${c}</li>`).join('')}
<li>Not checked: screen readers such as NVDA and VoiceOver, a real phone, and any step that needs personal data. No order was placed.</li>
<li>The black box shows roughly what a screen reader would say. It is based on the page code, not on a recording.</li>
<li>“After” shows how it could work. The fix for the site itself is not written or installed yet, and it should go to a test copy of the site first.</li>
<li>This is not a full audit and not a legal opinion.</li></ul>
<p class="who">Made by Leon Kupcov, Lithuania. This page is part of a commercial offer. To reach me, reply to the email that brought you here.</p></div></section></main>`;

const speak = (e, id) => id == 'a' ? e.a : e.b;
const role = t => /, link|^link/.test(t) ? 'link' : /edit field/.test(t) ? 'textbox' : 'button';
const name = t => t.replace(/,? ?(link|button|edit field).*$/, '');
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

$('#two').innerHTML = [['a', 'Before'], ['b', 'After']].map(([id, n]) => `<section class="card${id == 'a' && D.nofocus ? ' nofocus' : ''}" id="${id}" aria-labelledby="${id}t"><header><h2 id="${id}t">${n}</h2><button class="go" id="${id}go" aria-label="Start: ${n}">Start</button></header><div class="shop" tabindex="-1" role="group" aria-label="${n}: model of the page"></div><div class="say"><span>A screen reader would say roughly:</span><output id="${id}o">Press “Start”.</output></div></section>`).join('');

function build(id) {
  const card = document.getElementById(id), shop = $('.shop', card), out = document.getElementById(id + 'o');
  const st = { sel: D.sel || '', gone: false }, list = [];
  let from = null, opener = null;
  const html = e => {
    const i = list.push(e) - 1, at = `data-i="${i}"${e.lang ? ` lang="${e.lang}"` : ''}`;
    if (e.k == 'label') return `<p class="lab">${e.t}</p>`;
    if (e.k == 'ghost') return `<span class="ghost" ${at}></span>`;
    if (e.k == 'field') return `<input class="fld${e.q ? ' q' : ''}" ${at} ${e.q ? 'value="1" inputmode="numeric"' : `placeholder="${e.t}"`} autocomplete="off">`;
    if (e.k == 'opt') return `<div class="opt${e.on ? ' sel' : ''}" ${at}>${e.t}</div>`;
    if (e.k == 'buy') return `<div class="buy${e.s ? ' small' : ''}" ${at}>${e.t}</div>`;
    if (e.k == 'sw') return `<div class="sw" style="background:${e.t}" ${at}></div>`;
    if (e.k == 'txt') return `<div class="logo" ${at}>${e.t}</div>`;
    return `<div class="ic" ${at}>${icon(e.k)}</div>`;
  };
  const row = r => r.cards ? `<div class="row" style="margin-bottom:12px">${r.cards.map(c => `<div class="item">${c.map(html).join('')}</div>`).join('')}</div>` : `<div class="${r.c || 'line'}" ${r.id ? `data-row="${r.id}"` : ''}>${r.items.map(html).join('')}</div>`;
  shop.innerHTML = D.rows.map(row).join('') + `<div class="pop dlg" role="dialog" aria-label="${D.dlg ? D.dlg.t : ''}"><b>${D.dlg ? D.dlg.t : ''}</b><div class="line">${D.dlg ? D.dlg.items.map(html).join('') : ''}</div></div><div class="pop box" role="dialog" aria-label="Message"><b></b><p></p><button class="go">Close</button></div>`;
  const box = $('.box', shop), dlg = $('.dlg', shop), close = $('button', box);
  const shut = back => { const to = from && dlg.contains(from) ? opener : from || opener; box.classList.remove('on'); dlg.classList.remove('on'); if (back && to) to.focus(); else if (back && D.auto) { shop.focus({ preventScroll: true }); out.textContent = D.auto; } from = opener = null; };
  const paint = () => list.forEach((e, i) => {
    const el = $(`[data-i="${i}"]`, shop); if (!el) return;
    if (e.pick) { const on = st.sel == e.pick; el.classList.toggle('sel', on); if (speak(e, id)) el.setAttribute('aria-pressed', on); }
    if (e.need) { const off = !st.sel; el.classList.toggle('off', off); if (speak(e, id)) { el.tabIndex = off ? -1 : 0; el.setAttribute('aria-disabled', off); } }
    if (e.show && st.sel) { el.textContent = `${e.show} ${st.sel}`; el.setAttribute('aria-label', el.textContent); }
  });
  const act = (e, el) => {
    if (e.need && !st.sel) return;
    if (e.pick) {
      st.sel = e.pick; paint();
      if (e.closes) {
        const back = from, keep = id == 'b'; shut(keep);
        if (!keep) { document.activeElement.blur(); out.textContent = D.lost; }
        else if (back) out.textContent = `“${D.dlg.done.replace('{sel}', st.sel)}”`;
      } else if (speak(e, id)) out.textContent = `“${speak(e, id)}, selected”`;
      return;
    }
    if (e.rm) { $('[data-row="item"]', shop).innerHTML = '<p class="msg">The cart is empty.</p>'; const n = $(`[data-i="${list.findIndex(x => x.next)}"]`, shop); if (n) n.focus(); out.textContent = `“${e.rm}”`; return; }
    if (e.dlg) { from = opener = el; dlg.classList.add('on'); if (id == 'b') $('input,[tabindex="0"]', dlg).focus(); else out.textContent = D.dlg.stay; return; }
    if (e.shut) { shut(true); return; }
    if (e.tell) { const m = st.sel && e.tell[2] ? e.tell[2].replace('{sel}', st.sel) : e.tell[id == 'a' ? 0 : 1]; if (m) out.textContent = m; return; }
    if (e.more) {
      const next = el.nextElementSibling, open = next && next.matches('.more');
      if (open) next.remove(); else el.insertAdjacentHTML('afterend', `<p class="more">${e.more}</p>`);
      el.setAttribute('aria-expanded', !open); out.textContent = open ? `“${name(speak(e, id))}, collapsed”` : `“${name(speak(e, id))}, expanded. ${e.more}”`; return;
    }
    if (e.pop) {
      const p = e.pop; from = el; $('b', box).textContent = p[0]; $('p', box).textContent = p[1].replace('{sel}', st.sel); box.classList.add('on');
      if (id == 'a' && e.stay) out.textContent = e.stay; else close.focus();
    }
  };
  close.onclick = () => shut(true); close.onfocus = () => out.textContent = `“${$('b', box).textContent}. ${$('p', box).textContent} Close, button”`;
  list.forEach((e, i) => {
    const el = $(`[data-i="${i}"]`, shop); if (!el) return;
    const t = speak(e, id), inp = el.matches('input');
    if (t) {
      if (!inp) { el.tabIndex = 0; el.setAttribute('role', role(t)); }
      el.setAttribute('aria-label', name(t) || 'no name');
      el.addEventListener('focus', () => out.textContent = `“${e.show && st.sel ? `${e.show} ${st.sel}, ${role(t)}` : t}${e.pick && st.sel == e.pick ? ', selected' : ''}”${id == 'a' && e.w && !(e.wo && !dlg.classList.contains('on')) ? ' ' + e.w : ''}`);
    } else { el.setAttribute('aria-hidden', 'true'); if (inp) el.tabIndex = -1; }
    if (e.trap && id == 'a') el.addEventListener('keydown', k => {
      if (k.key == 'Tab') { k.preventDefault(); out.textContent = e.trap[0]; }
      if (k.key == 'Escape') { k.stopPropagation(); shop.focus({ preventScroll: true }); out.textContent = e.trap[1]; }
    });
    if (e.q) el.addEventListener('change', () => { if (!(+el.value > 0)) { el.value = 1; out.textContent = 'The quantity goes back to 1.'; } });
    el.addEventListener('click', () => act(e, el));
    el.addEventListener('keydown', k => { if (t && !inp && (k.key == 'Enter' || k.key == ' ')) { k.preventDefault(); act(e, el); } });
  });
  shop.onkeydown = k => {
    if (k.key == 'Escape' && !((D.noesc == 2 || id == 'a' && D.noesc) && dlg.classList.contains('on') && !box.classList.contains('on'))) shut(true);
    const p = [box, dlg].find(x => x.classList.contains('on') && x.contains(document.activeElement));
    if (k.key == 'Tab' && p && (id == 'b' || p == box)) {
      const f = [...p.querySelectorAll('[tabindex="0"],button,input')], n = f.indexOf(document.activeElement) + (k.shiftKey ? -1 : 1);
      k.preventDefault(); f[(n + f.length) % f.length].focus();
    }
  };
  paint();
  return () => {
    if (D.auto) dlg.classList.add('on');
    if (D.auto && id == 'b') $('input,[tabindex="0"]', dlg).focus({ preventScroll: true }); else shop.focus({ preventScroll: true });
    out.textContent = D.start[id == 'a' ? 0 : 1];
  };
}
for (const id of ['a', 'b']) { build(id); document.getElementById(id + 'go').onclick = () => build(id)(); }
