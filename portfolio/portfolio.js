{
const P = PORTFOLIO, $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

/* ---------- Textos ---------- */
document.title = P.nombre === "Tu nombre" ? "Portfolio de prácticas" : "Portfolio de " + P.nombre;
const letras = s => Math.max(1, ...String(s).split(/\s+/).map(w => w.length));
$("nombre").textContent = P.nombre;
$("nombre").style.setProperty("--n", letras(P.nombre));
$("presentacion").textContent = P.presentacion;
$("texto-yo").textContent = P.sobreMi;
$("datos").innerHTML = P.datos.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
$("proyectos").innerHTML = P.proyectos.map(p => `<article>
  <div class="foto ${p.formato === "movil" ? "movil" : ""}">${p.imagen
    ? `<img src="img/${esc(encodeURIComponent(p.imagen))}" alt="${esc(p.descripcionImagen)}">`
    : `<div class="hueco"><span>Aquí va tu imagen</span><b>${esc(p.sugerencia)}</b></div>`}</div>
  <div class="texto"><h2 style="--n:${letras(p.titulo)}">${esc(p.titulo)}</h2>
    <p class="ficha">${esc([p.tipo, p.ano].filter(Boolean).join(", "))}<br>${esc(p.programas)}</p>
    ${p.listo ? "" : `<p class="aviso">Por completar</p>`}
    <dl><dt>Encargo</dt><dd>${esc(p.encargo)}</dd><dt>Proceso</dt><dd>${esc(p.proceso)}</dd><dt>Resultado</dt><dd>${esc(p.resultado)}</dd></dl>
  </div></article>`).join("");
const web = (n, u) => u && `<a href="${esc(/^https?:\/\//.test(u) ? u : "https://" + u)}">${n}</a>`;
$("enlaces").innerHTML = [
  P.email && `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`,
  P.telefono && `<a href="tel:${esc(P.telefono.replace(/\s/g, ""))}">${esc(P.telefono)}</a>`,
  web("Behance", P.behance), web("Instagram", P.instagram), web("LinkedIn", P.linkedin)
].filter(Boolean).join("");

/* ---------- La lámpara: una sola geometría, seis maneras de verla ---------- */
// T tinta, R lámpara, M metal, S sombra, C luz
const T = "#141228", R = "#ff4d5e", M = "#8b87bd", S = "#8f1d63", C = "#93f0e6", AZ = "#1769ff";
const PANTALLA = "M-30 0C-34 62-82 78-102 132L102 132C82 78 34 62 30 0Z", GIRO = "translate(300 170) rotate(25)";
const BASE = "M322 560C322 534 366 522 410 522S498 534 498 560Z";
const BRAZO1 = "M410 524L474 336", BRAZO2 = "M474 336L306 160";
const lampara = (tono = R, plano = false) => `
  <g fill="none" stroke-linecap="round"><path d="${BRAZO1}" stroke="${M}" stroke-width="15"/><path d="${BRAZO2}" stroke="${M}" stroke-width="15"/>
  ${plano ? "" : `<path d="${BRAZO1}${BRAZO2}" stroke="${C}" stroke-width="3" transform="translate(-3 -2)"/>`}</g>
  <path d="${BASE}" fill="${tono}"/>${plano ? "" : `<path d="M410 522C454 522 498 534 498 560H430C452 550 446 530 410 522Z" fill="${S}"/>`}
  <circle cx="474" cy="336" r="17" fill="${tono}" stroke="${M}" stroke-width="6"/>
  <g transform="${GIRO}"><rect x="-21" y="-34" width="42" height="40" rx="9" fill="${M}"/>
    <path d="${PANTALLA}" fill="${tono}"/>
    ${plano ? "" : `<path d="M8 0H30C34 62 82 78 102 132H52C44 84 12 60 8 0Z" fill="${S}"/><path d="M-19 8C-22 62-66 84-84 124" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round"/>`}
  </g>`;
const mesa = c => `<path d="M-40 560H720" stroke="${c}" stroke-width="4"/>`;
const nodo = (x, y) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#fff" stroke="${AZ}" stroke-width="2.5"/>`;
const tirador = (x, y, a, b) => `<path d="M${x} ${y}L${a} ${b}" stroke="${AZ}" stroke-width="2"/><circle cx="${a}" cy="${b}" r="5" fill="${AZ}"/>`;
const hoja = (x, y, w, h, c = "#fff") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const renglones = (x, y, w, n) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * 13}h${i === n - 1 ? w * .6 : w}" stroke="${T}" stroke-opacity=".55" stroke-width="4"/>`).join("");
const cota = (x1, y1, x2, y2, t, tx, ty, g = 0) => `<path d="M${x1} ${y1}L${x2} ${y2}" marker-start="url(#f)" marker-end="url(#f)"/><text x="${tx}" y="${ty}" fill="${C}" stroke="none" text-anchor="middle" ${g ? `transform="rotate(${g} ${tx} ${ty})"` : ""}>${t}</text>`;

