/**
 * EJEMPLOS DE USO - Cómo utilizar los algoritmos
 * Este archivo muestra ejemplos prácticos de cada algoritmo
 */

const { busquedaLineal, busquedaBinaria, busquedaPorRango, busquedaAvanzada } = require('./search');
const { bubbleSort, quickSort, mergeSort, insertionSort, countingSort } = require('./sort');
const { Grafo, ConstructorGrafo, Recomendador } = require('./graphs');

// ============================================
// EJEMPLOS: BÚSQUEDA
// ============================================

function ejemplosBusqueda() {
    console.log("\n=== EJEMPLOS DE BÚSQUEDA ===\n");

    const productos = [
        { id: 1, name: "Camiseta Polo Blanca", price: 80000, category: "Camisetas", color: "blanco" },
        { id: 2, name: "Jean Azul", price: 100000, category: "Pantalones", color: "azul" },
        { id: 3, name: "Chaqueta Negra", price: 150000, category: "Chaquetas", color: "negro" },
        { id: 4, name: "Camisa Blanca", price: 80000, category: "Camisas", color: "blanco" },
    ];

    // 1. Búsqueda Lineal
    console.log("1. BÚSQUEDA LINEAL - Buscar 'blanca':");
    const resultadoLineal = busquedaLineal(productos, "blanca");
    console.log(resultadoLineal);

    // 2. Búsqueda por Rango
    console.log("\n2. BÚSQUEDA POR RANGO - Precios entre 75000 y 120000:");
    const resultadoRango = busquedaPorRango(productos, 75000, 120000);
    console.log(resultadoRango);

    // 3. Búsqueda Avanzada
    console.log("\n3. BÚSQUEDA AVANZADA - Color blanco, categoría Camisetas:");
    const resultadoAvanzado = busquedaAvanzada(productos, {
        color: "blanco",
        categoria: "Camisetas"
    });
    console.log(resultadoAvanzado);
}

// ============================================
// EJEMPLOS: ORDENAMIENTO
// ============================================

function ejemplosOrdenamiento() {
    console.log("\n=== EJEMPLOS DE ORDENAMIENTO ===\n");

    const productos = [
        { id: 1, name: "Camiseta", price: 60000 },
        { id: 2, name: "Jean", price: 100000 },
        { id: 3, name: "Chaqueta", price: 150000 },
        { id: 4, name: "Camisa", price: 80000 },
        { id: 5, name: "Gabán", price: 250000 },
    ];

    console.log("Array Original:");
    console.log(productos.map(p => `${p.name}: $${p.price}`));

    // 1. Bubble Sort
    console.log("\n1. BUBBLE SORT (Ascendente):");
    const bubbleSorted = bubbleSort(productos, "asc");
    console.log(bubbleSorted.map(p => `${p.name}: $${p.price}`));

    // 2. Quick Sort
    console.log("\n2. QUICK SORT (Descendente):");
    const quickSorted = quickSort(productos, "desc");
    console.log(quickSorted.map(p => `${p.name}: $${p.price}`));

    // 3. Merge Sort
    console.log("\n3. MERGE SORT (Ascendente):");
    const mergeSorted = mergeSort(productos, "asc");
    console.log(mergeSorted.map(p => `${p.name}: $${p.price}`));

    // 4. Counting Sort
    console.log("\n4. COUNTING SORT (Ascendente):");
    const countingSorted = countingSort(productos, "asc");
    console.log(countingSorted.map(p => `${p.name}: $${p.price}`));
}

// ============================================
// EJEMPLOS: GRAFOS Y RECOMENDACIONES
// ============================================

function ejemplosGrafos() {
    console.log("\n=== EJEMPLOS DE GRAFOS Y RECOMENDACIONES ===\n");

    const productos = [
        { id: 1, name: "Camiseta Polo Blanca", price: 150000, category: "Camisetas" },
        { id: 2, name: "Camiseta Polo Azul", price: 150000, category: "Camisetas" },
        { id: 3, name: "Pantalón Formal Blanco", price: 140000, category: "Pantalones" },
        { id: 4, name: "Camisa Blanca", price: 80000, category: "Camisas" },
        { id: 5, name: "Gabán Negro", price: 250000, category: "Sacos" },
    ];

    // 1. Construir Grafo
    console.log("1. Construyendo GRAFO de similitud...");
    const grafo = ConstructorGrafo.construirGrafoPorSimilitud(productos);
    console.log(`Grafo creado con ${Object.keys(grafo.nodos).length} productos`);

    // 2. Ver conexiones de un producto
    console.log("\n2. VECINOS del Producto 1 (Camiseta Polo Blanca):");
    const vecinos = grafo.obtenerVecinos(1);
    vecinos.forEach(v => {
        console.log(`  - ${v.producto.name} (similitud: ${(v.peso * 100).toFixed(1)}%)`);
    });

    // 3. Recomendador
    console.log("\n3. RECOMENDACIONES para el Producto 1:");
    const recomendador = new Recomendador(grafo);
    const recomendaciones = recomendador.obtenerRecomendaciones(1, 3);
    recomendaciones.forEach(r => {
        console.log(`  - ${r.name} (similitud: ${(r.similitud * 100).toFixed(1)}%)`);
    });

    // 4. BFS - Todos los conectados
    console.log("\n4. BFS desde Producto 1 (todos los conectados):");
    const bfsResultado = grafo.bfs(1);
    bfsResultado.forEach(p => console.log(`  - ${p.name}`));

    // 5. Recomendaciones del Historial
    console.log("\n5. RECOMENDACIONES basadas en Historial [1, 2]:");
    const recsHistorial = recomendador.obtenerRecomendacionesDelHistorial([1, 2], 2);
    recsHistorial.forEach(r => {
        console.log(`  - ${r.name}`);
    });
}

