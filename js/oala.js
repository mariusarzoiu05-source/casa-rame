/* =========================================================
   OALA 3D: modele, materiale și lumini (three.js)
   Totul e generat din cod: nu există fișiere 3D externe.
   API: Oala.init(canvas) · Oala.render(stare, dt) · Oala.set (configuratorul)
   ========================================================= */
const Oala = (() => {
  const T = THREE, PI = Math.PI, C = Math.cos, S = Math.sin;
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- materiale: culoare liniară, rugozitate, metal, email, bătaie, patină ---------- */
  const MAT = {
    lamina:   { c: [.66, .29, .17], r: .34, m: 1, e: 0, h: 0,   p: 0 },
    batuta:   { c: [.84, .39, .23], r: .36, m: 1, e: 0, h: 1,   p: 0 },
    rame:     { c: [.95, .47, .28], r: .235, m: 1, e: 0, h: .95, p: 0 },
    rameNeted:{ c: [.90, .43, .25], r: .12, m: 1, e: 0, h: 0,   p: 0 },
    ghisa:    { c: [.20, .006, .010], r: .38, m: 0, e: 1, h: 0, p: 0 },
    acciaio:  { c: [.56, .57, .58], r: .17, m: 1, e: 0, h: 0,   p: 0 },
    aluminiu: { c: [.78, .79, .80], r: .34, m: 1, e: 0, h: 0,   p: 0 },
    fier:     { c: [.045, .043, .042], r: .46, m: .75, e: .1, h: 0, p: 0 },
    vechi:    { c: [.42, .19, .11], r: .62, m: .9, e: 0, h: .8, p: 1 },
    alama:    { c: [.82, .54, .20], r: .17, m: 1, e: 0, h: 0,   p: 0 },
    alamaVeche:{ c: [.34, .22, .09], r: .6, m: .9, e: 0, h: 0,  p: .7 },
    cupru:    { c: [.88, .41, .24], r: .17, m: 1, e: 0, h: 0,   p: 0 },
    negru:    { c: [.012, .012, .013], r: .42, m: .2, e: .25, h: 0, p: 0 },
    verde:    { c: [.008, .060, .045], r: .3, m: 0, e: 1, h: 0,  p: 0 },
    cositor:  { c: [.60, .59, .56], r: .36, m: 1, e: 0, h: .12, p: 0 },
    crema:    { c: [.72, .66, .54], r: .35, m: 0, e: .9, h: 0,  p: 0 }
  };

  const NOISE = `
  float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){return .5*vn(p)+.27*vn(p*2.03+1.7)+.15*vn(p*4.1+5.2)+.08*vn(p*8.3+9.1);}`;

  /* Un singur shader pentru orice metal: starea A deasupra liniei uW, starea B dedesubt.
     Linia care urcă transformă un material în altul, cu o margine încinsă. */
  function metal(a, { nor = null, top = 9, rad = 0, low = -9, ring = .2 } = {}) {
    const m = new T.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .06, normalMap: nor, side: T.DoubleSide });
    const A = MAT[a], u = m.userData.u = {
      uCa: { value: new T.Vector3(...A.c) }, uCb: { value: new T.Vector3(...A.c) },
      uPa: { value: vec(A) }, uPb: { value: vec(A) }, uQ: { value: new T.Vector2(A.p, A.p) },
      uW: { value: -5 }, uG: { value: 0 }, uR: { value: ring }, uLim: { value: new T.Vector3(top, rad, low) }
    };
    m.userData.a = m.userData.b = a;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform vec3 uCa,uCb,uLim;uniform vec4 uPa,uPb;uniform vec2 uQ;uniform float uW,uG,uR;${NOISE}`)
        .replace('#include <color_fragment>', `
          float wy=vO.y+(fbm(vO*4.)-.5)*.22, k=smoothstep(uW-.012,uW+.012,wy);
          vec3 cc=mix(uCb,uCa,k); vec4 pp=mix(uPb,uPa,k); float pat=mix(uQ.y,uQ.x,k), mot=fbm(vO*2.4+7.);
          cc*=mix(1.,.80+.42*mot,pp.y); float rg=vn(vec3(length(vO.xz)*70.+vO.y*70.,1.,1.))*.6+vn(vec3(length(vO.xz)*190.+vO.y*190.,4.,1.))*.4; cc*=mix(1.,.72+.56*rg,pp.y*(1.-pp.w)*uR);
          float pz=smoothstep(.40,.60,fbm(vO*3.3+3.)+.12*smoothstep(.5,.0,vO.y));
          cc=mix(cc,mix(vec3(.075,.040,.026),vec3(.09,.27,.22),pz),pat*.88);
          pp.x=mix(pp.x,.86,pat*.8)+(mot-.5)*.08*pp.y+(rg-.5)*.3*uR*pp.y*(1.-pp.w); pp.y=mix(pp.y,.25,pat*.85);
          pp.w*=1.-smoothstep(uLim.x-.03,uLim.x,vO.y); pp.w*=smoothstep(uLim.z,uLim.z+.12,vO.y);
          if(uLim.y>0.)pp.w*=1.-smoothstep(uLim.y-.03,uLim.y,length(vO.xz));
          diffuseColor.rgb=cc;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(pp.x,.05,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pp.y;')
        .replace('#include <normal_fragment_maps>', `
          #ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mapN.xy*=pp.w;normal=normalize(tbn*mapN);
          #endif`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.36,.07)*uG*exp(-abs(wy-uW)*20.);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=pp.z;');
    };
    return m;
  }
  const vec = A => new T.Vector4(A.r, A.m, A.e, A.h);
  /* pune pe material trecerea a -> b, cu linia la fracția w (0..1) din înălțimea [lo, hi] */
  function wipe(m, a, b, w, lo = -.25, hi = 1.85, glow = 1) {
    const u = m.userData.u;
    if (m.userData.a !== a) { m.userData.a = a; u.uCa.value.set(...MAT[a].c); u.uPa.value.copy(vec(MAT[a])); u.uQ.value.x = MAT[a].p; }
    if (m.userData.b !== b) { m.userData.b = b; u.uCb.value.set(...MAT[b].c); u.uPb.value.copy(vec(MAT[b])); u.uQ.value.y = MAT[b].p; }
    u.uW.value = lerp(lo, hi, w);
    u.uG.value = a === b ? 0 : glow * Math.min(1, w * 12, (1 - w) * 12) * 2.2;
  }

  /* ---------- texturi generate ---------- */
  // dă voie paginii să deseneze între două calcule grele
  const pauza = () => new Promise(r => { let ok = 0; const f = () => { if (!ok) { ok = 1; r(); } }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 80); });
  async function hammerTex() {                       // adâncituri de ciocan, în fagure ușor neregulat
    const co = 12, ro = 14, W = 768, H = Math.round(W * ro * .866 / co), cs = W / co, rs = H / ro;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P = Array.from({ length: ro }, (_, j) => Array.from({ length: co }, (_, i) => [(i + (j % 2 ? .5 : 0) + (rnd() - .5) * .26) * cs, (j + (rnd() - .5) * .30) * rs, .82 + rnd() * .36]));
    const h = new Float32Array(W * H), kk = .075;
    let t0 = performance.now(); for (let y = 0; y < H; y++) { if (performance.now() - t0 > 9) { await pauza(); t0 = performance.now(); } for (let x = 0; x < W; x++) {
      const j0 = Math.floor(y / rs), i0 = Math.floor(x / cs); let s = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const j = j0 + dj, i = i0 + di, jj = (j + ro * 2) % ro, ii = (i + co * 2) % co, p = P[jj][ii];
        const dx = (x - p[0] - (i - ii) * cs) / cs, dy = (y - p[1] - (j - jj) * rs) / cs, d = dx * dx + dy * dy;
        if (d < 1.6) s += Math.exp(-d * p[2] / kk);
      }
      h[y * W + x] = -kk * Math.log(s + 1e-9);
    } }
    await pauza();
    const D = new Uint8Array(W * H * 4), G = 60;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W], Y = h[((y + 1) % H) * W + x] - h[((y + H - 1) % H) * W + x];
      let nx = -X * G * .15, ny = -Y * G * .15; const l = Math.hypot(nx, ny, 1), o = (y * W + x) * 4;
      D[o] = (nx / l * .5 + .5) * 255; D[o + 1] = (ny / l * .5 + .5) * 255; D[o + 2] = (1 / l * .5 + .5) * 255; D[o + 3] = 255;
    }
    const t = new T.DataTexture(D, W, H, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  async function marbleTex() {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
    const R = new Float32Array(65536).map(() => Math.random()), f = v => v * v * (3 - 2 * v);
    const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j), q = (a, b) => R[((b & 255) << 8) | (a & 255)]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
    const fb = (x, y) => .5 * n(x, y) + .25 * n(x * 2, y * 2) + .125 * n(x * 4, y * 4) + .0625 * n(x * 8, y * 8);
    let t0 = performance.now(); for (let y = 0; y < N; y++) { if (performance.now() - t0 > 9) { await pauza(); t0 = performance.now(); } for (let x = 0; x < N; x++) {
      const u = x / N * 5, v = y / N * 5, w = fb(u + 9, v + 3) * 3.2;
      const a = Math.abs(S((u * .8 + v * 1.1 + w) * 2.1)), b = Math.abs(S((u * 1.7 - v * .7 + w * 1.4) * 1.9 + 2));
      const vein = Math.pow(1 - a, 16) * .55 + Math.pow(1 - b, 30) * .4, cl = fb(u * .7 + 20, v * .7) * .16, L = 243 - 120 * vein * fb(u * 2, v * 2 + 40) * 1.7 - 90 * cl, o = (y * N + x) * 4;
      im.data[o] = L; im.data[o + 1] = L; im.data[o + 2] = L * .985; im.data[o + 3] = 255;
    } }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
  }
  function blobTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 30, 128, 128, 128);
    r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.45, 'rgba(0,0,0,.55)'); r.addColorStop(.75, 'rgba(0,0,0,.16)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c);
  }

  /* ---------- geometrie ---------- */
  // profil [r, y, rază de rotunjire] -> polilinie fină
  function fillet(P, n = 7, step = .05) {
    const out = [];
    const push = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)); for (let i = 1; i <= k; i++) out.push([lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k)]); };
    let cur = P[0].slice(0, 2); out.push(cur);
    for (let i = 1; i < P.length; i++) {
      const p = P[i], q = P[i + 1], R = p[2] || 0;
      if (!q || !R) { push(cur, p); cur = [p[0], p[1]]; continue; }
      const u = [cur[0] - p[0], cur[1] - p[1]], v = [q[0] - p[0], q[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), d = Math.min(R, lu * .95, lv * .5);
      const a = [p[0] + u[0] / lu * d, p[1] + u[1] / lu * d], b = [p[0] + v[0] / lv * d, p[1] + v[1] / lv * d]; push(cur, a);
      for (let j = 1; j <= n; j++) { const t = j / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * p[0] + t * t * b[0], s * s * a[1] + 2 * s * t * p[1] + t * t * b[1]]); }
      cur = b;
    }
    return out;
  }
  const nrm = P => P.map((_, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
  function lathe(P, { seg = 144, planar = false, morph = null, uv = 1.571 } = {}) {
    const N = nrm(P), M = morph && nrm(morph), J = P.length, pos = [], nor = [], uvs = [], mp = [], mn = [], idx = []; let L = 0;
    const len = P.map((p, j) => (L += j ? Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1]) : 0));
    for (let i = 0; i <= seg; i++) {
      const f = i / seg * 2 * PI, c = C(f), s = S(f);
      for (let j = 0; j < J; j++) {
        const [r, y] = P[j], [a, b] = N[j]; pos.push(r * c, y, r * s); nor.push(a * c, b, a * s);
        planar ? uvs.push(r * c / uv, r * s / uv) : uvs.push(i / seg * 4, len[j] / (uv * 1.0104));
        if (morph) { const [q, z] = morph[j], [d, e] = M[j]; mp.push(q * c, z, q * s); mn.push(d * c, e, d * s); }
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < J - 1; j++) { const a = i * J + j, b = a + 1, c = a + J, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    if (morph) { g.morphAttributes.position = [new T.Float32BufferAttribute(mp, 3)]; g.morphAttributes.normal = [new T.Float32BufferAttribute(mn, 3)]; }
    return g;
  }
  // bară turnată: secțiune eliptică variabilă de-a lungul unei curbe
  function sweep(pts, rx, ry, n = 90, k = 18, close = false) {
    const cu = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), close, 'centripetal'), F = cu.computeFrenetFrames(n, close), pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = cu.getPointAt(t), a = rx(t), b = ry(t), N = F.normals[i], B = F.binormals[i];
      for (let j = 0; j <= k; j++) { const f = j / k * 2 * PI, x = C(f) * a, y = S(f) * b; pos.push(p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + 1, c = a + k + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // sudează normalele la îmbinare
    const nr = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (k + 1), b = a + k; const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, z) || 1; nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l); }
    return g;
  }
  const ball = (x, y, z, a, b, c) => { const g = new T.SphereGeometry(1, 28, 18); g.scale(a, b, c); g.translate(x, y, z); return g; };
  function loopHandle(r, y, w = .23, out = .40, up = .30, th = .043) {
    const g = [], x0 = r - .005;
    g.push(sweep([[x0 + .012, y - .10, -w], [x0 + .045, y + .02, -w], [x0 + out * .55, y + up * .62, -w * 1.02], [x0 + out * .93, y + up * .97, -w * .80], [x0 + out * 1.04, y + up * 1.08, -w * .3], [x0 + out * 1.04, y + up * 1.08, w * .3], [x0 + out * .93, y + up * .97, w * .80], [x0 + out * .55, y + up * .62, w * 1.02], [x0 + .045, y + .02, w], [x0 + .012, y - .10, w]],
      t => th * (1 + .30 * S(PI * t) ** 4) * (.72 + .28 * Math.min(1, Math.min(t, 1 - t) * 9)), t => th * (1 + .30 * S(PI * t) ** 4) * (1.5 - .5 * Math.min(1, Math.min(t, 1 - t) * 7)), 110, 18));
    for (const s of [-1, 1]) { g.push(ball(x0 + .004, y - .055, s * w, .030, .115, .080)); g.push(ball(x0 + .034, y - .075, s * w, .020, .028, .028)); }
    return g;
  }
  function longHandle(r, y, L = 1.55, th = 1) {
    const x = r, E = [x + L, y + .40];
    const g = [sweep([[x - .02, y - .02, 0], [x + .10, y + .02, 0], [x + .34, y + .13, 0], [x + L * .6, y + .29, 0], [E[0], E[1], 0]], t => .030 * th * (1 + .3 * S(PI * t)), t => (t < .12 ? lerp(.105, .052, t / .12) : lerp(.052, .088, (t - .12) / .88)) * th, 80, 18)];
    g.push(ball(E[0] - .01, E[1] - .002, 0, .045 * th, .030 * th, .088 * th)); const ring = new T.TorusGeometry(.085 * th, .026 * th, 14, 40); ring.rotateX(PI / 2); ring.rotateZ(.2); ring.translate(E[0] + .075, E[1] + .015, 0); g.push(ring);
    g.push(ball(x + .002, y - .02, 0, .026, .10, .165)); for (const z of [-.105, 0, .105]) g.push(ball(x + .028, y - .035 + (z ? .02 : -.04), z, .016, .024, .024));
    return g;
  }
  const KNOB = y => fillet([[.15, y - .01], [.15, y + .012, .008], [.085, y + .035, .02], [.066, y + .10, .03], [.105, y + .150, .03], [.185, y + .168, .03], [.188, y + .205, .03], [.10, y + .245, .06], [0, y + .25]], 6, .03);

  /* ---------- piesele ---------- */
  let hammer, marble, blob; const mk = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = false; return o; };
  function profile(R, H, base, wall = .035) {   // exterior + interior, același parcurs
    const o = fillet([[0, 0], [base, 0, .24 * Math.min(1, H)], [R, H * .94, .02], [R + .05, H * .955, .018], [R + .055, H, .02], [R - .005, H, .012]], 8, .045);
    const i = fillet([[R - .005, H], [R - wall, H * .965, .02], [base - wall * .4, .05, .20 * Math.min(1, H)], [0, .05]], 8, .045); return [o, i];
  }
  const dome = (R, y, h) => fillet([[R + .012, y - .004], [R + .012, y + .026, .012], [R - .055, y + .028, .02], [R - .115, y - .004, .03], [R - .15, y + .012, .03]], 5, .03).concat(Array.from({ length: 26 }, (_, k) => { const t = (k + 1) / 26, r = (R - .15) * (1 - t); return [r, y + .012 + h * (1 - (r / (R - .15)) ** 2) ** .92]; }));

  function build(kind, { morph = false, bodyM = 'rame', handM = 'alama', inM = 'cositor' } = {}) {
    const g = new T.Group(), P = { g, kind }; let R = 1, H = 1, base = .94;
    if (kind === 'casseruola') { H = 1.02; base = .95; } if (kind === 'padella') { R = 1.18; H = .34; base = .92; } if (kind === 'tegame') { R = 1.16; H = .60; base = 1.04; }
    P.h = H; const body = P.body = metal(bodyM, { nor: hammer, top: kind === 'moka' ? 9 : H * .93, low: .03, ring: kind === 'moka' ? 0 : morph ? .42 : .2 }), hand = P.hand = metal(handM, { ring: 0 }), inn = P.inn = metal(inM, { nor: hammer, low: .02, ring: .42 });
    if (kind === 'moka') return moka(P, body, hand, inn);
    const [o, i] = profile(R, H, base); let mo, mi;
    if (morph) { let L = 0; const Lt = [...o, ...i.slice(1)]; const flat = (pts, y, inside) => { let l = 0; const ls = pts.map((p, j) => (l += j ? Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) : 0)), mx = l; return pts.map((p, j) => [(inside ? 1 - ls[j] / mx : ls[j] / mx) * 1.42, y + .10 * (inside ? 1 : 1)]); }; mo = flat(o, .45, false); mi = flat(i, .475, true); }
    P.outer = mk(lathe(o, { morph: mo }), body); P.inner = mk(lathe(i, { morph: mi }), inn, false); g.add(P.outer, P.inner);
    const hg = P.handles = new T.Group(); g.add(hg);
    if (kind === 'oala') for (const s of [0, PI]) { const q = new T.Group(); q.rotation.y = s; loopHandle(.985, .70).forEach(x => q.add(mk(x, hand))); hg.add(q); }
    if (kind === 'tegame') for (const s of [0, PI]) { const q = new T.Group(); q.rotation.y = s; loopHandle(1.15, .40, .26, .30, .08, .05).forEach(x => q.add(mk(x, body))); hg.add(q); }
    if (kind === 'casseruola') longHandle(.985, .74, 1.45).forEach(x => hg.add(mk(x, hand)));
    if (kind === 'padella') longHandle(1.14, .24, 1.75).forEach(x => hg.add(mk(x, hand)));
    if (kind === 'oala' || kind === 'tegame') {
      const l = P.lid = new T.Group(), lr = R - .02, lh = kind === 'oala' ? .27 : .17; P.lidM = metal(bodyM, { nor: hammer, rad: lr - .11 });
      const D = dome(lr, H + .006, lh); l.add(mk(lathe(D, { planar: true }), P.lidM)); l.add(mk(lathe([[0, H + lh - .02], [lr * .5, H + lh * .72], [lr * .86, H], [lr, H - .002]], { planar: true }), inn, false));
      l.add(mk(lathe(KNOB(H + lh + .008), { seg: 48 }), hand)); g.add(l);
    }
    return P;
  }
  function moka(P, body, hand, inn) {
    const g = P.g; P.h = 1.75; const oct = (pts) => { const G = lathe(pts, { seg: 8 }).toNonIndexed(); G.computeVertexNormals(); return G; };
    const st = mk(oct(fillet([[0, 0], [.52, 0], [.545, .03], [.43, .62], [.40, .66]], 2, .3)), body), up = mk(oct(fillet([[.40, .76], [.42, .80], [.40, .92], [.55, 1.52], [.555, 1.56]], 2, .4)), body);
    const ring = mk(lathe(fillet([[.40, .64], [.475, .655, .01], [.475, .77, .01], [.39, .78]], 4, .04), { seg: 72 }), body), lid = mk(oct([[.575, 1.555], [.58, 1.60], [.30, 1.70], [.0, 1.74]]), body);
    g.add(st, up, ring, lid);
    g.add(mk(lathe(fillet([[.05, 1.72], [.045, 1.78, .02], [.085, 1.83, .03], [.07, 1.90, .03], [0, 1.91]], 5, .03), { seg: 32 }), hand));
    const h = new T.Group(); [sweep([[.50, 1.47, 0], [.72, 1.53, 0], [.93, 1.46, 0], [.95, 1.22, 0], [.86, .92, 0]], t => .040 + .02 * S(PI * t), t => .062, 70, 14)].forEach(x => h.add(mk(x, hand))); g.add(h);
    const sp = mk(sweep([[-.42, 1.30, 0], [-.58, 1.46, 0], [-.70, 1.585, 0]], t => lerp(.10, .035, t), t => lerp(.17, .06, t), 20, 12), body); g.add(sp);
    g.add(mk(ball(0, .42, .47, .035, .035, .03), hand)); return P;
  }

  /* ---------- gravură și ștampilă ---------- */
  const DISP = '"Bodoni Moda",Didot,serif';
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return { c, g: c.getContext('2d'), t }; }
  function engraver(r0, r1, y0, y1, half) {      // plăcuță lustruită pe peretele curb al oalei
    const X = canvasTex(1024, 256), B = canvasTex(1024, 256); B.t.colorSpace = T.NoColorSpace;
    const pos = [], uv = [], nor = [], idx = [], n = 48; for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const f = PI / 2 - lerp(-half, half, i / n), r = j ? r1 : r0; pos.push(C(f) * r, j ? y1 : y0, S(f) * r); nor.push(C(f), 0, S(f)); uv.push(i / n, j); }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.MeshPhysicalMaterial({ map: X.t, bumpMap: B.t, bumpScale: .5, metalness: .55, roughness: .3, transparent: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), o = new T.Mesh(g, m); let last = null;
    return { o, m, draw(txt, col = '#eda376') {
      if (txt + col === last) return; last = txt + col;
      for (const [q, base, ink] of [[X, col, '#3a1609'], [B, '#fff', '#000']]) {
        const k = q.g; k.clearRect(0, 0, 1024, 256); k.fillStyle = base; k.beginPath(); k.roundRect(6, 6, 1012, 244, 122); k.fill(); k.strokeStyle = ink; k.lineWidth = 4; k.beginPath(); k.roundRect(24, 24, 976, 208, 104); k.stroke();
        let s = 150; do { k.font = `italic 600 ${s}px ${DISP}`; s -= 4; } while (k.measureText(txt).width > 880 && s > 30);
        k.textAlign = 'center'; k.textBaseline = 'middle'; if (q === X) { k.fillStyle = '#ffd9bd'; k.fillText(txt, 513, 137); } k.fillStyle = ink; k.fillText(txt, 512, 133); q.t.needsUpdate = true;
      }
    } };
  }
  function stamp(txt) {
    const X = canvasTex(1024, 1024), B = canvasTex(1024, 1024); B.t.colorSpace = T.NoColorSpace;
    for (const [q, bg, ink] of [[X, '#f0a87c', '#451a0a'], [B, '#fff', '#000']]) {
      const k = q.g; k.fillStyle = bg; k.beginPath(); k.arc(512, 512, 508, 0, 7); k.fill();
      if (q === X) { k.globalAlpha = .10; for (let r = 10; r < 508; r += 5) { k.strokeStyle = r % 2 ? '#fff' : '#5a2410'; k.lineWidth = 1.6; k.beginPath(); k.arc(512, 512, r, 0, 7); k.stroke(); } k.globalAlpha = 1; }
      k.strokeStyle = k.fillStyle = ink; k.lineCap = k.lineJoin = 'round';
      for (const [r, w] of [[492, 9], [368, 6], [350, 3]]) { k.lineWidth = w; k.beginPath(); k.arc(512, 512, r, 0, 7); k.stroke(); }
      k.save(); k.translate(512, 520); k.scale(5.2, 5.2); k.translate(-60, -58); k.lineWidth = 3.4; k.stroke(new Path2D('M38 84L60 34L82 84M46 68H74')); k.lineWidth = 2.8; k.stroke(new Path2D('M42 30Q60 22 78 30')); k.beginPath(); k.arc(60, 23, 3.4, 0, 7); k.fill(); k.restore();
      k.font = `500 66px ${DISP}`; k.textAlign = 'center'; k.textBaseline = 'middle'; const st = 2 * PI / txt.length; [...txt].forEach((c, i) => { k.save(); k.translate(512, 512); k.rotate(i * st); k.fillText(c, 0, -429); k.restore(); }); q.t.needsUpdate = true;
    }
    const g = new T.CircleGeometry(.70, 96), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, -.004, y); u.setXY(i, x / 1.4 + .5, y / 1.4 + .5); g.attributes.normal.setXYZ(i, 0, -1, 0); }
    return new T.Mesh(g, new T.MeshPhysicalMaterial({ map: X.t, bumpMap: B.t, bumpScale: 1.6, metalness: 1, roughness: .27, side: T.DoubleSide }));
  }

  /* ---------- ragù care fierbe încet, cu frunze de busuioc ---------- */
  function ragu(R) {
    const m = new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .35, clearcoatRoughness: .3, envMap: sc.environment, envMapIntensity: .22, specularIntensity: .8 }), u = m.userData.t = { value: 0 };
    m.onBeforeCompile = s => {
      s.uniforms.uT = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform float uT;uniform mat3 normalMatrix;${NOISE}
        float bub(vec2 p,float k,float sp){vec2 c=floor(p*k);float h=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=c+vec2(i,j);float a=h31(vec3(g,k)),b=h31(vec3(g,k+7.));vec2 q=(g+.2+.6*vec2(a,b))/k;float f=fract(uT*sp*(.6+a)+b),r=.36*f/k*step(.42,a);h+=sqrt(max(0.,r*r-dot(p-q,p-q)))*smoothstep(1.,.93,f)*.9;}return h;}
        float ht(vec2 p){vec2 w=p+.05*vec2(vn(vec3(p*3.,uT*.12)),vn(vec3(p*3.+9.,uT*.12)));return .11*fbm(vec3(w*4.5,uT*.07))+.05*vn(vec3(w*15.,1.))+.008*vn(vec3(w*42.,2.))+bub(p,3.2,.30)+bub(p+3.,6.5,.45);}`)
        .replace('#include <color_fragment>', `vec2 pz=vO.xz;float h0=ht(pz),e=.006;vec2 dh=vec2(ht(pz+vec2(e,0.))-h0,ht(pz+vec2(0.,e))-h0)/e;
          float oil=smoothstep(.46,.74,fbm(vec3(pz*3.2,uT*.05+4.)));diffuseColor.rgb=mix(vec3(.30,.020,.005),vec3(.50,.075,.008),oil*.75)*(.45+5.*h0);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.42,.16,oil);')
        .replace('#include <normal_fragment_maps>', 'normal=normalize(normalMatrix*normalize(vec3(-dh.x*1.1,1.,-dh.y*1.1)));');
    };
    const g = new T.Group(), d = new T.Mesh(new T.CircleGeometry(R, 72).rotateX(-PI / 2), m); g.add(d); [[.16, .10, .4], [-.02, -.10, 2.5], [.24, -.16, 4.4]].forEach(([x, z, a], i) => { const f = leaf(.20 + i * .02); f.position.set(x, .05 + i * .008, z); f.rotation.set(.1, a, -.12); g.add(f); }); return { g, t: u };
  }
  function leaf(L) {
    const n = 14, w = 8, pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= w; j++) { const t = i / n, v = j / w * 2 - 1, b = Math.pow(S(PI * Math.pow(t, .8)), .8) * .36; pos.push((t - .5) * L * 2, (-.30 * (1 - v * v) * b + .16 * S(t * PI) - .05 * S(t * 26) * Math.abs(v) * b) * L * 1.5, v * b * L * 2); }
    for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const a = i * (w + 1) + j; idx.push(a, a + 1, a + w + 1, a + 1, a + w + 2, a + w + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, leaf.m ??= new T.MeshPhysicalMaterial({ color: 0x256a1a, roughness: .5, clearcoat: .3, clearcoatRoughness: .4, envMap: sc.environment, envMapIntensity: .4, side: T.DoubleSide })); m.castShadow = true; return m;
  }
  function vapor() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + i * 1.25, x = 64 + C(a) * r, y = 64 + S(a) * r, z = 26 - i * .4, G = q.createRadialGradient(x, y, 0, x, y, z); G.addColorStop(0, 'rgba(255,255,255,.10)'); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); }
    const t = new T.CanvasTexture(c), g = new T.Group(); for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0xfff2e2, opacity: 0 })); m.userData.f = i / 12; g.add(m); } return g;
  }

  /* ---------- farfurie de majolică, spartă în cioburi care se potrivesc ---------- */
  function majolica() {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.translate(512, 512); g.fillStyle = '#f3efe4'; g.fillRect(-512, -512, 1024, 1024);
    const ring = (r, w, k) => { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, B = '#1d4f9c', Y = '#e0a126', V = '#3b7d4a';
    ring(497, 22, B); ring(470, 6, Y); ring(322, 9, B); ring(306, 4, Y);
    for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * PI / 8); g.translate(0, -396); if (i % 2) { g.fillStyle = Y; g.beginPath(); g.ellipse(0, 0, 33, 42, 0, 0, 7); g.fill(); g.fillStyle = '#f4c95c'; g.beginPath(); g.ellipse(-9, -10, 12, 17, .3, 0, 7); g.fill(); g.fillStyle = V; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 40, 22, 27, 10, s * .6, 0, 7); g.fill(); } } else { g.fillStyle = B; for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * PI / 4); g.beginPath(); g.ellipse(0, -27, 9, 20, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = Y; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); } g.restore(); }
    for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * PI / 6); g.fillStyle = k % 2 ? B : '#6d9bd4'; g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(54, -120, 44, -210, 0, -262); g.bezierCurveTo(-44, -210, -54, -120, 0, -40); g.fill(); g.strokeStyle = '#f3efe4'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -222); g.stroke(); g.restore(); }
    g.fillStyle = Y; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); ring(46, 7, B); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function cioburi() {
    const g = new T.Group(), top = new T.MeshPhysicalMaterial({ map: majolica(), roughness: .22, clearcoat: .8, clearcoatRoughness: .1, side: T.DoubleSide, envMapIntensity: .75 }), clay = new T.MeshStandardMaterial({ color: 0xb8704a, roughness: .9, side: T.DoubleSide, envMapIntensity: .6 });
    const N = 7, hgt = q => .20 * T.MathUtils.smoothstep(q, .50, .74) + .05 * q, cut = [.0, .82, 1.75, 2.62, 3.65, 4.48, 5.52].map(a => a), jag = (i, v) => .11 * S(v * 9 + i * 2.1) + .07 * S(v * 23 + i * 5), rin = a => .40 + .07 * S(a * 3 + 1) + .035 * S(a * 11);
    const part = (F, nu, nv) => { // F(u,v) -> [x,z]
      const P = [], U = [], I = [], th = .038; for (const l of [0, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, z] = F(i / nu, j / nv), q = Math.hypot(x, z); P.push(x, hgt(q) - l * th, z); U.push(x / 2 + .5, .5 - z / 2); }
      const K = nv + 1, M = (nu + 1) * K; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * K + j; I.push(a, a + 1, a + K, a + 1, a + K + 1, a + K); }
      const face = new T.BufferGeometry(); face.setAttribute('position', new T.Float32BufferAttribute(P.slice(0, M * 3), 3)); face.setAttribute('uv', new T.Float32BufferAttribute(U.slice(0, M * 2), 2)); face.setIndex(I); face.computeVertexNormals();
      const E = []; for (let j = 0; j < nv; j++) E.push([j, j + 1], [nu * K + j, nu * K + j + 1]); for (let i = 0; i < nu; i++) E.push([i * K, (i + 1) * K], [i * K + nv, (i + 1) * K + nv]); const J = I.map(x => x + M); for (const [a, b] of E) J.push(a, b, a + M, b, b + M, a + M);
      const back = new T.BufferGeometry(); back.setAttribute('position', new T.Float32BufferAttribute(P, 3)); back.setIndex(J); const flat = back.toNonIndexed(); flat.computeVertexNormals(); const G = new T.Group(); let cx = 0, cy = 0, cz = 0; for (let i = 0; i < M; i++) { cx += P[i * 3] / M; cy += P[i * 3 + 1] / M; cz += P[i * 3 + 2] / M; } face.translate(-cx, -cy, -cz); flat.translate(-cx, -cy, -cz); G.add(new T.Mesh(face, top), new T.Mesh(flat, clay)); G.userData.c = [cx, cy, cz]; return G; };
    for (let i = 0; i < N; i++) { const a0 = cut[i], a1 = i === N - 1 ? 2 * PI : cut[i + 1]; g.add(part((u, v) => { const t = lerp(a0 + jag(i, v) * (1 - v * .3), a1 + jag((i + 1) % N, v) * (1 - v * .3), u), q = lerp(rin(t), 1, v); return [C(t) * q, S(t) * q]; }, 14, 12)); }
    g.add(part((u, v) => { const t = u * 2 * PI, q = v * rin(t); return [C(t) * q, S(t) * q]; }, 40, 6)); return g;
  }

  /* ---------- scenă ---------- */
  let rag, abur, cio, ren, sc, cam, root, tilt, spin, off, H0, plinth, shadow, eng, stp, W = 1, H = 1, key; const D = 13, FOV = 24; const S0 = {};
  function studio() {
    const s = new T.Scene(), box = (w, h, x, y, z, i, c = [1, .95, .87]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c[0] * i, c[1] * i, c[2] * i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(.115, .105, .095), side: T.BackSide })));
    box(5, 6, -7, 3.2, 4.5, 6.5); box(1.3, 8, 7.5, 2, 3.4, 11, [1, .93, .82]); box(6, 3.4, 0, 8, 1, 6); box(1.6, 6, -6, 1, -6, 7, [.8, .95, 1]); box(1.6, 6, 6, 1, -6.5, 8, [1, .85, .7]);
    box(9, 2.4, 0, -6, 5, .55, [1, .7, .5]); box(9, 4.5, 1, 1.5, 11, .62, [1, .92, .84]); box(3, 5, -4.5, .5, 9, 1.1);
    const p = new T.PMREMGenerator(ren), t = p.fromScene(s, .012).texture; p.dispose(); return t;
  }
  /* se construiește în pași mici, ca logo-ul de la încărcare să rămână fluid */
  async function init(cv, opt = {}) {
    ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    sc = new T.Scene(); cam = new T.PerspectiveCamera(FOV, 1, .5, 60); cam.position.set(0, 0, D); await pauza(); sc.environment = studio(); await pauza();
    key = new T.DirectionalLight(0xfff0dc, 1.7); key.position.set(-4, 8, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); key.shadow.radius = 5; key.shadow.bias = -.0006; sc.add(key);
    hammer = await hammerTex(); marble = await marbleTex(); blob = blobTex(); await pauza();
    root = new T.Group(); tilt = new T.Group(); spin = new T.Group(); off = new T.Group(); sc.add(root); root.add(tilt); tilt.add(spin); spin.add(off); off.position.y = -.62;
    H0 = build('oala', { morph: true }); off.add(H0.g); await pauza(); stp = stamp(opt.stamp || 'ARAMĂ • FATTA A MANO • TRANSILVANIA • '); off.add(stp);
    eng = engraver(.990, 1.002, .30, .66, .74); off.add(eng.o);
    plinth = new T.Group(); const pm = new T.MeshPhysicalMaterial({ map: marble, roughness: .22, envMapIntensity: .55, clearcoat: .4, clearcoatRoughness: .15 }); const pl = new T.Mesh(lathe(fillet([[0, -.26], [1.56, -.26, .03], [1.62, -.2, .02], [1.62, -.035, .03], [1.58, 0, .02], [0, 0]], 5, .1), { planar: true, uv: 3.4 }), pm); pl.receiveShadow = true; plinth.add(pl);
    shadow = new T.Mesh(new T.PlaneGeometry(2.7, 2.7), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); shadow.rotation.x = -PI / 2; shadow.position.y = .004; plinth.add(shadow); off.add(plinth); plinth.position.y = -.004;
    await pauza(); rag = ragu(.955); off.add(rag.g); rag.g.visible = false; abur = vapor(); root.add(abur); await pauza(); cio = cioburi(); sc.add(cio); cio.visible = false;
    resize(); return api;
  }
  let qual = 1;
  function lighter() { if (qual > .56) { qual *= .82; resize(); } }      // laptop lent: scade rezoluția 3D, nu fluiditatea
  function resize() { W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, W > 1700 ? 1.35 : 1.75) * qual); ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  /* pregătește plăcile video din timp: shaderele se compilează în paralel, fără să blocheze pagina */
  async function incalzeste(stare) {
    await pauza(); if (ren.compileAsync) await Promise.race([ren.compileAsync(sc, cam).catch(() => 0), new Promise(r => setTimeout(r, 6000))]);
    await pauza(); render(stare); await pauza(); SET.vis = 1; render(stare); SET.vis = 0; await pauza();
  }
  const visH = () => 2 * D * Math.tan(FOV * PI / 360);

  /* s: x,y (fracții de ecran față de centru), s (mărime: fracție din înălțime), rx, ry, rz, lid, form, han, pl, eng, a (vizibil)
     A,B,w = materialul de plecare, cel de sosire și cât s-a schimbat */
  function render(s) {
    const show = s.a > .004, conf = SET.vis > .002; if (!show && !conf) { if (S0.blank) return; ren.clear(); S0.blank = 1; return; } S0.blank = 0;
    root.visible = show;
    if (show) {
      const vh = visH(), vw = vh * W / H, k = s.s * vh / 1.75; root.position.set(s.x * vw, s.y * vh, s.z || 0); root.scale.setScalar(Math.max(.0001, k)); root.rotation.z = s.rz; tilt.rotation.x = s.rx; spin.rotation.y = s.ry;
      const f = clamp(s.form); H0.outer.morphTargetInfluences[0] = H0.inner.morphTargetInfluences[0] = 1 - f;
      const l = s.lid, L = H0.lid; L.visible = l < .985; L.position.set(l * .5, l * l * 2.6, 0); L.rotation.z = -l * .7; L.scale.setScalar(lerp(1, .85, l));
      const h = clamp(s.han); H0.handles.visible = h > .01; H0.handles.children.forEach(q => { q.children.forEach(m => m.position.x = (1 - h) * 1.3); q.scale.setScalar(lerp(.6, 1, h)); });
      const A = LOOK[s.A] || LOOK.rame, B = LOOK[s.B] || A, w = s.w; wipe(H0.body, A.b, B.b, w); wipe(H0.lidM, A.b, B.b, w); wipe(H0.hand, A.h, B.h, w); wipe(H0.inn, A.i, B.i, w, -.2, 1.25);
      plinth.visible = s.pl > .01; plinth.position.y = -.004 - (1 - s.pl) * 1.6; plinth.scale.setScalar(lerp(.7, 1, s.pl)); plinth.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = clamp(s.pl * 1.4 - .4); } });
      stp.visible = f > .97 && s.rx < .1; eng.o.visible = s.eng > .01; eng.m.opacity = s.eng;
      const now = performance.now() / 1000, rg = s.rg || 0; rag.g.visible = abur.visible = rg > .01; if (rg > .01) {
        rag.g.position.y = lerp(.12, .70, rg); rag.g.scale.set(lerp(.93, 1, rg), 1, lerp(.93, 1, rg)); rag.t.value = now;
        abur.children.forEach((m, i) => { const f = (now * .11 + m.userData.f) % 1, a = i * 2.4; m.position.set(C(a) * .42 + S(now * .5 + i) * .12 * f, .25 + f * 1.75, .5); m.scale.setScalar(.75 + f * 1.25); m.rotation.z = i + now * .06; m.material.opacity = S(PI * f) ** 1.3 * .50 * rg; });
      }
    }
    const cb = s.cb || 0; cio.visible = show && cb > .01; if (cio.visible) {   // cioburile pleacă din farfuria întreagă și plutesc în jurul oalei
      const vh = visH(), vw = vh * W / H, now = performance.now() / 1000, e = 1 - (1 - clamp(cb)) ** 2, z = .165 * vh * Math.min(1, W / H / 1.3 + .1); cio.position.set((s.x + .02) * vw, (s.y - .02) * vh, -1.2); cio.rotation.x = 1.05; cio.rotation.y = .3; cio.scale.setScalar(z * 1.38 * Math.min(1, cb * 5));
      cio.children.forEach((g, i) => { const [x, y, zz] = g.userData.c, mid = i === cio.children.length - 1, a = Math.atan2(zz, x), d = mid ? 0 : e * (.74 + .16 * S(i * 2.7)), b = S(now * .5 + i * 1.7) * .05 * e; g.position.set(x + C(a) * d * 1.12, y + e * (mid ? 1.15 : .35 * S(i * 1.9)) + b, zz + S(a) * d * .92 + (mid ? -.72 * e : 0)); g.rotation.set(e * S(i * 1.3) * 1.0 + b, e * C(i * 2.2) * .9 + now * .05 * e, e * S(i * 2.9 + 1) * .9); });
    }
    SET.update(); ren.render(sc, cam);
  }
  const LOOK = {
    foaie: { b: 'lamina', h: 'alama', i: 'lamina' }, batuta: { b: 'batuta', h: 'alama', i: 'lamina' }, cositor: { b: 'batuta', h: 'alama', i: 'cositor' },
    rame: { b: 'rame', h: 'alama', i: 'cositor' }, ghisa: { b: 'ghisa', h: 'alama', i: 'crema' }, acciaio: { b: 'acciaio', h: 'acciaio', i: 'acciaio' }, vechi: { b: 'vechi', h: 'alamaVeche', i: 'vechi' }
  };

  /* ---------- setul din configurator: masă rotativă de marmură ---------- */
  const SET = {
    vis: 0, x: -.2, y: -.05, s: .5, ang: 0, vel: 0, target: null, P: {}, on: new Set(), fin: 'lucios', han: 'alama', g: null,
    BASE: { casseruola: 'rame', padella: 'fier', tegame: 'ghisa', moka: 'aluminiu' }, ORD: ['casseruola', 'padella', 'tegame', 'moka'],
    async make() {
      if (this.g) return; const g = this.g = new T.Group(); this.r = new T.Group(); g.add(this.r); sc.add(g); g.visible = false;
      const tb = new T.Mesh(lathe(fillet([[0, -.24], [2.76, -.24, .03], [2.83, -.18, .02], [2.83, -.035, .03], [2.78, 0, .02], [0, 0]], 5, .12), { planar: true, uv: 5 }), new T.MeshPhysicalMaterial({ map: marble, roughness: .2, envMapIntensity: .6, clearcoat: .5, clearcoatRoughness: .12 })); tb.receiveShadow = true; this.r.add(tb);
      for (const [i, k] of this.ORD.entries()) {
        await pauza(); const b = MAT[this.BASE[k]], p = build(k === 'casseruola' ? 'casseruola' : k, { bodyM: this.BASE[k], handM: k === 'moka' ? 'negru' : 'alama', inM: k === 'tegame' ? 'crema' : k === 'padella' ? 'fier' : 'cositor' });
        const sc0 = { casseruola: .92, padella: .86, tegame: .88, moka: .80 }[k], a = i * PI / 2, w = new T.Group(); p.a = a; p.k = 0; p.sc = sc0; w.position.set(S(a) * 1.40, 0, C(a) * 1.40); w.rotation.y = a; const t = new T.Group(); t.rotation.y = { casseruola: -.55, padella: -.6, tegame: .25, moka: -.5 }[k]; t.add(p.g); w.add(t); p.w = w;
        const sh = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); sh.rotation.x = -PI / 2; sh.position.y = .005; sh.scale.setScalar(k === 'moka' ? .55 : k === 'casseruola' ? .92 : 1.05); w.add(sh); p.sh = sh;
        if (k === 'casseruola') { p.e = engraver(.982, 1.0, .27, .63, .74); p.g.rotation.y = 0; p.e.o.rotation.y = .55; p.g.add(p.e.o); }
        if (k === 'tegame') { p.e = engraver(1.10, 1.142, .15, .45, .56); p.e.o.rotation.y = -.25; p.g.add(p.e.o); }
        this.P[k] = p; this.r.add(w);
      }
      // materiale derivate din finisaj
      for (const k of this.ORD) for (const f of ['lucios', 'mat', 'batut']) { const b = MAT[this.BASE[k]]; MAT[k + '-' + f] = { ...b, r: f === 'mat' ? Math.min(.62, b.r + .30) : b.r * (f === 'batut' ? 1.05 : .72), h: f === 'batut' ? 1 : 0, e: f === 'mat' ? b.e * .15 : b.e }; }
      for (const k of this.ORD) { const p = this.P[k]; p.f = [k + '-lucios', k + '-lucios', 1]; p.hh = [k === 'moka' ? 'negru' : 'alama', k === 'moka' ? 'negru' : 'alama', 1]; }
    },
    toggle(k, on) { on ? this.on.add(k) : this.on.delete(k); if (on) this.focus(k); },
    focus(k) { const a = -this.P[k].a; let d = (a - this.ang) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; this.target = this.ang + d; this.vel = 0; },
    finish(f) { this.fin = f; for (const k of this.ORD) { const p = this.P[k]; p.f = [p.f[1], k + '-' + f, 0]; } },
    handle(h) { this.han = h; for (const k of this.ORD) { const p = this.P[k]; p.hh = [p.hh[1], h, 0]; } },
    text(t) { this.P.casseruola.e.draw(t); this.P.tegame.e.draw(t, '#e2bd6d'); },
    update() {
      if (!this.g) return; const v = this.vis; this.g.visible = v > .002; if (!this.g.visible) return;
      const vh = visH(), vw = vh * W / H, k = this.s * vh / 3.4 * lerp(.82, 1, v); this.g.position.set(this.x * vw, this.y * vh - (1 - v) * vh * .9, 0); this.g.scale.setScalar(k); this.g.rotation.x = .36;
      if (this.target != null) { this.ang += (this.target - this.ang) * .075; if (Math.abs(this.target - this.ang) < .002) this.target = null; } else { this.ang += this.vel; this.vel *= .95; }
      this.r.rotation.y = this.ang;
      for (const q of this.ORD) {
        const p = this.P[q], t = this.on.has(q) ? 1 : 0; p.k += (t - p.k) * (t ? .11 : .16); const e = p.k; p.w.visible = e > .01; p.w.children[0].position.y = (1 - e) * 2.4; p.w.children[0].scale.setScalar(p.sc * lerp(.55, 1, e)); p.sh.material.opacity = e * e;
        for (const [a, m, lo, hi] of [[p.f, [p.body, p.lidM], -.1, p.h * 1.5 + .1], [p.hh, [p.hand], -.1, p.h * 1.5 + .35]]) { a[2] = Math.min(1, a[2] + .022); m.forEach(x => x && wipe(x, a[0], a[1], a[2], lo, hi)); }
      }
    }
  };
  const api = { init, incalzeste, render, resize, lighter, set: SET, LOOK, engrave: t => eng.draw(t), get gl() { return ren; } };
  return api;
})();
