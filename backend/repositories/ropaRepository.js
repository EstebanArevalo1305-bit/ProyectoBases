const pool = require('../db');

const BACKEND_URL = 'http://localhost:3000';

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

function resolveImage(nombre, urlimagen) {
  if (urlimagen && urlimagen.startsWith('/uploads/')) return `${BACKEND_URL}${urlimagen}`;
  if (urlimagen && urlimagen.startsWith('/images/')) return urlimagen;
  if (urlimagen && urlimagen.startsWith('http') && !urlimagen.includes('ejemplo.com')) return urlimagen;
  const key = (nombre || '').toLowerCase().trim();
  return IMAGE_MAP[key] || FALLBACK_IMAGE;
}

function addImage(rows) {
  return rows.map(r => ({ ...r, image: resolveImage(r.nombre, r.urlimagen) }));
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

async function getRopa({ categoria, estilo, talla } = {}) {
  const filtros = ['COALESCE(i.vendido, FALSE) = FALSE'];
  const params = [];
  if (categoria) { params.push(categoria); filtros.push(`c.id_categoria = $${params.length}`); }
  if (estilo)    { params.push(estilo);    filtros.push(`e.id = $${params.length}`); }
  if (talla)     { params.push(talla);     filtros.push(`r.talla = $${params.length}`); }
  const sql = SELECT_ROPA_BASE + ' WHERE ' + filtros.join(' AND ') + ' ORDER BY r.id_ropa DESC';
  const { rows } = await pool.query(sql, params);
  return addImage(rows);
}

async function getRopaById(id) {
  const { rows } = await pool.query(SELECT_ROPA_BASE + ' WHERE r.id_ropa = $1', [id]);
  return rows.length ? addImage(rows)[0] : null;
}

async function getRopaMias(idUsuario) {
  const { rows } = await pool.query(
    SELECT_ROPA_BASE + ' WHERE r.id_usuario = $1 ORDER BY r.id_ropa DESC',
    [idUsuario]
  );
  return addImage(rows);
}

async function createRopa({ idUsuario, id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO ropa (id_usuario, id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id_ropa`,
      [idUsuario, id_categoria, nombre, descripcion || '', precio, talla, color, marca, material, estado, urlimagen]
    );
    const idRopa = rows[0].id_ropa;
    await client.query('INSERT INTO inventario (id_usuario, id_ropa, vendido) VALUES ($1,$2,FALSE)', [idUsuario, idRopa]);
    await client.query('COMMIT');
    return idRopa;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateRopa(id, { id_categoria, nombre, descripcion, precio, talla, color, marca, material, estado, urlimagen }) {
  await pool.query(
    `UPDATE ropa SET id_categoria=$1, nombre=$2, descripcion=$3, precio=$4,
       talla=$5, color=$6, marca=$7, material=$8, estado=$9, urlimagen=$10
     WHERE id_ropa=$11`,
    [id_categoria, nombre, descripcion || '', precio, talla, color, marca, material, estado, urlimagen, id]
  );
}

async function deleteRopa(id) {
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

async function getOwner(id) {
  const { rows } = await pool.query('SELECT id_usuario FROM ropa WHERE id_ropa = $1', [id]);
  return rows[0] || null;
}

async function buscarRopa(q) {
  const { rows } = await pool.query(
    SELECT_ROPA_BASE +
    ` WHERE COALESCE(i.vendido, FALSE) = FALSE
       AND (r.nombre ILIKE $1 OR r.descripcion ILIKE $1 OR c.nombre_categoria ILIKE $1)
     ORDER BY r.id_ropa DESC`,
    [`%${q}%`]
  );
  return addImage(rows);
}

async function getRecomendaciones(idRopa, cantidad) {
  const { rows: base } = await pool.query('SELECT id_categoria FROM ropa WHERE id_ropa = $1', [idRopa]);
  if (!base.length) return [];
  const { rows } = await pool.query(
    SELECT_ROPA_BASE +
    ` WHERE COALESCE(i.vendido, FALSE) = FALSE
       AND r.id_ropa <> $1 AND c.id_categoria = $2
     ORDER BY RANDOM() LIMIT $3`,
    [idRopa, base[0].id_categoria, cantidad]
  );
  return addImage(rows);
}

module.exports = {
  getRopa, getRopaById, getRopaMias,
  createRopa, updateRopa, deleteRopa,
  getOwner, buscarRopa, getRecomendaciones,
};
