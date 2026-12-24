/* Escena 3D con Three.js. Cada proyecto es un objeto que gira y se dibuja con una trama
   de puntos cuadrados, delante de un halo de luz. Expone ESCENA para portfolio.js. */
const ESCENA = (() => {
const cv = document.getElementById("escena"), V2 = THREE.Vector2, V3 = THREE.Vector3;
let ren;
try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); } catch { return null; }
THREE.ColorManagement.enabled = false; ren.outputColorSpace = THREE.LinearSRGBColorSpace; ren.autoClear = false;
const TAU = Math.PI * 2, F = 5, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const suave = t => t * t * (3 - 2 * t), tope = t => Math.max(0, Math.min(1, t));
// Cómo se presenta cada modelo: inclinación, ángulo de partida, tamaño y si oscila en vez de dar la vuelta.
// "halo" es la forma de la luz [lados, giro, cuánto polígono, cuánto lóbulo, calor] y sale de la geometría de cada área:
// octógono del pabellón, cinco lóbulos por los cinco módulos, rombo a 45 grados del logotipo y círculo del mapa de públicos
const POSE = { logo: { halo: [4, 0, .62, 0, 0], tilt: .1, vaiven: 1, r: 74 }, publicos: { halo: [5, 0, 0, 0, 1], tilt: .62, r: 76, R: 84 }, pabellon: { halo: [8, .3927, .9, 0, 0], tilt: .3, ini: .05, r: 78, R: 108 }, "nucleo-axis": { halo: [5, .3142, 0, .085, 1], tilt: .3, r: 74, R: 98 } };

