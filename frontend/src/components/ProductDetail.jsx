import { useEffect, useState } from "react";

export default function ProductDetail({ productId, onClose }) {
    const [producto, setProducto] = useState(null);
    const [recomendaciones, setRecomendaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [cantidad, setCantidad] = useState(1);
    const [agregando, setAgregando] = useState(false);

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const resProducto = await fetch(`http://localhost:3000/productos/${productId}`);
                if (!resProducto.ok) throw new Error("Producto no encontrado");
                const dataProducto = await resProducto.json();
                setProducto(dataProducto);

                const resRecomendaciones = await fetch(`http://localhost:3000/productos/${productId}/recomendaciones?cantidad=4`);
                if (resRecomendaciones.ok) {
                    const dataRecomendaciones = await resRecomendaciones.json();
                    setRecomendaciones(dataRecomendaciones);
                }

                setCargando(false);
            } catch (err) {
                console.error("Error cargando producto:", err);
                setError(err.message);
                setCargando(false);
            }
        };

        if (productId) cargarDatos();
    }, [productId]);

    if (cargando) {
        return (
            <div className="product-detail-page">
                <p style={{ textAlign: 'center', padding: '40px' }}>Cargando producto...</p>
            </div>
        );
    }

    if (error || !producto) {
        return (
            <div className="product-detail-page">
                <p className="error-message" style={{ textAlign: 'center', padding: '40px' }}>
                    Error: {error || "Producto no encontrado"}
                </p>
            </div>
        );
    }

    const features = producto.features_json ? JSON.parse(producto.features_json) : {};

    /**
     * Agrega el producto al carrito de la BD y también lo sincroniza en
     * localStorage para que CartSidebar pueda mostrarlo visualmente.
     *
     * Flujo:
     *  1. Llama a POST /carrito/items → crea/actualiza el carrito en BD
     *  2. Guarda el id_carrito devuelto en localStorage
     *  3. Actualiza el array local del carrito (solo para mostrar en sidebar)
     */
    const handleAddToCart = async () => {
        const token = localStorage.getItem('token') || localStorage.getItem('admin_token');

        if (!token) {
            alert('Debes iniciar sesión para agregar productos al carrito.');
            return;
        }

        setAgregando(true);
        try {
            // Recuperar id_carrito activo si existe
            const id_carrito = localStorage.getItem('id_carrito')
                ? Number(localStorage.getItem('id_carrito'))
                : null;

            const res = await fetch('http://localhost:3000/carrito/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ id_ropa: producto.id_ropa || producto.id, id_carrito }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(`No se pudo agregar: ${data.error || 'Error desconocido'}`);
                return;
            }

            // Guardar el id_carrito para usarlo en el checkout
            if (data.id_carrito) {
                localStorage.setItem('id_carrito', data.id_carrito);
            }

            // Actualizar localStorage del carrito (para visualización en CartSidebar)
            const cartData = localStorage.getItem('cart');
            const cart = cartData ? JSON.parse(cartData) : [];
            const existingIndex = cart.findIndex(item => item.id === (producto.id_ropa || producto.id));

            if (existingIndex >= 0) {
                cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + cantidad;
            } else {
                cart.push({
                    id: producto.id_ropa || producto.id,
                    name: producto.name || producto.nombre,
                    price: producto.price || producto.precio,
                    image: producto.image,
                    quantity: cantidad,
                });
            }
            localStorage.setItem('cart', JSON.stringify(cart));

            alert(`✅ "${producto.name || producto.nombre}" agregado al carrito`);
            setCantidad(1);
        } catch (err) {
            console.error('Error agregando al carrito:', err);
            alert('Error al conectar con el servidor');
        } finally {
            setAgregando(false);
        }
    };

    const handleRecomendacionClick = (id) => {
        onClose();
        setTimeout(() => {
            const event = new CustomEvent('selectProduct', { detail: { productId: id } });
            window.dispatchEvent(event);
        }, 50);
    };

    return (
        <div className="product-detail-page">
            <div className="product-main-section">
                <div className="product-image-section">
                    <img
                        src={producto.image || "https://via.placeholder.com/500"}
                        alt={producto.name}
                        className="product-main-image"
                    />
                </div>

                <div className="product-info-section">
                    <h1 className="product-title">{producto.name}</h1>

                    <div className="product-specs-list">
                        <div className="spec-item">
                            <span className="spec-bullet">•</span>
                            <span className="spec-text">Categoría: {producto.category}</span>
                        </div>
                        {producto.color && (
                            <div className="spec-item">
                                <span className="spec-bullet">•</span>
                                <span className="spec-text">Color: {producto.color}</span>
                            </div>
                        )}
                        {producto.talla && (
                            <div className="spec-item">
                                <span className="spec-bullet">•</span>
                                <span className="spec-text">Talla: {producto.talla}</span>
                            </div>
                        )}
                        {features.tipo && (
                            <div className="spec-item">
                                <span className="spec-bullet">•</span>
                                <span className="spec-text">Estilo: {features.tipo}</span>
                            </div>
                        )}
                        <div className="spec-item">
                            <span className="spec-bullet">•</span>
                            <span className="spec-text">Precio: ${(producto.price || producto.precio || 0).toLocaleString('es-CO')}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-bullet">•</span>
                            <span className="spec-text" style={{ color: producto.stock > 0 ? '#4caf50' : '#f44336' }}>
                                {producto.stock > 0 ? 'Disponible' : 'Agotado'}
                            </span>
                        </div>
                    </div>

                    <div className="product-purchase-section">
                        {producto.stock > 0 ? (
                            <>
                                <div className="quantity-row">
                                    <span className="quantity-label">Cantidad:</span>
                                    <div className="quantity-controls-inline">
                                        <button
                                            className="qty-btn"
                                            onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                                            disabled={cantidad <= 1}
                                        >
                                            −
                                        </button>
                                        <span className="qty-display">{cantidad}</span>
                                        <button
                                            className="qty-btn"
                                            onClick={() => setCantidad(Math.min(producto.stock, cantidad + 1))}
                                            disabled={cantidad >= producto.stock}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    className="add-to-cart-btn"
                                    onClick={handleAddToCart}
                                    disabled={agregando}
                                >
                                    {agregando ? 'Agregando...' : 'Añadir al carrito'}
                                </button>
                            </>
                        ) : (
                            <div className="out-of-stock">
                                <p>❌ Producto agotado</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="recommendations-section">
                <h2 className="recommendations-title">Recomendaciones</h2>
                <div className="recommendations-grid">
                    {recomendaciones.map((rec) => (
                        <div
                            key={rec.id}
                            className="recommendation-card"
                            onClick={() => handleRecomendacionClick(rec.id)}
                        >
                            <img
                                src={rec.image || "https://via.placeholder.com/200"}
                                alt={rec.name}
                                className="recommendation-image"
                            />
                            <p className="recommendation-name">{rec.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
