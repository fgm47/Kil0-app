/* ============================================================
   TODO EL TEXTO DEL PORTFOLIO ESTÁ AQUÍ. Solo tienes que editar este archivo.

   - Escribe siempre entre las comillas "…".
   - Las imágenes van en la carpeta img/ y se escriben con su descripción:
       ["cartel.jpg", "Cartel en la calle"]
   - "caso" es el proyecto general; "proyectos" son sus áreas. Para añadir un área
     copia un bloque { … } entero; para quitarla, bórralo.
   - Cada área tiene "bloques": un título, un texto y sus imágenes (de 1 a 4).
     Con  grande: true  las imágenes ocupan todo el ancho.
     Con  par: true  dos imágenes van una al lado de la otra.
   - "modelo" es el objeto 3D del área. Puedes poner un .glb tuyo que esté en la
     carpeta modelos/. Ejemplo:  modelo: "lampara.glb"
   ============================================================ */
const PORTFOLIO = {
  nombre: "Tu nombre",

  caso: {
    titulo: "Fase Beta",
    resumen: "Una red de refugios para que esperar el tren deje de sentirse como tiempo perdido. Un proyecto, cuatro áreas de diseño.",
    lema: "Un refugio donde el juego comprime el tiempo",
    texto: "En la estación de Aranjuez se espera de pie, con pocos bancos y nada que hacer. El problema no es solo la incomodidad: sin nada en lo que concentrarse, los minutos se hacen más largos.\nFase Beta convierte esa espera en un juego breve que se entiende sin instrucciones. Es un proyecto académico de 2025-26, planteado para el Consorcio Regional de Transportes de Madrid y desarrollado en cuatro asignaturas de Diseño Integral y Gestión de la Imagen.",
    imagen: ["espacio-exterior.jpg", "Render del pabellón Fase 01 bajo la marquesina de la estación de Aranjuez"],
    unionTitulo: "Cada área resuelve una parte de la misma espera"
  },

  proyectos: [
    {
      titulo: "Pabellón",
      asignatura: "Diseño de Espacios",
      modelo: "pabellon",
      union: "Da cobijo y aísla del ruido. Sus paneles son los puzzles, pero solo responden si llevas el objeto en la mano.",
      entrada: "Una cápsula octogonal para cuatro personas. Se entra, se juega y se sale sin haber mirado el reloj.",
      datos: [["Lugar", "Estación de Aranjuez, línea C-3"], ["Medidas", "5 × 3 × 2,5 m, en cinco módulos o más"], ["Estructura", "Perfil de aluminio de 40 × 40 mm sobre patas regulables"], ["Entregado", "Análisis, planos, detalle constructivo y renders"]],
      bloques: [
        { titulo: "Una nave que se posa en la estación", texto: "El octógono da una envolvente estable y fácil de repetir. Es ligera y modular: se monta en seco, no invade el paso y cada estación pone tantas unidades como le quepan.", grande: true, imagenes: [["espacio-abierto.jpg", "Render del módulo Fase 01 con la puerta abierta y luz de color en el interior"]] },
        { titulo: "Primero, entender el lugar", texto: "El acceso a pie es largo y está mal señalizado, y los laterales del edificio no se usan. El recorrido propuesto (en verde) lleva al viajero por esas zonas sin cruzarse con el flujo principal.", imagenes: [["espacio-recorridos.jpg", "Vista aérea de la estación con el recorrido actual en azul y el deseado en verde"]] },
        { titulo: "De los volúmenes al octógono", texto: "Probé agrupaciones de cubos, hexágonos y piezas encajadas antes de quedarme con un prisma octogonal que funciona solo o encadenado.", imagenes: [["espacio-estudios.jpg", "Siete estudios de volumen previos al pabellón"], ["espacio-alzados.jpg", "Alzado y perfil del pabellón con el rótulo Fase 01"]] },
        { titulo: "La luz explica el juego", texto: "Dentro, el Dibond blanco mate deja el protagonismo a los LED. La sala reacciona al entrar y se ilumina en verde cuando el puzzle está resuelto. Los paneles se intercambian para que el reto no sea siempre el mismo.", imagenes: [["espacio-interior.jpg", "Interior blanco con los paneles intercambiables y tiras de luz"], ["espacio-usuario.jpg", "Una persona juega en el interior con el objeto en la mano"], ["espacio-resuelto.jpg", "El interior iluminado en verde al resolver el puzzle"]] },
        { titulo: "Capa a capa", texto: "Alucobond A2 por fuera, lana de roca como aislante, Dibond por dentro y suelo de rejilla de aluminio, que deja intuir la instalación que hay debajo.", grande: true, imagenes: [["espacio-materiales.jpg", "Despiece de materiales del pabellón"]] },
        { titulo: "El juego empieza antes de entrar", texto: "Fase Sonar es una baliza de 1,5 m que lanza un pulso de luz y sonido al pasar. Fase 0 es un panel de secuencias de color para la marquesina del autobús, fijado sin taladrar.", imagenes: [["espacio-sonar.jpg", "Baliza Fase Sonar encendida al paso de una persona"], ["espacio-fase0.jpg", "Panel Fase 0 en una marquesina de noche"]] }
      ]
    },
    {
      titulo: "Núcleo Axis",
      asignatura: "Diseño de Objeto",
      modelo: "nucleo-axis",
      union: "Es la llave del pabellón: elige qué parte de la sala responde. Su forma pasa después a los carteles y al merchandising.",
      entrada: "El mando del refugio. Se agarra con una o dos manos y separa lo que gira de lo que se encaja.",
      datos: [["Medidas", "130 × 123 mm"], ["Materiales", "Cuerpo de ABS y rueda de aluminio"], ["Electrónica", "Raspberry Pi Pico W, cinco LED y sensores"], ["Entregado", "Bocetos, maquetas, planos, renders y ficha técnica"]],
      bloques: [
        { titulo: "Se entiende al cogerlo", texto: "La rueda es de metal y el resto de plástico: al tacto se nota qué se mueve. Tiene cinco posiciones, y cada una activa una parte distinta de la sala.", imagenes: [["nucleo-axis-render.jpg", "Render del Núcleo Axis montado, con sus módulos encajados"]] },
        { titulo: "Del papel a la mano", texto: "Bocetos y maquetas digitales para encontrar un poliedro que no obligara a cogerlo de una única manera.", imagenes: [["nucleo-axis-maquetas.jpg", "Ocho maquetas de trabajo del objeto"], ["nucleo-axis-boceto.jpg", "Boceto del poliedro"], ["nucleo-axis-boceto-2.jpg", "Boceto con el encaje de los módulos y las luces"]] },
        { titulo: "Tapa, rueda, eje y base", texto: "El eje une las tres piezas. Los imanes guía marcan cada posición de la rueda, y la base aloja la electrónica.", par: true, imagenes: [["nucleo-axis-despiece.jpg", "Axonométrica con las piezas separadas: tapa, rueda, eje y base"], ["nucleo-axis-planos.jpg", "Planta, alzado, perfil y sección acotados"]] },
        { titulo: "Cinco módulos para cinco retos", texto: "Láser, espejo, color, ultravioleta y nivel. Se encajan en las ranuras y cada uno se corresponde con un panel del pabellón.", imagenes: [["nucleo-axis-modulos.jpg", "Los cinco módulos intercambiables en fila"], ["nucleo-axis-luz.jpg", "Los módulos encendidos a oscuras"]] }
      ]
    },
    {
      titulo: "Identidad",
      asignatura: "Comunicación Gráfica",
      modelo: "logo",
      union: "Pone nombre, señales y voz a todo lo anterior, para reconocer el refugio y encontrarlo.",
      entrada: "Una marca construida a 45 grados. En la A hay una puerta iluminada: la entrada al refugio.",
      datos: [["Claim", "Resuelve la espera"], ["Color", "Neon y Carbon, con cuatro secundarios"], ["Tipografía", "Mitashi, Norn Mono e Inter"], ["Entregado", "Manual de identidad de 90 páginas"]],
      bloques: [
        { titulo: "La marca", texto: "Líneas rectas, diagonales a 45 grados y grosor constante, con pequeños redondeos. Recuerda a paneles técnicos sin perder lectura.", grande: true, imagenes: [["grafica-logo.jpg", "Logotipo de Fase Beta en blanco y amarillo sobre negro"]] },
        { titulo: "Una retícula para todo", texto: "La misma geometría sale en el logotipo, los pictogramas y las señales.", imagenes: [["grafica-reticula.jpg", "Logotipo sobre su retícula de construcción"], ["grafica-pictogramas.jpg", "Trece pictogramas del sistema"], ["grafica-tipologias.jpg", "Tipologías de señal a escala con una persona"]] },
        { titulo: "Encontrar el refugio", texto: "La señalética de la estación era escasa y confusa. El sistema tiene cinco tipos de señal, de la direccional al pavimento, con tamaños calculados según la distancia de lectura.", imagenes: [["grafica-senal.jpg", "Señal direccional Entrada Fase 01 sobre un muro de hormigón"], ["grafica-senal-luz.jpg", "Señal luminosa con el pictograma de café"], ["grafica-mupi.jpg", "Cartel de Fase Beta en un mupi"]] },
        { titulo: "El evento de inauguración", texto: "Cartelería, folleto, acreditaciones y papelería, preparados como artes finales con su ficha de producción.", imagenes: [["grafica-banderola.jpg", "Banderola en una farola"], ["grafica-folleto.jpg", "Folleto abierto con la torre del reloj de la estación"], ["grafica-acreditacion.jpg", "Acreditación VIP"], ["grafica-libreta.jpg", "Libreta con el dibujo del Núcleo Axis"]] },
        { titulo: "Para llevarse a casa", texto: "El merchandising sigue la idea del juego, y el Núcleo Axis hace de emblema.", imagenes: [["grafica-cubo.jpg", "Cubo de Rubik con las caras de Fase Beta"], ["grafica-mochila.jpg", "Mochila de cuerdas con el Núcleo Axis"], ["grafica-pulseras.jpg", "Pulseras de silicona en negro y verde"]] },
        { titulo: "En pantalla", texto: "La página del proyecto se lee como el panel de control del refugio.", grande: true, imagenes: [["grafica-web.jpg", "Diseño de la página web de Fase Beta"]] }
      ]
    },
    {
      titulo: "Campaña",
      asignatura: "Gestión de la Imagen",
      modelo: "publicos",
      union: "Decide a quién contárselo, cuándo y cómo saber si ha funcionado.",
      entrada: "El plan para presentar el refugio a quien tiene entre 18 y 30 años y espera el tren casi cada día.",
      datos: [["Concepto", "Minutos sin espera"], ["Objetivo", "Dar a conocer la red entre el público joven"], ["Públicos", "Mapa por prioridad: internos, externos y mixtos"], ["Entregado", "Investigación, brief, plan de medios, presupuesto y KPI"]],
      bloques: [
        { titulo: "A quién hablarle primero", texto: "El mapa ordena los públicos en anillos: cuanto más cerca del centro, más prioridad. Es el objeto que gira al principio de esta página.", imagenes: [["gestion-publicos.jpg", "Mapa de públicos en octógonos concéntricos con jóvenes de 18 a 30 años en el centro"]] },
        { titulo: "De dónde se parte", texto: "El consorcio comunica bien lo práctico, pero apenas propone experiencias. El DAFO señala ese hueco y también el riesgo: que el refugio se vea como un gasto superfluo.", imagenes: [["gestion-dafo.jpg", "Análisis DAFO del proyecto"]] },
        { titulo: "Primero intriga, luego se juega", texto: "Los mensajes previos no explican el refugio, solo dejan pistas. El lanzamiento es un evento donde se prueba, y después se publican partidas reales.", grande: true, imagenes: [["gestion-gantt.jpg", "Cronograma de la campaña en seis semanas, de los primeros mensajes al seguimiento"]] },
        { titulo: "Saber si funciona", texto: "Cada objetivo tiene su indicador, su método de medida y un plan de ajuste. Las redes hablan con la voz del sistema: breve, críptica y reconocible.", par: true, imagenes: [["gestion-perfil.jpg", "Publicación de Instagram de Fase Beta con el reloj de la estación"], ["gestion-perfil-2.jpg", "Publicación de Instagram con el estado del sistema"]] }
      ]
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
