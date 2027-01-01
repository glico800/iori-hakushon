{
// ===== ここを かえると あそびかたが かわる =====
const CHARGE = 1.35;        // 長押しして 満タンに なるまでの 秒
const YABAI = .55;          // 満タンの あと、鼻が 爆発するまでの 秒
const POWER = 2350;         // くしゃみの 強さ
const GRAV = 900;           // 落ちる 強さ（小さいと ふわふわ）
const SHOTS = 3;            // 1回の 勝負で、くしゃみは 何発か
const METER = .1;           // 画面の 1歩が 何メートルか
const PUN = 100;            // ママの 怒りの 量
const SEG = 2400;           // バイオーム 1つの 長さ

const $ = id => document.getElementById(id), stage = $('stage'), cv = $('cv'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { sin, cos, PI, abs, min, max, floor, hypot, atan2 } = Math, rnd = Math.random, clamp = (v, a, b) => max(a, min(b, v)), rr = (a, b) => a + rnd() * (b - a), pick = a => a[floor(rnd() * a.length)];
const FONT = '"Mochiy Pop One","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif';

// ================= 記録（この ブラウザの 中だけ） =================
const KEY = 'iori-hakushon'; let save = { st: 0, pow: 0, num: 0, win: 0, best: [], seen: {}, mama: 0 };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.seen) save = { ...save, ...s }; } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ================= 音 =================
let ac, out, noise, mute = false, wind, mukN, mukV, talking; const clips = {};
function audioOn() {
  try {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // 消音モードでも 鳴るように
    out = ac.createGain(); out.gain.value = .7; const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); wind = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 700; wind.gain.value = 0; s.connect(f); f.connect(wind); wind.connect(out); s.start();   // 風の 音
    mukN = ac.createOscillator(); mukV = ac.createGain(); mukN.type = 'triangle'; mukV.gain.value = 0; mukN.connect(mukV); mukV.connect(out); mukN.start();   // ムズムズの 音
    if (typeof VOICE !== 'undefined') for (const k in VOICE) ac.decodeAudioData(Uint8Array.from(atob(VOICE[k]), c => c.charCodeAt(0)).buffer, a => clips[k] = a, () => {});
  } catch (e) { ac = null; }
}
function tone(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len); }
function hiss(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(v); v.connect(out); s.start(t, rnd() * .5); s.stop(t + len); }
function voice(k, rate = 1, vol = 1.3) { if (!ac || mute || !clips[k]) return; hush(); const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = clips[k]; s.playbackRate.value = rate; v.gain.value = vol; s.connect(v); v.connect(out); s.start(); talking = s; }
const hush = () => { if (talking) { try { talking.stop(); } catch (e) {} talking = null; } };
let bonT = 0;
const SND = {
  blow(p) { hiss('bandpass', 2600, 300, .5 + p * .7, .8 + p); hiss('lowpass', 900, 60, .6 + p, .9 + p); tone('sine', 170, 32, .5 + p * .7, .6 + p * .5); },
  bon(v) { if (time - bonT < .07) return; bonT = time; tone('sine', 160 + v * 200, 50, .18, .5); hiss('lowpass', 500, 90, .12, .5); },
  don() { tone('sine', 110, 26, 1, 1.1); hiss('lowpass', 700, 50, .9, 1.3); }, splash() { if (time - bonT < .1) return; bonT = time; hiss('bandpass', 1500, 500, .35, .6); },
  kira() { [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, .25, .3, i * .07)); }, fuwa() { tone('sine', 420, 900, .35, .3); }, boom() { tone('square', 300, 40, .5, .35); hiss('lowpass', 1400, 60, .7, 1.3); },
  fan() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone('triangle', f, f, .45, .35, i * .1); tone('square', f / 2, f / 2, .2, .07, i * .1); }); }, chin() { tone('square', 200, 620, .35, .2); hiss('highpass', 2000, 5000, .3, .3, .1); }, no() { tone('triangle', 300, 200, .2, .35); },
};

// ================= いまの ようす =================
let scene = 'title', mode = 0, st = 0, time = 0, W = 1, H = 1, B = 1, DPR = 1;
let things = [], bits = [], holes = new Set(), far = [], farGone = new Set(), segs = new Set(), words = [];
const cam = { x: 0, y: 0, z: .8, vx: 0 }, mouse = { x: 0, y: 0, on: false, touch: matchMedia('(pointer:coarse)').matches }, sun = { gone: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0 };
let lead = null, mama = null, left = 0, want = false, held = false, ch = 0, lock = 0, sneeze = 0, spin = 0, shake = 0, stop = 0, flash = 0, wide = 0, night = 0, shots = 0, count = 0, best = 0, quiet = 0, roar = null, flew = 0;
const space = () => !!BIO[st].space;
const unit = () => space() ? 1 : METER;
const meters = d => { const m = floor(d * unit()); return space() ? m.toLocaleString() + '万km' : m >= 10000 ? (m / 1000).toFixed(1) + 'km' : m.toLocaleString() + 'm'; };
// どこの バイオームか
const bioAt = x => space() ? 6 : ((floor(x / SEG) + st) % 6 + 6) % 6;
const floorY = x => space() ? 1e9 : holes.has(floor(x / CW)) ? CH : 0;

let run = 0; const later = (f, ms) => { const n = run; setTimeout(() => { if (n === run && scene === 'play') f(); }, ms); };      // すこし あとで（やめて いたら しない）

// ================= 世界を 作る =================
function add(k, x, y, o) { const K = MONO[k], t = { k, K, n: K.n, x, y: y - K.h / 2, w: K.w, h: K.h, r: min(K.w, K.h) * .42, vx: 0, vy: 0, a: 0, va: 0, st: 0, wob: 0, wait: 0, born: rnd() * 9, ...o }; things.push(t); return t; }
function makeSeg(i) {
  if (segs.has(i)) return; segs.add(i); const x0 = i * SEG, BI = BIO[bioAt(x0)], ok = k => !(mode === 1 && MONO[k].life);
  if (BI.space) { const u = BI.up.filter(ok); for (let j = 0; j < 7; j++) add(u[(j + abs(i) * 4) % u.length], x0 + 420 + j * 330 + rr(-50, 50), [-60, -330, 120, -560, -180, 40, -420][j] + rr(-30, 30) + 150, { z: 1 }); return; }
  const back = BI.big, n = back.length; for (let j = 0; j < n; j++) add(back[j], x0 + 330 + (j + .5) * (SEG - 400) / n + rr(-40, 40), 0, { z: 0 });
  const put = BI.put.filter(ok), m = 9; if (put.length) for (let j = 0; j < m; j++) add(put[(j + abs(i)) % put.length], x0 + 300 + j * (SEG - 330) / m + rr(-30, 30), 0, { z: 2 });
  const so = SORA.filter(ok); for (let j = 0; j < 5; j++) add(pick(so), x0 + 400 + j * 460 + rr(-120, 120), -rr(330, 760) - (j % 2) * 700, { z: 1 });
  const uc = UCHU.filter(ok); for (let j = 0; j < 2; j++) add(pick(uc), x0 + 600 + j * 1200 + rr(-200, 200), -rr(2600, 4200), { z: 1 });
}
function world() {
  run++;
  things = []; bits = []; words = []; holes = new Set(); far = []; farGone = new Set(); segs = new Set(); lead = mama = null; roar = null;
  Object.assign(cam, { x: 0, y: 0, z: .8 * B, vx: 0 }); Object.assign(sun, { gone: 0, a: 0 }); held = false; ch = lock = sneeze = spin = shake = stop = flash = wide = night = shots = count = best = quiet = flew = 0;
  for (let i = -1; i < 2; i++) makeSeg(i);
  things = things.filter(t => t.x > -900 || space());
}

