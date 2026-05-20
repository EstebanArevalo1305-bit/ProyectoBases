/**
 * ESTRUCTURA DE ALGORITMOS - Resumen Ejecutivo
 * 
 * Este archivo documenta todos los algoritmos disponibles en el proyecto
 */

console.log(`
╔════════════════════════════════════════════════════════════════════════════╗
║                     ALGORITMOS - STILATO STORE                             ║
╚════════════════════════════════════════════════════════════════════════════╝

📁 ESTRUCTURA DE ARCHIVOS:
─────────────────────────────────────────────────────────────────────────────

algorithms/
  ├── search.js           → Algoritmos de BÚSQUEDA
  ├── sort.js             → Algoritmos de ORDENAMIENTO
  ├── graphs.js           → Estructuras de GRAFOS y RECOMENDACIONES
  ├── ejemplos.js         → Ejemplos prácticos de uso
  └── README.md           → Documentación completa

═════════════════════════════════════════════════════════════════════════════

🔍 BÚSQUEDA (search.js)
─────────────────────────────────────────────────────────────────────────────

1️⃣  busquedaLineal()
    • Complejidad: O(n)
    • Busca coincidencias en nombre de productos
    • Ideal para: Búsqueda simple y general

2️⃣  busquedaBinaria()
    • Complejidad: O(log n)
    • Busca en array ORDENADO
    • Ideal para: Búsqueda rápida de valores exactos

3️⃣  busquedaPorRango()
    • Complejidad: O(n)
    • Filtra productos dentro de un rango (ej: precios)
    • Ideal para: Filtrado de precios

4️⃣  busquedaAvanzada()
    • Complejidad: O(n)
    • Busca por múltiples criterios (nombre, categoría, precio, color)
    • Ideal para: Página de búsqueda con filtros

═════════════════════════════════════════════════════════════════════════════

📊 ORDENAMIENTO (sort.js)
─────────────────────────────────────────────────────────────────────────────

1️⃣  bubbleSort()
    • Complejidad: O(n²) promedio
    • Compara elementos adyacentes repetidamente
    • Ventaja: Simple, estable
    • Desventaja: Lento para listas grandes
    • Ideal para: Datos pequeños (< 100 elementos)

2️⃣  quickSort()
    • Complejidad: O(n log n) promedio, O(n²) peor caso
    • Divide por pivote recursivamente
    • Ventaja: Rápido en promedio, bajo uso memoria
    • Desventaja: No es estable
    • Ideal para: Datos medianos (100-10,000 elementos)

3️⃣  mergeSort()
    • Complejidad: O(n log n) garantizado
    • Divide, conquista y fusiona
    • Ventaja: Consistente, estable
    • Desventaja: Usa más memoria O(n)
    • Ideal para: Datos grandes (> 10,000 elementos)

4️⃣  insertionSort()
    • Complejidad: O(n²) promedio, O(n) mejor caso
    • Inserta elementos en posición correcta
    • Ventaja: Rápido para datos casi ordenados
    • Desventaja: Lento para datos desordenados
    • Ideal para: Datos parcialmente ordenados

5️⃣  countingSort()
    • Complejidad: O(n + k), k = rango de valores
    • No compara, cuenta ocurrencias
    • Ventaja: Muy rápido para rangos pequeños
    • Desventaja: Solo para números, usa memoria O(k)
    • Ideal para: Precios limitados, estadísticas

═════════════════════════════════════════════════════════════════════════════

📈 GRAFOS Y RECOMENDACIONES (graphs.js)
─────────────────────────────────────────────────────────────────────────────

🔗 Clase: Grafo
   • Estructura de datos para conexiones entre productos
   • Métodos:
     - agregarNodo(producto)
     - agregarArista(id1, id2, peso)
     - obtenerVecinos(id)
     - bfs(idInicio) → Búsqueda en amplitud
     - dfs(idInicio) → Búsqueda en profundidad
     - dijkstra(idInicio) → Camino más corto

🏗️  Clase: ConstructorGrafo
   • Construye automáticamente grafos basados en similitud
   • Criterios:
     - Categoría (40%)
     - Color (30%)
     - Rango de precio (30%)

💡 Clase: Recomendador
   • Motor de recomendaciones inteligente
   • Métodos:
     - obtenerRecomendaciones(id, cantidad)
     - obtenerRecomendacionesDelHistorial(ids, cantidad)
     - encontrarComplementos(id, cantidad)

═════════════════════════════════════════════════════════════════════════════

📚 TABLA DE COMPLEJIDAD
─────────────────────────────────────────────────────────────────────────────

Algoritmo         │ Mejor  │ Promedio │ Peor   │ Memoria │ Estable
──────────────────┼────────┼──────────┼────────┼─────────┼────────
Búsqueda Lineal   │ O(1)   │ O(n)     │ O(n)   │ O(1)    │ N/A
Búsqueda Binaria  │ O(1)   │ O(log n) │ O(log) │ O(1)    │ N/A
Bubble Sort       │ O(n)   │ O(n²)    │ O(n²)  │ O(1)    │ ✅
Quick Sort        │ O(n ln)│ O(n ln)  │ O(n²)  │ O(ln)   │ ❌
Merge Sort        │ O(n ln)│ O(n ln)  │ O(n ln)│ O(n)    │ ✅
Insertion Sort    │ O(n)   │ O(n²)    │ O(n²)  │ O(1)    │ ✅
Counting Sort     │ O(n+k) │ O(n+k)   │ O(n+k) │ O(k)    │ ✅

═════════════════════════════════════════════════════════════════════════════

💻 CASOS DE USO EN STILATO
─────────────────────────────────────────────────────────────────────────────

PÁGINA DE BÚSQUEDA:
  1. Usuario escribe en buscador → busquedaAvanzada()
  2. Se ordenan resultados → quickSort() o mergeSort()
  3. Se muestran en grid

FILTROS:
  • Precio: busquedaPorRango()
  • Categoría: filtro simple
  • Color: busquedaAvanzada()
  • Combinados: busquedaAvanzada()

RECOMENDACIONES (FUTURO):
  1. Construir grafo → ConstructorGrafo.construirGrafoPorSimilitud()
  2. Crear recomendador → new Recomendador(grafo)
  3. Obtener sugerencias → recomendador.obtenerRecomendaciones()

═════════════════════════════════════════════════════════════════════════════

🎯 RECOMENDACIONES DE USO
─────────────────────────────────────────────────────────────────────────────

PARA BÚSQUEDA:
  • Búsqueda general: busquedaLineal()
  • Con filtros: busquedaAvanzada()
  • Rango de precios: busquedaPorRango()

PARA ORDENAMIENTO (según tamaño de datos):
  • 0-100: Bubble Sort o Insertion Sort
  • 100-10,000: Quick Sort
  • 10,000+: Merge Sort
  • Precios: Counting Sort

PARA RECOMENDACIONES:
  • Similares a producto: obtenerRecomendaciones()
  • Basadas en historial: obtenerRecomendacionesDelHistorial()
  • Complementarios: encontrarComplementos()

═════════════════════════════════════════════════════════════════════════════

📖 DOCUMENTACIÓN ADICIONAL
─────────────────────────────────────────────────────────────────────────────

Archivo: README.md
  • Documentación detallada de cada algoritmo
  • Ejemplos de código
  • Explicaciones de complejidad

Archivo: ejemplos.js
  • Ejemplos ejecutables
  • Casos de uso completos
  • Benchmarks de rendimiento

═════════════════════════════════════════════════════════════════════════════
`);

module.exports = {
    info: "Estructura de algoritmos - Ver README.md para más detalles"
};
