/* ============================================================
   TODO EL TEXTO DEL PORTFOLIO ESTÁ AQUÍ. Solo tienes que editar este archivo.

   - Escribe siempre entre las comillas "…".
   - Las imágenes van en la carpeta img/. Pon el nombre del archivo
     en "imagen" (JPG, PNG o WebP; unos 2000 px de ancho, menos de 1 MB).
     Si dejas "imagen" vacío, se ve un hueco que te recuerda qué falta.
   - Para quitar un proyecto, borra su bloque entero { … }.
   - Para añadir uno, copia y pega un bloque.
   - "corto" es el nombre en la pantalla del aparato (hasta 8 letras) y
     "forma" lo que gira en ella: pesa, anillo, escalera, onda o esfera.
   - Cuando un proyecto esté terminado, cambia  listo: false  por  listo: true
   ============================================================ */
const PORTFOLIO = {
  nombre: "Tu nombre",
  presentacion: "Estudio Diseño Integral y Gestión de la Imagen y busco prácticas. Trabajo en gráfico, espacio, 3D y objetos con electrónica.",

  // Despiece: para qué usas cada programa.
  programas: {
    autocad: "Planos, plantas y cotas para fabricar.",
    illustrator: "Dibujo vectorial: logotipos, iconos e ilustración.",
    indesign: "Retícula y maquetación: catálogos, revistas y dosieres.",
    photoshop: "Imagen: retoque, color y fotomontaje.",
    blender: "Volumen: modelado, materiales y render.",
    arduino: "Electrónica: prototipos que responden."
  },

  proyectos: [
    {
      titulo: "KILO, registro de entrenamiento",
      corto: "Kilo",
      forma: "pesa",
      tipo: "Aplicación web",
      ano: "2026",
      programas: "HTML, CSS y JavaScript",
      encargo: "Apuntar series, peso y calorías desde el móvil, sin crear una cuenta.",
      proceso: "Cuatro pestañas para cuatro tareas. Cada tipo de rutina tiene su color, y los números van en una letra condensada que se lee de un vistazo.",
      resultado: "Una web que funciona en el móvil y guarda los datos en el propio dispositivo.",
      imagen: "kilo.png",
      descripcionImagen: "Pantalla de KILO para registrar una serie de entrenamiento",
      formato: "movil",
      listo: true
    },
    {
      titulo: "Identidad gráfica",
      corto: "Marca",
      forma: "anillo",
      tipo: "Marca y editorial",
      ano: "",
      programas: "Illustrator e InDesign",
      encargo: "¿Para quién era y qué tenía que comunicar?",
      proceso: "¿Qué alternativas probaste y por qué elegiste esta?",
      resultado: "¿Qué entregaste? Por ejemplo: logotipo, papelería, manual.",
      imagen: "",
      descripcionImagen: "",
      sugerencia: "La marca aplicada: papelería, cartel o una doble página",
      formato: "ancho",
      listo: false
    },
    {
      titulo: "Espacio o stand",
      corto: "Espacio",
      forma: "escalera",
      tipo: "Espacio y 3D",
      ano: "",
      programas: "AutoCAD y Blender",
      encargo: "¿Qué espacio era, de cuántos metros y para qué uso?",
      proceso: "¿Cómo pasaste del plano al modelo 3D? ¿Qué cambió por el camino?",
      resultado: "¿Qué entregaste? Por ejemplo: planos acotados y renders.",
      imagen: "",
      descripcionImagen: "",
      sugerencia: "El mejor render, con la planta acotada al lado",
      formato: "ancho",
      listo: false
    },
    {
      titulo: "Objeto interactivo",
      corto: "Objeto",
      forma: "onda",
      tipo: "Prototipo",
      ano: "",
      programas: "Arduino",
      encargo: "¿Qué tenía que hacer el objeto y quién lo iba a usar?",
      proceso: "¿Qué sensores y actuadores usaste? ¿Qué falló la primera vez?",
      resultado: "¿Funciona? Cuenta qué hace cuando alguien lo usa.",
      imagen: "",
      descripcionImagen: "",
      sugerencia: "El prototipo encendido, en la mano o sobre la mesa",
      formato: "ancho",
      listo: false
    }
  ],

  sobreMi: "Dos o tres frases tuyas: qué tipo de proyectos te interesan, qué se te da bien y qué quieres aprender en las prácticas.",
  datos: [
    ["Estudios", "Diseño Integral y Gestión de la Imagen"],
    ["Universidad y curso", "Por completar"],
    ["Disponibilidad", "Fechas y horas por completar"],
    ["Idiomas", "Por completar"]
  ],

  // Deja vacío lo que no uses y no aparecerá.
  email: "tu@correo.com",
  telefono: "",
  behance: "",
  instagram: "",
  linkedin: ""
};