// ================= くしゃみ =================
const foot = () => ({ x: W * (W < 700 ? .17 : .15), y: H * (space() ? .66 : .8) });       // 男の子の 足の 場所（画面）
const nose = () => { const f = foot(); return { x: f.x + 62 * B, y: f.y - 122 * B }; };
const toW = (x, y) => { const f = foot(); return { x: (x - f.x) / cam.z + cam.x, y: (y - f.y) / cam.z + cam.y }; };
const toS = (x, y) => { const f = foot(); return { x: (x - cam.x) * cam.z + f.x, y: (y - cam.y) * cam.z + f.y }; };
const aim = () => { const n = nose(); return mouse.on ? clamp(atan2(mouse.y - n.y, max(20, mouse.x - n.x)), -1.35, .6) : -.18; };
const more = () => mode !== 0 || left > 0;
function press() { want = true; if (scene !== 'play' || held || lock > 0 || !more()) return; held = true; ch = 0; voice('ha', 1.15, 1); }
function release() { want = false; if (!held) return; held = false; if (ch < .06) { hush(); return; } hakushon(min(1, ch), ch >= 1); }
function burst() {        // がまんしすぎ。鼻が 爆発
  held = want = false; ch = 0; if (mode === 0) left--; shots++; spin = 1.25; lock = 1.1; shake = 26; flash = .5; SND.boom(); voice('boom'); ban('鼻が爆発した！');
  const n = nose(), o = toW(n.x, n.y); for (let i = 0; i < 46; i++) spray(n.x, n.y, rr(-PI, PI), rr(200, 900)); blast(o, -.5, .38, false, 3); marks(); if (first()) $('sub').textContent = '';
}
const first = () => shots === 1;
function hakushon(p, MAX) {
  const a = aim(), n = nose(), o = toW(n.x, n.y); ch = 0; if (mode === 0) left--; shots++; sneeze = .55; lock = .3; shake = MAX ? 42 : 10 + p * 18; stop = MAX ? .13 : .04; flash = MAX ? .8 : p * .3;
  const big = 1 + min(save.pow, 9) * .05; voice(MAX ? 'l' : p > .45 ? 'm' : 's', MAX ? 1.04 - big * .04 : 1.05, 1.5); SND.blow(MAX ? 1.2 : p);
  for (let i = 0; i < 24 + p * 70; i++) spray(n.x, n.y, a + rr(-.42, .42), rr(500, 1900) * (.5 + p));
  roar = { t: 0, a, p: MAX ? 1.25 : p, text: MAX ? pick(['ハーックショイ！！', 'ハッックション！！']) : p > .45 ? 'ハックション！' : 'くしゅん' };
  const got = blast(o, a, p, MAX); marks();
  if (MAX) {
    wide = 1.25; $('ban').textContent = ''; const s = sunAt(); if (!sun.gone && !space() && abs(atan2(s.y - n.y, s.x - n.x) - a) < .2) { sun.gone = .01; sun.x = s.x; sun.y = s.y; sun.vx = 420; sun.vy = -520; later(() => { { ban('太陽まで飛んでった！'); voice('sun'); } }, 1100); }
    for (const f of farNow()) { farGone.add(f.i); far.push({ ...f, vx: rr(500, 1100), vy: -rr(500, 950), a: 0, va: rr(-3, 3), wait: f.x / W * .35 }); }    // 遠くの 景色まで 飛ぶ
    if (got.isl) later(() => { if (mode !== 2) { ban(got.isl + 'ごとぶっ飛んだ！'); if (sun.gone === 0 || sun.gone > 2) voice('biome'); } }, 900); else if (space()) later(() => ban('星がぶっ飛んだ！'), 800);
  }
}
const spray = (x, y, a, v) => bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, t: rr(.3, .75), r: rr(3, 10) * B, c: rnd() < .3 ? '#c9f27b' : '#ffffff', s: 1 });
// 風が とどいた ものを 飛ばす。 o = 鼻、a = 向き、p = 強さ
function blast(o, a, p, MAX, half = .62) {
  const reach = (W - nose().x) / cam.z + 250, res = { n: 0, isl: '' }, pw = POWER * (.26 + .74 * p) * (MAX ? 1.28 : 1) * (1 + save.pow * .09);
  const hit = t => { const dx = t.x - o.x, dy = t.y - o.y; if (dx < -60 || dx > reach) return -1; const d = hypot(dx, dy), da = abs(atan2(dy, max(dx, 1)) - a), rad = atan2(max(t.w, t.h) / 2, max(60, d)); return da < half + rad || d < 190 ? d : -1; };
  const go = (t, d, k = 1) => {
    const air = t.st === 1 && t.y + t.h / 2 < -60, up = clamp(-a + (air ? .2 : .52), .24, 1.3), f = k * (1 - .28 * clamp(d / reach, 0, 1)) * (1 - min(.3, (t.K ? t.K.m : .4) * .35)) * rr(.9, 1.06), v = pw * f;
    t.wait = d / 5200; t.pvx = cos(up) * v; t.pvy = -sin(up) * v; if (space()) t.pvy = sin(clamp(a, -1, .6)) * v * .7; t.pva = rr(-9, 9) * (t.w > 300 ? .25 : .8); t.pre = 1;
  };
  for (const t of things) {
    if (t.pre || t.gone) continue; const d = hit(t); if (d < 0) continue;
    if (t.k !== 'mama' && t.st !== 1 && t.K && t.K.m > p + .03) { t.wob = 1; continue; }        // 重くて 飛ばない。ぐらぐら するだけ
    go(t, d, t.k === 'mama' ? 1 : t.isl ? .9 : 1); res.n++; if (t.k === 'mama') hitMama(p, MAX);
  }
  if (!space()) {
    const c0 = max(floor(o.x / CW) + 1, 1), near = []; for (let c = c0; c < c0 + 26; c++) if (!holes.has(c) && (c - c0) * CW < reach) near.push(c);
    if (MAX) {                     // バイオームごと、1まいの 島に なって 飛ぶ
      const cs = near.slice(0, 13); if (cs.length > 3) {
        const a0 = cs[0] * CW, a1 = (cs[cs.length - 1] + 1) * CW, mx = (a0 + a1) / 2, kids = []; for (const c of cs) { holes.add(c); kids.push({ b: bioAt(c * CW + 1), x: c * CW + CW / 2 - mx, y: 0 }); }
        for (const t of things) if (t.K && t.K.nat && !t.K.air && t.pre && t.st !== 1 && t.x > a0 && t.x < a1 && rnd() < .8) { kids.push({ k: t.k, x: t.x - mx, y: t.y - CH / 2 }); t.gone = 1; seen(t.k); count++; }
        const I = { isl: kids, n: BIO[kids[0].b].n + 'まるごと', x: mx, y: CH / 2, w: a1 - a0, h: CH, r: 90, vx: 0, vy: 0, a: 0, va: 0, st: 0, z: .5, wob: 0, born: 0 }; things.push(I); go(I, 200, .93); I.pva = rr(.35, .8) * (rnd() < .5 ? -1 : 1); res.isl = BIO[kids[0].b].n; res.n++; dust(mx, 0, 30, '#fff', 500);
      }
    } else if (p > .5) for (const c of near.slice(0, floor((p - .45) * 20))) { holes.add(c); const t = piece(bioAt(c * CW + 1), c * CW + CW / 2, CH / 2); go(t, t.x - o.x, .86); res.n++; }
  }
  things = things.filter(t => !t.gone); return res;
}
const piece = (b, x, y) => { const t = { chunk: b, n: BIO[b].n + 'の地面', x, y, w: CW, h: CH, r: 48, vx: 0, vy: 0, a: 0, va: 0, st: 0, z: .6, wob: 0, born: 0 }; things.push(t); return t; };
const seen = k => { if (!save.seen[k]) { save.seen[k] = 1; keep(); } };
const dust = (x, y, n, c, v = 260) => { for (let i = 0; i < n; i++) bits.push({ w: 1, x: x + rr(-50, 50), y, vx: rr(-v, v), vy: -rr(40, v), t: rr(.3, .9), r: rr(8, 24), c }); };
const ban = s => { const b = $('ban'); b.classList.remove('on'); void b.offsetWidth; b.textContent = s; b.classList.add('on'); };
const say = (t, text, len = 1.3) => { words = words.filter(w => w.o !== t); words.push({ o: t, text, t: len }); };
const KOE = { ushi: 'モ〜〜！', kuma: 'クマったー！', waraji: 'ワラワラ〜！', hitoA: 'カツラが〜！', hitoB: 'ヒャッホー！', pengin: '飛べた！！', kujira: 'クジラ、空を飛ぶ', tako: 'タコあげ〜！', same: 'サメ〜ん！', rakuda: 'ラクダ〜！', kyoryu: 'ガオ〜ン！', toire: '入ってます！', ufo: 'ワレワレモ〜！', ie: 'いってきま〜す', yama: 'ヤマいった〜', kazan: 'アチチ！', ahiru: 'ガー！', chikyu: '目が回る〜', piramid: 'どすこーい' };

