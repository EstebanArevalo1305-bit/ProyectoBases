/**
 * BÚSQUEDA AVANZADA - O(n)
 * Busca productos por múltiples criterios simultáneamente
 * Este es el algoritmo principal usado en la página de búsqueda
 */
function busquedaAvanzada(arr, criterios) {
  return arr.filter(producto => {
    const nombre = !criterios.nombre || 
      producto.name.toLowerCase().includes(criterios.nombre.toLowerCase());
    
    const categoria = !criterios.categoria || 
      producto.category === criterios.categoria;
    
    const precio = !criterios.precio || 
      (producto.price >= criterios.precio.min && producto.price <= criterios.precio.max);
    
    const color = !criterios.color || 
      (producto.color === criterios.color || 
       (producto.features_json && JSON.parse(producto.features_json).color === criterios.color));

    return nombre && categoria && precio && color;
  });
}

module.exports = busquedaAvanzada;

