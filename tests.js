
import { calcularPuntaje } from './quiz-core.js';

const pruebas = [
  ['10 de 10 debe ser 100%', () => calcularPuntaje(10, 10) === 100],
  ['5 de 10 debe ser 50%', () => calcularPuntaje(5, 10) === 50],
  ['0 de 10 debe ser 0%', () => calcularPuntaje(0, 10) === 0],
  ['3 de 4 debe ser 75%', () => calcularPuntaje(3, 4) === 75],
  ['Debe rechazar un total de cero', () => {
    try {
      calcularPuntaje(0, 0);
      return false;
    } catch {
      return true;
    }
  }]
];

let correctas = 0;
const lista = document.getElementById('resultados');

pruebas.forEach(([nombre, prueba]) => {
  const resultado = prueba();

  if (resultado) correctas++;

  const li = document.createElement('li');
  li.textContent = (resultado ? 'Correcto: ' : 'Error: ') + nombre;
  lista.append(li);
});

document.getElementById('resumen').textContent =
  `${correctas} de ${pruebas.length} pruebas correctas.`;