// ================= 動かす =================
function launch(t) { t.pre = 0; if (t.st !== 1) { if (!t.chunk) count++; if (t.K) seen(t.k); } t.vx = (t.st === 1 ? max(0, t.vx) * .55 : 0) + t.pvx; t.vy = space() ? t.vy * .3 + t.pvy : t.pvy; t.va = t.pva; t.st = 1; t.land = 0; t.q = 0; if (KOE[t.k] && rnd() < .55 && words.length < 4) say(t, KOE[t.k]); if (t.k === 'ushi' && !held && rnd() < .5 && !wide) voice('ushi', rr(.9, 1.2)); }
function crack(t) {          // 島が 落ちて バラバラに
  t.gone = 1; SND.don(); shake = max(shake, 30); dust(t.x, floorY(t.x), 30, '#fff', 700); const c = cos(t.a), s = sin(t.a);
  for (const k of t.isl) { const x = t.x + k.x * c - k.y * s, y = min(t.y + k.x * s + k.y * c, floorY(t.x) - 70), o = k.k ? add(k.k, x, 0, { z: 1 }) : piece(k.b, x, y); o.y = k.k ? min(y, -o.h / 2) : y; o.a = t.a; o.vx = t.vx * rr(.5, 1.02); o.vy = -rr(250, 900); o.va = rr(-5, 5); o.st = 1; }
}
function step(dt) {
  const sp = space();
  for (const t of things) {
    t.born += dt; if (t.wob > 0) t.wob -= dt; if (t.pre && (t.wait -= dt) <= 0) launch(t);
    if (t.k === 'mama') { mamaStep(t, dt); if (t.st !== 1) continue; }
    if (t.st !== 1) continue;
    if (sp) { const k = Math.exp(-dt * .42); t.vx *= k; t.vy *= Math.exp(-dt * .9); t.va *= k; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.va * dt; if (hypot(t.vx, t.vy) < 40) { t.st = 2; } continue; }
    t.vy += GRAV * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.va * dt;
    const f = floorY(t.x), hh = t.isl ? t.w * .5 * abs(sin(t.a)) + 50 : t.r + (t.h / 2 - t.r) * abs(cos(t.a));
    if (t.y + hh > f && t.vy > 0) {
      if (t.isl) { crack(t); continue; }
      const v = t.vy; t.y = f - hh; const sea = BIO[bioAt(t.x)].sea, near = abs(t.x - cam.x - W * .4 / cam.z) < W / cam.z;
      if (near && v > 150) { if (sea) SND.splash(); else SND.bon(clamp(v / 2000, 0, 1)); dust(t.x, f, min(9, v / 130 | 0), sea ? '#e6fbff' : '#fff4dc', 120 + v * .2); if (t === lead) shake = max(shake, min(16, v / 110)); }
      t.vy = v > 130 ? -v * .46 : 0; t.vx *= v > 130 ? .74 : Math.exp(-dt * 3.5); t.va = t.vx / max(40, t.r) * .8;
      if (!t.vy && abs(t.vx) < 45) { t.st = 2; t.vx = t.va = 0; t.a = 0; t.y = f - t.h / 2; }
    }
  }
  things = things.filter(t => !t.gone && (t === lead || t === mama || t.x > cam.x - 1300 / cam.z * B));
  if (things.length > 260) things.splice(0, 30);
  for (const b of bits) { b.t -= dt; b.vy += (b.w ? 300 : 500) * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t > 0); if (bits.length > 420) bits.splice(0, bits.length - 420);
  for (const f of far) if ((f.wait -= dt) <= 0) { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; } far = far.filter(f => f.y < H * 2 && f.x < W * 2);
  for (const w of words) w.t -= dt; words = words.filter(w => w.t > 0);
  if (sun.gone) { sun.gone += dt; sun.vy += 120 * dt; sun.x += sun.vx * dt; sun.y += sun.vy * dt; sun.a += 5 * dt; night = min(1, max(night, (sun.gone - .6) * 1.2)); if (sun.gone > 16 && mode !== 0) { night = 0; sun.gone = 0; } }
}

