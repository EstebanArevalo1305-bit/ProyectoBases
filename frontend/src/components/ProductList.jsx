import { useEffect, useState } from "react";

export default function ProductList({ selectedCategory = "all" }) {
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    // Cargar todos los productos
    const cargarProductos = async () => {
        const res = await fetch("http://localhost:3000/productos");
        const data = await res.json();
        setProductos(data);
    };

    // Buscar productos
    const buscarProducto = async (texto) => {
        if (texto.trim() === "") {
            cargarProductos();
            return;
        }

        const res = await fetch(`http://localhost:3000/buscar?q=${texto}`);
        const data = await res.json();

        // si backend devuelve 1 resultado, conviértelo en array
        setProductos(Array.isArray(data) ? data : [data]);
    };

    useEffect(() => {
        cargarProductos();
    }, []);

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
                {productos
                  .filter((p) => {
                    if (!selectedCategory || selectedCategory === "all") return true;
                    return String(p.category || "").toLowerCase().includes(String(selectedCategory).toLowerCase());
                  })
                  .map((p) => (
                    <div key={p.id} className="product-card">
                        <img
                            src={p.image || "https://via.placeholder.com/150"}
                            alt={p.name || "producto"}
                            className="product-image"
                        />
                        <h3>{p.name}</h3>
                        <p>{p.category}</p>
                        <strong>${p.price}</strong>
                    </div>
                ))}
            </div>

        </div>
    );
}