// ============================================
// COMPARACIÓN DE RENDIMIENTO
// ============================================

function benchmarkOrdenamiento() {
    console.log("\n=== BENCHMARK DE ORDENAMIENTO ===\n");

    // Generar array de productos random
    const tamaños = [100, 1000, 5000];

    tamaños.forEach(tamaño => {
        console.log(`\nOrdenando ${tamaño} productos:`);
        
        const productos = Array.from({ length: tamaño }, (_, i) => ({
            id: i,
            name: `Producto ${i}`,
            price: Math.floor(Math.random() * 300000)
        }));

        // Bubble Sort
        const t1 = Date.now();
        bubbleSort(productos.slice(), "asc");
        const bubbleTime = Date.now() - t1;
        console.log(`  Bubble Sort: ${bubbleTime}ms`);

        // Quick Sort
        const t2 = Date.now();
        quickSort(productos.slice(), "asc");
        const quickTime = Date.now() - t2;
        console.log(`  Quick Sort: ${quickTime}ms`);

        // Merge Sort
        const t3 = Date.now();
        mergeSort(productos.slice(), "asc");
        const mergeTime = Date.now() - t3;
        console.log(`  Merge Sort: ${mergeTime}ms`);

        // Counting Sort
        const t4 = Date.now();
        countingSort(productos.slice(), "asc");
        const countingTime = Date.now() - t4;
        console.log(`  Counting Sort: ${countingTime}ms`);
    });
}

// ============================================
// CASO DE USO COMPLETO
// ============================================

function casoUsoCompleto() {
    console.log("\n=== CASO DE USO COMPLETO ===\n");
    console.log("Escenario: Usuario busca camisetas blancas a buen precio");
    console.log("           y quiere recomendaciones complementarias\n");

    const tienda = [
        { id: 1, name: "Camiseta Overzise Blanca", price: 80000, category: "Camisetas", color: "blanco" },
        { id: 2, name: "Camiseta Sencilla Blanca", price: 60000, category: "Camisetas", color: "blanco" },
        { id: 3, name: "Camiseta Polo Blanca", price: 150000, category: "Camisetas", color: "blanco" },
        { id: 4, name: "Pantalón Drill Blanco", price: 140000, category: "Pantalones", color: "blanco" },
        { id: 5, name: "Camisa Blanca", price: 80000, category: "Camisas", color: "blanco" },
        { id: 6, name: "Jean Azul", price: 100000, category: "Pantalones", color: "azul" },
        { id: 7, name: "Chaqueta Negra", price: 150000, category: "Chaquetas", color: "negro" },
    ];

    // 1. Búsqueda avanzada
    console.log("PASO 1: Búsqueda Avanzada");
    const resultadoBusqueda = busquedaAvanzada(tienda, {
        color: "blanco",
        precio: { min: 0, max: 100000 }
    });
    console.log(`Encontrados: ${resultadoBusqueda.length} productos`);
    resultadoBusqueda.forEach(p => {
        console.log(`  - ${p.name}: $${p.price}`);
    });

    // 2. Ordenar por precio
    console.log("\nPASO 2: Ordenar por precio (ascendente)");
    const ordenados = mergeSort(resultadoBusqueda, "asc");
    ordenados.forEach(p => {
        console.log(`  - ${p.name}: $${p.price}`);
    });

    // 3. Recomendaciones
    console.log("\nPASO 3: Recomendar complementos para el primer producto");
    const grafo = ConstructorGrafo.construirGrafoPorSimilitud(tienda);
    const recomendador = new Recomendador(grafo);
    const complementos = recomendador.obtenerRecomendaciones(ordenados[0].id, 3);
    complementos.forEach(p => {
        console.log(`  - ${p.name} ($${p.price}) - Similitud: ${(p.similitud * 100).toFixed(1)}%`);
    });
}

// ============================================
// EJECUTAR EJEMPLOS
// ============================================

if (require.main === module) {
    // Descomenta los ejemplos que quieras ver:
    
    // ejemplosBusqueda();
    // ejemplosOrdenamiento();
    // ejemplosGrafos();
    // benchmarkOrdenamiento();
    // casoUsoCompleto();

    console.log("\n📚 Módulo de Algoritmos cargado exitosamente");
    console.log("Descomenta los ejemplos en ejemplos.js para ejecutarlos\n");
}

module.exports = {
    ejemplosBusqueda,
    ejemplosOrdenamiento,
    ejemplosGrafos,
    benchmarkOrdenamiento,
    casoUsoCompleto
};
