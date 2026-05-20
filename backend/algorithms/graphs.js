const config = require('./graph-config');

class Grafo {
    constructor() {
        this.nodos = {}; // { id: producto }
        this.aristas = {}; // { id: { id_vecino: peso } }
    }

    agregarNodo(producto) {
        this.nodos[producto.id] = producto;
        if (!this.aristas[producto.id]) {
            this.aristas[producto.id] = {};
        }
    }

    agregarArista(id1, id2, peso = 1) {
        if (!this.aristas[id1]) this.aristas[id1] = {};
        if (!this.aristas[id2]) this.aristas[id2] = {};

        this.aristas[id1][id2] = peso;
        this.aristas[id2][id1] = peso; // Grafo no dirigido
    }

    /**
     * Obtener los vecinos de un producto (productos relacionados)
     */
    obtenerVecinos(id) {
        const vecinos = [];
        for (const vecinoId in this.aristas[id] || {}) {
            vecinos.push({
                producto: this.nodos[vecinoId],
                peso: this.aristas[id][vecinoId]
            });
        }
        // Ordenar por peso (similitud) descendente
        return vecinos.sort((a, b) => b.peso - a.peso);
    }


    bfs(idInicio) {
        const visitados = new Set();
        const cola = [idInicio];
        const resultado = [];

        while (cola.length > 0) {
            const actual = cola.shift();
            
            if (visitados.has(actual)) continue;
            visitados.add(actual);
            resultado.push(this.nodos[actual]);

            for (const vecino in this.aristas[actual] || {}) {
                if (!visitados.has(vecino)) {
                    cola.push(vecino);
                }
            }
        }

        return resultado;
    }

    /**
     * DFS - Buscar en profundidad
     * Recorrido recursivo del grafo
     */
    dfs(idInicio, visitados = new Set()) {
        visitados.add(idInicio);
        const resultado = [this.nodos[idInicio]];

        for (const vecino in this.aristas[idInicio] || {}) {
            if (!visitados.has(vecino)) {
                resultado.push(...this.dfs(vecino, visitados));
            }
        }

        return resultado;
    }

    /**
     * Dijkstra - Encontrar camino más corto
     * Útil para encontrar secuencia óptima de compras
     */
    dijkstra(idInicio) {
        const distancias = {};
        const visitados = new Set();
        const previos = {};

        // Inicializar distancias
        for (const id in this.nodos) {
            distancias[id] = Infinity;
            previos[id] = null;
        }
        distancias[idInicio] = 0;

        while (visitados.size < Object.keys(this.nodos).length) {
            let actual = null;
            let minDist = Infinity;

            for (const id in distancias) {
                if (!visitados.has(id) && distancias[id] < minDist) {
                    actual = id;
                    minDist = distancias[id];
                }
            }

            if (actual === null) break;
            visitados.add(actual);

            for (const vecino in this.aristas[actual] || {}) {
                const nuevaDist = distancias[actual] + (1 / this.aristas[actual][vecino]);
                if (nuevaDist < distancias[vecino]) {
                    distancias[vecino] = nuevaDist;
                    previos[vecino] = actual;
                }
            }
        }

        return { distancias, previos };
    }
}

/**
 * CONSTRUCTOR DE GRAFO - Crea un grafo de similitud entre productos
 */
class ConstructorGrafo {
    static construirGrafoPorSimilitud(productos) {
        const grafo = new Grafo();

        // Agregar todos los productos como nodos
        productos.forEach(p => grafo.agregarNodo(p));

        // Crear aristas basadas en similitud
        for (let i = 0; i < productos.length; i++) {
            for (let j = i + 1; j < productos.length; j++) {
                const peso = config.calcularSimilitudCompleta(productos[i], productos[j]);
                if (peso > config.UMBRAL_SIMILITUD) {
                    grafo.agregarArista(productos[i].id, productos[j].id, peso);
                }
            }
        }

        return grafo;
    }

