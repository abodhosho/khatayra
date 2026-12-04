// سيرفر «ختايرة»: بيعرض اللعبة وبيدير الطاولات أونلاين عن طريق WebSocket
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Konkan, BOT_NAMES, Q, pick } = require('./engine');

const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';   // من Google Cloud
const PUB = path.join(__dirname, 'public');
const BOT_DELAY = 550;          // سرعة الختايرة (ميلي ثانية)
const TURN_LIMIT = 60000;       // إذا اللاعب ما لعب خلال دقيقة، الختيار بيلعب عنه

// ---------- الملفات ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css' };
const cache = new Map();
function serve(req, res) {
  let u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/healthz') { res.writeHead(200); return res.end('ok'); }
  if (u === '/.well-known/assetlinks.json') { // لحتى يفتح تطبيق أندرويد بشاشة كاملة من غير شريط المتصفح
    return fs.readFile(path.join(__dirname, 'assetlinks.json'), (err, buf) => {
      if (err) { res.writeHead(404); return res.end('[]'); }
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(buf);
    });
  }
  if (u === '/config.js') {
    res.writeHead(200, { 'Content-Type': TYPES['.js'], 'Cache-Control': 'no-cache' });
    return res.end(`window.KH_CFG=${JSON.stringify({ googleClientId: GOOGLE_CLIENT_ID, online: true })};`);
  }
  if (u === '/') u = '/index.html';
  const f = path.join(PUB, path.normalize(u).replace(/^(\.\.[/\\])+/, ''));
  if (!f.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(f), type = TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': ext === '.html' || ext === '.js' ? 'no-cache' : 'public, max-age=604800' };
    if (/text|json|javascript/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      let gz = cache.get(f);
      if (!gz || gz.src !== buf.length) { gz = { src: buf.length, data: zlib.gzipSync(buf) }; cache.set(f, gz); }
      headers['Content-Encoding'] = 'gzip'; res.writeHead(200, headers); return res.end(gz.data);
    }
    res.writeHead(200, headers); res.end(buf);
  });
}
const server = http.createServer(serve);

// ---------- الدخول ----------
async function verifyGoogle(token) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token));
  if (!r.ok) throw new Error('bad token');
  const t = await r.json();
  if (t.aud !== GOOGLE_CLIENT_ID) throw new Error('wrong app');
  return { uid: 'g:' + t.sub, name: (t.given_name || t.name || 'لاعب').slice(0, 20), pic: t.picture || '' };
}

const sessions = new Map();   // sid -> {sid, uid, name, pic, ws, room}
const rooms = new Map();      // code -> room
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

function newCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c; do { c = Array.from({ length: 5 }, () => A[crypto.randomInt(A.length)]).join(''); } while (rooms.has(c));
  return c;
}

// ---------- الطاولات ----------
function roomInfo(room, s) {
  return {
    t: 'room', code: room.code, host: room.host === s.uid, opts: room.opts, started: !!room.game,
    seats: room.seats.map(x => x ? { name: x.name, pic: x.pic || '', bot: !!x.bot, online: x.bot || isOnline(x.uid), you: x.uid === s.uid } : null),
  };
}
function isOnline(uid) { for (const s of sessions.values()) if (s.uid === uid && s.ws && s.ws.readyState === 1) return true; return false; }
function members(room) { return [...sessions.values()].filter(s => s.room === room.code); }
function seatOf(room, uid) { return room.seats.findIndex(x => x && x.uid === uid); }

function pushRoom(room) { members(room).forEach(s => send(s.ws, roomInfo(room, s))); }
function pushState(room) {
  const g = room.game; if (!g) return;
  g.players.forEach((p, i) => { p.online = p.bot || isOnline(room.seats[i].uid); });
  members(room).forEach(s => { const v = g.view(seatOf(room, s.uid)); v.deadline = room.deadline || 0; send(s.ws, { t: 'state', v }); });
  g.fx = null;
}
function sayAll(room, o) { members(room).forEach(s => send(s.ws, { t: 'say', ...o })); }

