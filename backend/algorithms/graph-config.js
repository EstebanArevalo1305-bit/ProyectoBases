// ============================================
// PESOS DE SIMILITUD GENERAL
// ============================================
const PESOS_SIMILITUD = {
    estilo: 0.6,     // 50% - Qué tanto importa que sean del mismo estilo (formal, casual, etc.)
    categoria: 0.2,  // 30% - Qué tanto importa que sean de la misma categoría
    color: 0.2       // 20% - Qué tanto importa que sean del mismo color
};

// ============================================
// UMBRAL DE CONEXIÓN
// ============================================
// Solo se crean conexiones si la similitud es mayor a este valor
const UMBRAL_SIMILITUD = 0.3; // Valor entre 0 y 1

// ============================================
// REGLAS DE COMPLEMENTOS
// ============================================
// Productos que van bien juntos aunque sean de diferente categoría
// Formato: { categoria1-categoria2: bonus }
const REGLAS_COMPLEMENTOS = {
    
    // Pantalones + Camisetas
    "Pantalones-Camisetas": 0.4,
    "Camisetas-Pantalones": 0.4,
    
    // Chaquetas + cualquier parte inferior
    "Chaquetas-Pantalones": 0.4,
    "Pantalones-Chaquetas": 0.4,
    
    // Sacos + Camisas (formal)
    "Sacos-Camisas": 0.5,
    "Camisas-Sacos": 0.5,
};

// ============================================
// COMBINACIONES DE COLORES
// ============================================
// Colores que combinan bien juntos
// Formato: { "color1-color2": bonus }
const COMBINACIONES_COLORES = {
    // Clásicos que van con todo
    "negro-blanco": 0.4,
    "blanco-negro": 0.4,
    "negro-gris": 0.3,
    "gris-negro": 0.3,
    "blanco-azul": 0.3,
    "azul-blanco": 0.3,
    
    // Combinaciones elegantes
    "negro-beige": 0.3,
    "beige-negro": 0.3,
    "blanco-café": 0.3,
    "café-blanco": 0.3,
    "gris-blanco": 0.3,
    "blanco-gris": 0.3,
    
    // Combinaciones de azules
    "azul-celeste": 0.2,
    "celeste-azul": 0.2,
    "azul oscuro-blanco": 0.3,
    "blanco-azul oscuro": 0.3,
    
    // Combinaciones tierra
    "café-beige": 0.3,
    "beige-café": 0.3,
    "camel-blanco": 0.3,
    "blanco-camel": 0.3,
    
    // Toques de color
    "negro-rojo": 0.2,
    "rojo-negro": 0.2,
    "blanco-rojo": 0.2,
    "rojo-blanco": 0.2,
};

// ============================================
// ESTILOS COMPATIBLES
// ============================================
// Estilos que van bien juntos (formal, casual, streetwear, etc.)
// Valores altos = muy compatibles, 0 o ausente = incompatibles
const ESTILOS_COMPATIBLES = {
    // Mismo estilo - muy compatibles
    "formal-formal": 0.5,
    "casual-casual": 0.5,
    "streetwear-streetwear": 0.5,
    
    // Casual puede ir con formal (smart casual)
    "casual-formal": 0.15,
    "formal-casual": 0.15,
    
    // Streetwear y formal NO son compatibles (no aparecen aquí = 0)
    // Streetwear y casual SÍ pueden combinarse
    "streetwear-casual": 0.2,
    "casual-streetwear": 0.2,
};

// ============================================
// FUNCIÓN PARA CALCULAR SIMILITUD COMPLETA
// ============================================
function calcularSimilitudCompleta(producto1, producto2) {
    let puntuacion = 0;
    
    // 1. Similitud por estilo (FACTOR PRINCIPAL - 50%)
    const features1 = producto1.features_json ? JSON.parse(producto1.features_json) : {};
    const features2 = producto2.features_json ? JSON.parse(producto2.features_json) : {};
    const tipo1 = features1.tipo || "";
    const tipo2 = features2.tipo || "";
    
    if (tipo1 && tipo2) {
        if (tipo1 === tipo2) {
            // Mismo estilo exacto
            puntuacion += PESOS_SIMILITUD.estilo;
        } else {
            // Estilos compatibles
            const clave = `${tipo1}-${tipo2}`;
            const bonus = ESTILOS_COMPATIBLES[clave] || 0;
            puntuacion += bonus;
        }
    }
    
    // 2. Similitud por categoría (30%)
    if (producto1.category === producto2.category) {
        puntuacion += PESOS_SIMILITUD.categoria;
    } else {
        // Revisar si son categorías complementarias
        const clave = `${producto1.category}-${producto2.category}`;
        const bonus = REGLAS_COMPLEMENTOS[clave] || 0;
        puntuacion += bonus;
    }
    
    // 3. Similitud por color (20%)
    const color1 = producto1.color || features1.color || "";
    const color2 = producto2.color || features2.color || "";
    
    if (color1 === color2 && color1) {
        // Mismo color
        puntuacion += PESOS_SIMILITUD.color;
    } else if (color1 && color2) {
        // Colores diferentes pero compatibles
        const clave = `${color1}-${color2}`;
        const bonus = COMBINACIONES_COLORES[clave] || 0;
        puntuacion += bonus;
    }
    
    return Math.min(puntuacion, 1); // Máximo 1
}

module.exports = {
    PESOS_SIMILITUD,
    UMBRAL_SIMILITUD,
    REGLAS_COMPLEMENTOS,
    COMBINACIONES_COLORES,
    ESTILOS_COMPATIBLES,
    calcularSimilitudCompleta
};
