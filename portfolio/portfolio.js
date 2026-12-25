/* Páginas, navegación y PDF. Los textos están en contenido.js y la escena 3D en escena.js. */
{
const P = PORTFOLIO, E = ESCENA, B = P.faseBeta, A = P.areas, N = A.length, $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.title = P.nombre === "Tu nombre" ? "Portfolio de prácticas" : "Portfolio de " + P.nombre;
$("nombre").textContent = P.nombre;
const suyo = t => t.p.modelo || t.a.modelo, obj = m => E ? E.indice(m) : -1;
const rutas = A.map(a => "#" + a.id), todos = A.flatMap((a, i) => a.proyectos.map(p => ({ p, a, i, ruta: `#${a.id}/${p.id}` }))), beta = todos.filter(t => t.p.faseBeta);

const NOMBRES = { banda: "Banda", plano: "Plano", arrobas: "Arrobas", halo: "Anterior" };
let estilo = "halo"; const lineal = () => estilo !== "halo";

/* ---------- Plantillas ---------- */
const PIEZAS = { interior: [["ventana", "Ventanal"], ["escalera", "Escalera"], ["sofa", "Sofá"]], cafetera: [["pomo", "Pomo"], ["asa", "Asa"], ["filtro", "Filtro"]], letras: [["mayuscula", "Contorno"], ["nodos", "Nodos"], ["guias", "Guías"]], megafono: [["cuerpo", "Cuerpo"], ["ondas", "Ondas"], ["puno", "Empuñadura"]],
  pabellon: [["techo", "Cubierta"], ["puerta", "Puerta"], ["suelo", "Suelo de rejilla"]], publicos: [["ppublico", "Público objetivo"], ["alta", "Prioridad alta"], ["baja", "Prioridad baja"]] };
const visor = () => E ? `<div class="visor"><svg class="hilos" aria-hidden="true"></svg><div class="notas" aria-hidden="true"></div></div>` : `<div class="visor"></div>`;
const nombre2 = P.nombre.replace(/ (?=.* )/, "\n").replace(/ /g, "\u00a0").replace("\n", " ");
const parrafos = t => String(t || "").split("\n").filter(Boolean).map(x => `<p>${esc(x)}</p>`).join("");
const filas = l => `<dl class="datos">${l.filter(f => f[1]).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const foto = f => { const [a, t] = [].concat(f); return `<img src="img/${esc(encodeURIComponent(a))}" alt="${esc(t || "")}">`; };
const web = (n, u) => u && `<a href="${esc(/^https?:\/\//.test(u) ? u : "https://" + u)}">${n}</a>`;
const bloque = b => `<section class="bloque${b.grande ? " grande" : ""}${b.par ? " par" : ""}"><div class="pie"><h2>${esc(b.titulo)}</h2>${parrafos(b.texto)}</div><div class="fotos f${Math.min(b.imagenes.length, 4)}">${b.imagenes.map(foto).join("")}</div></section>`;
const mandos = i => E ? `<div class="mandos">${E.despieza(i) !== null ? `<button type="button" id="despiece">Montar piezas</button>` : ""}<button type="button" id="pausa"></button></div>` : "";
const contactos = () => `<div class="enlaces">${[P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`, P.telefono && `<a href="tel:${esc(P.telefono.replace(/\s/g, ""))}">${esc(P.telefono)}</a>`,
  web("Behance", P.behance), web("LinkedIn", P.linkedin), web("Instagram", P.instagram)].filter(Boolean).join("")}</div>`;
const indice = (l, nombre, extra = "", t = "") => `<nav class="indice" aria-label="${nombre}">${t && `<h2>${t}</h2>`}${l.map(([ruta, m, t, x]) => `<a href="${ruta}" data-m="${esc(m)}"><b>${esc(t)}</b><span>${esc(x)}</span></a>`).join("")}${extra}${E ? `<button type="button" id="pausa"></button>` : ""}</nav>`;
const cabeza = (t, x, lado) => lineal() ? `<section class="portada con-visor"><div class="titular"><h1>${esc(t)}</h1>${x}${lado}</div>${visor()}</section>` : `<section class="portada"><div class="titular"><h1>${esc(t)}</h1>${x}</div>${lado}</section>`;
const lista = l => `<section class="lista">${l.map(t => `<a href="${t.ruta}"><img src="img/${esc(encodeURIComponent(t.p.portada))}" alt=""><span><b>${esc(t.p.titulo)}</b><small>${esc(t.p.entrada)}</small></span></a>`).join("")}</section>`;
const sigue = (ruta, x, t, y = "") => `<a class="siguiente" href="${ruta}"><span>${esc(x)}</span><b>${esc(t)}</b><span>${esc(y)}</span></a>`;
const cv = () => { const C = P.cv, s = (t, h) => h ? `<section><h2>${t}</h2><div>${h}</div></section>` : "", etapas = l => (l || []).map(([f, t, c]) => `<p><strong>${esc(t)}</strong>${[c, f].filter(Boolean).map(x => `<br>${esc(x)}`).join("")}</p>`).join("");
  return `<div class="cv">${s("Perfil", parrafos(C.perfil)) + s("Formación", etapas(C.formacion)) + s("Experiencia", etapas(C.experiencia)) + s("Programas", filas(C.programas)) + s("Idiomas", parrafos(C.idiomas)) + s("Disponibilidad", parrafos(C.disponibilidad)) +
    s("Intereses", parrafos(C.intereses)) + s("Contacto", contactos())}</div>`; };
const baja = (l, t) => l.length ? `<section class="descargas"><h2>${t}</h2><div>${l.map(p => `<a href="pdf/${esc(encodeURIComponent(p.pdf[0]))}" download="${esc(p.pdf[0])}"><b>${esc(l.length > 1 ? p.titulo : "Descargar PDF")}</b><span role="status">${esc(p.pdf[1])}</span></a>`).join("")}</div></section>` : "";
const botones = `<div class="botones"><a class="lleno" href="#fase-beta">Ver Fase Beta</a><a class="hueco" href="#contacto">Contacto</a></div>`;
const inicios = { // portada de cada propuesta
  banda: () => `<section class="hero"><div><h1>${esc(nombre2)}</h1><p class="entrada">${esc(P.presentacion)} <span>Diseño espacios, objetos, marcas y campañas.</span></p>${botones}</div><button type="button" class="baja" data-baja>Ver los trabajos</button></section>
    <canvas class="banda" aria-hidden="true"></canvas>
    <ul class="tabla"><li class="doble">Trabajo con</li>${P.cv.programas.flatMap(f => f[1].split(/,\s*/)).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <section class="recorrido"><div class="pasos">${A.map((a, i) => `<article data-m="${esc(a.modelo)}"><h2>${esc(a.titulo)}</h2><p>${esc(a.texto)}</p><p class="suyos">${a.proyectos.map(p => `<a href="${rutas[i]}/${p.id}">${esc(p.titulo)}</a>`).join("")}</p><a class="hueco" href="${rutas[i]}">Ver apartado</a></article>`).join("")}</div>${visor()}</section>`,
  plano: () => `<section class="mesa"><nav class="indice" aria-label="Apartados">${A.map((a, i) => `<a href="${rutas[i]}" data-m="${esc(a.modelo)}"><b>${esc(a.titulo)}</b><span>${esc(a.proyectos.map(p => p.titulo).join(", "))}</span></a>`).join("")}</nav>
    <div class="ficha">${visor()}<h1>${esc(nombre2)}</h1><p class="entrada">${esc(P.presentacion)}</p>${botones}<p class="rayado"><span>Proyecto<br>Fase Beta</span><span>Cuatro<br>áreas</span></p></div></section>`,
  arrobas: () => `<section class="centro"><h1>${esc(P.nombre)}</h1><p class="entrada">${esc(P.presentacion)}</p><div class="orbita"><canvas class="arrobas" aria-hidden="true"></canvas>${visor()}<nav class="indice" aria-label="Apartados">${A.map((a, i) => `<a href="${rutas[i]}" data-m="${esc(a.modelo)}"><b>${esc(a.titulo)}</b></a>`).join("")}</nav></div>
    <nav class="tira" aria-label="Proyecto Fase Beta"><a href="#fase-beta"><b>${esc(B.titulo)}</b><span>Proyecto completo</span></a>${beta.map(t => `<a href="${t.ruta}"><b>${esc(t.p.titulo)}</b><span>${esc(t.a.titulo)}</span></a>`).join("")}</nav></section>`
};
const paginas = {
  trabajos: () => lineal() ? inicios[estilo]() : cabeza(nombre2, `<p class="entrada">${esc(P.presentacion)}</p>`, indice(A.map((a, i) => [rutas[i], a.modelo, a.titulo, a.proyectos.map(p => p.titulo).join(", ")]), "Apartados", "", "Trabajos")),
  area: ({ i }) => { const a = A[i], k = (i + 1) % N, l = todos.filter(t => t.i === i); return cabeza(a.titulo, `<p class="entrada">${esc(a.texto)}</p>`, indice(l.map(t => [t.ruta, suyo(t), t.p.titulo, t.p.faseBeta ? "Parte de " + B.titulo : ""]), "Proyectos")) + lista(l) + sigue(rutas[k], "Siguiente apartado", A[k].titulo); },
  proyecto: ({ i, p }) => { const l = p.faseBeta ? beta : todos.filter(t => t.i === i), s = l[(l.findIndex(t => t.p === p) + 1) % l.length];
    return cabeza(p.titulo, `<p class="meta"><a href="${rutas[i]}">${esc(A[i].titulo)}</a>${p.faseBeta ? `<a href="#fase-beta">${esc(B.titulo)}</a>` : ""}</p>`, `<div class="lado"><p class="entrada">${esc(p.entrada)}</p>${mandos(obj(p.modelo || A[i].modelo))}</div>`) +
      filas(p.datos || []) + p.bloques.map(bloque).join("") + baja(p.pdf ? [p] : [], "Proyecto completo") + (s.p !== p ? sigue(s.ruta, p.faseBeta ? "Sigue en " + B.titulo : "Siguiente proyecto", s.p.titulo, s.a.titulo) : sigue(rutas[i], "Volver a", A[i].titulo)); },
  "fase-beta": () => cabeza(B.titulo, `<p class="entrada">${esc(B.resumen)}</p>`, indice(beta.map(t => [t.ruta, suyo(t), t.p.titulo, t.a.titulo]), "Áreas del proyecto")) +
    `<section class="relato"><h2>${esc(B.lema)}</h2><div>${parrafos(B.texto)}</div></section>
    <figure class="ancha">${foto(B.imagen)}</figure>
    <section class="union"><h2>${esc(B.unionTitulo)}</h2><div>${beta.map(t => `<a href="${t.ruta}"><b>${esc(t.p.titulo)}</b><p>${esc(t.p.union)}</p></a>`).join("")}</div></section>` + baja(beta.map(t => t.p).filter(p => p.pdf), "Descargar los proyectos en PDF"),
  cv: () => `<section class="portada suelta"><div class="titular"><h1>CV</h1><div class="mandos"><button type="button" id="guarda">Guardar en PDF</button></div></div><div class="lado">${cv()}</div></section>`,
  contacto: () => lineal() ? cabeza("Contacto", `<p class="entrada">Busco prácticas. Escríbeme y te cuento más de cualquier proyecto.</p>`, contactos()) : `<section class="portada suelta"><div class="titular"><h1>Contacto</h1></div><div class="lado"><p class="entrada">Busco prácticas. Escríbeme y te cuento más de cualquier proyecto.</p>${contactos()}</div></section>`
};

/* ---------- Navegación ---------- */
const lee = () => { const [h, q] = decodeURIComponent(location.hash.slice(1)).split("/"), i = A.findIndex(a => a.id === h), p = i >= 0 && q && A[i].proyectos.find(x => x.id === q);
  return p ? { tipo: "proyecto", i, p } : i >= 0 ? { tipo: "area", i } : { tipo: ["fase-beta", "cv", "contacto"].includes(h) ? h : "trabajos" }; };
let vista = lee(), activo = "", sobre = false, reloj = 0;
const recorre = () => estilo === "banda" && vista.tipo === "trabajos"; // aquí el objeto lo elige el desplazamiento
const gira = () => vista.tipo === "trabajos" || vista.tipo === "fase-beta"; // páginas donde los objetos se turnan
const turno = () => vista.tipo === "fase-beta" ? beta.map(suyo) : A.map(a => a.modelo);
const propio = () => vista.p ? vista.p.modelo || A[vista.i].modelo : vista.i !== undefined ? A[vista.i].modelo : gira() ? turno()[Math.max(0, turno().indexOf(activo))] : A[vista.tipo === "cv" ? 2 : 3]?.modelo || A[0].modelo;
const muestra = m => { activo = m; if (E) E.ver(obj(m), vista.tipo === "proyecto"); anota(m); if (gira()) document.querySelectorAll(".indice a").forEach(a => a.classList.toggle("activa", a.dataset.m === m)); };
const coloca = () => { // sitio del halo según la página y el tamaño de la ventana
  if (!E) return;
  if (lineal()) { const c = E.lienzo; E.encaja(); const w = c.clientWidth, h = c.clientHeight, k = estilo === "arrobas" && vista.tipo === "trabajos" ? .36 : .43; if (w) E.zona([w / 2, h / 2, Math.min(w * k, h * k)]); return; }
  const w = innerWidth, h = $("escena").clientHeight, est = w < 760;
  if (est) E.zona([w / 2, h * (vista.tipo === "proyecto" ? .36 : .33), Math.min(w * .37, h * .22)]);
  else if (vista.tipo === "trabajos" && w < 1200) E.zona([(w - 390) / 2, h * .38, Math.min(h * .29, (w - 390) * .33)]); // deja sitio al nombre
  else if (vista.tipo !== "cv" && vista.tipo !== "contacto") { const libre = w < 1200 ? (w - 390) / 2 : w * .47; E.zona([libre, h * .43, Math.min(h * .35, w * .25, libre * .72)]); }
  else E.zona([w * .27, h * .42, Math.min(h * .3, w * .19), 1]);
};
const alza = () => { if (E && lineal()) E.luz(1, 1); else if (E) { const k = Math.max(0, 1 - scrollY / (innerHeight * .62)); E.luz(k, .3 + .7 * k); } };
const rotula = () => { const b = $("pausa"); if (b) b.textContent = E.parado() ? "Reanudar giro" : "Parar giro"; };
const descifra = h => { // el titular aparece cifrado y se resuelve letra a letra
  if (quieto || !h) return; const t = h.textContent, l = [...t]; let n = 0; h.setAttribute("aria-label", t);
  const id = setInterval(() => { if (!h.isConnected) return clearInterval(id); n++; h.textContent = l.map((c, i) => { const f = 5 + i * 1.4 - n; return /\s/.test(c) || f <= 0 ? c : String.fromCharCode(97 + (c.charCodeAt(0) + Math.ceil(f) * 7) % 26); }).join(""); if (n > 6 + l.length * 1.4) { clearInterval(id); h.textContent = t; h.removeAttribute("aria-label"); } }, 45);
};
// Etiquetas que señalan piezas del objeto; siguen al giro
const anota = m => { const n = document.querySelector(".notas"); if (!n) return; if (n.dataset.m === m) return; n.dataset.m = m; n.innerHTML = (PIEZAS[m] || []).map(([, t]) => `<span>${esc(t)}</span>`).join(""); n.previousElementSibling.innerHTML = (PIEZAS[m] || []).map(() => `<polyline/><circle r="3"/>`).join(""); };
E?.alPintar(() => { const n = document.querySelector(".notas"); if (!n) return; const l = PIEZAS[n.dataset.m] || [], svg = n.previousElementSibling;
  l.forEach(([q], i) => { const s = n.children[i], a = svg.children[i * 2], c = svg.children[i * 2 + 1], p = E.punto(obj(n.dataset.m), q); s.style.opacity = p ? 1 : 0; a.style.opacity = c.style.opacity = p ? 1 : 0; if (!p) return;
    const izq = s.offsetLeft < n.clientWidth / 2 - 40, x = izq ? s.offsetLeft + s.offsetWidth + 8 : s.offsetLeft - 8, y = s.offsetTop + 11, k = x + (izq ? 1 : -1) * Math.min(Math.abs(p[1] - y), Math.abs(p[0] - x)) ; a.setAttribute("points", `${x},${y} ${p[0] + (izq ? -1 : 1) * Math.min(Math.abs(p[1] - y), Math.abs(p[0] - x))},${y} ${p[0]},${p[1]}`); c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); }); });
const elige = () => { if (!recorre()) return; let m = null, d = 1e9; document.querySelectorAll(".pasos article").forEach(a => { const r = a.getBoundingClientRect(), x = Math.abs(r.top + r.height / 2 - innerHeight * (innerWidth < 760 ? .72 : .5)); if (x < d) { d = x; m = a; } }); if (!m) return; document.querySelectorAll(".pasos article").forEach(a => a.classList.toggle("activa", a === m)); if (m.dataset.m !== activo) muestra(m.dataset.m); };
addEventListener("scroll", elige, { passive: true });

/* ---------- Fondos dibujados con letras ---------- */
const az = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (az(i, j) * (1 - u) + az(i + 1, j) * u) * (1 - v) + (az(i, j + 1) * (1 - u) + az(i + 1, j + 1) * u) * v; };
const raton = [-999, -999]; addEventListener("pointermove", e => { raton[0] = e.clientX; raton[1] = e.clientY; }, { passive: true });
const fondos = {
  banda: (g, w, h, t, r) => { g.font = "12px DMMono,monospace"; const X = 10, Y = 11.7, mx = raton[0] - r.left, my = raton[1] - r.top;
    for (let j = 0; j * Y < h + Y; j++) for (let i = 0; i * X < w; i++) { // tres signos por capas: barra de fondo, cruz y almohadilla en las crestas
      const onda = Math.sin(i * .11 + Math.sin(j * .5 + t * .3) * 1.4 - t * .35) * .22, v = ruido(i * .16 - t * .5, j * .42 + t * .12) + onda + az(Math.floor(i / 2 + j * 3), j) * .28, c = Math.hypot(i * X - mx, j * Y - my) < 70 ? .3 : 0, k = v + c;
      g.fillStyle = k > .98 ? "#d8cfc6" : k > .74 ? "#77706a" : "#2b2927"; g.fillText(k > .98 ? "#" : k > .74 ? "+" : "/", i * X, j * Y + 8); } },
  arrobas: (g, w, h, t) => { const cx = w / 2, cy = h / 2, R = Math.min(w * .47, h * .5), c = Math.max(9, R / 23); g.lineWidth = 1.3; g.strokeStyle = "#313131"; const hilos = [];
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2 + az(i, 3) * .1, r = R * (.78 + .2 * az(i, 7)), x = Math.cos(a) * r, y = Math.sin(a) * r, q = Math.abs(x) > Math.abs(y) ? [x * .72, 0] : [0, y * .72]; hilos.push([x, y, q]); g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + q[0], cy + q[1], cx + x, cy + y); g.stroke(); }
    g.font = `${c * .98}px DMMono,monospace`; g.fillStyle = "#6a6a6a"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let y = -Math.ceil(R / c); y * c <= R; y++) for (let x = -Math.ceil(R / c); x * c <= R; x++) { const px = x * c / R, py = y * c / R, a = Math.atan2(py, px), d = Math.hypot(px, py), f = .84 + .045 * Math.cos(a * 8), n = Math.max(Math.abs(px), Math.abs(py)) * .62 + d * .38; // corona exterior ondulada y marco interior
      if ((Math.abs(d - f) < .085 || Math.abs(n - .5) < .055) && ruido(x * .55 + 40, y * .8 + Math.floor(t * 1.5 + az(x, y)) * .13) > .4) g.fillText("@", cx + x * c, cy + y * c); }
    g.fillStyle = "#7a7a7a"; for (let i = 0; i < 9; i++) { const [x, y, q] = hilos[(i * 5 + 2) % 44], k = (t * .07 + az(i, 1)) % 1, l = c * .62; g.fillRect(cx + 2 * (1 - k) * k * q[0] + k * k * x - l / 2, cy + 2 * (1 - k) * k * q[1] + k * k * y - l / 2, l, l); } }
};
let ultimoFondo = 0; const dibuja = m => { requestAnimationFrame(dibuja); if (m - ultimoFondo < 55 || document.hidden) return; ultimoFondo = m;
  const c = document.querySelector("canvas.banda,canvas.arrobas"); if (!c || (c.dataset.hecho && (quieto || E?.parado()))) return; const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
  const D = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(r.width * D) || c.height !== Math.round(r.height * D)) { c.width = Math.round(r.width * D); c.height = Math.round(r.height * D); }
  const g = c.getContext("2d"); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, r.width, r.height); fondos[c.className](g, r.width, r.height, quieto ? 4 : m / 1000, r); if (document.fonts.check("12px DMMono")) c.dataset.hecho = 1; };
requestAnimationFrame(dibuja); document.fonts?.load("12px DMMono");
addEventListener("resize", () => { const c = document.querySelector("canvas.banda,canvas.arrobas"); if (c) delete c.dataset.hecho; });

const abre = foco => {
  if (E && E.lienzo.parentNode !== document.body) document.body.prepend(E.lienzo);
  vista = lee(); const m = $("pagina"); m.innerHTML = paginas[vista.tipo](vista); m.className = "p-" + vista.tipo;
  if (E) { const v = m.querySelector(".visor"); E.lienzo.hidden = lineal() && !v; if (lineal() && v) v.prepend(E.lienzo); E.estilo(estilo); }
  m.querySelector("[data-baja]")?.addEventListener("click", () => m.querySelector(".recorrido").scrollIntoView({ behavior: quieto ? "auto" : "smooth" }));
  document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, 0);
  const raiz = vista.i === undefined ? "#" + vista.tipo : "#trabajos";
  document.querySelectorAll("header nav a").forEach(a => a.hash === raiz ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  coloca(); alza(); muestra(propio()); sobre = false; reloj = 0; elige();
  document.querySelectorAll(".indice a").forEach(a => { const e = () => { sobre = true; muestra(a.dataset.m); }, s = () => { sobre = false; reloj = 0; }; a.addEventListener("pointerenter", e); a.addEventListener("focus", e); a.addEventListener("pointerleave", s); a.addEventListener("blur", s); });
  if (E) { rotula(); $("pausa")?.addEventListener("click", () => { E.pausa(!E.parado()); rotula(); });
    $("despiece")?.addEventListener("click", e => { e.currentTarget.textContent = E.despieza(obj(activo), !E.despieza(obj(activo))) ? "Montar piezas" : "Separar piezas"; }); }
  $("guarda")?.addEventListener("click", () => print());
  descifra(m.querySelector("h1")); if (foco) m.focus({ preventScroll: true });
};
/* ---------- Estilos ---------- */
const viste = id => { estilo = NOMBRES[id] ? id : "halo"; document.documentElement.dataset.estilo = estilo; document.documentElement.classList.toggle("linea", lineal());
  document.querySelectorAll("#estilos button").forEach(b => b.setAttribute("aria-pressed", b.dataset.e === estilo)); };
if (P.probarEstilos) { const c = document.createElement("div"); c.id = "estilos"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Comparar propuestas");
  c.innerHTML = Object.entries(NOMBRES).map(([id, n]) => `<button type="button" data-e="${id}">${n}</button>`).join("");
  document.body.append(c); c.addEventListener("click", e => { if (e.target.dataset.e) { viste(e.target.dataset.e); abre(); } }); }
viste(P.estilo);
// Dentro de Claude los enlaces de descarga están bloqueados y hay que pedirle a él que guarde el archivo; en una web normal basta el enlace
const claude = window.claude?.use ? window.claude.use("downloads").catch(() => null) : null;
if (claude) $("pagina").addEventListener("click", async e => {
  const a = e.target.closest(".descargas a"); if (!a) return; e.preventDefault(); if (a.dataset.va) return;
  const s = a.querySelector("span"), antes = s.textContent; a.dataset.va = 1; s.textContent = "Preparando el PDF";
  let fin = antes;
  try { const d = await claude; if (!d) throw { code: "unavailable" }; const r = await fetch(a.href); if (!r.ok) throw r; await d.save({ filename: a.download, data: await r.blob() }); fin = "Descargado"; }
  catch (x) { if (x?.code !== "declined") fin = "No se ha podido descargar aquí. Prueba desde un navegador."; }
  s.textContent = fin; delete a.dataset.va;
});
addEventListener("hashchange", () => abre(true)); addEventListener("scroll", alza, { passive: true }); addEventListener("resize", () => { coloca(); alza(); });
addEventListener("keydown", e => { if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (P.probarEstilos && /^[1-4]$/.test(e.key)) { viste(Object.keys(NOMBRES)[e.key - 1]); abre(); return; }
  if (e.key === "Escape") location.hash = vista.tipo === "proyecto" ? rutas[vista.i] : "trabajos";
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  if (vista.tipo === "area") location.hash = rutas[(vista.i + d + N) % N];
  if (vista.tipo === "proyecto") { const k = todos.findIndex(t => t.p === vista.p); location.hash = todos[(k + d + todos.length) % todos.length].ruta; } });
if (E && N > 1) setInterval(() => { // los objetos se turnan
  if (!gira() || recorre() || sobre || E.parado() || E.tocando() || document.hidden || scrollY > 200) return; if (++reloj >= 7) { reloj = 0; const l = turno(); muestra(l[(l.indexOf(activo) + 1) % l.length]); } }, 1000);
abre(false);
if (!E) document.body.classList.add("sin3d");
addEventListener("load", () => setTimeout(() => [B.imagen, ...todos.flatMap(t => [t.p.portada, ...t.p.bloques.flatMap(b => b.imagenes)])].forEach(f => { new Image().src = "img/" + encodeURIComponent([].concat(f)[0]); }), 2500)); // listas para navegar y para el PDF

/* ---------- PDF: en CV, una hoja A4; en el resto, el portfolio en láminas apaisadas ---------- */
const lamina = (html, clase = "", v) => { const h = document.createElement("section"); h.className = "hoja " + clase; h.innerHTML = html; if (E && v !== undefined) h.prepend(E.cuadro(obj(v), 1684, 1188, [842, 470, 300], clase !== "p0")); $("impreso").append(h); };
addEventListener("beforeprint", () => {
  $("impreso").textContent = "";
  if (vista.tipo === "cv") { $("impreso").innerHTML = `<section class="hojacv"><h1>${esc(P.nombre)}</h1>${cv()}</section>`; return; }
  const tapa = (t, x, y, v, c) => lamina(`<div class="titular"><h1>${esc(t)}</h1><p>${esc(x)}</p></div><p class="entrada">${esc(y)}</p>`, c, v);
  tapa(P.nombre, "Portfolio", P.presentacion, A[1 % N].modelo, "p0"); tapa(B.titulo, "Proyecto en cuatro áreas", B.resumen, suyo(beta[0]), "p0");
  todos.forEach(t => { const { p, a } = t; tapa(p.titulo, a.titulo, p.entrada, suyo(t), "p1"); p.bloques.forEach(b => lamina(bloque(b))); });
  lamina(paginas.contacto());
});
addEventListener("afterprint", () => { $("impreso").textContent = ""; });
}
