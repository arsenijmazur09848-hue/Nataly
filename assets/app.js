(() => {
  const V = window.VARIANT || 'friend';
  const FROM = window.FROM || '';
  const ASSETS = new URL('.', document.currentScript.src);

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
    if (current) { current.classList.remove('on'); current.inert = true; }
    current = $(id);
    current.inert = false; current.classList.add('on');
    const fn = ENTER[id];
    if (fn) fn();
  }


  /* ================= audio (all synthesized, original) ================= */
  const AU = { ctx: null, hooks: {}, muted: false };
  const themeData = window.NATALY_THEME ? fetch(window.NATALY_THEME).then(r => { if (!r.ok) throw Error('Theme unavailable'); return r.arrayBuffer(); }).catch(() => null) : Promise.resolve(null);
  const purrData = fetch(new URL('audio/purr.mp3', ASSETS)).then(r => { if (!r.ok) throw Error('Purr unavailable'); return r.arrayBuffer(); }).catch(() => null);
  let themeBuffer = null, themeSource = null, themeGain = null, suspenseTimer = null, themeReady = Promise.resolve(), purrBuffer = null;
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
    ctx.resume().catch(() => {});
    themeReady = themeData.then(data => data && ctx.decodeAudioData(data)).then(buffer => { themeBuffer = buffer; }).catch(() => {});
    purrData.then(data => data && ctx.decodeAudioData(data)).then(buffer => { purrBuffer = buffer; }).catch(() => {});
    $('#mute').classList.remove('hidden');
  }
  const T = () => AU.ctx.currentTime;
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  function musicLevel(v, t = 2) {
    if (!AU.ctx) return; const g = themeSource && themeGain ? themeGain.gain : AU.music.gain;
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
  // Original retro-synth cue, deliberately not a reconstruction of any series theme.
  function suspenseNote(m, dur, level, bass = false) {
    if (!AU.ctx) return;
    const ctx = AU.ctx, t = T(), o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = bass ? 'triangle' : 'sawtooth'; o.frequency.value = N(m);
    f.type = 'lowpass'; f.frequency.setValueAtTime(bass ? 410 : 1500, t); f.frequency.exponentialRampToValueAtTime(bass ? 105 : 380, t + dur); f.Q.value = 2.8;
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(level,t+.026); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(f); f.connect(g); g.connect(AU.bus); o.start(t); o.stop(t+dur+.02);
  }
  function startLightsMusic() {
    if (!AU.ctx) return;
    if (themeBuffer) {
      themeSource = AU.ctx.createBufferSource(); themeSource.buffer = themeBuffer;
      themeGain = AU.ctx.createGain(); themeGain.gain.value = .65;
      themeSource.connect(themeGain); themeGain.connect(AU.out);
      themeSource.loop = true; themeSource.start(T());
      return;
    }
    musicLevel(.7,.12);
    const chords = [[45,52,55,60,62,64],[41,48,53,57,60,64],[47,50,54,57,62,66],[40,47,52,55,59,62]];
    const phrase = [0,2,4,1,5,3,2,4,1,3,5,2]; let step = 0;
    const tick = () => {
      const ch = chords[Math.floor(step/12)%chords.length];
      if (step%6 === 0) suspenseNote(ch[0]-12,.85,.27,true);
      suspenseNote(ch[phrase[step%12]]+12,.35,.095);
      if (step%12 === 0) pad([ch[0],ch[2],ch[3]],3.1);
      step++;
    };
    tick(); suspenseTimer = setInterval(tick, 260);
  }
  function finishLightsMusic() {
    if (suspenseTimer) { clearInterval(suspenseTimer); suspenseTimer = null; }
    if (themeSource) { musicLevel(.27, 1.8); return; }
    musicLevel(.27, 1.8); startAmbient();
  }
  function letterMusic() {
    if (themeSource) {
      const src = themeSource; themeSource = null;
      themeGain.gain.setTargetAtTime(0,T(),.5); setTimeout(() => { try { src.stop(); } catch (_) {} },2300);
    }
    startAmbient(); musicLevel(.24,2.1);
  }
  // Real recorded cat (Bertie), processed to reduce room noise, played as a soft loop.
  let purr = null;
  function purrStart() {
    if (!AU.ctx || purr || !purrBuffer) return;
    const ctx = AU.ctx, t = T(), src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = purrBuffer; src.loop = true; src.loopStart = .12; src.loopEnd = Math.max(.2,purrBuffer.duration-.12);
    gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(.8,t+.25);
    src.connect(gain); gain.connect(AU.out); src.start(t,.12);
    purr={src,gain}; musicLevel(.075,.35);
  }
  function purrStop() {
    if (!purr) return;
    const p=purr; purr=null; const t=T();
    p.gain.gain.cancelScheduledValues(t); p.gain.gain.setValueAtTime(p.gain.gain.value,t);
    p.gain.gain.linearRampToValueAtTime(0,t+.4); p.src.stop(t+.45); musicLevel(.27,.7);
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
    AU.muted = !AU.muted; $('#mute').textContent = AU.muted ? '×' : '♪';
    $('#mute').setAttribute('aria-pressed', String(AU.muted)); $('#mute').setAttribute('aria-label', AU.muted ? 'Включить звук' : 'Выключить звук');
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

  $('#env').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#env').click(); } });

  // 2. garland
  const ROWS = ['С ДНЁМ', 'РОЖДЕНИЯ,', 'НАТАЛИ!'];
  const BULB = ['#ff352e', '#ffb348', '#5ca9ff', '#ff5443', '#8fdb80'];
  document.querySelectorAll('.festive-wire').forEach(w => { for (let i=0;i<15;i++) { const b=document.createElement('span'); b.style.setProperty('--c',BULB[i%BULB.length]); b.style.setProperty('--i',i); w.append(b); } });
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
  // The downloaded photographs are all included under assets/photos/.
  const PHOTOS = [1,2,3,4,5,6,7,8].map(i => new URL(`photos/${i}.jpg`, ASSETS).href);
  PHOTOS.forEach(src => { const im = new Image(); im.src = src; });
  let slideI = 0, slideTimer = null;
  function nextSlide() {
    const box = $('.slides'), im = document.createElement('img');
    im.alt = ''; im.src = PHOTOS[slideI++ % PHOTOS.length]; box.append(im);
    requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('show')));
    [...box.children].slice(0,-1).forEach(o => { o.classList.remove('show'); setTimeout(() => o.remove(), 1600); });
  }
  ENTER['#s-lights'] = async () => {
    const bulbs = [...document.querySelectorAll('.bulb')];
    const flash = (b, ms = 260) => { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), ms); };
    await wait(650);
    if (window.NATALY_THEME && AU.ctx && !themeBuffer) await Promise.race([themeReady,wait(2500)]);
    // Playback and the first visibly lit letter begin within the same JS tick.
    startLightsMusic();
    $('#s-lights').classList.add('ignited');
    nextSlide(); slideTimer = setInterval(nextSlide, 3400);
    for (let k=0;k<bulbs.length;k++) {
      bulbs[k].classList.add('on'); flash(bulbs[k],300);
      await wait(k===4 || k===13 ? 450 : 210);
    }
    await wait(700);
    // A single short dip in light intensity, then a steady glow.
    $('#s-lights').classList.add('signal-dip'); await wait(600);
    $('#s-lights').classList.remove('signal-dip');
    bulbs.forEach((b,i) => setTimeout(()=>flash(b,300),i*30));
    $('#lights-sub').classList.remove('hidden');
    await wait(450); $('#to-cake').classList.remove('hidden');
  };
  $('#to-cake').onclick = () => { clearInterval(slideTimer); finishLightsMusic(); go('#s-cake'); };

  // 3. cake
  const candles = [];
  (function buildCake() {
    const cake = $('.cake');
    // Two staggered rows anchored to the cake's photographed top.
    const rows = [{ n: 10, top: 23, x0: 20, dx: 6.67 }, { n: 9, top: 35, x0: 23.33, dx: 6.67 }];
    for (const r of rows) for (let i = 0; i < r.n; i++) {
      const c = document.createElement('button');
      c.className = 'candle'; c.setAttribute('aria-label', `Задуть свечу ${candles.length + 1}`);
      c.style.left = (r.x0 + i * r.dx) + '%'; c.style.top = r.top + '%'; c.style.setProperty('--i',candles.length);
      c.innerHTML = '<span class="smoke"></span><span class="stick"></span><span class="flame"></span>';
      c.addEventListener('click', () => blowOut(c));
      cake.append(c); candles.push(c);
    }
  })();
  let lit = 19, done = false;
  function updCounter() {
    $('.counter').textContent = lit > 0 ? `горит свечей: ${lit}` : '';
  }
  function blowOut(c) {
    if (c.classList.contains('out') || done) return;
    c.classList.add('out'); c.setAttribute('aria-pressed','true'); c.disabled = true; lit--; updCounter();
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
    btn.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (done || current.id !== 's-cake') { stream.getTracks().forEach(t => t.stop()); return; }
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
  const cat = $('.cat'), laser = $('#laser');
  let laserOn = false;
  function lookAt(x, y) {
    const r = cat.getBoundingClientRect();
    const dx = (x - (r.left+r.width/2))/Math.max(r.width,1);
    cat.style.setProperty('--look', Math.max(-7, Math.min(7, dx*7)) + 'deg');
  }
  function dilate(big) { cat.classList.toggle('excited',big); }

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
  cat.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextWish(); } });

  // pointer: tap = wish, stroke = purr
  let down = null, moved = 0, purring = false, purrT;
  cat.addEventListener('pointerdown', e => {
    if (laserOn) return;
    down = { x: e.clientX, y: e.clientY, t: Date.now(), lastX: e.clientX, lastY: e.clientY }; moved = 0;
    try { cat.setPointerCapture(e.pointerId); } catch (_) {}
  });
  cat.addEventListener('pointermove', e => {
    if (!down || laserOn) return;
    moved += Math.hypot(e.clientX-down.lastX,e.clientY-down.lastY); down.lastX=e.clientX; down.lastY=e.clientY;
    if (moved > 50 && !purring) {
      purring = true; cat.classList.add('purring'); purrStart();
      $('#cat-sub').textContent = 'Мррр… гладь ещё 🤍';
    }
    if (purring) {
      if (!purr) purrStart();
      clearTimeout(purrT);
      if (Math.random() < .12) heart(e.clientX, e.clientY - 20);
      if (navigator.vibrate && Math.random() < .2) try { navigator.vibrate(15); } catch (_) {}
    }
  });
  const release = () => {
    if (!down) return;
    const wasTap = !purring && moved < 14;
    down = null;
    if (wasTap) nextWish();
    if (purring) purrT = setTimeout(() => { purring = false; cat.classList.remove('purring'); purrStop(); }, 900);
  };
  cat.addEventListener('pointerup', release);
  cat.addEventListener('pointercancel', () => { down=null; if (purring) { purring=false; cat.classList.remove('purring'); purrStop(); } });

  // laser pointer mode
  let swipeAt = 0;
  document.addEventListener('pointermove', e => {
    if (!current || current.id !== 's-cat') return;
    lookAt(e.clientX, e.clientY);
    if (!laserOn) return;
    laser.style.left = e.clientX + 'px'; laser.style.top = e.clientY + 'px'; laser.classList.add('on');
    const r = cat.getBoundingClientRect();
    const near = e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top + r.height * .55 && e.clientY < r.bottom + 60;
    if (near && Date.now() - swipeAt > 700) {
      swipeAt = Date.now(); cat.classList.remove('swipe'); void cat.offsetWidth; cat.classList.add('swipe'); setTimeout(()=>cat.classList.remove('swipe'),550);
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
  $('#to-letter').onclick = () => { if (laserOn) $('#laser-btn').click(); clearTimeout(purrT); purring=false; purrStop(); cat.classList.remove('purring'); go('#s-letter'); };
  // 5. letter
  (function buildLetter() {
    const l = $('.letter');
    for (const t of LETTER[V]) { const p = document.createElement('p'); p.textContent = t; l.append(p); }
    if (FROM) { const p = document.createElement('p'); p.className = 'sign'; p.textContent = '— ' + FROM; l.append(p); }
  })();
  ENTER['#s-letter'] = async () => {
    letterMusic();
    await wait(700);
    for (const p of document.querySelectorAll('.letter p')) { p.classList.add('show'); await wait(1300); }
    burst(80, .5, .2);
    $('.end').classList.remove('hidden');
  };
  $('#again').onclick = () => location.reload();

  document.querySelectorAll('.scene').forEach(s=>s.inert=true);
  go('#s-intro');
})();
