require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const pool = require('./db');
const { authenticateToken, JWT_SECRET } = require('./auth');

// =====================================================
// MULTER — subida de imágenes
// =====================================================
let multer;
try {
  multer = require('multer');
} catch {
  multer = null;
}

const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json());

// Servir imágenes
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/images', express.static(path.join(__dirname, '../frontend/public/images')));

// =====================================================
// AUTH
// =====================================================
app.post('/auth/registro', async (req, res) => {
  try {
    const { nombre, apellido, correo, contrasena, telefono, direccion } = req.body;
    if (!nombre || !apellido || !correo || !contrasena || !telefono || !direccion) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
    if (contrasena.length < 4) {
      return res.status(400).json({ error: 'Contraseña muy corta (mínimo 4 caracteres)' });
    }

    const { rows: rolRows } = await pool.query(
      "SELECT id_rol FROM rol WHERE nombre = 'Usuario' LIMIT 1"
    );
    let idRol = rolRows[0]?.id_rol;
    if (!idRol) {
      const { rows: createdRole } = await pool.query(
        `INSERT INTO rol (nombre, descripcion) VALUES ($1, $2) RETURNING id_rol`,
        ['Usuario', 'Puede publicar prendas y realizar compras']
      );
      idRol = createdRole[0].id_rol;
    }

    const { rows } = await pool.query(
      `INSERT INTO usuario (id_rol, nombre, apellido, correo, contrasena, telefono, direccion)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id_usuario`,
      [idRol, nombre, apellido, correo, contrasena, telefono, direccion]
    );

    const id = rows[0].id_usuario;
    const token = jwt.sign({ id, correo, role: 'Usuario' }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, usuario: { id, nombre, apellido, correo, role: 'Usuario' } });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'El correo ya está registrado' });
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});

app.post('/auth/register', async (req, res) => {
  const { username, password } = req.body;
  req.body.nombre     = req.body.nombre     || username || '';
  req.body.apellido   = req.body.apellido   || '';
  req.body.correo     = req.body.correo     || username || '';
  req.body.contrasena = req.body.contrasena || password || '';
  req.body.telefono   = req.body.telefono   || '0000000000';
  req.body.direccion  = req.body.direccion  || 'N/A';
  req.url = '/auth/registro';
  app.handle(req, res);
});

