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
.pc .mid.pips{inset:12% 19% 12% 19%;display:block}
.pc .mid.pips i{position:absolute;font-style:normal;font-size:calc(var(--w)*.2);line-height:1;transform:translate(-50%,-50%)}
.pc .mid.pips i.dn{transform:translate(-50%,-50%) rotate(180deg)}
.pc .mid.face em{font-style:normal}
.pc .mid.face{background:repeating-linear-gradient(45deg,rgba(200,25,43,.12) 0 3px,rgba(245,197,66,.25) 3px 6px)}
.pc .mid.face{inset:20% 14% 20% 20%;border:2px solid currentColor;border-radius:6px;background:linear-gradient(160deg,rgba(245,197,66,.35),rgba(245,197,66,.08));font-size:calc(var(--w)*.5)}
.pc .mid.face small{position:absolute;bottom:2px;font-size:calc(var(--w)*.2)}
.pc.jk{background:linear-gradient(160deg,#fff6d6,#ffd86b);color:#5b1f9c}
.pc.jk .art{position:absolute;inset:16% 10% 16% 10%;border-radius:8px;background:url(icon.jpg) center/cover;border:2px solid #5b1f9c}
.pc.jk .co b{font-size:calc(var(--w)*.2)}
.pc.nw{box-shadow:0 0 0 3px #6fd3ff,0 3px 6px rgba(0,0,0,.35)}
.pc.sel,.pc.sel.nw{transform:translateY(-18px);box-shadow:0 0 0 3px #f5c542,0 8px 14px rgba(0,0,0,.4)}
.dzoom{position:fixed;z-index:55;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;direction:ltr;background:rgba(8,30,20,.92);border:2px solid #f5c542;border-radius:16px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5);pointer-events:none}
.dzoom .pc{--w:56px;margin:0!important;transform:none!important}
.dzoom .slot{width:56px;aspect-ratio:5/7.2;border:3px dashed #f5c542;border-radius:8px;display:grid;place-items:center;background:rgba(245,197,66,.15)}
.dzoom .slot .pc{--w:46px;opacity:.85}
.dzoom .end{color:#cfe3d8;font:700 12px Tajawal,sans-serif;padding:0 4px}
.pfly{position:fixed;z-index:60;margin:0!important;pointer-events:none;transition:transform .32s cubic-bezier(.3,.7,.3,1),opacity .32s}
.pc.drag{z-index:20;transition:none;opacity:.55;box-shadow:0 14px 24px rgba(0,0,0,.5)}
.pc.mini{--w:30px;border-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.4)}
.pc.mini .co b{font-size:12px}.pc.mini .co i{font-size:11px}.pc.mini .mid,.pc.mini .co.br{display:none}
.pc.mini.jk .art{inset:auto 3px 3px 3px;height:45%;border-width:1px;border-radius:3px}
.pc.big{--w:64px}
.pback{flex:none;width:64px;aspect-ratio:5/7.2;border-radius:8px;border:3px solid #fff;outline:2px solid #5b1f9c;outline-offset:-6px;background:url(icon.jpg) center 30%/cover #5b1f9c;box-shadow:0 4px 0 rgba(0,0,0,.3)}
.hand2{position:relative;display:flex;justify-content:center;direction:ltr;padding:18px 4px 6px;min-height:110px}
.hand2 .pc{--w:var(--hw,58px)}
.hand2{align-items:flex-start;padding-bottom:26px}
.hand2 .pc{margin-left:calc(var(--ov,0px) * -1)}.hand2>.pc:first-child,.hand2>.grp2:first-child>.pc:first-child{margin-left:0}
.grp2{display:flex;position:relative;transform:translateY(12px);margin:0 5px;padding-bottom:4px;border-bottom:3px solid #4ade80;border-radius:0 0 8px 8px}
.grp2 .gv{position:absolute;left:50%;bottom:-24px;transform:translateX(-50%);background:#4ade80;color:#06301a;font:700 12px Tajawal,sans-serif;border-radius:99px;padding:1px 9px;white-space:nowrap;border:0;min-height:22px}
.hand2.dragging .pc{transition:transform .18s cubic-bezier(.3,.7,.3,1)}
.hand2 .pc.nb{transform:translateY(-8px) scale(1.16);z-index:15;box-shadow:0 0 0 3px #6fd3ff,0 6px 12px rgba(0,0,0,.4)}
.hand2 .pc.gl{transform:translateX(calc(var(--gap,30px) * -.5))}.hand2 .pc.gr{transform:translateX(calc(var(--gap,30px) * .5))}
.hinfo{display:flex;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:700}.hinfo span{background:rgba(0,0,0,.35);border-radius:99px;padding:3px 10px}.hinfo .ok{background:#4ade80;color:#06301a}
.mrow{display:flex;direction:ltr}.mrow .pc+.pc{margin-left:-12px}
.tbl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"top top top" "right mid left" "me me me";gap:8px}
.tbl.two .tz-r,.tbl.two .tz-l{display:none}.tbl.two{grid-template-areas:"top top top" "mid mid mid" "me me me"}
.tbl.three .tz-t{display:none}
.tz{background:rgba(0,0,0,.22);border-radius:14px;padding:6px;border:2px solid transparent;min-height:58px;backdrop-filter:blur(2px)}
.tz.on{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.25)}
.tz-t{grid-area:top}.tz-r{grid-area:right}.tz-l{grid-area:left}.tz-m{grid-area:me}.tmid{grid-area:mid}
.tzh{display:flex;align-items:center;gap:6px;font-size:12px;color:#cfe3d8;margin-bottom:4px}
.tzh b{color:#fff;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tzh .sc{margin-inline-start:auto;font-family:Lalezar,sans-serif;color:#f5c542;font-size:16px}
.tzh .av{width:22px;height:22px;border-radius:50%;object-fit:cover;font-size:18px;line-height:22px;text-align:center;flex:none}
.tzm{display:flex;flex-wrap:wrap;gap:6px}
.tzm .ml{padding:3px;border-radius:8px;border:2px solid transparent;background:rgba(255,255,255,.08)}
.tzm .ml.drop{border-color:#4ade80;background:rgba(74,222,128,.35);transform:scale(1.12)}
.tzm .ml.nodrop{border-color:#ff6b5b;background:rgba(255,107,91,.3)}
.tzm .ml.sel{border-color:#f5c542;background:rgba(245,197,66,.25)}
.tzm .none{font-size:11px;color:#9fb8aa}
.tmid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center}
.tmid .dd{display:flex;gap:10px;justify-content:center}
.tmid .dk{display:flex;flex-direction:column;align-items:center;gap:2px;padding:0;color:#fff;font-weight:700;font-size:12px}
.tz-r .tzh,.tz-l .tzh{flex-wrap:wrap}.tz-r .tzh b,.tz-l .tzh b{flex-basis:100%;order:3;white-space:normal;font-size:12px}
.pempty{flex:none;width:64px;aspect-ratio:5/7.2;border-radius:8px;border:2px dashed rgba(255,255,255,.5);background:rgba(0,0,0,.35)}
@media(min-width:820px){.kwide .wrap{max-width:1180px}.kwide .tbl{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,1fr)}.kwide .kfelt{min-height:300px}.kwide .reacts{grid-template-columns:repeat(8,minmax(0,1fr))}.kwide .reacts button{min-height:46px}.kwide .tzm .pc.mini{--w:34px}}
.kbar{display:flex;align-items:center;gap:8px;margin-top:10px}
.ksum{background:rgba(0,0,0,.4);border-radius:12px;padding:8px 12px;font-weight:700;white-space:nowrap}.ksum b{color:#f5c542}.ksum.ok b{color:#4ade80}
.kgo{flex:1;min-height:50px;border-radius:14px;font:700 20px Lalezar,Tajawal,sans-serif;background:linear-gradient(#e2b64a,#b8892a);color:#2b1d05;box-shadow:0 5px 0 #7d5b14}
.kgo:disabled{opacity:.45}

.rbtn,.rotb{display:none}.lonly{display:none}
.kctl .kbar{margin-top:10px}
body.kwide .rotb{position:fixed;top:10px;left:10px;z-index:46;display:flex;align-items:center;gap:6px;background:#f5c542;color:#1b2a1f;font:700 14px Tajawal,sans-serif;border-radius:99px;padding:8px 14px;box-shadow:0 4px 12px rgba(0,0,0,.4)}
@media (orientation:landscape){body.kwide .rotb{display:none}}
@media (orientation:landscape) and (max-height:520px){
 body.kwide .wrap{padding:4px 8px 6px;max-width:none}
 body.kwide .bar{display:none}body.kwide .rbtn{display:none!important}
 body.kwide .onet{position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:41}
 body.kwide #board,body.kwide #obody{display:flex;flex-direction:column;height:calc(100dvh - 14px)}
 body.kwide .kfelt{flex:1 1 auto;min-height:0;overflow:auto;padding:6px;border-width:4px;margin-top:0}
 body.kwide .kctl{display:flex;align-items:center;gap:8px;margin-top:4px;flex:none}
 body.kwide .kctl .kme{flex:1;margin:0;min-width:0}body.kwide .kctl .kbar{margin:0;flex:none}
 body.kwide .kctl .kgo{min-height:38px;padding:0 26px;font-size:18px}body.kwide .ksum{padding:6px 10px;font-size:13px}
 body.kwide .lonly{display:inline-grid;place-items:center;width:36px;height:32px;border-radius:10px;background:rgba(0,0,0,.35);font-size:18px;flex:none}
 body.kwide .hand2{flex:none}
 body.kwide .kend{position:fixed;z-index:50;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,92vw);max-height:92dvh;overflow:auto}
 body.kwide .tbl{flex:1;align-content:stretch;grid-template-rows:auto 1fr auto;gap:4px;grid-template-areas:"right top left" "right mid left" "me me me";grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr)}
 body.kwide .tbl.two{grid-template-areas:"top top top" "mid mid mid" "me me me"}body.kwide .tbl.three{grid-template-rows:1fr auto;grid-template-areas:"right mid left" "me me me"}
 body.kwide .tmid{flex-direction:row;gap:10px}body.kwide .tmid .dd{gap:6px}
 body.kwide .tzm .none{display:none}body.kwide .tzh{font-size:11px}body.kwide .tzh .sc{font-size:14px}
 body.kwide .hand2{min-height:0!important;padding:10px 4px 24px}
 body.kwide .kme{margin:3px 0 0;gap:4px}body.kwide .kme .ksort{padding:0 8px;min-height:26px;font-size:12px}body.kwide .hinfo span{padding:1px 8px}

 body.kwide .tbl{gap:5px}body.kwide .tz{min-height:0;padding:3px 5px}body.kwide .tzh{margin-bottom:2px}
 body.kwide .tmid .pback,body.kwide .tmid .pempty{width:42px}body.kwide .tmid .pc.big{--w:42px}
 body.kwide .kst{font-size:12px;margin:1px 0}body.kwide .kmsg{min-height:0;font-size:12px}
 body.kwide #reacts,body.kwide #oreacts{display:none!important}
 body.kwide.showr #reacts,body.kwide.showr #oreacts{display:grid!important;position:fixed;bottom:8px;left:8px;right:8px;z-index:45;background:rgba(0,0,0,.88);padding:8px;border-radius:14px;grid-template-columns:repeat(8,minmax(0,1fr))}
 body.kwide .kme{margin-top:2px}body.kwide .hinfo{font-size:12px}body.kwide .ksort{min-height:30px}
 body.kwide .hand2{padding-top:14px}
 body.kwide .kbar{margin-top:4px}body.kwide .kgo{min-height:40px;font-size:17px}
}

/* ===== تصميم الطاولة بالعرض (متل جواكر) ===== */
body.jwm{background:#262626!important}
body.jwm .wrap{padding:4px 8px!important;max-width:none!important}
body.jwm .bar,body.jwm .rbtn,body.jwm .rotb{display:none!important}
body.jwm:not(.showr) #reacts,body.jwm:not(.showr) #oreacts{display:none!important}
body.jwm.showr #reacts,body.jwm.showr #oreacts{display:grid!important;position:fixed;bottom:8px;left:8px;right:8px;z-index:45;background:rgba(0,0,0,.88);padding:8px;border-radius:14px;grid-template-columns:repeat(8,minmax(0,1fr))}
.jw{display:grid;grid-template-rows:auto minmax(0,1fr) auto;height:calc(100dvh - 10px);gap:4px;color:#fff}
.jw-top{direction:ltr;display:flex;align-items:center;gap:10px;height:34px}
.jw-top button{width:38px;height:32px;border-radius:9px;background:rgba(255,255,255,.08);font-size:17px;display:grid;place-items:center}
.jw-top .sp{flex:1}.jw-top .st{font-size:13px;font-weight:700;color:#e9e9e9;text-shadow:0 1px 2px #000;max-width:46vw;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.jw-top .msg{color:#f5c542}
.jw-mid>*{direction:rtl}.jw-mid{direction:ltr;display:grid;grid-template-columns:minmax(96px,13%) minmax(0,1fr) minmax(130px,19%);gap:12px;min-height:0;align-items:stretch}
.jw-left{display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;min-height:0;padding:6px 0}
.jw-sc{background:#151515;border-radius:12px;padding:6px 8px;width:100%;font-size:12px}
.jw-sc div{display:flex;justify-content:space-between;gap:6px;padding:1px 0}.jw-sc b{color:#f5c542}
.jw-me{display:flex;flex-direction:column;align-items:center;gap:3px}
.jw-av{width:62px;height:62px;border-radius:50%;object-fit:cover;background:#3a3a3a;display:grid;place-items:center;font-size:34px;border:3px solid #555}
.jw-av.on{border-color:#f5c542;box-shadow:0 0 0 4px rgba(245,197,66,.35),0 0 18px rgba(245,197,66,.6)}
.jw-nm{background:#111;border:1px solid #777;border-radius:99px;padding:1px 12px;font-size:12px;font-weight:700;white-space:nowrap;max-width:120px;overflow:hidden;text-overflow:ellipsis}
.jw-chat{width:64px;height:54px;border-radius:12px;background:#1c1c1c;font-size:26px;display:grid;place-items:center}
.jw-tb{position:relative;border-radius:30px;border:7px solid #d9d9d9;box-shadow:inset 0 0 0 2px #9a9a9a,0 10px 22px rgba(0,0,0,.6);background:radial-gradient(130% 110% at 50% 45%,#3cc24a,#25a338 55%,#178a2b);display:grid;grid-template-areas:". t ." "l c r" "b b b";grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;padding:30px 44px 8px;gap:6px;min-height:0}
.jw-tb.n2{grid-template-areas:". t ." ". c ." "b b b"}
.jw-tb.n3{grid-template-areas:"l t r" "l c r" "b b b"}
.jw-m{display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start;justify-content:center;min-height:0;overflow:auto}
.jw-m.t{grid-area:t}.jw-m.l{grid-area:l;justify-content:flex-start}.jw-m.r{grid-area:r;justify-content:flex-end}.jw-m.b{grid-area:b;max-height:42%}
.jw-m .ml{padding:2px;border-radius:7px;border:2px solid transparent;background:rgba(0,0,0,.12)}
.jw-m .ml.sel{border-color:#f5c542;background:rgba(245,197,66,.3)}.jw-m .ml.drop{border-color:#fff;background:rgba(255,255,255,.35);transform:scale(1.1)}.jw-m .ml.nodrop{border-color:#ff6b5b}
.jw-c{grid-area:c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.jw-pile{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.35);border-radius:12px;padding:6px 10px;box-shadow:inset 0 2px 6px rgba(0,0,0,.4)}
.jw-pile .ar{color:#fff;font-size:20px;opacity:.85}
.jw-pile .dk{padding:0;display:flex;flex-direction:column;align-items:center;gap:2px}.jw-pile .pback,.jw-pile .pempty{width:46px;height:66px}.jw-pile .pc,.jw-pile .pc.big{--w:46px;width:46px}
.jw-pile .cnt{font-size:11px;color:#dfe;text-align:center}
.jw-c .top{font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000}
.seat{position:absolute;z-index:4;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none}
.seat .fan{position:absolute;bottom:42px;left:50%;width:0;height:0}
.seat .fan i{position:absolute;bottom:0;left:-11px;width:22px;height:32px;border-radius:3px;background:repeating-linear-gradient(45deg,#a3202e 0 3px,#8c1a26 3px 6px);border:1px solid #fff;transform-origin:50% 140%}
.seat .av{width:46px;height:46px;border-radius:50%;object-fit:cover;background:#3a3a3a;display:grid;place-items:center;font-size:26px;border:3px solid #555;position:relative}
.seat .av.on{border-color:#f5c542;box-shadow:0 0 14px rgba(245,197,66,.8)}
.seat .nm{background:#111;border:1px solid #888;border-radius:99px;padding:0 9px;font-size:11px;font-weight:700;white-space:nowrap}
.seat .cn{position:absolute;top:-4px;right:-8px;background:#f5c542;color:#1b1b1b;border-radius:99px;font:700 10px Tajawal;padding:0 5px}
.seat .op{position:absolute;bottom:-2px;left:-6px;background:#4ade80;color:#06301a;border-radius:99px;font:700 10px Tajawal;padding:0 4px}
.s-t{top:-34px;left:50%;transform:translateX(-50%)}.s-tr{top:-30px;right:-26px}.s-tl{top:-30px;left:-26px}.s-r{right:-30px;top:38%}.s-l{left:-30px;top:38%}
.jw-right{display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding-bottom:6px;min-height:0}
.jw-sum{display:flex;border-radius:12px;overflow:hidden;background:#151515;font-weight:700}
.jw-sum span{flex:1;padding:9px 6px;text-align:center;font-size:14px}.jw-sum span+span{background:#0b0b0b}.jw-sum .ok{color:#4ade80}
.jw-go{min-height:50px;border-radius:12px;font:700 22px Lalezar,Tajawal,sans-serif;background:linear-gradient(#c79a2c,#9a7417);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4);box-shadow:0 3px 0 #5e4609}
.jw-go:disabled{filter:grayscale(.6);opacity:.55}
.jw-right .kact{margin:0}.jw-right .kact button{min-height:36px;font-size:13px;flex:1 1 100%}
.jw-hand .hand2{padding:4px 2px 2px!important;min-height:0!important}
.jw-hand .hand2 .grp2{transform:none;border-bottom:0;padding:0;margin:0 3px}
.jw-hand .hand2 .grp2 .pc::before{content:"";position:absolute;top:-1px;left:-1px;border-top:16px solid #e0262f;border-right:16px solid transparent;border-top-left-radius:6px;z-index:2}
.jw-hand .hand2 .grp2 .gv{bottom:auto;top:-9px;left:50%;font-size:10px;min-height:16px;padding:0 7px;z-index:3}
.jw-m .pc.mini{--w:28px}
@media(max-width:420px){.tbl{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr)}.tz-r .tzm,.tz-l .tzm{gap:4px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const PIPS = { 2: [[50, 16], [50, 84]], 3: [[50, 16], [50, 50], [50, 84]], 4: [[27, 16], [73, 16], [27, 84], [73, 84]] };
  PIPS[5] = [...PIPS[4], [50, 50]]; PIPS[6] = [...PIPS[4], [27, 50], [73, 50]]; PIPS[7] = [...PIPS[6], [50, 33]]; PIPS[8] = [...PIPS[7], [50, 67]];
  PIPS[9] = [[27, 16], [73, 16], [27, 38], [73, 38], [27, 62], [73, 62], [27, 84], [73, 84], [50, 50]];
  PIPS[10] = [[27, 16], [73, 16], [27, 38], [73, 38], [27, 62], [73, 62], [27, 84], [73, 84], [50, 27], [50, 73]];
  function card(c, o) {
    o = o || {};
    const cls = ['pc', o.cls || '', o.sel ? 'sel' : '', o.nw ? 'nw' : ''];
    const attr = o.btn ? ` data-c="${c.id}"` : '';
    const tag = o.btn ? 'button' : 'span';
    if (c.j) return `<${tag} class="${cls.join(' ')} jk"${attr} aria-label="جوكر"><span class="art"></span><span class="co"><b>J</b><i>★</i></span><span class="co br"><b>J</b><i>★</i></span></${tag}>`;
    const red = c.s === 1 || c.s === 2, s = SU[c.s] + V, r = RN[c.r];
    const mid = c.r === 1 ? `<span class="mid ace">${s}</span>` : c.r >= 11 ? `<span class="mid face"><em>${FACE[c.r]}${V}</em><small>${s}</small></span>`
      : `<span class="mid pips">${PIPS[c.r].map(([x, y]) => `<i style="left:${x}%;top:${y}%"${y > 55 ? ' class="dn"' : ''}>${s}</i>`).join('')}</span>`;
    return `<${tag} class="${cls.join(' ')}${red ? ' red' : ''}"${attr} aria-label="${r} ${SU[c.s]}"><span class="co"><b>${r}</b><i>${s}</i></span>${mid}<span class="co br"><b>${r}</b><i>${s}</i></span></${tag}>`;
  }

  // ---------- قوانين النزلة (للعرض، السيرفر هو الحكم) ----------
  const posVal = p => p === 1 ? 1 : p === 14 ? 11 : p >= 11 ? 10 : p;
  function asSet(cs) { if (cs.length < 3 || cs.length > 4) return null; const re = cs.filter(c => !c.j); if (re.length < 2) return null; const r = re[0].r;
    if (re.some(c => c.r !== r) || new Set(re.map(c => c.s)).size !== re.length) return null; return { value: (r === 1 ? 11 : r >= 11 ? 10 : r) * cs.length }; }
  function asRun(cs) { if (cs.length < 3 || cs.length > 14) return null; const re = cs.filter(c => !c.j); if (re.length < 2) return null; const s = re[0].s; if (re.some(c => c.s !== s)) return null;
    for (const hi of [false, true]) { const mn = hi ? 2 : 1, mx = hi ? 14 : 13, P = c => c.r === 1 && hi ? 14 : c.r; const ps = re.map(P).sort((a, b) => a - b);
      if (new Set(ps).size !== ps.length) continue; let lo = ps[0], top = ps[ps.length - 1]; if (top - lo + 1 > cs.length) continue;
      const extra = cs.length - (top - lo + 1), up = Math.min(extra, mx - top); top += up; lo -= extra - up; if (lo < mn) continue;
      let v = 0; for (let p = lo; p <= top; p++) v += posVal(p); return { value: v }; } return null; }
  const an = cs => asSet(cs) || asRun(cs);
  // الإيد: الورق اللي جنب بعض وبيعمل نزلة بينزل لتحت شوي وبيبيّن قيمته
  function hand(cards, o) {
    o = o || {}; const groups = []; let i = 0;
    while (i < cards.length) { let best = -1; for (let j = Math.min(cards.length - 1, i + 13); j >= i + 2; j--) if (an(cards.slice(i, j + 1))) { best = j; break; }
      if (best >= 0) { const g = cards.slice(i, best + 1); groups.push({ from: i, to: best, ids: g.map(c => c.id), value: an(g).value }); i = best + 1; } else i++; }
    let h = '', gi = 0;
    for (let k = 0; k < cards.length; k++) {
      const g = groups[gi], c = cards[k], html = card(c, { sel: o.sel && o.sel.has(c.id), nw: c.id === o.newId, btn: true });
      if (g && k === g.from) h += `<span class="grp2">`;
      h += html;
      if (g && k === g.to) { h += `<button class="gv" data-g="${gi}">${g.value} ✓</button></span>`; gi++; }
    }
    return { html: h, groups, ready: groups.reduce((s, g) => s + g.value, 0) };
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
    const n = el.querySelectorAll('.pc').length; if (!n) return;
    const W = el.clientWidth - 8 - el.querySelectorAll('.grp2').length * 10, cap = Math.min(W > 700 ? 92 : 64, innerHeight < 520 ? innerHeight * .15 : 99), w = Math.min(cap, Math.max(46, W > 700 ? W / (1 + (n - 1) * .66) : W / 7.2));
    el.style.setProperty('--hw', w + 'px');
    const ov = n > 1 ? Math.max(0, (n * w - W) / (n - 1)) : 0;
    el.style.setProperty('--ov', Math.min(ov, w * .68) + 'px'); el.style.minHeight = (w * 1.44 + 50) + 'px'; document.body.style.setProperty('--hh', (w * 1.44 + 18) + 'px');
  }
  // سحب الورق لترتيبه: onTap(id) للتنقاية، onOrder(ids) لما يتغيّر الترتيب
  function bindHand(el, onTap, onOrder, onGroup, onDouble, onDrop, canDrop) {
    if (!el || el._kh) return; el._kh = 1;
    let d = null;
    let zb = null;
    const meldAt = (x, y) => { for (const m of document.querySelectorAll('.ml[data-m]')) { const r = m.getBoundingClientRect(); if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 14 && y <= r.bottom + 14) return m; } return null; };
    const clear = () => { el.querySelectorAll('.pc').forEach(c => c.classList.remove('nb', 'gl', 'gr')); };
    const unzoom = () => { if (zb) { zb.remove(); zb = null; } };
    const zoom = (others, k, dc) => {
      if (!zb) { zb = document.createElement('div'); zb.className = 'dzoom'; document.body.appendChild(zb); }
      const cl = c => { const x = c.cloneNode(true); x.className = x.className.replace(/\b(nb|gl|gr|sel|nw|drag)\b/g, ''); x.removeAttribute('style'); return x.outerHTML; };
      const L = others.slice(Math.max(0, k - 2), k), Rt = others.slice(k, k + 2);
      zb.innerHTML = (k === 0 ? '<span class="end">أول الإيد</span>' : '') + L.map(cl).join('') + `<span class="slot">${cl(dc)}</span>` + Rt.map(cl).join('') + (k >= others.length ? '<span class="end">آخر الإيد</span>' : '');
      const hr = el.getBoundingClientRect(); zb.style.top = Math.max(8, hr.top - 200) + 'px';
    };
    const slot = x => { let k = 0; for (const c of el.querySelectorAll('.pc')) { if (d.ex.has(c)) continue; const r = c.getBoundingClientRect(); if (x > r.left + r.width / 2) k++; } return k; };
    el.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g && onGroup && !el._moved) onGroup(+g.dataset.g); el._moved = false; });
    el.addEventListener('pointerdown', e => {
      const gb = e.target.closest('.gv');
      if (gb && el.contains(gb)) { // سحب المجموعة كلها من رقمها
        const w = gb.closest('.grp2'), cs = [...w.querySelectorAll('.pc')];
        d = { c: w, group: cs.map(x => +x.dataset.c), ex: new Set(cs), x0: e.clientX, y0: e.clientY, moved: false, k: -1, gb };
        KHUI.dragging = true; try { gb.setPointerCapture(e.pointerId); } catch (x) {} return;
      }
      const c = e.target.closest('.pc'); if (!c || !el.contains(c)) return;
      d = { c, ex: new Set([c]), x0: e.clientX, y0: e.clientY, moved: false, id: +c.dataset.c, k: -1 }; KHUI.dragging = true;
      try { c.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moved && Math.hypot(dx, dy) < 8) return;
      if (!d.moved) { d.moved = true; KHUI.dragging = true; const cw = d.c.getBoundingClientRect().width; el.style.setProperty('--gap', (d.group ? cw * d.group.length * .7 : cw * .75) + 'px'); d.c.classList.add('drag'); el.classList.add('dragging'); const w = d.c.closest('.grp2'); if (w) w.style.zIndex = 30; }
      d.c.style.transform = d.group ? `translate(${dx}px,${Math.min(-60, dy - 60)}px)` : `translate(${dx}px,${Math.min(-70, dy - 70)}px)`;
      const over = onDrop && !d.group ? meldAt(e.clientX, e.clientY - 60) : null;
      document.querySelectorAll('.ml.drop,.ml.nodrop').forEach(m => m.classList.remove('drop', 'nodrop'));
      d.m = over ? +over.dataset.m : null;
      if (over) { over.classList.add(canDrop && canDrop(d.id, d.m) ? 'drop' : 'nodrop'); unzoom(); clear(); d.k = -2; return; }
      const k = slot(e.clientX); if (k === d.k) return; d.k = k;
      clear(); const others = [...el.querySelectorAll('.pc')].filter(c => !d.ex.has(c));

      others.forEach((c, i) => c.classList.add(i < k ? 'gl' : 'gr'));
    });
    const end = e => {
      if (!d) return; const x = d; d = null; clear(); unzoom(); el.classList.remove('dragging'); KHUI.dragging = false;
      const fl = () => { if (KHUI.pending) { const f = KHUI.pending; KHUI.pending = null; f(); } };
      if (x.group) { if (!x.moved) { fl(); return; } el._moved = true; x.c.classList.remove('drag'); x.c.style.transform = '';
        const ids = [...el.querySelectorAll('.pc')].map(c => +c.dataset.c).filter(i => !x.group.includes(i));
        ids.splice(x.k < 0 ? ids.length : x.k, 0, ...x.group); onOrder(ids); fl(); return; }
      if (!x.moved) {
        const now = Date.now();
        if (onDouble && KHUI._lt && KHUI._lt.id === x.id && now - KHUI._lt.t < 380) { KHUI._lt = null; const r = x.c.getBoundingClientRect(); onDouble(x.id, r, x.c); fl(); return; }
        KHUI._lt = { id: x.id, t: now }; onTap(x.id); fl(); return;
      }
      document.querySelectorAll('.ml.drop,.ml.nodrop').forEach(m => m.classList.remove('drop', 'nodrop'));
      if (x.m != null && onDrop) { x.c.classList.remove('drag'); x.c.style.transform = ''; onDrop(x.id, x.m, x.c.getBoundingClientRect()); fl(); return; }
      const ids = [...el.querySelectorAll('.pc')].map(c => +c.dataset.c).filter(i => i !== x.id);
      ids.splice(x.k < 0 ? (x.k === -2 ? ids.length : ids.length) : x.k, 0, x.id); x.c.classList.remove('drag'); x.c.style.transform = '';
      onOrder(ids); fl();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', () => { KHUI.dragging = false; unzoom(); if (d) { d.c.classList.remove('drag'); d.c.style.transform = ''; d = null; clear(); el.classList.remove('dragging'); } if (KHUI.pending) { const f = KHUI.pending; KHUI.pending = null; f(); } });
  }

  // حركة الورق: بتطير من مكان لمكان (سحب، رمي، تنزيل)
  const R = x => !x ? null : x.getBoundingClientRect ? x.getBoundingClientRect() : x;
  function fly(c, from, to, cb, o) {
    from = R(from); const t0 = R(to); if (!from) { if (cb) cb(); return; }
    const t = t0 || { left: from.left, top: from.top - 200, width: from.width, height: from.height };
    const w = o && o.back ? 42 : Math.max(30, Math.min(64, from.width || 58));
    const wrap = document.createElement('div'); wrap.innerHTML = o && o.back ? '<span class="pback"></span>' : card(c); const g = wrap.firstChild;
    g.classList.add('pfly'); g.style.left = from.left + 'px'; g.style.top = from.top + 'px'; g.style.setProperty('--w', w + 'px'); g.style.width = w + 'px';
    document.body.appendChild(g);
    const sc = t.width && w ? Math.max(.45, Math.min(1.3, t.width / w)) : 1;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      g.style.transform = `translate(${t.left + t.width / 2 - from.left - w / 2}px,${t.top + t.height / 2 - from.top - w * .72}px) rotate(${o && o.norot ? 0 : Math.random() * 24 - 12}deg) scale(${o && o.back && !o.keep ? .8 : o && o.keep ? (o.back ? Math.min(1.4, t.width / w) : 1) : sc})`;
    }));
    setTimeout(() => g.remove(), 360);
    if (cb) setTimeout(cb, 300);
  }
  // الورقة بتوصل لمكانها بالإيد (بتتخبّى لحتى توصل)
  function arrive(c, from, el) { if (!el || !from) return; el.style.visibility = 'hidden'; fly(c, from, el, () => { el.style.visibility = ''; }, { norot: true, keep: true }); }
  // حركات الغير: سحب ورمي، من مقارنة قبل وبعد
  function diff(prev, now, me) {
    if (!prev || !now || prev.round !== now.round) return;
    const deck = document.querySelector('[data-k=deck],[data-k=draw]'), disc = document.querySelector('[data-k=disc],[data-k=take]');
    const zone = s => document.querySelector(`.tz[data-s="${s}"],.seat[data-s="${s}"]`);
    now.counts.forEach((n, s) => {
      if (s === me) return;
      if (n > prev.counts[s]) { const fromDisc = prev.top != null && prev.top !== now.top && now.discN < prev.discN; fly(null, fromDisc ? disc : deck, zone(s), null, { back: true }); }
    });
    if (now.top != null && now.top !== prev.top && now.discN > prev.discN && now.thrower != null && now.thrower !== me && now.topCard)
      fly(now.topCard, zone(now.thrower), disc);
  }

  // التوزيع: الورق بيطلع من الكومة ورقة ورقة لكل لاعب
  function deal(n, me, handEl, ms) {
    ms = ms || 2200;
    const deck = document.querySelector('[data-k=deck],[data-k=draw]'); if (!deck || !handEl) return;
    const mine = [...handEl.querySelectorAll('.pc')]; mine.forEach(c => c.style.visibility = 'hidden');
    const rounds = Math.max(mine.length, 14), step = ms / (rounds * n);
    let t = 0;
    for (let r = 0; r < rounds; r++) for (let k = 0; k < n; k++) {
      const seat = (me + 1 + k) % n;
      setTimeout(() => {
        const from = deck.getBoundingClientRect();
        if (seat === me) { const el = mine[r]; if (el) fly(null, from, el, () => { el.style.visibility = ''; }, { back: true, norot: true, keep: true }); }
        else if (r < 14) { const z = document.querySelector(`.tz[data-s="${seat}"],.seat[data-s="${seat}"]`); if (z) fly(null, from, z, null, { back: true }); }
      }, t);
      t += step;
    }
    setTimeout(() => mine.forEach(c => c.style.visibility = ''), t + 400);
  }

  // حركة ناعمة لما الورق يغيّر مكانه
  function rects(el) { const m = new Map(); if (el) el.querySelectorAll('.pc').forEach(c => m.set(c.dataset.c, c.getBoundingClientRect())); return m; }
  function flip(el, prev) {
    if (!el || !prev || !prev.size) return;
    el.querySelectorAll('.pc').forEach(c => {
      const o = prev.get(c.dataset.c); if (!o) return; const n = c.getBoundingClientRect();
      const dx = o.left - n.left, dy = o.top - n.top; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.style.transition = 'none'; c.style.translate = `${dx}px ${dy}px`;
      requestAnimationFrame(() => { c.style.transition = 'translate .24s cubic-bezier(.3,.7,.3,1)'; c.style.translate = '0 0'; setTimeout(() => { c.style.transition = ''; c.style.translate = ''; }, 280); });
    });
  }

  // ---------- طاولة بالعرض (متل جواكر) ----------
  // o: {n, me, turn, players:[{name,pic,av,count,opened,score,tag}], table, selMeld, deck:{k,n,glow}, disc:{k,card,glow}, status, msg, side, hand, scores, round, myTurn}
  function jw(o) {
    const pos = o.n === 2 ? { 1: 't' } : o.n === 3 ? { 1: 'tr', 2: 'tl' } : { 1: 'r', 2: 't', 3: 'l' };
    const area = { t: 't', tr: 'r', tl: 'l', r: 'r', l: 'l' };
    const av = (p, cls) => p.pic ? `<img class="${cls}" src="${esc(p.pic)}" alt="" referrerpolicy="no-referrer">` : `<span class="${cls}">${esc(p.av || '🧑')}</span>`;
    const melds = seat => o.table.map((m, i) => m.o === seat ? `<button class="ml${o.selMeld === i ? ' sel' : ''}" data-m="${i}"><span class="mrow">${m.cards.map(c => card(c, { cls: 'mini' })).join('')}</span></button>` : '').join('');
    let seats = '', zones = '';
    for (let k = 1; k < o.n; k++) {
      const s = (o.me + k) % o.n, p = o.players[s], ps = pos[k], fanN = Math.min(p.count, 9);
      const fan = Array.from({ length: fanN }, (_, i) => `<i style="transform:rotate(${(i - (fanN - 1) / 2) * 9}deg)"></i>`).join('');
      seats += `<div class="seat s-${ps}" data-s="${s}"><div class="fan">${fan}</div><span style="position:relative">${av(p, 'av' + (o.turn === s ? ' on' : ''))}<b class="cn">${p.count}</b>${p.opened ? '<b class="op">✓</b>' : ''}</span><span class="nm">${esc(p.name)}${p.tag ? ' ' + esc(p.tag) : ''}</span></div>`;
      zones += `<div class="jw-m ${area[ps]}">${melds(s)}</div>`;
    }
    zones += `<div class="jw-m b">${melds(o.me)}</div>`;
    const d = o.deck, x = o.disc;
    const center = `<div class="jw-c"><div class="jw-pile"><span class="ar">›</span>
      <button class="dk" data-k="${d.k}" aria-label="الكومة"><span class="pback${d.glow ? ' glow' : ''}"></span><div class="cnt">${d.n}</div></button>
      <button class="dk" data-k="${x.k}" aria-label="ورقة الأرض">${x.card ? card(x.card, { cls: 'big' + (x.glow ? ' glow' : '') }) : '<span class="pempty"></span>'}<div class="cnt">الأرض</div></button>
      <span class="ar">‹</span></div>${o.top ? `<div class="top">${o.top}</div>` : ''}</div>`;
    const me = o.players[o.me];
    return `<div class="jw">
      <div class="jw-top"><button data-k="home" aria-label="رجوع">→</button><button data-k="snd" aria-label="الصوت">${o.muted ? '🔇' : '🔊'}</button><button data-k="sort" aria-label="رتّب">⇅</button>
        <span class="st">${o.status}${o.msg ? ` · <span class="msg">${esc(o.msg)}</span>` : ''}</span><span class="sp"></span><span class="st">بإيدك ${o.handN} ورقة</span></div>
      <div class="jw-mid">
        <div class="jw-left"><div class="jw-sc">${o.scores}</div>
          <div class="jw-me">${av(me, 'jw-av' + (o.turn === o.me ? ' on' : ''))}<span class="jw-nm">${esc(o.myName || 'أنت')}${me.opened ? ' ✓' : ''}</span></div>
          <button class="jw-chat" data-k="emo" aria-label="الإيموجيات">💬</button></div>
        <div class="jw-tb n${o.n}">${seats}${zones}${center}</div>
        <div class="jw-right">${o.side}</div>
      </div>
      <div class="jw-hand">${o.hand}</div>
    </div>`;
  }
  const isWide = () => document.body.classList.contains('kwide') && innerWidth > innerHeight && innerWidth >= 560;

  // ---------- الطاولة حول اللاعبين ----------
  // o: {n, me, turn, players:[{name, pic, av, count, opened, score, tag}], table:[{o,cards}], selMeld, center}
  function table(o) {
    const pos = o.n === 2 ? { 1: 't' } : o.n === 3 ? { 1: 'r', 2: 'l' } : { 1: 'r', 2: 't', 3: 'l' };
    const zone = (seat, where) => {
      const p = o.players[seat];
      const melds = o.table.map((m, i) => m.o === seat ? `<button class="ml${o.selMeld === i ? ' sel' : ''}" data-m="${i}"><span class="mrow">${m.cards.map(c => card(c, { cls: 'mini' })).join('')}</span></button>` : '').join('');
      const av = p.pic ? `<img class="av" src="${esc(p.pic)}" alt="" referrerpolicy="no-referrer">` : `<span class="av">${esc(p.av || '🧑')}</span>`;
      return `<div class="tz tz-${where}${o.turn === seat ? ' on' : ''}" data-s="${seat}"><div class="tzh">${av}<b>${esc(seat === o.me ? 'نزولي' : p.name)}${p.tag ? ' ' + esc(p.tag) : ''}</b>${seat === o.me ? '' : `<span>${p.count}🂠</span>`}${p.opened ? '<span>✓</span>' : ''}<span class="sc">${p.score}</span></div><div class="tzm">${melds || '<span class="none">' + (p.opened ? '' : 'لسا ما نزل') + '</span>'}</div></div>`;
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

  // اللعب بالعرض: شاشة كاملة وقلب الشاشة
  async function landscape(on) {
    try {
      if (on) {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
      } else {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
      }
    } catch (e) {}
  }
  function chrome() {
    if (document.querySelector('.rbtn')) return;
    const r = document.createElement('button'); r.className = 'rbtn'; r.setAttribute('aria-label', 'الإيموجيات'); r.textContent = '😀';
    r.onclick = () => document.body.classList.toggle('showr');
    const t = document.createElement('button'); t.className = 'rotb'; t.innerHTML = '🔄 العب بالعرض';
    t.onclick = () => landscape(true);
    document.body.append(r, t);
    document.addEventListener('click', e => { if (e.target.closest('#reacts button,#oreacts button')) document.body.classList.remove('showr'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();

  window.KHUI = { jw, isWide, landscape, dragging: false, pending: null, rects, flip, deal, fly, arrive, diff, card, hand, an, arrange, sorted, fit, bindHand, table, speak, esc };
})();
