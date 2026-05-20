import { useEffect, useState } from "react";

export default function ProductDetail({ productId, onClose }) {
    const [producto, setProducto] = useState(null);
    const [recomendaciones, setRecomendaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [cantidad, setCantidad] = useState(1);

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                // Cargar producto
                const resProducto = await fetch(`http://localhost:3000/productos/${productId}`);
                if (!resProducto.ok) throw new Error("Producto no encontrado");
                const dataProducto = await resProducto.json();
                setProducto(dataProducto);

                // Cargar recomendaciones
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

        if (productId) {
            cargarDatos();
        }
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

    const handleAddToCart = () => {
        // Obtener carrito actual
        const cartData = localStorage.getItem('cart');
        const cart = cartData ? JSON.parse(cartData) : [];

        // Verificar si el producto ya está en el carrito
        const existingItemIndex = cart.findIndex(item => item.id === producto.id);

        if (existingItemIndex >= 0) {
            // Si existe, sumar la cantidad
            cart[existingItemIndex].quantity += cantidad;
        } else {
            // Si no existe, agregar nuevo
            cart.push({
                id: producto.id,
                name: producto.name,
                price: producto.price,
                image: producto.image,
                quantity: cantidad
            });
        }

        // Guardar en localStorage
        localStorage.setItem('cart', JSON.stringify(cart));

        alert(`✅ Se agregaron ${cantidad} unidad(es) de "${producto.name}" al carrito`);
        setCantidad(1); // Resetear cantidad
    };

    const handleRecomendacionClick = (id) => {
        // Navegar al nuevo producto usando onClose para actualizar el estado
        onClose(); // Cerrar el producto actual
        // Esperar un momento para que se limpie el estado
        setTimeout(() => {
            // Ahora abrir el nuevo producto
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
                        {features.color && (
                            <div className="spec-item">
                                <span className="spec-bullet">•</span>
                                <span className="spec-text">Color: {features.color}</span>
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
                            <span className="spec-text">Precio: ${producto.price.toLocaleString('es-CO')}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-bullet">•</span>
                            <span className="spec-text" style={{ color: producto.stock > 0 ? '#4caf50' : '#f44336' }}>
                                Stock: {producto.stock} {producto.stock === 1 ? 'unidad' : 'unidades'}
                            </span>
                        </div>
                    </div>

                    <div className="product-purchase-section">{producto.stock > 0 ? (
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
                            >
                                Añadir al carrito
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