app.post('/auth/login', async (req, res) => {
  try {
    const correo     = req.body.correo    || req.body.username;
    const contrasena = req.body.contrasena || req.body.password;

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'correo y contrasena requeridos' });
    }
    const { rows } = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.contrasena, r.nombre AS rol
       FROM usuario u
       LEFT JOIN rol r ON r.id_rol = u.id_rol
       WHERE u.correo = $1`,
      [correo]
    );
    const u = rows[0];
    if (!u) return res.status(401).json({ error: 'Credenciales inválidas' });

    if (contrasena !== u.contrasena) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: u.id_usuario, correo: u.correo, role: u.rol },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    res.json({
      token,
      usuario: { id: u.id_usuario, nombre: u.nombre, apellido: u.apellido, correo: u.correo, role: u.rol },
      user:    { id: u.id_usuario, username: u.correo, nombre: u.nombre, role: u.rol },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});

// =====================================================
// UPLOAD DE IMÁGENES
// =====================================================
if (multer) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `prenda-${Date.now()}${ext}`);
    },
  });
  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (file.mimetype.startsWith('image/')) cb(null, true);
      else cb(new Error('Solo se permiten imágenes'));
    },
  });

  app.post('/upload', authenticateToken, upload.single('imagen'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No se recibió imagen' });
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  });
} else {
  app.post('/upload', (_req, res) =>
    res.status(503).json({ error: 'Subida de imágenes no disponible.' })
  );
}

// =====================================================
// CATÁLOGO PÚBLICO (CORREGIDO CON LAS COLUMNAS DE TU BD)
// =====================================================
app.get('/estilos', async (_req, res) => {
  try {
    // Usamos alias 'id_estilo' y 'nombre' para acoplar perfectamente al frontend
    const { rows } = await pool.query(
      'SELECT id AS id_estilo, nombre_estilo AS nombre FROM estilo ORDER BY nombre_estilo'
      // id es varchar: 'EST-01', 'EST-02', etc.
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo estilos' });
  }
});

app.get('/categorias', async (req, res) => {
  try {
    const { estilo } = req.query;
    // id_estilo en categoria es varchar igual que id en estilo ('EST-01', etc.)
    let sql = `
      SELECT c.id_categoria, c.nombre_categoria AS nombre, c.id_estilo
      FROM categoria c
    `;
    const params = [];

    if (estilo) {
      sql += ' WHERE c.id_estilo = $1';
      params.push(estilo); // ya llega como 'EST-01' desde el frontend
    }
    sql += ' ORDER BY c.nombre_categoria';

    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo categorías' });
  }
});

// =====================================================
// RESOLUCIÓN DE IMÁGENES
// =====================================================
const FALLBACK_IMAGE = '/images/products/camiseta-sencilla-blanca.jpg';
const IMAGE_MAP = {
  'camiseta básica':         '/images/products/camiseta-sencilla-blanca.jpg',
  'camiseta premium street': '/images/products/camiseta-oversize-celeste.jpg',
  'camiseta vintage':        '/images/products/camiseta-oversize-camel.jpg',
  'jeans económicos':        '/images/products/jean-azul.jpg',
  'pantalón cargo pro':      '/images/products/pantalon-cargo-negro.jpg',
  'camisa oxford':           '/images/products/camisa-blanca.jpg',
  'camisa de vestir':        '/images/products/camisa-azul.jpg',
};

const BACKEND_URL = 'http://localhost:3000';

function resolveImage(nombre, urlimagen) {
  // Imagenes subidas con multer: URL absoluta para que el frontend
  // en otro puerto (ej: 5173) pueda accederlas desde el backend (3000)
  if (urlimagen && urlimagen.startsWith('/uploads/')) {
    return `${BACKEND_URL}${urlimagen}`;
  }
  if (urlimagen && urlimagen.startsWith('/images/')) {
    return urlimagen;
  }
  if (urlimagen && urlimagen.startsWith('http') && !urlimagen.includes('ejemplo.com')) {
    return urlimagen;
  }
  const key = (nombre || '').toLowerCase().trim();
  return IMAGE_MAP[key] || FALLBACK_IMAGE;
}

const SELECT_ROPA_BASE = `
  SELECT
    r.id_ropa,
    r.id_ropa            AS id,
    r.nombre,
    r.nombre             AS name,
    r.descripcion,
    r.precio,
    r.precio             AS price,
    r.talla,
    r.color,
    r.marca,
    r.material,
    r.estado,
    r.urlimagen,
    c.id_categoria,
    c.nombre_categoria,
    c.nombre_categoria   AS category,
    e.id                 AS id_estilo,
    e.nombre_estilo,
    r.id_usuario         AS id_vendedor,
    u.nombre             AS vendedor_nombre,
    u.apellido           AS vendedor_apellido,
    COALESCE(i.vendido, FALSE) AS vendido,
    CASE WHEN COALESCE(i.vendido, FALSE) = FALSE THEN 1 ELSE 0 END AS stock
  FROM ropa r
  JOIN categoria c ON c.id_categoria = r.id_categoria
  JOIN estilo e    ON e.id           = c.id_estilo
  JOIN usuario u   ON u.id_usuario   = r.id_usuario
  LEFT JOIN inventario i ON i.id_ropa = r.id_ropa AND i.id_usuario = r.id_usuario
`;

function addImage(rows) {
  return rows.map(r => ({
    ...r,
    image: resolveImage(r.nombre, r.urlimagen),
  }));
}

// =====================================================
// HANDLERS ROPA
// =====================================================
async function handlerGetRopa(req, res) {
  try {
    const filtros = ['COALESCE(i.vendido, FALSE) = FALSE'];
    const params = [];
    if (req.query.categoria) { params.push(req.query.categoria); filtros.push(`c.id_categoria = $${params.length}`); }
    if (req.query.estilo)    { params.push(req.query.estilo);    filtros.push(`e.id = $${params.length}`); }
    if (req.query.talla)     { params.push(req.query.talla);     filtros.push(`r.talla = $${params.length}`); }
    const sql = SELECT_ROPA_BASE + ' WHERE ' + filtros.join(' AND ') + ' ORDER BY r.id_ropa DESC';
    const { rows } = await pool.query(sql, params);
    res.json(addImage(rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo ropa' });
  }
}

async function handlerGetRopaById(req, res) {
  try {
    const { rows } = await pool.query(SELECT_ROPA_BASE + ' WHERE r.id_ropa = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'No encontrada' });
    res.json(addImage(rows)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo prenda' });
  }
}

async function handlerPostRopa(req, res) {
  const client = await pool.connect();
  try {
    const { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen } = req.body;
    if (!id_categoria || !nombre || precio === undefined || !talla || !color || !marca || !material || !estado || !urlimagen) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO ropa (id_usuario, id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id_ropa`,
      [req.user.id, id_categoria, nombre, descripcion || '', precio, talla, color, marca, material, estado, urlimagen]
    );
    const idRopa = rows[0].id_ropa;
    await client.query('INSERT INTO inventario (id_usuario, id_ropa, vendido) VALUES ($1,$2,FALSE)', [req.user.id, idRopa]);
    await client.query('COMMIT');
    res.json({ id_ropa: idRopa, id: idRopa });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error publicando prenda' });
  } finally {
    client.release();
  }
}

