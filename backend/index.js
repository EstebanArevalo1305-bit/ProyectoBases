require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
const { authenticateToken, JWT_SECRET } = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());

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
      "SELECT id_rol FROM rol WHERE nombre = 'Vendedor' LIMIT 1"
    );

    let idRol = rolRows[0]?.id_rol;
    if (!idRol) {
      const { rows: createdRole } = await pool.query(
        `INSERT INTO rol (nombre, descripcion)
         VALUES ($1, $2)
         RETURNING id_rol`,
        ['Vendedor', 'Usuario que sube y compra prendas']
      );
      idRol = createdRole[0].id_rol;
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const { rows } = await pool.query(
      `INSERT INTO usuario (id_rol, nombre, apellido, correo, contrasena, telefono, direccion)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id_usuario`,
      [idRol, nombre, apellido, correo, hash, telefono, direccion]
    );

    const id = rows[0].id_usuario;
    const token = jwt.sign({ id, correo, role: 'Vendedor' }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, usuario: { id, nombre, apellido, correo, role: 'Vendedor' } });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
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

    const ok = await bcrypt.compare(contrasena, u.contrasena);
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign(
      { id: u.id_usuario, correo: u.correo, role: u.rol },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    res.json({
      token,
      usuario: {
        id: u.id_usuario,
        nombre: u.nombre,
        apellido: u.apellido,
        correo: u.correo,
        role: u.rol,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});

// =====================================================
// CATÁLOGO PÚBLICO
// =====================================================
app.get('/estilos', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nombre_estilo FROM estilo ORDER BY nombre_estilo'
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
    const sql = estilo
      ? 'SELECT * FROM categoria WHERE id_estilo = $1 ORDER BY nombre_categoria'
      : 'SELECT * FROM categoria ORDER BY nombre_categoria';
    const { rows } = await pool.query(sql, estilo ? [estilo] : []);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo categorías' });
  }
});

// Query base: prendas + categoría + estilo + dueño + estado vendido
const SELECT_ROPA_BASE = `
  SELECT r.id_ropa, r.nombre, r.descripcion, r.precio, r.talla, r.color, r.marca,
         r.material, r.estado, r.urlimagen,
         c.id_categoria, c.nombre_categoria,
         e.id AS id_estilo, e.nombre_estilo,
         r.id_usuario AS id_vendedor,
         u.nombre AS vendedor_nombre, u.apellido AS vendedor_apellido,
         COALESCE(i.vendido, FALSE) AS vendido
  FROM ropa r
  JOIN categoria c ON c.id_categoria = r.id_categoria
  JOIN estilo e    ON e.id           = c.id_estilo
  JOIN usuario u   ON u.id_usuario   = r.id_usuario
  LEFT JOIN inventario i ON i.id_ropa = r.id_ropa AND i.id_usuario = r.id_usuario
`;

app.get('/ropa', async (req, res) => {
  try {
    const filtros = ['COALESCE(i.vendido, FALSE) = FALSE'];
    const params = [];
    if (req.query.categoria) {
      params.push(req.query.categoria);
      filtros.push(`c.id_categoria = $${params.length}`);
    }
    if (req.query.estilo) {
      params.push(req.query.estilo);
      filtros.push(`e.id = $${params.length}`);
    }
    if (req.query.talla) {
      params.push(req.query.talla);
      filtros.push(`r.talla = $${params.length}`);
    }
    const sql =
      SELECT_ROPA_BASE + ' WHERE ' + filtros.join(' AND ') + ' ORDER BY r.id_ropa DESC';
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo ropa' });
  }
});

app.get('/ropa/mias', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      SELECT_ROPA_BASE + ' WHERE r.id_usuario = $1 ORDER BY r.id_ropa DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo mis prendas' });
  }
});

app.get('/ropa/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      SELECT_ROPA_BASE + ' WHERE r.id_ropa = $1',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'No encontrada' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo prenda' });
  }
});

