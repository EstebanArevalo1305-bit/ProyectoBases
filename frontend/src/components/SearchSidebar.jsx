import { useState, useEffect, useImperativeHandle, forwardRef } from "react";

const API = "http://localhost:3000";

// Todos los colores disponibles (igual que en PublicarPrenda)
const TODOS_COLORES = [
  { nombre: "Blanco",   valor: "#FFFFFF" },
  { nombre: "Negro",    valor: "#000000" },
  { nombre: "Gris",     valor: "#808080" },
  { nombre: "Azul",     valor: "#0066CC" },
  { nombre: "Celeste",  valor: "#87CEEB" },
  { nombre: "Rojo",     valor: "#CC0000" },
  { nombre: "Verde",    valor: "#008000" },
  { nombre: "Amarillo", valor: "#FFD700" },
  { nombre: "Naranja",  valor: "#FF8C00" },
  { nombre: "Rosa",     valor: "#FF69B4" },
  { nombre: "Morado",   valor: "#800080" },
  { nombre: "Marron",   valor: "#8B4513" },
  { nombre: "Beige",    valor: "#F5F5DC" },
  { nombre: "Camel",    valor: "#C19A6B" },
];

const TALLAS = ["XS", "S", "M", "L", "XL", "XXL"];

const SearchSidebar = forwardRef(function SearchSidebar({ open, onClose, onSearch }, ref) {
  const [closing, setClosing]                 = useState(false);
  const [searchTerm, setSearchTerm]           = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors]   = useState([]);
  const [selectedTallas, setSelectedTallas]   = useState([]);
  const [precioMax, setPrecioMax]             = useState(500000);
  const [sortBy, setSortBy]                   = useState("");

  // Categorías dinámicas desde el backend
  const [categorias, setCategorias]           = useState([]);
  const [loadingCats, setLoadingCats]         = useState(false);

  // Cargar categorías al abrir
  useEffect(() => {
    if (open && categorias.length === 0) {
      setLoadingCats(true);
      fetch(`${API}/categorias`)
        .then(r => r.json())
        .then(data => setCategorias(Array.isArray(data) ? data : []))
        .catch(() => setCategorias([]))
        .finally(() => setLoadingCats(false));
    }
  }, [open]);

  useImperativeHandle(ref, () => ({
    closeWithAnimation() {
      setClosing(true);
      setTimeout(() => { setClosing(false); onClose?.(); }, 300);
    },
  }));

  const handleCloseClick = () => {
    setClosing(true);
    setTimeout(() => { setClosing(false); onClose?.(); }, 300);
  };

  const toggle = (setter, value) =>
    setter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);

  const handleSearch = () => {
    onSearch?.({ nombre: searchTerm, categorias: selectedCategories, colores: selectedColors, tallas: selectedTallas, precioMax, sortBy });
    handleCloseClick();
  };

  const handleReset = () => {
    setSearchTerm("");
    setSelectedCategories([]);
    setSelectedColors([]);
    setSelectedTallas([]);
    setPrecioMax(500000);
    setSortBy("");
  };

  const totalFiltros = selectedCategories.length + selectedColors.length + selectedTallas.length + (sortBy ? 1 : 0);

  return (
    <>
      {open && <div className="right-sidebar-overlay" onClick={handleCloseClick} />}

      <div className={`right-sidebar search-sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
        <div className="right-sidebar-inner">

          {/* Header */}
          <div className="right-sidebar-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <h2 style={{ margin: 0 }}>Buscar</h2>
              {totalFiltros > 0 && (
                <span style={{
                  background: "#b06a36", color: "#fff", borderRadius: "50%",
                  width: 20, height: 20, fontSize: "0.75rem", fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {totalFiltros}
                </span>
              )}
            </div>
            <button className="close-sidebar-btn" onClick={handleCloseClick} aria-label="cerrar búsqueda">✕</button>
          </div>

          <div className="right-sidebar-content">

            {/* Nombre */}
            <div className="search-field">
              <label htmlFor="search-input">Nombre del producto</label>
              <input
                id="search-input"
                type="text"
                placeholder="Ej: Camiseta polo"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                className="sidebar-input"
              />
            </div>

            {/* Categorías */}
            <div className="filter-section">
              <h3>Categorías {loadingCats && <span style={{ fontSize: "0.8rem", fontWeight: 400 }}>cargando...</span>}</h3>
              {!loadingCats && categorias.length === 0 ? (
                <p style={{ color: "#aaa", fontSize: "0.85rem", margin: 0 }}>No hay categorías disponibles</p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {categorias.map(cat => {
                    const nombre = cat.nombre || cat.nombre_categoria;
                    const selected = selectedCategories.includes(nombre);
                    return (
                      <button
                        key={cat.id_categoria}
                        onClick={() => toggle(setSelectedCategories, nombre)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 20,
                          border: `1px solid ${selected ? "#b06a36" : "rgba(176,106,54,0.3)"}`,
                          background: selected ? "#b06a36" : "rgba(255,255,255,0.7)",
                          color: selected ? "#fff" : "#b06a36",
                          fontSize: "0.85rem",
                          fontWeight: 500,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          transition: "all 0.15s",
                        }}
                      >
                        {nombre}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Colores */}
            <div className="filter-section">
              <h3>Color</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {TODOS_COLORES.map(c => {
                  const selected = selectedColors.includes(c.nombre);
                  const esBlanco = c.valor === "#FFFFFF";
                  return (
                    <button
                      key={c.nombre}
                      onClick={() => toggle(setSelectedColors, c.nombre)}
                      title={c.nombre}
                      style={{
                        width: 30, height: 30,
                        borderRadius: "50%",
                        background: c.valor,
                        border: selected
                          ? "3px solid #b06a36"
                          : esBlanco
                            ? "2px solid rgba(176,106,54,0.3)"
                            : "2px solid transparent",
                        cursor: "pointer",
                        boxShadow: selected ? "0 0 0 2px #faf4c4, 0 0 0 4px #b06a36" : "0 1px 4px rgba(0,0,0,0.15)",
                        transition: "all 0.15s",
                        flexShrink: 0,
                      }}
                    />
                  );
                })}
              </div>
              {selectedColors.length > 0 && (
                <p style={{ margin: "8px 0 0", fontSize: "0.8rem", color: "#b06a36" }}>
                  {selectedColors.join(", ")}
                </p>
              )}
            </div>

            {/* Tallas */}
            <div className="filter-section">
              <h3>Talla</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {TALLAS.map(t => {
                  const selected = selectedTallas.includes(t);
                  return (
                    <button
                      key={t}
                      onClick={() => toggle(setSelectedTallas, t)}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 8,
                        border: `1px solid ${selected ? "#b06a36" : "rgba(176,106,54,0.3)"}`,
                        background: selected ? "#b06a36" : "rgba(255,255,255,0.7)",
                        color: selected ? "#fff" : "#b06a36",
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        transition: "all 0.15s",
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Precio máximo */}
            <div className="filter-section">
              <h3>Precio máximo</h3>
              <input
                type="range"
                min="10000"
                max="500000"
                step="10000"
                value={precioMax}
                onChange={e => setPrecioMax(Number(e.target.value))}
                className="price-slider"
              />
              <div className="price-display">${precioMax.toLocaleString("es-CO")}</div>
            </div>

            {/* Ordenar */}
            <div className="filter-section">
              <h3>Ordenar por</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[
                  { val: "",           label: "Sin orden"              },
                  { val: "price-asc",  label: "Precio: Menor a Mayor"  },
                  { val: "price-desc", label: "Precio: Mayor a Menor"  },
                ].map(opt => (
                  <label key={opt.val} className="checkbox-label">
                    <input
                      type="radio"
                      name="sortBy"
                      value={opt.val}
                      checked={sortBy === opt.val}
                      onChange={() => setSortBy(opt.val)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="right-sidebar-actions">
            <button className="btn-reset" onClick={handleReset}>
              Limpiar {totalFiltros > 0 && `(${totalFiltros})`}
            </button>
            <button className="btn-search" onClick={handleSearch}>Buscar</button>
          </div>

        </div>
      </div>
    </>
  );
});

export default SearchSidebar;