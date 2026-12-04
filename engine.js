// محرّك الكونكان والمحبوسة: كل القوانين بتنحسب هون عالسيرفر (منع الغش)
'use strict';

const BOT_NAMES = [['أبو صطيف', '🧔🏻'], ['أبو عبدو', '👴🏻'], ['أبو فهد', '👨🏻‍🦳']];
const Q = {
  open: [['💪', 'نزلت يا شباب!'], ['😎', 'نزلة محترمة، تفضلوا']],
  take: [['😋', 'شكراً عالهدية'], ['🙏', 'الله يرضى عليك عهالورقة']],
  win: [['🏆', 'خلصت! عدّوا أوراقكن 😂'], ['🥳', 'قوم اعمل شاي للكل']],
  free: [['🔓', 'فكّيتك يا شريك! نزّل 51'], ['🗝️', 'فكّيناك، يلا نزّل']],
  thanks: [['🙏', 'الله يفكّ أسرك! فكّيتني'], ['🥹', 'فكّيتني يا شريكي']],
  locked: [['🔒', 'حبسونا يا شريك!'], ['😤', 'رفعوها علينا!']],
  reply: [['🙄', 'ركّز باللعب أحسنلك'], ['😏', 'حكي فاضي'], ['😂', 'والله ضحكتني'], ['🧉', 'عم اشرب متة، خود وقتك']],
};
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const cv = c => c.j ? 25 : c.r === 1 ? 11 : c.r >= 11 ? 10 : c.r;
const posVal = p => p === 1 ? 1 : p === 14 ? 11 : p >= 11 ? 10 : p;

function asSet(cs) {
  if (cs.length < 3 || cs.length > 4) return null;
  const re = cs.filter(c => !c.j); if (re.length < 2) return null;
  const r = re[0].r;
  if (re.some(c => c.r !== r) || new Set(re.map(c => c.s)).size !== re.length) return null;
  return { order: [...re, ...cs.filter(c => c.j)], value: (r === 1 ? 11 : r >= 11 ? 10 : r) * cs.length };
}
function asRun(cs) {
  if (cs.length < 3 || cs.length > 14) return null;
  const re = cs.filter(c => !c.j), js = cs.filter(c => c.j); if (re.length < 2) return null;
  const s = re[0].s; if (re.some(c => c.s !== s)) return null;
  for (const hi of [false, true]) {
    const mn = hi ? 2 : 1, mx = hi ? 14 : 13, P = c => c.r === 1 && hi ? 14 : c.r;
    const ps = re.map(P).sort((a, b) => a - b);
    if (new Set(ps).size !== ps.length) continue;
    let lo = ps[0], top = ps[ps.length - 1];
    if (top - lo + 1 > cs.length) continue;
    const extra = cs.length - (top - lo + 1), up = Math.min(extra, mx - top);
    top += up; lo -= extra - up; if (lo < mn) continue;
    const by = {}; re.forEach(c => by[P(c)] = c);
    let ji = 0; const order = []; let value = 0;
    for (let p = lo; p <= top; p++) { order.push(by[p] || js[ji++]); value += posVal(p); }
    return { order, value };
  }
  return null;
}
const an = cs => asSet(cs) || asRun(cs);
const sumM = ms => ms.reduce((s, m) => s + an(m).value, 0);