// Malla de la pantalla: anillos elípticos y meridianos del mismo perfil
const perfil = [[0, 30], [26, 37], [52, 55], [78, 76], [104, 91], [132, 102]];
const malla = perfil.map(([y, r]) => `<ellipse cy="${y}" rx="${r}" ry="${r * .2}"/>`).join("")
  + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return `<path d="M${perfil.map(([y, r]) => (r * Math.cos(a)).toFixed(1) + " " + (y + r * .2 * Math.sin(a)).toFixed(1)).join("L")}"/>`; }).join("");
const perfilB = [[560, 88], [546, 82], [533, 60], [524, 22]];
const mallaB = perfilB.map(([y, r]) => `<ellipse cx="410" cy="${y}" rx="${r}" ry="${r * .2}"/>`).join("")
  + Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return `<path d="M${perfilB.map(([y, r]) => (410 + r * Math.cos(a)).toFixed(1) + " " + (y + r * .2 * Math.sin(a)).toFixed(1)).join("L")}"/>`; }).join("");
const tubo = (x1, y1, x2, y2, n) => { const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * 8, ny = (x2 - x1) / l * 8;
  return `<path d="M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}M${x1} ${y1}L${x2} ${y2}M${x1 - nx} ${y1 - ny}L${x2 - nx} ${y2 - ny}"/>`
    + Array.from({ length: n + 1 }, (_, i) => { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; return `<path d="M${x + nx} ${y + ny}L${x - nx} ${y - ny}"/>`; }).join(""); };

