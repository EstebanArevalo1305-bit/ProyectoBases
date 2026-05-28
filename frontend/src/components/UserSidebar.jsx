import {
  useState,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";

import PublicarPrenda from "./PublicarPrenda";

const API = "http://localhost:3000";

const UserSidebar = forwardRef(function UserSidebar(
  { open, onClose, onOpenAdminPanel },
  ref
) {
  const [closing, setClosing] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // opciones | prendas
  const [vistaActiva, setVistaActiva] = useState("opciones");

  // Modal publicar
  const [showPublicar, setShowPublicar] = useState(false);

  const [misPrendas, setMisPrendas] = useState([]);
  const [loadingPrendas, setLoadingPrendas] = useState(false);
  const [eliminando, setEliminando] = useState(null);

  useEffect(() => {
    if (open) {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      setLoading(false);
    }
  }, [open]);

  useEffect(() => {
    if (vistaActiva === "prendas") {
      cargarMisPrendas();
    }
  }, [vistaActiva]);

  async function cargarMisPrendas() {
    setLoadingPrendas(true);

    try {
      const token =
        localStorage.getItem("admin_token") ||
        localStorage.getItem("token");

      const res = await fetch(`${API}/ropa/mias`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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

  async function eliminarPrenda(id_ropa, nombre) {
    if (
      !confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)
    ) {
      return;
    }

    setEliminando(id_ropa);

    try {
      const token =
        localStorage.getItem("admin_token") ||
        localStorage.getItem("token");

      const res = await fetch(`${API}/ropa/${id_ropa}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Error al eliminar");
      }

      setMisPrendas((prev) =>
        prev.filter((p) => p.id_ropa !== id_ropa)
      );
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar la prenda.");
    } finally {
      setEliminando(null);
    }
  }

  useImperativeHandle(ref, () => ({
    closeWithAnimation() {
      setClosing(true);

      setTimeout(() => {
        setClosing(false);
        onClose?.();
      }, 300);
    },
  }));

  const handleCloseClick = () => {
    setClosing(true);

    setTimeout(() => {
      setClosing(false);
      onClose?.();
    }, 300);
  };

  const handleLogout = () => {
    [
      "user",
      "admin_token",
      "token",
      "id_carrito",
      "cart",
    ].forEach((k) => localStorage.removeItem(k));

    setUser(null);

    handleCloseClick();

    setTimeout(() => {
      window.location.reload();
    }, 300);
  };

  const handleOpenAdminPanel = () => {
    onOpenAdminPanel?.();
    handleCloseClick();
  };

  const handlePublicarSuccess = () => {
    cargarMisPrendas();
    setVistaActiva("prendas");
  };

  return (
    <>
      {open && (
        <div
          className="right-sidebar-overlay"
          onClick={handleCloseClick}
        />
      )}

      <div
        className={`right-sidebar user-sidebar ${
          open ? "open" : ""
        } ${closing ? "closing" : ""}`}
        aria-hidden={!open}
      >
        <div className="right-sidebar-inner">

          {/* HEADER */}
          <div className="right-sidebar-header">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {/* BOTÓN VOLVER */}
              {vistaActiva !== "opciones" && (
                <button
                  type="button"
                  onClick={() => setVistaActiva("opciones")}
                  style={{
                    background: "#b06a36",
                    border: "none",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    padding: "6px 12px",
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  ← Volver
                </button>
              )}

              <h2 style={{ margin: 0 }}>
                {vistaActiva === "opciones" && "Usuario"}
                {vistaActiva === "prendas" && "Mis Prendas"}
              </h2>
            </div>

            <button
              className="close-sidebar-btn"
              onClick={handleCloseClick}
              aria-label="cerrar"
            >
              ✕
            </button>
          </div>

          <div className="right-sidebar-content">

            {loading ? (
              <p
                style={{
                  color: "#b06a36",
                  textAlign: "center",
                  paddingTop: 20,
                }}
              >
                Cargando...
              </p>
            ) : user ? (
              <>
                {/* ========================= */}
                {/* OPCIONES */}
                {/* ========================= */}
                {vistaActiva === "opciones" && (
                  <>
                    <div className="user-info">
                      <div className="user-avatar">
                        {(user.nombre ||
                          user.username ||
                          "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <h3 className="user-name">
                        {user.nombre
                          ? `${user.nombre} ${
                              user.apellido || ""
                            }`.trim()
                          : user.username || "Usuario"}
                      </h3>

                      <p className="user-role">
                        {user.role === "Administrador"
                          ? "Administrador"
                          : "Usuario"}
                      </p>
                    </div>

                    <div className="user-options">

                      {/* PUBLICAR */}
                      <button
                        className="user-option-btn publicar-btn"
                        onClick={() => setShowPublicar(true)}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M12 5v14M5 12h14"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>

                        Publicar Prenda
                      </button>

                      {/* MIS PRENDAS */}
                      <button
                        className="user-option-btn"
                        onClick={() =>
                          setVistaActiva("prendas")
                        }
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M3 7h18M3 12h18M3 17h18"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>

                        Mis Prendas
                      </button>

                      {/* ADMIN */}
                      {user.role === "Administrador" && (
                        <button
                          className="user-option-btn admin-btn"
                          onClick={handleOpenAdminPanel}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <rect
                              x="3"
                              y="3"
                              width="7"
                              height="7"
                              rx="1"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                            <rect
                              x="14"
                              y="3"
                              width="7"
                              height="7"
                              rx="1"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                            <rect
                              x="3"
                              y="14"
                              width="7"
                              height="7"
                              rx="1"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                            <rect
                              x="14"
                              y="14"
                              width="7"
                              height="7"
                              rx="1"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                          </svg>

                          Panel de Administrador
                        </button>
                      )}

                      {/* LOGOUT */}
                      <button
                        className="user-option-btn logout-btn"
                        onClick={handleLogout}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M16 17l5-5-5-5M21 12H9"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>

                        Cerrar sesión
                      </button>
                    </div>
                  </>
                )}

                {/* ========================= */}
                {/* MIS PRENDAS */}
                {/* ========================= */}
                {vistaActiva === "prendas" && (
                  <div style={{ paddingTop: 8 }}>

                    <button
                      onClick={() =>
                        setVistaActiva("opciones")
                      }
                      style={{
                        marginBottom: 16,
                        background: "#b06a36",
                        color: "#fff",
                        border: "none",
                        padding: "8px 14px",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      ← Volver
                    </button>

                    {loadingPrendas ? (
                      <p
                        style={{
                          color: "#b06a36",
                          textAlign: "center",
                          paddingTop: 20,
                        }}
                      >
                        Cargando prendas...
                      </p>
                    ) : misPrendas.length === 0 ? (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "40px 16px",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "2.5rem",
                            marginBottom: 12,
                          }}
                        >
                          👕
                        </div>

                        <p
                          style={{
                            color: "#b06a36",
                            fontWeight: 600,
                          }}
                        >
                          Aún no has publicado prendas
                        </p>

                        <button
                          onClick={() =>
                            setShowPublicar(true)
                          }
                          style={{
                            background: "#b06a36",
                            color: "#fff",
                            border: "none",
                            padding: "10px 20px",
                            borderRadius: 8,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Publicar Prenda
                        </button>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                        }}
                      >
                        {misPrendas.map((p) => (
                          <div
                            key={p.id_ropa}
                            style={{
                              display: "flex",
                              gap: 12,
                              alignItems: "center",
                              background:
                                "rgba(255,255,255,0.7)",
                              borderRadius: 10,
                              padding: 10,
                              border:
                                "1px solid rgba(176,106,54,0.15)",
                            }}
                          >
                            <img
                              src={p.image || p.urlimagen}
                              alt={p.nombre}
                              style={{
                                width: 60,
                                height: 60,
                                objectFit: "cover",
                                borderRadius: 8,
                              }}
                            />

                            <div style={{ flex: 1 }}>
                              <p
                                style={{
                                  margin: 0,
                                  fontWeight: 600,
                                }}
                              >
                                {p.nombre}
                              </p>

                              <p
                                style={{
                                  margin: 0,
                                  color: "#b06a36",
                                }}
                              >
                                $
                                {Number(
                                  p.precio
                                ).toLocaleString("es-CO")}
                              </p>
                            </div>

                            {!p.vendido && (
                              <button
                                onClick={() =>
                                  eliminarPrenda(
                                    p.id_ropa,
                                    p.nombre
                                  )
                                }
                                disabled={
                                  eliminando === p.id_ropa
                                }
                              >
                                {eliminando === p.id_ropa
                                  ? "..."
                                  : "🗑"}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="no-user">
                <p
                  style={{
                    marginBottom: 20,
                    textAlign: "center",
                  }}
                >
                  No has iniciado sesión
                </p>

                <button
                  className="admin-btn"
                  onClick={handleOpenAdminPanel}
                  style={{ width: "100%" }}
                >
                  Iniciar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL PUBLICAR */}
      {showPublicar && (
        <PublicarPrenda
          onClose={() => setShowPublicar(false)}
          onSuccess={() => {
            setShowPublicar(false);
            handlePublicarSuccess();
          }}
        />
      )}
    </>
  );
});

export default UserSidebar;