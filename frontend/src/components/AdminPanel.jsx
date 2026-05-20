import React, { useEffect, useState } from "react";

export default function AdminPanel({ onClose }) {
  const [token, setToken] = useState(() => localStorage.getItem("admin_token") || null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [userRole, setUserRole] = useState(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        return user.role || 'user';
      } catch {
        return 'user';
      }
    }
    return 'user';
  });

  useEffect(() => {
    if (token) {
      fetchProducts();
    }
  }, [token]);

  async function login(e) {
    e.preventDefault();
    setError(null);
    console.log("Login attempt:", username);
    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      console.log("Login response:", data);
      if (!res.ok) {
        setError(data.error || "Error en login");
        return;
      }
      localStorage.setItem("admin_token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUserRole(data.user.role || 'user');
      }
      setToken(data.token);
      setUsername("");
      setPassword("");
      // Cerrar el panel y volver al inicio
      setTimeout(() => {
        onClose && onClose();
      }, 100);
    } catch (err) {
      console.error("Login error:", err);
      setError("Error conectando al servidor");
    }
  }

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/productos");
      const data = await res.json();
      setProducts(data || []);
    } catch (err) {
      setError("No se pudieron obtener productos");
    } finally {
      setLoading(false);
    }
  }

  const [newProduct, setNewProduct] = useState({ name: "", category: "", price: "", stock: "0" });
  const [creating, setCreating] = useState(false);

  async function createProduct(e) {
    e && e.preventDefault();
    setError(null);
    // simple validation
    if (!newProduct.name.trim()) return setError("El nombre es requerido");
    if (!newProduct.category.trim()) return setError("La categoría es requerida");
    const priceNum = Number(newProduct.price);
    if (Number.isNaN(priceNum)) return setError("Precio inválido");

    try {
      setCreating(true);
      const res = await fetch("http://localhost:3000/productos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ name: newProduct.name, category: newProduct.category, price: priceNum, features: {}, stock: Number(newProduct.stock) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo crear producto");
        return;
      }
      // refresh list
      await fetchProducts();
      setNewProduct({ name: "", category: "", price: "", stock: "0" });
    } catch (err) {
      setError("Error creando producto");
    } finally {
      setCreating(false);
    }
  }

  async function register(e) {
    e.preventDefault();
    setError(null);
    console.log("Register attempt:", username);
    try {
      const res = await fetch("http://localhost:3000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      console.log("Register response:", data);
      if (!res.ok) {
        setError(data.error || "Error en registro");
        return;
      }
      localStorage.setItem("admin_token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUserRole(data.user.role || 'user');
      }
      setToken(data.token);
      setUsername("");
      setPassword("");
      setIsRegistering(false);
      // Cerrar el panel y volver al inicio
      setTimeout(() => {
        onClose && onClose();
      }, 100);
    } catch (err) {
      console.error("Register error:", err);
      setError("Error conectando al servidor");
    }
  }

  function logout() {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("user");
    setToken(null);
    setProducts([]);
    setUserRole('user');
    // Recargar la página para volver al inicio
    setTimeout(() => window.location.reload(), 100);
  }

  async function updateStock(id, newStock) {
    try {
      const res = await fetch(`http://localhost:3000/productos/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ stock: Number(newStock) }),
      });
      if (!res.ok) throw new Error("error");
      // update local state
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: Number(newStock) } : p)));
    } catch (err) {
      setError("No se pudo actualizar stock");
    }
  }

  async function deleteProduct(id) {
    if (!confirm("Eliminar producto?")) return;
    try {
      const res = await fetch(`http://localhost:3000/productos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("error");
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError("No se pudo eliminar producto");
    }
  }

  async function saveProduct(edited) {
    try {
      const res = await fetch(`http://localhost:3000/productos/${edited.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: edited.name, category: edited.category, price: Number(edited.price), features: {}, stock: Number(edited.stock) }),
      });
      if (!res.ok) throw new Error("error");
      setProducts((prev) => prev.map((p) => (p.id === edited.id ? edited : p)));
    } catch (err) {
      setError("No se pudo guardar producto");
    }
  }

  return (
    <div className="admin-panel-page">
      <div className="admin-page-header">
        <div style={{ width: '100px' }}></div>
        <h2>{!token ? 'Iniciar Sesión' : (userRole === 'admin' ? 'Panel de Administrador' : 'Mi Cuenta')}</h2>
        {token && (
          <button className="btn small danger" onClick={logout}>
            Cerrar sesión
          </button>
        )}
      </div>

      {!token ? (
        <div className="admin-login-container">
          <form className="admin-login" onSubmit={isRegistering ? register : login}>
            <h3>{isRegistering ? "Crear Cuenta" : "Iniciar Sesión"}</h3>
            <div>
              <label>Usuario</label>
              <input 
                type="text"
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label>Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={4}
                autoComplete="current-password"
              />
            </div>
            <div style={{ marginTop: 16, width: '100%' }}>
              <button className="btn" type="submit" style={{ width: '100%' }}>
                {isRegistering ? "Registrarse" : "Entrar"}
              </button>
            </div>
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <button 
                type="button" 
                className="btn-link" 
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError(null);
                }}
              >
                {isRegistering ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
              </button>
            </div>
            {error && <div className="admin-error">{error}</div>}
          </form>
        </div>
      ) : userRole !== 'admin' ? (
        <div className="admin-login-container">
          <div className="admin-login" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🚫</div>
            <h3>Acceso Denegado</h3>
            <p style={{ marginTop: '16px', color: '#666' }}>
              Solo los administradores pueden acceder a este panel.
            </p>
            <button 
              className="btn" 
              onClick={logout}
              style={{ marginTop: '20px', width: '100%' }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-content">
          <div className="admin-actions">
            <button className="btn" onClick={fetchProducts}>Refrescar</button>
          </div>

          <form className="admin-create" onSubmit={createProduct}>
            <h3>Crear Nuevo Producto</h3>
            <div className="admin-create-fields">
              <input placeholder="Nombre" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
              <input placeholder="Categoria" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} />
              <input placeholder="Precio" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
              <input placeholder="Stock" style={{ width: 100 }} value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
              <button className="btn" type="submit" disabled={creating}>{creating ? 'Creando...' : 'Crear'}</button>
            </div>
          </form>

          {loading ? (
            <div className="admin-loading">Cargando productos...</div>
          ) : (
            <div className="admin-table-container">
              <h3>Productos ({products.length})</h3>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Categoria</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <AdminRow key={p.id} product={p} onSave={saveProduct} onDelete={deleteProduct} onUpdateStock={updateStock} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {error && <div className="admin-error">{error}</div>}
        </div>
      )}
    </div>
  );
}

function AdminRow({ product, onSave, onDelete, onUpdateStock }) {
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState({ ...product });

  useEffect(() => setEdit({ ...product }), [product]);

  return (
    <tr>
      <td>{product.id}</td>
      <td>
        {editing ? (
          <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
        ) : (
          product.name
        )}
      </td>
      <td>
        {editing ? (
          <input value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} />
        ) : (
          product.category
        )}
      </td>
      <td>
        {editing ? (
          <input value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} />
        ) : (
          product.price
        )}
      </td>
      <td>
        <input
          style={{ width: 70 }}
          value={edit.stock}
          onChange={(e) => setEdit({ ...edit, stock: e.target.value })}
          onBlur={() => onUpdateStock(product.id, edit.stock)}
        />
      </td>
      <td>
        {editing ? (
          <>
            <button className="btn small" onClick={() => { onSave(edit); setEditing(false); }}>Guardar</button>
            <button className="btn small" onClick={() => { setEdit({ ...product }); setEditing(false); }}>Cancelar</button>
          </>
        ) : (
          <>
            <button className="btn small" onClick={() => setEditing(true)}>Editar</button>
            <button className="btn small danger" onClick={() => onDelete(product.id)}>Eliminar</button>
          </>
        )}
      </td>
    </tr>
  );
}