function findMelds(cards) {
  let pool = cards.filter(c => !c.j); const jk = cards.filter(c => c.j), melds = [];
  for (let s = 0; s < 4; s++) for (;;) {
    const by = {}; pool.forEach(c => { if (c.s === s && !by[c.r]) by[c.r] = c; });
    let best = null, run = [];
    for (let p = 1; p <= 15; p++) {
      const c = p <= 14 ? by[p === 14 ? 1 : p] : null;
      if (c && !run.includes(c)) run.push(c);
      else { if (run.length >= 3 && (!best || run.length > best.length)) best = run; run = c ? [c] : []; }
    }
    if (!best) break;
    melds.push(best); const b = best; pool = pool.filter(c => !b.includes(c));
  }
  const byR = {}; pool.forEach(c => (byR[c.r] = byR[c.r] || []).push(c));
  for (const r in byR) {
    const u = [], ss = new Set();
    byR[r].forEach(c => { if (!ss.has(c.s)) { ss.add(c.s); u.push(c); } });
    if (u.length >= 3) { const g = u.slice(0, 4); melds.push(g); pool = pool.filter(c => !g.includes(c)); }
  }
  while (jk.length) {
    let g = null;
    outer: for (let i = 0; i < pool.length; i++) for (let k = i + 1; k < pool.length; k++) {
      const t = [pool[i], pool[k], jk[0]]; if (an(t)) { g = t; break outer; }
    }
    if (!g) break;
    melds.push(g); jk.shift(); pool = pool.filter(c => !g.includes(c));
  }
  return { melds, rest: [...pool, ...jk] };
}

class Konkan {
  // seats: [{name, pic, bot}]  ·  opts: {min:51|71, pairs:bool}
  constructor(seats, opts, emit) {
    this.n = seats.length; this.min = opts.min === 71 ? 71 : 51; this.pairs = !!opts.pairs && this.n === 4;
    this.emit = emit || (() => {});
    this.players = seats.map((s, i) => ({ ...s, score: 0, hand: [], opened: false }));
    this.start = Math.random() * this.n | 0;
    this.over = null; this.round = 0;
    this.deal();
  }
  team(i) { return this.pairs ? i % 2 : i; }
  limit() { return this.min === 71 ? 771 : 551; }
  req(i) {
    if (this.min !== 71) return 51;
    if (!this.top) return 71;
    return this.top.t === this.team(i) ? 51 : this.top.v + 1;
  }
  say(i, list) { const r = pick(list); this.emit({ t: 'say', seat: i, e: r[0], txt: r[1] }); }

