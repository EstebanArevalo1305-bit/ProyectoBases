import { useState, useEffect, useImperativeHandle, forwardRef } from "react";

const UserSidebar = forwardRef(function UserSidebar({ open, onClose, onOpenAdminPanel }, ref) {
    const [closing, setClosing] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Cargar información del usuario (simulado por ahora)
        const loadUser = () => {
            // TODO: Obtener del backend/localStorage
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
            setLoading(false);
        };

        if (open) {
            loadUser();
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

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('admin_token');
        setUser(null);
        handleCloseClick();
        // Recargar la página para limpiar el estado
        setTimeout(() => window.location.reload(), 300);
    };

    const handleOpenAdminPanel = () => {
        onOpenAdminPanel && onOpenAdminPanel();
        handleCloseClick();
    };

    return (
        <>
            {open && (
                <div
                    className="right-sidebar-overlay"
                    onClick={handleCloseClick}
                />
            )}

            <div className={`right-sidebar user-sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
                <div className="right-sidebar-inner">
                    <div className="right-sidebar-header">
                        <h2>Usuario</h2>
                        <button
                            className="close-sidebar-btn"
                            onClick={handleCloseClick}
                            aria-label="cerrar usuario"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="right-sidebar-content">
                        {loading ? (
                            <p>Cargando...</p>
                        ) : user ? (
                            <>
                                {/* Información del usuario */}
                                <div className="user-info">
                                    <div className="user-avatar">
                                        {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <h3 className="user-name">{user.username || 'Usuario'}</h3>
                                    <p className="user-role">{user.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
                                </div>

                                {/* Opciones del usuario */}
                                <div className="user-options">
                                    {user.role === 'admin' && (
                                        <button className="user-option-btn admin-btn" onClick={handleOpenAdminPanel}>
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                            </svg>
                                            Panel de Administrador
                                        </button>
                                    )}
                                    
                                    <button className="user-option-btn logout-btn" onClick={handleLogout}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        Cerrar sesión
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="no-user">
                                <p style={{ marginBottom: '20px', textAlign: 'center' }}>No has iniciado sesión</p>
                                <button 
                                    className="admin-btn" 
                                    onClick={handleOpenAdminPanel}
                                    style={{ width: '100%' }}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    Iniciar Sesión
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
});

export default UserSidebar;
