// شكل الورق، الإيد اللي بتتسحب وبتترتب، الطاولة حول اللاعبين، والصوت اللي بيحكي الكلام
(function () {
  'use strict';
  const SU = ['♠', '♥', '♦', '♣'], RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const FACE = { 11: '♞', 12: '♛', 13: '♚' };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const V = '︎';

  const css = `
.pc{--w:58px;position:relative;flex:none;width:var(--w);aspect-ratio:5/7.2;border-radius:calc(var(--w)*.12);background:linear-gradient(160deg,#fff,#f4efe3);color:#161616;box-shadow:0 1px 0 #c9c1ad,0 3px 6px rgba(0,0,0,.35);font-family:Georgia,'Times New Roman',serif;font-weight:700;line-height:1;padding:0;border:1px solid #d8d0bc;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .12s,box-shadow .12s}
.pc.red{color:#c8192b}
.pc .co{position:absolute;display:flex;flex-direction:column;align-items:center;gap:1px;top:calc(var(--w)*.06);left:calc(var(--w)*.07)}
.pc .co b{font-size:calc(var(--w)*.3);letter-spacing:-1px}.pc .co i{font-style:normal;font-size:calc(var(--w)*.27)}
.pc .co.br{top:auto;left:auto;bottom:calc(var(--w)*.06);right:calc(var(--w)*.07);transform:rotate(180deg)}
.pc .mid{position:absolute;inset:22% 16% 22% 22%;display:grid;place-items:center;font-size:calc(var(--w)*.56)}
.pc .mid.ace{font-size:calc(var(--w)*.8)}
.pc .mid.face{inset:20% 14% 20% 20%;border:2px solid currentColor;border-radius:6px;background:linear-gradient(160deg,rgba(245,197,66,.35),rgba(245,197,66,.08));font-size:calc(var(--w)*.5)}
.pc .mid.face small{position:absolute;bottom:2px;font-size:calc(var(--w)*.2)}
.pc.jk{background:linear-gradient(160deg,#fff6d6,#ffd86b);color:#5b1f9c}
.pc.jk .art{position:absolute;inset:16% 10% 16% 10%;border-radius:8px;background:url(icon.jpg) center/cover;border:2px solid #5b1f9c}
.pc.jk .co b{font-size:calc(var(--w)*.2)}
.pc.sel{transform:translateY(-14px);box-shadow:0 0 0 3px #f5c542,0 8px 14px rgba(0,0,0,.4)}
.pc.nw{box-shadow:0 0 0 3px #6fd3ff,0 3px 6px rgba(0,0,0,.35)}
.pc.drag{z-index:20;transition:none;box-shadow:0 14px 24px rgba(0,0,0,.5)}
.pc.mini{--w:30px;border-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.4)}
.pc.mini .co b{font-size:12px}.pc.mini .co i{font-size:11px}.pc.mini .mid,.pc.mini .co.br{display:none}
.pc.mini.jk .art{inset:auto 3px 3px 3px;height:45%;border-width:1px;border-radius:3px}
.pc.big{--w:64px}
.pback{flex:none;width:64px;aspect-ratio:5/7.2;border-radius:8px;border:3px solid #fff;background:radial-gradient(circle at 50% 50%,#f5c542 0 14%,transparent 15%),repeating-linear-gradient(45deg,#8b1e2d 0 6px,#a8283a 6px 12px);box-shadow:0 4px 0 rgba(0,0,0,.3)}
.hand2{position:relative;display:flex;justify-content:center;direction:ltr;padding:18px 4px 6px;min-height:110px}
.hand2 .pc{--w:var(--hw,58px)}
.hand2 .pc+.pc{margin-left:calc(var(--ov,0px) * -1)}
.mrow{display:flex;direction:ltr}.mrow .pc+.pc{margin-left:-12px}
.tbl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"top top top" "right mid left" "me me me";gap:8px}
.tbl.two .tz-r,.tbl.two .tz-l{display:none}.tbl.two{grid-template-areas:"top top top" "mid mid mid" "me me me"}
.tbl.three .tz-t{display:none}
.tz{background:rgba(0,0,0,.42);border-radius:14px;padding:6px;border:2px solid transparent;min-height:58px;backdrop-filter:blur(2px)}
.tz.on{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.25)}
.tz-t{grid-area:top}.tz-r{grid-area:right}.tz-l{grid-area:left}.tz-m{grid-area:me}.tmid{grid-area:mid}
.tzh{display:flex;align-items:center;gap:6px;font-size:12px;color:#cfe3d8;margin-bottom:4px}
.tzh b{color:#fff;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzh .sc{margin-inline-start:auto;font-family:Lalezar,sans-serif;color:#f5c542;font-size:16px}
.tzh .av{width:22px;height:22px;border-radius:50%;object-fit:cover;font-size:18px;line-height:22px;text-align:center;flex:none}
.tzm{display:flex;flex-wrap:wrap;gap:6px}
.tzm .ml{padding:3px;border-radius:8px;border:2px solid transparent;background:rgba(255,255,255,.08)}
.tzm .ml.sel{border-color:#f5c542;background:rgba(245,197,66,.25)}
.tzm .none{font-size:11px;color:#9fb8aa}
.tmid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center}
.tmid .dd{display:flex;gap:10px;justify-content:center}
.tmid .dk{display:flex;flex-direction:column;align-items:center;gap:2px;padding:0;color:#fff;font-weight:700;font-size:12px}
.tz-r .tzh,.tz-l .tzh{flex-wrap:wrap}.tz-r .tzh b,.tz-l .tzh b{flex-basis:100%;order:3;white-space:normal;font-size:12px}
.pempty{flex:none;width:64px;aspect-ratio:5/7.2;border-radius:8px;border:2px dashed rgba(255,255,255,.5);background:rgba(0,0,0,.35)}
@media(max-width:420px){.tbl{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr)}.tz-r .tzm,.tz-l .tzm{gap:4px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function card(c, o) {
    o = o || {};
    const cls = ['pc', o.cls || '', o.sel ? 'sel' : '', o.nw ? 'nw' : ''];
    const attr = o.btn ? ` data-c="${c.id}"` : '';
    const tag = o.btn ? 'button' : 'span';
    if (c.j) return `<${tag} class="${cls.join(' ')} jk"${attr} aria-label="جوكر"><span class="art"></span><span class="co"><b>J</b><i>★</i></span><span class="co br"><b>J</b><i>★</i></span></${tag}>`;
    const red = c.s === 1 || c.s === 2, s = SU[c.s] + V, r = RN[c.r];
    const mid = c.r === 1 ? `<span class="mid ace">${s}</span>` : c.r >= 11 ? `<span class="mid face">${FACE[c.r]}${V}<small>${s}</small></span>` : `<span class="mid">${s}</span>`;
    return `<${tag} class="${cls.join(' ')}${red ? ' red' : ''}"${attr} aria-label="${r} ${SU[c.s]}"><span class="co"><b>${r}</b><i>${s}</i></span>${mid}<span class="co br"><b>${r}</b><i>${s}</i></span></${tag}>`;
  }

  // ---------- ترتيب الإيد (بيحفظ ترتيبك إنت) ----------
  function arrange(hand, order) {
    const byId = new Map(hand.map(c => [c.id, c])), out = [];
    order.forEach(id => { if (byId.has(id)) { out.push(byId.get(id)); byId.delete(id); } });
    byId.forEach(c => out.push(c));
    return out;
  }
  function sorted(hand, by) {
    const R = by === 'rank';
    return hand.slice().sort((a, b) => (a.j ? 1 : 0) - (b.j ? 1 : 0) || (R ? (a.r - b.r || a.s - b.s) : (a.s - b.s || a.r - b.r))).map(c => c.id);
  }
  function fit(el) { // بيراكب الورق حسب عرض الشاشة
    if (!el) return;
    const n = el.children.length; if (!n) return;
    const W = el.clientWidth - 8, w = Math.min(64, Math.max(46, W / 7.2));
    el.style.setProperty('--hw', w + 'px');
    const ov = n > 1 ? Math.max(0, (n * w - W) / (n - 1)) : 0;
    el.style.setProperty('--ov', Math.min(ov, w * .68) + 'px');
  }
  // سحب الورق لترتيبه: onTap(id) للتنقاية، onOrder(ids) لما يتغيّر الترتيب
  function bindHand(el, onTap, onOrder) {
    if (!el || el._kh) return; el._kh = 1;
    let d = null;
    el.addEventListener('pointerdown', e => {
      const c = e.target.closest('.pc'); if (!c || !el.contains(c)) return;
      d = { c, x0: e.clientX, y0: e.clientY, moved: false, id: +c.dataset.c };
      try { c.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moved && Math.hypot(dx, dy) < 8) return;
      d.moved = true; d.c.classList.add('drag');
      d.c.style.transform = `translate(${dx}px,${Math.min(0, dy)}px)`;
    });
    const end = e => {
      if (!d) return; const x = d; d = null;
      if (!x.moved) { onTap(x.id); return; }
      const cards = [...el.querySelectorAll('.pc')], ids = cards.map(c => +c.dataset.c).filter(i => i !== x.id);
      let k = 0; for (const c of cards) { if (c === x.c) continue; const r = c.getBoundingClientRect(); if (e.clientX > r.left + r.width / 2) k++; }
      ids.splice(k, 0, x.id); x.c.classList.remove('drag'); x.c.style.transform = '';
      onOrder(ids);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', e => { if (d) { d.c.classList.remove('drag'); d.c.style.transform = ''; d = null; } });
  }

  // ---------- الطاولة حول اللاعبين ----------
  // o: {n, me, turn, players:[{name, pic, av, count, opened, score, tag}], table:[{o,cards}], selMeld, center}
  function table(o) {
    const pos = o.n === 2 ? { 1: 't' } : o.n === 3 ? { 1: 'r', 2: 'l' } : { 1: 'r', 2: 't', 3: 'l' };
    const zone = (seat, where) => {
      const p = o.players[seat];
      const melds = o.table.map((m, i) => m.o === seat ? `<button class="ml${o.selMeld === i ? ' sel' : ''}" data-m="${i}"><span class="mrow">${m.cards.map(c => card(c, { cls: 'mini' })).join('')}</span></button>` : '').join('');
      const av = p.pic ? `<img class="av" src="${esc(p.pic)}" alt="" referrerpolicy="no-referrer">` : `<span class="av">${esc(p.av || '🧑')}</span>`;
      return `<div class="tz tz-${where}${o.turn === seat ? ' on' : ''}"><div class="tzh">${av}<b>${esc(seat === o.me ? 'نزولي' : p.name)}${p.tag ? ' ' + esc(p.tag) : ''}</b>${seat === o.me ? '' : `<span>${p.count}🂠</span>`}${p.opened ? '<span>✓</span>' : ''}<span class="sc">${p.score}</span></div><div class="tzm">${melds || '<span class="none">' + (p.opened ? '' : 'لسا ما نزل') + '</span>'}</div></div>`;
    };
    let h = '';
    for (let k = 1; k < o.n; k++) h += zone((o.me + k) % o.n, pos[k]);
    h += `<div class="tmid">${o.center}</div>` + zone(o.me, 'm');
    return `<div class="tbl${o.n === 2 ? ' two' : o.n === 3 ? ' three' : ''}">${h}</div>`;
  }

  // ---------- الصوت اللي بيحكي ----------
  let voice = null;
  function pickVoice() {
    try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /^ar[-_]?(SY|LB|JO)/i.test(v.lang)) || vs.find(v => /^ar/i.test(v.lang)) || null; } catch (e) {}
  }
  try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
  function speak(text, opts) {
    try {
      if (!('speechSynthesis' in window)) return;
      const t = String(text || '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️‍]/gu, '').trim(); if (!t) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = voice ? voice.lang : 'ar-SA'; if (voice) u.voice = voice;
      u.rate = 1.05; u.pitch = opts && opts.old ? .75 : 1.05;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  window.KHUI = { card, arrange, sorted, fit, bindHand, table, speak, esc };
})();