function tick(room) {
  clearTimeout(room.timer); room.deadline = 0;
  const g = room.game; if (!g || g.phase === 'end') return;
  const i = g.turn, p = g.players[i], seat = room.seats[i];
  const auto = p.bot || !isOnline(seat.uid);
  if (auto) {
    const wait = Math.max(BOT_DELAY, (g.dealAt || 0) + 2600 - Date.now());
    room.timer = setTimeout(() => {
      if (room.game !== g || g.turn !== i || g.phase === 'end') return;
      if (g.phase === 'draw') { g.botDraw(i); pushState(room); room.timer = setTimeout(() => { if (room.game === g && g.turn === i && g.phase === 'play') { g.botFinish(i); pushState(room); tick(room); } }, BOT_DELAY); }
      else { g.botFinish(i); pushState(room); tick(room); }
    }, wait);
  } else {
    room.deadline = Date.now() + TURN_LIMIT;
    room.timer = setTimeout(() => {
      if (room.game !== g || g.turn !== i || g.phase === 'end') return;
      if (g.phase === 'draw') g.botDraw(i);
      g.botFinish(i); pushState(room); tick(room);
    }, TURN_LIMIT);
  }
}

function startGame(room) {
  const { n } = room.opts; let b = 0;
  for (let k = 0; k < n; k++) if (!room.seats[k]) { const [name, av] = BOT_NAMES[b++ % 3]; room.seats[k] = { bot: true, name, av, uid: 'bot' + k }; }
  room.seats.length = n;
  room.game = new Konkan(room.seats.map(x => ({ name: x.name, pic: x.pic, av: x.av, bot: !!x.bot })), room.opts, o => { sayAll(room, o); });
  room.game.dealAt = Date.now(); pushRoom(room); pushState(room); tick(room);
}

function leaveRoom(s) {
  const room = rooms.get(s.room); s.room = null; if (!room) return;
  const k = seatOf(room, s.uid);
  if (!room.game && k >= 0) room.seats[k] = null;
  else if (room.game && k >= 0) { const [name, av] = BOT_NAMES[k % 3]; room.seats[k] = { bot: true, name, av, uid: 'bot' + k }; room.game.players[k].bot = true; room.game.players[k].name = name; room.game.players[k].av = av; room.game.players[k].pic = ''; }
  const humans = room.seats.filter(x => x && !x.bot);
  if (!humans.length) { clearTimeout(room.timer); rooms.delete(room.code); return; }
  if (room.host === s.uid) room.host = humans[0].uid;
  pushRoom(room); if (room.game) { pushState(room); tick(room); }
}

