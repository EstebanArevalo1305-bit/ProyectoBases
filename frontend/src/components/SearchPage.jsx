import { useEffect, useState } from "react";

export default function SearchPage({ onClose, onProductClick }) {
    const [productos, setProductos] = useState([]);
    const [productosFiltrados, setProductosFiltrados] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    
    // Filtros
    const [filtroCategoria, setFiltroCategoria] = useState("all");
    const [filtroColor, setFiltroColor] = useState("all");
    const [filtroPrecioMin, setFiltroPrecioMin] = useState(0);
    const [filtroPrecioMax, setFiltroPrecioMax] = useState(500000);
    
    const [categorias, setCategorias] = useState([]);
    const [colores, setColores] = useState([]);

    // Cargar todos los productos
    const cargarProductos = async () => {
        try {
            const res = await fetch("http://localhost:3000/productos");
            const data = await res.json();
            setProductos(data);
            
            // Extraer categorías y colores únicos
            const cats = [...new Set(data.map(p => p.category).filter(Boolean))];
            setCategorias(cats);
            
            const cols = [...new Set(data.map(p => p.color || p.features_json ? JSON.parse(p.features_json).color : "").filter(Boolean))];
            setColores(cols);
        } catch (error) {
            console.error("Error cargando productos:", error);
        }
    };

    // Filtrar productos
    useEffect(() => {
        let filtrados = productos.filter(p => {
            const coincideBusqueda = p.name.toLowerCase().includes(busqueda.toLowerCase());
            const coincideCategoria = filtroCategoria === "all" || p.category === filtroCategoria;
            const coincideColor = filtroColor === "all" || (p.color === filtroColor || (p.features_json && JSON.parse(p.features_json).color === filtroColor));
            const coincidePrecio = p.price >= filtroPrecioMin && p.price <= filtroPrecioMax;
            
            return coincideBusqueda && coincideCategoria && coincideColor && coincidePrecio;
        });
        
        setProductosFiltrados(filtrados);
    }, [busqueda, filtroCategoria, filtroColor, filtroPrecioMin, filtroPrecioMax, productos]);

    useEffect(() => {
        cargarProductos();
    }, []);

    const handleProductClick = (id) => {
        onProductClick && onProductClick(id);
        onClose();
    };

    return (
        <div className="search-page-overlay">
            <div className="search-page">
                <div className="search-page-header">
                    <h1>Buscar Productos</h1>
                    <button className="close-search-btn" onClick={onClose} aria-label="cerrar búsqueda">
                        ✕
                    </button>
                </div>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Buscar por nombre..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="search-page-input"
                        autoFocus
                    />
                </div>

                <div className="search-filters">
                    <div className="filter-group">
                        <label>Categoría</label>
                        <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)} className="filter-select">
                            <option value="all">Todas</option>
                            {categorias.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Color</label>
                        <select value={filtroColor} onChange={(e) => setFiltroColor(e.target.value)} className="filter-select">
                            <option value="all">Todos</option>
                            {colores.map(color => (
                                <option key={color} value={color}>{color}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Precio Mínimo</label>
                        <input
                            type="number"
                            min="0"
                            value={filtroPrecioMin}
                            onChange={(e) => setFiltroPrecioMin(Number(e.target.value))}
                            className="filter-input"
                        />
                    </div>

                    <div className="filter-group">
                        <label>Precio Máximo</label>
                        <input
                            type="number"
                            max="500000"
                            value={filtroPrecioMax}
                            onChange={(e) => setFiltroPrecioMax(Number(e.target.value))}
                            className="filter-input"
                        />
                    </div>
                </div>

                <div className="search-results">
                    <h2>Resultados ({productosFiltrados.length})</h2>
                    
                    {productosFiltrados.length === 0 ? (
                        <p className="no-results">No se encontraron productos que coincidan con los filtros.</p>
                    ) : (
                        <div className="search-grid">
                            {productosFiltrados.map((p) => (
                                <button
                                    key={p.id}
                                    className="search-product-card"
                                    onClick={() => handleProductClick(p.id)}
                                >
                                    <img
                                        src={p.image || "https://via.placeholder.com/200"}
                                        alt={p.name || "producto"}
                                        className="search-product-image"
                                    />
                                    <h3>{p.name}</h3>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