/* ---------- Objetos ---------- */
const material = (tipo, u) => new THREE.ShaderMaterial({
  uniforms: u, side: 2, polygonOffset: tipo !== "arista", polygonOffsetFactor: tipo === "luz" ? -1 : 1.5, polygonOffsetUnits: tipo === "luz" ? -1 : 2,
  vertexShader: `attribute vec4 parte;uniform float abre,vuelta;varying vec3 w;
    void main(){float s=sin(vuelta*parte.w),k=cos(vuelta*parte.w);vec3 q=vec3(position.x*k+position.z*s,position.y,position.z*k-position.x*s)+parte.xyz*abre;vec4 m=modelViewMatrix*vec4(q,1.);w=m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader: tipo === "arista" ? `void main(){gl_FragColor=vec4(.8,.88,1.,1.);}` : `varying vec3 w;
    void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.z<0.)n=-n;
    ${tipo === "luz" ? "gl_FragColor=vec4(vec3(1.,.27,.12)*(.75+.35*n.z),1.);" : `
    float l=max(dot(n,normalize(vec3(-.55,.7,.6))),0.)*.7+max(dot(n,normalize(vec3(.7,-.2,.4))),0.)*.2+pow(max(n.z,0.),6.)*.32,b=pow(1.-n.z,2.);
    vec3 c=mix(vec3(.05,.04,.2),vec3(.24,.25,1.),smoothstep(0.,.42,l));c=mix(c,vec3(.84,.91,1.),smoothstep(.38,.82,l));
    gl_FragColor=vec4(c*(.3+l*.95)+vec3(1.,.2,.08)*b*.38,1.);`}}` });
const objeto = () => { const u = { abre: { value: 0 }, vuelta: { value: 0 } }, g = new THREE.Group(); g.userData = u; return { g, u, mat: { base: material("base", u), luz: material("luz", u), arista: material("arista", u) } }; };
const pon = (o, pos, par, caras, aristas, luz) => {
  const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute("parte", new THREE.Float32BufferAttribute(par, 4));
  const e = b.clone(); if (caras) b.setIndex(caras); if (aristas) e.setIndex(aristas);
  if (caras !== null) o.g.add(new THREE.Mesh(b, luz ? o.mat.luz : o.mat.base)); if (aristas !== null && !luz) o.g.add(new THREE.LineSegments(e, o.mat.arista));
};
const lee = (s, A) => new A(Uint8Array.from(atob(s), x => x.charCodeAt(0)).buffer);
const porPiezas = M => { // piezas con su desplazamiento ("sube") para el despiece y su giro propio
  const o = objeto(); let mueve = 0;
  for (const q of M.partes) {
    const v = lee(q.v, Int16Array), a = [...lee(q.a, Uint16Array)], c = [...lee(q.c, Uint16Array)], N = q.copias || 1; mueve += Math.hypot(...q.sube);
    for (let k = 0; k < N; k++) {
      const s = Math.sin(k / N * TAU), co = Math.cos(k / N * TAU), gi = (x, y, z) => [x * co + z * s, y, z * co - x * s], pos = [], par = [], d = gi(...q.sube);
      for (let i = 0; i < v.length; i += 3) { pos.push(...gi(v[i], v[i + 1], v[i + 2]).map(x => x * M.escala)); par.push(...d, q.gira || 0); }
      pon(o, pos, par, c, a, q.relleno);
    }
  }
  o.despiece = mueve > 0; return o;
};
const deGlb = async nombre => { // modelo .glb cualquiera, centrado y a escala
  const { scene: e } = await new THREE.GLTFLoader().loadAsync("modelos/" + encodeURIComponent(nombre)); e.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(e), c = caja.getCenter(new V3()), k = 140 / caja.getSize(new V3()).length(), o = objeto(); if (!isFinite(k)) throw Error("El modelo no tiene mallas");
  e.traverse(m => { if (!m.isMesh) return; const g = m.geometry.clone().applyMatrix4(m.matrixWorld).translate(-c.x, -c.y, -c.z).scale(k, k, k), l = new THREE.EdgesGeometry(g, 18);
    for (const [q, li] of [[g, 0], [l, 1]]) { const p = [...q.attributes.position.array], cero = Array(p.length / 3 * 4).fill(0); li ? pon(o, p, cero, null) : pon(o, p, cero, q.index ? [...q.index.array] : undefined, null); } });
  return o;
};
const mundo = new THREE.Scene();
const cosas = PORTFOLIO.proyectos.map(p => { const c = { pose: POSE[p.modelo] || { tilt: .3, r: 74 }, o: null, a: 0, abre: 0 }, M = (window.MODELOS || {})[p.modelo];
  const mete = o => { o.g.visible = false; o.g.traverse(x => { x.frustumCulled = false; }); mundo.add(o.g); c.o = o; };
  if (M) mete(porPiezas(M)); else if (p.modelo) deGlb(p.modelo).then(mete).catch(e => console.warn(`No se ha podido cargar modelos/${p.modelo}. Con doble clic el navegador no deja leer archivos .glb: súbelo a una web o usa un servidor local.`, e));
  return c; });

/* ---------- Trama de puntos y halo ---------- */
const lienzo = new THREE.WebGLRenderTarget(2, 2, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }), orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), trian = new THREE.BufferGeometry();
trian.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const U = { s: { value: lienzo.texture }, celda: { value: 5 }, rej: { value: new V2() }, cen: { value: new V2() }, R: { value: 200 }, t: { value: 0 }, dis: { value: 0 }, fuerza: { value: 1 }, halo: { value: 1 }, lados: { value: new V2(8, .3927) }, bulto: { value: new V2(1, 0) }, calor: { value: 0 }, raton: { value: new V2(-999, -999) } };
const filtro = new THREE.Mesh(trian, new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `
uniform sampler2D s;uniform float celda,R,t,dis,fuerza,halo;uniform vec2 rej,cen,raton;uniform vec2 lados,bulto;uniform float calor;
float az(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float bay(vec2 a){return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a);}
void main(){vec2 f=gl_FragCoord.xy,p=(f-cen)/R;float a=atan(p.y,p.x),r=length(p);
  // halo: masa de luz irregular. Arriba es un filo; abajo se llena de azul y blanco, y el borde se abre en rojo
  float pa=6.28318/lados.x,po=cos(pa*.5)/cos(mod(a+lados.y+6.28318,pa)-pa*.5);
  float e=mix(1.,po*1.07,bulto.x)+bulto.y*cos(a*5.-1.5708+t*.1)+(.04*sin(a*2.+.6+t*.45)+.026*sin(a*3.-t*.35+1.)+.01*sin(a*5.+t*.5))*(1.-bulto.x*.55),d=r-e,g=.5+.5*sin(a-2.1+t*.08),an=mix(.5,1.25,g),abajo=smoothstep(.55,-1.,p.y/e+.13*sin(p.x*2.3+.8+t*.25));
  float den=smoothstep(.03,-.05,d);
  vec3 h=mix(vec3(.015,.012,.12),mix(mix(vec3(.17,.16,.95),vec3(.92,.10,.03),calor),mix(vec3(.86,.93,1.),vec3(1.,.72,.42),calor),smoothstep(.62,1.05,abajo)),abajo*abajo)*den*(.25+.75*smoothstep(.0,.9,abajo));
  h*=1.-.55*smoothstep(-.16,-.02,d)*smoothstep(.2,.9,abajo);
  h+=mix(vec3(.36,.35,1.),vec3(1.,.42,.26),calor)*exp(-pow((d-.02)/(.075*an),2.))*(.45+.5*g);
  h+=mix(vec3(.20,.17,.95),vec3(.95,.13,.06),calor)*exp(-pow((d-.10*an)/(.12*an),2.))*.75;
  h+=mix(vec3(1.,.21,.07),vec3(.22,.18,1.),calor)*exp(-pow((d-.21*an)/(.125*an),2.))*(.25+.75*g)*.9;
  h+=mix(vec3(1.,.19,.08),vec3(.55,.6,1.),calor)*exp(-pow((d+.02)/.02,2.))*(1.-g)*.95;
  h+=mix(vec3(.30,.05,.10),vec3(.10,.06,.34),calor)*exp(-max(d,0.)*5.)*step(0.,d)*.35;
  h*=halo;
  // trama: cada celda es un cuadrado que se enciende según la luz del objeto
  vec2 c=floor(f/celda),q=mod(f,celda);float z=az(c);
  vec2 m=(c+.5)*celda-raton;float cerca=exp(-dot(m,m)/(R*R*.03));
  vec2 de=(vec2(az(c+7.),az(c+13.))-.5)*(dis*46.+cerca*2.5);
  vec4 k4=texture2D(s,(c+.5+floor(de+.5))/rej);vec3 k=k4.rgb;float l=max(k.r,max(k.g,k.b));
  float on=step(bay(mod(c,8.))*.92+.05,l*1.12)*step(dis*1.02,z+.001),lado=celda-max(1.,floor(celda*.26+.5));
  on*=step(q.x,lado)*step(q.y,lado);
  vec3 x=mix(mix(h,vec3(.012,.01,.045),k4.a*(1.-dis)*.96),k/max(l,.001)*(.5+.5*l),on)*fuerza;
  gl_FragColor=vec4(x+(az(f+fract(t))-.5)*.016,1.);}` })), pantalla = new THREE.Scene(); filtro.frustumCulled = false; pantalla.add(filtro);

/* ---------- Estado, cámara y pintado ---------- */
const ojo = new THREE.PerspectiveCamera(2 * Math.atan(1 / F) * 180 / Math.PI, 1, 100, 3000);
let W = 2, H = 2, dpr = 1, ve = 0, va = 0, dis = quieto ? 0 : 1, giro = .5, alza = 0, t = 0, parado = quieto, fuerza = 1, zona = null, area = false;
let luz = null; const formaDe = i => cosas[i]?.pose.halo || [8, 0, 0, 0, 0];
let aro = null; // centro y radio del halo, en píxeles CSS; "zona" lo fija portfolio.js
const mide = (A, Z, D) => { W = A; H = Z; dpr = D; ren.setPixelRatio(D); ren.setSize(A, Z, false); const c = Math.round((A < 700 ? 3 : 3.8) * D); U.celda.value = c; const x = Math.ceil(A * D / c), y = Math.ceil(Z * D / c); U.rej.value.set(x, y); lienzo.setSize(x * 2, y * 2); };
const pinta = () => {
  const c = cosas[ve], [x, y, r] = aro; if (!c) return;
  cosas.forEach((q, i) => { if (q.o) q.o.g.visible = i === ve; });
  if (c.o) { c.o.u.abre.value = suave(c.a); const f = t / 2.6, e = Math.floor(f); c.o.u.vuelta.value = (e + suave(Math.min(1, (f - e) * 3.2))) * TAU / 5;
    c.o.g.rotation.y = c.pose.vaiven ? Math.sin(giro * 1.4 - .7) * .62 : giro + (c.pose.ini || 0); }
  const R = c.pose.r + ((c.pose.R || c.pose.r) - c.pose.r) * suave(c.a), T = Math.max(-1.2, Math.min(1.45, c.pose.tilt + alza)), d = F * R * H / (2 * r * .94) * (1 + .45 * dis);
  ojo.position.set(0, Math.sin(T) * d, Math.cos(T) * d); ojo.lookAt(0, 0, 0); ojo.aspect = W / H; ojo.near = Math.max(1, d - 400); ojo.far = d + 400; ojo.updateProjectionMatrix();
  ojo.projectionMatrix.elements[8] = 1 - 2 * x / W; ojo.projectionMatrix.elements[9] = 2 * y / H - 1; ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert();
  ren.setRenderTarget(lienzo); ren.setClearColor(0, 0); ren.clear(); ren.render(mundo, ojo);
  U.cen.value.set(x * dpr, (H - y) * dpr); U.R.value = r * dpr; U.t.value = t; U.lados.value.set(luz[0], luz[1]); U.bulto.value.set(luz[2], luz[3]); U.calor.value = luz[4]; U.dis.value = dis; U.fuerza.value = fuerza;
  ren.setRenderTarget(null); ren.render(pantalla, orto);
};
const paso = (() => { let u = 0; return m => {
  const d = Math.min(.05, (m - u) / 1000); u = m; requestAnimationFrame(paso);
  if (document.hidden || !zona || (fuerza < .01 && !pendiente)) return; pendiente = false;
  if (!parado && tira === null) { giro += d * .32; } if (!parado) t += d;
  if (tira === null) { giro += inercia; inercia *= .93; }
  if (ve !== va) { dis = quieto ? 1 : dis + d * 2.6; if (dis >= 1) { dis = 1; ve = va; cosas[ve].a = 0; if (!cosas[ve].pose.vaiven) giro = .5; else giro = .5; alza = 0; } } else dis = quieto ? 0 : Math.max(0, dis - d * 1.5);
  const c = cosas[ve]; if (c) { const q = area && ve === va ? c.abre : 0; c.a = quieto ? q : c.a + Math.max(-d * .9, Math.min(d * .9, q - c.a)) * (dis > .2 ? 0 : 1); }
  const Q = formaDe(va), kl = quieto ? 1 : 1 - Math.exp(-d * 3.2); // la luz se deforma de un área a otra; el número de lados cambia cuando casi es un círculo
  if (!luz) luz = [...Q]; else { const otra = luz[0] !== Q[0]; if (otra && (quieto || Math.abs(luz[2]) < .06)) { luz[0] = Q[0]; luz[1] = Q[1]; } luz[2] += ((luz[0] !== Q[0] ? 0 : Q[2]) - luz[2]) * kl * (luz[0] !== Q[0] ? 2 : 1); luz[3] += (Q[3] - luz[3]) * kl; luz[4] += (Q[4] - luz[4]) * kl; if (quieto) luz = [...Q]; }
  const k = quieto || !aro ? 1 : 1 - Math.exp(-d * 5); aro = aro ? aro.map((v, i) => v + (zona[i] - v) * k) : [...zona];
  pinta();
}; })();
let pendiente = true, tira = null, inercia = 0;

/* ---------- Gestos ---------- */
cv.addEventListener("pointerdown", e => { tira = [e.clientX, e.clientY]; inercia = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse") U.raton.value.set(e.clientX * dpr, (H - e.clientY) * dpr); if (tira === null) return; const d = (e.clientX - tira[0]) * .007; giro += d; inercia = d * .6; if (e.pointerType === "mouse") alza = Math.max(-.7, Math.min(1, alza + (e.clientY - tira[1]) * .004)); tira = [e.clientX, e.clientY]; });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { tira = null; });
cv.addEventListener("pointerleave", () => U.raton.value.set(-999, -999));
const encaja = () => { mide(innerWidth, cv.clientHeight || innerHeight, Math.min(2, devicePixelRatio || 1)); pendiente = true; };
addEventListener("resize", encaja); encaja(); requestAnimationFrame(paso);

return {
  ver: (i, enArea) => { va = i; area = !!enArea; if (enArea && cosas[i].o?.despiece) cosas[i].abre = 1; pendiente = true; },
  zona: z => { if (zona && !quieto && Math.abs(z[2] - zona[2]) < 1 && z[0] === zona[0]) aro = null; zona = z; pendiente = true; },
  luz: (f, h) => { fuerza = f; U.halo.value = h; cv.style.visibility = f < .01 ? "hidden" : ""; pendiente = true; },
  pausa: v => { parado = v; }, parado: () => parado, tocando: () => tira !== null,
  gira: d => { inercia = d; },
  despieza: (i, v) => { const c = cosas[i]; if (!c.o?.despiece) return null; if (v !== undefined) c.abre = +v; return !!c.abre; },
  // Imagen fija de un objeto, para el PDF
  cuadro: (i, A, Z, z, abierto) => { const g = [aro, ve, giro, dis, fuerza, alza, cosas[i].a, U.halo.value], lu = luz; luz = formaDe(i); aro = z; ve = i; giro = .5; dis = 0; fuerza = 1; alza = 0; U.halo.value = 1; cosas[i].a = abierto ? 1 : 0; mide(A, Z, 1); pinta();
    const o = document.createElement("canvas"); o.width = A; o.height = Z; o.getContext("2d").drawImage(cv, 0, 0); [aro, ve, giro, dis, fuerza, alza, cosas[i].a, U.halo.value] = g; luz = lu; encaja(); return o; }
};
})();
