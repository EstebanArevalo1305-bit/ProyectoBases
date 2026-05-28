const pool = require('../db');

async function getUsuarios() {
  const { rows } = await pool.query(
    `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, u.direccion,
       r.nombre AS rol, r.id_rol
     FROM usuario u JOIN rol r ON r.id_rol = u.id_rol
     ORDER BY u.id_usuario`
  );
  return rows;
}

async function deleteUsuario(id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM carrito    WHERE id_ropa IN (SELECT id_ropa FROM ropa WHERE id_usuario = $1)', [id]);
    await client.query('DELETE FROM inventario WHERE id_usuario = $1', [id]);
    await client.query('DELETE FROM ropa       WHERE id_usuario = $1', [id]);
    await client.query('UPDATE ventas SET id_usuario = NULL WHERE id_usuario = $1', [id]);
    await client.query('DELETE FROM usuario    WHERE id_usuario = $1', [id]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateRolUsuario(id_usuario, id_rol) {
  await pool.query('UPDATE usuario SET id_rol = $1 WHERE id_usuario = $2', [id_rol, id_usuario]);
}

async function getRoles() {
  const { rows } = await pool.query('SELECT id_rol, nombre FROM rol ORDER BY id_rol');
  return rows;
}

async function getPrendas(selectBase, addImage) {
  const { rows } = await pool.query(selectBase + ' ORDER BY r.id_ropa DESC');
  return addImage(rows);
}

async function deletePrenda(id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM carrito    WHERE id_ropa = $1', [id]);
    await client.query('DELETE FROM inventario WHERE id_ropa = $1', [id]);
    await client.query('DELETE FROM ropa       WHERE id_ropa = $1', [id]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getStats() {
  const [usuarios, prendas, ventas, ingresos] = await Promise.all([
    pool.query('SELECT COUNT(*) AS total FROM usuario'),
    pool.query('SELECT COUNT(*) AS total FROM ropa'),
    pool.query('SELECT COUNT(*) AS total FROM ventas'),
    pool.query('SELECT COALESCE(SUM(precio_total), 0) AS total FROM ventas'),
  ]);
  return {
    usuarios: Number(usuarios.rows[0].total),
    prendas:  Number(prendas.rows[0].total),
    ventas:   Number(ventas.rows[0].total),
    ingresos: Number(ingresos.rows[0].total),
  };
}

module.exports = { getUsuarios, deleteUsuario, updateRolUsuario, getRoles, getPrendas, deletePrenda, getStats };

// Todas las prendas (incluyendo vendidas) para el panel admin
// Usa resolveImage del ropaRepository para consistencia con el resto del sistema
async function getPrendasAdmin() {
  const { getRopa: _, ...ropaRepo } = require('./ropaRepository');
  const { rows } = await pool.query(`
    SELECT
      r.id_ropa, r.nombre, r.precio, r.talla, r.color, r.marca,
      r.material, r.estado, r.urlimagen,
      c.nombre_categoria,
      u.nombre AS vendedor_nombre, u.apellido AS vendedor_apellido,
      COALESCE(i.vendido, FALSE) AS vendido
    FROM ropa r
    JOIN categoria c ON c.id_categoria = r.id_categoria
    JOIN usuario u   ON u.id_usuario   = r.id_usuario
    LEFT JOIN inventario i ON i.id_ropa = r.id_ropa AND i.id_usuario = r.id_usuario
    ORDER BY r.id_ropa DESC
  `);
  // Aplicar resolveImage igual que en el resto del sistema
  const BACKEND_URL = 'http://localhost:3000';
  const FALLBACK    = '/images/products/camiseta-sencilla-blanca.jpg';
  const IMAGE_MAP   = {
    'camiseta básica':         '/images/products/camiseta-sencilla-blanca.jpg',
    'camiseta premium street': '/images/products/camiseta-oversize-celeste.jpg',
    'camiseta vintage':        '/images/products/camiseta-oversize-camel.jpg',
    'jeans económicos':        '/images/products/jean-azul.jpg',
    'pantalón cargo pro':      '/images/products/pantalon-cargo-negro.jpg',
    'camisa oxford':           '/images/products/camisa-blanca.jpg',
    'camisa de vestir':        '/images/products/camisa-azul.jpg',
  };

  return rows.map(r => {
    const url = r.urlimagen;
    let image;
    if (url && url.startsWith('/uploads/')) image = `${BACKEND_URL}${url}`;
    else if (url && url.startsWith('/images/')) image = url;
    else if (url && url.startsWith('http') && !url.includes('ejemplo.com')) image = url;
    else image = IMAGE_MAP[(r.nombre || '').toLowerCase().trim()] || FALLBACK;
    return { ...r, image };
  });
}

module.exports = { ...module.exports, getPrendasAdmin };