    /**
     * Calcular similitud entre dos productos (LEGACY - ahora en graph-config.js)
     * Retorna valor entre 0 y 1
     */
    static calcularSimilitud(p1, p2) {
        // Usar la función mejorada del archivo de configuración
        return config.calcularSimilitudCompleta(p1, p2);
    }
}

/**
 * RECOMENDADOR - Motor de recomendaciones basado en grafo
 */
class Recomendador {
    constructor(grafo) {
        this.grafo = grafo;
    }

    /**
     * Obtener recomendaciones para un producto
     * Retorna productos similares ordenados por similitud
     */
    obtenerRecomendaciones(idProducto, cantidad = 5) {
        const vecinos = this.grafo.obtenerVecinos(idProducto);
        return vecinos
            .slice(0, cantidad)
            .map(v => ({ ...v.producto, similitud: v.peso }));
    }

    /**
     * Obtener recomendaciones variadas (con aleatoriedad)
     * Mezcla productos similares con otros complementarios
     */
    obtenerRecomendacionesVariadas(idProducto, cantidad = 5) {
        const vecinos = this.grafo.obtenerVecinos(idProducto);
        
        if (vecinos.length === 0) {
            // Si no hay vecinos, retornar productos aleatorios
            const todosLosProductos = Object.values(this.grafo.nodos)
                .filter(p => p.id !== idProducto);
            return this.mezclarArray(todosLosProductos).slice(0, cantidad);
        }
        
        // Obtener más productos de los necesarios para tener variedad
        const candidatos = vecinos.slice(0, cantidad * 2);
        
        // Mezclar con peso: los más similares tienen más probabilidad
        const seleccionados = [];
        const disponibles = [...candidatos];
        
        while (seleccionados.length < cantidad && disponibles.length > 0) {
            // Calcular probabilidades basadas en el peso
            const totalPeso = disponibles.reduce((sum, v) => sum + v.peso, 0);
            const random = Math.random() * totalPeso;
            
            let acumulado = 0;
            for (let i = 0; i < disponibles.length; i++) {
                acumulado += disponibles[i].peso;
                if (random <= acumulado) {
                    seleccionados.push({ ...disponibles[i].producto, similitud: disponibles[i].peso });
                    disponibles.splice(i, 1);
                    break;
                }
            }
        }
        
        return seleccionados;
    }

    /**
     * Método auxiliar para mezclar array (Fisher-Yates shuffle)
     */
    mezclarArray(array) {
        const resultado = [...array];
        for (let i = resultado.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [resultado[i], resultado[j]] = [resultado[j], resultado[i]];
        }
        return resultado;
    }

    /**
     * Obtener recomendaciones basadas en el historial de visualización
     */
    obtenerRecomendacionesDelHistorial(idProductos, cantidad = 5) {
        const similitudes = {};

        // Sumar similitudes de todos los productos del historial
        idProductos.forEach(id => {
            const vecinos = this.grafo.obtenerVecinos(id);
            vecinos.forEach(v => {
                if (!idProductos.includes(v.producto.id)) {
                    similitudes[v.producto.id] = (similitudes[v.producto.id] || 0) + v.peso;
                }
            });
        });

        // Ordenar por similitud total y retornar top N
        return Object.entries(similitudes)
            .sort((a, b) => b[1] - a[1])
            .slice(0, cantidad)
            .map(([id, peso]) => ({
                ...this.grafo.nodos[id],
                similitud: peso
            }));
    }

    /**
     * Encontrar complementos perfectos para un producto
     * (productos que suelen comprarse juntos)
     */
    encontrarComplementos(idProducto, cantidad = 3) {
        // Para esta versión simple, retornamos los vecinos más similares
        // En el futuro, esto podría basarse en datos de compras reales
        return this.obtenerRecomendaciones(idProducto, cantidad);
    }
}

module.exports = {
    Grafo,
    ConstructorGrafo,
    Recomendador
};