async function handlerPutRopa(req, res) {
  try {
    const { rows: dueno } = await pool.query('SELECT id_usuario FROM ropa WHERE id_ropa = $1', [req.params.id]);
    if (dueno.length === 0) return res.status(404).json({ error: 'No encontrada' });
    if (dueno[0].id_usuario !== req.user.id) return res.status(403).json({ error: 'No es tu prenda' });

    const { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen } = req.body;
    if (!id_categoria || !nombre || precio === undefined || !talla || !color || !marca || !material || !estado || !urlimagen) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    await pool.query(
      `UPDATE ropa SET id_categoria=$1, nombre=$2, descripcion=$3, precio=$4,
         talla=$5, color=$6, marca=$7, material=$8, estado=$9, urlimagen=$10
       WHERE id_ropa=$11`,
      [id_categoria, nombre, descripcion || '', precio, talla, color, marca, material, estado, urlimagen, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error actualizando' });
  }
}

async function handlerDeleteRopa(req, res) {
  const client = await pool.connect();
  try {
    const { rows: dueno } = await client.query('SELECT id_usuario FROM ropa WHERE id_ropa = $1', [req.params.id]);
    if (dueno.length === 0) return res.status(404).json({ error: 'No encontrada' });
    if (dueno[0].id_usuario !== req.user.id) return res.status(403).json({ error: 'No es tu prenda' });

    await client.query('BEGIN');
    await client.query('DELETE FROM carrito    WHERE id_ropa = $1', [req.params.id]);
    await client.query('DELETE FROM inventario WHERE id_ropa = $1', [req.params.id]);
    await client.query('DELETE FROM ropa       WHERE id_ropa = $1', [req.params.id]);
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error eliminando' });
  } finally {
    client.release();
  }
}

app.get('/ropa',        handlerGetRopa);
app.get('/ropa/mias',   authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      SELECT_ROPA_BASE + ' WHERE r.id_usuario = $1 ORDER BY r.id_ropa DESC',
      [req.user.id]
    );
    res.json(addImage(rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error...' });
  }
});
app.get('/ropa/:id',     handlerGetRopaById);
app.post('/ropa',        authenticateToken, handlerPostRopa);
app.put('/ropa/:id',     authenticateToken, handlerPutRopa);
app.delete('/ropa/:id',  authenticateToken, handlerDeleteRopa);

app.get('/productos',        handlerGetRopa);
app.get('/productos/:id',    handlerGetRopaById);
app.post('/productos',       authenticateToken, handlerPostRopa);
app.put('/productos/:id',    authenticateToken, handlerPutRopa);
app.delete('/productos/:id', authenticateToken, handlerDeleteRopa);

app.get('/buscar', async (req, res) => {
  try {
    const q = req.query.q || '';
    const { rows } = await pool.query(
      SELECT_ROPA_BASE + ` WHERE COALESCE(i.vendido, FALSE) = FALSE AND (r.nombre ILIKE $1 OR r.descripcion ILIKE $1 OR c.nombre_categoria ILIKE $1) ORDER BY r.id_ropa DESC`,
      [`%${q}%`]
    );
    res.json(addImage(rows));
  } catch (err) {
    res.status(500).json({ error: 'Error buscando' });
  }
});

app.get('/productos/:id/recomendaciones', async (req, res) => {
  try {
    const cantidad = parseInt(req.query.cantidad) || 4;
    const { rows: base } = await pool.query('SELECT id_categoria FROM ropa WHERE id_ropa = $1', [req.params.id]);
    if (base.length === 0) return res.json([]);
    const { rows } = await pool.query(
      SELECT_ROPA_BASE + ` WHERE COALESCE(i.vendido, FALSE) = FALSE AND r.id_ropa <> $1 AND c.id_categoria = $2 ORDER BY RANDOM() LIMIT $3`,
      [req.params.id, base[0].id_categoria, cantidad]
    );
    res.json(addImage(rows));
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

// =====================================================
// CARRITO Y CHECKOUT
// =====================================================
async function getOpenCartId(client, preferredCartId = null) {
  if (preferredCartId) {
    const { rows } = await client.query(
      `SELECT 1 FROM carrito c WHERE c.id_carrito = $1 AND NOT EXISTS (SELECT 1 FROM ventas v WHERE v.id_carrito = c.id_carrito) LIMIT 1`,
      [preferredCartId]
    );
    if (rows.length > 0) return preferredCartId;
  }
  return null;
}

app.get('/carrito', authenticateToken, async (req, res) => {
  try {
    const cartId = await getOpenCartId(pool, req.query.id_carrito ? Number(req.query.id_carrito) : null);
    if (!cartId) return res.json({ items: [], total: 0, id_carrito: null });
    const { rows } = await pool.query(
      `SELECT r.id_ropa, r.nombre, r.precio, r.urlimagen, r.talla, r.color, c.id_carrito FROM carrito c JOIN ropa r ON r.id_ropa = c.id_ropa WHERE c.id_carrito = $1`,
      [cartId]
    );
    const total = rows.reduce((s, x) => s + Number(x.precio), 0);
    res.json({ items: addImage(rows), total, id_carrito: rows[0]?.id_carrito || cartId });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  }
});

app.post('/carrito/items', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_ropa, id_carrito = null } = req.body;
    const { rows: v } = await client.query(
      `SELECT r.id_ropa, COALESCE(i.vendido,FALSE) AS vendido, r.id_usuario AS id_vendedor FROM ropa r LEFT JOIN inventario i ON i.id_ropa = r.id_ropa WHERE r.id_ropa = $1`,
      [id_ropa]
    );
    if (v.length === 0 || v[0].vendido || v[0].id_vendedor === req.user.id) {
      return res.status(400).json({ error: 'No se puede agregar' });
    }
    let cartId = await getOpenCartId(client, id_carrito);
    if (cartId) {
      await client.query(`INSERT INTO carrito (id_carrito, id_ropa) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [cartId, id_ropa]);
    } else {
      const { rows: maxRow } = await client.query('SELECT COALESCE(MAX(id_carrito), 0) + 1 AS next_id FROM carrito');
      cartId = maxRow[0].next_id;
      await client.query(`INSERT INTO carrito (id_carrito, id_ropa) VALUES ($1,$2)`, [cartId, id_ropa]);
    }
    res.json({ ok: true, id_carrito: cartId });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  } finally {
    client.release();
  }
});

app.delete('/carrito/items/:id_ropa', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const cartId = await getOpenCartId(client, req.query.id_carrito ? Number(req.query.id_carrito) : null);
    if (!cartId) return res.status(404).json({ error: 'No hay carrito' });
    await client.query(`DELETE FROM carrito WHERE id_carrito=$1 AND id_ropa=$2`, [cartId, req.params.id_ropa]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error' });
  } finally {
    client.release();
  }
});

async function handlerCheckout(req, res) {
  const client = await pool.connect();
  try {
    const cartId = await getOpenCartId(client, req.body?.id_carrito);
    if (!cartId) return res.status(400).json({ error: 'No hay carrito abierto.' });

    await client.query('BEGIN');
    const { rows: items } = await client.query(
      `SELECT c.id_ropa, r.precio, r.nombre, r.id_usuario AS id_vendedor FROM carrito c JOIN ropa r ON r.id_ropa = c.id_ropa WHERE c.id_carrito = $1 FOR UPDATE OF r`,
      [cartId]
    );
    if (items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Vacio' });
    }
    for (const it of items) {
      await client.query(`INSERT INTO inventario (id_usuario, id_ropa, vendido) VALUES ($1, $2, TRUE) ON CONFLICT (id_usuario, id_ropa) DO UPDATE SET vendido = TRUE`, [it.id_vendedor, it.id_ropa]);
    }
    const total = items.reduce((s, x) => s + parseInt(x.precio, 10), 0);
    const { rows: vRows } = await client.query(`INSERT INTO ventas (id_usuario, id_carrito, fecha, precio_total) VALUES ($1, $2, CURRENT_DATE, $3) RETURNING id_venta`, [req.user.id, cartId, total]);
    await client.query('COMMIT');
    res.json({ ok: true, id_venta: vRows[0].id_venta, total });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Error en checkout' });
  } finally {
    client.release();
  }
}
app.post('/carrito/checkout', authenticateToken, handlerCheckout);
app.post('/comprar', authenticateToken, handlerCheckout);

// Historiales
app.get('/ventas/mias', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT v.id_venta, v.fecha, v.precio_total, json_agg(json_build_object('id_ropa',r.id_ropa,'nombre',r.nombre,'precio',r.precio,'urlimagen',r.urlimagen)) AS items FROM ventas v JOIN carrito c ON c.id_carrito=v.id_carrito JOIN ropa r ON r.id_ropa=c.id_ropa WHERE v.id_usuario=$1 GROUP BY v.id_venta, v.fecha, v.precio_total ORDER BY v.fecha DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

app.get('/ventas/vendidas', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT v.id_venta, v.fecha, r.id_ropa, r.nombre, r.precio, u.correo AS comprador_correo, u.nombre AS comprador_nombre FROM ventas v JOIN carrito c ON c.id_carrito=v.id_carrito JOIN ropa r ON r.id_ropa=c.id_ropa JOIN usuario u ON u.id_usuario=v.id_usuario WHERE r.id_usuario=$1 ORDER BY v.fecha DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

// =====================================================
// MIDDLEWARE Y SECCIÓN ADMINISTRADOR (LIMPIA Y SIN DUPLICADOS)
// =====================================================
function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'No autenticado' });
  if (req.user.role !== 'Administrador') return res.status(403).json({ error: 'Solo administradores' });
  next();
}

app.get('/admin/usuarios', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, u.direccion, r.nombre AS rol, r.id_rol FROM usuario u JOIN rol r ON r.id_rol = u.id_rol ORDER BY u.id_usuario`
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

app.delete('/admin/usuarios/:id', authenticateToken, requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id) return res.status(400).json({ error: 'No puedes eliminar tu cuenta' });
    await client.query('BEGIN');
    await client.query('DELETE FROM carrito WHERE id_ropa IN (SELECT id_ropa FROM ropa WHERE id_usuario = $1)', [id]);
    await client.query('DELETE FROM inventario WHERE id_usuario = $1', [id]);
    await client.query('DELETE FROM ropa WHERE id_usuario = $1', [id]);
    await client.query('UPDATE ventas SET id_usuario = NULL WHERE id_usuario = $1', [id]);
    await client.query('DELETE FROM usuario WHERE id_usuario = $1', [id]);
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) { await client.query('ROLLBACK'); res.status(500).json({ error: 'Error' }); } finally { client.release(); }
});

app.put('/admin/usuarios/:id/rol', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id_rol } = req.body;
    await pool.query('UPDATE usuario SET id_rol = $1 WHERE id_usuario = $2', [id_rol, req.params.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

app.get('/admin/prendas', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(SELECT_ROPA_BASE + ' ORDER BY r.id_ropa DESC');
    res.json(addImage(rows));
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

app.delete('/admin/prendas/:id', authenticateToken, requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM carrito WHERE id_ropa = $1', [req.params.id]);
    await client.query('DELETE FROM inventario WHERE id_ropa = $1', [req.params.id]);
    await client.query('DELETE FROM ropa WHERE id_ropa = $1', [req.params.id]);
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) { await client.query('ROLLBACK'); res.status(500).json({ error: 'Error' }); } finally { client.release(); }
});

app.get('/admin/roles', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT id_rol, nombre FROM rol ORDER BY id_rol');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

app.get('/admin/stats', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const [usuarios, prendas, ventas, ingresos] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM usuario'),
      pool.query('SELECT COUNT(*) AS total FROM ropa'),
      pool.query('SELECT COUNT(*) AS total FROM ventas'),
      pool.query('SELECT COALESCE(SUM(precio_total), 0) AS total FROM ventas'),
    ]);
    res.json({
      usuarios: Number(usuarios.rows[0].total),
      prendas: Number(prendas.rows[0].total),
      ventas: Number(ventas.rows[0].total),
      ingresos: Number(ingresos.rows[0].total),
    });
  } catch (err) { res.status(500).json({ error: 'Error' }); }
});

// =====================================================
// LEVANTAR EN EL PUERTO COINCIDENTE 3000
// =====================================================
app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));