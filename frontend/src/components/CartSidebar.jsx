import { useState, useEffect, useImperativeHandle, forwardRef } from "react";

const CartSidebar = forwardRef(function CartSidebar({ open, onClose }, ref) {
    const [closing, setClosing] = useState(false);
    const [cart, setCart] = useState([]);
    const [comprando, setComprando] = useState(false);

    // Cargar carrito desde localStorage
    useEffect(() => {
        if (open) {
            const cartData = localStorage.getItem('cart');
            setCart(cartData ? JSON.parse(cartData) : []);
        }
    }, [open]);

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

    const removeFromCart = (productId) => {
        const newCart = cart.filter(item => item.id !== productId);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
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
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const handleComprar = async () => {
        if (cart.length === 0) return;

        setComprando(true);

        try {
            const response = await fetch('http://localhost:3000/comprar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: cart })
            });

            const data = await response.json();

            if (response.ok) {
                alert('¡Compra realizada con éxito! 🎉\n\nGracias por tu compra.');
                setCart([]);
                localStorage.removeItem('cart');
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

    const handleVaciarCarrito = () => {
        if (window.confirm('¿Estás seguro de vaciar el carrito?')) {
            setCart([]);
            localStorage.removeItem('cart');
        }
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
                                                <p className="cart-item-price">${item.price.toLocaleString('es-CO')}</p>
                                                <div className="cart-item-quantity">
                                                    <button 
                                                        className="qty-btn-small"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    >
                                                        −
                                                    </button>
                                                    <span>{item.quantity}</span>
                                                    <button 
                                                        className="qty-btn-small"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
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
