/* Escena 3D con Three.js: líneas y puntos vistos en un monitor CRT.
   Expone ESCENA = { ir, pausa, resalta, cuadro } para portfolio.js. */
const ESCENA = (() => {
const cv = document.getElementById("escena"), V2 = THREE.Vector2, V3 = THREE.Vector3;
let ren;
try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); } catch { return null; }
THREE.ColorManagement.enabled = false; ren.outputColorSpace = THREE.LinearSRGBColorSpace; ren.autoClear = false;
const TAU = Math.PI * 2, N = PORTFOLIO.proyectos.length, F = 5.2;
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Color y ruido ---------- */
const NAR = [1, .42, .07], AZU = [.1, .45, 1], LIL = [.48, .5, 1], VER = [.2, .95, .5], ROJ = [1, .2, .13], LIM = [.8, 1, .1], BLA = [.72, .8, .82];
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

/* ---------- Materiales y objetos ---------- */
const comun = { t: { value: 0 }, alto: { value: 1 } };
const material = (puntos, u) => new THREE.ShaderMaterial({
  uniforms: { ...comun, ...u, puntos: { value: puntos } }, depthTest: true, depthWrite: false, transparent: true,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor,
  vertexShader: `attribute vec3 tinte;attribute vec4 anima,parte;uniform float t,crece,alto,abre,vuelta;uniform vec2 raton;varying vec3 v;
    void main(){vec3 q=position;float s=sin(vuelta*parte.w),k=cos(vuelta*parte.w);q=vec3(q.x*k+q.z*s,q.y,q.z*k-q.x*s)+parte.xyz*abre;vec2 d=q.xz-raton;q.y+=anima.x*sin(t*1.5+anima.y)+anima.z*exp(-dot(d,d)*7.)*.9;q.y*=crece;
    vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;
    gl_PointSize=max(2.,anima.w*${F.toFixed(1)}*alto/gl_Position.w);
    float z=distance(cameraPosition,vec3(0.,cameraPosition.y*.02,0.))+m.z;v=tinte*clamp(1.+z*.13,.3,1.5);}`,
  fragmentShader: `varying vec3 v;uniform float brillo,puntos;void main(){float k=1.;if(puntos>.5){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;k=.8+.35*sin(gl_PointCoord.y*40.);}gl_FragColor=vec4(v*brillo*k,1.);}` });
