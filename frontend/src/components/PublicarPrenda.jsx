import { useState, useEffect } from "react";

const TALLAS = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORES = [
  { nombre: "Blanco", valor: "#FFFFFF" },
  { nombre: "Negro", valor: "#000000" },
  { nombre: "Gris", valor: "#808080" },
  { nombre: "Azul", valor: "#0066CC" },
  { nombre: "Celeste", valor: "#87CEEB" },
  { nombre: "Rojo", valor: "#CC0000" },
  { nombre: "Verde", strokeWidth: "2", valor: "#008000" },
  { nombre: "Amarillo", valor: "#FFD700" },
  { nombre: "Naranja", valor: "#FF8C00" },
  { nombre: "Rosa", valor: "#FF69B4" },
  { nombre: "Morado", valor: "#800080" },
  { nombre: "Marron", valor: "#8B4513" },
  { nombre: "Beige", valor: "#F5F5DC" },
  { nombre: "Camel", valor: "#C19A6B" },
];
const ESTADOS = ["Nuevo", "Como nuevo", "Buen estado", "Usado"];

export default function PublicarPrenda({ onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [estilos, setEstilos] = useState([]);
  const [categoriasFiltradas, setCategoriasFiltradas] = useState([]);
  
  // URL base apuntando a tu index.js (Puerto 3000)
  const [apiBase, setApiBase] = useState("http://localhost:3000");

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    talla: "",
    color: "",
    marca: "",
    material: "",
    estado: "",
    id_estilo: "",
    id_categoria: "",
  });

  const [imagen, setImagen] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // 1. Cargar Estilos al montar el componente
  useEffect(() => {
    const fetchEstilos = async () => {
      try {
        const res = await fetch(`${apiBase}/estilos`);
        if (res.ok) {
          const data = await res.json();
          console.log("Estilos recibidos del backend:", data); // Esto te ayudará a inspeccionar en la consola del navegador
          setEstilos(data);
        } else {
          setError("No se pudieron cargar los estilos desde el servidor.");
        }
      } catch (err) {
        console.error("Error cargando estilos:", err);
        setError("Error de conexión: Asegúrate de que tu servidor Node esté encendido.");
      }
    };
    
    fetchEstilos();
  }, [apiBase]);

  // 2. Cargar Categorías filtradas desde el Backend cuando cambia el estilo seleccionado
  useEffect(() => {
    const fetchCategoriasPorEstilo = async () => {
      if (!form.id_estilo) {
        setCategoriasFiltradas([]);
        setForm((prev) => ({ ...prev, id_categoria: "" }));
        return;
      }

      try {
        // Llama a tu endpoint pasándole el query param '?estilo=...' como lo pide tu index.js
        const res = await fetch(`${apiBase}/categorias?estilo=${form.id_estilo}`);
        if (res.ok) {
          const data = await res.json();
          console.log("Categorías recibidas para el estilo:", form.id_estilo, data);
          setCategoriasFiltradas(data);
          
          // Verificar si la categoría que estaba seleccionada sigue siendo válida
          const existe = data.some((cat) => {
            const idCatReal = cat.id_categoria || cat.id;
            return String(idCatReal) === String(form.id_categoria);
          });
          
          if (!existe) {
            setForm((prev) => ({ ...prev, id_categoria: "" }));
          }
        } else {
          console.error("Error al obtener categorías filtradas del backend");
        }
      } catch (err) {
        console.error("Error en la conexión al buscar categorías:", err);
      }
    };

    fetchCategoriasPorEstilo();
  }, [form.id_estilo, apiBase]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Solo se permiten archivos de imagen");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("La imagen no puede superar los 5MB");
        return;
      }
      setImagen(file);
      setImagenPreview(URL.createObjectURL(file));
      setError("");
    }
  };

  const uploadImage = async () => {
    if (!imagen) return null;

    const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
    if (!token) {
      setError("Debes iniciar sesión para subir imágenes");
      return null;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("imagen", imagen);

      const res = await fetch(`${apiBase}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al subir imagen");
      }

      const data = await res.json();
      return data.url;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!form.nombre.trim()) { setError("El nombre es obligatorio"); setLoading(false); return; }
    if (!form.precio || parseFloat(form.precio) <= 0) { setError("El precio debe ser mayor a 0"); setLoading(false); return; }
    if (!form.talla) { setError("Selecciona una talla"); setLoading(false); return; }
    if (!form.color) { setError("Selecciona un color"); setLoading(false); return; }
    if (!form.marca.trim()) { setError("La marca es obligatoria"); setLoading(false); return; }
    if (!form.material.trim()) { setError("El material es obligatorio"); setLoading(false); return; }
    if (!form.estado) { setError("Selecciona el estado de la prenda"); setLoading(false); return; }
    if (!form.id_categoria) { setError("Selecciona una categoría"); setLoading(false); return; }
    if (!imagen) { setError("Debes subir una imagen de la prenda"); setLoading(false); return; }

    try {
      const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
      if (!token) {
        setError("Debes iniciar sesión para publicar");
        setLoading(false);
        return;
      }

      const urlimagen = await uploadImage();
      if (!urlimagen) {
        setLoading(false);
        return;
      }

      const res = await fetch(`${apiBase}/ropa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_categoria: parseInt(form.id_categoria, 10),
          nombre: form.nombre.trim(),
          descripcion: form.descripcion.trim(),
          precio: parseFloat(form.precio),
          talla: form.talla,
          color: form.color,
          marca: form.marca.trim(),
          material: form.material.trim(),
          estado: form.estado,
          urlimagen,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al publicar la prenda");
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess && onSuccess();
        onClose && onClose();
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="publicar-modal-overlay">
        <div className="publicar-modal publicar-success">
          <div className="success-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#22c55e" strokeWidth="2" />
              <path d="M8 12l2.5 2.5L16 9" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2>Prenda publicada exitosamente</h2>
          <p>Tu prenda ya está disponible en el catálogo</p>
        </div>
      </div>
    );
  }

  return (
    <div className="publicar-modal-overlay">
      <div className="publicar-modal">
        <div className="publicar-header">
          <h2>Publicar Prenda</h2>
          <button className="close-btn" type="button" onClick={onClose} aria-label="Cerrar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {error && <div className="publicar-error" style={{ background: "#fecaca", color: "#991b1b", padding: "10px", borderRadius: "5px", marginBottom: "15px" }}>{error}</div>}

        <form onSubmit={handleSubmit} className="publicar-form">
          {/* Campo de Imagen */}
          <div className="publicar-section">
            <label className="publicar-section-title">Imagen de la prenda *</label>
            <div className="publicar-image-upload">
              {imagenPreview ? (
                <div className="publicar-image-preview">
                  <img src={imagenPreview} alt="Preview" />
                  <button type="button" className="publicar-remove-image" onClick={() => { setImagen(null); setImagenPreview(null); }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  </button>
                </div>
              ) : (
                <label className="publicar-upload-label">
                  <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
                  <div className="publicar-upload-placeholder">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
                    </svg>
                    <span>Haz clic para subir imagen</span>
                    <span className="publicar-upload-hint">JPG, PNG o GIF (máx. 5MB)</span>
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* Información básica */}
          <div className="publicar-section">
            <label className="publicar-section-title">Información básica</label>
            
            <div className="publicar-field">
              <label htmlFor="nombre">Nombre de la prenda *</label>
              <input type="text" id="nombre" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ej: Camiseta oversize negra" maxLength={100} />
            </div>

            <div className="publicar-field">
              <label htmlFor="descripcion">Descripción</label>
              <textarea id="descripcion" name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Describe tu prenda" rows={3} maxLength={500} />
            </div>

            <div className="publicar-row">
              <div className="publicar-field">
                <label htmlFor="precio">Precio *</label>
                <input type="number" id="precio" name="precio" value={form.precio} onChange={handleChange} placeholder="0.00" step="0.01" min="0" />
              </div>
              <div className="publicar-field">
                <label htmlFor="talla">Talla *</label>
                <select id="talla" name="talla" value={form.talla} onChange={handleChange}>
                  <option value="">Selecciona</option>
                  {TALLAS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="publicar-row">
              <div className="publicar-field">
                <label htmlFor="color">Color *</label>
                <select id="color" name="color" value={form.color} onChange={handleChange}>
                  <option value="">Selecciona</option>
                  {COLORES.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
                </select>
              </div>
              <div className="publicar-field">
                <label htmlFor="estado">Estado *</label>
                <select id="estado" name="estado" value={form.estado} onChange={handleChange}>
                  <option value="">Selecciona</option>
                  {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>

            <div className="publicar-row">
              <div className="publicar-field">
                <label htmlFor="marca">Marca *</label>
                <input type="text" id="marca" name="marca" value={form.marca} onChange={handleChange} placeholder="Ej: Nike..." />
              </div>
              <div className="publicar-field">
                <label htmlFor="material">Material *</label>
                <input type="text" id="material" name="material" value={form.material} onChange={handleChange} placeholder="Ej: 100% Algodón" />
              </div>
            </div>

            {/* Selectores robustos e inteligentes */}
            <div className="publicar-row">
              <div className="publicar-field">
                <label htmlFor="id_estilo">Estilo</label>
                <select id="id_estilo" name="id_estilo" value={form.id_estilo} onChange={handleChange}>
                  <option value="">Selecciona Estilo</option>
                  {estilos.map((est) => {
                    // id_estilo viene como varchar: 'EST-01', 'EST-02', etc.
                    const idEstilo = est.id_estilo;
                    const nombreEstilo = est.nombre || est.nombre_estilo || idEstilo;
                    return (
                      <option key={idEstilo} value={idEstilo}>
                        {nombreEstilo}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="publicar-field">
                <label htmlFor="id_categoria">Categoría *</label>
                <select 
                  id="id_categoria" 
                  name="id_categoria" 
                  value={form.id_categoria} 
                  onChange={handleChange}
                  disabled={!form.id_estilo}
                >
                  <option value="">Selecciona Categoría</option>
                  {categoriasFiltradas.map((cat, index) => {
                    // Evaluación segura para las categorías
                    const idCategoria = cat.id_categoria || cat.id || index;
                    const nombreCategoria = cat.nombre_categoria || cat.nombre || `Categoría ${idCategoria}`;
                    return (
                      <option key={idCategoria} value={idCategoria}>
                        {nombreCategoria}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

          </div>

          <div className="publicar-footer">
            <button type="button" className="btn-cancelar" onClick={onClose} disabled={loading || uploadingImage}>Cancelar</button>
            <button type="submit" className="btn-publicar" disabled={loading || uploadingImage}>
              {loading ? "Publicando..." : "Publicar Prenda"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}