const mensajes = document.getElementById("mensajes");
const formulario = document.getElementById("chatForm");
const campoPregunta = document.getElementById("pregunta");

const baseRespuestas = [
  { claves: ["que es el embarazo adolescente", "qué es el embarazo adolescente", "embarazo adolescente", "embarazo en adolescentes"], respuesta: "El embarazo adolescente es el que ocurre durante la adolescencia, etapa que la OMS sitúa entre los 10 y 19 años. Cada situación es diferente y requiere información sin prejuicios, atención de salud y apoyo. Puede tener efectos en la salud, los estudios y los planes personales, pero el acompañamiento adecuado es importante." },
  { claves: ["causas", "por que ocurre", "por qué ocurre", "porque pasa", "por qué pasa"], respuesta: "No existe una sola causa. Puede relacionarse con falta de educación sexual, barreras para conseguir anticonceptivos, desinformación, presión de pareja, desigualdad o violencia sexual. La responsabilidad nunca debe recaer en culpar o avergonzar a la adolescente." },
  { claves: ["prevenir", "prevenir un embarazo", "evitar embarazo", "como no quedar", "cómo no quedar"], respuesta: "La prevención incluye educación sexual, decisiones libres de presión y acceso a anticonceptivos. El condón ayuda a reducir el riesgo de embarazo y de muchas ITS cuando se usa correctamente y en cada relación sexual. Otros métodos, como implantes, pastillas o dispositivos intrauterinos, deben elegirse con información de personal de salud." },
  { claves: ["metodos anticonceptivos", "métodos anticonceptivos", "anticonceptivos", "implante", "pastillas", "inyeccion", "inyección", "diu"], respuesta: "Hay distintos métodos: condones externos e internos, pastillas, inyecciones, implantes y dispositivos intrauterinos, entre otros. Difieren en uso, eficacia, efectos y protección frente a ITS. El condón es el que ayuda a reducir el riesgo de muchas ITS; personal de salud puede explicar las opciones disponibles." },
  { claves: ["condon", "condón"], respuesta: "El condón, usado correctamente y de manera constante, ayuda a prevenir el embarazo y reduce el riesgo de muchas infecciones de transmisión sexual. Revisa la fecha de caducidad, sigue las instrucciones del empaque y utiliza uno nuevo en cada relación sexual. Si necesitas instrucciones prácticas, solicita orientación de personal de salud." },
  { claves: ["sintomas de embarazo", "síntomas de embarazo", "sintomas embarazo", "síntomas embarazo", "retraso", "nauseas", "náuseas"], respuesta: "Un retraso menstrual puede tener varias causas y los síntomas por sí solos no confirman un embarazo. Una prueba de embarazo y la orientación de personal de salud pueden ayudar a aclarar la situación. Si hay dolor intenso, desmayo o sangrado abundante, busca atención médica urgente." },
  { claves: ["prueba de embarazo", "test de embarazo", "estoy embarazada", "creo que estoy embarazada", "salio positiva", "salió positiva"], respuesta: "Si crees que puedes estar embarazada, puedes realizar una prueba siguiendo las instrucciones del producto y consultar a un profesional de salud para confirmar el resultado y hablar de los siguientes pasos. Mereces recibir información y atención sin juicios. Si te preocupa tu seguridad, busca apoyo de una persona adulta de confianza." },
  { claves: ["pastilla del dia siguiente", "pastilla del día siguiente", "emergencia", "anticoncepcion de emergencia", "anticoncepción de emergencia"], respuesta: "La anticoncepción de emergencia puede ayudar a prevenir un embarazo después de una relación sin protección o de un fallo anticonceptivo. Algunas opciones funcionan mejor cuanto antes se utilizan y existen diferentes alternativas. Consulta cuanto antes a personal de salud o farmacia para saber cuál opción está disponible y es adecuada para tu caso." },
  { claves: ["riesgos", "riesgo del embarazo", "complicaciones"], respuesta: "El embarazo durante la adolescencia puede asociarse con mayores riesgos de algunas complicaciones, aunque cada caso es distinto. La atención prenatal temprana es importante para la salud de la persona embarazada y del bebé. Consulta a un profesional de salud para recibir orientación individual." },
  { claves: ["escuela", "estudios", "estudiar", "seguir estudiando"], respuesta: "Un embarazo puede hacer más difícil continuar los estudios por motivos de salud, tiempo, economía o falta de apoyo. La adolescente merece respeto y apoyo para continuar su educación. Puede hablar con orientación escolar, personal de salud y personas adultas de confianza para conocer opciones." },
  { claves: ["familia", "padres", "mamá", "mama", "papá", "papa", "decirle"], respuesta: "Si te preocupa hablar con tu familia, piensa primero en una persona adulta que sea segura y de confianza, como un familiar, orientador escolar o profesional de salud. Puedes pedir que te escuchen sin juzgar. Si temes que alguien pueda hacerte daño, prioriza tu seguridad y busca ayuda especializada." },
  { claves: ["consentimiento", "presion", "presión", "obligar", "violencia sexual", "abuso", "no quiero"], respuesta: "El consentimiento debe ser libre, claro y sin presión; una persona puede cambiar de opinión en cualquier momento. Nadie tiene derecho a obligarte o amenazarte. Si te sientes en peligro, habla con una persona adulta de confianza o con servicios de apoyo. Si el peligro es inmediato, llama a emergencias de tu localidad." },
  { claves: ["its", "infeccion de transmision sexual", "infección de transmisión sexual", "vih", "sida"], respuesta: "Las ITS son infecciones que pueden transmitirse durante el contacto sexual; algunas no causan síntomas visibles. El uso correcto del condón reduce el riesgo de muchas ITS, y las pruebas permiten detectar algunas infecciones. Consulta a personal de salud para orientación, pruebas y tratamiento." },
  { claves: ["abortar", "aborto", "interrumpir embarazo"], respuesta: "Las opciones disponibles dependen de tu situación y de las leyes y servicios de tu localidad. Para información segura y adecuada, consulta a un profesional de salud o un servicio oficial de salud sexual y reproductiva. Mereces información precisa, atención respetuosa y privacidad." },
  { claves: ["centro de salud", "donde puedo pedir ayuda", "dónde puedo pedir ayuda", "ayuda", "clinica", "clínica", "doctor", "doctora"], respuesta: "Puedes buscar centros de salud en la sección “Centros de salud” de esta página o acudir a un servicio público de salud y preguntar por salud sexual y reproductiva. Antes de acudir, confirma horarios y servicios. Pregunta al personal cómo se maneja la confidencialidad para adolescentes." },
  { claves: ["hola", "buenos dias", "buenos días", "buenas tardes", "buenas noches"], respuesta: "¡Hola! Soy el chatbot informativo de EduSex. Puedes preguntarme sobre embarazo adolescente, prevención, métodos anticonceptivos, pruebas, ITS, consentimiento o dónde pedir apoyo. No compartas tu nombre, dirección ni datos personales." }
];

