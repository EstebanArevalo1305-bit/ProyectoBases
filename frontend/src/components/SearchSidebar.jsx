import { useState, useEffect, useImperativeHandle, forwardRef } from "react";

const SearchSidebar = forwardRef(function SearchSidebar({ open, onClose, onSearch }, ref) {
    const [closing, setClosing] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedColors, setSelectedColors] = useState([]);
    const [precioMax, setPrecioMax] = useState(300000);
    const [sortBy, setSortBy] = useState("");

    const categorias = ["Camisetas", "Pantalones", "Camisas", "Chaquetas", "Sacos"];
    const estilos = ["casual", "formal", "streetwear"];
    const colores = ["blanco", "negro", "azul", "gris", "café", "beige", "celeste", "camel", "rojo"];

    // Cerrar con animación
    useImperativeHandle(ref, () => ({
        closeWithAnimation() {
            setClosing(true);
            setTimeout(() => {
                setClosing(false);
                onClose && onClose();
            }, 300);
        },
    }));

    const handleCloseClick = () => {
        setClosing(true);
        setTimeout(() => {
            setClosing(false);
            onClose && onClose();
        }, 300);
    };

    const toggleCategory = (cat) => {
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const toggleColor = (color) => {
        setSelectedColors(prev =>
            prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
        );
    };

    const handleSearch = () => {
        const criterios = {
            nombre: searchTerm,
            categorias: selectedCategories,
            colores: selectedColors,
            precioMax,
            sortBy
        };

        onSearch && onSearch(criterios);
        handleCloseClick();
    };

    const handleReset = () => {
        setSearchTerm("");
        setSelectedCategories([]);
        setSelectedColors([]);
        setPrecioMax(300000);
        setSortBy("");
    };

    return (
        <>
            {open && (
                <div
                    className="right-sidebar-overlay"
                    onClick={handleCloseClick}
                />
            )}

            <div className={`right-sidebar search-sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
                <div className="right-sidebar-inner">
                    <div className="right-sidebar-header">
                        <h2>Buscar Productos</h2>
                        <button
                            className="close-sidebar-btn"
                            onClick={handleCloseClick}
                            aria-label="cerrar búsqueda"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="right-sidebar-content">
                        {/* Búsqueda por nombre */}
                        <div className="search-field">
                            <label htmlFor="search-input">Nombre del Producto</label>
                            <input
                                id="search-input"
                                type="text"
                                placeholder="Ej: Camiseta polo"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="sidebar-input"
                            />
                        </div>

                        {/* Categorías */}
                        <div className="filter-section">
                            <h3>Categorías</h3>
                            <div className="checkbox-group">
                                {categorias.map(cat => (
                                    <label key={cat} className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(cat)}
                                            onChange={() => toggleCategory(cat)}
                                        />
                                        <span>{cat}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Colores */}
                        <div className="filter-section">
                            <h3>Colores</h3>
                            <div className="checkbox-group">
                                {colores.map(color => (
                                    <label key={color} className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={selectedColors.includes(color)}
                                            onChange={() => toggleColor(color)}
                                        />
                                        <span>{color}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Ordenamiento */}
                        <div className="filter-section">
                            <h3>Ordenar por</h3>
                            <div className="checkbox-group">
                                <label className="checkbox-label">
                                    <input
                                        type="radio"
                                        name="sortBy"
                                        value=""
                                        checked={sortBy === ""}
                                        onChange={() => setSortBy("")}
                                    />
                                    <span>Sin orden</span>
                                </label>
                                <label className="checkbox-label">
                                    <input
                                        type="radio"
                                        name="sortBy"
                                        value="price-asc"
                                        checked={sortBy === "price-asc"}
                                        onChange={() => setSortBy("price-asc")}
                                    />
                                    <span>Precio: Menor a Mayor</span>
                                </label>
                                <label className="checkbox-label">
                                    <input
                                        type="radio"
                                        name="sortBy"
                                        value="price-desc"
                                        checked={sortBy === "price-desc"}
                                        onChange={() => setSortBy("price-desc")}
                                    />
                                    <span>Precio: Mayor a Menor</span>
                                </label>
                            </div>
                        </div>

                        {/* Rango de Precio */}
                        <div className="filter-section">
                            <h3>Precio máximo</h3>
                            <input
                                type="range"
                                min="50000"
                                max="300000"
                                step="10000"
                                value={precioMax}
                                onChange={(e) => setPrecioMax(Number(e.target.value))}
                                className="price-slider"
                            />
                            <div className="price-display">
                                ${precioMax.toLocaleString('es-CO')}
                            </div>
                        </div>
                    </div>

                    <div className="right-sidebar-actions">
                        <button className="btn-reset" onClick={handleReset}>
                            Limpiar
                        </button>
                        <button className="btn-search" onClick={handleSearch}>
                            Buscar
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
});

export default SearchSidebar;
