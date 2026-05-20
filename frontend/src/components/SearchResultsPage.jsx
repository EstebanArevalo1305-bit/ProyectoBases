import { useEffect, useState } from "react";

function bubbleSort(arr, ascendente = true) {
    const n = arr.length;
    
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            const debeIntercambiar = ascendente 
                ? arr[j].price > arr[j + 1].price 
                : arr[j].price < arr[j + 1].price;
            
            if (debeIntercambiar) {
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}

export default function SearchResultsPage({ criterios, onProductClick, onClose }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const buscarProductos = async () => {
            try {
                const res = await fetch("http://localhost:3000/productos");
                const todosProductos = await res.json();

                // Filtrar según criterios
                const filtrados = todosProductos.filter(p => {
                    const coincideNombre = !criterios.nombre || 
                        p.name.toLowerCase().includes(criterios.nombre.toLowerCase());

                    const coincideCategoria = criterios.categorias.length === 0 || 
                        criterios.categorias.includes(p.category);

                    const features = p.features_json ? JSON.parse(p.features_json) : {};
                    const colorProducto = features.color || "";
                    const coincideColor = criterios.colores.length === 0 ||
                        criterios.colores.some(c => colorProducto.toLowerCase().includes(c.toLowerCase()));

                    const coincidePrecio = p.price <= criterios.precioMax;

                    return coincideNombre && coincideCategoria && coincideColor && coincidePrecio;
                });

                // Aplicar ordenamiento con Bubble Sort si se especificó
                if (criterios.sortBy === "price-asc") {
                    bubbleSort(filtrados, true); // ascendente
                } else if (criterios.sortBy === "price-desc") {
                    bubbleSort(filtrados, false); // descendente
                }

                setProductos(filtrados);
                setCargando(false);
            } catch (error) {
                console.error("Error cargando productos:", error);
                setCargando(false);
            }
        };

        buscarProductos();
    }, [criterios]);

    if (cargando) {
        return (
            <div className="search-results-page">
                <div className="results-header">
                    <div style={{ width: '100px' }}></div>
                    <h1>Cargando resultados...</h1>
                </div>
            </div>
        );
    }

    return (
        <div className="search-results-page">
            <div className="results-header">
                <div style={{ width: '100px' }}></div>
                <h1>Resultados de búsqueda</h1>
                <p className="results-count">{productos.length} producto{productos.length !== 1 ? 's' : ''} encontrado{productos.length !== 1 ? 's' : ''}</p>
            </div>

            {productos.length === 0 ? (
                <div className="no-results">
                    <p>No se encontraron productos con los filtros seleccionados.</p>
                    <button className="btn-primary" onClick={onClose}>Volver a buscar</button>
                </div>
            ) : (
                <div className="results-grid">
                    {productos.map((p) => (
                        <button
                            key={p.id}
                            className="result-card"
                            onClick={() => onProductClick(p.id)}
                        >
                            <img
                                src={p.image || "https://via.placeholder.com/200"}
                                alt={p.name}
                                className="result-image"
                            />
                            <h3>{p.name}</h3>
                            <p className="result-price">${p.price.toLocaleString('es-CO')}</p>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
