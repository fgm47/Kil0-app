/* Escena 3D con Three.js. Cada apartado es un objeto que gira y se dibuja con una trama
   de puntos cuadrados, delante de un halo de luz que se parte en gotas y se vuelve a unir. Expone ESCENA para portfolio.js. */
const ESCENA = (() => {
const cv = document.getElementById("escena"), V2 = THREE.Vector2, V3 = THREE.Vector3;
let ren;
try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true }); } catch { return null; }
THREE.ColorManagement.enabled = false; ren.outputColorSpace = THREE.LinearSRGBColorSpace; ren.autoClear = false;
const TAU = Math.PI * 2, F = 5, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const suave = t => t * t * (3 - 2 * t), tope = t => Math.max(0, Math.min(1, t));
// Cómo se presenta cada modelo: inclinación, ángulo de partida, tamaño (r montado, R separado), si oscila en vez
// de dar la vuelta, y "calor": 0 = halo azul con borde rojo, 1 = al revés
const POSE = { interior: { tilt: .5, ini: -.78, vaiven: .42, r: 78, R: 96 }, cafetera: { calor: 1, tilt: .28, ini: .3, r: 74, R: 104 }, letras: { tilt: .16, vaiven: .6, r: 66, R: 74 }, megafono: { calor: 1, tilt: .22, ini: -.45, vaiven: .55, r: 64, R: 104 },
  pabellon: { tilt: .3, ini: .05, r: 78, R: 108 }, "nucleo-axis": { calor: 1, tilt: .3, r: 74, R: 98 }, logo: { tilt: .1, vaiven: .62, r: 74 }, publicos: { calor: 1, tilt: .62, r: 76, R: 84 } };
const nombres = [...new Set(PORTFOLIO.areas.flatMap(a => [a.modelo, ...a.proyectos.map(p => p.modelo)]).filter(Boolean))];

/* ---------- Estilos ---------- */
// "luz" es el halo de los objetos fríos y "luz2" el de los de calor 1: relleno, brillo, filo, medio, borde, línea y resplandor lejano.
// "objeto": sombra, medio, luz, contraluz, acento en sombra, acento, arista del acento y arista. Los estilos con "linea" dibujan el objeto como plano despiezado, sin halo ni puntos.
const ESTILOS = {
  banda: { linea: true, objeto: ["#2a2826", "#24211f", "#26231f", "#000000", "#5c1830", "#e5487a", "#ff9dbd", "#d9d0c7"] },
  plano: { linea: true, objeto: ["#565656", "#424242", "#3a3a3a", "#000000", "#c20016", "#ff0a24", "#ffd5d9", "#ffffff"] },
  arrobas: { linea: true, objeto: ["#333333", "#242424", "#202020", "#000000", "#2fae1c", "#6cff4a", "#d6ffcc", "#e8e8e8"] },
  halo: { luz: ["#2b29f2", "#dbedff", "#5c59ff", "#332bf2", "#ff3612", "#ff3014", "#4d0d1a"], luz2: ["#eb1a08", "#ffb86b", "#ff6b42", "#f2210f", "#382eff", "#8c99ff", "#1a0f57"],
    objeto: ["#0d0a33", "#3d40ff", "#d6e8ff", "#ff3314", "#e6211f", "#ff702e", "#ffa86b", "#cce0ff"] }
};
let linea = false;
const vec = h => new V3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
const LUZ = { value: [] }, LUZ2 = { value: [] }, OBJ = { value: [] };
const colorea = id => { const p = ESTILOS[id] || ESTILOS.halo; linea = !!p.linea; GUIA.value = linea ? 1 : 0; OBJ.value = p.objeto.map(vec); if (p.luz) { LUZ.value = p.luz.map(vec); LUZ2.value = p.luz2.map(vec); } };
const GUIA = { value: 0 }; LUZ.value = LUZ2.value = Array(7).fill(new V3()); colorea(PORTFOLIO.estilo);