// ---------- الرسائل ----------
async function onMsg(ws, m) {
  let s = ws.s;
  if (m.t === 'hello' || m.t === 'auth') {
    try {
      if (m.t === 'hello') {
        const old = sessions.get(m.sid); if (!old) return send(ws, { t: 'need-login', google: GOOGLE_CLIENT_ID });
        s = old;
      } else if (m.google) {
        if (!GOOGLE_CLIENT_ID) return send(ws, { t: 'err', msg: 'دخول Gmail مو مفعّل عالسيرفر لسا' });
        const u = await verifyGoogle(m.google);
        s = { sid: crypto.randomUUID(), ...u, room: null }; sessions.set(s.sid, s);
      } else {
        if (GOOGLE_CLIENT_ID) return send(ws, { t: 'err', msg: 'لازم تدخل بـGmail' });
        const name = String(m.guest || '').trim().slice(0, 20); if (!name) return send(ws, { t: 'err', msg: 'اكتب اسمك' });
        s = { sid: crypto.randomUUID(), uid: 'u:' + crypto.randomUUID(), name, pic: '', room: null }; sessions.set(s.sid, s);
      }
    } catch (e) { return send(ws, { t: 'err', msg: 'ما قدرنا نتأكد من حسابك، جرّب مرة تانية' }); }
    if (s.ws && s.ws !== ws) try { s.ws.close(); } catch (e) {}
    s.ws = ws; ws.s = s;
    send(ws, { t: 'me', sid: s.sid, name: s.name, pic: s.pic });
    const room = rooms.get(s.room);
    if (room) { pushRoom(room); if (room.game) { pushState(room); tick(room); } } else s.room = null;
    return;
  }
  if (!s) return send(ws, { t: 'need-login', google: GOOGLE_CLIENT_ID });
  const room = rooms.get(s.room);
  switch (m.t) {
    case 'create': {
      if (room) leaveRoom(s);
      const n = [2, 3, 4].includes(+m.n) ? +m.n : 4;
      const r = { code: newCode(), host: s.uid, opts: { n, min: +m.min === 71 ? 71 : 51, pairs: n === 4 && !!m.pairs }, seats: Array(n).fill(null), game: null };
      r.seats[0] = { uid: s.uid, name: s.name, pic: s.pic }; rooms.set(r.code, r); s.room = r.code; pushRoom(r); break;
    }
    case 'join': {
      const r = rooms.get(String(m.code || '').toUpperCase().trim());
      if (!r) return send(ws, { t: 'err', msg: 'ما في طاولة بهالكود' });
      if (room && room !== r) leaveRoom(s);
      s.room = r.code;
      if (seatOf(r, s.uid) < 0) {
        let k = r.seats.findIndex(x => !x);
        if (k < 0 && r.game) k = r.seats.findIndex((x, i) => x.bot && !r.game.players[i].wasHuman);
        if (k < 0) { s.room = null; return send(ws, { t: 'err', msg: 'الطاولة مليانة' }); }
        r.seats[k] = { uid: s.uid, name: s.name, pic: s.pic };
        if (r.game) Object.assign(r.game.players[k], { bot: false, name: s.name, pic: s.pic, av: '' });
      }
      pushRoom(r); if (r.game) { pushState(r); tick(r); } break;
    }
    case 'leave': leaveRoom(s); send(ws, { t: 'left' }); break;
    case 'start': if (room && room.host === s.uid && !room.game) startGame(room); break;
    case 'act': {
      if (!room || !room.game) return;
      const g = room.game, k = seatOf(room, s.uid);
      if (m.a === 'again') { if (g.phase === 'end') { g.deal(); g.dealAt = Date.now(); pushState(room); tick(room); } return; }
      const err = g.act(k, m);
      if (err) send(ws, { t: 'err', msg: err });
      pushState(room); tick(room); break;
    }
    case 'react': {
      if (!room) return;
      const k = seatOf(room, s.uid);
      sayAll(room, { seat: k, e: String(m.e || '').slice(0, 8), txt: String(m.txt || '').slice(0, 40) });
      const bots = room.game ? room.game.players.map((p, i) => p.bot ? i : -1).filter(i => i >= 0) : [];
      if (bots.length && Math.random() < .5) setTimeout(() => { const r = pick(Q.reply); sayAll(room, { seat: pick(bots), e: r[0], txt: r[1] }); }, 1200);
      break;
    }
  }
}

const wss = new WebSocketServer({ server, path: '/ws', perMessageDeflate: false, maxPayload: 16 * 1024 });
wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', d => { let m; try { m = JSON.parse(d); } catch (e) { return; } onMsg(ws, m).catch(() => {}); });
  ws.on('close', () => {
    const s = ws.s; if (!s || s.ws !== ws) return;
    const room = rooms.get(s.room); if (room) { pushRoom(room); if (room.game) { pushState(room); tick(room); } }
  });
});
setInterval(() => wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }), 25000);

server.listen(PORT, () => console.log('ختايرة شغّالة على البورت ' + PORT));