// =====================================================
// PUBLICAR / EDITAR PRENDAS
// =====================================================
app.post('/ropa', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      id_categoria, nombre, descripcion, precio, talla,
      color, marca, material, estado, urlimagen,
    } = req.body;

    if (!id_categoria || !nombre || precio === undefined || !talla || !color ||
        !marca || !material || !estado || !urlimagen) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios (incluye urlimagen)',
      });
    }

    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO ropa
         (id_usuario, id_categoria, nombre, descripcion, precio, talla,
          color, marca, material, estado, urlimagen)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id_ropa`,
      [
        req.user.id, id_categoria, nombre, descripcion || '',
        precio, talla, color, marca, material, estado, urlimagen,
      ]
    );
    const idRopa = rows[0].id_ropa;
    await client.query(
      'INSERT INTO inventario (id_usuario, id_ropa, vendido) VALUES ($1, $2, FALSE)',
      [req.user.id, idRopa]
    );
    await client.query('COMMIT');
    res.json({ id_ropa: idRopa });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error publicando prenda' });
  } finally {
    client.release();
  }
});

app.put('/ropa/:id', authenticateToken, async (req, res) => {
  try {
    const { rows: dueno } = await pool.query(
      'SELECT id_usuario FROM ropa WHERE id_ropa = $1',
      [req.params.id]
    );
    if (dueno.length === 0) return res.status(404).json({ error: 'No encontrada' });
    if (dueno[0].id_usuario !== req.user.id) {
      return res.status(403).json({ error: 'No es tu prenda' });
    }

    const {
      id_categoria, nombre, descripcion, precio, talla,
      color, marca, material, estado, urlimagen,
    } = req.body;

    if (!id_categoria || !nombre || precio === undefined || !talla || !color ||
        !marca || !material || !estado || !urlimagen) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    await pool.query(
      `UPDATE ropa SET
         id_categoria = $1, nombre = $2, descripcion = $3, precio = $4,
         talla = $5, color = $6, marca = $7, material = $8,
         estado = $9, urlimagen = $10
       WHERE id_ropa = $11`,
      [
        id_categoria, nombre, descripcion || '', precio,
        talla, color, marca, material, estado, urlimagen,
        req.params.id,
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error actualizando' });
  }
});

app.delete('/ropa/:id', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { rows: dueno } = await client.query(
      'SELECT id_usuario FROM ropa WHERE id_ropa = $1',
      [req.params.id]
    );
    if (dueno.length === 0) return res.status(404).json({ error: 'No encontrada' });
    if (dueno[0].id_usuario !== req.user.id) {
      return res.status(403).json({ error: 'No es tu prenda' });
    }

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
});

// =====================================================
// CARRITO
// =====================================================
// En el esquema actual, la tabla carrito NO tiene id_usuario.
// Por eso trabajamos con el carrito abierto identificado por id_carrito.
async function getOpenCartId(client, preferredCartId = null) {
  if (preferredCartId) {
    const { rows } = await client.query(
      `SELECT 1
       FROM carrito c
       WHERE c.id_carrito = $1
         AND NOT EXISTS (SELECT 1 FROM ventas v WHERE v.id_carrito = c.id_carrito)
       LIMIT 1`,
      [preferredCartId]
    );
    if (rows.length > 0) return preferredCartId;
  }

  const q = await client.query(
    `SELECT MIN(c.id_carrito) AS id
     FROM carrito c
     WHERE NOT EXISTS (SELECT 1 FROM ventas v WHERE v.id_carrito = c.id_carrito)`
  );
  return q.rows[0].id;
}

app.get('/carrito', authenticateToken, async (req, res) => {
  try {
    const idCarrito = req.query.id_carrito || null;
    const cartId = await getOpenCartId(pool, idCarrito);

    if (!cartId) {
      return res.json({ items: [], total: 0, id_carrito: null });
    }

    const { rows } = await pool.query(
      `SELECT r.id_ropa, r.nombre, r.precio, r.urlimagen, r.talla, r.color,
              c.id_carrito
       FROM carrito c
       JOIN ropa r ON r.id_ropa = c.id_ropa
       WHERE c.id_carrito = $1`,
      [cartId]
    );
    const total = rows.reduce((s, x) => s + Number(x.precio), 0);
    res.json({
      items: rows,
      total,
      id_carrito: rows[0]?.id_carrito || cartId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo carrito' });
  }
});

app.post('/carrito/items', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_ropa, id_carrito = null } = req.body;
    if (!id_ropa) return res.status(400).json({ error: 'id_ropa requerido' });

    const { rows: v } = await client.query(
      `SELECT r.id_ropa,
              COALESCE(i.vendido, FALSE) AS vendido,
              r.id_usuario AS id_vendedor
       FROM ropa r
       LEFT JOIN inventario i ON i.id_ropa = r.id_ropa
       WHERE r.id_ropa = $1`,
      [id_ropa]
    );
    if (v.length === 0) return res.status(404).json({ error: 'Prenda no existe' });
    if (v[0].vendido) return res.status(400).json({ error: 'Ya vendida' });
    if (v[0].id_vendedor === req.user.id) {
      return res.status(400).json({ error: 'No puedes comprar tu propia prenda' });
    }

    let cartId = await getOpenCartId(client, id_carrito);

    let result;
    if (cartId) {
      // Si ya existe un carrito abierto, agregamos el item ahí.
      result = await client.query(
        `INSERT INTO carrito (id_carrito, id_ropa)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING
         RETURNING id_carrito`,
        [cartId, id_ropa]
      );
    } else {
      // Primer item: dejamos que SERIAL genere el id_carrito.
      result = await client.query(
        `INSERT INTO carrito (id_ropa)
         VALUES ($1)
         RETURNING id_carrito`,
        [id_ropa]
      );
      cartId = result.rows[0]?.id_carrito || null;
    }

    res.json({
      ok: true,
      id_carrito: result.rows[0]?.id_carrito || cartId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error agregando al carrito' });
  } finally {
    client.release();
  }
});

app.delete('/carrito/items/:id_ropa', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_carrito = null } = req.query;
    const cartId = await getOpenCartId(client, id_carrito);

    if (!cartId) {
      return res.status(404).json({ error: 'No hay carrito abierto' });
    }

    await client.query(
      `DELETE FROM carrito c
       WHERE c.id_carrito = $1
         AND c.id_ropa = $2
         AND NOT EXISTS (SELECT 1 FROM ventas v WHERE v.id_carrito = c.id_carrito)`,
      [cartId, req.params.id_ropa]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando del carrito' });
  } finally {
    client.release();
  }
});

app.post('/carrito/checkout', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_carrito = null } = req.body;
    const cartId = await getOpenCartId(client, id_carrito);

    if (!cartId) {
      return res.status(400).json({ error: 'No hay carrito abierto' });
    }

    await client.query('BEGIN');
    const { rows: items } = await client.query(
      `SELECT c.id_carrito, c.id_ropa, r.precio, r.nombre,
              COALESCE(i.vendido, FALSE) AS vendido
       FROM carrito c
       JOIN ropa r ON r.id_ropa = c.id_ropa
       LEFT JOIN inventario i ON i.id_ropa = r.id_ropa
       WHERE c.id_carrito = $1
       FOR UPDATE`,
      [cartId]
    );

    if (items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Carrito vacío' });
    }

    for (const it of items) {
      if (it.vendido) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `${it.nombre} ya fue vendida` });
      }
    }

    for (const it of items) {
      await client.query(
        'UPDATE inventario SET vendido = TRUE WHERE id_ropa = $1',
        [it.id_ropa]
      );
    }

    const total = items.reduce((s, x) => s + Number(x.precio), 0);
    const { rows: vRows } = await client.query(
      `INSERT INTO ventas (id_usuario, id_carrito, fecha, precio_total)
       VALUES ($1, $2, CURRENT_DATE, $3)
       RETURNING id_venta`,
      [req.user.id, cartId, total]
    );

    await client.query('COMMIT');
    res.json({
      ok: true,
      id_venta: vRows[0].id_venta,
      total,
      items: items.length,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error en checkout' });
  } finally {
    client.release();
  }
});

// =====================================================
// HISTORIAL
// =====================================================
app.get('/ventas/mias', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT v.id_venta, v.fecha, v.precio_total,
              json_agg(json_build_object(
                'id_ropa',   r.id_ropa,
                'nombre',    r.nombre,
                'precio',    r.precio,
                'urlimagen', r.urlimagen
              )) AS items
       FROM ventas v
       JOIN carrito c ON c.id_carrito = v.id_carrito
       JOIN ropa    r ON r.id_ropa    = c.id_ropa
       WHERE v.id_usuario = $1
       GROUP BY v.id_venta, v.fecha, v.precio_total
       ORDER BY v.fecha DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo historial' });
  }
});

app.get('/ventas/vendidas', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT v.id_venta, v.fecha, r.id_ropa, r.nombre, r.precio,
              u.correo AS comprador_correo, u.nombre AS comprador_nombre
       FROM ventas v
       JOIN carrito c ON c.id_carrito = v.id_carrito
       JOIN ropa    r ON r.id_ropa    = c.id_ropa
       JOIN usuario u ON u.id_usuario = v.id_usuario
       WHERE r.id_usuario = $1
       ORDER BY v.fecha DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo ventas' });
  }
});

app.listen(3000, () => {
  console.log('Backend en http://localhost:3000');
});
