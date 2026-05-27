import { useState, useEffect, useImperativeHandle, forwardRef } from "react";
import PublicarPrenda from "./PublicarPrenda";

const API = "http://localhost:3000";

const UserSidebar = forwardRef(function UserSidebar({ open, onClose, onOpenAdminPanel }, ref) {
    const [closing, setClosing]       = useState(false);
    const [user, setUser]             = useState(null);
    const [loading, setLoading]       = useState(true);
    const [showPublicar, setShowPublicar] = useState(false);
    const [misPrendas, setMisPrendas] = useState([]);
    const [loadingPrendas, setLoadingPrendas] = useState(false);
    const [vistaActiva, setVistaActiva] = useState("opciones"); // "opciones" | "prendas"

    useEffect(() => {
        if (open) {
            const storedUser = localStorage.getItem("user");
            if (storedUser) setUser(JSON.parse(storedUser));
            setLoading(false);
        }
    }, [open]);

    // Cargar prendas cuando cambia a vista "prendas"
    useEffect(() => {
        if (vistaActiva === "prendas") cargarMisPrendas();
    }, [vistaActiva]);

    async function cargarMisPrendas() {
        setLoadingPrendas(true);
        try {
            const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
            const res = await fetch(`${API}/ropa/mias`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setMisPrendas(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Error cargando prendas:", err);
            setMisPrendas([]);
        } finally {
            setLoadingPrendas(false);
        }
    }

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

    const handleLogout = () => {
        ["user", "admin_token", "token", "id_carrito", "cart"].forEach(k => localStorage.removeItem(k));
        setUser(null);
        handleCloseClick();
        setTimeout(() => window.location.reload(), 300);
    };

    const handleOpenAdminPanel = () => {
        onOpenAdminPanel?.();
        handleCloseClick();
    };

    const handlePublicarSuccess = () => {
        // Si estaba viendo sus prendas, recargar
        if (vistaActiva === "prendas") cargarMisPrendas();
    };

    return (
        <>
            {open && <div className="right-sidebar-overlay" onClick={handleCloseClick} />}

            <div className={`right-sidebar user-sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
                <div className="right-sidebar-inner">

                    {/* Header */}
                    <div className="right-sidebar-header">
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {vistaActiva === "prendas" && (
                                <button
                                    onClick={() => setVistaActiva("opciones")}
                                    style={{
                                        background: "transparent", border: "none",
                                        color: "#b06a36", cursor: "pointer", fontSize: "1.1rem",
                                        padding: "2px 6px", borderRadius: 6,
                                        lineHeight: 1,
                                    }}
                                    aria-label="volver"
                                >
                                    ←
                                </button>
                            )}
                            <h2 style={{ margin: 0 }}>
                                {vistaActiva === "prendas" ? "Mis Prendas" : "Usuario"}
                            </h2>
                        </div>
                        <button className="close-sidebar-btn" onClick={handleCloseClick} aria-label="cerrar">✕</button>
                    </div>

                    <div className="right-sidebar-content">
                        {loading ? (
                            <p style={{ color: "#b06a36", textAlign: "center", paddingTop: 20 }}>Cargando...</p>
                        ) : user ? (
                            <>
                                {/* ── Vista: Opciones ── */}
                                {vistaActiva === "opciones" && (
                                    <>
                                        <div className="user-info">
                                            <div className="user-avatar">
                                                {(user.nombre || user.username || "U").charAt(0).toUpperCase()}
                                            </div>
                                            <h3 className="user-name">
                                                {user.nombre ? `${user.nombre} ${user.apellido || ""}`.trim() : (user.username || "Usuario")}
                                            </h3>
                                            <p className="user-role">
                                                {user.role === "Administrador" ? "Administrador" : "Usuario"}
                                            </p>
                                        </div>

                                        <div className="user-options">
                                            {/* Publicar Prenda */}
                                            <button className="user-option-btn publicar-btn" onClick={() => setShowPublicar(true)}>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                                Publicar Prenda
                                            </button>

                                            {/* Mis Prendas */}
                                            <button
                                                className="user-option-btn"
                                                onClick={() => setVistaActiva("prendas")}
                                                style={{
                                                    display: "flex", alignItems: "center", gap: 10,
                                                    width: "100%", padding: "14px 16px",
                                                    border: "1px solid rgba(176,106,54,0.3)",
                                                    borderRadius: 8, background: "rgba(176,106,54,0.07)",
                                                    color: "#b06a36", fontWeight: 600, fontSize: "0.95rem",
                                                    cursor: "pointer", fontFamily: "inherit",
                                                    transition: "all 0.2s",
                                                }}
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                                    <path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                                </svg>
                                                Mis Prendas
                                            </button>

                                            {/* Panel Admin */}
                                            {user.role === "Administrador" && (
                                                <button className="user-option-btn admin-btn" onClick={handleOpenAdminPanel}>
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                                        <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                        <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                        <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                        <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                                                    </svg>
                                                    Panel de Administrador
                                                </button>
                                            )}

                                            {/* Cerrar sesión */}
                                            <button className="user-option-btn logout-btn" onClick={handleLogout}>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                    <path d="M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                                Cerrar sesión
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* ── Vista: Mis Prendas ── */}
                                {vistaActiva === "prendas" && (
                                    <div style={{ paddingTop: 8 }}>
                                        {loadingPrendas ? (
                                            <p style={{ color: "#b06a36", textAlign: "center", paddingTop: 20 }}>
                                                Cargando prendas...
                                            </p>
                                        ) : misPrendas.length === 0 ? (
                                            <div style={{ textAlign: "center", padding: "40px 16px" }}>
                                                <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>👕</div>
                                                <p style={{ color: "#b06a36", fontWeight: 600, margin: "0 0 6px" }}>
                                                    Aún no has publicado prendas
                                                </p>
                                                <p style={{ color: "#aaa", fontSize: "0.875rem", margin: "0 0 20px" }}>
                                                    ¡Publica tu primera prenda ahora!
                                                </p>
                                                <button
                                                    onClick={() => setShowPublicar(true)}
                                                    style={{
                                                        background: "#b06a36", color: "#fff", border: "none",
                                                        padding: "10px 20px", borderRadius: 8, fontWeight: 600,
                                                        fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit",
                                                    }}
                                                >
                                                    Publicar Prenda
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                                {misPrendas.map(p => (
                                                    <div key={p.id_ropa} style={{
                                                        display: "flex", gap: 12, alignItems: "center",
                                                        background: "rgba(255,255,255,0.7)",
                                                        borderRadius: 10, padding: 10,
                                                        border: "1px solid rgba(176,106,54,0.15)",
                                                    }}>
                                                        <img
                                                            src={p.image || p.urlimagen}
                                                            alt={p.nombre}
                                                            style={{
                                                                width: 60, height: 60, objectFit: "cover",
                                                                borderRadius: 8, flexShrink: 0,
                                                                background: "#f0f0f0",
                                                            }}
                                                            onError={e => { e.target.src = "/images/products/camiseta-sencilla-blanca.jpg"; }}
                                                        />
                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                            <p style={{
                                                                margin: "0 0 3px", fontWeight: 600,
                                                                color: "#213547", fontSize: "0.9rem",
                                                                overflow: "hidden", textOverflow: "ellipsis",
                                                                whiteSpace: "nowrap",
                                                            }}>
                                                                {p.nombre}
                                                            </p>
                                                            <p style={{ margin: "0 0 4px", color: "#b06a36", fontSize: "0.85rem" }}>
                                                                ${Number(p.precio).toLocaleString("es-CO")}
                                                            </p>
                                                            <span style={{
                                                                display: "inline-block",
                                                                padding: "2px 8px", borderRadius: 10,
                                                                fontSize: "0.75rem", fontWeight: 600,
                                                                background: p.vendido
                                                                    ? "rgba(176,106,54,0.08)"
                                                                    : "rgba(176,106,54,0.18)",
                                                                color: "#b06a36",
                                                            }}>
                                                                {p.vendido ? "Vendida" : "Disponible"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        ) : (
                            /* ── Sin sesión ── */
                            <div className="no-user">
                                <p style={{ marginBottom: 20, textAlign: "center" }}>No has iniciado sesión</p>
                                <button className="admin-btn" onClick={handleOpenAdminPanel} style={{ width: "100%" }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                        <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"
                                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    Iniciar Sesión
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showPublicar && (
                <PublicarPrenda
                    onClose={() => setShowPublicar(false)}
                    onSuccess={handlePublicarSuccess}
                />
            )}
        </>
    );
});

export default UserSidebar;