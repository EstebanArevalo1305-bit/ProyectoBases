import { useEffect, useState } from "react";

export default function ProductList({ selectedCategory = "all", onProductClick }) {
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const cargarProductos = async () => {
        try {
            const res = await fetch("http://localhost:3000/productos");
            const data = await res.json();
            setProductos(data);
        } catch (err) {
            console.error("Error cargando productos:", err);
        }
    };

    const buscarProducto = async (texto) => {
        if (texto.trim() === "") { cargarProductos(); return; }
        try {
            const res = await fetch(`http://localhost:3000/buscar?q=${encodeURIComponent(texto)}`);
            const data = await res.json();
            setProductos(Array.isArray(data) ? data : [data]);
        } catch (err) {
            console.error("Error buscando:", err);
        }
    };

    useEffect(() => { cargarProductos(); }, []);

    const productosFiltrados = productos.filter((p) => {
        if (!selectedCategory || selectedCategory === "all") return true;
        // Compara nombre_categoria exacto (ej: "Camisetas", "Pantalones")
        return p.nombre_categoria === selectedCategory;
    });

    return (
        <div className="product-list">
            <h1>Catálogo de Productos</h1>

            <input
                type="text"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => {
                    setBusqueda(e.target.value);
                    buscarProducto(e.target.value);
                }}
                className="search-input"
            />

            <div className="products-grid">
                {productosFiltrados.map((p) => (
                    <div
                        key={p.id_ropa}
                        className="product-card"
                        onClick={() => onProductClick && onProductClick(p.id_ropa)}
                        style={{ cursor: 'pointer' }}
                    >
                        <img
                            src={p.image || "https://via.placeholder.com/150"}
                            alt={p.nombre || "producto"}
                            className="product-image"
                        />
                        <h3>{p.nombre}</h3>
                        <p>{p.nombre_categoria}</p>
                        <strong>${p.precio?.toLocaleString('es-CO')}</strong>
                    </div>
                ))}
            </div>
        </div>
    );
}