  deal() {
    if (this.over) { this.over = null; this.players.forEach(p => p.score = 0); }
    const d = [];
    for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ id: d.length, r, s });
    d.push({ id: 104, j: true }, { id: 105, j: true });
    Object.assign(this, { top: null, deck: shuffle(d), disc: [], table: [], pend: this.players.map(() => []), must: null, noTake: false, didMeld: false, res: null, winner: null, ver: 0 });
    this.players.forEach(p => { p.hand = this.deck.splice(0, 14); p.opened = false; });
    this.start = (this.start + 1) % this.n; this.turn = this.start;
    this.players[this.turn].hand.push(this.deck.pop());
    this.phase = 'play'; this.round++; this.fx = 'shuffle';
  }
  card(id, list) { return list.find(c => c.id === id); }
  drawDeck(p) {
    if (!this.deck.length) {
      if (this.disc.length < 2) { this.endRound(null); return false; }
      const top = this.disc.pop(); this.deck = shuffle(this.disc); this.disc = [top];
    }
    const c = this.deck.pop(); p.hand.push(c); p.newId = c.id; this.fx = 'card'; return true;
  }
  onOpen(i, v) {
    if (this.min !== 71) return;
    const t = this.team(i);
    if (!this.top || v > this.top.v) {
      const was = this.top; this.top = { v, t, name: this.players[i].name };
      if (was && was.t !== t) {
        const j = this.players.findIndex((q, k) => this.team(k) === was.t && !q.opened && q.bot);
        if (j >= 0) setTimeout(() => this.say(j, Q.locked), 1200);
      }
      if (this.pairs) {
        const m = (i + 2) % 4, mate = this.players[m];
        if (!mate.opened) setTimeout(() => this.players[i].bot ? this.say(i, Q.free) : mate.bot && this.say(m, Q.thanks), 600);
      }
    }
  }
  nextTurn() {
    Object.assign(this, { turn: (this.turn + 1) % this.n, phase: 'draw', must: null, noTake: false, didMeld: false });
    this.players.forEach(p => p.newId = null);
  }
  endRound(w) {
    this.players.forEach((p, i) => { this.pend[i].forEach(g => p.hand.push(...g)); this.pend[i] = []; });
    this.phase = 'end'; this.winner = w;
    this.res = this.players.map((p, i) => { const pts = i === w ? 0 : p.opened ? p.hand.reduce((s, c) => s + cv(c), 0) : 100; p.score += pts; return pts; });
    const lim = this.limit();
    if (this.pairs) {
      const a = this.players[0].score + this.players[2].score, b = this.players[1].score + this.players[3].score;
      if (a >= lim || b >= lim) this.over = { team: a < b ? 0 : a > b ? 1 : -1 };
    } else if (this.players.some(p => p.score >= lim)) {
      const best = Math.min(...this.players.map(p => p.score));
      const ws = this.players.map((p, i) => p.score === best ? i : -1).filter(i => i >= 0);
      this.over = { seat: ws.length > 1 ? -1 : ws[0] };
    }
    if (w != null) this.say(w, Q.win);
  }

  // ---- أفعال اللاعب: بترجّع نص الغلط أو null ----
  act(i, a) {
    if (this.phase === 'end') return null;
    if (i !== this.turn) return 'مو دورك';
    const p = this.players[i], ids = new Set(a.ids || []);
    const sel = p.hand.filter(c => ids.has(c.id));
    switch (a.a) {
      case 'draw':
        if (this.phase !== 'draw') return null;
        if (!this.drawDeck(p)) return null; this.phase = 'play'; return null;
      case 'take': {
        if (this.phase !== 'draw' || !this.disc.length || this.noTake) return null;
        if (p.hand.length < 2) return 'بإيدك ورقة وحدة، ما فيك تاخد من الأرض. اسحب من الكومة';
        const c = this.disc.pop(); p.hand.push(c); p.newId = c.id; this.phase = 'play'; this.fx = 'card';
        if (!p.opened) this.must = c.id;
        return null;
      }
      case 'back': {
        const c = this.card(this.must, p.hand);
        if (!c || this.pend[i].length || this.didMeld) return null;
        p.hand = p.hand.filter(x => x !== c); this.disc.push(c);
        Object.assign(this, { must: null, noTake: true, phase: 'draw' }); p.newId = null; return null;
      }
      case 'meld': {
        if (this.phase !== 'play') return null;
        const m = an(sel); if (!m) return 'هاي مو نزلة صحيحة 🤔';
        p.hand = p.hand.filter(c => !ids.has(c.id)); this.fx = 'place';
        if (p.opened) { this.table.push({ o: i, cards: m.order }); this.didMeld = true; }
        else this.pend[i].push(m.order);
        break;
      }
      case 'ok': {
        const tot = sumM(this.pend[i]), need = this.req(i);
        if (tot < need) return `مجموعك ${tot}، لازم ${need} عالأقل`;
        this.pend[i].forEach(g => this.table.push({ o: i, cards: g })); this.pend[i] = [];
        p.opened = true; this.didMeld = true; this.fx = 'place'; this.onOpen(i, tot);
        break;
      }
      case 'cancel':
        this.pend[i].forEach(g => p.hand.push(...g)); this.pend[i] = []; return null;
      case 'add': {
        if (!p.opened) return 'لازم تنزل أول';
        const m = this.table[a.m], r = m && an([...m.cards, ...sel]);
        if (!r || !sel.length) return 'ما بتركب عهالنزلة';
        m.cards = r.order; p.hand = p.hand.filter(c => !ids.has(c.id)); this.didMeld = true; this.fx = 'place';
        break;
      }
      case 'throw': {
        if (this.phase !== 'play') return null;
        if (sel.length !== 1) return 'نقّي ورقة وحدة لترميها';
        if (this.pend[i].length) return 'أكّد نزلتك أو ألغيها أول';
        if (this.must != null && this.card(this.must, p.hand)) return 'لازم تنزّل ورقة الأرض اللي أخدتها';
        p.hand = p.hand.filter(c => c !== sel[0]); this.disc.push(sel[0]); this.fx = 'card';
        if (!p.hand.length) { this.endRound(i); return null; }
        this.nextTurn(); return null;
      }
      default: return null;
    }
    if (!p.hand.length && !this.pend[i].length) this.endRound(i);
    return null;
  }

  // ---- الختيار (بيلعب عن الكمبيوتر وعن اللاعب الغايب) ----
  botDraw(i) {
    const p = this.players[i], top = this.disc[this.disc.length - 1];
    if (top && !top.j && p.hand.length >= 2) {
      const f = findMelds([...p.hand, top]);
      if (f.melds.some(m => m.includes(top)) && (p.opened || sumM(f.melds) >= this.req(i))) {
        this.disc.pop(); p.hand.push(top); this.fx = 'card'; this.phase = 'play';
        if (p.bot) this.say(i, Q.take); return;
      }
    }
    if (this.drawDeck(p)) this.phase = 'play';
  }
  botFinish(i) {
    const p = this.players[i];
    if (this.pend[i].length) { this.pend[i].forEach(g => p.hand.push(...g)); this.pend[i] = []; }
    const f = findMelds(p.hand), tot = sumM(f.melds);
    if (f.melds.length && (p.opened || tot >= this.req(i))) {
      this.fx = 'place';
      if (!p.opened) { p.opened = true; this.onOpen(i, tot); if (p.bot) this.say(i, Q.open); }
      f.melds.forEach(m => { this.table.push({ o: i, cards: an(m).order }); p.hand = p.hand.filter(c => !m.includes(c)); });
    }
    if (p.opened) {
      let ch = true;
      while (ch && p.hand.length > 1) {
        ch = false;
        for (const c of p.hand) {
          if (c.j) continue;
          for (const m of this.table) { const a = an([...m.cards, c]); if (a) { m.cards = a.order; p.hand = p.hand.filter(x => x !== c); ch = true; break; } }
          if (ch) break;
        }
      }
    }
    if (!p.hand.length) return this.endRound(i);
    // إذا أخد ورقة الأرض وما قدر ينزّلها، بيرجّعها (بيصير للاعب الغايب)
    const mc = this.must != null && this.card(this.must, p.hand);
    const d = mc || this.botDiscard(p);
    p.hand = p.hand.filter(c => c !== d); this.disc.push(d); this.fx = 'card';
    if (!p.hand.length) return this.endRound(i);
    this.nextTurn();
  }
  botDiscard(p) {
    const f = findMelds(p.hand);
    let c = f.rest.filter(x => !x.j); if (!c.length) c = p.hand.filter(x => !x.j); if (!c.length) c = p.hand.slice();
    const sc = x => { let s = 0; for (const y of p.hand) { if (y === x || y.j) continue; if (y.r === x.r && y.s !== x.s) s += 3; if (y.s === x.s && y.r !== x.r && Math.abs(y.r - x.r) <= 2) s += 3; } return s * 20 - cv(x); };
    return c.sort((a, b) => sc(a) - sc(b))[0];
  }

  // ---- اللي بيشوفه كل لاعب (ورق الغير مخفي) ----
  view(i) {
    const p = this.players[i] || {};
    return {
      g: 'konkan', phase: this.phase, turn: this.turn, me: i, n: this.n, min: this.min, pairs: this.pairs, limit: this.limit(),
      req: i >= 0 ? this.req(i) : 0, top: this.top && { v: this.top.v, name: this.top.name },
      deck: this.deck.length, disc: this.disc[this.disc.length - 1] || null, noTake: this.noTake,
      table: this.table, hand: p.hand || [], pend: this.pend[i] || [], newId: p.newId,
      must: this.turn === i ? this.must : null, didMeld: this.didMeld,
      players: this.players.map((q, k) => ({ name: q.name, pic: q.pic || '', av: q.av || '', bot: !!q.bot, online: q.online !== false, count: q.hand.length + (this.pend[k] ? this.pend[k].reduce((s, g) => s + g.length, 0) : 0), opened: q.opened, score: q.score })),
      res: this.res, winner: this.winner, over: this.over, fx: this.fx, round: this.round,
    };
  }
}

module.exports = { Konkan, an, findMelds, sumM, BOT_NAMES, Q, pick };
