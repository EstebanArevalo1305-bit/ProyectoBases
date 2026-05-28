const pool = require('../db');

async function getOpenCartId(client, id_carrito = null) {
  if (id_carrito) {
    const { rows } = await client.query(
      `SELECT id_carrito FROM carrito WHERE id_carrito = $1 LIMIT 1`, [id_carrito]
    );
    return rows[0]?.id_carrito || null;
  }
  return null;
}

async function getCarrito(id_carrito) {
  if (!id_carrito) return { items: [], total: 0, id_carrito: null };
  const { rows } = await pool.query(
    `SELECT r.id_ropa, r.nombre, r.precio, r.urlimagen, r.talla, r.color, c.id_carrito
     FROM carrito c
     JOIN ropa r ON r.id_ropa = c.id_ropa
     WHERE c.id_carrito = $1`,
    [id_carrito]
  );
  const total = rows.reduce((s, x) => s + Number(x.precio), 0);
  return { items: rows, total, id_carrito: rows[0]?.id_carrito || id_carrito };
}

async function addToCarrito(id_ropa, id_carrito = null) {
  const client = await pool.connect();
  try {
    const { rows: v } = await client.query(
      `SELECT r.id_ropa, COALESCE(i.vendido, FALSE) AS vendido, r.id_usuario AS id_vendedor
       FROM ropa r LEFT JOIN inventario i ON i.id_ropa = r.id_ropa
       WHERE r.id_ropa = $1`,
      [id_ropa]
    );
    if (!v.length || v[0].vendido) throw new Error('No se puede agregar');

    let cartId = await getOpenCartId(client, id_carrito);
    if (cartId) {
      await client.query(
        `INSERT INTO carrito (id_carrito, id_ropa) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [cartId, id_ropa]
      );
    } else {
      const { rows: maxRow } = await client.query(
        'SELECT COALESCE(MAX(id_carrito), 0) + 1 AS next_id FROM carrito'
      );
      cartId = maxRow[0].next_id;
      await client.query(`INSERT INTO carrito (id_carrito, id_ropa) VALUES ($1,$2)`, [cartId, id_ropa]);
    }
    return { ok: true, id_carrito: cartId, id_vendedor: v[0].id_vendedor };
  } finally {
    client.release();
  }
}

async function removeFromCarrito(id_ropa, id_carrito) {
  const client = await pool.connect();
  try {
    const cartId = await getOpenCartId(client, id_carrito ? Number(id_carrito) : null);
    if (!cartId) throw new Error('No hay carrito');
    await client.query(`DELETE FROM carrito WHERE id_carrito=$1 AND id_ropa=$2`, [cartId, id_ropa]);
    return { ok: true };
  } finally {
    client.release();
  }
}

async function checkout(id_carrito, id_usuario) {
  const client = await pool.connect();
  try {
    const cartId = await getOpenCartId(client, id_carrito);
    if (!cartId) throw new Error('No hay carrito abierto.');

    await client.query('BEGIN');
    const { rows: items } = await client.query(
      `SELECT c.id_ropa, r.precio, r.nombre, r.id_usuario AS id_vendedor
       FROM carrito c JOIN ropa r ON r.id_ropa = c.id_ropa
       WHERE c.id_carrito = $1 FOR UPDATE OF r`,
      [cartId]
    );
    if (!items.length) { await client.query('ROLLBACK'); throw new Error('Carrito vacío'); }

    for (const it of items) {
      await client.query(
        `INSERT INTO inventario (id_usuario, id_ropa, vendido)
         VALUES ($1,$2,TRUE) ON CONFLICT (id_usuario, id_ropa) DO UPDATE SET vendido = TRUE`,
        [it.id_vendedor, it.id_ropa]
      );
    }
    const total = items.reduce((s, x) => s + parseInt(x.precio, 10), 0);
    const { rows: vRows } = await client.query(
      `INSERT INTO ventas (id_usuario, id_carrito, fecha, precio_total)
       VALUES ($1,$2,CURRENT_DATE,$3) RETURNING id_venta`,
      [id_usuario, cartId, total]
    );
    await client.query('COMMIT');
    return { ok: true, id_venta: vRows[0].id_venta, total };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { getCarrito, addToCarrito, removeFromCarrito, checkout };
