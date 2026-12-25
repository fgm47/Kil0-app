/* Páginas, navegación y PDF. Los textos están en contenido.js y la escena 3D en escena.js. */
{
const P = PORTFOLIO, E = ESCENA, B = P.faseBeta, A = P.areas, N = A.length, $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.title = P.nombre === "Tu nombre" ? "Portfolio de prácticas" : "Portfolio de " + P.nombre;
$("nombre").textContent = P.nombre;
const suyo = t => t.p.modelo || t.a.modelo, obj = m => E ? E.indice(m) : -1;
const rutas = A.map(a => "#" + a.id), todos = A.flatMap((a, i) => a.proyectos.map(p => ({ p, a, i, ruta: `#${a.id}/${p.id}` }))), beta = todos.filter(t => t.p.faseBeta);

/* ---------- Plantillas ---------- */
const parrafos = t => String(t || "").split("\n").filter(Boolean).map(x => `<p>${esc(x)}</p>`).join("");
const filas = l => `<dl class="datos">${l.filter(f => f[1]).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const foto = f => { const [a, t] = [].concat(f); return `<img src="img/${esc(encodeURIComponent(a))}" alt="${esc(t || "")}">`; };
const web = (n, u) => u && `<a href="${esc(/^https?:\/\//.test(u) ? u : "https://" + u)}">${n}</a>`;
const bloque = b => `<section class="bloque${b.grande ? " grande" : ""}${b.par ? " par" : ""}"><div class="pie"><h2>${esc(b.titulo)}</h2>${parrafos(b.texto)}</div><div class="fotos f${Math.min(b.imagenes.length, 4)}">${b.imagenes.map(foto).join("")}</div></section>`;
const mandos = i => E ? `<div class="mandos">${E.despieza(i) !== null ? `<button type="button" id="despiece">Montar piezas</button>` : ""}<button type="button" id="pausa"></button></div>` : "";
const contactos = () => `<div class="enlaces">${[P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`, P.telefono && `<a href="tel:${esc(P.telefono.replace(/\s/g, ""))}">${esc(P.telefono)}</a>`,
  web("Behance", P.behance), web("LinkedIn", P.linkedin), web("Instagram", P.instagram)].filter(Boolean).join("")}</div>`;
const indice = (l, nombre, extra = "", t = "") => `<nav class="indice" aria-label="${nombre}">${t && `<h2>${t}</h2>`}${l.map(([ruta, m, t, x]) => `<a href="${ruta}" data-m="${esc(m)}"><b>${esc(t)}</b><span>${esc(x)}</span></a>`).join("")}${extra}${E ? `<button type="button" id="pausa"></button>` : ""}</nav>`;
const cabeza = (t, x, lado) => `<section class="portada"><div class="titular"><h1>${esc(t)}</h1>${x}</div>${lado}</section>`;
const lista = l => `<section class="lista">${l.map(t => `<a href="${t.ruta}"><img src="img/${esc(encodeURIComponent(t.p.portada))}" alt=""><span><b>${esc(t.p.titulo)}</b><small>${esc(t.p.entrada)}</small></span></a>`).join("")}</section>`;
const sigue = (ruta, x, t, y = "") => `<a class="siguiente" href="${ruta}"><span>${esc(x)}</span><b>${esc(t)}</b><span>${esc(y)}</span></a>`;
const cv = () => { const C = P.cv, s = (t, h) => h ? `<section><h2>${t}</h2><div>${h}</div></section>` : "", etapas = l => (l || []).map(([f, t, c]) => `<p><strong>${esc(t)}</strong>${[c, f].filter(Boolean).map(x => `<br>${esc(x)}`).join("")}</p>`).join("");
  return `<div class="cv">${s("Perfil", parrafos(C.perfil)) + s("Formación", etapas(C.formacion)) + s("Experiencia", etapas(C.experiencia)) + s("Programas", filas(C.programas)) + s("Idiomas", parrafos(C.idiomas)) + s("Disponibilidad", parrafos(C.disponibilidad)) +
    s("Intereses", parrafos(C.intereses)) + s("Contacto", contactos())}</div>`; };
const baja = (l, t) => l.length ? `<section class="descargas"><h2>${t}</h2><div>${l.map(p => `<a href="pdf/${esc(encodeURIComponent(p.pdf[0]))}" download="${esc(p.pdf[0])}"><b>${esc(l.length > 1 ? p.titulo : "Descargar PDF")}</b><span role="status">${esc(p.pdf[1])}</span></a>`).join("")}</div></section>` : "";
const paginas = {
  trabajos: () => cabeza(P.nombre.replace(/ (?=.* )/, "\n").replace(/ /g, "\u00a0").replace("\n", " "), `<p class="entrada">${esc(P.presentacion)}</p>`, indice(A.map((a, i) => [rutas[i], a.modelo, a.titulo, a.proyectos.map(p => p.titulo).join(", ")]), "Apartados", "", "Trabajos")),
  area: ({ i }) => { const a = A[i], k = (i + 1) % N, l = todos.filter(t => t.i === i); return cabeza(a.titulo, `<p class="entrada">${esc(a.texto)}</p>`, indice(l.map(t => [t.ruta, suyo(t), t.p.titulo, t.p.faseBeta ? "Parte de " + B.titulo : ""]), "Proyectos")) + lista(l) + sigue(rutas[k], "Siguiente apartado", A[k].titulo); },
  proyecto: ({ i, p }) => { const l = p.faseBeta ? beta : todos.filter(t => t.i === i), s = l[(l.findIndex(t => t.p === p) + 1) % l.length];
    return cabeza(p.titulo, `<p class="meta"><a href="${rutas[i]}">${esc(A[i].titulo)}</a>${p.faseBeta ? `<a href="#fase-beta">${esc(B.titulo)}</a>` : ""}</p>`, `<div class="lado"><p class="entrada">${esc(p.entrada)}</p>${mandos(obj(p.modelo || A[i].modelo))}</div>`) +
      filas(p.datos || []) + p.bloques.map(bloque).join("") + baja(p.pdf ? [p] : [], "Proyecto completo") + (s.p !== p ? sigue(s.ruta, p.faseBeta ? "Sigue en " + B.titulo : "Siguiente proyecto", s.p.titulo, s.a.titulo) : sigue(rutas[i], "Volver a", A[i].titulo)); },
  "fase-beta": () => cabeza(B.titulo, `<p class="entrada">${esc(B.resumen)}</p>`, indice(beta.map(t => [t.ruta, suyo(t), t.p.titulo, t.a.titulo]), "Áreas del proyecto")) +
    `<section class="relato"><h2>${esc(B.lema)}</h2><div>${parrafos(B.texto)}</div></section>
    <figure class="ancha">${foto(B.imagen)}</figure>
    <section class="union"><h2>${esc(B.unionTitulo)}</h2><div>${beta.map(t => `<a href="${t.ruta}"><b>${esc(t.p.titulo)}</b><p>${esc(t.p.union)}</p></a>`).join("")}</div></section>` + baja(beta.map(t => t.p).filter(p => p.pdf), "Descargar los proyectos en PDF"),
  cv: () => `<section class="portada suelta"><div class="titular"><h1>CV</h1><div class="mandos"><button type="button" id="guarda">Guardar en PDF</button></div></div><div class="lado">${cv()}</div></section>`,
  contacto: () => `<section class="portada suelta"><div class="titular"><h1>Contacto</h1></div><div class="lado"><p class="entrada">Busco prácticas. Escríbeme y te cuento más de cualquier proyecto.</p>${contactos()}</div></section>`
};

/* ---------- Navegación ---------- */
const lee = () => { const [h, q] = decodeURIComponent(location.hash.slice(1)).split("/"), i = A.findIndex(a => a.id === h), p = i >= 0 && q && A[i].proyectos.find(x => x.id === q);
  return p ? { tipo: "proyecto", i, p } : i >= 0 ? { tipo: "area", i } : { tipo: ["fase-beta", "cv", "contacto"].includes(h) ? h : "trabajos" }; };
let vista = lee(), activo = "", sobre = false, reloj = 0;
const gira = () => vista.tipo === "trabajos" || vista.tipo === "fase-beta"; // páginas donde los objetos se turnan
const turno = () => vista.tipo === "fase-beta" ? beta.map(suyo) : A.map(a => a.modelo);
const propio = () => vista.p ? vista.p.modelo || A[vista.i].modelo : vista.i !== undefined ? A[vista.i].modelo : gira() ? turno()[Math.max(0, turno().indexOf(activo))] : A[vista.tipo === "cv" ? 2 : 3]?.modelo || A[0].modelo;
const muestra = m => { activo = m; if (E) E.ver(obj(m), vista.tipo === "proyecto"); if (gira()) document.querySelectorAll(".indice a").forEach(a => a.classList.toggle("activa", a.dataset.m === m)); };
const coloca = () => { // sitio del halo según la página y el tamaño de la ventana
  if (!E) return; const w = innerWidth, h = $("escena").clientHeight, est = w < 760;
  if (est) E.zona([w / 2, h * (vista.tipo === "proyecto" ? .36 : .33), Math.min(w * .37, h * .22)]);
  else if (vista.tipo === "trabajos" && w < 1200) E.zona([(w - 390) / 2, h * .38, Math.min(h * .29, (w - 390) * .33)]); // deja sitio al nombre
  else if (vista.tipo !== "cv" && vista.tipo !== "contacto") { const libre = w < 1200 ? (w - 390) / 2 : w * .47; E.zona([libre, h * .43, Math.min(h * .35, w * .25, libre * .72)]); }
  else E.zona([w * .27, h * .42, Math.min(h * .3, w * .19), 1]);
};
const alza = () => { if (E) { const k = Math.max(0, 1 - scrollY / (innerHeight * .62)); E.luz(k, .3 + .7 * k); } };
const rotula = () => { const b = $("pausa"); if (b) b.textContent = E.parado() ? "Reanudar giro" : "Parar giro"; };
const descifra = h => { // el titular aparece cifrado y se resuelve letra a letra
  if (quieto || !h) return; const t = h.textContent, l = [...t]; let n = 0; h.setAttribute("aria-label", t);
  const id = setInterval(() => { if (!h.isConnected) return clearInterval(id); n++; h.textContent = l.map((c, i) => { const f = 5 + i * 1.4 - n; return /\s/.test(c) || f <= 0 ? c : String.fromCharCode(97 + (c.charCodeAt(0) + Math.ceil(f) * 7) % 26); }).join(""); if (n > 6 + l.length * 1.4) { clearInterval(id); h.textContent = t; h.removeAttribute("aria-label"); } }, 45);
};
const abre = foco => {
  vista = lee(); const m = $("pagina"); m.innerHTML = paginas[vista.tipo](vista); m.className = "p-" + vista.tipo;
  document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, 0);
  const raiz = vista.i === undefined ? "#" + vista.tipo : "#trabajos";
  document.querySelectorAll("header nav a").forEach(a => a.hash === raiz ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  coloca(); alza(); muestra(propio()); sobre = false; reloj = 0;
  document.querySelectorAll(".indice a").forEach(a => { const e = () => { sobre = true; muestra(a.dataset.m); }, s = () => { sobre = false; reloj = 0; }; a.addEventListener("pointerenter", e); a.addEventListener("focus", e); a.addEventListener("pointerleave", s); a.addEventListener("blur", s); });
  if (E) { rotula(); $("pausa")?.addEventListener("click", () => { E.pausa(!E.parado()); rotula(); });
    $("despiece")?.addEventListener("click", e => { e.currentTarget.textContent = E.despieza(obj(activo), !E.despieza(obj(activo))) ? "Montar piezas" : "Separar piezas"; }); }
  $("guarda")?.addEventListener("click", () => print());
  descifra(m.querySelector("h1")); if (foco) m.focus({ preventScroll: true });
};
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
  if (e.key === "Escape") location.hash = vista.tipo === "proyecto" ? rutas[vista.i] : "trabajos";
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  if (vista.tipo === "area") location.hash = rutas[(vista.i + d + N) % N];
  if (vista.tipo === "proyecto") { const k = todos.findIndex(t => t.p === vista.p); location.hash = todos[(k + d + todos.length) % todos.length].ruta; } });
if (E && N > 1) setInterval(() => { // los objetos se turnan
  if (!gira() || sobre || E.parado() || E.tocando() || document.hidden || scrollY > 200) return; if (++reloj >= 7) { reloj = 0; const l = turno(); muestra(l[(l.indexOf(activo) + 1) % l.length]); } }, 1000);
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
