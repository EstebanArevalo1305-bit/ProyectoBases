import { useEffect, useState } from "react";

// ─── Utilidades ───────────────────────────────────────────────
const API = "http://localhost:3000";
const getToken = () => localStorage.getItem("admin_token") || localStorage.getItem("token");

async function apiFetch(path, opts = {}) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error desconocido");
  return data;
}

// ─── Estilos inline compartidos ───────────────────────────────
const S = {
  page: {
    minHeight: "calc(100vh - 60px)",
    background: "#faf4c4",
    color: "#b06a36",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 32px",
    borderBottom: "2px solid rgba(176,106,54,0.15)",
    background: "rgba(255,255,255,0.4)",
    gap: 16,
  },
  headerTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#b06a36",
    flex: 1,
    textAlign: "center",
  },
  card: {
    background: "rgba(255,255,255,0.7)",
    borderRadius: 12,
    padding: "28px 24px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 8,
    border: "1px solid rgba(176,106,54,0.3)",
    fontSize: "0.95rem",
    color: "#213547",
    background: "#fff",
    fontFamily: "inherit",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
    marginBottom: 14,
  },
  label: {
    display: "block",
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#b06a36",
    marginBottom: 5,
  },
  btnPrimary: {
    background: "#b06a36",
    color: "#fff",
    border: "none",
    padding: "11px 20px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: "0.95rem",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "background 0.2s, transform 0.1s",
  },
  btnOutline: {
    background: "transparent",
    color: "#b06a36",
    border: "1px solid rgba(176,106,54,0.4)",
    padding: "9px 18px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: "0.9rem",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "background 0.2s",
  },
  btnDanger: {
    background: "rgba(176,106,54,0.1)",
    color: "#b06a36",
    border: "1px solid rgba(176,106,54,0.3)",
    padding: "7px 14px",
    borderRadius: 7,
    fontWeight: 600,
    fontSize: "0.85rem",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "background 0.2s",
  },
  btnSmall: {
    background: "rgba(176,106,54,0.1)",
    color: "#b06a36",
    border: "1px solid rgba(176,106,54,0.3)",
    padding: "7px 14px",
    borderRadius: 7,
    fontWeight: 600,
    fontSize: "0.85rem",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "background 0.2s",
  },
  error: {
    padding: "12px 16px",
    background: "rgba(220,38,38,0.08)",
    border: "1px solid rgba(220,38,38,0.25)",
    borderRadius: 8,
    color: "#b91c1c",
    fontSize: "0.875rem",
    marginTop: 10,
  },
  link: {
    background: "none",
    border: "none",
    color: "#b06a36",
    cursor: "pointer",
    fontSize: "0.9rem",
    textDecoration: "underline",
    fontFamily: "inherit",
    padding: 0,
  },
};