/* ---------- Objetos ---------- */
const material = (tipo, u) => new THREE.ShaderMaterial({
  uniforms: u, side: 2, polygonOffset: tipo === "luz" || tipo === "base", polygonOffsetFactor: tipo === "luz" ? -1 : 1.5, polygonOffsetUnits: tipo === "luz" ? -1 : 2,
  vertexShader: `attribute vec4 parte;uniform float abre,vuelta;varying vec3 w;
    void main(){float s=sin(vuelta*parte.w),k=cos(vuelta*parte.w);vec3 q=vec3(position.x*k+position.z*s,position.y,position.z*k-position.x*s)+parte.xyz*abre;vec4 m=modelViewMatrix*vec4(q,1.);w=m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader: "uniform vec3 O[8];" + (tipo === "guia" ? `uniform float G;void main(){if(G<.5||mod(gl_FragCoord.x+gl_FragCoord.y,7.)<3.5)discard;gl_FragColor=vec4(O[7]*.55,1.);}` : tipo === "aristaLuz" ? `void main(){gl_FragColor=vec4(O[6],1.);}` : tipo === "arista" ? `void main(){gl_FragColor=vec4(O[7],1.);}` : `varying vec3 w;
    void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.z<0.)n=-n;
    ${tipo === "luz" ? "float g=max(dot(n,normalize(vec3(-.55,.7,.6))),0.);gl_FragColor=vec4(mix(O[4],O[5],smoothstep(.1,.85,g))*(.62+.5*g),1.);" : `
    float l=max(dot(n,normalize(vec3(-.55,.7,.6))),0.)*.7+max(dot(n,normalize(vec3(.7,-.2,.4))),0.)*.2+pow(max(n.z,0.),6.)*.32,b=pow(1.-n.z,2.);
    vec3 c=mix(O[0],O[1],smoothstep(0.,.42,l));c=mix(c,O[2],smoothstep(.38,.82,l));
    gl_FragColor=vec4(c*(.3+l*.95)+O[3]*b*.38,1.);`}}`) });
const objeto = () => { const u = { abre: { value: 0 }, vuelta: { value: 0 }, O: OBJ, G: GUIA }, g = new THREE.Group(); g.userData = u; return { g, u, mat: { base: material("base", u), luz: material("luz", u), arista: material("arista", u), aristaLuz: material("aristaLuz", u), guia: material("guia", u) } }; };
const pon = (o, pos, par, caras, aristas, luz) => {
  const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute("parte", new THREE.Float32BufferAttribute(par, 4));
  const e = b.clone(); if (caras) b.setIndex(caras); if (aristas) e.setIndex(aristas);
  if (caras !== null) o.g.add(new THREE.Mesh(b, luz ? o.mat.luz : o.mat.base)); if (aristas !== null) o.g.add(new THREE.LineSegments(e, luz ? o.mat.aristaLuz : o.mat.arista));
};
const lee = (s, A) => new A(Uint8Array.from(atob(s), x => x.charCodeAt(0)).buffer);
const porPiezas = M => { // piezas con su desplazamiento ("sube") para el despiece y su giro propio
  const o = objeto(); let mueve = 0; o.centros = {};
  for (const q of M.partes) {
    const v = lee(q.v, Int16Array), a = [...lee(q.a, Uint16Array)], c = [...lee(q.c, Uint16Array)], N = q.copias || 1; mueve += Math.hypot(...q.sube);
    for (let k = 0; k < N; k++) {
      const s = Math.sin(k / N * TAU), co = Math.cos(k / N * TAU), gi = (x, y, z) => [x * co + z * s, y, z * co - x * s], pos = [], par = [], d = gi(...q.sube);
      for (let i = 0; i < v.length; i += 3) { pos.push(...gi(v[i], v[i + 1], v[i + 2]).map(x => x * M.escala)); par.push(...d, q.gira || 0); }
      pon(o, pos, par, c, a, q.relleno);
      let me = 0, ma = 0; for (let i = 0; i < pos.length; i += 3) { const m = n => pos[n] * .8 + pos[n + 2] * .6 + pos[n + 1] * .1; if (m(i) < m(me)) me = i; if (m(i) > m(ma)) ma = i; }
      if (!k) o.centros[q.nombre] = [[0, 1, 2].map(j => (pos[me + j] + pos[ma + j]) / 2), d];
      if (N < 9 && Math.hypot(...d) > 0) { const gp = [], gd = []; for (const m of [me, ma]) { gp.push(...pos.slice(m, m + 3), ...pos.slice(m, m + 3)); gd.push(0, 0, 0, q.gira || 0, ...d, q.gira || 0); } // guía de montaje: del sitio de la pieza a donde se separa
        const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); b.setAttribute("parte", new THREE.Float32BufferAttribute(gd, 4)); o.g.add(new THREE.LineSegments(b, o.mat.guia)); }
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
const cosas = nombres.map(n => { const c = { pose: POSE[n] || { tilt: .3, r: 74 }, o: null, a: 0, abre: 0 }, M = (window.MODELOS || {})[n];
  const mete = o => { o.g.visible = false; o.g.traverse(x => { x.frustumCulled = false; }); mundo.add(o.g); c.o = o; };
  if (M) mete(porPiezas(M)); else deGlb(n).then(mete).catch(e => console.warn(`No se ha podido cargar modelos/${n}. Con doble clic el navegador no deja leer archivos .glb: súbelo a una web o usa un servidor local.`, e));
  return c; });

/* ---------- Degradado y trama de puntos ---------- */
const blando = { magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
const lienzo = new THREE.WebGLRenderTarget(2, 2, blando), nube = new THREE.WebGLRenderTarget(2, 2, blando), orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), trian = new THREE.BufferGeometry();
trian.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const U = { s: { value: lienzo.texture }, b: { value: nube.texture }, celda: { value: 5 }, rej: { value: new V2() }, res: { value: new V2() }, cen: { value: new V2() }, R: { value: 200 }, t: { value: 0 }, dis: { value: 0 }, fuerza: { value: 1 }, halo: { value: 1 }, calor: { value: 0 }, calma: { value: 0 }, P: LUZ, Q: LUZ2, raton: { value: new V2(-999, -999) } };
const pase = fragmentShader => { const m = new THREE.Mesh(trian, new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader })), e = new THREE.Scene(); m.frustumCulled = false; e.add(m); return e; };
const FINO = 2; // el halo se calcula a media resolución: es luz difusa y así pesa menos
const fondo = pase(`
uniform float R,t,calor,calma;uniform vec2 cen,res;uniform vec3 P[7],Q[7];
// va y vuelve con calma: se queda un rato unido, se separa y regresa
float ida(float v,float f){return smoothstep(-.25,.85,sin(t*v+f));}
void main(){vec2 f=gl_FragCoord.xy*${FINO}.,p=(f-cen)/R;float an0=clamp(res.x/R*.27,.62,1.35);
  p+=.035*vec2(sin(p.y*2.6+t*.45),sin(p.x*2.3-t*.38+1.));
  // dos masas grandes que se parten por la mitad y cinco gotas que salen de ellas; todas se funden al acercarse
  vec3 g0[7];float s=ida(.23,-.5),ga=.5+t*.07;vec2 u=vec2(cos(ga),sin(ga)*.55);
  g0[0]=vec3(u*(.10+.62*s)*an0,.80-.16*s);g0[1]=vec3(-u*(.10+.62*s)*an0,.80-.24*s);
  for(int i=0;i<5;i++){float n=float(i),b=n*1.2566+.35+.35*sin(t*.11+n*2.)+t*.03,k=ida(.31+.035*n,n*2.4+.9);
    g0[i+2]=vec3(vec2(cos(b)*an0,sin(b)*.86)*(.42+(.98+.14*sin(n*3.))*k),.30-.05*sin(n*2.3)-.07*k);}
  float w=0.,v=0.,ra=0.;vec2 l=vec2(0.);
  for(int i=0;i<7;i++){vec2 q=p-g0[i].xy;float e=exp(-7.*(length(q)-g0[i].z));w+=e;float o=exp(-3.2*(length(q)-g0[i].z));v+=o;l+=o*q/g0[i].z;ra+=o*g0[i].z;} // la forma se une deprisa y el color despacio, para que no haya corte
  l/=v;ra/=v;float gota=1.-smoothstep(.26,.5,ra),d=-log(w)/7.,g=.5+.5*dot(l/(length(l)+.22),vec2(cos(3.67-t*.08),sin(3.67-t*.08))),an=mix(.5,1.25,g)*(1.-.35*gota);
  // la luz de siempre: arriba es un filo; abajo se llena de azul y blanco, y el borde se abre en rojo
  float abajo=smoothstep(.55,-1.,l.y+.13*sin(l.x*2.3+.8+t*.25)),den=smoothstep(.03,-.05,d);
  vec3 h=mix(mix(P[0],Q[0],calor)*.09,mix(mix(P[0],Q[0],calor),mix(P[1],Q[1],calor),smoothstep(.62,1.05,abajo)),abajo*abajo)*den*(.25+.75*smoothstep(.0,.9,abajo));
  h*=1.-.55*smoothstep(-.16,-.02,d)*smoothstep(.2,.9,abajo);
  h+=mix(mix(P[0],Q[0],calor),mix(P[1],Q[1],calor)*.95,smoothstep(.3,-.7,l.y))*smoothstep(.04,-.2,d)*gota*.8; // las gotas sueltas van llenas de luz
  h+=mix(P[2],Q[2],calor)*exp(-pow((d-.02)/(.075*an),2.))*(.45+.5*g);
  h+=mix(P[3],Q[3],calor)*exp(-pow((d-.10*an)/(.12*an),2.))*.75;
  h+=mix(P[4],Q[4],calor)*exp(-pow((d-.21*an)/(.125*an),2.))*(.25+.75*g)*.9;
  h+=mix(P[5],Q[5],calor)*exp(-pow((d+.02)/.02,2.))*(1.-g)*.95;
  h+=mix(P[6],Q[6],calor)*exp(-max(d,0.)*3.2)*step(0.,d)*.42; // resplandor largo: se pierde en el negro
  vec2 e=f/res; // calma detrás del menú y de los textos de abajo
  h*=mix(.45,1.,smoothstep(.04,.4,e.y))*mix(1.,.5,smoothstep(.87,.97,e.y))*(1.-.5*smoothstep(.5,.72,e.x)*(1.-smoothstep(.36,.6,e.y)));
  h*=1.-.85*calma*smoothstep(.44,.6,e.x);
  gl_FragColor=vec4(sqrt(min(h,1.)),1.);}`);
const pantalla = pase(`
uniform sampler2D s,b;uniform float celda,R,t,dis,fuerza,halo;uniform vec2 rej,res,raton;
float az(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float bay(vec2 a){return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a);}
void main(){vec2 f=gl_FragCoord.xy;vec3 h=texture2D(b,f/res).rgb;h*=h*halo;
  // trama: cada celda es un cuadrado que se enciende según la luz del objeto
  vec2 c=floor(f/celda),q=mod(f,celda);float z=az(c),ve=1.-smoothstep(0.,.6,dis);
  vec2 m=(c+.5)*celda-raton;float cerca=exp(-dot(m,m)/(R*R*.03));
  vec2 de=floor((vec2(az(c+7.),az(c+13.))-.5)*(dis*46.+cerca*2.5)+.5),g=.25/rej,o=(c+.5+de)/rej;
  vec4 a1=texture2D(s,o+g),a2=texture2D(s,o-g),a3=texture2D(s,o+vec2(g.x,-g.y)),a4=texture2D(s,o+vec2(-g.x,g.y));
  vec3 k=mix((a1+a2+a3+a4).rgb*.25,max(max(a1,a2),max(a3,a4)).rgb,.55);float l=max(k.r,max(k.g,k.b)); // el máximo conserva las aristas finas
  // sombra suave alrededor del objeto, para separarlo del degradado
  float so=0.;for(int i=0;i<8;i++){float an=float(i)*.7854;vec2 d=vec2(cos(an),sin(an))*R*.075;so+=texture2D(s,(f+d)/(rej*celda)).a+texture2D(s,(f+d*2.2)/(rej*celda)).a*.6;}
  h*=1.-.72*smoothstep(0.,9.,so)*ve*fuerza;
  // debajo de los puntos queda la superficie en tenue: así se lee el volumen entero
  vec4 u=texture2D(s,f/(rej*celda));vec3 x=mix(h,u.rgb*.42+vec3(.008,.007,.03),u.a*ve*fuerza);
  float on=step(bay(mod(c,8.))*.9+.05,l*1.15)*step(dis*1.02,z+.001),lado=celda-max(1.,floor(celda*.22+.5));
  on*=step(q.x,lado)*step(q.y,lado)*fuerza;
  x=mix(x,k/max(l,.001)*(.35+.68*l),on);
  gl_FragColor=vec4(x+(az(f+fract(t))-.5)*.02,1.);}`);

// Estilos de línea: el objeto a resolución completa y sobre transparente; el fondo lo pone la página
const fino = new THREE.WebGLRenderTarget(2, 2, { ...blando, samples: 4 }); U.f = { value: fino.texture };
const trazo = pase(`
uniform sampler2D f;uniform float celda,dis;uniform vec2 res;
float az(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 b=celda*vec2(6.,2.),c=floor(gl_FragCoord.xy/b);float z=az(c);vec2 p=(gl_FragCoord.xy+vec2((z-.5)*dis*b.x*9.,0.))/res,g=.45/res;
  vec4 u=texture2D(f,p);for(int i=0;i<4;i++){float n=float(i)*1.5708;u=max(u,texture2D(f,p+g*vec2(cos(n),sin(n))));}
  u*=step(dis*1.02,z+.001);gl_FragColor=vec4(min(u.rgb,u.aaa),u.a);}`);

/* ---------- Estado, cámara y pintado ---------- */
const ojo = new THREE.PerspectiveCamera(2 * Math.atan(1 / F) * 180 / Math.PI, 1, 100, 3000);
let W = 2, H = 2, dpr = 1, ve = 0, va = 0, dis = quieto ? 0 : 1, giro = .5, alza = 0, t = 0, parado = quieto, fuerza = 1, calor = 0, zona = null, area = false, ultimo = null;
let aro = null; // centro y radio del objeto, en píxeles CSS; "zona" lo fija portfolio.js
const mide = (A, Z, D) => { W = A; H = Z; dpr = D; ren.setPixelRatio(D); ren.setSize(A, Z, false); const c = Math.round((A < 700 ? 2.5 : 3) * D); U.celda.value = c; const x = Math.ceil(A * D / c), y = Math.ceil(Z * D / c); U.rej.value.set(x, y); lienzo.setSize(x * 2, y * 2); U.res.value.set(A * D, Z * D); fino.setSize(linea ? A * D : 2, linea ? Z * D : 2); nube.setSize(Math.ceil(A * D / FINO), Math.ceil(Z * D / FINO)); };
const pinta = () => {
  const c = cosas[ve], [x, y, r] = aro; if (!c) return;
  cosas.forEach((q, i) => { if (q.o) q.o.g.visible = i === ve; });
  if (c.o) { c.o.u.abre.value = suave(c.a); const f = t / 2.6, e = Math.floor(f); c.o.u.vuelta.value = (e + suave(Math.min(1, (f - e) * 3.2))) * TAU / 5;
    c.o.g.rotation.y = (c.pose.vaiven ? Math.sin(giro * 1.4 - .7) * c.pose.vaiven : giro) + (c.pose.ini || 0); }
  const R = c.pose.r + ((c.pose.R || c.pose.r) - c.pose.r) * suave(c.a), T = Math.max(-1.2, Math.min(1.45, c.pose.tilt + alza)), d = F * R * H / (2 * r * .94) * (1 + .45 * dis);
  ojo.position.set(0, Math.sin(T) * d, Math.cos(T) * d); ojo.lookAt(0, 0, 0); ojo.aspect = W / H; ojo.near = Math.max(1, d - 400); ojo.far = d + 400; ojo.updateProjectionMatrix();
  ojo.projectionMatrix.elements[8] = 1 - 2 * x / W; ojo.projectionMatrix.elements[9] = 2 * y / H - 1; ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert();
  ren.setRenderTarget(linea ? fino : lienzo); ren.setClearColor(0, 0); ren.clear(); ren.render(mundo, ojo);
  ultimo = [c, suave(c.a)]; U.cen.value.set(x * dpr, (H - y) * dpr); U.R.value = r * dpr; U.t.value = t; U.calor.value = calor; U.dis.value = dis; U.fuerza.value = fuerza;
  if (linea) { ren.setRenderTarget(null); ren.render(trazo, orto); alPintar?.(); return; }
  ren.setRenderTarget(nube); ren.render(fondo, orto); ren.setRenderTarget(null); ren.render(pantalla, orto);
};
const paso = (() => { let u = 0; return m => {
  const d = Math.min(.05, (m - u) / 1000); u = m; requestAnimationFrame(paso);
  if (document.hidden || !zona) return;
  if (!parado && tira === null) { giro += d * .32; } if (!parado) t += d;
  if (tira === null) { giro += inercia; inercia *= .93; }
  if (ve !== va) { dis = quieto ? 1 : dis + d * 2.6; if (dis >= 1) { dis = 1; ve = va; cosas[ve].a = 0; if (!cosas[ve].pose.vaiven) giro = .5; else giro = .5; alza = 0; } } else dis = quieto ? 0 : Math.max(0, dis - d * 1.5);
  const c = cosas[ve]; if (c) { const q = (area || linea) && ve === va ? c.abre : 0; c.a = quieto ? q : c.a + Math.max(-d * .9, Math.min(d * .9, q - c.a)) * (dis > .2 ? 0 : 1); }
  calor += ((cosas[va]?.pose.calor || 0) - calor) * (quieto ? 1 : 1 - Math.exp(-d * 1.6));
  const k = quieto || !aro ? 1 : 1 - Math.exp(-d * 5); aro = aro ? aro.map((v, i) => v + (zona[i] - v) * k) : [...zona];
  pinta();
}; })();
let tira = null, inercia = 0, alPintar = null;

/* ---------- Gestos ---------- */
cv.addEventListener("pointerdown", e => { tira = [e.clientX, e.clientY]; inercia = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse") U.raton.value.set(e.clientX * dpr, (H - e.clientY) * dpr); if (tira === null) return; const d = (e.clientX - tira[0]) * .007; giro += d; inercia = d * .6; if (e.pointerType === "mouse") alza = Math.max(-.7, Math.min(1, alza + (e.clientY - tira[1]) * .004)); tira = [e.clientX, e.clientY]; });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { tira = null; });
cv.addEventListener("pointerleave", () => U.raton.value.set(-999, -999));
const encaja = () => { mide(cv.clientWidth || innerWidth, cv.clientHeight || innerHeight, Math.min(2, devicePixelRatio || 1)); };
addEventListener("resize", encaja); encaja(); requestAnimationFrame(paso);

return {
  estilo: id => { colorea(id); encaja(); }, lienzo: cv, encaja, linea: () => linea, alPintar: f => { alPintar = f; },
  // Dónde cae en pantalla el centro de una pieza del objeto que se ve; null si está cambiando
  punto: (i, n) => { if (!ultimo || ultimo[0] !== cosas[i] || dis > .1) return null; const [c, a] = ultimo, q = c.o?.centros?.[n]; if (!q) return null; const p = new V3(...q[0].map((v, j) => v + q[1][j] * a)).applyMatrix4(c.o.g.matrixWorld).project(ojo); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; },
  indice: n => nombres.indexOf(n),
  ver: (i, enArea) => { va = i; area = !!enArea; if ((enArea || linea) && cosas[i].o?.despiece) cosas[i].abre = 1; },
  zona: z => { U.calma.value = z[3] || 0; if (zona && !quieto && Math.abs(z[2] - zona[2]) < 1 && z[0] === zona[0]) aro = null; zona = z; },
  luz: (f, h) => { fuerza = f; U.halo.value = h; },
  pausa: v => { parado = v; }, parado: () => parado, tocando: () => tira !== null,
  gira: d => { inercia = d; },
  despieza: (i, v) => { const c = cosas[i]; if (!c.o?.despiece) return null; if (v !== undefined) c.abre = +v; return !!c.abre; },
  // Imagen fija de un objeto, para el PDF
  cuadro: (i, A, Z, z, abierto) => { const g = [aro, ve, giro, dis, fuerza, alza, cosas[i].a, U.halo.value], ca = calor; calor = cosas[i].pose.calor || 0; aro = z; ve = i; giro = .5; dis = 0; fuerza = 1; alza = 0; U.halo.value = 1; cosas[i].a = abierto || linea ? 1 : 0; mide(A, Z, 1); pinta();
    const o = document.createElement("canvas"); o.width = A; o.height = Z; o.getContext("2d").drawImage(cv, 0, 0); [aro, ve, giro, dis, fuerza, alza, cosas[i].a, U.halo.value] = g; calor = ca; encaja(); return o; }
};
})();
