// قسم الأونلاين بـ«ختايرة»: دخول، طاولات بكود، ولعب الكونكان مع ناس حقيقيين
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const REACTS = [['😂', 'هههههه'], ['😎', 'مين قدّي؟'], ['🤦‍♂️', 'شو هالحركة!'], ['🐢', 'عجّل يا زلمة'], ['🔥', 'نار يا حبيبي'], ['😭', 'ظلمتني'], ['🤡', 'بلا فلسفة'], ['🫡', 'احترامي']];
  const cfg = window.KH_CFG || null;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };

  let ws = null, me = null, room = null, V = null, sid = store.get('kh_sid'), sel = new Set(), selMeld = null, msg = '', sortBy = 'suit', shown = false, conn = 'off';
  let opt = { min: 51, n: 4, pairs: true };
  const pendingCode = (new URLSearchParams(location.search).get('t') || '').toUpperCase();

  // ---------- الصوت ----------
  let AC = null; const muted = () => store.get('kh_mute') === '1';
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  document.addEventListener('pointerdown', ac);
  function snap(t0, vol, dur, freq) {
    const a = ac(); if (!a || muted()) return;
    try {
      const n = a.sampleRate * dur | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
      const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t0);
    } catch (e) {}
  }
  const sfx = {
    card: () => snap(0, .7, .07, 3000), place: () => { snap(0, .6, .05, 1700); snap(.07, .5, .05, 2300); },
    shuffle: () => { for (let i = 0; i < 26; i++) snap(i * .032 + Math.random() * .01, .35, .04, 1800 + Math.random() * 2400); for (let i = 0; i < 10; i++) snap(1 + i * .085, .55, .06, 2700); },
  };

  // ---------- الاتصال ----------
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  function connect() {
    if (!cfg || (ws && ws.readyState < 2)) return;
    conn = 'connecting'; banner();
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = () => { conn = 'on'; banner(); if (sid) send({ t: 'hello', sid }); else loginView(); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } handle(m); };
    ws.onclose = () => { conn = 'off'; banner(); setTimeout(() => { if (shown || room) connect(); }, 800); };
  }
  function banner() { const b = $('#onet'); if (b) b.hidden = conn === 'on' || !shown; }

  function handle(m) {
    switch (m.t) {
      case 'need-login': sid = null; store.set('kh_sid', null); me = null; loginView(); break;
      case 'me':
        sid = m.sid; store.set('kh_sid', sid); me = m;
        if (!room) { if (pendingCode && !handle.joined) { handle.joined = 1; send({ t: 'join', code: pendingCode }); } else lobbyView(); }
        break;
      case 'room': room = m; if (!m.started) roomView(); break;
      case 'state':
        if (V && V.round !== m.v.round) { sel.clear(); selMeld = null; order = []; }
        const prevV = V, dR = $('[data-k=draw]') && $('[data-k=draw]').getBoundingClientRect(), tR = $('[data-k=take]') && $('[data-k=take]').getBoundingClientRect();
        V = m.v; { const ids = new Set(V.hand.map(c => c.id)); sel.forEach(id => { if (!ids.has(id)) sel.delete(id); }); }
        if (V.fx && sfx[V.fx]) sfx[V.fx]();
        gameView();
        if ((!prevV || prevV.round !== V.round) && V.phase !== 'end' && V.hand.length >= 14) KHUI.deal(V.n, V.me, $('#ohand'), 2000);
        if (!KHUI.dragging) {
          const snap = v => v && { round: v.round, counts: v.players.map(p => p.count), top: v.disc ? v.disc.id : null, topCard: v.disc, discN: v.discN || 0, thrower: null };
          const a = snap(prevV), b = snap(V);
          if (a && b) { a.discN = 0; const took = a.top !== b.top && V.deck === prevV.deck; b.discN = a.top === b.top ? 0 : took ? -1 : 1; b.thrower = prevV.turn; KHUI.diff(a, b, V.me);
            if (prevV.round === V.round && V.hand.length > prevV.hand.length && V.newId != null) {
              const c = V.hand.find(x => x.id === V.newId), el = document.querySelector(`#ohand [data-c="${V.newId}"]`);
              if (c && el) KHUI.arrive(c, prevV.disc && prevV.disc.id === V.newId ? tR : dR, el);
            } }
        }
        break;
      case 'say': say(m); break;
      case 'err': msg = m.msg; if (V) gameView(); else toast(m.msg); break;
      case 'left': room = null; V = null; lobbyView(); break;
    }
  }

  // ---------- الشاشات ----------
  const box = () => $('#obody');
  function toast(t) { const d = document.createElement('div'); d.className = 'otoast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function avatar(p, big) {
    if (p.pic) return `<img class="oav${big ? ' big' : ''}" src="${esc(p.pic)}" alt="" referrerpolicy="no-referrer">`;
    return `<span class="oav e${big ? ' big' : ''}">${esc(p.av || (p.bot ? '🤖' : '🧑'))}</span>`;
  }
  function loginView() {
    V = null; room = null; $('#oreacts').hidden = true;
    const g = cfg && cfg.googleClientId;
    box().innerHTML = `<div class="ocard"><p class="big">العب أونلاين 🌐</p><p class="omute">العب كونكان ومحبوسة مع رفقاتك أو مع ناس من كل مكان.</p>
      ${g ? '<div id="gbtn" class="gbtn"></div><p class="omute small">بندخل بحساب Gmail تبعك، وما منشوف كلمة السر.</p>'
          : `<label class="olbl" for="oname">اسمك</label><input id="oname" class="oin" maxlength="20" autocomplete="nickname" value="${esc(store.get('kh_name') || '')}"><button class="obtn" id="ogo">ادخل</button><p class="omute small">(وضع تجربة: دخول Gmail بيتفعّل لما تحط مفتاح Google بالسيرفر)</p>`}</div>`;
    if (g) loadGoogle(); else $('#ogo').onclick = () => { const n = $('#oname').value.trim(); if (!n) return toast('اكتب اسمك'); store.set('kh_name', n); send({ t: 'auth', guest: n }); };
  }
  function loadGoogle() {
    const go = () => {
      google.accounts.id.initialize({ client_id: cfg.googleClientId, callback: r => send({ t: 'auth', google: r.credential }) });
      google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'ar' });
    };
    if (window.google && google.accounts) return go();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = go;
    s.onerror = () => toast('ما قدرنا نحمّل دخول Google'); document.head.appendChild(s);
  }
  function lobbyView() {
    V = null; $('#oreacts').hidden = true; if (!me) return loginView();
    const segs = (k, list) => `<div class="seg">${list.map(([v, t]) => `<button data-o="${k}" data-v="${v}" aria-pressed="${opt[k] === v}">${t}</button>`).join('')}</div>`;
    box().innerHTML = `<div class="ome">${avatar(me)}<b>أهلين ${esc(me.name)}</b><button class="ghost sm" id="oout">خروج</button></div>
      <div class="ocard"><p class="big">اعمل طاولة</p>
        ${segs('min', [[51, 'كونكان 51'], [71, 'محبوسة 71']])}
        ${segs('n', [[2, '2 لاعبين'], [3, '3'], [4, '4']])}
        ${opt.n === 4 ? segs('pairs', [[true, 'شركاء 2 ضد 2'], [false, 'يهودية']]) : ''}
        <button class="obtn" id="ocreate">اعمل طاولة وادعي رفقاتك</button></div>
      <div class="ocard"><p class="big">انضم لطاولة</p><label class="olbl" for="ocode">كود الطاولة</label>
        <input id="ocode" class="oin code" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="مثلاً K7MPQ"><button class="obtn" id="ojoin">انضم</button></div>`;
    box().querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o, v = b.dataset.v; opt[k] = k === 'pairs' ? v === 'true' : +v; lobbyView(); });
    $('#ocreate').onclick = () => send({ t: 'create', ...opt });
    $('#ojoin').onclick = () => { const c = $('#ocode').value.trim().toUpperCase(); if (c.length < 5) return toast('الكود 5 حروف'); send({ t: 'join', code: c }); };
    $('#oout').onclick = () => { sid = null; store.set('kh_sid', null); me = null; try { google.accounts.id.disableAutoSelect(); } catch (e) {} if (ws) ws.close(); };
  }
  function roomView() {
    if (!room) return lobbyView(); $('#oreacts').hidden = false;
    const link = location.origin + '/?t=' + room.code, o = room.opts;
    const wa = 'https://wa.me/?text=' + encodeURIComponent('تعال العب ' + (o.min === 71 ? 'محبوسة' : 'كونكان') + ' معي عـ«ختايرة» 🃏 ' + link);
    box().innerHTML = `<div class="ocard center"><p class="omute">كود الطاولة</p><p class="ocode">${esc(room.code)}</p>
      <p class="omute">${o.min === 71 ? 'محبوسة 71' : 'كونكان 51'} · ${o.n} لاعبين${o.pairs ? ' · شركاء' : o.n === 4 ? ' · يهودية' : ''}</p>
      <div class="orow"><a class="obtn wa" href="${wa}" target="_blank" rel="noopener">ابعت عالواتساب</a><button class="obtn ghost" id="ocopy">انسخ الرابط</button></div></div>
      <div class="ocard"><p class="big" style="font-size:22px">اللاعبين</p>${room.seats.map((x, i) => `<div class="oseat">${x ? avatar(x) + `<b>${esc(x.name)}${x.you ? ' (أنت)' : ''}</b>${x.online ? '' : '<small>منقطع</small>'}` : '<span class="oav e">⏳</span><span class="omute">ناطرين…</span>'}${o.pairs ? `<small class="team">فريق ${i % 2 ? 'ب' : 'أ'}</small>` : ''}</div>`).join('')}
      ${room.host ? '<button class="obtn" id="ostart">ابدأ اللعب</button><p class="omute small">الأماكن الفاضية بيكمّلها الختايرة 🤖</p>' : '<p class="omute center">ناطرين صاحب الطاولة يبلّش…</p>'}
      <button class="obtn ghost" id="oleave">اطلع من الطاولة</button></div>`;
    $('#ocopy').onclick = () => { navigator.clipboard.writeText(link).then(() => toast('انسخ الرابط ✓'), () => toast(link)); };
    if ($('#ostart')) $('#ostart').onclick = () => { KHUI.landscape(true); send({ t: 'start' }); };
    $('#oleave').onclick = () => send({ t: 'leave' });
  }

  // ---------- اللعب ----------
  function cardH(c, cls, s, nw, btn) { return KHUI.card(c, { cls, sel: s, nw, btn }); }
  let order = [], lastRound = null, lastHH = null;
  const val = g => { let s = 0; g.forEach(c => { s += c.j ? 0 : c.r === 1 ? 11 : c.r >= 11 ? 10 : c.r; }); return s; };
  function gameView() {
    if (!V) return; if (KHUI.dragging) { KHUI.pending = gameView; return; } $('#oreacts').hidden = false;
    const P = V.players, mi = V.me, end = V.phase === 'end', my = V.turn === mi && !end, cur = P[V.turn];
    const draw = my && V.phase === 'draw', meP = P[mi];
    if (!order.length) order = KHUI.sorted(V.hand, sortBy);
    const secs = V.deadline && my ? Math.max(0, Math.round((V.deadline - Date.now()) / 1000)) : 0;
    const st = end ? (V.winner != null ? (V.winner === mi ? 'خلّصت ورقك! ربحت الجولة 🎉' : esc(P[V.winner].name) + ' خلّص ورقه 😎') : 'خلصت الكومة')
      : my ? (V.phase === 'draw' ? 'دورك: اسحب من الكومة أو خود ورقة الأرض' : 'نقّي ورق ونزّل، ودقّ دقتين عالورقة لترميها') : esc(cur.name) + ' عم يلعب…';
    const center = `<div class="dd"><button class="dk" data-k="draw" aria-label="الكومة"><span class="pback${draw ? ' glow' : ''}"></span>${V.deck}</button>
      <button class="dk" data-k="take" aria-label="ورقة الأرض">${V.disc ? cardH(V.disc, 'big' + (draw && !V.noTake && V.hand.length >= 2 ? ' glow' : '')) : '<span class="pempty"></span>'}الأرض</button></div>
      <div class="kst">${st}${secs ? ` <span class="otimer" id="otimer">${secs}</span>` : ''}</div>
      ${V.min === 71 && !end ? `<div class="kst" style="font-size:12px;color:var(--mute)">${V.top ? `🔒 أعلى نزلة: ${V.top.v} (${esc(V.top.name)})` : '🔒 أول نزلة 71 وفوق'}</div>` : ''}<div class="kmsg">${esc(msg)}</div>`;
    const tbl = KHUI.table({ n: V.n, me: mi, turn: end ? -1 : V.turn, selMeld, table: V.table, center,
      players: P.map((p, k) => ({ name: p.name + (p.online ? '' : ' 🤖'), pic: p.pic, av: p.av || (p.bot ? '🤖' : '🧑'), count: p.count, opened: p.opened, score: p.score, tag: V.pairs && k === (mi + 2) % 4 ? '(شريكك)' : '' })) });
    const pend = V.pend.length ? `<div class="kpend"><small>نزلتك الأولى: <b>${V.pend.reduce((s, g) => s + val(g), 0)}+</b> من ${V.req}</small><div class="row">${V.pend.map(g => `<span class="mrow">${g.map(c => cardH(c, 'mini')).join('')}</span>`).join('')}</div></div>` : '';
    const B = [];
    if (my && V.phase === 'play') {
      if (selMeld != null && sel.size && meP.opened) B.push(['add', 'ضيف عالنزلة']);
      if (V.pend.length) { B.push(['ok', 'تأكيد النزلة']); B.push(['cancel', 'إلغاء', 'g']); }
      if (V.must != null && !V.pend.length && !V.didMeld && V.hand.some(c => c.id === V.must)) B.push(['back', 'رجّع ورقة الأرض', 'g']);
    }
    let endP = '';
    if (end) {
      const over = V.over ? (V.pairs ? (V.over.team < 0 ? 'تعادل الفريقين 🤝' : V.over.team === mi % 2 ? 'فريقك ربح اللعبة 🏆🎉' : 'الفريق التاني ربح اللعبة 😎') : (V.over.seat < 0 ? 'تعادل 🤝' : V.over.seat === mi ? 'ربحت اللعبة كلها! 🏆🎉' : esc(P[V.over.seat].name) + ' ربح اللعبة 😎')) : '';
      endP = `<div class="kend"><h3>${V.over ? 'خلصت اللعبة!' : 'نتيجة الجولة'} · ${V.min === 71 ? 'محبوسة 71' : 'كونكان 51'}</h3>${over ? `<p style="font-size:20px;font-weight:700;margin:0 0 8px">${over}</p>` : ''}
        <table>${P.map((p, i) => `<tr><td>${esc(p.name)}${i === V.winner ? ' 🏆' : ''}</td><td class="n">+${V.res[i]}</td><td class="n">${p.score}</td></tr>`).join('')}</table>
        ${V.pairs ? `<p style="margin:8px 0 0;font-weight:700">فريقك: ${P[mi].score + P[(mi + 2) % 4].score} · الفريق التاني: ${P[(mi + 1) % 4].score + P[(mi + 3) % 4].score}</p>` : ''}
        <p style="font-size:13px;color:#5b6b60;margin:8px 0 0">الأقل نقاط هو الأشطر. اللعبة بتخلص عند ${V.limit}.</p>
        <div class="kact"><button data-k="again">${V.over ? 'لعبة جديدة' : 'جولة جديدة'}</button><button class="g" data-k="leave">اطلع من الطاولة</button></div></div>`;
    }
    const hand = KHUI.arrange(V.hand, order), HH = KHUI.hand(hand, { sel, newId: V.newId });
    const prevR = lastRound === V.round ? KHUI.rects($('#ohand')) : null; lastRound = V.round; lastHH = HH;
    const can = my && V.phase === 'play', useSel = sel.size >= 3, selC = V.hand.filter(c => sel.has(c.id)), selV = useSel ? (KHUI.an(selC) || { value: 0 }).value : 0, pendV = V.pend.reduce((a, g) => a + val(g), 0), shown = (useSel ? selV : HH.ready) + pendV, need = meP.opened ? 0 : V.req;
    const wide = KHUI.isWide(); document.body.classList.toggle('jwm', wide);
    if (wide) {
      const side = `${pend}<div class="jw-sum"><span class="${shown >= need ? 'ok' : ''}">${shown}${meP.opened ? '' : ' / ' + need}</span><span>المجموع</span></div>
        <button class="jw-go" data-k="${useSel ? 'meld' : 'meldall'}"${can && (useSel ? selV : HH.ready) ? '' : ' disabled'}>${useSel ? 'انزل المنقّى' : 'انزل'}</button>
        ${B.length ? `<div class="kact">${B.map(b => `<button data-k="${b[0]}"${b[2] ? ' class="g"' : ''}>${b[1]}</button>`).join('')}</div>` : ''}`;
      box().innerHTML = endP + KHUI.jw({ n: V.n, me: mi, turn: end ? -1 : V.turn, selMeld, table: V.table, muted: muted(), status: st + (secs ? ` (${secs})` : ''), msg, handN: V.hand.length, myName: me ? me.name : 'أنت',
        top: V.min === 71 && !end ? (V.top ? `🔒 أعلى نزلة ${V.top.v} (${esc(V.top.name)})` : '🔒 محبوسة: أول نزلة 71') : '',
        players: P.map((p, k) => ({ name: p.name + (p.online ? '' : ' 🤖'), pic: p.pic, av: p.av || (p.bot ? '🤖' : '🧑'), count: p.count, opened: p.opened, score: p.score, tag: V.pairs && k === (mi + 2) % 4 ? '(شريكك)' : '' })),
        deck: { k: 'draw', n: V.deck, glow: draw }, disc: { k: 'take', card: V.disc, glow: draw && !V.noTake && V.hand.length >= 2 },
        scores: P.map(p => `<div><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('') + (V.pairs ? `<div><span>فريقك</span><b>${P[mi].score + P[(mi + 2) % 4].score}</b></div>` : ''),
        side, hand: `<div class="hand2" id="ohand">${HH.html}</div>` });
    } else
    box().innerHTML = `${endP}<div class="kfelt">${tbl}</div>${pend}
      <div class="kctl"><div class="kme"><button class="lonly" data-k="home" aria-label="رجوع">→</button><button class="lonly" data-k="emo" aria-label="الإيموجيات">😀</button><div class="hinfo"><span>بإيدك ${V.hand.length} ورقة</span><span class="${!meP.opened && HH.ready >= V.req ? 'ok' : ''}">جاهز: ${HH.ready}${meP.opened ? '' : ' من ' + V.req}</span></div><span style="flex:1"></span>
        <button class="ksort" data-k="snd">${muted() ? '🔇' : '🔊'}</button><button class="ksort" data-k="sort">${sortBy === 'rank' ? 'رتّب بالشكل' : 'رتّب بالرقم'}</button></div>
      ${can ? `<div class="kbar"><span class="ksum${shown >= need ? ' ok' : ''}">المجموع <b>${shown}</b>${meP.opened ? '' : ' / ' + need}</span><button class="kgo" data-k="${useSel ? 'meld' : 'meldall'}"${(useSel ? selV : HH.ready) ? '' : ' disabled'}>${useSel ? 'انزل المنقّى' : 'انزل'}</button></div>` : ''}</div>
      <div class="hand2" id="ohand">${HH.html}</div>
      ${B.length ? `<div class="kact">${B.map(b => `<button data-k="${b[0]}"${b[2] ? ' class="g"' : ''}>${b[1]}</button>`).join('')}</div>` : ''}`;
    const hd = $('#ohand'); KHUI.fit(hd); KHUI.flip(hd, prevR);
    KHUI.bindHand(hd, id => { sel.has(id) ? sel.delete(id) : sel.add(id); gameView(); }, ids => { order = ids; gameView(); }, g => { sel = new Set(HH.groups[g].ids); gameView(); }, (id, r) => {
      if (V.turn !== V.me || V.phase === 'end') return;
      if (V.phase === 'draw') { msg = 'اسحب ورقة أول، بعدين ارمي'; return gameView(); }
      const c = V.hand.find(x => x.id === id); if (!c) return;
      if (!V.pend.length && !(V.must != null && V.hand.some(x => x.id === V.must))) KHUI.fly(c, r, document.querySelector('[data-k=take]'));
      sel.delete(id); send({ t: 'act', a: 'throw', ids: [id] });
    }, (id, m, r) => {
      if (V.turn !== V.me || V.phase === 'end') { msg = 'استنى دورك لتوزّع'; return gameView(); }
      if (V.phase === 'draw') { msg = 'اسحب ورقة أول'; return gameView(); }
      if (!V.players[V.me].opened) { msg = 'لازم تنزل أول، بعدين بتقدر توزّع عالنزلات'; return gameView(); }
      const c = V.hand.find(x => x.id === id); if (c) KHUI.fly(c, r, document.querySelector(`[data-m="${m}"]`), null, { norot: true });
      sel.delete(id); send({ t: 'act', a: 'add', ids: [id], m });
    }, (id, m) => { const c = V.hand.find(x => x.id === id); return V.turn === V.me && V.phase === 'play' && V.players[V.me].opened && c && !!KHUI.an([...V.table[m].cards, c]); });
  }
  function click(e) {
    const t = e.target.closest('[data-c],[data-m],[data-k]'); if (!t || !V) return;
    if (t.dataset.c !== undefined) return;
    if (t.dataset.m !== undefined) { const i = +t.dataset.m; selMeld = selMeld === i ? null : i; return gameView(); }
    const k = t.dataset.k; msg = '';
    if (k === 'sort') { sortBy = sortBy === 'rank' ? 'suit' : 'rank'; order = KHUI.sorted(V.hand, sortBy); return gameView(); }
    if (k === 'snd') { store.set('kh_mute', muted() ? null : '1'); return gameView(); }
    if (k === 'leave') return send({ t: 'leave' });
    if (k === 'home') { if (location.hash) history.back(); return; }
    if (k === 'emo') { document.body.classList.toggle('showr'); return; }
    if (k === 'meldall') {
      const gs = (lastHH ? lastHH.groups : []).map(g => g.ids.map(id => V.hand.find(c => c.id === id))).filter(g => g.every(Boolean));
      const tot = gs.reduce((a, g) => a + (KHUI.an(g) || { value: 0 }).value, 0) + V.pend.reduce((a, g) => a + val(g), 0);
      if (!gs.length) { msg = 'رتّب نزلاتك جنب بعض أول'; return gameView(); }
      if (!V.players[V.me].opened && tot < V.req) { msg = `مجموعك ${tot}، لازم ${V.req}`; return gameView(); }
      gs.flat().forEach((c, i) => { const e = document.querySelector(`#ohand [data-c="${c.id}"]`); if (e) setTimeout(() => KHUI.fly(c, e.getBoundingClientRect(), document.querySelector('.tz-m,.jw-m.b'), null, { norot: true }), i * 30); });
      gs.forEach(g => send({ t: 'act', a: 'meld', ids: g.map(c => c.id) }));
      if (!V.players[V.me].opened) send({ t: 'act', a: 'ok' });
      sel.clear(); return;
    }
    const o = { t: 'act', a: k, ids: [...sel], m: selMeld };
    if ((k === 'meld' || k === 'add') && V.turn === V.me && sel.size) {
      const to = k === 'add' && selMeld != null ? document.querySelector(`[data-m="${selMeld}"]`) : document.querySelector('.tz-m,.jw-m.b');
      V.hand.filter(c => sel.has(c.id)).forEach((c, i) => { const e = document.querySelector(`#ohand [data-c="${c.id}"]`); if (e) setTimeout(() => KHUI.fly(c, e.getBoundingClientRect(), to, null, { norot: true }), i * 40); });
    }
    if (['meld', 'add', 'throw'].includes(k)) { sel.clear(); if (k !== 'add') selMeld = null; }
    send(o); gameView();
  }

  // ---------- الإيموجيات ----------
  function say(m) {
    const st = $('#ostage'); if (!st || !V && !room) return;
    const mine = V ? m.seat === V.me : false, name = V && V.players[m.seat] ? V.players[m.seat].name : room && room.seats[m.seat] ? room.seats[m.seat].name : '';
    st.querySelectorAll('.bub.' + (mine ? 'bot' : 'top')).forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'bub ' + (mine ? 'bot' : 'top');
    d.innerHTML = `<i>${esc(m.e)}</i><div><small>${esc(name)}</small>${esc(m.txt)}</div>`; st.appendChild(d);
    if (!muted()) KHUI.speak(m.txt, { old: !mine }); setTimeout(() => d.remove(), 2500);
  }

  function init() {
    $('#oreacts').innerHTML = REACTS.map((r, i) => `<button data-i="${i}"><i>${r[0]}</i>${r[1]}</button>`).join('');
    $('#oreacts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = REACTS[b.dataset.i]; send({ t: 'react', e: r[0], txt: r[1] }); };
    box().onclick = click;
    setInterval(() => { const t = $('#otimer'); if (t && V && V.deadline) { const s = Math.max(0, Math.round((V.deadline - Date.now()) / 1000)); t.textContent = s; t.classList.toggle('hot', s <= 10); } }, 1000);
    if (pendingCode && cfg) window.KHOpenOnline && window.KHOpenOnline();
  }

  addEventListener('resize', () => { clearTimeout(window._orz); window._orz = setTimeout(() => { if (V && shown) gameView(); }, 150); });
  window.KHOnline = {
    open() {
      shown = true;
      if (!cfg) {
        box().innerHTML = `<div class="ocard"><p class="big">الأونلاين 🌐</p><p class="omute">الأونلاين بيشتغل من رابط اللعبة الحقيقي بعد ما نرفعها عالسيرفر. هون بتقدر تلعب ضد الختايرة بس.</p></div>`;
        return;
      }
      if (ws && ws.readyState === 1) { if (V) gameView(); else if (room) roomView(); else if (me) lobbyView(); else loginView(); }
      else { box().innerHTML = '<p class="omute center">عم نتصل…</p>'; connect(); }
      banner();
    },
    close() { shown = false; banner(); document.body.classList.remove('jwm'); },
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
