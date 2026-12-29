/* =========================================================
   EFECTE 2D: scântei și artificii, harta din puncte, fațada din Napoli, orașul
   ========================================================= */
const FX = (() => {
  const cv = document.getElementById('fx'), g = cv.getContext('2d'); let W, H, P = [], R = [], live = false, show = 0, nextR = 0;
  const COL = ['255,196,140', '255,226,170', '255,255,245', '232,128,74', '120,214,170', '240,90,80'];
  function resize() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  const add = (x, y, vx, vy, life, c, s, gr, dr) => { if (P.length < 1400) P.push({ x, y, vx, vy, l: life, m: life, c, s, gr, dr, px: x, py: y }); };
  function sparks(x, y, n = 40, v = 9) { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), s = v * (.25 + Math.random()); add(x, y, Math.cos(a) * s, Math.sin(a) * s, 28 + Math.random() * 38, COL[Math.random() * 3 | 0], 1.5 + Math.random() * 1.3, .26, .985); } }
  function burst(x, y) {
    const c = COL[Math.random() * COL.length | 0], c2 = COL[Math.random() * COL.length | 0], n = 90, v = (H / 130) * (.75 + Math.random() * .5), ring = Math.random() < .35;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .05, s = ring ? v * (.95 + Math.random() * .1) : v * Math.sqrt(Math.random()); add(x, y, Math.cos(a) * s, Math.sin(a) * s, 60 + Math.random() * 46, i % 4 ? c : c2, 1.7, .045, .968); }
  }
  function rocket() { R.push({ x: W * (.24 + Math.random() * .72), y: H * .92, vy: -H / 62 * (.85 + Math.random() * .3), t: H * (.10 + Math.random() * .30) }); }
  let clean = true;
  function frame(dt) {
    if (!P.length && !R.length && !show) { if (!clean) { g.clearRect(0, 0, W, H); clean = true; } return; } clean = false;
    const k = Math.min(2.2, dt * 60); g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${1 - Math.pow(.80, k)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (show && (nextR -= dt) < 0) { rocket(); nextR = (show > .5 ? .22 : .95) + Math.random() * (show > .5 ? .5 : 1.2); }
    R = R.filter(r => { const y0 = r.y; r.y += r.vy * k; r.vy *= Math.pow(.992, k); g.strokeStyle = 'rgba(255,220,170,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(r.x, y0); g.lineTo(r.x, r.y); g.stroke(); if (r.y < r.t) { burst(r.x, r.y); return false; } return true; });
    P = P.filter(p => { p.px = p.x; p.py = p.y; p.vx *= Math.pow(p.dr, k); p.vy = p.vy * Math.pow(p.dr, k) + p.gr * k; p.x += p.vx * k; p.y += p.vy * k; p.l -= k; const a = Math.max(0, p.l / p.m); g.strokeStyle = `rgba(${p.c},${Math.min(1, a * 1.5)})`; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke(); return p.l > 0; });
  }
  return { resize, frame, sparks, burst, set show(v) { if (v && !show) nextR = 0; show = v; } };
})();

/* Harta: aceleași puncte formează întâi fundul oalei, apoi Italia. Pentru fiecare statistică se aprinde partea ei. */
const Harta = (() => {
  const cv = document.getElementById('harta'), g = cv.getContext('2d'); let W, H, D, sp = {}, drawn = false;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = HARTA.puncte.length;
  const pts = HARTA.puncte.map(([x, y, la], i) => ({ x: x / HARTA.w - .5, y: y / HARTA.h - .5, la, r: 0, v: 0, d: rnd() * .35 }));
  // aprindere: ordine amestecată, dar exact proporțională
  { const o = pts.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } o.forEach((id, k) => pts[id].r = (k + .5) / N); }
  // discul de pornire: spirală de floarea-soarelui, punctele de sus rămân sus
  const disc = pts.map((_, i) => { const r = Math.sqrt((i + .5) / N), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; }).sort((a, b) => a[1] - b[1]);
  pts.map((p, i) => [p.y, i]).sort((a, b) => a[0] - b[0]).forEach(([, i], k) => { pts[i].dx = disc[k][0]; pts[i].dy = disc[k][1]; });
  function sprite(r, a) { const c = document.createElement('canvas'), s = Math.ceil(r * 2 + 2); c.width = c.height = s; const q = c.getContext('2d'), m = s / 2, G = q.createRadialGradient(m - r * .3, m - r * .35, r * .05, m, m, r); a.forEach(([o, k]) => G.addColorStop(o, k)); q.fillStyle = G; q.beginPath(); q.arc(m, m, r, 0, 7); q.fill(); return c; }
  function resize() { D = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; sp = {}; }
  function draw(s, port) {
    if (s.ma < .005) { if (drawn) { g.clearRect(0, 0, cv.width, cv.height); drawn = false; } return; } drawn = true;
    const lo = port && s.mn > .5, h = (lo ? .27 : port ? .44 : s.ms) * H, w = h * HARTA.w / HARTA.h, cx = (lo ? .46 : port ? .5 : s.mx) * W, cy = (lo ? .48 : port ? .30 : s.my) * H, R = .30 * H * (port ? .5 : 1), rr = w * .0118;
    const k = Math.round(rr * D * 10) / 10; if (sp.k !== k) sp = { k, on: sprite(k, [[0, '#ffe9d4'], [.35, '#f0a670'], [.8, '#b9602c'], [1, '#7c3512']]), off: sprite(k, [[0, '#5f8b7d'], [.6, '#3a6154'], [1, '#244539']]) };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = 1;
    const S = sp.on.width, one = (c, x, y, a, z) => { g.globalAlpha = a; const q = S * z; g.drawImage(c, x * D - q / 2, y * D - q / 2, q, q); };
    for (const p of pts) {
      const m = Math.min(1, Math.max(0, s.mm * 1.35 - p.d)), e = m * m * (3 - 2 * m), swirl = Math.sin(e * Math.PI) * .10;
      const x = cx + (p.dx * R) * (1 - e) + p.x * w * e + p.dy * swirl * H, y = cy + (p.dy * R) * (1 - e) + p.y * h * e - p.dx * swirl * H;
      const t = p.r < s.ml || (s.mn > .5 && p.la >= 43.6) || s.mm < .5 ? 1 : 0; p.v += (t - p.v) * .09;
      if (p.v < .99) one(sp.off, x, y, s.ma, 1); if (p.v > .01) one(sp.on, x, y, s.ma * p.v, 1 + .25 * Math.sin(p.v * Math.PI));
    }
    if (s.mr > .01) {
      const P = ([x, y]) => [(cx + (x / HARTA.w - .5) * w) * D, (cy + (y / HARTA.h - .5) * h) * D], a = P(HARTA.orase.Brasov), b = P(HARTA.orase.Milano), c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - h * .20 * D], n = 60;
      a[0] = Math.min(a[0], (W - (port ? 46 : 74)) * D);
      g.globalAlpha = s.ma; g.strokeStyle = '#ffe0c0'; g.lineWidth = 2 * D; g.beginPath(); for (let i = 0; i <= n * s.mr; i++) { const t = i / n, u = 1 - t; g[i ? 'lineTo' : 'moveTo'](u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]); } g.stroke();
      const f = Math.max(13, H * .021) * D; g.font = `550 ${f}px "Work Sans",sans-serif`; g.textBaseline = 'middle';
      const L = { Brasov: ['Brașov', 'c'], Milano: ['Milano', 'l'], Torino: ['Torino', 'l'], Bologna: ['Bologna', 'r'], Florenta: ['Florența', 'r'] };
      Object.entries(L).forEach(([q, [nm, al]], i) => { const v = i ? Math.min(1, Math.max(0, (s.mr - .72) * 6 - i * .15)) : 1; if (v <= 0 || (lo && i > 1)) return; const [x, y] = q === 'Brasov' ? a : P(HARTA.orase[q]); g.globalAlpha = s.ma * v; g.fillStyle = '#081713'; g.beginPath(); g.arc(x, y, 8.5 * D, 0, 7); g.fill(); g.fillStyle = '#fff3e4'; g.beginPath(); g.arc(x, y, 5 * D, 0, 7); g.fill();
        const tw = g.measureText(nm).width, tx = al === 'c' ? x - tw / 2 : al === 'l' ? x - tw - 16 * D : x + 16 * D, ty = al === 'c' ? y + 24 * D : y; g.fillStyle = 'rgba(8,23,19,.82)'; g.fillRect(tx - 6 * D, ty - f * .72, tw + 12 * D, f * 1.44); g.fillStyle = '#fff3e4'; g.fillText(nm, tx, ty); });
    }
    g.globalAlpha = 1;
  }
  return { resize, draw };
})();

