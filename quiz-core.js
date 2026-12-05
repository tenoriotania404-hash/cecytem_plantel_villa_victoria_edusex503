
export function calcularPuntaje(aciertos, total) {
  if (
    !Number.isInteger(aciertos) ||
    !Number.isInteger(total) ||
    total <= 0 ||
    aciertos < 0 ||
    aciertos > total
  ) {
    throw new Error('Datos de evaluación inválidos');
  }

  return Math.round((aciertos / total) * 100);
}
