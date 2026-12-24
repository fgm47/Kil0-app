/* ============================================================
   TODO EL TEXTO DEL PORTFOLIO ESTÁ AQUÍ. Solo tienes que editar este archivo.

   - Escribe siempre entre las comillas "…".
   - Las imágenes van en la carpeta img/. Escribe sus nombres en "imagenes",
     separados por comas:  imagenes: ["cartel.jpg", "manual.jpg"]
   - Para quitar un proyecto, borra su bloque entero { … }.
     Para añadir uno, copia y pega un bloque: aparecerá girando con los demás.
   - "forma" es el volumen 3D del proyecto:
       letra     una letra en relieve (pon tu inicial en "letra")
       pabellon  una estructura sobre un terreno
       sensores  una superficie con varillas que reaccionan al cursor
       nube      un cubo de puntos
   - "modelo" es opcional: un modelo tuyo en .glb, dentro de la carpeta
     modelos/, que sustituye a la forma. Ejemplo:  modelo: "lampara.glb"
   - Cuando un proyecto esté terminado, cambia  listo: false  por  listo: true
   ============================================================ */
const PORTFOLIO = {
  nombre: "Tu nombre",
  presentacion: "Estudio Diseño Integral y Gestión de la Imagen y busco prácticas.",

  proyectos: [
    {
      titulo: "Identidad gráfica",
      tipo: "Marca y editorial",
      ano: "",
      programas: "Illustrator, InDesign",
      forma: "letra",
      letra: "A",
      modelo: "",
      encargo: "¿Para quién era y qué tenía que comunicar?",
      proceso: "¿Qué alternativas probaste y por qué elegiste esta?",
      resultado: "¿Qué entregaste? Por ejemplo: logotipo, papelería, manual.",
      imagenes: [],
      listo: false
    },
    {
      titulo: "Espacio o stand",
      tipo: "Espacio y 3D",
      ano: "",
      programas: "AutoCAD, Blender",
      forma: "pabellon",
      modelo: "",
      encargo: "¿Qué espacio era, de cuántos metros y para qué uso?",
      proceso: "¿Cómo pasaste del plano al modelo 3D? ¿Qué cambió por el camino?",
      resultado: "¿Qué entregaste? Por ejemplo: planos acotados y renders.",
      imagenes: [],
      listo: false
    },
    {
      titulo: "Objeto interactivo",
      tipo: "Prototipo",
      ano: "",
      programas: "Arduino",
      forma: "sensores",
      modelo: "",
      encargo: "¿Qué tenía que hacer el objeto y quién lo iba a usar?",
      proceso: "¿Qué sensores y actuadores usaste? ¿Qué falló la primera vez?",
      resultado: "¿Funciona? Cuenta qué hace cuando alguien lo usa.",
      imagenes: [],
      listo: false
    }
  ],

  sobreMi: "Dos o tres frases tuyas: qué tipo de proyectos te interesan, qué se te da bien y qué quieres aprender en las prácticas.",
  datos: [
    ["Estudios", "Diseño Integral y Gestión de la Imagen"],
    ["Centro y curso", "Por completar"],
    ["Programas", "Illustrator, InDesign, Photoshop, AutoCAD, Blender, Arduino"],
    ["Disponible", "Fechas y horas por completar"],
    ["Idiomas", "Por completar"]
  ],

  // Deja vacío lo que no uses y no aparecerá.
  email: "tu@correo.com",
  telefono: "",
  behance: "",
  instagram: "",
  linkedin: ""
};