const VISTAS = {
  illustrator: ["Illustrator", () => hoja(20, 40, 640, 560) + lampara("#ffb0b8", true) + `
    <g fill="none" stroke="${AZ}" stroke-width="2.5"><path d="${BASE}${BRAZO1}${BRAZO2}"/><path d="${PANTALLA}" transform="${GIRO}"/></g>
    ${nodo(322, 560)}${nodo(498, 560)}${tirador(410, 522, 340, 522)}${tirador(410, 522, 480, 522)}${nodo(410, 522)}${nodo(474, 336)}
    <g transform="${GIRO}">${tirador(-30, 0, -34, 72)}${tirador(-102, 132, -80, 72)}${tirador(30, 0, 34, 72)}${tirador(102, 132, 80, 72)}${nodo(-30, 0)}${nodo(30, 0)}${nodo(-102, 132)}${nodo(102, 132)}</g>`],
  indesign: ["InDesign", () => `<path d="M12 112H680V572H12Z" fill="${T}" opacity=".25"/>` + hoja(0, 100, 335, 460) + hoja(335, 100, 335, 460, C) + `
    <text x="34" y="182" fill="${T}" style="font:800 40px Anybody,Arial;font-stretch:120%">Lámpara</text><text x="34" y="224" fill="${T}" style="font:800 40px Anybody,Arial;font-stretch:120%">de mesa</text>
    ${renglones(34, 262, 124, 19)}${renglones(178, 262, 124, 13)}
    <g transform="translate(322 128) scale(.62)">${lampara()}</g>${renglones(370, 506, 124, 2)}
    <g fill="none" stroke="#d61fc0" stroke-width="1.5"><path d="M30 130H305V530H30ZM365 130H640V530H365Z"/></g>
    <g fill="none" stroke="#8a3ffc" stroke-width="1.5"><path d="M160 130V530M176 130V530M495 130V530M511 130V530"/></g>`],
  photoshop: ["Photoshop", () => `<defs><pattern id="p" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="5.5" cy="5.5" r="3" fill="${T}"/></pattern>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5a4fb8"/><stop offset="1" stop-color="#ff8fa3"/></linearGradient>
      <pattern id="q" width="28" height="28" patternUnits="userSpaceOnUse"><path fill="#fff" d="M0 0h28v28H0z"/><path fill="#ddd" d="M0 0h14v14H0zM14 14h14v14H14z"/></pattern></defs>
    <rect x="60" y="40" width="600" height="540" fill="url(#q)"/><path d="M60 40H660V360C520 440 330 380 60 580Z" fill="url(#g)"/>
    <ellipse cx="440" cy="562" rx="180" ry="16" fill="url(#p)"/>${lampara()}
    <g transform="${GIRO}"><path d="M8 0H30C34 62 82 78 102 132H52C44 84 12 60 8 0Z" fill="url(#p)"/></g>
    <g fill="none" stroke="#fff" stroke-width="2"><path d="M60 40H660V580H60Z"/><path d="M260 40V580M460 40V580M60 220H660M60 400H660" opacity=".7"/></g>
    <path d="M52 90V32H110M610 32H668V90M668 530V588H610M110 588H52V530" fill="none" stroke="${C}" stroke-width="6"/>`],
  autocad: ["AutoCAD", () => hoja(-20, 30, 720, 590, "#0c0b14") + `<defs><marker id="f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 2L10 5L0 8Z" fill="${C}"/></marker></defs>
    <g fill="none" stroke="#fff" stroke-width="2.5"><path d="${BASE}"/>${["M403 522L467 338M417 524L481 340M469 341L302 166M479 331L312 156"].map(d => `<path d="${d}"/>`).join("")}<circle cx="474" cy="336" r="17" fill="${T}"/><circle cx="474" cy="336" r="5"/>
    <g transform="${GIRO}"><path d="${PANTALLA}" fill="${T}"/><rect x="-21" y="-34" width="42" height="34" rx="6" fill="${T}"/><path d="M-94 118H94"/></g></g>
    <g stroke="#ff8fa3" stroke-width="1.5" stroke-dasharray="18 5 4 5" fill="none"><path d="M410 490V572"/><path d="M0 -60V170" transform="${GIRO}"/><path d="M440 336H508M474 302V370"/></g>
    <g stroke="${C}" stroke-width="1.5" fill="none"><path d="M322 566V604M498 566V604M328 124H650M504 560H650" opacity=".6"/>
    ${cota(322, 596, 498, 596, "Ø 176", 410, 588)}${cota(638, 124, 638, 560, "436", 628, 342, -90)}
    <g transform="${GIRO}"><path d="M-102 138V176M102 138V176" opacity=".6"/>${cota(-102, 168, 102, 168, "Ø 204", 0, 192)}</g></g>`],
  blender: ["Blender", () => hoja(-20, 30, 720, 590, "#3b3a4a") + `
    <g stroke="#686680" stroke-width="1.5">${Array.from({ length: 15 }, (_, i) => `<path d="M${340 + (i - 7) * 34} 440L${340 + (i - 7) * 51.4} 620"/>`).join("")}${[440, 462, 490, 526, 570, 620].map(y => { const k = 238 + (y - 440) * .678; return `<path d="M${340 - k} ${y}H${340 + k}"/>`; }).join("")}</g>
    <path d="M-20 526H700" stroke="#ff5a6e" stroke-width="2.5"/><path d="M340 440V620" stroke="#8bd450" stroke-width="2.5"/>
    <g opacity=".45">${lampara("#b9aab4", true)}</g>
    <g fill="none" stroke="#ffb054" stroke-width="1.6">${mallaB}${tubo(410, 524, 474, 336, 9)}${tubo(474, 336, 306, 160, 11)}<g transform="${GIRO}">${malla}</g><circle cx="474" cy="336" r="17"/><ellipse cx="474" cy="336" rx="7" ry="17"/></g>`],
  arduino: ["Arduino", () => `<defs><linearGradient id="h" x1=".55" y1="0" x2=".4" y2="1"><stop stop-color="#e2fffb"/><stop offset="1" stop-color="${C}" stop-opacity=".28"/></linearGradient></defs>
    <path d="M154 246L-60 560H352L336 330Z" fill="url(#h)" style="opacity:var(--luz)"/><ellipse cx="146" cy="562" rx="206" ry="13" fill="#d3fff9" style="opacity:var(--luz)"/>
    ${mesa(M)}
    <g transform="${GIRO}"><ellipse cy="132" rx="46" ry="30" fill="#d3fff9" style="opacity:calc(.25 + var(--luz)*.75)"/></g>${lampara()}
    <g fill="none" stroke-width="5" stroke-linecap="round"><path d="M490 548C530 545 500 424 566 424S588 440 588 456" stroke="${R}"/><path d="M488 554C548 556 520 406 590 406S610 430 610 456" stroke="${M}"/></g>
    <g><rect x="546" y="450" width="150" height="108" rx="7" fill="#17606e"/><rect x="532" y="470" width="42" height="34" fill="#c9ced1"/><rect x="536" y="524" width="34" height="22" fill="${T}"/>
    <rect x="580" y="456" width="106" height="11" fill="${T}"/><rect x="606" y="541" width="80" height="11" fill="${T}"/><rect x="604" y="508" width="80" height="20" rx="2" fill="${T}"/>
    <circle cx="596" cy="488" r="5" fill="${C}" style="opacity:var(--luz)"/><text x="610" y="494" fill="#fff" style="font-weight:700">Pin 9</text></g>`]
};
const ver = k => {
  $("escena").innerHTML = `<svg viewBox="-20 20 720 606" role="img" aria-label="Lámpara de mesa vista en ${VISTAS[k][0]}">${VISTAS[k][1]()}</svg>`;
  $("frase").textContent = P.programas[k];
  $("regulador").classList.toggle("fuera", k !== "arduino");
  document.documentElement.style.setProperty("--luz", k === "arduino" ? $("luz").value / 100 : 1);
  for (const b of $("botones").children) b.setAttribute("aria-pressed", b.dataset.k === k);
};
$("botones").innerHTML = Object.entries(VISTAS).map(([k, v]) => `<button type="button" data-k="${k}">${v[0]}</button>`).join("");
$("botones").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ver(b.dataset.k); });
$("luz").addEventListener("input", e => document.documentElement.style.setProperty("--luz", e.target.value / 100));
ver("arduino");
}
