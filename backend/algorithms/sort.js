/**
 * MERGE SORT - O(n log n) garantizado
 * Algoritmo eficiente y estable para ordenamiento de datos
 * Ideal para listas medianas y grandes de productos
 * 
 * Características:
 * - Complejidad: O(n log n) en todos los casos
 * - Estable: SÍ (mantiene orden relativo de elementos iguales)
 * - Espacio: O(n) adicional
 * - Mejor que: Bubble Sort, Quick Sort en peor caso
 * - Se divide recursivamente y luego fusiona
 */
function mergeSort(productos, orden = "asc", key = "price") {
    if (productos.length <= 1) return productos;

    const arr = [...productos];
    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid), orden, key);
    const right = mergeSort(arr.slice(mid), orden, key);

    return merge(left, right, orden, key);
}

function merge(left, right, orden, key) {
    const result = [];
    let i = 0, j = 0;

    while (i < left.length && j < right.length) {
        const condition = orden === "asc" 
            ? left[i][key] <= right[j][key]
            : left[i][key] > right[j][key];

        if (condition) {
            result.push(left[i++]);
        } else {
            result.push(right[j++]);
        }
    }

    return [...result, ...left.slice(i), ...right.slice(j)];
}

module.exports = mergeSort;