function agregarMensaje(texto, clase, enlaces = false) {
  const caja = document.createElement("div");
  caja.className = `mensaje ${clase}`;
  const parrafo = document.createElement("p");
  parrafo.textContent = texto;
  caja.appendChild(parrafo);
  if (enlaces) {
    const links = document.createElement("div");
    links.className = "enlaces-ayuda";
    const opciones = [
      { texto: "Abrir ChatGPT", url: "https://chatgpt.com/" },
      { texto: "Buscar información en Google", url: "https://www.google.com/search?q=embarazo+adolescente+fuentes+oficiales+salud" }
    ];
    opciones.forEach(item => {
      const a = document.createElement("a");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.texto + " ↗";
      links.appendChild(a);
    });
    caja.appendChild(links);
  }
  mensajes.appendChild(caja);
  mensajes.scrollTop = mensajes.scrollHeight;
}

function responder(pregunta) {
  const normalizada = pregunta.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const encontrada = baseRespuestas.find(item =>
    item.claves.some(clave => normalizada.includes(clave.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "")))
  );
  if (encontrada) {
    agregarMensaje(encontrada.respuesta, "bot");
    return;
  }
  agregarMensaje("No encuentro una respuesta suficientemente precisa en mi información programada. Para evitar darte información incorrecta, puedes consultar ChatGPT o buscar fuentes oficiales de salud. No escribas datos personales. Si es una urgencia médica o estás en peligro, busca ayuda inmediata.", "bot", true);
}

function enviar(pregunta) {
  const texto = pregunta.trim();
  if (!texto) return;
  agregarMensaje(texto, "usuario");
  campoPregunta.value = "";
  window.setTimeout(() => responder(texto), 250);
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  enviar(campoPregunta.value);
});
document.querySelectorAll("[data-pregunta]").forEach(boton => {
  boton.addEventListener("click", () => enviar(boton.dataset.pregunta));
});
document.getElementById("limpiar").addEventListener("click", () => {
  mensajes.innerHTML = "";
  agregarMensaje("Chat limpiado. Puedes escribir otra pregunta. Evita compartir información personal.", "bot");
});