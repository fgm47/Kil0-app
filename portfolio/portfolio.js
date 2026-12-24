/* Textos, fichas, navegación y PDF. La escena 3D está en escena.js. */
{
const P = PORTFOLIO, E = ESCENA, $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
document.title = P.nombre === "Tu nombre" ? "Portfolio de prácticas" : "Portfolio de " + P.nombre;
$("nombre").textContent = P.nombre;
$("presentacion").textContent = P.presentacion;
document.body.style.setProperty("--n", P.proyectos.length);
$("indice").innerHTML = P.proyectos.map((p, i) => `<a href="#proyecto-${i + 1}">${esc(p.titulo)}</a>`).join("");

/* ---------- Fichas ---------- */
const filas = l => `<dl>${l.filter(f => f[1]).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const web = (n, u) => u && `<a href="${esc(/^https?:\/\//.test(u) ? u : "https://" + u)}">${n}</a>`;
const galeria = p => p.imagenes.length ? p.imagenes.map((f, i) => { const [a, t] = [].concat(f); return `<img src="img/${esc(encodeURIComponent(a))}" alt="${esc(t || `${p.titulo}, imagen ${i + 1}`)}">`; }).join("") : `<div class="hueco">Aquí van tus imágenes</div>`;
const cuerpo = {
  proyecto: (p, fotos = true) => `<h2>${esc(p.titulo)}</h2><p class="meta">${esc([p.tipo, p.ano, p.programas].filter(Boolean).join(" / "))}${p.listo ? "" : "<br><b>Por completar</b>"}</p>
    ${filas([["Encargo", p.encargo], ["Proceso", p.proceso], ["Resultado", p.resultado]])}
    ${fotos ? `<div class="fotos">${galeria(p)}</div>` : ""}`,
  "sobre-mi": () => `<h2>Sobre mí</h2><p class="largo">${esc(P.sobreMi)}</p>${filas(P.datos)}`,
  contacto: () => `<h2>Contacto</h2><p class="largo">Busco prácticas. Escríbeme y te cuento más de cualquier proyecto.</p><div class="enlaces">${[
    P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`,
    P.telefono && `<a href="tel:${esc(P.telefono.replace(/\s/g, ""))}">${esc(P.telefono)}</a>`,
    web("Behance", P.behance), web("Instagram", P.instagram), web("LinkedIn", P.linkedin)].filter(Boolean).join("")}</div>`
};
const lee = () => {
  const h = location.hash.slice(1), i = +(h.match(/^proyecto-(\d+)$/) || [])[1] - 1;
  return P.proyectos[i] ? { tipo: "proyecto", i } : h === "sobre-mi" || h === "contacto" ? { tipo: h } : { tipo: "inicio" };
};
let vista = lee();
const abre = foco => {
  vista = lee();
  const f = $("ficha"), abierta = vista.tipo !== "inicio", n = P.proyectos.length;
  document.body.classList.toggle("abierta", abierta);
  f.hidden = !abierta;
  if (E && abierta) E.ir(vista);
  if (abierta) {
    f.innerHTML = cuerpo[vista.tipo](P.proyectos[vista.i]) + `<div class="pasos">${E && vista.tipo === "proyecto" && E.despieza(vista.i) !== null ? `<button type="button" id="despiece">Montar piezas</button>` : ""}${vista.tipo === "proyecto" && n > 1 ? `<a href="#proyecto-${(vista.i + 1) % n + 1}">Siguiente proyecto</a>` : ""}<a href="#inicio">Volver a la vista general</a></div>`;
    const b = $("despiece");
    if (b) { f.querySelector("h2").nextElementSibling.after(b.parentNode.removeChild(b)); b.addEventListener("click", () => { b.textContent = E.despieza(vista.i, !E.despieza(vista.i)) ? "Montar piezas" : "Separar piezas"; }); }
    f.scrollTop = 0; f.classList.remove("entra"); void f.offsetWidth; f.classList.add("entra");
    if (foco) f.focus({ preventScroll: true });
  }
  document.querySelectorAll("header nav a,#indice a").forEach(a => a.hash === location.hash ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (E && !abierta) E.ir(vista);
};
addEventListener("hashchange", () => abre(true));
addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "Escape" && vista.tipo !== "inicio") location.hash = "inicio";
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n = P.proyectos.length;
  if (!d || !n) return;
  if (vista.tipo === "proyecto") location.hash = "proyecto-" + ((vista.i + d + n) % n + 1); else if (E) E.gira(d * .05);
});

/* ---------- Escena ---------- */
if (E) {
  const enlaces = [...$("indice").children];
  $("etiquetas").innerHTML = P.proyectos.map(p => `<button type="button" tabindex="-1">${esc(p.titulo)}</button>`).join("");
  const eti = [...$("etiquetas").children];
  const va = i => { location.hash = "proyecto-" + (i + 1); };
  E.alElegir(va);
  [enlaces, eti].forEach(l => l.forEach((a, i) => { a.addEventListener("pointerenter", () => vista.tipo === "inicio" && E.resalta(i)); a.addEventListener("pointerleave", () => E.resalta(-1)); }));
  eti.forEach((b, i) => b.addEventListener("click", () => va(i)));
  E.alPintar(() => {
    const s = E.senalado();
    enlaces.forEach((a, i) => a.classList.toggle("cerca", i === s));
    if (vista.tipo === "inicio") eti.forEach((b, i) => { const [x, y] = E.ancla(i), alto = 34 + i % 3 * 34; b.style.setProperty("--h", alto + "px"); b.style.transform = `translate(${(x * innerWidth).toFixed(1)}px,${(y * innerHeight - alto - 30).toFixed(1)}px)`; });
  });
  const rotula = () => { $("pausa").textContent = E.parado() ? "Reanudar giro" : "Parar giro"; };
  $("pausa").addEventListener("click", () => { E.pausa(!E.parado()); rotula(); });
  rotula();
} else $("mandos").hidden = true;
abre(false);

/* ---------- PDF: se compone al imprimir ---------- */
const lamina = (v, html, clase = "") => {
  const h = document.createElement("section"); h.className = "hoja " + clase; h.innerHTML = `<div>${html}</div>`;
  if (E && v) h.prepend(E.cuadro(v, 1684, 1188));
  $("impreso").append(h);
};
addEventListener("beforeprint", () => {
  $("impreso").textContent = "";
  lamina({ tipo: "inicio" }, `<h2>${esc(P.nombre)}</h2><p class="largo">${esc(P.presentacion)}</p>`, "portada");
  P.proyectos.forEach((p, i) => {
    lamina({ tipo: "proyecto", i }, cuerpo.proyecto(p, false));
    for (let k = 0; k < p.imagenes.length; k += 6) lamina(null, `<div class="fotos">${galeria({ ...p, imagenes: p.imagenes.slice(k, k + 6) })}</div>`, "imagenes");
  });
  lamina({ tipo: "sobre-mi" }, cuerpo["sobre-mi"]());
  lamina({ tipo: "contacto" }, cuerpo.contacto());
});
addEventListener("afterprint", () => { $("impreso").textContent = ""; });
}
