/* Escena 3D: líneas y puntos en WebGL, vistos en un monitor CRT.
   Expone ESCENA = { ir, pausa, resalta, cuadro } para portfolio.js. */
const ESCENA = (() => {
const cv = document.getElementById("escena"), gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
if (!gl) return null;
const TAU = Math.PI * 2, N = PORTFOLIO.proyectos.length, F = 5.2;
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Color y ruido ---------- */
const NAR = [1, .42, .07], AZU = [.1, .45, 1], LIL = [.48, .5, 1], VER = [.2, .95, .5], ROJ = [1, .2, .13], BLA = [.72, .8, .82];
const por = (c, k) => c.map(v => v * k);
const azar = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const suave = t => t * t * (3 - 2 * t);
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j);
  return (azar(i, j) * (1 - u) + azar(i + 1, j) * u) * (1 - v) + (azar(i, j + 1) * (1 - u) + azar(i + 1, j + 1) * u) * v; };
const relieve = (x, y) => ruido(x, y) * .65 + ruido(x * 2.1 + 9, y * 2.1) * .35;

/* ---------- Geometría ----------
   Cada vértice: posición, color, [oscilación, fase, reacción al cursor, tamaño del punto] */
const malla = () => {
  const L = [], D = [], q = (o, p, c, a = [0, 0, 0], r = 0) => o.push(...p, ...c, ...a, r);
  const m = { L, D,
    seg: (a, b, c, e, f = e) => { q(L, a, c, e); q(L, b, c, f); },
    disc: (a, b, c, n, e, f = e) => { for (let i = 0; i < n; i++) { const t = i / n, u = (i + .55) / n, l = k => a.map((v, j) => v + (b[j] - v) * k); m.seg(l(t), l(u), c, e, f); } },
    pt: (p, c, r, e = [0, 0, 0]) => q(D, p, c, e, r),
    camino: (l, c, e) => { for (let i = 1; i < l.length; i++) m.seg(l[i - 1], l[i], c, e); },
    caja: (x, y, z, X, Y, Z, c) => { for (const h of [y, Y]) m.camino([[x, h, z], [X, h, z], [X, h, Z], [x, h, Z], [x, h, z]], c); for (const [a, b] of [[x, z], [X, z], [X, Z], [x, Z]]) m.seg([a, y, b], [a, Y, b], c); } };
  return m;
};
const peana = m => { // marco, retícula y regla vertical
  m.camino([[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 0, -1]], por(BLA, .85));
  for (const k of [-.5, 0, .5]) { m.seg([k, 0, -1], [k, 0, 1], por(BLA, .3)); m.seg([-1, 0, k], [1, 0, k], por(BLA, .3)); }
  m.seg([-1, 0, -1], [-1, 1.35, -1], por(BLA, .8));
  for (let i = 1; i <= 9; i++) m.seg([-1, i * .15, -1], [-1 + (i % 3 ? .06 : .13), i * .15, -1], por(BLA, .8));
};
const terreno = (m, c, n, alto, corte, sem) => { // malla con huecos
  const h = (i, j) => { const x = i / n * 2 - 1, z = j / n * 2 - 1; return [x, alto(x, z), z]; };
  const vale = (i, j) => ruido(i / n * 6 + sem, j / n * 6) > corte;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if (vale(i, j)) {
    const a = h(i, j), e = [.02, i * .4 + j * .3, 0];
    if (i < n && vale(i + 1, j)) m.seg(a, h(i + 1, j), c, e, [.02, (i + 1) * .4 + j * .3, 0]);
    if (j < n && vale(i, j + 1)) m.seg(a, h(i, j + 1), c, e, [.02, i * .4 + (j + 1) * .3, 0]);
  }
};
const FORMAS = {
  letra: (m, p) => {
    const n = 46, c = document.createElement("canvas"); c.width = c.height = n;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `900 ${n * .92}px Georgia, "Times New Roman", serif`;
    const s = [...(p.letra || p.titulo || "A")][0], b = x.measureText(s);
    x.fillText(s, n / 2, n / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2);
    const d = x.getImageData(0, 0, n, n).data, on = (i, j) => i >= 0 && j >= 0 && i < n && j < n && d[(j * n + i) * 4 + 3] > 120;
    const X = i => (i / n - .5) * 1.75, Y = j => 1.72 - j / n * 1.6, g = .24;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (on(i, j)) {
      const k = .55 + .45 * azar(i, j), lar = g * (.75 + .5 * relieve(i * .16, j * .16)), borde = !on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1);
      if ((i % 2 === 0 && j % 2 === 0) || borde) m.disc([X(i), Y(j), -lar], [X(i), Y(j), lar], por(borde ? [.2, .62, 1] : AZU, k * (borde ? .95 : .5)), 5);
      for (const z of [-g, g]) {
        const co = z > 0 ? [.8, .95, 1] : por(LIL, .6);
        if (!on(i - 1, j)) m.seg([X(i - .5), Y(j - .5), z], [X(i - .5), Y(j + .5), z], co);
        if (!on(i + 1, j)) m.seg([X(i + .5), Y(j - .5), z], [X(i + .5), Y(j + .5), z], co);
        if (!on(i, j - 1)) m.seg([X(i - .5), Y(j - .5), z], [X(i + .5), Y(j - .5), z], co);
        if (!on(i, j + 1)) m.seg([X(i - .5), Y(j + .5), z], [X(i + .5), Y(j + .5), z], co);
      }
    }
    for (const [y, a] of [[.36, 1], [.92, .4], [1.5, 1]]) m.disc([-.98, y, g], [.98, y, g], por(ROJ, a), 34); // líneas de construcción
    m.camino(Array.from({ length: 61 }, (_, i) => [.8 * Math.cos(i / 60 * TAU), .93 + .8 * Math.sin(i / 60 * TAU), g]), por(NAR, .6));
    terreno(m, por(NAR, .75), 26, (x, z) => .02 + .2 * relieve(x * 3 + 4, z * 3), .42, 3);
  },
  pabellon: m => {
    const h = (x, z) => .3 * relieve(x * 2.2 + 7, z * 2.2 + 2) * Math.min(1, Math.max(0, Math.hypot(x, z) - .55) * 2.4);
    terreno(m, NAR, 34, h, .24, 11);
    const c = [.55, .8, 1];
    m.caja(-.62, .06, -.42, .62, .1, .42, BLA);
    for (const x of [-.6, -.2, .2, .6]) for (const z of [-.4, .4]) for (const o of [-.012, .012]) m.seg([x + o, .1, z], [x + o, .78, z], BLA);
    for (let i = 0; i <= 14; i++) { const x = -.72 + i * 1.44 / 14; m.seg([x, .78, -.52], [x, .78, .52], por(c, .7)); m.camino([[x, .78, -.52], [x, .78 + .2, 0], [x, .78, .52]], por(LIL, .75)); }
    for (let i = 0; i <= 8; i++) { const z = -.52 + i * 1.04 / 8; m.seg([-.72, .78 + .2 * (1 - Math.abs(z) / .52), z], [.72, .78 + .2 * (1 - Math.abs(z) / .52), z], por(c, .8)); }
    for (let i = 0; i <= 34; i++) { const x = -.6 + i * .8 / 34; m.disc([x, .1, -.4], [x, .74 - .3 * relieve(i * .2, 1), -.4], AZU, 7); }
    for (let i = 0; i <= 20; i++) m.disc([-.6, .1, -.4 + i * .8 / 20], [-.6, .7 - .35 * relieve(i * .25, 5), -.4 + i * .8 / 20], AZU, 7);
    for (let i = 0; i < 7; i++) { const y = .1 + i * .06, x = .18 + i * .055; m.camino([[x, y, .05], [x, y + .06, .05], [x + .055, y + .06, .05], [x + .055, y + .06, .3], [x, y + .06, .3], [x, y + .06, .05]], [1, .7, .3]); }
    const cota = (a, b, u) => { m.seg(a, b, ROJ); for (const p of [a, b]) m.seg(p.map((v, i) => v - u[i]), p.map((v, i) => v + u[i]), ROJ); }; // cotas
    cota([-.62, .1, .66], [.62, .1, .66], [0, .05, 0]); cota([.86, .1, -.42], [.86, .1, .42], [0, .05, 0]); cota([.86, .1, .56], [.86, .78, .56], [.05, 0, 0]);
  },
  sensores: m => {
    const h = (x, z) => .1 + .42 * relieve(x * 1.9 + 3, z * 1.9 + 8), n = 7, V = {}, R = 1 / n * 1.18;
    const ver = (x, z) => { const k = x.toFixed(2) + z.toFixed(2); return V[k] || (V[k] = [x + (azar(x * 9, z * 7) - .5) * .13, 0, z + (azar(z * 5, x * 8) - .5) * .13].map((v, i) => i === 1 ? 0 : Math.max(-1, Math.min(1, v)))); };
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { // celdas irregulares
      const cx = i * R * 1.5, cz = (j + (i & 1) * .5) * R * Math.sqrt(3);
      if (Math.abs(cx) > .93 || Math.abs(cz) > .93) continue;
      const cen = [cx, h(cx, cz) + .05, cz], cal = azar(i + 3, j + 9) > .82;
      const an = Array.from({ length: 7 }, (_, k) => { const v = ver(+(cx + R * Math.cos(k / 6 * TAU)).toFixed(2), +(cz + R * Math.sin(k / 6 * TAU)).toFixed(2)); return [v[0], h(v[0], v[2]), v[2]]; });
      for (let k = 0; k < 6; k++) { const w = p => [.025, p[0] * 4 + p[2] * 3, .16]; m.seg(an[k], an[k + 1], LIL, w(an[k]), w(an[k + 1])); m.disc(cen, an[k], cal ? ROJ : por(VER, .8), 5, w(cen), w(an[k])); }
    }
    for (let i = 0; i < 22; i++) { // varillas
      const x = (azar(i, 1) - .5) * 1.7, z = (azar(i, 2) - .5) * 1.7, y = .75 + azar(i, 3) * .55, e = [.05, i * 1.7, .5], g = h(x, z);
      m.seg([x, g, z], [x, y, z], por(NAR, .75), [.025, x * 4 + z * 3, .16], e); m.pt([x, y, z], [1, .55, .08], .05, e);
    }
  },
  nube: m => {
    for (let i = 0; i < 2600; i++) { const p = [azar(i, 1), azar(i, 2), azar(i, 3)], k = relieve(p[0] * 4, p[1] * 4 + p[2] * 3); if (k > .42) m.pt([p[0] * 1.5 - .75, p[1] * 1.3 + .1, p[2] * 1.5 - .75], k > .68 ? NAR : por([.35, .7, 1], k), .008, [.03, i, .2]); }
    m.caja(-.75, .1, -.75, .75, 1.4, .75, por(LIL, .8));
  }
};
const radio = N > 1 ? Math.max(1.75, 1.32 / Math.sin(Math.PI / Math.max(N, 3))) + .25 : 0;
const sitio = i => { const a = i / N * TAU; return [radio * Math.sin(a), 0, radio * Math.cos(a)]; };
const campo = m => { // columnas de fondo que unen los volúmenes
  const n = 52, r = radio + 1.5;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i / (n - 1) * 2 - 1) * r, z = (j / (n - 1) * 2 - 1) * r, k = relieve(x * .7 + 20, z * .7 + 5), d = Math.hypot(x, z);
    if (d > r || PORTFOLIO.proyectos.some((_, q) => { const s = sitio(q); return Math.hypot(x - s[0], z - s[2]) < 1.3; })) continue;
    const al = Math.max(.02, (k - .36) * 1.9) * Math.max(0, 1 - d / r * .7);
    m.disc([x, 0, z], [x, al, z], por(AZU, .35 + .5 * k), Math.max(1, Math.round(al * 16)), [0, 0, 0], [al * .22, x * 2 + z * 1.6, 0]);
  }
};

