/* =========================================================
   SCENELE: 37 de momente (30 de apăsări) pe o singură axă de timp (T), legată de derulare.
   - săgeți / PageUp-PageDown / clicker / Space: moment cu moment
   - 1–7: capitole · F: ecran complet · Home / End
   Momentele cu `auto` pornesc singure, după atâtea milisecunde: atelierul, materialele și căderea oalei.
   Fiecare moment descrie oala 3D, harta, fundalul și ce text e vizibil.
   ========================================================= */
(() => {
  const C = CONFIG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/(\d)–(\d)/g, '$1\u2060–\u2060$2').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, PI = Math.PI;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, eur = n => n.toLocaleString('ro-RO') + ' €';
  const LOGO = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" fill="none" stroke="#d8b46a" stroke-width="2.4"/><circle cx="60" cy="60" r="49" fill="none" stroke="#d8b46a" stroke-width="1.2"/><path d="M38 84L60 34L82 84M46 68H74" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 30Q60 22 78 30" fill="none" stroke="#d98a52" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="23.5" r="3.4" fill="#d98a52"/></svg>`;
  const MARK = `<svg viewBox="30 14 60 76" aria-hidden="true"><path d="M38 84L60 34L82 84M46 68H74" fill="none" stroke="#fff8ef" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 30Q60 22 78 30" fill="none" stroke="#f0a670" stroke-width="3.2" stroke-linecap="round"/><circle cx="60" cy="23.5" r="3.6" fill="#f0a670"/></svg>`;

  /* ---------- momentele: starea scenei la fiecare pas ---------- */
  const LUMI = { verde: ['#1f5142', '#071612'], marmo: ['#f8faf9', '#cdd5d2'], cupru: ['#a34e20', '#4c1d08'], vin: ['#6d1119', '#1d0306'], grafit: ['#56616a', '#14191c'], noapte: ['#1f2d62', '#050816'], cald: ['#5e2e15', '#150a05'] };
  const D0 = { x: .2, y: 0, s: .5, rx: .3, ry: .3, rz: 0, lid: 0, form: 1, han: 1, pl: 0, eng: 0, a: 1, look: 'rame', rg: 0, cb: 0, iris: 0, fa: 0, ma: 0, mm: 1, ml: 0, mn: 0, mr: 0, mx: .73, my: .5, ms: .84, big: 0, fz: 0, fy: 0, sk: 0, set: 0, py: 0, ps: 1, gx: 70, gy: 45, bg: 'verde', tone: 'd' };
  const B = []; const m = (sc, cap, o = {}, x = {}) => B.push({ sc, cap, o, ...x });
  // intro
  m('film', 0, { x: 0, s: .62, rx: PI / 2, ry: 0, lid: 1, iris: 1, fa: 1, bg: 'verde' }, { dur: 1.4 });
  m('oala', 0, { x: .225, y: .035, s: .46, pl: 1, ry: .35 }, { dur: 3.4, win: { iris: [0, .42], fa: [.42, .54], rx: [.46, .82], x: [.44, .84], s: [.44, .84], y: [.44, .84], ry: [.44, .9], lid: [.66, .95], pl: [.6, .95] } });
  // 1. numele
  m('nume', 1, { x: 0, y: -.215, s: .37, ry: -.2, rx: .22, big: 1, gx: 50, gy: 60, py: -.075, ps: .85 }, { dur: 1.9, win: { pl: [0, .5], big: [.3, 1] } });
  m('nume', 1, { x: .235, y: 0, s: .56, ry: 0, rx: -1.5, gx: 72 }, { dur: 2, win: { big: [0, .45] } });
  // 2. piața
  m('piata', 2, { a: 0, x: .235, s: .56, rx: -1.5, ry: 0, ma: 1 }, { dur: 2.4, pre: { ma: 0, mm: 0 }, win: { a: [.22, .42], ma: [.1, .3], mm: [.35, 1] } });
  for (const s of C.piata.stats) m('piata', 2, { a: 0, ma: 1, ml: s.lit }, { dur: 1.3 });
  m('public', 2, { a: 0, ma: 0, gx: 50, gy: 80 }, {});
  m('raspuns', 2, { x: .235, y: .035, s: .46, ry: -.3, pl: 1, eng: 1, bg: 'cupru', gx: 72, py: .10, ps: .62 }, { dur: 1.8, pre: { y: 1.1, a: 0, s: .46, pl: 1, eng: 1 }, win: { a: [.16, .24] } });
  // 3. cultura
  m('cultura', 3, { a: 0, bg: 'cald' }, { win: { a: [.1, .3] } });
  m('cultura', 3, { x: .24, y: -.03, s: .49, rx: .80, ry: .5, lid: 1, rg: 1, bg: 'cald', gx: 72 }, { dur: 1.7, pre: { a: 0, rg: .75, x: .24, y: -.03, s: .49, rx: .95, ry: -.2, lid: 1 }, win: { a: [.1, .4], rx: [.1, 1], ry: [.1, 1] } });
  m('cultura', 3, { x: .235, y: -.02, s: .37, rx: .5, ry: .9, rz: -.38, look: 'vechi', cb: 1, bg: 'noapte', gx: 72 }, { dur: 2.6, win: { rg: [0, .3], lid: [.12, .42], w: [.2, .62], cb: [.5, 1], s: [.05, .5], rx: [.05, .5] } });
  // 4. profilul
  m('profil', 4, { a: 0, x: .235, y: -.02, s: .37, rx: .5, ry: .9, rz: -.38, look: 'vechi', cb: 1, bg: 'marmo', tone: 'l' }, { win: { a: [.1, .35] } });
  for (let i = 0; i < 3; i++) m('profil', 4, { a: 0, bg: 'marmo', tone: 'l' }, { dur: 1.2 });
  m('maslow', 4, { a: 0, bg: 'marmo', tone: 'l' }, {});
  // 5. produsul
  m('video', 5, { a: 0, bg: 'cald' }, {});
  m('pasi', 5, { x: .21, y: .02, s: .56, rx: 1.12, ry: 0, form: 0, han: 0, lid: 1, look: 'foaie', gx: 72 }, { dur: 1.9, pre: { look: 'foaie', a: 0, rx: 1.12, form: 0, han: 0, lid: 1, x: .21, s: .56, ry: -2 } });
  m('pasi', 5, { x: .21, y: 0, s: .66, rx: .42, ry: 2.4, han: 0, lid: 1, look: 'batuta', gx: 72 }, { auto: 1900, dur: 3.2, win: { form: [.05, .55], rx: [.1, .6], w: [.5, .97], ry: [0, 1] } });
  m('pasi', 5, { x: .21, y: -.02, s: .66, rx: .98, ry: 3.4, han: 0, lid: 1, look: 'cositor', gx: 72 }, { auto: 2100, dur: 2.6, win: { rx: [.05, .5], w: [.4, .95] } });
  m('pasi', 5, { x: .225, y: .035, s: .47, rx: .3, ry: 2 * PI + .35, pl: 1, look: 'rame', gx: 72 }, { auto: 1900, dur: 3, win: { rx: [.05, .5], s: [.05, .5], w: [.1, .6], han: [.3, .62], lid: [.55, .9], pl: [.45, .85] } });
  m('materiale', 5, { x: .225, y: .035, s: .47, ry: 2 * PI + .9, pl: 1, look: 'rame', gx: 72 }, {});
  m('materiale', 5, { x: .225, y: .035, s: .47, ry: 3 * PI + .6, pl: 1, look: 'ghisa', bg: 'vin', gx: 72 }, { auto: 4000, dur: 2.4 });
  m('materiale', 5, { x: .225, y: .035, s: .47, ry: 4 * PI + .4, pl: 1, look: 'acciaio', bg: 'grafit', gx: 72 }, { auto: 4000, dur: 2.4 });
  m('config', 5, { a: 0, x: .225, y: .035, s: .47, ry: 4 * PI + .4, pl: 1, look: 'acciaio', set: 1, bg: 'marmo', tone: 'l', gx: 32, gy: 50 }, { dur: 1.9, win: { a: [.1, .32], set: [.3, 1] } });
  // 6. strategia
  m('strategie', 6, { a: 0, gx: 20 }, { win: { set: [0, .4] } });
  m('strategie', 6, { a: 0, gx: 20 }, {});
  m('strategie', 6, { a: 0, gx: 20, ma: 1, mn: 1, mr: 1, mx: .78, my: .55, ms: .72 }, { dur: 2.2, pre: { mx: .78, my: .55, ms: .72, mn: 1 }, win: { ma: [.2, .6], mr: [.45, 1] } });
  m('strategie', 6, { a: 0, gx: 20 }, { pre: { mx: .78, my: .55, ms: .72, mn: 1 }, win: { ma: [.1, .4], mr: [.4, .42] } });
  m('buget', 6, { a: 0, bg: 'marmo', tone: 'l' }, {});
  // 7. ideea
  m('idee', 7, { x: .2, y: -.015, s: .20, rx: .16, ry: .4, look: 'vechi', fz: 1, fy: 0, bg: 'noapte', gx: 18, gy: 20 }, { dur: 2, pre: { a: 0, x: .2, y: -.015, s: .20, rx: .16, ry: .4, fy: 0, look: 'vechi' } });
  m('idee', 7, { x: .19, y: -.335, s: .30, rx: .34, ry: 2.6, rz: -5.75, look: 'vechi', fz: 1, fy: 1, bg: 'noapte', gx: 18, gy: 20 }, { dur: 2.3, win: { fy: [.12, .86], y: [.12, .86], rz: [.12, .9], ry: [.1, .9], s: [.1, .86], x: [.1, .9] }, ez: { fy: 'in', y: 'cad' } });
  m('idee', 7, { x: .225, y: .07, s: .47, rx: .26, ry: 2 * PI - .24, rz: -2 * PI, eng: 1, look: 'rame', fz: 0, fy: 1, sk: 1, bg: 'noapte', gx: 70, gy: 55 }, { auto: 1500, dur: 3, win: { w: [.10, .62], eng: [.6, .8], fz: [.05, .4], sk: [.2, .7], rz: [.05, .5] } });
  m('flux', 7, { x: .305, y: .20, s: .34, rx: .26, ry: 2 * PI - .32, rz: -2 * PI, eng: 1, sk: .35, py: -.13, ps: .8, fy: 1, bg: 'noapte', gx: 80, gy: 25 }, {});
  m('dece', 7, { a: 0, x: .33, y: .2, s: .34, rz: -2 * PI, bg: 'cupru', gx: 80, gy: 20 }, {});
  m('final', 0, { x: 0, y: -.25, s: .34, rx: .22, ry: .25, rz: 0, big: 1, sk: .55, bg: 'noapte', gx: 50, gy: 60, py: -.075, ps: .8 }, { dur: 2, pre: { a: 0, x: 0, y: -.25, s: .34, rz: 0 }, win: { a: [.3, .6], big: [.35, 1] } });
  B.forEach(b => { b.s = { ...D0, ...b.o }; b.v = b.pre ? { ...b.s, ...b.pre } : null; });
  const N = B.length, first = {}, loc = []; { const n = {}; B.forEach((b, i) => { n[b.sc] ??= 0; loc[i] = n[b.sc]++; first[b.sc] ??= i; }); }
  const capAt = [0, 1, 2, 3, 4, 5, 6, 7].map(c => B.findIndex(b => b.cap === c));
  const KEYS = Object.keys(D0).filter(k => typeof D0[k] === 'number');

  /* ---------- conținutul scenelor ---------- */
  const title = (t, cls = 't1', tag = 'h2') => `<${tag} class="${cls}" data-split aria-label="${esc(t)}">${t.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ')}</${tag}>`;
  const bl = (when, cls, html, extra = '') => `<div class="b ${cls}" data-b="${when}" ${extra}>${html}</div>`;
  const sc = (id, tone, html) => `<section class="sc s-${id}" data-sc="${id}" data-tone="${tone}">${html}</section>`;
  const p = C.piata, cu = C.cultura, pr = C.profil, pd = C.produs, id = C.idee;
  const seq = (arr, off) => `<ol class="seq">${arr.map((s, i) => `<li data-act="${off + i}">${esc(s.t)}</li>`).join('')}</ol>`;
  $('#scene').innerHTML =
    sc('film', 'd', bl('0', 'scrim', '') + bl('0', 'bot', title(C.intro.line1, 't0', 'h1') + `<p class="lead">${esc(C.intro.sub)}</p>`) + bl('0', 'hint', `<kbd>→</kbd> sau derulează`)) +
    sc('oala', 'd', bl('0', 'col', title(C.intro.title) + `<p class="lead">${esc(C.intro.text)}</p>`)) +
    sc('nume', 'd', bl('0', 'n1', `<h2 class="sr" style="position:absolute;opacity:0">${esc(C.brand.name)}</h2><p class="lead">${esc(C.brand.say)} ${esc(C.brand.text1)}</p>`) + bl('0', 'n2', `<p class="lead">${esc(C.brand.text2)}</p>`) + bl('1', 'col', title(C.brand.logoTitle) + `<p class="lead">${esc(C.brand.logo)}</p><p class="tag">${esc(C.brand.tagline)}</p>`)) +
    sc('piata', 'd', bl('0', 'col', title(p.title) + `<p class="lead">${esc(p.intro)}</p>`) + p.stats.map((s, i) => bl(i + 1, 'col', `<div class="stat"><span data-n="${s.n}" data-d="${s.d}">0</span><small>${esc(s.suf)}</small></div><p class="lead">${esc(s.label)}</p><p class="src">${esc(s.src)}</p>`)).join('')) +
    sc('public', 'd', bl('0', 'pub', `<header>${title(p.publicTitle)}<p class="lead">${esc(p.publicIntro)}</p></header><ul class="trei">${p.public.map(x => `<li><img src="${esc(x.img)}" alt=""><h3>${esc(x.t)}</h3><p class="age">${esc(x.age)}</p><p>${esc(x.d)}</p></li>`).join('')}</ul>`)) +
    sc('raspuns', 'd', bl('0', 'col', title(p.answerTitle) + `<p class="lead">${esc(p.answerText)}</p><ul class="ans">${p.answers.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul>`)) +
    sc('cultura', 'd', bl('0', 'vid', `<video src="vid/masa.mp4" poster="vid/masa.jpg" muted loop playsinline preload="auto"></video>`) + bl('0', 'col', title(cu.title) + `<p class="lead">${esc(cu.intro)}</p>`) + cu.items.map((x, i) => bl(i + 1, 'col', title(x.t) + `<p class="lead">${esc(x.d)}</p>`)).join('')) +
    sc('profil', 'l', bl('0 1 2 3', 'disc', `<div class="cu"></div><svg viewBox="0 0 200 200" aria-hidden="true">${pr.dims.map((d, i) => { const r = 88 - i * 10.4; return `<circle class="tr" cx="100" cy="100" r="${r}"/><circle class="hl" cx="100" cy="100" r="${r - 3.7}"/><circle class="ar" data-r="${i}" data-s="${d.s}" cx="100" cy="100" r="${r}" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 100 100)"/>`; }).join('')}</svg><div class="mid">${MARK}</div>`) + bl('0', 'col', title(pr.title) + `<p class="lead">${esc(pr.intro)}</p><p class="src">${esc(pr.src)}</p>`) + [0, 2, 4].map((k, i) => bl(i + 1, 'col', pr.dims.slice(k, k + 2).map(d => `<div class="dim"><div class="dn"><span data-n="${d.s}" data-d="0">0</span></div><div>${title(d.t, 't2')}<p class="lead">${esc(d.d)}</p></div></div>`).join(''))).join('')) +
    sc('maslow', 'l', bl('0', 'col', title(pr.maslowTitle) + `<p class="lead">${esc(pr.maslow)}</p>`) + bl('0', 'pir', `<div class="kn"><i></i></div><ul style="display:contents">${pr.piramida.map(([a, b], i) => `<li style="--a:${(30 - i * 6).toFixed(1)}%;--z:${(30 - (i + 1) * 6 + .25).toFixed(1)}%"><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>`)) +
    sc('video', 'd', bl('0', 'vid', `<video src="vid/atelier.mp4" poster="vid/atelier.jpg" muted loop playsinline preload="auto"></video>`) + bl('0', 'col', title(pd.title) + `<p class="lead">${esc(pd.intro)}</p>`)) +
    sc('pasi', 'd', bl('0 1 2 3', 'col', `<div class="pas">${pd.steps.map((s, i) => bl(i, '', title(s.t) + `<p class="lead">${esc(s.d)}</p>`)).join('')}</div>${seq(pd.steps, 0)}`)) +
    sc('materiale', 'd', bl('0 1 2', 'col', `<div class="pas">${pd.materiale.map((s, i) => bl(i, '', `<p class="l lead">${esc(s.l)}</p>${title(s.t)}<p class="lead">${esc(s.d)}</p>`)).join('')}</div>${seq(pd.materiale, 0)}`)) +
    sc('config', 'l', bl('0', 'drag hit', '', 'aria-hidden="true"') + bl('0', 'cfg', cfgHTML())) +
    sc('strategie', 'd', bl('0 1 2 3', 'litera', 'P', 'aria-hidden="true"') + C.strategie.ps.map((x, i) => bl(i, 'rest', `<span class="w"><span><span style="position:absolute;opacity:0">P</span>${esc(x.rest)}</span></span>`) + bl(i, 'pd', `<p class="lead">${esc(x.d)}</p><ul>${x.list.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`)).join('')) +
    sc('buget', 'l', bl('0', 'bug', `<header>${title(C.strategie.bugetTitle)}<p class="lead">${esc(C.strategie.bugetIntro)}</p></header><ol class="bara">${(() => { let o = 0; return C.strategie.buget.map(([a, v]) => { const h = `<li style="--v:${v};--o:-${(o * .88).toFixed(1)}vw"><i></i><b>${v}%</b><span>${esc(a)}</span></li>`; o += v; return h; }).join(''); })()}</ol><p class="src" style="margin-top:4vh">${esc(C.strategie.bugetNota)}</p>`)) +
    sc('idee', 'd', bl('0', 'col', title(id.traditie) + `<p class="lead">${esc(id.traditieText)}</p>`) + bl('1 2', 'col', `<div>${title(id.line1, 't1')}<p class="lead">${esc(id.ro1)}</p></div><div class="lin2">${title(id.line2, 't1')}<p class="lead">${esc(id.ro2)}</p></div><p class="lead lin2 mut">${esc(id.intro)}</p>`)) +
    sc('flux', 'd', bl('0', 'ft', title(id.flowTitle) + `<p class="lead">${esc(id.perioada)}</p>`) + bl('0', 'flow', `<ol>${id.flow.map(f => `<li><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></li>`).join('')}</ol>`)) +
    sc('dece', 'd', bl('0', 'why', title(id.whyTitle) + `<ul>${id.why.map(f => `<li><h3 class="t3">${esc(f.t)}</h3><p>${esc(f.d)}</p></li>`).join('')}</ul>`)) +
    sc('final', 'd', bl('0', 'fin', `<h2 style="position:absolute;opacity:0">${esc(C.final.title)}</h2>${C.final.echipa.length ? `<p class="ec">${C.final.echipa.map(esc).join('<br>')}</p>` : ''}<p style="margin-top:.8rem">${esc(C.final.loc)}</p><p class="src" style="margin-top:.8rem">${esc(C.final.nota)}</p>`) + bl('0', 'surse', `<h3>Surse</h3><ol>${C.final.surse.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>`));

  $('#back').innerHTML = `<div id="mare"></div>${Desen.oras()}<div id="fatada">${Desen.fatada()}</div>`;
  $('#logo').innerHTML = LOGO + `<span>${esc(C.brand.name)}</span>`;
  $('#nav').innerHTML = C.capitole.map((c, i) => `<a href="#${i + 1}" data-c="${i + 1}">${i + 1}. ${esc(c)}</a>`).join('');

  /* ---------- configurator ---------- */
  function cfgHTML() {
    const K = C.configurator, op = (t, n, x, on, pre = '') => `<label><input type="${t}" name="${n}" id="${n}-${x.id}" value="${x.id}" ${on ? 'checked' : ''}><span>${pre}${esc(x.t)}<em>${x.price ? eur(x.price) : x.add ? '+' + eur(x.add) : 'inclus'}</em></span></label>`;
    return `${title(K.title, '')}<form id="cf" style="display:contents"><fieldset><legend>Piesele</legend><div class="op">${C.produs.produse.map((x, i) => op('checkbox', 'pc', x, i < 3)).join('')}</div></fieldset><fieldset><legend>Finisajul</legend><div class="op t">${K.finisaje.map((x, i) => op('radio', 'fi', x, !i)).join('')}</div></fieldset><fieldset><legend>Mânerele</legend><div class="op m">${K.manere.map((x, i) => op('radio', 'ha', x, !i, `<i style="background:${x.c}"></i>`)).join('')}</div></fieldset><fieldset><legend>Gravura</legend><input class="txt" id="gr" maxlength="22" autocomplete="off" value="${esc(K.gravuraInitiala)}" aria-label="Textul gravat"></fieldset></form><div class="tot"><div><b id="tot">0 €</b><span class="src" id="det"></span></div><button class="btn" id="sur" type="button">Surprinde-mă</button></div><p class="src">${esc(K.nota)}</p>`;
  }
  const cf = { t: 0 };
  function calc(first) {
    const K = C.configurator, sel = C.produs.produse.filter(x => $('#pc-' + x.id).checked), fi = K.finisaje.find(f => $('#fi-' + f.id).checked), ha = K.manere.find(h => $('#ha-' + h.id).checked), txt = $('#gr').value.trim();
    let t = sel.reduce((a, x) => a + x.price + fi.add + ha.add, 0) + (txt && sel.length ? K.gravura : 0); const red = sel.length >= K.reducereDeLa ? Math.round(t * K.reducere) : 0; t -= red;
    $('#det').textContent = !sel.length ? 'Alege cel puțin o piesă.' : `${sel.length} ${sel.length === 1 ? 'piesă' : 'piese'}${txt ? ', gravură inclusă' : ''}${red ? `, reducere ${eur(red)}` : ''}`;
    gsap.to(cf, { t, duration: first ? 0 : .7, ease: 'power3.out', onUpdate: () => $('#tot').textContent = eur(Math.round(cf.t)), onComplete: () => $('#tot').textContent = eur(t) });
    try { localStorage.setItem('arama-set', JSON.stringify({ p: sel.map(x => x.id), f: fi.id, h: ha.id, g: $('#gr').value })); } catch (e) { }
    return { sel, fi, ha, txt };
  }
  let ok3d = false;
  async function cfgInit() {
    try { const s = JSON.parse(localStorage.getItem('arama-set')); if (s) { C.produs.produse.forEach(x => $('#pc-' + x.id).checked = s.p.includes(x.id)); if ($('#fi-' + s.f)) $('#fi-' + s.f).checked = true; if ($('#ha-' + s.h)) $('#ha-' + s.h).checked = true; $('#gr').value = s.g; } } catch (e) { }
    const r = calc(true), S = Oala.set; if (ok3d) { await S.make(); r.sel.forEach(x => S.on.add(x.id)); if (r.fi.id !== 'lucios') S.finish(r.fi.id); if (r.ha.id !== 'alama') S.handle(r.ha.id); S.text(r.txt || ' '); if (r.sel[0]) S.focus(r.sel[0].id); }
    $('#cf').addEventListener('submit', e => e.preventDefault());
    $('#cf').addEventListener('input', e => { const t = e.target, r = calc(); if (!ok3d) return; if (t.name === 'pc') { S.toggle(t.value, t.checked); if (!t.checked && r.sel[0]) S.focus(r.sel[0].id); } if (t.name === 'fi') S.finish(t.value); if (t.name === 'ha') S.handle(t.value); if (t.id === 'gr') { S.text(r.txt || ' '); const k = r.sel.find(x => x.id === 'casseruola' || x.id === 'tegame'); if (k) S.focus(k.id); } });
    $('#sur').addEventListener('click', () => {
      const K = C.configurator, pick = a => a[Math.random() * a.length | 0], nume = ['Famiglia Bianchi', 'Nonna Lucia', 'Casa Moretti', 'Giulia e Marco', 'Buon Appetito'];
      C.produs.produse.forEach((x, i) => { const c = $('#pc-' + x.id), v = i === 0 || Math.random() < .7; if (c.checked !== v) { c.checked = v; if (ok3d) v ? S.on.add(x.id) : S.on.delete(x.id); } });
      const f = pick(K.finisaje), h = pick(K.manere); $('#fi-' + f.id).checked = $('#ha-' + h.id).checked = true; $('#gr').value = pick(nume.filter(n => n !== $('#gr').value)); const r = calc(); if (ok3d) { S.finish(f.id); S.handle(h.id); S.text(r.txt); S.focus('casseruola'); }
    });
    const d = $('.drag'); let px = null; d.addEventListener('pointerdown', e => { px = e.clientX; d.setPointerCapture(e.pointerId); }); d.addEventListener('pointermove', e => { if (px == null || !ok3d) return; const v = (e.clientX - px) * .007; px = e.clientX; S.target = null; S.ang += v; S.vel = v * .35; }); d.addEventListener('pointerup', () => px = null); d.addEventListener('pointercancel', () => px = null);
  }

  /* ---------- intrarea și ieșirea textelor ---------- */
  const blocks = $$('.b').map(el => ({ el, sc: el.closest('.sc').dataset.sc, on: el.dataset.b.split(' ').map(Number), up: null }));
  const secs = Object.fromEntries($$('.sc').map(e => [e.dataset.sc, e]));
  function enter(o, first) {
    const e = o.el; e.classList.add('on'); gsap.killTweensOf([e, ...$$('*', e)]); const own = q => $$(q, e).filter(x => x.closest('.b') === e);
    if (calm) { gsap.set(e, { autoAlpha: 1 }); own('[data-n]').forEach(num); return; }
    gsap.set(e, { opacity: 1 }); const d = first ? .15 : .12;
    const words = own('.w>span').filter(x => !x.closest('.lin2')); if (words.length) gsap.fromTo(words, { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.05, ease: 'expo.out', stagger: .055, delay: d });
    const soft = own('.lead,.tag,.src,.seq,.n1 p,.fin p,.surse h3').filter(x => !x.closest('.lin2')); if (soft.length) gsap.fromTo(soft, { opacity: 0 }, { opacity: 1, clearProps: 'opacity', duration: .9, ease: 'power1.out', delay: d + .38, stagger: .12 });
    if (e.matches('.vid,.scrim,.disc,.litera,.drag')) gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .8, ease: 'power1.out' });
    if (e.matches('.hint')) gsap.fromTo(e, { opacity: 0 }, { opacity: .85, duration: 1, delay: 1.4 });
    if (e.matches('.disc')) gsap.fromTo(e.querySelector('.cu'), { rotate: -120, scale: .8 }, { rotate: 0, scale: 1, duration: 1.5, ease: 'expo.out' });
    const list = own('.trei li,.ans li,.pd li,.surse li,.flow li,.why li,.op label'); if (list.length) gsap.fromTo(list, { opacity: 0, y: e.matches('.flow,.why,.pub') ? 26 : 0 }, { opacity: 1, x: 0, y: 0, clearProps: 'opacity,transform', duration: .85, ease: 'power3.out', delay: d + .3, stagger: .085 });
    const im = own('.trei img'); if (im.length) gsap.fromTo(im, { scale: .9, y: 24 }, { scale: 1, y: 0, clearProps: 'transform', duration: 1.3, ease: 'expo.out', delay: i => d + .2 + i * .14 });
    const pi = own('.pir li'); if (pi.length) { gsap.fromTo(pi.map(x => x.children[0]), { yPercent: -160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .75, ease: 'bounce.out', delay: i => d + .2 + (pi.length - 1 - i) * .22 }); gsap.fromTo(pi.map(x => x.children[1]), { opacity: 0 }, { opacity: 1, duration: .6, delay: i => d + .75 + (pi.length - 1 - i) * .22 }); gsap.fromTo(own('.kn i'), { y: -200, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'bounce.out', delay: d + 1.4 }); }
    const ba = own('.bara i'); if (ba.length) { gsap.fromTo(ba, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'expo.inOut', stagger: .16, delay: d + .25 }); gsap.fromTo(own('.bara b,.bara span'), { opacity: 0 }, { opacity: 1, duration: .6, stagger: .08, delay: d + .75 }); }
    own('[data-n]').forEach(num);
  }
  const fmt = (v, d) => v.toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });
  function num(x) { const o = { v: 0 }, n = +x.dataset.n, d = +x.dataset.d; if (calm) { x.textContent = fmt(n, d); return; } gsap.fromTo(x.parentNode, { opacity: 0 }, { opacity: 1, duration: .4 }); gsap.to(o, { v: n, duration: 1.5, ease: 'expo.out', onUpdate: () => x.textContent = fmt(o.v, d), onComplete: () => x.textContent = fmt(n, d) }); }
  function leave(o) { const e = o.el; gsap.killTweensOf(e); gsap.to(e, { opacity: 0, duration: calm ? 0 : .28, ease: 'power1.in', onComplete: () => { e.classList.remove('on'); } }); }

  let act = -1, goal = null;
  const visible = (o, i) => i >= 0 && B[i].sc === o.sc && o.on.includes(loc[i]);
  function hideFor(i) { blocks.forEach(o => { if (o.up && !visible(o, i)) { leave(o); o.up = false; } }); }
  function setActive(i) {
    if (i === act) return; const prev = act; act = i; const b = B[i], l = loc[i]; hideFor(i); secs[b.sc].classList.add('on');
    blocks.forEach(o => { if (visible(o, i) && !o.up) { o.up = true; enter(o, prev < 0); } });
    setTimeout(() => Object.entries(secs).forEach(([k, e]) => { if (k !== B[act].sc) e.classList.remove('on'); }), calm ? 0 : 330);
    setTimeout(() => { if (document.body.classList.contains('cc')) tinta(document.elementFromPoint(cx, cy)); }, 380);
    document.body.dataset.tone = b.s.tone; $$('[data-act]', secs[b.sc]).forEach(x => x.classList.toggle('act', +x.dataset.act === l));
    $$('#nav a').forEach(a => a.classList.toggle('act', +a.dataset.c === b.cap));
    $$('.sc video').forEach(v => { const on = v.closest('.sc') === secs[b.sc]; if (on && v.paused) v.play().catch(() => { }); if (!on && !v.paused) setTimeout(() => { if (v.closest('.sc') !== secs[B[act].sc]) v.pause(); }, 700); });
    if (b.sc === 'profil') $$('.ar').forEach(a => { const k = +a.dataset.r, on = k < l * 2; gsap.to(a, { attr: { 'stroke-dasharray': `${on ? a.dataset.s : 0} 100` }, duration: calm ? 0 : 1.3, ease: 'expo.out', delay: on && !calm ? (k % 2) * .18 : 0 }); a.style.opacity = on ? 1 : 0; a.classList.toggle('act', l > 0 && (k >> 1) === l - 1); });
    if (b.sc === 'film') filmStart();
    if (b.sc === 'idee') { const L = $$('.s-idee .lin2'), w = $$('.s-idee .lin2 .w>span'); if (l === 2) { gsap.set(L, { opacity: 1 }); if (!calm) { gsap.fromTo(w, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .07, delay: .5 }); gsap.fromTo([...$$('.s-idee .lin2 .lead'), L[1]], { opacity: 0 }, { opacity: 1, duration: .9, delay: 1.1, stagger: .5 }); } } else gsap.set(L, { opacity: 0 }); }
    FX.show = calm ? 0 : b.sc === 'idee' && l === 2 ? 1 : b.sc === 'flux' ? .3 : b.sc === 'final' ? .4 : 0;
    if (ok3d) Oala.engrave(b.cap === 7 || b.sc === 'final' ? id.anGravat : C.configurator.gravuraInitiala);
    big(b); try { const h = b.cap ? '#' + b.cap : '#start'; if (prev >= 0 && location.hash !== h && !(b.cap === 0 && !location.hash)) history.replaceState(null, '', h); } catch (e) { }
  }
  let bigT = ''; function big(b) { const t = b.sc === 'nume' ? C.brand.name : b.sc === 'final' ? C.final.title : ''; if (!t || t === bigT) return; bigT = t; $('#mare').innerHTML = [...t].map(c => `<b>${esc(c)}</b>`).join(''); $('#mare').style.fontSize = t.length > 6 ? `min(27vw,${port() ? 17 : 60}vh)` : ''; }

  /* ---------- starea interpolată ---------- */
  const EZ = { io: t => t * t * t * (t * (t * 6 - 15) + 10), in: t => t * t * (1.6 * t - .6) < 0 ? 0 : t * t, cad: t => t * t, lin: t => t };
  const st = {}; const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function sample(T) {
    const i = clamp(Math.floor(T), 0, N - 2), f = clamp(T - i), a = B[i].s, n = B[i + 1], b = n.s, from = n.v || a, back = f;
    for (const k of KEYS) { const w = n.win?.[k] || [.16, .84], e = EZ[n.ez?.[k] || 'io'](clamp((f - w[0]) / (w[1] - w[0]))); const s0 = n.pre && k in n.pre ? n.pre[k] : a[k]; st[k] = lerp(s0, b[k], e); }
    const w = n.win?.w || [.12, .88], e = EZ.io(clamp((f - w[0]) / (w[1] - w[0]))); const la = n.pre?.look || a.look; st.A = la; st.B = b.look; st.w = la === b.look ? 0 : e;
    const c1 = hex(LUMI[a.bg][0]), c2 = hex(LUMI[b.bg][0]), d1 = hex(LUMI[a.bg][1]), d2 = hex(LUMI[b.bg][1]), q = EZ.io(clamp((f - .3) / .4)); st.c1 = c1.map((v, j) => Math.round(lerp(v, c2[j], q))).join(); st.c2 = d1.map((v, j) => Math.round(lerp(v, d2[j], q))).join(); return st;
  }

  /* ---------- filmul de deschidere: rulează o dată, apoi rămâne într-o buclă lentă pe oală ---------- */
  const film = $('#film'), [v1, v2] = $$('#film video');
  v1.addEventListener('ended', () => { v2.currentTime = 0; v2.play().then(() => requestAnimationFrame(() => v2.style.opacity = 1)).catch(() => { }); });
  function filmStart() { if (!ready) return; v2.style.opacity = 0; v2.pause(); v1.playbackRate = 1; v1.currentTime = calm ? 8.9 : 0; if (!calm) v1.play().catch(() => { }); }
  function drawFilm(s) {
    if (s.fa < .004) { if (film.style.visibility !== 'hidden') { film.style.visibility = 'hidden'; v1.pause(); v2.pause(); } return; } film.style.visibility = 'visible'; film.style.opacity = s.fa;
    if (s.iris < .999) { const W = innerWidth, H = innerHeight, q = adapt({ ...B[0].s }), r = lerp(q.s * H / 1.75 * 1.005, Math.hypot(W, H) / 2, s.iris); film.style.clipPath = `circle(${r.toFixed(1)}px at ${W * (.5 + q.x)}px ${H * (.5 - q.y)}px)`; if (!v1.ended && v1.playbackRate < 3) v1.playbackRate = 3; } else film.style.clipPath = 'none';
  }

  /* ---------- așezare ---------- */
  const port = () => innerWidth / innerHeight <= 1.05, K = .75; let stage = innerHeight;
  function adapt(s) { if (port()) { const z = innerWidth / innerHeight / .62; s.x = s.x * .06; s.y = s.fz > .02 ? s.y * .7 + .12 : s.big > .5 ? -.02 : .2 + s.y * .3; s.y += s.py; s.s *= Math.min(.72, .62 * z) * s.ps; } else { const ar = innerWidth / innerHeight; if (ar < 1.6) s.s *= Math.max(.7, ar / 1.6); } return s; }
  function layout() {
    stage = innerHeight; $('#track').style.height = (N - 1) * K * stage + stage + 'px'; const pw = port(), fw = pw ? innerWidth * 1.05 : Math.max(innerWidth * .6, stage * .95), f = $('#fatada'); f.style.width = fw + 'px'; f.style.height = fw * 3.6 + 'px'; f.style.right = pw ? '-2.5%' : '0'; fata.w = fw; Oala.resize && ok3d && Oala.resize(); FX.resize(); Harta.resize();
    const x = 1 - fw / innerWidth / 2 - .5; if (!pw) { for (const i of [first.idee, first.idee + 1]) { B[i].s.x = x; if (B[i].v) { B[i].v.x = x; B[i].pre.x = x; } } }
  }
  const fata = { w: 800 }; const y = i => i * K * stage;

  /* ---------- navigare ---------- */
  let lenis = null, navT = null, autoT = null, ready = false;
  function go(i) {
    clearTimeout(autoT); i = clamp(i, 0, N - 1); const from = goal ?? Math.round(cur()), far = Math.abs(i - from) !== 1; goal = i; hideFor(i); const dur = calm ? 0 : far ? 1.5 : i > from ? (B[i].dur || 1.5) : Math.min(1.7, B[from].dur || 1.4);
    // momentele cu `auto` continuă singure, fără apăsare
    if (!calm && i >= from && B[i + 1]?.auto) autoT = setTimeout(() => go(i + 1), dur * 1000 + B[i + 1].auto);
    clearTimeout(navT); if (lenis) { if (far) { jump(i); return; } lenis.scrollTo(y(i), { duration: dur, easing: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, force: true, lock: true }); navT = setTimeout(() => goal = null, dur * 1000 + 120); } else { scrollTo(0, y(i)); goal = null; }
  }
  const step = d => { const b = goal ?? Math.round(cur()); let to = b + d; if (d < 0) while (to > 0 && B[to].auto) to--; go(to); };
  for (const ev of ['wheel', 'touchstart']) addEventListener(ev, () => clearTimeout(autoT), { passive: true });
  // salturile lungi trec printr-o scurtă cortină, ca să nu alerge tot site-ul prin fața publicului
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:11;background:#081713;opacity:0;pointer-events:none'; document.body.append(veil);
  function jump(i) { gsap.killTweensOf(veil); gsap.to(veil, { opacity: 1, duration: calm ? 0 : .32, onComplete: () => { lenis ? lenis.scrollTo(y(i), { immediate: true, force: true }) : scrollTo(0, y(i)); requestAnimationFrame(() => { goal = null; gsap.to(veil, { opacity: 0, duration: calm ? 0 : .5, delay: .08 }); }); } }); }
  const cur = () => clamp((window.scrollY || document.documentElement.scrollTop) / (K * stage), 0, N - 1);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target, typing = t.matches?.('input:not([type=checkbox]):not([type=radio]),textarea'), widget = t.matches?.('input,button,a,article'); if (typing) { if (e.key === 'Escape' || e.key === 'PageDown') t.blur(); if (e.key !== 'PageDown' && e.key !== 'PageUp') return; }
    const k = e.key; let to = null, d = 0;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || (k === ' ' && !widget)) d = 1; else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) d = -1; else if (k === 'Home') to = 0; else if (k === 'End') to = N - 1; else if (/^[1-7]$/.test(k)) to = capAt[+k]; else if (k === 'f' || k === 'F') { full(); return; }
    if (t.type === 'radio' && k.startsWith('Arrow')) return; if (to === null && !d) return; e.preventDefault(); if (e.repeat) return; d ? step(d) : go(to);
  });
  const full = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()?.catch?.(() => { }); } catch (e) { } };
  $('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1); $('#full').onclick = full;
  $('#nav').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); go(capAt[+a.dataset.c]); } }); $('#logo').addEventListener('click', e => { e.preventDefault(); go(0); });
  let idle; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 3200); }; addEventListener('pointermove', wake); wake();
  let mx = 0, my = 0, ux = 0, uy = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

  /* ---------- cursorul (doar cu mouse; dispare după 3 secunde de nemișcare) ---------- */
  const punct = document.createElement('div'), inel = document.createElement('div'); punct.id = 'punct'; inel.id = 'inel'; punct.ariaHidden = inel.ariaHidden = 'true';
  inel.innerHTML = '<svg viewBox="0 0 56 28"><path d="M13 8l-6 6 6 6M43 8l6 6-6 6"/></svg>'; document.body.append(inel, punct);
  let cx = 0, cy = 0, ix = 0, iy = 0;
  const tinta = e => { const t = !e?.closest ? '' : e.closest('.txt') ? 'text' : e.closest('a,button,label') ? 'apas' : ok3d && e.closest('.drag') ? 'rot' : ''; if (inel.dataset.t !== t) inel.dataset.t = punct.dataset.t = t; };
  const mutaInel = dt => { const k = calm ? 1 : 1 - Math.exp(-dt * 17); ix += (cx - ix) * k; iy += (cy - iy) * k; inel.style.transform = `translate3d(${ix.toFixed(1)}px,${iy.toFixed(1)}px,0)`; };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !ready) return; cx = e.clientX; cy = e.clientY; punct.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    if (!document.body.classList.contains('cc')) { ix = cx; iy = cy; mutaInel(0); document.body.classList.add('cc'); } tinta(e.target);
  });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') inel.classList.add('jos'); else document.body.classList.remove('cc'); });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => inel.classList.remove('jos'));
  document.documentElement.addEventListener('mouseleave', () => document.body.classList.remove('cc'));

  /* ---------- bucla ---------- */
  let slow = .016, qT = 0, last = 0, hit = 0, hamT = 0, bgKey = '', shake = 0; const bg = $('#bg').style, gl = $('#gl'), mare = $('#mare'), fat = $('#fatada'), ors = $('#oras'), nav = $$('#nav a');
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t; lenis && lenis.raf(ms); mutaInel(dt); const T = cur(); if (goal === null || Math.abs(T - goal) < .5) setActive(Math.round(T));
    const s = sample(T), W = innerWidth, H = innerHeight, bk = s.c1 + s.c2 + s.gx.toFixed(1) + s.gy.toFixed(1); if (bk !== bgKey) { bgKey = bk; bg.setProperty('--c1', `rgb(${s.c1})`); bg.setProperty('--c2', `rgb(${s.c2})`); bg.setProperty('--gx', s.gx + '%'); bg.setProperty('--gy', s.gy + '%'); }
    drawFilm(s); const acoperit = s.iris > .999 && s.fa > .99; Harta.draw(s, port());
    // cuvântul uriaș din spatele oalei
    mare.style.visibility = s.big > .01 ? 'visible' : 'hidden'; if (s.big > .01) [...mare.children].forEach((c, i, a) => { const e = clamp(s.big * 1.9 - i * (.9 / a.length)); c.style.transform = `translateY(${((1 - e) ** 3) * 60}%)`; c.style.opacity = e; });
    ors.style.opacity = s.sk; ors.style.visibility = s.sk > .01 ? 'visible' : 'hidden'; ors.style.transform = `translateY(${(1 - s.sk) * 30}%)`;
    fat.style.visibility = s.fz > .01 ? 'visible' : 'hidden'; if (s.fz > .01) { const y0 = (port() ? .36 : .5) * H - .42 * fata.w, y1 = (port() ? .68 : 1) * H - 3.6 * fata.w; fat.style.opacity = s.fz; fat.style.transform = `translate3d(0,${lerp(y0, y1, s.fy) + (shake > .01 ? Math.sin(t * 70) * shake * 9 : 0)}px,0)`; }
    // impactul cu strada
    const fi = first.idee, f = T - fi; if (f > .84 && f < 1.4 && hit === 0) { hit = 1; if (!calm) { shake = 1; const q = adapt({ ...B[fi + 1].s }); FX.sparks((.5 + q.x) * W, (.5 - q.y + .10) * H, 110, H / 70); } } if (f < .6 || f > 2) hit = 0; shake *= .9;
    // ciocanul: scântei cât timp se bate cuprul
    const hf = T - first.pasi; if (!calm && hf > .52 && hf < .96 && (hamT -= dt) < 0) { hamT = .11; const q = adapt({ ...s }); FX.sparks((.5 + q.x) * W + (Math.random() - .5) * q.s * H * .8, (.5 - q.y) * H + lerp(.18, -.2, (hf - .52) / .44) * q.s * H, 14, H / 110); shake = Math.max(shake, .25); }
    FX.frame(dt);
    if (ok3d && !acoperit) {
      ux += (mx - ux) * .05; uy += (my - uy) * .05; const q = adapt(s), free = s.rx > .1 && s.rx < 1.2 && s.fz < .5; if (!calm && free) { q.ry += ux * .5 + Math.sin(t * .4) * .06; q.rx += uy * .12; } if (shake > .01) q.y += Math.sin(t * 90) * shake * .004;
      const S = Oala.set; S.vis = s.set; if (port()) { S.x = 0; S.y = .225; S.s = .27; } else { S.x = -.205; S.y = -.06; S.s = .54 * Math.min(1, W / H / 1.72); } gl.style.opacity = Math.max(s.a, s.set > .002 ? 1 : 0); if (t > 4 && !document.hidden) { slow += (dt - slow) * .03; if (slow > .026 && (qT += dt) > 1.2) { qT = 0; slow = .016; Oala.lighter(); } }
      Oala.render(q, dt);
    }
    // progresul pe capitol
    const c = B[act]?.cap; nav.forEach(a => { const k = +a.dataset.c; let v = 0; if (k === c) { const i0 = capAt[k], i1 = k < 7 ? capAt[k + 1] : N - 1; v = clamp((T - i0 + 1) / (i1 - i0)); } a.style.setProperty('--p', v.toFixed(3)); });
    requestAnimationFrame(frame);
  }

  /* ---------- pornire ---------- */
  async function start() {
    const L = $('#load'), wait = ms => new Promise(r => setTimeout(r, ms));
    const fonts = Promise.all(['400 40px "Bodoni Moda"', 'italic 600 40px "Bodoni Moda"', '500 40px "Bodoni Moda"', '400 16px "Work Sans"'].map(f => document.fonts.load(f, 'Aramăț€').catch(() => 0)));
    const clip = v1.readyState > 3 ? 0 : new Promise(r => { v1.addEventListener('canplaythrough', r, { once: true }); v1.addEventListener('error', r, { once: true }); });
    // logo-ul se desenează întâi, nederanjat; abia apoi începe munca grea
    await Promise.race([Promise.all([fonts, clip, wait(calm ? 0 : 1350)]), wait(9000)]);
    try { await Oala.init($('#gl'), { stamp: C.brand.stampila }); Oala.engrave(id.anGravat); ok3d = true; } catch (e) { console.warn('Fără WebGL:', e); document.body.classList.add('no3d'); }
    layout(); await cfgInit();
    if (ok3d) await Oala.incalzeste({ ...D0, A: 'rame', B: 'vechi', w: .5, pl: 1, eng: 1, rg: 1, cb: 1, lid: .5 });
    if (!calm) { lenis = new Lenis({ lerp: .11, wheelMultiplier: .9, smoothWheel: true }); }
    history.scrollRestoration = 'manual'; const h = location.hash.slice(1); if (/^[1-7]$/.test(h)) lenis ? lenis.scrollTo(y(capAt[+h]), { immediate: true, force: true }) : scrollTo(0, y(capAt[+h])); else scrollTo(0, 0);
    requestAnimationFrame(frame); await wait(calm ? 0 : 350); ready = true; if (B[Math.round(cur())].sc === 'film') filmStart(); L.classList.add('gata'); setTimeout(() => L.remove(), calm ? 0 : 950);
  }
  let rz; addEventListener('resize', () => { clearTimeout(rz); const at = Math.round(cur()); rz = setTimeout(() => { layout(); lenis?.resize(); lenis ? lenis.scrollTo(y(at), { immediate: true, force: true }) : scrollTo(0, y(at)); }, 120); });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (/^[1-7]$/.test(h) && B[act].cap !== +h) go(capAt[+h]); });
  window.ARAMA = { go, jump, get T() { return cur(); }, N, B }; start();
})();
