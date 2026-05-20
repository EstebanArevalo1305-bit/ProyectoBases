/**
 * ALGORITMOS - Índice y exportación
 * Algoritmos principales del proyecto Stilato
 */

const busquedaAvanzada = require('./search');
const mergeSort = require('./sort');
const { Grafo, ConstructorGrafo, Recomendador } = require('./graphs');

module.exports = {
  // Búsqueda
  busquedaAvanzada,

  // Ordenamiento
  mergeSort,

  // Grafos (para recomendaciones)
  Grafo,
  ConstructorGrafo,
  Recomendador
};