/* ---------- Programas ---------- */
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
const G = prog(`attribute vec3 p,c;attribute vec4 a;uniform vec4 o,cam;uniform vec3 mira;uniform vec2 des,raton;uniform float t,crece,asp,alto;varying vec3 v;
vec3 gira(vec3 q,float g){float s=sin(g),k=cos(g);return vec3(q.x*k+q.z*s,q.y,q.z*k-q.x*s);}
void main(){vec3 q=p;vec2 d=q.xz-raton;q.y+=a.x*sin(t*1.5+a.y)+a.z*exp(-dot(d,d)*7.)*.9;q.y*=crece;
  q=gira(q,o.w)+o.xyz;q=gira(q-mira,cam.x);
  float s=sin(cam.y),k=cos(cam.y),y=q.y*k-q.z*s,z=q.y*s+q.z*k,w=max(.2,cam.z-z);
  gl_Position=vec4(${F.toFixed(1)}*q.x/asp+des.x*w,${F.toFixed(1)}*y+des.y*w,0.,w);
  gl_PointSize=max(2.,a.w*${F.toFixed(1)}*alto/w);
  v=c*clamp(1.+z*.13,.3,1.5);}`,
`precision mediump float;varying vec3 v;uniform float brillo,puntos;void main(){float k=1.;if(puntos>.5){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;k=.8+.35*sin(gl_PointCoord.y*40.);}gl_FragColor=vec4(v*brillo*k,1.);}`);
const PAN = `attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const B = prog(PAN, `precision mediump float;varying vec2 u;uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.2;c+=(texture2D(s,u+d).rgb+texture2D(s,u-d).rgb)*.17;c+=(texture2D(s,u+d*2.).rgb+texture2D(s,u-d*2.).rgb)*.12;c+=(texture2D(s,u+d*3.3).rgb+texture2D(s,u-d*3.3).rgb)*.07;c+=(texture2D(s,u+d*5.).rgb+texture2D(s,u-d*5.).rgb)*.04;gl_FragColor=vec4(c,1.);}`);
const C = prog(PAN, `precision highp float;varying vec2 u;uniform sampler2D s,h;uniform vec2 px;uniform float t;
void main(){vec2 c=u-.5;vec2 e=vec2(px.x*(.45+2.2*dot(c,c)),0.);
  vec3 k=vec3(texture2D(s,u+e).r,texture2D(s,u).g,texture2D(s,u-e).b);vec3 g=texture2D(h,u).rgb;
  float l=.8+.2*sin(u.y/px.y*3.14159);
  k=k*l*1.25+g*1.15;k+=vec3(.012,.016,.02)*(1.-dot(c,c)*2.2);
  float n=fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5);k+=(n-.5)*.022;
  gl_FragColor=vec4(k*(1.-dot(c,c)*.55),1.);}`);
const vbo = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return { b, n: d.length / 10 }; };
const arma = f => { const m = malla(); f(m); return { L: vbo(m.L), D: vbo(m.D) }; };
const fondo = arma(campo);
const cosas = PORTFOLIO.proyectos.map((p, i) => ({ ...arma(m => { peana(m); (FORMAS[p.forma] || FORMAS.nube)(m, p); }), s: sitio(i), luz: 1 }));
const cuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

/* ---------- Lienzos intermedios ---------- */
const lienzo = () => ({ x: gl.createTexture(), f: gl.createFramebuffer() });
const T = [lienzo(), lienzo(), lienzo()];
let W = 0, H = 0, w = 0, h = 0;
const mide = (A, Z, dpr) => {
  W = cv.width = Math.round(A * dpr); H = cv.height = Math.round(Z * dpr); w = Math.max(2, Math.round(A * .8)); h = Math.max(2, Math.round(Z * .8));
  T.forEach((q, i) => { gl.bindTexture(gl.TEXTURE_2D, q.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, i ? w >> 1 : w, i ? h >> 1 : h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.x, 0); });
};

/* ---------- Cámara ---------- */
let vista = { tipo: "inicio" }, giro = .5, t = 0, crece = quieto ? 1 : 0, parado = quieto, enc = -1, raton = [9, 9], cam = null;
const meta = () => {
  const a = w / h, alta = a < .95;
  if (vista.tipo === "proyecto") return { mira: [cosas[vista.i].s[0], .62, cosas[vista.i].s[2]], tilt: .42, d: alta ? F * 1.55 / (a * .92) : Math.max(F * 1.45, F * 1.6 / (a * .52)), des: alta ? [0, .42] : [-.46, .05] };
  const e = radio + 1.45;
  if (vista.tipo === "sobre-mi") return { mira: [0, 0, 0], tilt: 1.35, d: alta ? F * e / a : Math.max(F * e / .95, F * e / (a * .47)), des: alta ? [0, .4] : [-.46, 0] };
  if (vista.tipo === "contacto") return { mira: [0, .5, 0], tilt: .1, d: alta ? F * e / a : F * e / (a * .5), des: alta ? [0, .4] : [-.46, -.05] };
  return { mira: [0, .35, 0], tilt: alta ? .82 : .5, d: Math.max(F * e * .7, F * e / (a * (alta ? 1.12 : .8))), des: alta ? [0, -.02] : [.1, -.04] };
};
const acerca = k => { const m = meta(); if (!cam) { cam = m; return; } cam.mira = cam.mira.map((v, i) => v + (m.mira[i] - v) * k); cam.des = cam.des.map((v, i) => v + (m.des[i] - v) * k); cam.tilt += (m.tilt - cam.tilt) * k; cam.d += (m.d - cam.d) * k; };
const propio = i => giro * -.35 + i * 1.1; // cada volumen gira además sobre sí mismo
const proy = ([x, y, z]) => { const a = w / h; x -= cam.mira[0]; y -= cam.mira[1]; z -= cam.mira[2]; const s = Math.sin(giro), k = Math.cos(giro), X = x * k + z * s, Z = z * k - x * s, S = Math.sin(cam.tilt), K = Math.cos(cam.tilt), q = cam.d - (y * S + Z * K);
  return [(F * X / a / q + cam.des[0]) * .5 + .5, .5 - (F * (y * K - Z * S) / q + cam.des[1]) * .5, q]; };

/* ---------- Pintar ---------- */
const atr = (P, b, l, s) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (const [n, k] of l) { const i = gl.getAttribLocation(P.p, n); if (i >= 0) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, s * 4, o * 4); } o += k; } };
const tres = [["p", 3], ["c", 3], ["a", 4]];
const pinta = () => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(G.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  const u = G.u, tenue = Math.min(1, .5 + w / 1700); gl.uniform4f(u.cam, giro, cam.tilt, cam.d, 0); gl.uniform3f(u.mira, ...cam.mira); gl.uniform2f(u.des, ...cam.des); gl.uniform1f(u.asp, w / h); gl.uniform1f(u.alto, h); gl.uniform1f(u.t, t);
  const saca = (g, o, luz, c) => { gl.uniform4f(u.o, ...o); gl.uniform1f(u.brillo, luz * tenue); gl.uniform1f(u.crece, c); for (const [k, m, p] of [["L", gl.LINES, 0], ["D", gl.POINTS, 1]]) if (g[k].n) { gl.uniform1f(u.puntos, p); atr(G, g[k].b, tres, 10); gl.drawArrays(m, 0, g[k].n); } };
  gl.uniform2f(u.raton, 99, 99);
  saca(fondo, [0, 0, 0, 0], vista.tipo === "proyecto" ? .3 : .85, suave(Math.min(1, crece * 1.4)));
  cosas.forEach((c, i) => { gl.uniform2f(u.raton, ...(enCosa(i) || [99, 99])); if (c.luz > .01) saca(c, [...c.s, propio(i)], c.luz, suave(Math.max(0, Math.min(1, crece * 1.8 - i * .25)))); });
  gl.disable(gl.BLEND);
  const pasa = (P, f, a, b, tex, pon) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, a, b); gl.useProgram(P.p); tex.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); pon(P.u); atr(P, cuad, [["p", 2]], 2); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  pasa(B, T[1].f, w >> 1, h >> 1, [T[0].x], u => gl.uniform2f(u.d, 2 / w, 0));
  pasa(B, T[2].f, w >> 1, h >> 1, [T[1].x], u => gl.uniform2f(u.d, 0, 2 / h));
  pasa(C, null, W, H, [T[0].x, T[2].x], u => { gl.uniform1i(u.s, 0); gl.uniform1i(u.h, 1); gl.uniform2f(u.px, 1 / w, 1 / h); gl.uniform1f(u.t, t % 7); });
  gl.activeTexture(gl.TEXTURE0);
};
// Cursor llevado al plano del volumen, para que las varillas reaccionen
const enCosa = i => {
  if (raton[0] > 2) return null;
  const a = w / h, X = (raton[0] - cam.des[0]) * a / F, Y = (raton[1] - cam.des[1]) / F, S = Math.sin(cam.tilt), K = Math.cos(cam.tilt), y = .4 - cam.mira[1];
  const Z = (y * K - Y * (cam.d - y * S)) / (S - Y * K), q = cam.d - y * S - Z * K, x = X * q, s = Math.sin(giro), k = Math.cos(giro);
  const px = x * k - Z * s + cam.mira[0] - cosas[i].s[0], pz = Z * k + x * s + cam.mira[2] - cosas[i].s[2], g = propio(i), gs = Math.sin(g), gk = Math.cos(g);
  return [px * gk - pz * gs, pz * gk + px * gs];
};

/* ---------- Gestos ---------- */
let tira = null, inercia = 0, movido = 0, alElegir = () => {}, alPintar = () => {};
const local = e => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
const cual = e => { let m = -1, d = 1e9; cosas.forEach((c, i) => { const p = proy([c.s[0], .55, c.s[2]]), r = F * 1.05 / p[2] * innerHeight / 2, q = Math.hypot(p[0] * innerWidth - e.clientX, p[1] * innerHeight - e.clientY); if (q < r && p[2] < d) { d = p[2]; m = i; } }); return m; };
cv.addEventListener("pointerdown", e => { tira = e.clientX; movido = 0; inercia = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { raton = local(e); if (tira !== null) { const d = (e.clientX - tira) * .006; giro += d; inercia = d; movido += Math.abs(d); tira = e.clientX; } else if (vista.tipo === "inicio" && e.pointerType === "mouse") { enc = cual(e); cv.style.cursor = enc >= 0 ? "pointer" : ""; } });
const suelta = e => { if (tira !== null && movido < .03 && e.type === "pointerup" && vista.tipo !== "proyecto") { const i = cual(e); if (i >= 0) alElegir(i); } tira = null; };
cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta); cv.addEventListener("pointerleave", () => { raton = [9, 9]; enc = -1; });

const encaja = () => { mide(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); cam = cam && !quieto ? cam : meta(); };
addEventListener("resize", () => { encaja(); cam = meta(); });
encaja();
let ult = 0;
const paso = m => {
  const d = Math.min(.05, (m - ult) / 1000); ult = m;
  if (!document.hidden) {
    if (!parado && tira === null) giro += d * (vista.tipo === "proyecto" ? .3 : .2) * (enc >= 0 ? .25 : 1);
    if (tira === null) { giro += inercia; inercia *= .93; }
    if (!quieto) t += d;
    crece = Math.min(1, crece + d * .55);
    acerca(quieto ? 1 : 1 - Math.exp(-d * 3.4));
    cosas.forEach((c, i) => { const z = vista.tipo === "proyecto" ? (i === vista.i ? 1.12 : .05) : enc >= 0 ? (i === enc ? 1.25 : .45) : 1; c.luz += (z - c.luz) * (quieto ? 1 : 1 - Math.exp(-d * 6)); });
    pinta(); alPintar();
  }
  requestAnimationFrame(paso);
};
requestAnimationFrame(paso);

return {
  ir: v => { vista = v; enc = -1; raton = [9, 9]; cv.style.cursor = ""; },
  pausa: v => { parado = v; }, parado: () => parado,
  resalta: i => { enc = i; }, senalado: () => enc,
  gira: d => { inercia = d; },
  alElegir: f => { alElegir = f; }, alPintar: f => { alPintar = f; },
  ancla: i => proy([cosas[i].s[0], 1.45, cosas[i].s[2]]),
  // Imagen fija de una vista, para el PDF
  cuadro: (v, A, Z) => {
    const g = [vista, cam, crece, cosas.map(c => c.luz), giro, raton]; vista = v; crece = 1; giro = .62; raton = [9, 9]; mide(A, Z, 1); cam = meta();
    cosas.forEach((c, i) => { c.luz = v.tipo === "proyecto" ? (i === v.i ? 1.1 : 0) : 1; }); pinta();
    const o = document.createElement("canvas"); o.width = A; o.height = Z; o.getContext("2d").drawImage(cv, 0, 0);
    [vista, cam, crece, , giro, raton] = g; cosas.forEach((c, i) => { c.luz = g[3][i]; }); encaja(); return o;
  }
};
})();