/* Desene SVG generate */
const Desen = (() => {
  const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
  let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  /* fațada: 1000 x 3600 unități; fereastra de sus din mijloc e locul de unde cade oala */
  function fatada() {
    const H = 3600, wall = '#4a3346', lit = '#ffc56b'; let s = '';
    s += R(0, 60, 1000, H - 60, 'url(#zid)');
    for (let i = 0; i < 260; i++) s += R(rnd() * 960, 120 + rnd() * 3200, 20 + rnd() * 90, 3 + rnd() * 5, rnd() < .5 ? '#2b1d31' : '#66495c', `opacity="${(.10 + rnd() * .22).toFixed(2)}"`);
    s += R(-20, 40, 1040, 46, '#7c6073') + R(-20, 86, 1040, 14, '#241828'); for (let i = 0; i < 25; i++) s += R(i * 42, 100, 20, 26, '#7c6073');
    const on = { '0-1': 1, '1-0': 1, '2-2': 1, '3-1': 1, '3-0': 1 };
    [420, 1060, 1700, 2340].forEach((cy, f) => {
      s += R(-10, cy + 300, 1020, 22, '#6d5366') + R(-10, cy + 322, 1020, 8, '#241828');
      [180, 500, 820].forEach((cx, c) => {
        const L = on[f + '-' + c], big = !f && c === 1, w = big ? 210 : 150, h = big ? 330 : 270, x = cx - w / 2, y = cy - h / 2;
        if (L) s += `<ellipse cx="${cx}" cy="${cy}" rx="${w * 1.9}" ry="${h * 1.15}" fill="url(#lum)"/>`;
        s += R(x - 14, y - 16, w + 28, h + 32, '#8a6e80') + R(x, y, w, h, L ? 'url(#cam)' : '#150f20');
        if (L && !big) s += R(cx - 4, y, 8, h, '#6a4a2c') + R(x, cy - 24, w, 7, '#6a4a2c') + (c ? '' : `<path d="M${cx - 34} ${y + h}v-70q0-34 24-44q-14-10-14-28a22 22 0 0144 0q0 18-14 28q24 10 24 44v70z" fill="#3a2016"/>`);
        if (!L) s += R(cx - 3, y, 6, h, '#3a2c40') + R(x, cy - 24, w, 6, '#3a2c40');
        const sw = w / 2 + 6, open = L || rnd() < .5, sl = (sx, ww) => { let q = R(sx, y - 6, ww, h + 12, '#1d4639'); for (let k = 0; k < 16; k++) q += R(sx + 6, y + 6 + k * (h / 16), ww - 12, h / 34, '#2f6655'); return q; };
        s += open ? sl(x - 14 - sw * .82, sw * .8) + sl(x + w + 16, sw * .8) : sl(x, w / 2 - 2) + sl(x + w / 2 + 2, w / 2 - 2);
        s += R(x - 26, y + h + 14, w + 52, 20, '#a58a9a') + R(x - 26, y + h + 34, w + 52, 7, '#241828');
        if ((f + c) % 3 === 1 && !big) { let b = R(x - 50, y + h + 6, w + 100, 10, '#0d0a14') + R(x - 50, y + h - 96, w + 100, 8, '#0d0a14'); for (let k = 0; k <= 14; k++) b += R(x - 50 + k * (w + 96) / 14, y + h - 92, 5, 100, '#0d0a14'); s += b + R(x - 62, y + h + 14, w + 124, 22, '#8a6e80'); }
      });
    });
    // rufe la uscat
    const line = (y, a, b) => { s += `<path d="M${a} ${y}Q${(a + b) / 2} ${y + 50} ${b} ${y}" stroke="#c9b6c2" stroke-width="3" fill="none"/>`; const col = ['#d9d3d6', '#a8492f', '#c9b6c2', '#3f6e60', '#d8a45e']; for (let k = 1; k < 7; k++) { const t = k / 7, x = a + (b - a) * t, yy = y + 100 * t * (1 - t), ww = 54 + (k % 3) * 14, hh = 84 + (k * 37 % 50); s += `<path d="M${x - ww / 2} ${yy}h${ww}l4 ${hh}q-${ww / 2} 12 -${ww + 8} 0z" fill="${col[k % 5]}" opacity=".72"/>`; } };
    line(1420, 20, 700); line(2060, 330, 990);
    // parter: arcadă, felinar, caldarâm
    s += R(0, 2700, 1000, 26, '#8a6e80') + `<path d="M330 3330V3010a170 170 0 01340 0V3330z" fill="#8a6e80"/><path d="M356 3330V3010a144 144 0 01288 0V3330z" fill="#130d1c"/><path d="M500 2866V3330" stroke="#33253c" stroke-width="7"/>`;
    s += `<ellipse cx="835" cy="2960" rx="330" ry="400" fill="url(#lum)"/><path d="M940 2850h-70q-35 0-35 36" stroke="#0d0a14" stroke-width="10" fill="none"/><path d="M806 2886h58l10 96h-78z" fill="#ffdc92" stroke="#0d0a14" stroke-width="7"/>`;
    s += R(0, 3330, 1000, 270, '#1b1424') + R(0, 3326, 1000, 14, '#5d4759'); for (let r = 0; r < 6; r++) for (let k = -1; k < 15 - r; k++) { const w = 1000 / (13.5 - r); s += `<rect x="${(k * w + (r % 2) * w / 2 + 4).toFixed(0)}" y="${3344 + r * r * 5 + r * 24}" width="${(w - 8).toFixed(0)}" height="${20 + r * 9}" rx="10" fill="${rnd() < .5 ? '#33273e' : '#3f3049'}"/>`; }
    s += R(0, 60, 1000, H, 'url(#luna)');
    return `<svg viewBox="0 0 1000 ${H}" width="100%" height="100%" preserveAspectRatio="none"><defs><linearGradient id="zid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4a56"/><stop offset=".5" stop-color="#553b50"/><stop offset="1" stop-color="#3a2a40"/></linearGradient><linearGradient id="cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a4"/><stop offset="1" stop-color="#e98a35"/></linearGradient><radialGradient id="lum"><stop offset="0" stop-color="${lit}" stop-opacity=".62"/><stop offset="1" stop-color="${lit}" stop-opacity="0"/></radialGradient><linearGradient id="luna" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stop-color="#0a1030" stop-opacity=".62"/><stop offset="1" stop-color="#0a1030" stop-opacity=".12"/></linearGradient></defs>${s}</svg>`;
  }
  /* Napoli noaptea, cu Vezuviul în spate */
  function oras() {
    let b = '', l = ''; sd = 21; for (let x = -10; x < 1610;) { const w = 26 + rnd() * 56, h = 40 + rnd() * 82 + (x > 900 ? 24 : 0), y = 400 - h, dome = rnd() < .10; b += R(x.toFixed(0), y.toFixed(0), w.toFixed(0), h + 10, '#070a1c'); if (dome) b += `<path d="M${x} ${y}a${w / 2} ${w / 2} 0 01${w} 0z" fill="#070a1c"/>`; for (let k = 0; k < w * h / 260; k++) if (rnd() < .5) l += R((x + 4 + rnd() * (w - 10)).toFixed(0), (y + 6 + rnd() * (h - 12)).toFixed(0), 3, 4, rnd() < .7 ? '#ffc56b' : '#ffe9c4', `opacity="${(.35 + rnd() * .65).toFixed(2)}"`); x += w; }
    return `<svg id="oras" viewBox="0 0 1600 400" preserveAspectRatio="none"><path d="M0 330C190 318 330 280 470 190C540 146 580 104 622 96C650 92 662 116 690 118C722 120 736 78 772 76C812 76 850 130 920 184C1050 280 1230 316 1600 326V400H0z" fill="#111a42"/><path d="M0 352C300 330 700 340 1600 348V400H0z" fill="#0b1230"/>${b}${l}</svg>`;
  }
  return { fatada, oras };
})();
