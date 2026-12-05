import { supabase } from './supabase.js';
import { calcularPuntaje } from './quiz-core.js';

const preguntas = [
  {
    pregunta: "¿Qué es el embarazo adolescente?",
    opciones: [
      "Un embarazo durante la adolescencia",
      "Una enfermedad",
      "Una etapa obligatoria"
    ],
    correcta: 0,
    explicacion: "Es un embarazo que ocurre durante la etapa de la adolescencia."
  },
  {
    pregunta: "¿Qué ayuda a reducir el riesgo de ITS?",
    opciones: [
      "Compartir objetos",
      "Usar correctamente el condón",
      "Evitar hablar del tema"
    ],
    correcta: 1,
    explicacion: "El uso correcto del condón reduce el riesgo de muchas ITS."
  },
  {
    pregunta: "¿Qué significa consentimiento?",
    opciones: [
      "Aceptar por presión",
      "No poder cambiar de opinión",
      "Aceptar libremente y sin presión"
    ],
    correcta: 2,
    explicacion: "El consentimiento debe ser libre y puede retirarse."
  },
  {
    pregunta: "¿Todos los anticonceptivos previenen ITS?",
    opciones: [
      "Sí, todos",
      "No, la mayoría no protege contra ITS",
      "Ninguno previene embarazos"
    ],
    correcta: 1,
    explicacion: "El condón ayuda a prevenir embarazos y reducir el riesgo de ITS."
  },
  {
    pregunta: "¿Dónde puedes recibir orientación confiable?",
    opciones: [
      "En un centro de salud",
      "En rumores",
      "En publicaciones sin fuentes"
    ],
    correcta: 0,
    explicacion: "El personal de salud puede proporcionar información confiable."
  },
  {
    pregunta: "¿La educación sexual ayuda a tomar decisiones informadas?",
    opciones: ["Sí", "No", "Nunca"],
    correcta: 0,
    explicacion: "Proporciona información para el autocuidado."
  },
  {
    pregunta: "¿Qué debes hacer si alguien te presiona?",
    opciones: [
      "Aceptar siempre",
      "Buscar apoyo y expresar tus límites",
      "Ignorar tus sentimientos"
    ],
    correcta: 1,
    explicacion: "Nadie debe presionarte para tomar decisiones personales."
  },
  {
    pregunta: "¿Qué es una ITS?",
    opciones: [
      "Una infección que puede transmitirse por contacto sexual",
      "Una alergia",
      "Una infección del cabello"
    ],
    correcta: 0,
    explicacion: "Las ITS son infecciones que pueden transmitirse por contacto sexual."
  },
  {
    pregunta: "¿Las ITS siempre presentan síntomas?",
    opciones: ["Sí", "No", "Solamente en adultos"],
    correcta: 1,
    explicacion: "Algunas ITS pueden no presentar síntomas."
  },
  {
    pregunta: "¿Qué ayuda a tomar decisiones responsables?",
    opciones: [
      "Los rumores",
      "La presión social",
      "La información confiable"
    ],
    correcta: 2,
    explicacion: "La información confiable permite tomar decisiones informadas."
  }
];

let indice = 0;
let aciertos = 0;
let respondida = false;
let usuario = null;

const preguntaHTML = document.getElementById('pregunta');
const opcionesHTML = document.getElementById('opciones');
const feedbackHTML = document.getElementById('retroalimentacion');
const boton = document.getElementById('comprobar');
const resultadoHTML = document.getElementById('resultado');

async function iniciar() {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    location.href = 'acceso.html';
    return;
  }

  usuario = session.user;
  mostrarPregunta();
}

function mostrarPregunta() {
  const p = preguntas[indice];
  respondida = false;

  preguntaHTML.textContent =
    `Pregunta ${indice + 1} de ${preguntas.length}: ${p.pregunta}`;

  opcionesHTML.replaceChildren();
  feedbackHTML.textContent = '';
  boton.disabled = true;
  boton.textContent = 'Comprobar respuesta';

  p.opciones.forEach((opcion, i) => {
    const label = document.createElement('label');
    label.className = 'd-block border rounded p-2 mb-2';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'respuesta';
    radio.value = i;
    radio.className = 'form-check-input me-2';

    radio.addEventListener('change', () => {
      boton.disabled = false;
    });

    label.append(radio, document.createTextNode(opcion));
    opcionesHTML.append(label);
  });
}

async function comprobar() {
  const seleccion = document.querySelector(
    'input[name="respuesta"]:checked'
  );

  if (!respondida) {
    if (!seleccion) return;

    const p = preguntas[indice];
    const correcta = Number(seleccion.value) === p.correcta;

    if (correcta) aciertos++;

    feedbackHTML.textContent =
      (correcta ? '¡Correcto! ' : 'Puedes repasar este tema. ') +
      p.explicacion;

    document.querySelectorAll('input[name="respuesta"]').forEach(r => {
      r.disabled = true;
    });

    respondida = true;
    boton.textContent =
      indice === preguntas.length - 1 ? 'Ver resultado' : 'Siguiente';
    return;
  }

  if (indice < preguntas.length - 1) {
    indice++;
    mostrarPregunta();
  } else {
    await guardarResultado();
  }
}

async function guardarResultado() {
  const porcentaje = calcularPuntaje(aciertos, preguntas.length);

  const { error } = await supabase.from('intentos').insert({
    usuario_id: usuario.id,
    aciertos: aciertos,
    total_preguntas: preguntas.length,
    porcentaje: porcentaje
  });

  if (error) {
    resultadoHTML.textContent =
      'No se pudo guardar el resultado: ' + error.message;
    return;
  }

  preguntaHTML.textContent = '¡Cuestionario terminado!';
  opcionesHTML.replaceChildren();
  feedbackHTML.textContent = '';

  resultadoHTML.innerHTML =
    `<h2 class="text-success">${porcentaje}%</h2>
     <p>Respuestas correctas: ${aciertos} de ${preguntas.length}</p>
     <p>Tu resultado se guardó correctamente.</p>`;

  boton.hidden = true;
}

boton.addEventListener('click', () => {
  comprobar().catch(error => {
    resultadoHTML.textContent = error.message;
  });
});

iniciar().catch(error => {
  preguntaHTML.textContent = 'No se pudo cargar el cuestionario: ' + error.message;
});
