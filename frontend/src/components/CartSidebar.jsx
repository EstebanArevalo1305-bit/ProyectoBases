import { useState, useEffect, useImperativeHandle, forwardRef } from "react";

const CartSidebar = forwardRef(function CartSidebar({ open, onClose }, ref) {
    const [closing, setClosing] = useState(false);
    const [cart, setCart] = useState([]);
    const [comprando, setComprando] = useState(false);

    // Cargar carrito desde localStorage al abrir
    useEffect(() => {
        if (open) {
            const cartData = localStorage.getItem('cart');
            setCart(cartData ? JSON.parse(cartData) : []);
        }
    }, [open]);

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

    const removeFromCart = async (productId) => {
        // Eliminar de la BD si hay carrito activo
        const token = localStorage.getItem('token') || localStorage.getItem('admin_token');
        const id_carrito = localStorage.getItem('id_carrito');
        if (token && id_carrito) {
            try {
                await fetch(`http://localhost:3000/carrito/items/${productId}?id_carrito=${id_carrito}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` },
                });
            } catch (err) {
                console.error('Error eliminando del carrito en BD:', err);
            }
        }
        // Actualizar estado local y localStorage
        const newCart = cart.filter(item => item.id !== productId);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        if (newCart.length === 0) localStorage.removeItem('id_carrito');
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) {
            removeFromCart(productId);
            return;
        }
        const newCart = cart.map(item =>
            item.id === productId ? { ...item, quantity: newQuantity } : item
        );
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
    };

    const getTotalPrice = () => {
        return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    };

    /**
     * Checkout:
     *  1. Verifica que el usuario esté logueado
     *  2. Si hay ítems que aún no están en la BD (puede pasar si se agregó
     *     sin sesión antes), los intenta agregar ahora
     *  3. Llama a POST /carrito/checkout con el id_carrito guardado
     */
    const handleComprar = async () => {
        if (cart.length === 0) return;

        const token = localStorage.getItem('token') || localStorage.getItem('admin_token');
        if (!token) {
            alert('Debes iniciar sesión para completar la compra.');
            return;
        }

        setComprando(true);
        try {
            let id_carrito = localStorage.getItem('id_carrito')
                ? Number(localStorage.getItem('id_carrito'))
                : null;

            // Si no hay id_carrito registrado, agregar todos los ítems a la BD ahora
            if (!id_carrito) {
                for (const item of cart) {
                    const r = await fetch('http://localhost:3000/carrito/items', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`,
                        },
                        body: JSON.stringify({ id_ropa: item.id, id_carrito }),
                    });
                    const d = await r.json();
                    if (r.ok && d.id_carrito) {
                        id_carrito = d.id_carrito;
                        localStorage.setItem('id_carrito', id_carrito);
                    } else if (!r.ok) {
                        // Si algún ítem falla (ej: prenda ya vendida), avisar y detener
                        alert(`No se pudo agregar "${item.name}": ${d.error || 'Error'}`);
                        setComprando(false);
                        return;
                    }
                }
            }

            if (!id_carrito) {
                alert('No se pudo crear el carrito. Intenta agregar los productos de nuevo.');
                setComprando(false);
                return;
            }

            // Hacer checkout
            const response = await fetch('http://localhost:3000/carrito/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ id_carrito }),
            });

            const data = await response.json();

            if (response.ok) {
                alert(`¡Compra realizada con éxito! 🎉\n\nTotal: $${data.total?.toLocaleString('es-CO')}`);
                // Limpiar carrito local
                setCart([]);
                localStorage.removeItem('cart');
                localStorage.removeItem('id_carrito');
                handleCloseClick();
            } else {
                alert(`Error: ${data.error || 'No se pudo completar la compra'}`);
            }
        } catch (error) {
            console.error('Error al procesar compra:', error);
            alert('Error al conectar con el servidor');
        } finally {
            setComprando(false);
        }
    };

    const handleVaciarCarrito = async () => {
        if (!window.confirm('¿Estás seguro de vaciar el carrito?')) return;

        // Eliminar cada ítem de la BD
        for (const item of cart) {
            await removeFromCart(item.id).catch(() => {});
        }
        setCart([]);
        localStorage.removeItem('cart');
        localStorage.removeItem('id_carrito');
    };

    return (
        <>
            {open && (
                <div
                    className="right-sidebar-overlay"
                    onClick={handleCloseClick}
                />
            )}

            <div className={`right-sidebar cart-sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
                <div className="right-sidebar-inner">
                    <div className="right-sidebar-header">
                        <h2>Carrito de Compras</h2>
                        <button
                            className="close-sidebar-btn"
                            onClick={handleCloseClick}
                            aria-label="cerrar carrito"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="right-sidebar-content">
                        {cart.length === 0 ? (
                            <div className="empty-cart">
                                <p>Tu carrito está vacío</p>
                                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M6 6h15l-1.5 9h-12L6 6z" stroke="#b06a36" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                                    <circle cx="10" cy="20" r="1" fill="#b06a36"/>
                                    <circle cx="18" cy="20" r="1" fill="#b06a36"/>
                                </svg>
                            </div>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cart.map((item) => (
                                        <div key={item.id} className="cart-item">
                                            <img
                                                src={item.image || "https://via.placeholder.com/80"}
                                                alt={item.name}
                                                className="cart-item-image"
                                            />
                                            <div className="cart-item-info">
                                                <h4>{item.name}</h4>
                                                <p className="cart-item-price">${(item.price || 0).toLocaleString('es-CO')}</p>
                                                <div className="cart-item-quantity">
                                                    <button
                                                        className="qty-btn-small"
                                                        onClick={() => updateQuantity(item.id, (item.quantity || 1) - 1)}
                                                    >
                                                        −
                                                    </button>
                                                    <span>{item.quantity || 1}</span>
                                                    <button
                                                        className="qty-btn-small"
                                                        onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                            <button
                                                className="remove-item-btn"
                                                onClick={() => removeFromCart(item.id)}
                                                aria-label="Eliminar producto"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-summary">
                                    <div className="cart-total">
                                        <span>Total:</span>
                                        <span className="total-amount">${getTotalPrice().toLocaleString('es-CO')}</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="right-sidebar-actions">
                        {cart.length > 0 && (
                            <>
                                <button
                                    className="btn-reset"
                                    onClick={handleVaciarCarrito}
                                    disabled={comprando}
                                >
                                    Vaciar Carrito
                                </button>
                                <button
                                    className="btn-search"
                                    onClick={handleComprar}
                                    disabled={comprando}
                                >
                                    {comprando ? 'Procesando...' : 'Comprar'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
});

export default CartSidebar;