// ─── Componente principal ─────────────────────────────────────
export default function AdminPanel({ onClose }) {
  const [token, setToken] = useState(() => getToken());
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const [tab, setTab]           = useState("prendas");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginForm, setLoginForm]   = useState({ correo: "", contrasena: "" });
  const [registerForm, setRegisterForm] = useState({
    nombre: "", apellido: "", correo: "", contrasena: "", telefono: "", direccion: "",
  });
  const [error, setError] = useState(null);

  const isAdmin = user?.role === "Administrador";

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    try {
      const data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify(loginForm) });
      localStorage.setItem("admin_token", data.token);
      const u = data.usuario || data.user;
      const fullUser = { ...u, role: u.role || u.rol };
      localStorage.setItem("user", JSON.stringify(fullUser));
      setToken(data.token);
      setUser(fullUser);
      setLoginForm({ correo: "", contrasena: "" });
      if (fullUser.role !== "Administrador") setTimeout(() => onClose?.(), 100);
    } catch (err) { setError(err.message); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError(null);
    try {
      const data = await apiFetch("/auth/registro", { method: "POST", body: JSON.stringify(registerForm) });
      localStorage.setItem("admin_token", data.token);
      const u = data.usuario;
      const fullUser = { ...u, role: u.role || u.rol };
      localStorage.setItem("user", JSON.stringify(fullUser));
      setToken(data.token);
      setUser(fullUser);
      setRegisterForm({ nombre: "", apellido: "", correo: "", contrasena: "", telefono: "", direccion: "" });
      setTimeout(() => onClose?.(), 100);
    } catch (err) { setError(err.message); }
  }

  function handleLogout() {
    ["admin_token", "token", "user", "id_carrito", "cart"].forEach(k => localStorage.removeItem(k));
    setToken(null);
    setUser(null);
    setTimeout(() => window.location.reload(), 100);
  }

  // ── Sin sesión ──
  if (!token || !user) {
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.btnOutline} onClick={onClose}>← Volver</button>
          <h2 style={S.headerTitle}>{isRegistering ? "Crear cuenta" : "Iniciar sesión"}</h2>
          <div style={{ width: 90 }} />
        </div>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", padding: 32 }}>
          {!isRegistering ? (
            <form onSubmit={handleLogin} style={{ ...S.card, maxWidth: 400, width: "100%" }}>
              <h3 style={{ margin: "0 0 24px", color: "#b06a36", fontSize: "1.2rem", textAlign: "center" }}>
                Iniciar sesión
              </h3>
              <label style={S.label}>Correo</label>
              <input style={S.input} type="email" value={loginForm.correo}
                onChange={e => setLoginForm({ ...loginForm, correo: e.target.value })}
                required autoComplete="email" />
              <label style={S.label}>Contraseña</label>
              <input style={{ ...S.input, marginBottom: 20 }} type="password" value={loginForm.contrasena}
                onChange={e => setLoginForm({ ...loginForm, contrasena: e.target.value })}
                required minLength={4} autoComplete="current-password" />
              <button style={{ ...S.btnPrimary, width: "100%" }} type="submit">Entrar</button>
              <div style={{ marginTop: 14, textAlign: "center" }}>
                <button type="button" style={S.link}
                  onClick={() => { setIsRegistering(true); setError(null); }}>
                  ¿No tienes cuenta? Regístrate
                </button>
              </div>
              {error && <div style={S.error}>{error}</div>}
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ ...S.card, maxWidth: 480, width: "100%" }}>
              <h3 style={{ margin: "0 0 24px", color: "#b06a36", fontSize: "1.2rem", textAlign: "center" }}>
                Crear cuenta
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                {[
                  ["Nombre",     "nombre",    "text"],
                  ["Apellido",   "apellido",  "text"],
                  ["Correo",     "correo",    "email"],
                  ["Contraseña", "contrasena","password"],
                  ["Teléfono",   "telefono",  "text"],
                  ["Dirección",  "direccion", "text"],
                ].map(([label, key, type]) => (
                  <div key={key} style={{ gridColumn: key === "direccion" ? "span 2" : undefined }}>
                    <label style={S.label}>{label}</label>
                    <input style={S.input} type={type} value={registerForm[key]}
                      onChange={e => setRegisterForm({ ...registerForm, [key]: e.target.value })}
                      required />
                  </div>
                ))}
              </div>
              <button style={{ ...S.btnPrimary, width: "100%", marginTop: 8 }} type="submit">
                Registrarse
              </button>
              <div style={{ marginTop: 14, textAlign: "center" }}>
                <button type="button" style={S.link}
                  onClick={() => { setIsRegistering(false); setError(null); }}>
                  ¿Ya tienes cuenta? Inicia sesión
                </button>
              </div>
              {error && <div style={S.error}>{error}</div>}
            </form>
          )}
        </div>
      </div>
    );
  }

  // ── Acceso denegado ──
  if (!isAdmin) {
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button style={S.btnOutline} onClick={onClose}>← Volver</button>
          <h2 style={S.headerTitle}>Mi cuenta</h2>
          <button style={S.btnDanger} onClick={handleLogout}>Cerrar sesión</button>
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", padding: 32 }}>
          <div style={{ ...S.card, maxWidth: 400, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>🚫</div>
            <h3 style={{ color: "#b06a36", margin: "0 0 12px" }}>Acceso restringido</h3>
            <p style={{ color: "#888", margin: "0 0 24px", fontSize: "0.95rem" }}>
              El panel de administración solo está disponible para administradores.
            </p>
            <button style={{ ...S.btnPrimary, width: "100%" }} onClick={onClose}>
              Volver a la tienda
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Panel administrador ──
  return (
    <div style={S.page}>
      <div style={S.header}>
        <button style={S.btnOutline} onClick={onClose}>← Volver</button>
        <h2 style={S.headerTitle}>Panel de Administrador</h2>
        <button style={S.btnDanger} onClick={handleLogout}>Cerrar sesión</button>
      </div>

      {/* Tabs */}
      <div style={{
        display: "flex", gap: 4, padding: "0 32px",
        borderBottom: "2px solid rgba(176,106,54,0.15)",
        background: "rgba(255,255,255,0.3)",
      }}>
        {[
          { id: "prendas",  label: "🧥 Prendas"       },
          { id: "usuarios", label: "👥 Usuarios"       },
          { id: "stats",    label: "📊 Estadísticas"   },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "12px 20px",
            border: "none",
            borderBottom: tab === t.id ? "3px solid #b06a36" : "3px solid transparent",
            background: tab === t.id ? "rgba(176,106,54,0.1)" : "transparent",
            color: "#b06a36",
            fontWeight: tab === t.id ? 700 : 500,
            fontSize: "0.95rem",
            cursor: "pointer",
            borderRadius: "6px 6px 0 0",
            fontFamily: "inherit",
            transition: "all 0.2s",
            marginBottom: -2,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "32px", maxWidth: 1400, margin: "0 auto" }}>
        {tab === "prendas"  && <AdminPrendas />}
        {tab === "usuarios" && <AdminUsuarios currentUserId={user.id} />}
        {tab === "stats"    && <AdminStats />}
      </div>
    </div>
  );
}

// ─── Gestión de Prendas ───────────────────────────────────────
function AdminPrendas() {
  const [prendas, setPrendas]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    setLoading(true); setError(null);
    try { setPrendas(await apiFetch("/admin/prendas")); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function eliminar(id, nombre) {
    if (!confirm(`¿Eliminar la prenda "${nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await apiFetch(`/admin/prendas/${id}`, { method: "DELETE" });
      setPrendas(prev => prev.filter(p => p.id_ropa !== id));
    } catch (err) { alert(`Error: ${err.message}`); }
  }

  const filtradas = prendas.filter(p =>
    [p.nombre, p.nombre_categoria, p.vendedor_nombre, p.vendedor_apellido]
      .join(" ").toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <>
      {/* Toolbar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <input
          style={{ flex: 1, maxWidth: 400, padding: "10px 14px", borderRadius: 8,
            border: "1px solid rgba(176,106,54,0.3)", fontSize: "0.95rem",
            color: "#213547", background: "#fff", fontFamily: "inherit" }}
          placeholder="Buscar prenda, categoría o vendedor..."
          value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        <button style={S.btnSmall} onClick={cargar}>↺ Actualizar</button>
      </div>

      {error && <div style={S.error}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#b06a36" }}>Cargando prendas...</div>
      ) : (
        <div style={{ ...S.card, overflowX: "auto" }}>
          <h3 style={{ margin: "0 0 16px", color: "#b06a36", fontSize: "1.05rem" }}>
            Prendas ({filtradas.length}{busqueda ? ` de ${prendas.length}` : ""})
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "rgba(255,255,255,0.8)", borderRadius: 8, overflow: "hidden" }}>
            <thead>
              <tr style={{ background: "rgba(176,106,54,0.1)" }}>
                {["ID","Imagen","Nombre","Categoría","Precio","Talla","Estado","Vendedor","Disponibilidad","Acción"]
                  .map(h => (
                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: "#b06a36",
                      fontWeight: 600, fontSize: "0.875rem", borderBottom: "1px solid rgba(176,106,54,0.15)" }}>
                      {h}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {filtradas.map(p => (
                <tr key={p.id_ropa} style={{
                  opacity: p.vendido ? 0.55 : 1,
                  borderBottom: "1px solid rgba(176,106,54,0.08)",
                }}>
                  <td style={tdS}>{p.id_ropa}</td>
                  <td style={tdS}>
                    <img src={p.image} alt={p.nombre}
                      style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 7 }}
                      onError={e => { e.target.src = "/images/products/camiseta-sencilla-blanca.jpg"; }} />
                  </td>
                  <td style={{ ...tdS, fontWeight: 600 }}>{p.nombre}</td>
                  <td style={tdS}>{p.nombre_categoria}</td>
                  <td style={tdS}>${Number(p.precio).toLocaleString("es-CO")}</td>
                  <td style={tdS}>{p.talla}</td>
                  <td style={tdS}>{p.estado}</td>
                  <td style={tdS}>{p.vendedor_nombre} {p.vendedor_apellido}</td>
                  <td style={tdS}>
                    <span style={{
                      display: "inline-block", padding: "3px 10px", borderRadius: 12,
                      fontSize: "0.8rem", fontWeight: 500,
                      background: p.vendido ? "rgba(176,106,54,0.08)" : "rgba(176,106,54,0.18)",
                      color: "#b06a36",
                    }}>
                      {p.vendido ? "Vendida" : "Disponible"}
                    </span>
                  </td>
                  <td style={tdS}>
                    <button style={S.btnDanger} onClick={() => eliminar(p.id_ropa, p.nombre)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtradas.length === 0 && (
            <p style={{ textAlign: "center", padding: 28, color: "#aaa" }}>No se encontraron prendas.</p>
          )}
        </div>
      )}
    </>
  );
}

// ─── Gestión de Usuarios ──────────────────────────────────────
function AdminUsuarios({ currentUserId }) {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    setLoading(true); setError(null);
    try {
      const [u, r] = await Promise.all([apiFetch("/admin/usuarios"), apiFetch("/admin/roles")]);
      setUsuarios(u); setRoles(r);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function eliminar(id, nombre) {
    if (!confirm(`¿Eliminar al usuario "${nombre}"?\nSe eliminarán también todas sus prendas publicadas.`)) return;
    try {
      await apiFetch(`/admin/usuarios/${id}`, { method: "DELETE" });
      setUsuarios(prev => prev.filter(u => u.id_usuario !== id));
    } catch (err) { alert(`Error: ${err.message}`); }
  }

  async function cambiarRol(id, id_rol) {
    try {
      await apiFetch(`/admin/usuarios/${id}/rol`, { method: "PUT", body: JSON.stringify({ id_rol: Number(id_rol) }) });
      setUsuarios(prev => prev.map(u => {
        if (u.id_usuario !== id) return u;
        const rol = roles.find(r => r.id_rol === Number(id_rol));
        return { ...u, id_rol: Number(id_rol), rol: rol?.nombre || u.rol };
      }));
    } catch (err) { alert(`Error: ${err.message}`); }
  }

  const filtrados = usuarios.filter(u =>
    [u.nombre, u.apellido, u.correo].join(" ").toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <input
          style={{ flex: 1, maxWidth: 400, padding: "10px 14px", borderRadius: 8,
            border: "1px solid rgba(176,106,54,0.3)", fontSize: "0.95rem",
            color: "#213547", background: "#fff", fontFamily: "inherit" }}
          placeholder="Buscar por nombre, apellido o correo..."
          value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        <button style={S.btnSmall} onClick={cargar}>↺ Actualizar</button>
      </div>

      {error && <div style={S.error}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#b06a36" }}>Cargando usuarios...</div>
      ) : (
        <div style={{ ...S.card, overflowX: "auto" }}>
          <h3 style={{ margin: "0 0 16px", color: "#b06a36", fontSize: "1.05rem" }}>
            Usuarios ({filtrados.length}{busqueda ? ` de ${usuarios.length}` : ""})
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "rgba(255,255,255,0.8)", borderRadius: 8, overflow: "hidden" }}>
            <thead>
              <tr style={{ background: "rgba(176,106,54,0.1)" }}>
                {["ID","Nombre","Correo","Teléfono","Dirección","Rol","Acción"].map(h => (
                  <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: "#b06a36",
                    fontWeight: 600, fontSize: "0.875rem", borderBottom: "1px solid rgba(176,106,54,0.15)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map(u => (
                <tr key={u.id_usuario} style={{
                  borderBottom: "1px solid rgba(176,106,54,0.08)",
                  background: u.id_usuario === currentUserId ? "rgba(176,106,54,0.05)" : undefined,
                }}>
                  <td style={tdS}>{u.id_usuario}</td>
                  <td style={tdS}>
                    {u.nombre} {u.apellido}
                    {u.id_usuario === currentUserId && (
                      <span style={{ marginLeft: 6, padding: "2px 8px", borderRadius: 8,
                        fontSize: "0.75rem", background: "#b06a36", color: "#fff" }}>tú</span>
                    )}
                  </td>
                  <td style={tdS}>{u.correo}</td>
                  <td style={tdS}>{u.telefono}</td>
                  <td style={{ ...tdS, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {u.direccion}
                  </td>
                  <td style={tdS}>
                    <select value={u.id_rol}
                      onChange={e => cambiarRol(u.id_usuario, e.target.value)}
                      disabled={u.id_usuario === currentUserId}
                      style={{ padding: "6px 10px", borderRadius: 7, border: "1px solid rgba(176,106,54,0.3)",
                        background: "#fff", color: "#b06a36", fontFamily: "inherit",
                        cursor: u.id_usuario === currentUserId ? "not-allowed" : "pointer",
                        opacity: u.id_usuario === currentUserId ? 0.5 : 1 }}>
                      {roles.map(r => (
                        <option key={r.id_rol} value={r.id_rol}>{r.nombre}</option>
                      ))}
                    </select>
                  </td>
                  <td style={tdS}>
                    <button style={{ ...S.btnDanger, opacity: u.id_usuario === currentUserId ? 0.4 : 1 }}
                      onClick={() => eliminar(u.id_usuario, `${u.nombre} ${u.apellido}`)}
                      disabled={u.id_usuario === currentUserId}
                      title={u.id_usuario === currentUserId ? "No puedes eliminarte a ti mismo" : ""}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtrados.length === 0 && (
            <p style={{ textAlign: "center", padding: 28, color: "#aaa" }}>No se encontraron usuarios.</p>
          )}
        </div>
      )}
    </>
  );
}

// ─── Estadísticas ─────────────────────────────────────────────
function AdminStats() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    apiFetch("/admin/stats")
      .then(setStats)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: "center", padding: 40, color: "#b06a36" }}>Cargando estadísticas...</div>;
  if (error)   return <div style={S.error}>{error}</div>;

  const tarjetas = [
    { label: "Usuarios registrados", valor: stats.usuarios, icono: "👥", color: "#b06a36" },
    { label: "Prendas publicadas",   valor: stats.prendas,  icono: "🧥", color: "#b06a36" },
    { label: "Ventas realizadas",    valor: stats.ventas,   icono: "🛒", color: "#b06a36" },
    { label: "Ingresos totales",
      valor: `$${Number(stats.ingresos).toLocaleString("es-CO")}`,
      icono: "💰", color: "#b06a36" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
      {tarjetas.map(t => (
        <div key={t.label} style={{
          ...S.card,
          textAlign: "center",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 12 }}>{t.icono}</div>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: t.color, marginBottom: 6 }}>{t.valor}</div>
          <div style={{ fontSize: "0.9rem", color: "#888", fontWeight: 500 }}>{t.label}</div>
        </div>
      ))}
    </div>
  );
}

// estilo celda tabla
const tdS = { padding: "12px 14px", color: "#213547", fontSize: "0.9rem", verticalAlign: "middle" };