// ================= ママ（怒りモード） =================
function makeMama() { mama = { k: 'mama', n: 'ママ', x: 760, y: -105, w: 130, h: 210, r: 70, vx: 0, vy: 0, a: 0, va: 0, st: 0, z: 3, wob: 0, born: 0, pun: PUN, look: 'pun', t: 1.1 }; things.push(mama); say(mama, 'こらー！', 1.5); voice('kora'); }
function hitMama(p, MAX) { mama.pun = max(0, mama.pun - (MAX ? 30 : 7 + 15 * p) * (1 + save.pow * .05)); if (mama.st === 1) flew += max(0, mama.x - mama.x0); mama.look = 'waa'; mama.back = 0; mama.x0 = mama.x; if (!MAX) later(() => mama && mama.st === 1 && !held && voice('waa'), 700); }
function mamaStep(t, dt) {
  const n = toW(foot().x, foot().y);
  if (t.st === 1) {
    if (t.vy > 0 && t.y < floorY(t.x) - 200) { if (t.look !== 'fuwa') { t.look = 'fuwa'; SND.fuwa(); say(t, pick(['ふわ〜', 'あら〜', 'いい景色〜']), 1.4); }
      const sp = max(330, (-t.y) / .9); t.vy = min(t.vy, sp); t.va = 0; t.a = Math.atan2(sin(t.a), cos(t.a)) * Math.exp(-dt * 7); t.vx *= Math.exp(-dt * .5); }
    if (t.look === 'fuwa' && t.y + 105 > floorY(t.x) - 12) {        // ふわっと 着地
      t.st = 2; t.y = floorY(t.x) - 105; t.a = t.vx = t.vy = 0; flew += max(0, t.x - t.x0); best = flew; holes.delete(floor(t.x / CW)); t.y = -105;
      if (t.pun <= 0) { t.look = 'wara'; t.t = 2.5; say(t, 'アハハハ！', 2.4); voice('wara'); SND.kira(); held = false; lock = 9; }
      else { t.look = t.pun > 55 ? 'pun' : 'mu'; t.t = .5; const s = t.pun > 70 ? 'プンプン！' : t.pun > 35 ? 'もう〜！' : 'ふふっ…ちがう、怒ってるの！'; say(t, s, 1.4); if (!held) voice(t.pun > 35 ? 'pun' : 'fufu'); }
    } return;
  }
  t.t -= dt; if (t.t > 0) return;
  if (t.look === 'wara') { if (!t.fin) { t.fin = 1; t.t = 1.5; ban('ママもハックション！'); voice('l', 1.35); SND.blow(1.3); shake = 40; flash = .8; wide = 2; for (const o of things) if (o !== t && o.x > cam.x - 200 && !o.pre) { o.pre = 1; o.wait = rr(0, .3); o.pvx = rr(300, 1900); o.pvy = -rr(900, 2200); o.pva = rr(-8, 8); } const c0 = floor(cam.x / CW) + 2; for (let c = c0; c < c0 + 16; c++) if (!holes.has(c) && abs(c * CW + 60 - t.x) > 130) { holes.add(c); const k = piece(bioAt(c * CW + 1), c * CW + 60, 55); k.pre = 1; k.wait = rr(0, .3); k.pvx = rr(200, 1500); k.pvy = -rr(700, 1700); k.pva = rr(-5, 5); } } else if (scene === 'play') finish(true); return; }
  if (t.look === 'chin') { t.look = 'pun'; t.back = .55; say(t, 'プンプン！', 1); return; }
  if (t.back > 0) { t.back -= dt; t.x += 780 * dt; t.y = -105 - sin(clamp(t.back / .55, 0, 1) * PI) * 70; return; }          // うしろに ぴょーん
  const sp = 250 + shots * 22; t.x -= sp * dt; t.y = -105 - abs(sin(t.born * 11)) * 14; t.a = sin(t.born * 11) * .07;
  if (rnd() < dt * 14) bits.push({ w: 1, x: t.x + rr(-40, 40), y: t.y - 110, vx: rr(-60, 60), vy: -rr(120, 240), t: .6, r: rr(8, 18), c: '#fff' });
  if (t.x - n.x < 190) {            // つかまった。鼻を かまれる
    t.look = 'chin'; t.t = 1.2; held = false; ch = 0; lock = 1.15; t.pun = min(PUN, t.pun + 6); voice('chin'); SND.chin(); say(t, 'はい、チーン！', 1.2); 
  }
}

