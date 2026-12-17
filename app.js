(() => {
  const V = window.VARIANT || 'friend';
  const FROM = window.FROM || '';

  /* ================= content ================= */
  const WISHES = [
    'Чтобы 19 стал годом, про который потом говорят: «вот тогда всё и началось».',
    'Солнечных дней в Питере. Хотя бы в два раза больше, чем обещает прогноз.',
    'Чтобы каждая уличная кошка подходила погладиться первой.',
    'Сериалов, после которых не страшно выключать свет.',
    'Фотографам — ловить твой лучший ракурс, а тебе — лучшие моменты.',
    'Пусть второе место в «Мисс» окажется просто разминкой перед всеми твоими первыми местами.',
    V === 'warm'
      ? 'Твоим шуткам — благодарной публики. Даже самым странным. Один преданный ценитель у тебя уже есть.'
      : 'Твоим шуткам — благодарной публики. Даже самым странным. Особенно самым странным.',
    'Высыпаться. Хотя бы иногда. Хотя бы по выходным.',
    V === 'warm'
      ? 'Людей рядом, с которыми легко молчать и смешно говорить. Один такой, кстати, живёт в этом же городе 🙂'
      : 'Людей рядом, с которыми легко молчать и смешно говорить.',
    'Чтобы поезд в метро подходил ровно в ту секунду, когда ты выходишь на платформу.',
    'Кофе, который всегда горячий, и плед, который всегда рядом.',
    'Смелости на всё, что давно хочется попробовать.',
    'Поменьше дедлайнов, побольше «а поехали?».',
    'Чтобы белые кроссовки оставались белыми даже в питерскую слякоть.',
    'Денег столько, чтобы смотреть на ценники только из любопытства.',
    'Чтобы родители тобой гордились. А ты собой — тем более.',
    'Волшебного Нового года — он уже совсем близко.',
    'Чтобы в любой непонятной ситуации рядом оказывался кот. Ну или хотя бы видео с котом.',
    'И главное — оставаться собой. Это у тебя получается лучше всего.'
  ];

  const LETTER = {
    friend: [
      'Натали, с днём рождения!',
      'Мы знакомы, кажется, всю жизнь: началка, семейные праздники, на которых нас сажали рядом, старшие классы и переписки урывками. А теперь мы оба в Питере.',
      '19 — классный возраст: уже можно всё, и ещё ничего не поздно. Пусть этот год будет лёгким, тёплым и очень твоим. Чтобы город принял тебя по-доброму, а всё задуманное получалось.',
      'Я правда рад, что ты есть. С праздником! 🤍'
    ],
    warm: [
      'Натали, с днём рождения!',
      'Мы знакомы, кажется, всю жизнь: началка, семейные праздники, на которых нас сажали рядом, старшие классы и переписки урывками. А теперь мы оба в Питере — и, как ни странно, с конца лета так ни разу и не пересеклись.',
      '19 — классный возраст: уже можно всё, и ещё ничего не поздно. Пусть этот год будет лёгким, тёплым и очень твоим. Чтобы город принял тебя по-доброму, а всё задуманное получалось.',
      'Я правда рад, что ты есть. И если вдруг захочется кофе, прогулки по набережной или котокафе — у тебя есть приглашение без срока годности. Без всякого давления, просто знай 🙂',
      'С днём рождения 🤍'
    ]
  };

  /* ================= helpers ================= */
  const $ = s => document.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let current = null;
  function go(id) {
    if (current) current.classList.remove('on');
    current = $(id);
    current.classList.add('on');
    const fn = ENTER[id];
    if (fn) fn();
  }


  /* ================= audio (all synthesized, original) ================= */
  const AU = { ctx: null, hooks: {}, muted: false };
  function audioInit() {
    if (AU.ctx) { AU.ctx.resume && AU.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = AU.ctx = new C();
    AU.out = ctx.createGain(); AU.out.gain.value = .9; AU.out.connect(ctx.destination);
    AU.music = ctx.createGain(); AU.music.gain.value = 0; AU.music.connect(AU.out);
    AU.bus = ctx.createGain(); AU.bus.gain.value = .8; AU.bus.connect(AU.music);
    const len = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .6; AU.bus.connect(rev); rev.connect(wet); wet.connect(AU.music);
    const dl = ctx.createDelay(1); dl.delayTime.value = .42; const fb = ctx.createGain(); fb.gain.value = .3;
    const dw = ctx.createGain(); dw.gain.value = .28; AU.bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dw); dw.connect(AU.music);
    $('#mute').classList.remove('hidden');
  }
  const T = () => AU.ctx.currentTime;
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  function musicLevel(v, t = 2) {
    if (!AU.ctx) return; const g = AU.music.gain;
    g.cancelScheduledValues(T()); g.setValueAtTime(g.value, T()); g.linearRampToValueAtTime(v, T() + t);
  }
  function pluck(f, vel = .2) {
    if (!AU.ctx) return; const ctx = AU.ctx, t = T();
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = .25;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 1.2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 2);
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(AU.bus);
    o.start(t); o2.start(t); o.stop(t + 2.1); o2.stop(t + 2.1);
  }
  function pad(freqs, dur) {
    if (!AU.ctx) return; const ctx = AU.ctx, t = T();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = 2;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .18; lg.gain.value = 320; lfo.connect(lg); lg.connect(lp.frequency);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + 1.4);
    g.gain.setValueAtTime(.07, t + dur - .2); g.gain.linearRampToValueAtTime(0, t + dur + 1.6);
    lp.connect(g); g.connect(AU.bus); lfo.start(t); lfo.stop(t + dur + 2);
    for (const f of freqs) for (const det of [-9, 9]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      o.connect(lp); o.start(t); o.stop(t + dur + 2);
    }
    const b = ctx.createOscillator(), bg = ctx.createGain(); b.type = 'sine'; b.frequency.value = freqs[0] / 2;
    bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(.16, t + 1); bg.gain.setValueAtTime(.16, t + dur - .2); bg.gain.linearRampToValueAtTime(0, t + dur + 1.2);
    b.connect(bg); bg.connect(AU.music); b.start(t); b.stop(t + dur + 1.5);
  }
  const PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am F C G
  const ARP = [0, 2, 1, 2, 0, 1, 2, 1];
  let seq = null;
  function startAmbient() {
    if (seq) return; let step = 0; const STEP = 400;
    const tick = () => {
      const ci = Math.floor(step / 8) % 4, ch = PROG[ci];
      if (step % 8 === 0) { pad(ch.map(N), 8 * STEP / 1000); AU.hooks.chord && AU.hooks.chord(ci); }
      if (step % 2 === 0 || Math.random() < .3) {
        pluck(N(ch[ARP[step % 8]] + 12 + (step % 8 === 4 ? 12 : 0)), .06);
        AU.hooks.arp && AU.hooks.arp(step);
      }
      step++;
    };
    tick(); seq = setInterval(tick, STEP);
  }
  let purr = null;
  function purrStart() {
    if (!AU.ctx || purr) return; const ctx = AU.ctx, t = T();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const am = ctx.createGain(); am.gain.value = .5;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.type = 'triangle'; lfo.frequency.value = 23; lg.gain.value = .5;
    lfo.connect(lg); lg.connect(am.gain);
    const hum = ctx.createOscillator(); hum.frequency.value = 46; const hg = ctx.createGain(); hg.gain.value = .25; hum.connect(hg); hg.connect(am);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.1, t + .35);
    src.connect(lp); lp.connect(am); am.connect(g); g.connect(AU.out);
    src.start(t); lfo.start(t); hum.start(t);
    purr = { src, lfo, hum, g };
  }
  function purrStop() {
    if (!purr) return; const p = purr; purr = null; const t = T();
    p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t + .4);
    setTimeout(() => { p.src.stop(); p.lfo.stop(); p.hum.stop(); }, 500);
  }
  function chirp(pitch = 1) {
    if (!AU.ctx) return; const ctx = AU.ctx, t = T();
    const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; bp.type = 'bandpass'; bp.Q.value = 3;
    bp.frequency.setValueAtTime(900 * pitch, t); bp.frequency.linearRampToValueAtTime(1600 * pitch, t + .14); bp.frequency.linearRampToValueAtTime(1000 * pitch, t + .32);
    o.frequency.setValueAtTime(380 * pitch, t); o.frequency.exponentialRampToValueAtTime(620 * pitch, t + .12); o.frequency.exponentialRampToValueAtTime(430 * pitch, t + .32);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .04); g.gain.linearRampToValueAtTime(.16, t + .2); g.gain.linearRampToValueAtTime(0, t + .34);
    o.connect(bp); bp.connect(g); g.connect(AU.out); o.start(t); o.stop(t + .4);
  }
  $('#mute').onclick = () => {
    AU.muted = !AU.muted; $('#mute').textContent = AU.muted ? '✕' : '♪';
    if (AU.ctx) AU.out.gain.setTargetAtTime(AU.muted ? 0 : .9, T(), .05);
  };

  /* ================= fx canvas: snow + confetti ================= */
  const cv = $('#fx'), cx = cv.getContext('2d');
  let W, H, DPR;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
  }
  resize(); addEventListener('resize', resize);
  const snow = Array.from({ length: 46 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + .8,
    s: Math.random() * .25 + .12, d: Math.random() * Math.PI * 2
  }));
  let confetti = [];
  const CC = ['#d6b27c', '#e9c7a4', '#ffffff', '#c98f7a', '#f2d9c4', '#b98f68', '#e7b7b0'];
  function burst(n = 140, ox = .5, oy = .45) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (Math.random() * 9 + 4) * DPR;
      confetti.push({
        x: W * ox, y: H * oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * DPR,
        w: (Math.random() * 6 + 4) * DPR, h: (Math.random() * 10 + 6) * DPR,
        rot: Math.random() * 6, vr: (Math.random() - .5) * .3,
        c: CC[(Math.random() * CC.length) | 0], life: 1
      });
    }
  }
  function frame() {
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = 'rgba(255,255,255,.9)';
    for (const f of snow) {
      f.y += f.s / 500 * 3; f.d += .01;
      if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      cx.beginPath();
      cx.arc((f.x + Math.sin(f.d) * .01) * W, f.y * H, f.r * DPR, 0, 7);
      cx.fill();
    }
    confetti = confetti.filter(p => p.life > 0 && p.y < H + 40);
    for (const p of confetti) {
      p.vy += .25 * DPR; p.vx *= .985; p.vy *= .985;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .004;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.globalAlpha = Math.min(1, p.life * 2);
      cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)));
      cx.restore();
    }
    requestAnimationFrame(frame);
  }
  frame();

  /* ================= scenes ================= */
  const ENTER = {};

  // 1. envelope
  $('#env').addEventListener('click', async () => {
    const e = $('.envelope');
    if (e.classList.contains('open')) return;
    e.classList.add('open');
    audioInit();
    await wait(1100);
    go('#s-lights');
  }, { once: false });

  // 2. garland
  const ROWS = ['С ДНЁМ', 'РОЖДЕНИЯ,', 'НАТАЛИ'];
  const BULB = ['#ff6b5e', '#ffc94d', '#7fd17a', '#5fb2ff', '#ff8fd1'];
  (function buildGarland() {
    const g = $('.garland'); let k = 0;
    for (const word of ROWS) {
      const row = document.createElement('div'); row.className = 'g-row';
      for (const ch of word) {
        if (ch === ' ') { const s = document.createElement('div'); s.style.width = '10px'; row.append(s); continue; }
        const b = document.createElement('div'); b.className = 'bulb';
        b.style.setProperty('--c', BULB[k % BULB.length]); b.style.setProperty('--i', k);
        b.innerHTML = `<i></i><b>${ch}</b>`; row.append(b); k++;
      }
      g.append(row);
    }
  })();
  // optional photo slideshow behind the lights: drop 1.jpg, 2.jpg, ... into assets/photos/
  const PHOTOS = [];
  (async () => {
    for (let i = 1; i <= 30; i++) {
      const src = await new Promise(r => { const im = new Image(); im.onload = () => r(im.src); im.onerror = () => r(null); im.src = `../assets/photos/${i}.jpg`; });
      if (!src) break; PHOTOS.push(src);
    }
  })();
  let slideI = 0;
  function nextSlide() {
    if (!PHOTOS.length) return;
    const box = $('.slides'), im = document.createElement('img');
    im.src = PHOTOS[slideI++ % PHOTOS.length]; box.append(im);
    requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('show')));
    const old = [...box.children].slice(0, -1);
    old.forEach(o => { o.classList.remove('show'); setTimeout(() => o.remove(), 1800); });
  }
  const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79];
  ENTER['#s-lights'] = async () => {
    const bulbs = [...document.querySelectorAll('.bulb')];
    const flash = (b, ms = 260) => { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), ms); };
    await wait(1300);
    for (let k = 0; k < bulbs.length; k++) {
      bulbs[k].classList.add('on'); flash(bulbs[k], 300);
      pluck(N(PENTA[k % 10]), .22);
      await wait(k === 4 || k === 13 ? 520 : 270);
    }
    await wait(500);
    musicLevel(.55, 3); startAmbient();
    AU.hooks.arp = () => flash(bulbs[(Math.random() * bulbs.length) | 0], 320);
    AU.hooks.chord = () => { nextSlide(); bulbs.forEach((b, i) => setTimeout(() => flash(b, 220), i * 35)); };
    await wait(7600);
    // the lights go wrong for a moment...
    AU.hooks = {};
    musicLevel(.12, .4);
    const t0 = Date.now();
    await new Promise(res => {
      const iv = setInterval(() => {
        bulbs.forEach(b => b.classList.toggle('dim', Math.random() < .55));
        if (Date.now() - t0 > 1700) { clearInterval(iv); res(); }
      }, 75);
    });
    bulbs.forEach(b => b.classList.add('dim'));
    await wait(900);
    bulbs.forEach(b => b.classList.remove('dim'));
    bulbs.forEach(b => flash(b, 600));
    musicLevel(.55, 1.5);
    AU.hooks.arp = () => flash(bulbs[(Math.random() * bulbs.length) | 0], 320);
    AU.hooks.chord = () => { nextSlide(); bulbs.forEach((b, i) => setTimeout(() => flash(b, 220), i * 35)); };
    await wait(800);
    $('#lights-sub').classList.remove('hidden');
    await wait(1000);
    $('#to-cake').classList.remove('hidden');
  };
  $('#to-cake').onclick = () => { AU.hooks = {}; musicLevel(.3, 2); go('#s-cake'); };

  // 3. cake
  const candles = [];
  (function buildCake() {
    const cake = $('.cake');
    // back row 10, front row 9 — on top tier (190px wide, centered in 280)
    const rows = [{ n: 10, top: 42, x0: 54, dx: 19.2 }, { n: 9, top: 54, x0: 63.6, dx: 19.2 }];
    for (const r of rows) for (let i = 0; i < r.n; i++) {
      const c = document.createElement('button');
      c.className = 'candle'; c.setAttribute('aria-label', 'свеча');
      c.style.left = (r.x0 + i * r.dx) + 'px'; c.style.top = r.top + 'px';
      c.innerHTML = '<span class="smoke"></span><span class="stick"></span><span class="flame"></span>';
      c.addEventListener('pointerdown', () => blowOut(c));
      cake.append(c); candles.push(c);
    }
  })();
  let lit = 19, done = false;
  function updCounter() {
    $('.counter').textContent = lit > 0 ? `горит свечей: ${lit}` : '';
  }
  function blowOut(c) {
    if (c.classList.contains('out') || done) return;
    c.classList.add('out'); lit--; updCounter();
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    if (lit === 0) allOut();
  }
  async function allOut() {
    done = true; stopMic(); musicLevel(.3, 2);
    $('#mic').classList.add('hidden');
    burst(180);
    setTimeout(() => burst(120, .25, .35), 350);
    setTimeout(() => burst(120, .75, .35), 650);
    $('#cake-title').textContent = 'Ура! 🎉';
    $('#cake-sub').textContent = 'Желание принято. Исполнение — в течение года.';
    await wait(1400);
    $('#to-cat').classList.remove('hidden');
  }
  // microphone
  let stream, actx, raf;
  async function startMic() {
    const btn = $('#mic');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaStreamSource(stream);
      const an = actx.createAnalyser(); an.fftSize = 1024; src.connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      btn.textContent = 'Дуй! 🌬️'; btn.disabled = true; musicLevel(.03, .3);
      let strong = 0, last = 0;
      const loop = t => {
        an.getByteFrequencyData(buf);
        // blowing = loud broadband noise in low/mid bins
        let s = 0; for (let i = 2; i < 60; i++) s += buf[i];
        const lvl = s / 58;
        strong = lvl > 105 ? strong + 1 : Math.max(0, strong - 1);
        if (strong > 4 && t - last > 90) {
          last = t;
          const on = candles.filter(c => !c.classList.contains('out'));
          if (on.length) blowOut(on[(Math.random() * on.length) | 0]);
        }
        if (!done) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } catch (e) {
      btn.textContent = 'Тогда просто нажимай на свечи 🙂'; btn.disabled = true;
    }
  }
  function stopMic() {
    cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (actx) actx.close().catch(() => {});
  }
  $('#mic').onclick = startMic;
  ENTER['#s-cake'] = updCounter;
  $('#to-cat').onclick = () => go('#s-cat');

  // 4. cat & wishes
  const CAT_SVG = `
<svg viewBox="0 0 240 270" xmlns="http://www.w3.org/2000/svg">
<defs>
  <radialGradient id="fur" cx="50%" cy="32%" r="72%"><stop offset="0" stop-color="#fffaf3"/><stop offset=".55" stop-color="#f5e4cf"/><stop offset="1" stop-color="#dcb990"/></radialGradient>
  <radialGradient id="furH" cx="50%" cy="62%" r="66%"><stop offset="0" stop-color="#fffcf7"/><stop offset=".65" stop-color="#f4e2cb"/><stop offset="1" stop-color="#d9b68c"/></radialGradient>
  <linearGradient id="tailG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ebd3b4"/><stop offset="1" stop-color="#cfa071"/></linearGradient>
  <radialGradient id="iris" cx="50%" cy="42%" r="58%"><stop offset="0" stop-color="#f1e88c"/><stop offset=".5" stop-color="#b9c45a"/><stop offset="1" stop-color="#5d7a2a"/></radialGradient>
  <linearGradient id="earIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a597"/><stop offset="1" stop-color="#f8dcd2"/></linearGradient>
  <radialGradient id="noseG" cx="50%" cy="25%" r="75%"><stop offset="0" stop-color="#f6c0b5"/><stop offset="1" stop-color="#d4837a"/></radialGradient>
  <clipPath id="clipL"><path d="M78 104 Q 92 86 109 101 Q 95 115 78 104 Z"/></clipPath>
  <clipPath id="clipR"><path d="M162 104 Q 148 86 131 101 Q 145 115 162 104 Z"/></clipPath>
</defs>
<ellipse cx="120" cy="258" rx="80" ry="9" fill="#5a3f28" opacity=".1"/>
<g class="tail"><path d="M162 240 C 212 238, 226 190, 204 150" fill="none" stroke="url(#tailG)" stroke-width="17" stroke-linecap="round"/>
  <path d="M214 196 l-12 -3 M216 178 l-13 0 M211 162 l-12 3" stroke="#c99668" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>
<g class="body">
  <path d="M120 128 C 76 130, 54 192, 60 236 C 64 254, 176 254, 180 236 C 186 192, 164 130, 120 128 Z" fill="url(#fur)" stroke="#dcbf9c" stroke-width="1.2"/>
  <path d="M94 148 C 104 168, 136 168, 146 148 C 150 176, 142 204, 120 210 C 98 204, 90 176, 94 148 Z" fill="#fffdf9" opacity=".92"/>
  <path d="M104 196 l4 8 l4 -7 l4 8 l4 -8 l4 8 l4 -7 l4 7" fill="none" stroke="#efe2d0" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M62 200 C 66 186, 74 176, 82 170" fill="none" stroke="#cfa071" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  <path d="M178 200 C 174 186, 166 176, 158 170" fill="none" stroke="#cfa071" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  <g class="paw-l">
    <path d="M91 196 C 89 220, 89 238, 91 248 L 115 248 C 117 236, 117 214, 113 196 Z" fill="url(#fur)" stroke="#dcbf9c" stroke-width="1.2"/>
    <ellipse cx="103" cy="249" rx="15" ry="8.5" fill="#fffaf3" stroke="#dcbf9c" stroke-width="1.2"/>
    <path d="M98 244 v7 M104 244 v8 M110 244 v7" stroke="#dcbf9c" stroke-width="1.2" stroke-linecap="round"/>
  </g>
  <g class="paw-r">
    <path d="M127 196 C 123 214, 123 236, 125 248 L 149 248 C 151 238, 151 220, 149 196 Z" fill="url(#fur)" stroke="#dcbf9c" stroke-width="1.2"/>
    <ellipse cx="137" cy="249" rx="15" ry="8.5" fill="#fffaf3" stroke="#dcbf9c" stroke-width="1.2"/>
    <path d="M132 244 v7 M138 244 v8 M144 244 v7" stroke="#dcbf9c" stroke-width="1.2" stroke-linecap="round"/>
  </g>
</g>
<g class="head">
  <g class="ear-l">
    <path d="M70 88 C 63 62, 61 40, 66 20 C 82 28, 98 44, 106 60 Z" fill="url(#furH)" stroke="#dcbf9c" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M75 78 C 71 60, 70 46, 72 33 C 82 41, 92 51, 97 61 Z" fill="url(#earIn)"/>
    <path d="M78 66 l-6 -8 M81 62 l-3 -10 M84 64 l1 -9" stroke="#fffaf3" stroke-width="1.3" stroke-linecap="round"/>
  </g>
  <g class="ear-r">
    <path d="M170 88 C 177 62, 179 40, 174 20 C 158 28, 142 44, 134 60 Z" fill="url(#furH)" stroke="#dcbf9c" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M165 78 C 169 60, 170 46, 168 33 C 158 41, 148 51, 143 61 Z" fill="url(#earIn)"/>
    <path d="M162 66 l6 -8 M159 62 l3 -10 M156 64 l-1 -9" stroke="#fffaf3" stroke-width="1.3" stroke-linecap="round"/>
  </g>
  <path d="M64 116 L50 123 L62 128 L52 137 L70 137 Z" fill="#f2dcc0"/>
  <path d="M176 116 L190 123 L178 128 L188 137 L170 137 Z" fill="#f2dcc0"/>
  <path d="M60 112 C 56 74, 84 54, 120 54 C 156 54, 184 74, 180 112 C 182 126, 176 138, 166 146 C 150 158, 90 158, 74 146 C 64 138, 58 126, 60 112 Z" fill="url(#furH)" stroke="#dcbf9c" stroke-width="1.2"/>
  <path d="M120 57 C 116 66, 116 75, 120 84 C 124 75, 124 66, 120 57 Z" fill="#cf9d6c" opacity=".55"/>
  <path d="M106 60 C 103 66, 105 73, 110 79 C 110 71, 109 65, 106 60 Z" fill="#cf9d6c" opacity=".45"/>
  <path d="M134 60 C 137 66, 135 73, 130 79 C 130 71, 131 65, 134 60 Z" fill="#cf9d6c" opacity=".45"/>
  <path d="M64 100 l10 1 M63 108 l9 -1" stroke="#cf9d6c" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>
  <path d="M176 100 l-10 1 M177 108 l-9 -1" stroke="#cf9d6c" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>
  <g class="eyes">
    <g class="lid">
      <path d="M78 104 Q 92 86 109 101 Q 95 115 78 104 Z" fill="#fbf6e6"/>
      <g clip-path="url(#clipL)"><g class="iris-l">
        <circle cx="93" cy="100" r="11.5" fill="url(#iris)"/>
        <ellipse class="pupil" cx="93" cy="100" rx="2.6" ry="8.5" fill="#1b140f"/>
        <circle cx="97.5" cy="95.5" r="2.4" fill="#fff" opacity=".95"/><circle cx="89" cy="104" r="1.1" fill="#fff" opacity=".7"/>
      </g></g>
      <path d="M78 104 Q 92 86 109 101 Q 95 115 78 104 Z" fill="none" stroke="#4a3626" stroke-width="1.8" stroke-linejoin="round"/>
    </g>
    <g class="lid">
      <path d="M162 104 Q 148 86 131 101 Q 145 115 162 104 Z" fill="#fbf6e6"/>
      <g clip-path="url(#clipR)"><g class="iris-r">
        <circle cx="147" cy="100" r="11.5" fill="url(#iris)"/>
        <ellipse class="pupil" cx="147" cy="100" rx="2.6" ry="8.5" fill="#1b140f"/>
        <circle cx="151.5" cy="95.5" r="2.4" fill="#fff" opacity=".95"/><circle cx="143" cy="104" r="1.1" fill="#fff" opacity=".7"/>
      </g></g>
      <path d="M162 104 Q 148 86 131 101 Q 145 115 162 104 Z" fill="none" stroke="#4a3626" stroke-width="1.8" stroke-linejoin="round"/>
    </g>
  </g>
  <g class="happy" fill="none" stroke="#4a3626" stroke-width="2.4" stroke-linecap="round">
    <path d="M80 103 Q 93 93 107 102"/><path d="M160 103 Q 147 93 133 102"/>
  </g>
  <ellipse cx="76" cy="120" rx="9" ry="5" fill="#f2b8ac" opacity=".35"/>
  <ellipse cx="164" cy="120" rx="9" ry="5" fill="#f2b8ac" opacity=".35"/>
  <ellipse cx="109" cy="127" rx="13" ry="9.5" fill="#fffdf9"/>
  <ellipse cx="131" cy="127" rx="13" ry="9.5" fill="#fffdf9"/>
  <path d="M113 115 L127 115 Q 128 119 120 124 Q 112 119 113 115 Z" fill="url(#noseG)"/>
  <path d="M120 124 L120 128 M120 128 Q 116 134 110 131 M120 128 Q 124 134 130 131" fill="none" stroke="#6b4f3c" stroke-width="1.5" stroke-linecap="round"/>
  <g fill="#c9a07a" opacity=".6"><circle cx="104" cy="124" r="1"/><circle cx="101" cy="128" r="1"/><circle cx="105" cy="130" r="1"/><circle cx="136" cy="124" r="1"/><circle cx="139" cy="128" r="1"/><circle cx="135" cy="130" r="1"/></g>
  <g fill="none" stroke="#bda48a" stroke-width=".9" stroke-linecap="round" opacity=".85">
    <path d="M100 125 Q 78 119 50 118"/><path d="M100 129 Q 76 128 48 132"/><path d="M101 132 Q 80 136 56 145"/>
    <path d="M140 125 Q 162 119 190 118"/><path d="M140 129 Q 164 128 192 132"/><path d="M139 132 Q 160 136 184 145"/>
  </g>
  <path d="M84 150 Q 120 168 156 150" fill="none" stroke="#b5574b" stroke-width="6" stroke-linecap="round"/>
  <circle cx="120" cy="164" r="6.5" fill="#e0b56e" stroke="#b98f4a" stroke-width="1"/>
  <path d="M116 165 h8" stroke="#9a7438" stroke-width="1.2"/>
</g>
</svg>`;
  const cat = $('.cat'); cat.innerHTML = CAT_SVG;
  const csvg = cat.querySelector('svg');
  const irisL = cat.querySelector('.iris-l'), irisR = cat.querySelector('.iris-r');
  const pupils = [...cat.querySelectorAll('.pupil')];
  const earL = cat.querySelector('.ear-l'), earR = cat.querySelector('.ear-r'), pawR = cat.querySelector('.paw-r');
  const laser = $('#laser');
  let laserOn = false, lastLook = 0;

  function lookAt(x, y) {
    const r = csvg.getBoundingClientRect(), k = r.width / 240;
    [[irisL, 93], [irisR, 147]].forEach(([el, cx]) => {
      const ex = r.left + cx * k, ey = r.top + 100 * k;
      const dx = x - ex, dy = y - ey, d = Math.hypot(dx, dy) || 1, m = Math.min(4.5, d / 25);
      el.setAttribute('transform', `translate(${(dx / d * m).toFixed(2)} ${(dy / d * m * .7).toFixed(2)})`);
    });
  }
  function dilate(big) { pupils.forEach(p => { p.style.rx = big ? '6.5px' : '2.6px'; p.style.ry = big ? '9.5px' : '8.5px'; }); }
  // idle: look around on its own
  setInterval(() => {
    if (current && current.id === 's-cat' && Date.now() - lastLook > 2500) {
      const r = csvg.getBoundingClientRect();
      lookAt(r.left + r.width * (Math.random() * 1.6 - .3), r.top + r.height * (Math.random() * .8));
    }
  }, 1800);

  const heart = (x, y) => {
    const h = document.createElement('span'); h.className = 'heart';
    h.textContent = ['🤍', '🤎', '♡'][(Math.random() * 3) | 0];
    h.style.left = x + 'px'; h.style.top = y + 'px'; h.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px');
    document.body.append(h); setTimeout(() => h.remove(), 1400);
  };
  const MEOWS = ['мяу', 'мрр?', 'мур~', 'мяу!', 'мрряу'];
  const bubble = text => {
    const m = document.createElement('span'); m.className = 'meow'; m.textContent = text;
    const r = cat.getBoundingClientRect();
    m.style.left = (r.left + r.width * (.25 + Math.random() * .4)) + 'px'; m.style.top = (r.top) + 'px';
    document.body.append(m); setTimeout(() => m.remove(), 1200);
  };

  // wishes order: shuffle all but the last
  const order = WISHES.map((_, i) => i); const lastW = order.pop();
  for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  order.push(lastW);
  let wi = 0;
  function nextWish() {
    chirp(.9 + Math.random() * .3); bubble(MEOWS[(Math.random() * MEOWS.length) | 0]);
    cat.classList.add('tilt'); setTimeout(() => cat.classList.remove('tilt'), 600);
    if (wi >= WISHES.length) { burst(40, .5, .5); return; }
    const card = $('.wish');
    card.classList.remove('hidden', 'pop'); void card.offsetWidth; card.classList.add('pop');
    card.querySelector('.n').textContent = `пожелание ${wi + 1} из ${WISHES.length}`;
    card.querySelector('p').textContent = WISHES[order[wi]];
    wi++;
    if (wi === WISHES.length) { $('#cat-sub').textContent = 'Все 19 — твои. Кот доволен.'; burst(90, .5, .55); }
    if (wi >= 3) $('#to-letter').classList.remove('hidden');
  }
  function twitch(ear) { ear.classList.remove('twitch'); void ear.getBBox(); ear.classList.add('twitch'); setTimeout(() => ear.classList.remove('twitch'), 500); chirp(1.3); }

  // pointer: tap = wish, stroke = purr, ears = twitch
  let down = null, moved = 0, purring = false, purrT;
  cat.addEventListener('pointerdown', e => {
    if (laserOn) return;
    down = { x: e.clientX, y: e.clientY, t: Date.now(), target: e.target }; moved = 0;
    try { cat.setPointerCapture(e.pointerId); } catch (_) {}
  });
  cat.addEventListener('pointermove', e => {
    if (!down || laserOn) return;
    moved += Math.hypot(e.movementX || 0, e.movementY || 0);
    if (moved > 50 && !purring) {
      purring = true; cat.classList.add('purring'); purrStart();
      $('#cat-sub').textContent = 'Мррр… гладь ещё 🤍';
    }
    if (purring) {
      clearTimeout(purrT);
      if (Math.random() < .12) heart(e.clientX, e.clientY - 20);
      if (navigator.vibrate && Math.random() < .2) try { navigator.vibrate(15); } catch (_) {}
    }
  });
  const release = () => {
    if (!down) return;
    const wasTap = !purring && moved < 14;
    const tgt = down.target; down = null;
    if (wasTap) {
      if (tgt.closest && tgt.closest('.ear-l')) twitch(earL);
      else if (tgt.closest && tgt.closest('.ear-r')) twitch(earR);
      else nextWish();
    }
    if (purring) purrT = setTimeout(() => { purring = false; cat.classList.remove('purring'); purrStop(); }, 900);
  };
  cat.addEventListener('pointerup', release);
  cat.addEventListener('pointercancel', release);

  // laser pointer mode
  let swipeAt = 0;
  document.addEventListener('pointermove', e => {
    if (!current || current.id !== 's-cat') return;
    lastLook = Date.now();
    lookAt(e.clientX, e.clientY);
    if (!laserOn) return;
    laser.style.left = e.clientX + 'px'; laser.style.top = e.clientY + 'px'; laser.classList.add('on');
    const r = cat.getBoundingClientRect();
    const near = e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top + r.height * .55 && e.clientY < r.bottom + 60;
    if (near && Date.now() - swipeAt > 700) {
      swipeAt = Date.now(); pawR.classList.remove('swipe'); void pawR.getBBox(); pawR.classList.add('swipe');
      if (Math.random() < .5) bubble('!');
    }
  });
  document.addEventListener('pointerdown', e => {
    if (!laserOn) return;
    laser.style.left = e.clientX + 'px'; laser.style.top = e.clientY + 'px'; laser.classList.add('on');
  });
  $('#laser-btn').onclick = () => {
    laserOn = !laserOn;
    $('#laser-btn').classList.toggle('active', laserOn);
    $('#laser-btn').textContent = laserOn ? '✕ выключить лазер' : '🔴 лазерная указка';
    cat.classList.toggle('excited', laserOn); dilate(laserOn);
    $('#s-cat').style.touchAction = laserOn ? 'none' : '';
    $('#cat-sub').innerHTML = laserOn ? 'Води пальцем по экрану — кот охотится.<br>Подведи точку к его лапам 🐾' : 'Нажми на кота — пожелание.<br>Проведи по нему пальцем — замурчит.';
    if (!laserOn) laser.classList.remove('on');
  };
  $('#to-letter').onclick = () => { if (laserOn) $('#laser-btn').click(); go('#s-letter'); };
  // 5. letter
  (function buildLetter() {
    const l = $('.letter');
    for (const t of LETTER[V]) { const p = document.createElement('p'); p.textContent = t; l.append(p); }
    if (FROM) { const p = document.createElement('p'); p.className = 'sign'; p.textContent = '— ' + FROM; l.append(p); }
  })();
  ENTER['#s-letter'] = async () => {
    await wait(700);
    for (const p of document.querySelectorAll('.letter p')) { p.classList.add('show'); await wait(1300); }
    burst(80, .5, .2);
    $('.end').classList.remove('hidden');
  };
  $('#again').onclick = () => location.reload();

  go('#s-intro');
})();
