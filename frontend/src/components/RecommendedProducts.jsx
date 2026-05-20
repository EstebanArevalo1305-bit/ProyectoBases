import { useEffect, useState } from "react";

export default function RecommendedProducts({ onProductClick }) {
    const [recomendados, setRecomendados] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Obtener productos recomendados (uno por categoría, aleatorio)
    const cargarRecomendados = async () => {
        try {
            const res = await fetch("http://localhost:3000/productos");
            const todosProductos = await res.json();

            // Agrupar productos por categoría
            const categorias = {};
            todosProductos.forEach((p) => {
                const cat = p.category || "Sin categoría";
                if (!categorias[cat]) {
                    categorias[cat] = [];
                }
                categorias[cat].push(p);
            });

            // Seleccionar un producto aleatorio de cada categoría (máximo 5)
            const productosRecomendados = Object.values(categorias)
                .slice(0, 5) // Tomar las primeras 5 categorías
                .map((productos) => {
                    const aleatorio = Math.floor(Math.random() * productos.length);
                    return productos[aleatorio];
                });

            setRecomendados(productosRecomendados);
            setCargando(false);
        } catch (error) {
            console.error("Error cargando productos recomendados:", error);
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarRecomendados();
    }, []);

    if (cargando) {
        return <div className="recomendados-section">Cargando productos recomendados...</div>;
    }

    return (
        <section className="recomendados-section">
            <h2>Productos Recomendados</h2>
            <div className="recomendados-grid">
                {recomendados.map((p) => (
                    <button
                        key={p.id}
                        className="recomendado-card"
                        onClick={() => onProductClick && onProductClick(p.id)}
                    >
                        <img
                            src={p.image || "https://via.placeholder.com/200"}
                            alt={p.name || "producto"}
                            className="recomendado-image"
                        />
                        <h3>{p.name}</h3>
                    </button>
                ))}
            </div>
        </section>
    );
}