// ================= カメラと 進みかた =================
function follow(dt) {
  const f = foot(); let L = mama;
  if (!L) { for (const t of things) if (t.st >= 1 && !t.chunk && (!L || t.x > L.x)) L = t; if (!L) for (const t of things) if (t.st === 1 && (!L || t.x > L.x)) L = t; }
  lead = L; let zt = .8 * B, tx = cam.x, ty = 0; const mv = L && L.st === 1;
  if (L) {
    const sp = hypot(L.vx, L.vy); zt = B * clamp(.74 - sp / 9000, .42, .74); if (wide > 0) { zt = B * .46; wide -= dt; }
    if (mode === 2 && !mv) { zt = .8 * B; tx = L.x - 640 * B / zt * min(1, (W * .75) / (640 * B)); if (L.look !== 'chin' && L.born) tx = cam.to ?? tx; if (!cam.to) cam.to = tx = max(cam.x, L.x - W * .62 / zt); }
    else { cam.to = null; tx = L.x - (W * .6 - f.x) / zt; ty = min(0, L.y + (f.y - H * .42) / zt); if (space()) ty = L.y + 150 * B / zt; if (L.y > -260 && !space()) ty = 0; }
    if (mode !== 2) best = max(best, L.x);
  }
  if (mode === 1 && !mv && !held && sneeze <= 0) {      // 誰もいないモード: 飛ばす ものが なくなったら、走って 先へ
    const n = toW(f.x, f.y).x; let any = false; for (const t of things) if (t.st === 0 && !(t.K && t.K.air && !space()) && t.x > n + 120 && t.x < n + 900) any = true; if (!any) tx = max(tx, cam.x + 900 * min(1, dt * 60) * .5);
  }
  const k = 1 - Math.exp(-dt * (mv ? 5 : 3.2)), ox = cam.x; cam.z += (zt - cam.z) * (1 - Math.exp(-dt * 3)); cam.x += max(0, tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.vx = (cam.x - ox) / max(dt, .001);
  for (let i = floor(cam.x / SEG); i <= floor((cam.x + W / cam.z + 900) / SEG); i++) makeSeg(i);
}
function rules(dt) {
  if (scene !== 'play') return;
  if (mode === 0 && left <= 0 && sneeze <= 0) { quiet = lead && lead.st === 1 && (lead.y < -150 || abs(lead.vx) > 90) || things.some(t => t.pre) ? 0 : quiet + dt; if (quiet > .35) finish(best * unit() >= BIO[st].goal); }
}

// ================= 1コマ =================
let lastT = 0, err = 0;
function frame(now) {
  const real = min(.04, (now - lastT) / 1000 || 0); lastT = now; time += real;
  const paused = !$('end').hidden && scene !== 'end' || !$('book').hidden;
  if (!paused) {
    if (held) { ch += real / CHARGE; if (ch >= 1 + (YABAI + save.win * .22) / CHARGE) burst(); }
    if (scene === 'title') ch = (time * .5) % 1.6 < 1.1 ? (time * .5) % 1.6 : 0;
    if (lock > 0) lock -= real; else if (want && !held) press(); if (sneeze > 0) sneeze -= real; if (spin > 0) spin -= real; if (flash > 0) flash -= real * 2.4; shake *= Math.exp(-real * 5); if (roar && (roar.t += real) > 1) roar = null;
    if (stop > 0) stop -= real; else { const dt = real * (held && lead && lead.st === 1 ? .3 : 1); step(dt); follow(dt); rules(dt); }     // ためている 間は スローモーション
  }
  if (ac) { const t = ac.currentTime, v = lead && lead.st === 1 && scene === 'play' ? clamp(hypot(lead.vx, lead.vy) / 7000, 0, .3) : 0; wind.gain.setTargetAtTime(mute ? 0 : v, t, .1); mukV.gain.setTargetAtTime(held && !mute ? .05 + min(1, ch) * .12 : 0, t, .03); mukN.frequency.setTargetAtTime(120 + ch * 420 + sin(time * 55) * 40 * ch, t, .02); }
  draw(); hud(); requestAnimationFrame(frame);
}

// ================= 絵 =================
const sunAt = () => ({ x: W * .8, y: H * .25 + min(0, 0) - cam.y * .02 });
function farNow() {            // 遠くの 山なみ
  if (space()) return []; const o = [], s = B * 300, off = cam.x * .12 * B, i0 = floor(off / s) - 1, base = foot().y - cam.y * cam.z * .5; for (let i = i0; i * s - off < W + s; i++) if (!farGone.has(i)) o.push({ i, x: i * s - off, y: base, w: s * 1.5, h: s * (.55 + .35 * sin(i * 2.3)), c: BIO[bioAt(cam.x + W * .4 / cam.z)].far, b: bioAt(cam.x + W * .4 / cam.z) }); return o;
}
function farDraw(f) { g.fillStyle = f.c; g.beginPath(); const b = f.b; if (b === 0) { for (let i = 0; i < 4; i++) { const h = f.h * [.8, 1, .6, .9][i]; g.rect(-f.w / 2 + i * f.w * .25, -h, f.w * .2, h + 30); } } else if (b === 1) { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * f.w * .24, h = f.h * [.8, 1.1, .7, 1][i]; g.moveTo(x - f.w * .16, 30); g.lineTo(x, -h); g.lineTo(x + f.w * .16, 30); } } else if (b === 3) g.ellipse(0, 20, f.w * .7, f.h * .7, 0, PI, 0); else if (b === 2) g.ellipse(0, 20, f.w * .4, f.h * .4, 0, PI, 0); else { g.moveTo(-f.w * .6, 30); g.lineTo(b === 5 ? -f.w * .1 : 0, -f.h * 1.15); g.lineTo(b === 5 ? f.w * .1 : 0, -f.h * 1.15); g.lineTo(f.w * .6, 30); } g.fill(); }
const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
let skyA = BIO[0].sky[0], skyB = BIO[0].sky[1];
function blit(k, x, y) { const m = MONO[k]; g.drawImage(pic(k), x - m.w / 2 - 12, y - m.h / 2 - 12, m.w + 24, m.h + 24); }
function eyes(m, flying, born, yo) {
  const c = yo; for (const [x, y, r0] of m.e) { const r = flying ? r0 * 1.55 : r0 * .62; if (flying) { g.beginPath(); g.arc(x, y + c, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x + cos(born * 13 + x) * r * .4, y + c + sin(born * 13 + x) * r * .4, r * .36, 0, 7); g.fillStyle = INK; g.fill(); } else { g.beginPath(); g.arc(x, y + c, r, 0, 7); g.fillStyle = INK; g.fill(); } }
  if (flying) { const [a, b] = m.e, r = a[2], mx = (a[0] + b[0]) / 2, my = a[1] + c + r * 2.9; g.beginPath(); g.ellipse(mx, my, r * .85, r * 1.1, 0, 0, 7); g.fillStyle = '#c22f4b'; g.fill(); g.lineWidth = 3.5; g.stroke(); }
}
function thing(t) {
  const s = toS(t.x, t.y), R0 = max(t.w, t.h) * cam.z; if (s.x < -R0 || s.x > W + R0 || s.y < -R0 || s.y > H + R0) return;
  g.save(); g.translate(s.x, s.y); g.scale(cam.z, cam.z); const pull = held && t.st === 0 && !t.isl ? min(1, ch) * .1 : 0, wob = t.wob > 0 ? sin(t.wob * 40) * .1 * t.wob : 0;
  if (t.st === 0 && t.K && t.K.air) g.translate(0, sin(t.born * 2) * 7); if (wob || pull) { g.translate(0, t.h / 2); g.rotate(wob - pull * (1 + sin(time * 40) * .25)); g.translate(0, -t.h / 2); }
  g.rotate(t.a);
  if (t.isl) { for (const k of t.isl) if (k.k) blit(k.k, k.x, k.y); for (const k of t.isl) if (!k.k) g.drawImage(chunkPic(k.b), k.x - CW / 2 - 1, k.y - CH / 2 - 20, CW + 2, CH + 24); for (const k of t.isl) if (k.k) { g.save(); g.translate(k.x, k.y); eyes(MONO[k.k], t.st === 1, t.born, MONO[k.k].h / 2); g.restore(); } }
  else if (t.chunk !== undefined) { g.drawImage(chunkPic(t.chunk), -CW / 2 - 1, -CH / 2 - 20, CW + 2, CH + 24); if (t.st === 1) eyes({ e: [[-18, 8, 9], [18, 8, 9]] }, true, t.born, 0); }
  else if (t.k === 'mama') drawMama(t);
  else { blit(t.k, 0, 0); if (t.st === 1 || t.K.life || held) eyes(t.K, t.st === 1 || (held && ch > .75 && t.st === 0), t.born, t.h / 2); if (t.k === 'kazan' && t.st === 1 && rnd() < .5) bits.push({ w: 1, x: t.x + sin(t.a) * 210, y: t.y - cos(t.a) * 210, vx: rr(-300, 300), vy: -rr(200, 600), t: .8, r: rr(10, 26), c: pick(['#ff6a2b', '#ffd23e']) }); }
  g.restore();
}
function drawMama(t) {        // ゲームの キャラの ママ。頭に カーラー、エプロン
  q = g; const l = t.look, fly = l === 'waa', red = l === 'pun' || l === 'chin'; g.translate(0, 105); const wk = t.st !== 1 && (red || l === 'mu') ? sin(t.born * 11) : 0;
  if (l === 'fuwa') { S('M-120-236Q-110-330 0-334Q110-330 120-236Q90-256 60-236Q30-256 0-236Q-30-256-60-236Q-90-256-120-236Z', '#ff6b9d'); L([0, -236, 40, -110], 5); }
  L([-18, -40, -22 - wk * 14, -4], 15); L([18, -40, 22 - wk * 14, -4], 15); S('M-30-118H30L50-34H-50Z', '#7a5be0'); S('M-20-112H20L32-44H-32Z', '#fff'); C(0, -72, 9, 8, '#ff6b9d', 3);
  if (fly) { L([-28, -108, -74, -140], 13); L([28, -108, 74, -140], 13); } else if (l === 'fuwa') { L([-28, -108, -52, -70], 13); L([28, -108, 40, -112], 13); } else if (l === 'chin') { L([-28, -104, -84, -112], 13); R(-112, -130, 34, 34, 6, '#fff'); L([28, -104, 48, -72], 13); } else if (l === 'wara') { L([-28, -104, -10, -70], 13); L([28, -104, 10, -70], 13); } else { L([-28, -106, -56, -84, -28, -66], 13); L([28, -106, 56, -84, 28, -66], 13); }
  C(0, -158, 50, 44, '#ff9838'); C(0, -150, 42, 37, red ? '#ff9a8a' : l === 'mu' ? '#ffc0a8' : '#ffdcbc'); S('M-44-158Q-40-190 0-190Q40-190 44-158Q20-176-44-158Z', '#ff9838'); for (const x of [-32, 0, 32]) R(x - 13, -208 + abs(x) * .35, 26, 20, 8, '#62d6c4', 3);
  if (fly) { for (const x of [-15, 15]) { C(x, -152, 13, 13, '#fff', 3); C(x + cos(t.born * 13) * 5, -152 + sin(t.born * 13) * 5, 4, 4, INK, 0); } C(0, -127, 8, 9, '#c22f4b', 3); }
  else if (l === 'wara' || l === 'fuwa') { S('M-26-150Q-17-162-8-150M8-150Q17-162 26-150', 0, 5); S('M-18-138H18Q14-116 0-116Q-14-116-18-138Z', '#c22f4b', 3); if (l === 'wara') { C(-34, -140, 5, 8, '#7fd6ff', 2); C(34, -140, 5, 8, '#7fd6ff', 2); } }
  else { L([-27, -166, -9, -158], 6); L([27, -166, 9, -158], 6); C(-15, -150, 5, 6, INK, 0); C(15, -150, 5, 6, INK, 0); if (l === 'mu') S('M-10-128Q0-134 12-126', 0, 5); else S('M-12-126Q0-138 12-126', 0, 5); C(-30, -136, 9, 7, '#ff6f6f', 0); C(30, -136, 9, 7, '#ff6f6f', 0); if (red) S('M30-196L40-186L30-176M48-200L40-190L50-180', 0, 4); }
}
function boy() {
  q = g; const f = foot(), air = !space() && cam.y < -40, p = min(1, ch), MAX = ch >= 1, sz = (1 + min(save.pow, 9) * .07), run = !air && !space() && cam.vx > 60; let bx = f.x, by = f.y;
  if (!air && !space() && holes.has(floor((cam.x) / CW)) && cam.y > -5) by += CH * cam.z * 0;
  if (air || space()) by += sin(time * 3) * 8 - 10 * B; if (held || scene === 'title') { bx += sin(time * 70) * p * 4 * B; by += cos(time * 83) * p * 2 * B; }
  if (space()) { C(f.x, f.y + 30 * B, 110 * B, 34 * B, '#8e7fb8', 4); }
  g.save(); g.translate(bx, by); g.scale(B, B); if (spin > 0) { const u = 1.25 - spin; g.translate(-sin(u / 1.25 * PI) * 190, -sin(u / 1.25 * PI) * 330); g.translate(0, -80); g.rotate(-u * 20); g.translate(0, 80); }
  const sn = sneeze > 0 ? min(1, sneeze * 3) : 0, lean = -p * .3 + sn * .3;
  if (air && spin <= 0) { g.globalAlpha = .75; C(86, -262, 62, 66, '#bdf3ff'); g.globalAlpha = 1; C(66, -290, 12, 18, '#fff', 0, .5); L([78, -196, 74, -128], 4, '#7fcfe6'); }        // 鼻ちょうちんで うかぶ
  const w = run ? time * 40 : 0, lg = (s, o) => { const a = run ? w + o : 0, x = run ? cos(a) * 24 : s * 15 + (air ? sin(time * 7 + o) * 7 : 0), y = run ? -14 + sin(a) * 13 : -4; L([s * 12, -42, x, y], 15); L([x, y, x + 12, y], 13, '#ef3d4e'); }; lg(-1, 0); lg(1, PI);
  g.translate(0, -40); g.rotate(lean * .6); R(-27, -44, 54, 54, 18, '#ffd23e'); L([-25, -20, 25, -20], 8, '#ef3d4e'); if (p > .1) { L([-22, -32, -46, -52 - p * 16], 11); L([22, -32, 48, -54 - p * 16], 11); } else if (sn) { L([-22, -32, -58, -18], 11); L([22, -32, -4, -8], 11); } else { L([-22, -32, -38, -6], 11); L([22, -32, 38, -6], 11); }
  g.translate(0, -44); g.rotate(lean); C(0, -48, 58 + p * 6, 54 + p * 4, MAX ? '#ffb19a' : '#ffdcbc'); S('M-58-54Q-62-116 4-112Q56-108 54-70Q40-88 24-84Q20-74 6-86Q-6-72-20-84Q-30-60-44-62Q-46-44-58-54Z', '#3a2a24'); S('M-10-110Q-14-132-34-134Q-20-122-26-108M8-112Q14-134 30-132Q20-122 24-108', '#3a2a24'); C(-34, -40, 11, 13, '#ffdcbc', 3);
  if (sn > 0) { S('M2-62L16-54L2-46M52-62L38-54L52-46', 0, 5); C(40, -14, 20, 24, '#c22f4b'); C(40, -4, 12, 9, '#ff8fa0', 0); }
  else if (p > .05) { S(p > .5 ? 'M0-60Q10-50 20-58M34-58Q44-50 52-60' : 'M0-54H18M34-54H50', 0, 5); L([0, -76 - p * 8, 18, -70], 5); L([50, -76 - p * 8, 36, -70], 5); C(26, -14, 9 + p * 8, 6 + p * 15, '#8f2740'); }
  else if (spin > 0) { S('M4-62L18-48M18-62L4-48M34-62L48-48M48-62L34-48', 0, 5); } else { C(10, -56, 5, 8, INK, 0); C(44, -56, 5, 8, INK, 0); S('M14-18Q28-8 42-20', 0, 5); }
  const nr = 19 * sz * (1 + p * .75 + (MAX ? sin(time * 50) * .13 : 0)); g.save(); g.translate(40 + nr * .5, -38); C(0, 0, nr * 1.15, nr, mix('#ffb39a', '#ff2f3f', p)); C(-nr * .3, -nr * .4, nr * .28, nr * .18, '#fff', 0, -.5); C(-nr * .2, nr * .45, nr * .2, nr * .15, '#a33145', 0); C(nr * .42, nr * .42, nr * .2, nr * .15, '#a33145', 0); if (save.pow && p > .1) for (let i = 0; i < 3; i++) L([nr * .2 + i * 5, nr * .8, nr * .3 + i * 9 + sin(time * 30 + i) * 4, nr * 1.25], 2.5); g.restore();
  if (space()) { g.globalAlpha = .28; C(8, -46, 92, 86, '#bdf3ff'); g.globalAlpha = 1; C(8, -46, 92, 86, 0, 5); S('M-58-88Q-40-112-14-116', 0, 0); L([-58, -84, -40, -106], 7, '#fff'); }
  g.restore();
}
function outline(s, x, y, size, c = '#fff', w = .2) { g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * w; g.strokeStyle = INK; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function draw() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); const b = bioAt(cam.x + W * .4 / cam.z), BI = BIO[b], k = space() ? 0 : clamp((-cam.y - 900) / 3400, 0, 1), hi = max(k, night * .88);
  skyA = mix(skyA, mix(BI.sky[0], '#0d0b2b', hi), .09); skyB = mix(skyB, mix(BI.sky[1], '#3b2a72', hi), .09); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, skyA); gr.addColorStop(1, skyB); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const stars = max(hi, space() ? 1 : 0); if (stars > .15) { g.fillStyle = '#fff'; g.globalAlpha = stars; for (let i = 0; i < 90; i++) { const x = ((i * 197.3 - cam.x * .03 * (1 + i % 3)) % W + W) % W, y = ((i * 311.7 - cam.y * .03 * (1 + i % 3)) % H + H) % H, r = 1 + i % 3 * .9; g.fillRect(x, y, r * 2, r * 2); } g.globalAlpha = 1; }
  g.save(); if (!calm) { const s = shake * B; g.translate(rr(-s, s) * .6, rr(-s, s) * .6); }
  if (!space()) { const s = sun.gone ? sun : sunAt(); if (!sun.gone || sun.gone < 4) { g.save(); g.translate(s.x, s.y); g.scale(B * .36, B * .36); g.rotate(sun.a); g.drawImage(pic('ohisama'), -222, -222, 444, 444); eyes(MONO.ohisama, !!sun.gone || (held && ch > .8), time, 210); g.restore(); } else if (night > .5) { g.save(); g.translate(W * .8, H * .25); g.scale(B * .45, B * .45); blit('tsuki', 0, 0); eyes(MONO.tsuki, false, time, 120); g.restore(); } }
  for (const f of farNow()) { g.save(); g.translate(f.x, f.y); farDraw(f); g.restore(); } for (const f of far) { g.save(); g.translate(f.x, f.y - f.h / 2); g.rotate(f.a); g.translate(0, f.h / 2); farDraw(f); g.restore(); }
  const order = t => t.st === 1 ? 2.5 + t.z * .1 : t.z; things.sort((a, c) => order(a) - order(c));
  for (const t of things) if (t.z === 0 && t.st !== 1) thing(t);
  if (!space()) ground(); for (const t of things) if (t.z !== 0 || t.st === 1) thing(t);
  for (const o of bits) { const s = o.w ? toS(o.x, o.y) : o, r = o.w ? o.r * cam.z : o.r; g.globalAlpha = min(1, o.t * 3); g.fillStyle = o.c; if (o.s) { const a = atan2(o.vy, o.vx); g.beginPath(); g.ellipse(s.x, s.y, r * 2.2, r * .7, a, 0, 7); g.fill(); } else { g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.fill(); } } g.globalAlpha = 1;
  const n = nose();
  if (roar) { const u = roar.t; g.save(); g.translate(n.x, n.y); g.rotate(roar.a); g.globalAlpha = max(0, 1 - u * 1.7); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 22; i++) { const a = (i / 21 - .5) * 1.15, r0 = (u * 2600 + i % 5 * 70) * B, l = (160 + i % 4 * 90) * B * roar.p; g.lineWidth = (4 + i % 3 * 4) * B; g.beginPath(); g.moveTo(cos(a) * r0 * .5, sin(a) * r0 * .5); g.lineTo(cos(a) * (r0 * .5 + l), sin(a) * (r0 * .5 + l)); g.stroke(); } for (const d of [0, .1, .2]) if (u > d) { g.lineWidth = 16 * B * roar.p * max(0, 1 - u); g.beginPath(); g.arc(0, 0, (u - d) * 1900 * B, -.62, .62); g.stroke(); } g.restore(); }
  boy();
  for (const w of words) { const s = toS(w.o.x, w.o.y - w.o.h / 2 - 30), z = clamp(30 * B, 19, 40); g.globalAlpha = min(1, w.t * 4); outline(w.text, clamp(s.x, 90 * B, W - 110 * B), clamp(s.y, 130, H - 40), z); } g.globalAlpha = 1;
  if (scene === 'play') { if (!held && !lock && more() || held) guide(n); if (held) gauge(); else if (!shots) key(); }
  if (roar) { const u = roar.t, e = u < .12 ? u / .12 : 1; g.save(); g.globalAlpha = clamp((1 - u) * 3, 0, 1); g.translate(W * .56, H * .46); g.rotate(-.1 + sin(time * 60) * .012); const len = roar.text.length, z = min(W * .84 / len, H * .26) * (.45 + roar.p * .5) * (1.7 - .7 * e); outline(roar.text, 0, 0, z, roar.p > 1 ? '#ffd23e' : '#fff'); g.restore(); }
  g.restore(); if (flash > 0) { g.globalAlpha = min(.75, flash) * (calm ? .3 : 1); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
function ground() {
  const y0 = toS(0, 0).y; if (y0 > H + 40) return; const z = cam.z, c0 = floor(toW(-20, 0).x / CW), c1 = floor(toW(W + 20, 0).x / CW), yb = y0 + CH * z;
  for (let c = c0; c <= c1; c++) if (holes.has(c)) { const x = toS(c * CW, 0).x; g.fillStyle = '#4a3040'; g.fillRect(x - 1, y0, CW * z + 2, CH * z); }
  g.fillStyle = '#6b4636'; g.fillRect(0, yb - 1, W, H - yb + 60); g.fillStyle = '#573729'; for (let c = c0; c <= c1; c++) { const x = toS(c * CW, 0).x; g.beginPath(); g.ellipse(x + 40 * z, yb + 50 * z, 22 * z, 12 * z, 0, 0, 7); g.fill(); }
  for (let c = c0; c <= c1; c++) { const x = toS(c * CW, 0).x;
    if (holes.has(c)) { if (((c * 7) % 5 + 5) % 5 === 1) { g.save(); g.translate(x + CW / 2 * z, yb - 22 * z); g.scale(z, z); blit('waraji', 0, sin(time * 8 + c) * 3); eyes(MONO.waraji, true, time + c, 22); g.restore(); outline('まぶしっ！', x + CW / 2 * z, yb - 84 * z, max(14, 22 * z)); } }        // 地面の 下に ワラジムシ
    else g.drawImage(chunkPic(bioAt(c * CW + 1)), x - 1, y0 - 20 * z, (CW + 2) * z, (CH + 24) * z); }
}
function guide(n) { const a = aim(), p = held ? min(1, ch) : 0; g.save(); g.translate(n.x, n.y); g.rotate(a); g.fillStyle = '#fff'; g.globalAlpha = held ? .3 + p * .2 : .22; const l = (190 + p * 360) * B, h = l * .42; g.beginPath(); g.moveTo(30 * B, 0); g.lineTo(l, -h); g.quadraticCurveTo(l * 1.15, 0, l, h); g.fill(); g.restore(); if (mouse.on && !mouse.touch) { g.lineWidth = 4; g.strokeStyle = INK; for (const [w, c] of [[9, INK], [4, '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(mouse.x, mouse.y, 22, 0, 7); g.moveTo(mouse.x - 32, mouse.y); g.lineTo(mouse.x - 12, mouse.y); g.moveTo(mouse.x + 12, mouse.y); g.lineTo(mouse.x + 32, mouse.y); g.stroke(); } } }
function gauge() {
  const w = min(620, W * .8), x = (W - w) / 2, y = H - 62, tot = 1 + (YABAI + save.win * .22) / CHARGE, m = w / tot; q = g; R(x, y, w, 40, 14, '#fff'); g.save(); g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 36, 12); g.clip(); g.fillStyle = '#ffd23e'; g.fillRect(x + m, y, w - m, 40); g.fillStyle = ch >= 1 ? '#ff2f3f' : '#ff8a5c'; g.fillRect(x, y, ch * m, 40); g.restore(); L([x + m, y, x + m, y + 40], 4); outline('MAX', x + m + (w - m) / 2, y + 21, 22, '#fff', .28);
  const s = ch >= 1 ? '離して！！' : ch > .55 ? 'ハァ…ハァ…' : 'ムズムズ…'; outline(s, W / 2, y - 28, ch >= 1 ? 42 + sin(time * 40) * 4 : 28, ch >= 1 ? '#ffd23e' : '#fff');
}
function key() { const y = H - 58 + sin(time * 5) * 4, w = 250; q = g; R(W / 2 - w / 2, y - 22 + 7, w, 46, 12, '#b9b3c2'); R(W / 2 - w / 2, y - 22, w, 44, 12, '#fff'); g.font = `21px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(mouse.touch ? '長押しして離す' : 'スペース長押し', W / 2, y + 1); }

// ================= 上の 表示 =================
const put = (id, s) => { const e = $(id); if (e.v !== s) { e.v = s; e.textContent = s; } };
const NOSE = c => `<svg viewBox="0 0 24 24" class="${c}"><ellipse cx="12" cy="12" rx="10.5" ry="9" fill="#ff8a7a" stroke="#2b1b2e" stroke-width="2"/><circle cx="8.5" cy="15.5" r="1.8" fill="#a33145"/><circle cx="15.5" cy="15.5" r="1.8" fill="#a33145"/></svg>`;
function hud() {
  if (scene === 'title') return; put('place', BIO[bioAt(cam.x + W * .4 / cam.z)].n);
  if (mode === 0) { put('dist', meters(best)); const G = BIO[st].goal; $('bar').firstChild.style.width = min(100, best * unit() / G * 100) + '%'; put('sub', best * unit() >= G ? 'クリア！まだまだ飛ばせ！' : 'ゴール ' + meters(G / unit())); }
  else if (mode === 1) { put('dist', count.toLocaleString() + '個'); put('sub', 'ぶっ飛ばした！'); }
  else { put('dist', mama ? 'ママの怒り' : ''); $('bar').firstChild.style.width = (mama ? mama.pun / PUN * 100 : 0) + '%'; put('sub', meters(flew + (mama && mama.st === 1 ? max(0, mama.x - mama.x0) : 0)) + ' 飛んだ'); }
}
function marks() { const n = SHOTS + save.num; $('left').innerHTML = mode === 0 ? Array.from({ length: n }, (_, i) => NOSE(i < left ? '' : 'no')).join('') : ''; $('left').hidden = mode !== 0; }

// ================= はじめる・おわる =================
function start(m, s) {
  audioOn(); mode = m; st = s; scene = 'play'; stage.dataset.scene = 'play'; stage.className = m === 2 ? 'okori' : ''; $('end').hidden = true; left = SHOTS + save.num; size(); world(); if (m === 2) makeMama(); marks(); $('bar').hidden = m === 1; $('ban').classList.remove('on');
  $('travel').innerHTML = m === 1 ? BIO.map((b, i) => `<button type="button" data-s="${i}" class="${i === s ? 'on' : ''}"><kbd>${i + 1}</kbd>${b.n}</button>`).join('') : ''; document.activeElement?.blur();
  if (m === 0) ban(BIO[s].n + 'をぶっ飛ばせ！');
}
function home() { hush(); scene = 'title'; stage.dataset.scene = 'title'; $('end').hidden = true; mode = 0; st = 0; size(); world(); menu(); }
const UP = [['pow', '鼻パワーアップ', '<svg viewBox="0 0 70 70"><ellipse cx="35" cy="36" rx="30" ry="26" fill="#ff5b62" stroke="#2b1b2e" stroke-width="4"/><circle cx="25" cy="47" r="5" fill="#8f2740"/><circle cx="45" cy="47" r="5" fill="#8f2740"/><ellipse cx="25" cy="25" rx="8" ry="5" fill="#fff"/></svg>'],
  ['num', 'くしゃみ+1発', '<svg viewBox="0 0 70 70"><path d="M22 24h26l6 40H16z" fill="#fff" stroke="#2b1b2e" stroke-width="4" stroke-linejoin="round"/><path d="M20 24Q20 6 35 6T50 24z" fill="#8a8796" stroke="#2b1b2e" stroke-width="4"/><path d="M28 15h1M36 12h1M43 16h1" stroke="#2b1b2e" stroke-width="5" stroke-linecap="round"/><path d="M26 40h18M27 50h16" stroke="#2b1b2e" stroke-width="4" stroke-linecap="round"/></svg>'],
  ['win', 'MAXが長くなる', '<svg viewBox="0 0 70 70"><path d="M10 62Q16 20 58 8Q62 46 22 52" fill="#fff" stroke="#2b1b2e" stroke-width="4" stroke-linejoin="round"/><path d="M10 62L46 22M28 42l-4-14M28 42l16 0M37 32l-2-12M37 32l14-1" fill="none" stroke="#2b1b2e" stroke-width="3.5" stroke-linecap="round"/></svg>']];
const LIM = { pow: 12, num: 4, win: 4 };
let okAt = 0;
function finish(win) {
  scene = 'end'; held = false; ch = 0; okAt = time + .35; $('end').hidden = false; $('ups').innerHTML = ''; const btn = (a, k, t, c = '') => `<button type="button" data-a="${a}" class="${c}"><kbd>${k}</kbd>${t}</button>`;
  if (mode === 2) { save.mama++; $('endT').textContent = 'ママ、大笑い！'; $('endD').textContent = `ママは全部で ${meters(flew)} 飛んだ！`; $('endS').textContent = `くしゃみ ${shots}発でごきげん`; $('btns').innerHTML = btn('again', 'スペース', 'もう1回') + btn('home', 'Esc', 'タイトル', 'sub'); SND.fan(); keep(); return; }
  const m = best * unit(), rec = m > (save.best[st] || 0), G = BIO[st].goal; if (rec) save.best[st] = floor(m);
  $('endT').textContent = win ? st === 6 ? '宇宙までぶっ飛ばした！' : (m > G * 2 ? 'やばすぎ！！' : '大成功！') : 'おしい！'; $('endD').textContent = `${lead ? lead.n : '何も'}${lead ? 'が' : ''} ${meters(best)} 飛んだ！`;
  const eq = space() ? `月まで ${max(1, floor(m / 38))}往復ぶん` : m > 999 ? `東京タワー ${floor(m / 333)}個ぶん` : `キリン ${max(1, floor(m / 5))}頭ぶん`; $('endS').textContent = `${eq}。${count}個ぶっ飛んだ${rec ? '。新記録！' : ''}`;
  if (win) { SND.fan(); voice(m > G * 2 ? 'yaba' : 'win'); if (st >= save.st) save.st = min(6, st + 1); const u = UP.filter(a => save[a[0]] < LIM[a[0]]); if (u.length) $('ups').innerHTML = u.map((a, i) => `<button type="button" data-u="${a[0]}">${a[2]}<span>${a[1]}</span><kbd>${i + 1}</kbd></button>`).join(''); else $('btns').innerHTML = btn('next', 'スペース', '次へ'); if (u.length) $('btns').innerHTML = ''; }
  else { SND.no(); $('btns').innerHTML = btn('again', 'スペース', 'もう1回') + btn('home', 'Esc', 'タイトル', 'sub'); }
  keep();
}
function next() { if (st >= 6) home(); else start(0, st + 1); }
function act(a) { if (time < okAt) return; if (a === 'again') start(mode, st); else if (a === 'home') home(); else next(); }
function powerUp(k) { if (time < okAt) return; save[k]++; keep(); SND.kira(); next(); }
function menu() {
  const ks = Object.keys(MONO); $('zukan').textContent = `ぶっ飛ばし図鑑 ${ks.filter(k => save.seen[k]).length}/${ks.length}`;
  $('stages').innerHTML = save.st ? BIO.slice(0, save.st + 1).map((b, i) => `<button type="button" data-s="${i}">${b.n}</button>`).join('') : '';
}
function book(on) { $('book').hidden = !on; if (!on) return; $('grid').innerHTML = ''; for (const k in MONO) { const d = document.createElement('div'), s = pic(k), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); if (!save.seen[k]) d.className = 'no'; d.append(c, save.seen[k] ? MONO[k].n : '？'); $('grid').append(d); } }

// ================= マウスと キーボード =================
const go = m => m === 0 ? start(0, save.st) : start(m, m === 1 ? 1 : 0);
function at(e) { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; mouse.touch = e.pointerType === 'touch'; }
addEventListener('pointermove', at); cv.addEventListener('pointerdown', e => { audioOn(); at(e); if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} press(); }); addEventListener('pointerup', release); addEventListener('pointercancel', () => { held = false; ch = 0; }); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const n = /^(Digit|Numpad)[1-9]$/.test(e.code) ? +e.code.slice(-1) : 0, sp = e.code === 'Space';
  if (sp) e.preventDefault(); if (e.repeat) return; if (!$('book').hidden) { if (e.code === 'Escape') book(false); return; }
  if (e.code === 'Escape') { if (scene !== 'title') home(); return; }
  if (scene === 'title') { if (n && n < 4) go(n - 1); else if (sp) go(0); }
  else if (scene === 'play') { if (sp) { audioOn(); press(); } else if (n && mode === 1 && n < 8) start(1, n - 1); }
  else if (scene === 'end') { const u = $('ups').children; if (u.length) { if (n && u[n - 1]) powerUp(u[n - 1].dataset.u); } else if (sp || e.code === 'Enter') { e.preventDefault(); act($('btns').firstChild.dataset.a); } }
});
addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); release(); } });
addEventListener('blur', () => { held = false; ch = 0; hush(); });
stage.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.blur(); audioOn(); const d = b.dataset;
  if (d.m) go(+d.m); else if (d.s) start(b.closest('#travel') ? 1 : 0, +d.s); else if (d.u) powerUp(d.u); else if (d.a) act(d.a); else if (b.id === 'home') home(); else if (b.id === 'zukan') book(true); else if (b.id === 'close') book(false); else if (b.id === 'mute') { mute = !mute; b.setAttribute('aria-pressed', mute); if (mute) hush(); } });
function size() { const r = stage.getBoundingClientRect(); W = max(200, r.width); H = max(200, r.height); DPR = min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR; const o = B; B = clamp(min(W / 1150, H / 680), .5, 1.7); if (o !== B) cam.z *= B / o; }
addEventListener('resize', size); size(); world(); menu(); requestAnimationFrame(frame);
window.hakushon = { get s() { return { scene, mode, st, best, left, ch, count, n: things.length, lead: lead && lead.n, mama: mama && [mama.pun, mama.look, mama.x | 0], flew, cam: { ...cam } }; }, save };       // たしかめる とき 用
}