const geo = d => { const g = new THREE.BufferGeometry(), n = d.length / 10, p = [], c = [], a = [];
  for (let i = 0; i < n; i++) { const k = i * 10; p.push(d[k], d[k + 1], d[k + 2]); c.push(d[k + 3], d[k + 4], d[k + 5]); a.push(d[k + 6], d[k + 7], d[k + 8], d[k + 9]); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("tinte", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("anima", new THREE.Float32BufferAttribute(a, 4)); return g; };
const arma = f => {
  const m = malla(), g = new THREE.Group(), u = { brillo: { value: 1 }, crece: { value: 1 }, raton: { value: new V2(99, 99) }, abre: { value: 0 }, vuelta: { value: 0 } }; f(m);
  for (const [d, K, p] of [[m.L, THREE.LineSegments, 0], [m.D, THREE.Points, 1]]) if (d.length) { const o = new K(geo(d), material(p, u)); o.frustumCulled = false; g.add(o); }
  g.userData = u; return g;
};
const mundo = new THREE.Scene(), fondo = arma(campo); mundo.add(fondo);
const cosas = PORTFOLIO.proyectos.map((p, i) => {
  const s = sitio(i), c = { s, luz: 1, g: null };
  const pon = f => { if (c.g) mundo.remove(c.g); c.g = arma(m => { peana(m); f(m, p); }); c.g.position.set(...s); mundo.add(c.g); };
  pon(FORMAS[p.forma] || FORMAS.nube);
  const pieza = (window.MODELOS || {})[p.modelo];
  if (pieza) { pon(() => {}); c.g.add(solido(pieza, c.g.userData)); c.abre = 1; c.a = 0; }
  else if (p.modelo) carga(p.modelo).then(f => pon(f)).catch(e => console.warn(`No se ha podido cargar modelos/${p.modelo}. Si has abierto index.html con doble clic, el navegador no deja leer modelos: súbelo a una web o usa un servidor local.`, e));
  return c;
});
// Objeto por piezas: caras opacas que tapan lo de detrás, aristas encima, y en el sombreador
// el desplazamiento del despiece ("sube") y el giro de la rueda
function solido(M, u) {
  const g = new THREE.Group(), K = 1 / 100, COL = { azul: [.42, .66, 1], naranja: [.72, .27, .04], rojo: ROJ, verde: [.3, .95, .55], lima: LIM };
  const lee = (s, A) => new A(Uint8Array.from(atob(s), x => x.charCodeAt(0)).buffer);
  for (const q of M.partes) {
    const v = lee(q.v, Int16Array), a = lee(q.a, Uint16Array), c = lee(q.c, Uint16Array), n = v.length / 3, tinte = COL[q.color];
    for (let k = 0; k < (q.copias || 1); k++) {
      const an = k / (q.copias || 1) * TAU, s = Math.sin(an), o = Math.cos(an), gi = (x, y, z) => [x * o + z * s, y, z * o - x * s], pos = [], par = [], tin = [], cero = [], d = gi(...q.sube).map(x => x * K);
      for (let i = 0; i < n; i++) { const w = gi(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]).map(x => x * M.escala * K); pos.push(w[0], w[1] + .7, w[2]); par.push(...d, q.gira || 0); tin.push(...tinte); cero.push(0, 0, 0, 0); }
      const b = new THREE.BufferGeometry(); for (const [nom, l, t] of [["position", pos, 3], ["parte", par, 4], ["tinte", tin, 3], ["anima", cero, 4]]) b.setAttribute(nom, new THREE.Float32BufferAttribute(l, t));
      const e = b.clone(); b.setIndex([...c]); e.setIndex([...a]);
      const cara = material(0, { ...u, relleno: { value: q.relleno ? .6 : .085 } });
      Object.assign(cara, { transparent: false, depthWrite: true, blending: THREE.NoBlending, side: 2 /* THREE.DoubleSide */, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
      cara.vertexShader = cara.vertexShader.replace("varying vec3 v;", "varying vec3 v,w;").replace("gl_Position=", "w=m.xyz;gl_Position=");
      if (q.relleno) cara.polygonOffsetFactor = -1.5;
      cara.fragmentShader = `varying vec3 v,w;uniform float brillo,relleno;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float l=max(dot(n,normalize(vec3(-.4,.75,.55))),0.);gl_FragColor=vec4(v*brillo*relleno*(.25+l*1.1),1.);}`;
      const A = new THREE.Mesh(b, cara), B = new THREE.LineSegments(e, material(0, u)); A.frustumCulled = B.frustumCulled = false; g.add(A, B);
    }
  }
  return g;
}
// Modelo .glb convertido en aristas, centrado y a la escala de la peana
async function carga(nombre) {
  const { scene: e } = await new THREE.GLTFLoader().loadAsync("modelos/" + encodeURIComponent(nombre));
  e.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(e), tam = caja.getSize(new V3()), cen = caja.getCenter(new V3()), k = Math.min(1.7 / Math.hypot(tam.x, tam.z), 1.35 / tam.y), partes = [];
  if (caja.isEmpty() || !isFinite(k)) throw Error("El modelo no tiene mallas");
  e.traverse(o => { if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = (g.index || g.attributes.position).count / 3;
    let l = new THREE.EdgesGeometry(g, 18); if (l.attributes.position.count / 2 < n * .25 && n < 20000) l = new THREE.WireframeGeometry(g); // superficies suaves: malla completa
    partes.push(l.attributes.position); });
  return m => { for (const q of partes) for (let i = 0; i < q.count; i += 2) {
    const v = j => [(q.getX(j) - cen.x) * k, (q.getY(j) - caja.min.y) * k + .03, (q.getZ(j) - cen.z) * k], a = v(i), b = v(i + 1), h = Math.min(1, (a[1] + b[1]) / 2 / Math.max(.2, tam.y * k));
    m.seg(a, b, NAR.map((c, x) => c * (1 - h) + [.35, .7, 1][x] * h)); } };
}

/* ---------- Monitor: resplandor, desfase de color y líneas de barrido ---------- */
const lienzo = depthBuffer => new THREE.WebGLRenderTarget(2, 2, { depthBuffer, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
const T = [lienzo(true), lienzo(false), lienzo(false)], orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), trian = new THREE.BufferGeometry();
trian.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const pasada = (uniforms, fragmentShader) => { const o = new THREE.Mesh(trian, new THREE.ShaderMaterial({ uniforms, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: `varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}` })), s = new THREE.Scene(); o.frustumCulled = false; s.add(o);
  return f => { ren.setRenderTarget(f); ren.render(s, orto); }; };
const uB = { s: { value: null }, d: { value: new V2() } }, uC = { s: { value: T[0].texture }, h: { value: T[2].texture }, px: { value: new V2() }, t: comun.t };
const desenfoca = pasada(uB, `varying vec2 u;uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.2;c+=(texture2D(s,u+d).rgb+texture2D(s,u-d).rgb)*.17;c+=(texture2D(s,u+d*2.).rgb+texture2D(s,u-d*2.).rgb)*.12;c+=(texture2D(s,u+d*3.3).rgb+texture2D(s,u-d*3.3).rgb)*.07;c+=(texture2D(s,u+d*5.).rgb+texture2D(s,u-d*5.).rgb)*.04;gl_FragColor=vec4(c,1.);}`);
const monitor = pasada(uC, `varying vec2 u;uniform sampler2D s,h;uniform vec2 px;uniform float t;
void main(){vec2 c=u-.5;vec2 e=vec2(px.x*(.45+2.2*dot(c,c)),0.);
  vec3 k=vec3(texture2D(s,u+e).r,texture2D(s,u).g,texture2D(s,u-e).b);vec3 g=texture2D(h,u).rgb;
  float l=.8+.2*sin(u.y/px.y*3.14159);
  k=k*l*1.25+g*1.15;k+=vec3(.012,.016,.02)*(1.-dot(c,c)*2.2);
  float n=fract(sin(dot(gl_FragCoord.xy+mod(t,7.),vec2(12.9898,78.233)))*43758.5);k+=(n-.5)*.022;
  gl_FragColor=vec4(k*(1.-dot(c,c)*.55),1.);}`);
let w = 0, h = 0;
const mide = (A, Z, dpr) => { ren.setPixelRatio(dpr); ren.setSize(A, Z, false); w = Math.max(2, Math.round(A * .8)); h = Math.max(2, Math.round(Z * .8)); T.forEach((q, i) => q.setSize(i ? w >> 1 : w, i ? h >> 1 : h)); };

/* ---------- Cámara ---------- */
const ojo = new THREE.PerspectiveCamera(2 * Math.atan(1 / F) * 180 / Math.PI, 1, 3, 90);
let alza = 0, vista = { tipo: "inicio" }, giro = .5, t = 0, crece = quieto ? 1 : 0, parado = quieto, enc = -1, raton = [9, 9], cam = null;
const meta = () => {
  const a = w / h, alta = a < .95;
  if (vista.tipo === "proyecto") return { mira: [cosas[vista.i].s[0], cosas[vista.i].abre !== undefined ? .85 : .62, cosas[vista.i].s[2]], tilt: .42, d: alta ? F * 1.55 / (a * .92) : Math.max(F * (cosas[vista.i].abre ? 1.75 : 1.45), F * 1.6 / (a * .52)), des: alta ? [0, .42] : [-.46, .09] };
  const e = radio + 1.45;
  if (vista.tipo === "sobre-mi") return { mira: [0, 0, 0], tilt: 1.35, d: alta ? F * e / a : Math.max(F * e / .95, F * e / (a * .47)), des: alta ? [0, .4] : [-.46, 0] };
  if (vista.tipo === "contacto") return { mira: [0, .5, 0], tilt: .1, d: alta ? F * e / a : F * e / (a * .5), des: alta ? [0, .4] : [-.46, -.05] };
  return { mira: [0, .35, 0], tilt: alta ? .82 : .5, d: Math.max(F * e * .7, F * e / (a * (alta ? 1.12 : .8))), des: alta ? [0, -.02] : [.1, -.04] };
};
const acerca = k => { const m = meta(); if (!cam) { cam = m; return; } cam.mira = cam.mira.map((v, i) => v + (m.mira[i] - v) * k); cam.des = cam.des.map((v, i) => v + (m.des[i] - v) * k); cam.tilt += (m.tilt - cam.tilt) * k; cam.d += (m.d - cam.d) * k; };
const propio = i => giro * -.35 + i * 1.1; // cada volumen gira además sobre sí mismo
const enfoca = () => { // cámara en órbita; "des" desplaza la imagen para dejar sitio a la ficha
  const T = Math.max(.06, Math.min(1.45, cam.tilt + alza)), m = new V3(...cam.mira);
  ojo.position.set(-Math.sin(giro) * Math.cos(T), Math.sin(T), Math.cos(giro) * Math.cos(T)).multiplyScalar(cam.d).add(m); ojo.lookAt(m);
  ojo.aspect = w / h; ojo.updateProjectionMatrix(); ojo.projectionMatrix.elements[8] = -cam.des[0]; ojo.projectionMatrix.elements[9] = -cam.des[1];
  ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert(); ojo.updateMatrixWorld();
};
const proy = p => { const v = new V3(...p).project(ojo); return [v.x * .5 + .5, .5 - v.y * .5]; };
const rayo = new THREE.Raycaster(), apunta = q => { rayo.setFromCamera(new V2(...q), ojo); return rayo.ray; };

/* ---------- Pintar ---------- */
const plano = new THREE.Plane(new V3(0, 1, 0), -.4), toque = new V3();
const pinta = () => {
  enfoca(); comun.t.value = t; comun.alto.value = h;
  const tenue = Math.min(1, .5 + w / 1700), pon = (g, luz, c) => { g.userData.brillo.value = luz * tenue; g.userData.crece.value = c; };
  pon(fondo, vista.tipo === "proyecto" ? .3 : .85, suave(Math.min(1, crece * 1.4)));
  const da = raton[0] < 2 && apunta(raton).intersectPlane(plano, toque); // el cursor levanta las varillas
  cosas.forEach((c, i) => { const g = c.g; g.rotation.y = propio(i); g.visible = c.luz > .01; if (c.abre !== undefined) { g.userData.abre.value = suave(c.a); const f = t / 2.6, e = Math.floor(f); g.userData.vuelta.value = (e + suave(Math.min(1, (f - e) * 3.2))) * TAU / 5; } pon(g, c.luz, suave(Math.max(0, Math.min(1, crece * 1.8 - i * .25)))); g.updateMatrixWorld();
    if (da) { const l = g.worldToLocal(toque.clone()); g.userData.raton.value.set(l.x, l.z); } else g.userData.raton.value.set(99, 99); });
  ren.setRenderTarget(T[0]); ren.setClearColor(0, 1); ren.clear(); ren.render(mundo, ojo);
  uB.s.value = T[0].texture; uB.d.value.set(2 / w, 0); desenfoca(T[1]);
  uB.s.value = T[1].texture; uB.d.value.set(0, 2 / h); desenfoca(T[2]);
  uC.px.value.set(1 / w, 1 / h); monitor(null);
};

/* ---------- Gestos ---------- */
let tira = null, inercia = 0, movido = 0, alElegir = () => {}, alPintar = () => {};
const local = e => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
const bola = new THREE.Sphere(), cual = e => { const r = apunta(local(e)); let m = -1, d = 1e9; cosas.forEach((c, i) => { bola.center.set(c.s[0], .55, c.s[2]); bola.radius = 1.05; const p = r.intersectSphere(bola, new V3()), q = p && p.distanceTo(ojo.position); if (p && q < d) { d = q; m = i; } }); return m; };
cv.addEventListener("pointerdown", e => { tira = [e.clientX, e.clientY]; movido = 0; inercia = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { raton = local(e); if (tira !== null) { const d = (e.clientX - tira[0]) * .006, v = (e.clientY - tira[1]) * .004; giro += d; inercia = d; alza = Math.max(-.6, Math.min(1, alza + v)); movido += Math.abs(d) + Math.abs(v); tira = [e.clientX, e.clientY]; } else if (vista.tipo === "inicio" && e.pointerType === "mouse") { enc = cual(e); cv.style.cursor = enc >= 0 ? "pointer" : ""; } });
const suelta = e => { if (tira !== null && movido < .03 && e.type === "pointerup" && vista.tipo !== "proyecto") { const i = cual(e); if (i >= 0) alElegir(i); } tira = null; };
cv.addEventListener("pointerup", suelta); cv.addEventListener("pointercancel", suelta); cv.addEventListener("pointerleave", () => { raton = [9, 9]; enc = -1; });

const encaja = () => { mide(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); cam = cam && !quieto ? cam : meta(); };
addEventListener("resize", () => { encaja(); cam = meta(); });
encaja(); enfoca();
let ult = 0;
const paso = m => {
  const d = Math.min(.05, (m - ult) / 1000); ult = m;
  if (!document.hidden) {
    if (!parado && tira === null) giro += d * (vista.tipo === "proyecto" ? .3 : .2) * (enc >= 0 ? .25 : 1);
    if (tira === null) { giro += inercia; inercia *= .93; }
    if (!quieto) t += d;
    crece = Math.min(1, crece + d * .55);
    acerca(quieto ? 1 : 1 - Math.exp(-d * 3.4));
    cosas.forEach((c, i) => { const z = vista.tipo === "proyecto" ? (i === vista.i ? 1.12 : .05) : enc >= 0 ? (i === enc ? 1.25 : .45) : 1; c.luz += (z - c.luz) * (quieto ? 1 : 1 - Math.exp(-d * 6)); if (c.abre !== undefined) { const m = vista.tipo === "proyecto" && i === vista.i ? c.abre : 0; c.a = quieto ? m : c.a + Math.max(-d * .8, Math.min(d * .8, m - c.a)); } });
    pinta(); alPintar();
  }
  requestAnimationFrame(paso);
};
requestAnimationFrame(paso);

return {
  ir: v => { vista = v; cosas.forEach(c => { if (c.abre !== undefined) c.abre = 1; }); alza = 0; enc = -1; raton = [9, 9]; cv.style.cursor = ""; },
  pausa: v => { parado = v; }, parado: () => parado,
  resalta: i => { enc = i; }, senalado: () => enc,
  gira: d => { inercia = d; },
  alElegir: f => { alElegir = f; }, alPintar: f => { alPintar = f; },
  ancla: i => proy([cosas[i].s[0], 1.45, cosas[i].s[2]]),
  despieza: (i, v) => { const c = cosas[i]; if (c.abre === undefined) return null; if (v !== undefined) c.abre = +v; return !!c.abre; },
  // Imagen fija de una vista, para el PDF
  cuadro: (v, A, Z) => {
    const g = [vista, cam, crece, cosas.map(c => c.luz), giro, raton, alza]; alza = 0; vista = v; crece = 1; giro = .62; raton = [9, 9]; mide(A, Z, 1); cam = meta();
    const as = cosas.map(c => c.a); cosas.forEach((c, i) => { c.luz = v.tipo === "proyecto" ? (i === v.i ? 1.1 : 0) : 1; if (c.abre !== undefined) c.a = v.tipo === "proyecto" ? 1 : 0; }); pinta();
    const o = document.createElement("canvas"); o.width = A; o.height = Z; o.getContext("2d").drawImage(cv, 0, 0);
    [vista, cam, crece, , giro, raton, alza] = g; cosas.forEach((c, i) => { c.luz = g[3][i]; c.a = as[i]; }); encaja(); return o;
  }
};
})();
