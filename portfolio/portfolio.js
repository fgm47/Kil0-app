{
const P = PORTFOLIO, $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const letras = s => Math.max(1, ...String(s).split(/\s+/).map(w => w.length));

/* ---------- Textos ---------- */
document.title = P.nombre === "Tu nombre" ? "Portfolio de prácticas" : "Portfolio de " + P.nombre;
$("nombre").textContent = P.nombre;
$("nombre").style.setProperty("--n", letras(P.nombre));
$("presentacion").textContent = P.presentacion;
$("texto-yo").textContent = P.sobreMi;
const filas = l => l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("");
$("datos").innerHTML = filas(P.datos);
$("proyectos").innerHTML = P.proyectos.map((p, i) => `<article id="proyecto-${i + 1}">
  <div class="foto ${p.formato === "movil" ? "movil" : ""}">${p.imagen
    ? `<img src="img/${esc(encodeURIComponent(p.imagen))}" alt="${esc(p.descripcionImagen)}">`
    : `<div class="hueco"><span>Aquí va tu imagen</span><b>${esc(p.sugerencia)}</b></div>`}</div>
  <div class="texto"><div><h2 style="--n:${letras(p.titulo)}">${esc(p.titulo)}</h2>
    <p class="ficha">${esc([p.tipo, p.ano].filter(Boolean).join(", "))}<br>${esc(p.programas)}</p>
    ${p.listo ? "" : `<p class="aviso">Por completar</p>`}</div>
    <dl>${filas([["Encargo", p.encargo], ["Proceso", p.proceso], ["Resultado", p.resultado]])}</dl>
  </div></article>`).join("");
const web = (n, u) => u && `<a href="${esc(/^https?:\/\//.test(u) ? u : "https://" + u)}">${n}</a>`;
$("enlaces").innerHTML = [
  P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`,
  P.telefono && `<a href="tel:${esc(P.telefono.replace(/\s/g, ""))}">${esc(P.telefono)}</a>`,
  web("Behance", P.behance), web("Instagram", P.instagram), web("LinkedIn", P.linkedin)
].filter(Boolean).join("");

/* ---------- Figuras de la pantalla: nubes de puntos en 3D ---------- */
const TAU = Math.PI * 2, serie = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
const linea = (a, b, n) => serie(n, t => a.map((v, k) => v + (b[k] - v) * t));
const FORMAS = {
  pesa: () => [
    ...[-.95, -.72, .72, .95].flatMap(x => { const g = Math.abs(x) > .8 ? .5 : .74; return [g, g * .55].flatMap(r => serie(46, t => [x, r * Math.cos(t * TAU), r * Math.sin(t * TAU)])); }),
    ...[-.95, -.72].flatMap(x => serie(12, t => { const c = Math.cos(t * TAU) * .62, s = Math.sin(t * TAU) * .62; return [[x + .11, c, s], [-x - .11, c, s]]; }).flat()),
    ...serie(6, a => linea([-1.25, .09 * Math.cos(a * TAU), .09 * Math.sin(a * TAU)], [1.25, .09 * Math.cos(a * TAU), .09 * Math.sin(a * TAU)], 40)).flat()],
  anillo: () => serie(44, u => serie(12, v => { const r = .78 + .3 * Math.cos(v * TAU); return [r * Math.cos(u * TAU), r * Math.sin(u * TAU), .3 * Math.sin(v * TAU)]; })).flat(),
  escalera: () => serie(6, (_, i) => { const x = -.95 + i * .32, y = -.8 + i * .29, x2 = x + .32, y2 = y + .29;
    return [-.6, .6].flatMap(z => [...linea([x, y, z], [x, y2, z], 7), ...linea([x, y2, z], [x2, y2, z], 7), ...linea([x2, -.8, z], [x2, y2, z], 5 + i * 3)])
      .concat(linea([x, y2, -.6], [x, y2, .6], 18), linea([x, y, -.6], [x, y, .6], 18)); }).flat()
    .concat(linea([-.95, -.8, -.6], [.97, -.8, -.6], 34), linea([-.95, -.8, .6], [.97, -.8, .6], 34)),
  onda: t => serie(26, u => serie(26, v => { const x = u * 2.4 - 1.2, z = v * 2.4 - 1.2, d = Math.hypot(x, z); return [x, .34 * Math.cos(d * 6 - t * 2.4) * Math.exp(-d * .9), z]; })).flat(),
  esfera: () => serie(520, (t, i) => { const y = 1 - 2 * t, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; })
};
const W = 64, H = 38, cv = $("matriz"), cx = cv.getContext("2d");
let actual = 0, giro = 0, tiempo = 0, fija = null;
const figura = () => FORMAS[P.proyectos[actual].forma] || FORMAS.esfera;
const pinta = () => {
  const luz = new Float32Array(W * H), f = figura(), a = .6 + giro + tiempo * .45, ca = Math.cos(a), sa = Math.sin(a), ci = Math.cos(.42), si = Math.sin(.42);
  for (const [x, y, z] of f === FORMAS.onda ? f(tiempo) : fija) {
    const X = x * ca + z * sa, Z0 = z * ca - x * sa, Y = y * ci - Z0 * si, Z = y * si + Z0 * ci, k = 3.6 / (3.6 - Z);
    const i = Math.round(W / 2 + X * k * 16.5), j = Math.round(H / 2 - Y * k * 16.5);
    if (i >= 0 && i < W && j >= 0 && j < H) luz[j * W + i] = Math.max(luz[j * W + i], Math.min(1, .55 + Z * .5));
  }
  const s = cv.width / W;
  cx.clearRect(0, 0, cv.width, cv.height);
  for (let q = 0; q < luz.length; q++) {
    const l = luz[q], r = s * (l ? .4 : .2);
    cx.fillStyle = l ? `rgba(255,255,255,${Math.max(.28, l).toFixed(2)})` : "#242528";
    cx.beginPath(); cx.arc((q % W + .5) * s, ((q / W | 0) + .5) * s, r, 0, TAU); cx.fill();
  }
};
const elige = i => {
  actual = (i + P.proyectos.length) % P.proyectos.length;
  const p = P.proyectos[actual];
  fija = figura()(0);
  $("cuenta").textContent = `Proyecto ${actual + 1} de ${P.proyectos.length}`;
  $("estado").textContent = p.listo ? "Listo" : "Por completar";
  $("estado").style.setProperty("--led", p.listo ? "#3ddc84" : "#ff4f1f");
  $("corto").textContent = p.corto || p.titulo;
  $("con").textContent = p.programas;
  pinta();
};
cv.width = W * 14; cv.height = H * 14;
$("antes").addEventListener("click", () => elige(actual - 1));
$("despues").addEventListener("click", () => elige(actual + 1));
$("abrir").addEventListener("click", () => $("proyecto-" + (actual + 1)).scrollIntoView());
$("giro").addEventListener("input", e => { giro = e.target.value * Math.PI / 180; pinta(); });
if (P.proyectos.length) elige(0);

/* Gira despacio solo mientras se ve, y nunca si se ha pedido menos movimiento */
const quieto = matchMedia("(prefers-reduced-motion:reduce)");
let visible = true, antes = 0;
const vigia = new IntersectionObserver(e => { visible = e[0].isIntersecting; });
vigia.observe(cv);
const paso = t => {
  if (t - antes > 45) { const d = Math.min(.1, (t - antes) / 1000); antes = t; if (visible && !quieto.matches && P.proyectos.length) { tiempo += d; pinta(); } }
  requestAnimationFrame(paso);
};
requestAnimationFrame(paso);

/* ---------- Despiece en axonometría ---------- */
const iso = (x, y, z = 0) => [((x - y) * .9).toFixed(1), ((x + y) * .3 - z).toFixed(1)].join(" ");
const poli = (l, z = 0) => "M" + l.map(([x, y]) => iso(x, y, z)).join("L") + "Z";
const caja = (x, y, w, h, r = 0) => r ? [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, g]) => serie(7, (_, i) => { const t = (g + i * 15) * Math.PI / 180; return [a + r * Math.cos(t), b + r * Math.sin(t)]; })) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const circ = (x, y, r, z = 0, n = 36) => poli(serie(n, t => [x + r * Math.cos(t * TAU), y + r * Math.sin(t * TAU)]), z);
const tr = (d, o = "") => `<path d="${d}" ${o}/>`, seg = (...l) => "M" + l.map(q => iso(...q)).join("L");
const base = (g = 0) => (g ? tr(poli(caja(-100, -120, 200, 240, 18), -g), 'fill="#0a0a0b"') : "") + tr(poli(caja(-100, -120, 200, 240, 18)), 'fill="#0a0a0b"');
const CAPAS = [
  ["autocad", "AutoCAD", () => base(16) + tr(poli(caja(-84, -104, 168, 118, 10))) + tr(poli(caja(-84, 66, 168, 38, 8))) + tr(seg([-28, 66], [-28, 104])) + tr(seg([28, 66], [28, 104])) + tr(circ(0, 85, 11)) + serie(12, (_, i) => tr(circ(-77 + i * 14, 40, 3, 0, 10))).join("")],
  ["illustrator", "Illustrator", () => base() + tr(circ(0, -20, 66), 'stroke="#ff4f1f" stroke-width="2"') + tr(seg([-66, -86], [66, -86])) + tr(seg([-66, 46], [66, 46])) + tr(seg([-66, -86], [-66, 46])) + tr(seg([66, -86], [66, 46])) + [[0, -86], [0, 46], [-66, -20], [66, -20]].map(([x, y]) => tr(poli(caja(x - 5, y - 5, 10, 10)), 'fill="#fff"')).join("") + [[-66, -86], [66, -86], [-66, 46], [66, 46]].map(([x, y]) => tr(circ(x, y, 4, 0, 12), 'fill="#fff"')).join("")],
  ["indesign", "InDesign", () => base() + [0, 1, 2, 3].map(i => tr(poli(caja(-84 + i * 43, -104, 39, 208)))).join("") + serie(9, (_, i) => tr(seg([-84, -84 + i * 22], [84, -84 + i * 22]), 'opacity=".45"')).join("") + tr(poli(caja(-84, -104, 82, 86)), 'fill="#ff4f1f" stroke="none"')],
  ["photoshop", "Photoshop", () => base() + serie(13, (_, i) => serie(15, (_, j) => { const x = -84 + i * 14, y = -98 + j * 14, r = 6.6 * Math.max(.12, 1 - Math.hypot(x - 20, y + 25) / 135); return tr(circ(x, y, r, 0, 10), 'fill="#e9e9ea" stroke="none"'); }).join("")).join("")],
  ["blender", "Blender", () => base() + [0, .2, .4, .6, .8, .94].map(h => tr(circ(0, 0, 78 * Math.sqrt(1 - h * h), h * 62))).join("") + serie(16, a => tr("M" + serie(10, (_, i) => { const h = i / 9, r = 78 * Math.sqrt(1 - h * h); return iso(r * Math.cos(a * TAU), r * Math.sin(a * TAU), h * 62); }).join("L"))).join("")],
  ["arduino", "Arduino", () => base(8) + [[-60, -70, 56, 56, 12], [30, -84, 44, 26, 8], [-70, 60, 34, 34, 8], [20, 50, 60, 30, 8]].map(([x, y, w, h, z]) => tr(poli(caja(x, y, w, h)), 'fill="#0a0a0b"') + [[x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => tr(seg([a, b], [a, b, z]))).join("") + tr(poli(caja(x, y, w, h), z), 'fill="#17181a"')).join("")
    + `<g stroke="#ff4f1f" stroke-width="2">${tr(seg([-4, -50], [14, -50], [30, -66]))}${tr(seg([-4, -30], [20, -30], [44, -6], [44, 50]))}${tr(seg([-46, -14], [-46, 40], [-54, 48], [-54, 60]))}${tr(seg([-22, -14], [-22, 50], [-6, 66], [20, 66]))}</g>`]
];
// La separación entre capas se calcula para que cada una quede a la altura de su texto
const despieza = paso => {
  $("explotado").innerHTML = `<svg viewBox="-215 ${-paso / 2} 430 ${paso * 6}" role="img" aria-label="Despiece del aparato en seis capas, una por programa"><g fill="none" stroke="#e9e9ea" stroke-width="1.1" stroke-linejoin="round">
  ${[[-100, 120], [100, 120], [100, -120]].map(([x, y]) => `<path d="M${iso(x, y)}L${iso(x, y, -paso * 5)}" stroke-dasharray="2 6" opacity=".7"/>`).join("")}
  ${CAPAS.map((c, i) => [c, i]).reverse().map(([c, i]) => `<g transform="translate(0 ${i * paso})">${c[2]()}</g>`).join("")}</g></svg>`;
};
$("lista").innerHTML = CAPAS.map(([k, n]) => `<li><b>${n}</b><span>${esc(P.programas[k])}</span></li>`).join("");

const mide = new ResizeObserver(() => { const e = $("explotado"); if (e.clientWidth) despieza(430 * e.clientHeight / 6 / e.clientWidth); });
mide.observe($("explotado"));

/* ---------- Sello ---------- */
const dientes = [...serie(15, (_, i) => [i * 14 + 2, 0]), ...serie(15, (_, i) => [i * 14 + 2, 448]), ...serie(33, (_, i) => [0, i * 14]), ...serie(33, (_, i) => [198, i * 14])];
$("sello").innerHTML = `<svg viewBox="0 0 198 448" role="img" aria-label="Sello con un planeta y un degradado de luz"><defs>
  <mask id="m"><path fill="#fff" d="M0 0h198v448H0z"/>${dientes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6"/>`).join("")}</mask>
  <clipPath id="k"><path d="M14 14h170v420H14z"/></clipPath><filter id="b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter><filter id="b2"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.5"/></filter></defs>
  <g mask="url(#m)"><path fill="#ededee" d="M0 0h198v448H0z"/><g clip-path="url(#k)"><path fill="#07080c" d="M14 14h170v420H14z"/>
  <g filter="url(#b)"><ellipse cx="170" cy="170" rx="60" ry="110" fill="#2f6bff"/><ellipse cx="60" cy="300" rx="110" ry="60" fill="#2456d6"/><ellipse cx="165" cy="268" rx="62" ry="38" fill="#ff3a1a"/><ellipse cx="90" cy="395" rx="130" ry="52" fill="#ffe3cf"/><ellipse cx="120" cy="232" rx="66" ry="14" fill="#fff" transform="rotate(-28 120 232)"/></g>
  <ellipse cx="66" cy="122" rx="84" ry="112" fill="#07080c" filter="url(#b2)"/><path filter="url(#n)" d="M14 14h170v420H14z" opacity=".35" style="mix-blend-mode:overlay"/></g></g></svg>`;
}
